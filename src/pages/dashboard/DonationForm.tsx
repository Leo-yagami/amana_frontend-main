import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useSearchParams, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  User,
  DollarSign,
  Building2,
  FileText,
  ArrowLeft,
  Check,
  ChevronsUpDown,
  Upload,
  X,
  RotateCcw,
  Eye,
  Loader2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { donorApi, donationApi, familyApi, eventApi } from "@/services/api.service";
import { cn } from "@/lib/utils";
import { convertToETB } from "@/utils/currency";
import { isChapaDonation } from "@/utils/donationReceipt";
import { formatDraftTime } from "@/utils/draftTimeFormat";

// Shared UX Infrastructure
import { useFormDraft } from "@/hooks/use-form-draft";
import { useUnsavedChanges } from "@/hooks/use-unsaved-changes";
import { useNetworkStatus } from "@/hooks/use-network-status";
import { useHaptics } from "@/hooks/use-haptics";
import {
  scrollToFirstError,
  autoFocusFirstFieldOnDesktop,
} from "@/lib/form-accessibility";
import { AccessibleFormField } from "@/components/form/AccessibleFormField";
import { FormSection } from "@/components/form/FormSection";
import { FormActionsBar } from "@/components/form/FormActionsBar";
import { OfflineBanner } from "@/components/form/OfflineBanner";
import { UnsavedChangesDialog } from "@/components/form/UnsavedChangesDialog";

interface DonationFormData {
  donorId: string;
  donorName: string;
  donationType: string;
  amount: string;
  currency: string;
  status: string;
  paymentMethod: string;
  donationReference: string;
  receivedAt: string;
  familyId: string;
  eventId: string;
  familyClassification: string;
  description: string;
  usageNote: string;
}

const DonationForm = () => {
  const { t } = useTranslation();
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const haptics = useHaptics();
  const { isOnline, wasOffline } = useNetworkStatus();

  const formRef = useRef<HTMLFormElement>(null);

  const [loading, setLoading] = useState(false);
  const isEditMode = !!id;
  const donorIdFromUrl = searchParams.get("donor");

  const [donorOpen, setDonorOpen] = useState(false);
  const [familyOpen, setFamilyOpen] = useState(false);
  const [eventOpen, setEventOpen] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState<File | null>(null);
  const [refChecking, setRefChecking] = useState(false);
  const [refTaken, setRefTaken] = useState(false);

  // Validation & Touched state
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitAttempted, setSubmitAttempted] = useState(false);

  const [formData, setFormData] = useState<DonationFormData>({
    donorId: donorIdFromUrl || "",
    donorName: "",
    donationType: "monetary",
    amount: "",
    currency: "ETB",
    status: "received",
    paymentMethod: "",
    donationReference: "",
    receivedAt: new Date().toISOString().split("T")[0],
    familyId: "",
    eventId: "",
    familyClassification: "",
    description: "",
    usageNote: "",
  });

  const getBackUrl = () => {
    if (isEditMode && id) return `/dashboard/donations/${id}`;
    if (donorIdFromUrl) return `/dashboard/donors/${donorIdFromUrl}`;
    return "/dashboard/donations";
  };

  // Draft dirtiness tracking
  const isDirty =
    !isEditMode &&
    Boolean(
      formData.donorId ||
      formData.amount ||
      formData.donationReference ||
      formData.description ||
      formData.usageNote ||
      formData.familyId ||
      formData.eventId ||
      formData.paymentMethod ||
      selectedReceipt
    );

  // Unsaved changes protection
  const {
    showConfirmModal,
    requestSafeClose,
    confirmDiscard,
    cancelDiscard,
  } = useUnsavedChanges({
    isDirty,
    onConfirmDiscard: () => {
      clearDraft();
      navigate(getBackUrl());
    },
  });

  // Local storage draft autosave
  const {
    hasDraft,
    showRestoreBanner,
    draftTimestamp,
    restoreDraft,
    dismissRestoreBanner,
    clearDraft,
    saveDraftNow,
    isSaving: isDraftSaving,
  } = useFormDraft<DonationFormData>({
    key: "donation_form_create",
    data: formData,
    isDirty,
    enabled: !isEditMode,
    onRestore: (saved) => {
      setFormData(saved);
      toast({
        title: "Draft restored",
        description: "Your previous unsaved form session has been restored.",
      });
    },
  });

  // Autofocus first input on desktop
  useEffect(() => {
    autoFocusFirstFieldOnDesktop(formRef.current);
  }, []);

  const { data: donationData, isLoading: isLoadingDonation } = useQuery({
    queryKey: ["donation", id],
    queryFn: async () => {
      if (!id) return null;
      const response = await donationApi.getById(id);
      return response.data;
    },
    enabled: isEditMode,
  });

  const { data: donorsData, isLoading: isDonorsLoading } = useQuery({
    queryKey: ["donors", "lookup"],
    queryFn: async () => {
      const response = await donorApi.getLookup();
      return response.data || [];
    },
  });

  const { data: donorData } = useQuery({
    queryKey: ["donor", donorIdFromUrl],
    queryFn: async () => {
      if (!donorIdFromUrl) return null;
      const response = await donorApi.getById(donorIdFromUrl);
      return response.data[0].data;
    },
    enabled: !!donorIdFromUrl && !isEditMode,
  });

  const { data: familiesData } = useQuery({
    queryKey: ["families", "all"],
    queryFn: async () => {
      const response = await familyApi.getAll({ page: 1, limit: 100 });
      return response?.data[0];
    },
  });

  const { data: eventsData } = useQuery({
    queryKey: ["events", "all"],
    queryFn: async () => {
      const response = await eventApi.getAll({ page: 1, limit: 100 });
      return response?.data[0];
    },
  });

  // Chapa online donation read-only detection
  const isChapa = isChapaDonation(donationData);
  const chapaLocked = isEditMode && isChapa;

  const apiUrl = import.meta.env.VITE_API_URL || "";
  const existingReceiptUrl: string =
    (!isChapa && donationData?.receiptUrl) || "";

  useEffect(() => {
    if (donorIdFromUrl && !isEditMode) {
      setFormData((prev) => ({ ...prev, donorId: donorIdFromUrl }));
    }
  }, [donorIdFromUrl, isEditMode]);

  useEffect(() => {
    if (donorData) {
      setFormData((prev) => ({
        ...prev,
        donorId: donorData._id,
        donorName: donorData.name,
      }));
    }
  }, [donorData]);

  useEffect(() => {
    if (donationData) {
      setFormData({
        donorId: donationData.donorId || "",
        donorName: donationData.donorName || donationData.donor?.name || "",
        donationType: donationData.donationType || "monetary",
        amount: donationData.amount?.toString() || "",
        currency: donationData.currency || "ETB",
        status: donationData.status || "received",
        paymentMethod: donationData.paymentMethod || "",
        donationReference: donationData.donationReference || "",
        receivedAt: donationData.receivedAt
          ? new Date(donationData.receivedAt).toISOString().split("T")[0]
          : new Date().toISOString().split("T")[0],
        familyId: donationData.familyId || "",
        eventId: donationData.eventId || "",
        familyClassification: donationData.familyClassification || "",
        description: donationData.description || "",
        usageNote: donationData.usageNote || "",
      });
    }
  }, [donationData]);

  const handleBlur = (field: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  // Field validation rules
  const getFieldError = (
    field: "donorId" | "amount" | "donationReference" | "description" | "paymentMethod" | "receipt"
  ): string | null => {
    const isFieldTouched = touched[field] || submitAttempted;
    if (!isFieldTouched) return null;

    if (field === "donorId") {
      if (!formData.donorId) {
        return t("dashboard.donationForm.selectDonor") || "Please select a donor";
      }
    }

    if (field === "amount") {
      if (formData.donationType === "monetary") {
        if (!formData.amount || formData.amount.trim() === "") {
          return t("dashboard.donationForm.amountRequired") || "Amount is required";
        }
        const num = parseFloat(formData.amount);
        if (isNaN(num) || num <= 0) {
          return "Amount must be greater than 0";
        }
      }
    }

    if (field === "donationReference") {
      if (formData.donationType === "monetary" && formData.status === "received") {
        if (!formData.donationReference.trim()) {
          return t("dashboard.donationForm.referenceRequired") || "Reference number is required";
        }
        if (refTaken) {
          return t("dashboard.donationForm.referenceTakenInline") || "This reference number is already taken";
        }
      }
    }

    if (field === "description") {
      if (formData.donationType === "in_kind" && !formData.description.trim()) {
        return t("dashboard.donationForm.descriptionRequired") || "Description is required for in-kind donations";
      }
    }

    if (field === "paymentMethod") {
      if (
        formData.donationType === "monetary" &&
        formData.status === "received" &&
        !formData.paymentMethod
      ) {
        return t("dashboard.donationForm.selectMethod") || "Payment method is required";
      }
    }

    if (field === "receipt") {
      if (
        formData.status === "received" &&
        !chapaLocked &&
        !selectedReceipt &&
        !existingReceiptUrl &&
        !donationData?.receiptUrl
      ) {
        return t("dashboard.donationForm.receiptRequired") || "Receipt is required for received donations";
      }
    }

    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitAttempted(true);

    const donorErr = getFieldError("donorId");
    const amountErr = getFieldError("amount");
    const refErr = getFieldError("donationReference");
    const descErr = getFieldError("description");
    const methodErr = getFieldError("paymentMethod");
    const receiptErr = getFieldError("receipt");

    if (donorErr || amountErr || refErr || descErr || methodErr || receiptErr) {
      haptics.error();
      toast({
        title: t("dashboard.donationForm.validationErrorTitle"),
        description: donorErr || amountErr || refErr || descErr || methodErr || receiptErr || "",
        variant: "destructive",
      });
      scrollToFirstError(formRef.current);
      return;
    }

    if (refTaken) {
      haptics.error();
      toast({
        title: t("dashboard.donationForm.validationErrorTitle"),
        description: t("dashboard.donationForm.referenceTaken"),
        variant: "destructive",
      });
      scrollToFirstError(formRef.current);
      return;
    }

    setLoading(true);
    try {
      const payload: Record<string, unknown> = {
        donorId: formData.donorId,
        donorName: formData.donorName,
        donationType: formData.donationType,
        status: formData.status,
        receivedAt: new Date(formData.receivedAt).toISOString(),
      };

      if (formData.donationType === "monetary" && formData.amount) {
        const originalAmount = parseFloat(formData.amount);
        const etbAmount = await convertToETB(originalAmount, formData.currency);
        payload.amount = etbAmount;
        payload.currency = "ETB";
        payload.originalAmount = originalAmount;
        payload.originalCurrency = formData.currency;
      }

      if (formData.paymentMethod) payload.paymentMethod = formData.paymentMethod;
      if (formData.donationReference) payload.donationReference = formData.donationReference;
      if (formData.familyId) payload.familyId = formData.familyId;
      if (formData.eventId) payload.eventId = formData.eventId;
      if (formData.familyClassification) payload.familyClassification = formData.familyClassification;
      if (formData.description) payload.description = formData.description;
      if (formData.usageNote) payload.usageNote = formData.usageNote;

      let savedDonationId: string | undefined = id;

      if (isEditMode && id) {
        const response = await donationApi.update(id, payload);
        savedDonationId = (response?.data as any)?._id || (response?.data as any)?.id || id;
        toast({
          title: t("dashboard.donationForm.successTitle"),
          description: t("dashboard.donationForm.updated"),
        });
      } else {
        const response = await donationApi.create(payload);
        savedDonationId = (response?.data as any)?._id || (response?.data as any)?.id;
        toast({
          title: t("dashboard.donationForm.successTitle"),
          description: t("dashboard.donationForm.recorded"),
        });
      }

      if (selectedReceipt && savedDonationId) {
        try {
          await donationApi.uploadReceipt(savedDonationId, selectedReceipt);
          toast({
            title: t("dashboard.donationForm.receiptUploaded"),
            description: t("dashboard.donationForm.receiptUploadSuccess"),
          });
        } catch {
          toast({
            title: t("dashboard.donationForm.warningTitle"),
            description: t("dashboard.donationForm.receiptUploadFailed"),
            variant: "destructive",
          });
        }
      }

      await queryClient.invalidateQueries({ queryKey: ["donations"] });
      await queryClient.invalidateQueries({ queryKey: ["donor"] });
      await queryClient.invalidateQueries({ queryKey: ["events"] });
      await queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      await queryClient.refetchQueries({ queryKey: ["donor"], type: "active" });

      clearDraft();
      haptics.success();

      if (formData.donorId) navigate(`/dashboard/donors/${formData.donorId}`);
      else if (donorIdFromUrl) navigate(`/dashboard/donors/${donorIdFromUrl}`);
      else navigate("/dashboard/donations");
    } catch (error: any) {
      haptics.error();
      toast({
        title: t("dashboard.donationForm.errorTitle"),
        description: error.response?.data?.message || error.response?.data?.error || t("dashboard.donationForm.recordError"),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (isLoadingDonation) {
    return (
      <div className="flex items-center justify-center min-h-svh">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container px-4 sm:px-6 md:px-8 mx-auto pt-4 pb-0 sm:py-6 space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => {
            if (!isEditMode) {
              saveDraftNow();
            }
            navigate(getBackUrl());
          }}
          className="rounded-full active:scale-[0.97] transition-[transform,background-color,color] duration-150 ease-out"
          aria-label={t("common.back") || "Back"}
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl lg:text-3xl font-bold text-foreground">
            {isEditMode
              ? t("dashboard.donationForm.editTitle")
              : t("dashboard.donationForm.recordTitle")}
          </h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            {isEditMode
              ? t("dashboard.donationForm.updateInfo")
              : donorData
              ? t("dashboard.donationForm.recordingFrom", { name: donorData.name })
              : t("dashboard.donationForm.enterDetails")}
          </p>
        </div>
      </div>

      <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-6 max-w-4xl mx-auto pb-0 sm:pb-8">
        {/* Offline Banner */}
        <OfflineBanner isOnline={isOnline} wasOffline={wasOffline} />

        {/* Restore draft banner */}
        {showRestoreBanner && draftTimestamp && !isEditMode && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 sm:p-4 rounded-2xl bg-primary/10 border border-primary/20 text-xs sm:text-sm animate-in fade-in-50 slide-in-from-top-1 duration-200">
            <div className="flex items-start sm:items-center gap-2.5 min-w-0">
              <div className="p-1.5 rounded-lg bg-primary/15 text-primary shrink-0 mt-0.5 sm:mt-0">
                <RotateCcw className="h-4 w-4" />
              </div>
              <span className="leading-snug text-foreground/90">
                You have a saved draft from{" "}
                <span className="font-semibold text-primary">
                  {formatDraftTime(draftTimestamp)}
                </span>
                .
              </span>
            </div>
            <div className="flex items-center justify-end gap-2 shrink-0 w-full sm:w-auto pt-1 sm:pt-0 border-t border-primary/15 sm:border-t-0">
              <Button
                type="button"
                size="sm"
                variant="ghost"
                className="h-8 px-3 rounded-xl text-xs font-medium text-muted-foreground hover:text-foreground active:scale-[0.97] transition-[transform,background-color,color] duration-150 ease-out"
                onClick={dismissRestoreBanner}
              >
                Dismiss
              </Button>
              <Button
                type="button"
                size="sm"
                className="h-8 px-3.5 rounded-xl text-xs font-medium shadow-sm active:scale-[0.97] transition-[transform,background-color,color,box-shadow] duration-150 ease-out"
                onClick={restoreDraft}
              >
                <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
                Restore Draft
              </Button>
            </div>
          </div>
        )}

        {/* Section 1: Donor */}
        <FormSection
          title={t("dashboard.donationForm.donorInfo")}
          description={t("dashboard.donationForm.donorInfoDesc")}
          icon={<User className="h-5 w-5" />}
        >
          {donorIdFromUrl && (donorData || (isEditMode && donationData?.donor)) ? (
            <div className="p-4 bg-muted/60 rounded-xl border border-border/50">
              <p className="text-xs font-medium text-muted-foreground mb-1 uppercase tracking-wider">
                {t("dashboard.donationForm.donor")}
              </p>
              <p className="font-semibold text-foreground text-base">
                {donorData?.name || donationData?.donor?.name}
              </p>
              <p className="text-sm text-muted-foreground">
                {donorData?.donorCode || donationData?.donor?.donorCode}
              </p>
              {chapaLocked && (
                <p className="text-xs text-muted-foreground mt-2">
                  {t("dashboard.donationForm.lockedChapaPayment")}
                </p>
              )}
            </div>
          ) : isEditMode ? (
            <div className="p-4 bg-muted/60 rounded-xl border border-border/50">
              <p className="text-xs font-medium text-muted-foreground mb-1 uppercase tracking-wider">
                {t("dashboard.donationForm.donor")}
              </p>
              <p className="font-semibold text-foreground text-base">
                {donationData?.donorName || donationData?.donor?.name || "—"}
              </p>
              {donationData?.donor?.donorCode && (
                <p className="text-sm text-muted-foreground">{donationData.donor.donorCode}</p>
              )}
              <p className="text-xs text-muted-foreground mt-2">{t("dashboard.donationForm.lockedDonor")}</p>
            </div>
          ) : (
            <AccessibleFormField
              id="donorId"
              label={t("dashboard.donationForm.selectDonor")}
              required
              error={getFieldError("donorId")}
              helperText={t("dashboard.donationForm.searchSelectDonor")}
            >
              {({ id: fieldId, "aria-invalid": isInvalid, "aria-describedby": ariaDescribedBy }) => (
                <Popover open={donorOpen} onOpenChange={setDonorOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      id={fieldId}
                      type="button"
                      variant="plain"
                      role="combobox"
                      aria-expanded={donorOpen}
                      aria-invalid={isInvalid}
                      aria-describedby={ariaDescribedBy}
                      onBlur={() => handleBlur("donorId")}
                      className={cn(
                        "form-combobox-trigger w-full h-10 justify-between rounded-md px-3 py-2 text-sm font-normal",
                        !formData.donorId && "text-muted-foreground",
                        isInvalid && "text-destructive"
                      )}
                    >
                      <span className="truncate">
                        {formData.donorId
                          ? donorsData?.find((donor) => donor._id === formData.donorId)?.name ||
                            formData.donorName ||
                            t("dashboard.donationForm.selectDonorPlaceholder")
                          : t("dashboard.donationForm.selectDonorPlaceholder")}
                      </span>
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent
                    className="w-[var(--radix-popover-trigger-width)] max-w-[calc(100vw-2rem)] p-0 overflow-hidden rounded-xl border border-border/70 shadow-xl"
                    align="start"
                    collisionPadding={16}
                  >
                    <Command>
                      <CommandInput placeholder={t("dashboard.donationForm.searchDonors")} />
                      <CommandList>
                        {isDonorsLoading ? (
                          <div className="p-3 space-y-2">
                            <Skeleton className="h-8 w-full rounded-md" />
                            <Skeleton className="h-8 w-full rounded-md" />
                            <Skeleton className="h-8 w-full rounded-md" />
                          </div>
                        ) : (
                          <>
                            <CommandEmpty>{t("dashboard.donationForm.noDonorFound")}</CommandEmpty>
                            <CommandGroup>
                              {donorsData?.map((donor) => (
                                <CommandItem
                                  key={donor._id}
                                  value={donor.name}
                                  onSelect={() => {
                                    setFormData((prev) => ({
                                      ...prev,
                                      donorId: donor._id,
                                      donorName: donor.name,
                                    }));
                                    handleBlur("donorId");
                                    setDonorOpen(false);
                                  }}
                                >
                                  <Check
                                    className={cn(
                                      "mr-2 h-4 w-4 shrink-0 text-primary transition-opacity duration-150",
                                      formData.donorId === donor._id ? "opacity-100" : "opacity-0"
                                    )}
                                  />
                                  <div className="flex flex-col min-w-0">
                                    <span className="font-medium truncate">{donor.name}</span>
                                    {donor.donorCode && (
                                      <span className="text-xs text-muted-foreground font-mono truncate">{donor.donorCode}</span>
                                    )}
                                  </div>
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </>
                        )}
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              )}
            </AccessibleFormField>
          )}
        </FormSection>

        {/* Section 2: Donation Details */}
        <FormSection
          title={t("dashboard.donationForm.donationDetails")}
          description={t("dashboard.donationForm.donationDetailsDesc")}
          icon={<DollarSign className="h-5 w-5" />}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
            {/* Donation Type */}
            <AccessibleFormField
              id="donationType"
              label={t("dashboard.donationForm.donationType")}
              required
            >
              {({ id: fieldId, "aria-invalid": isInvalid, "aria-describedby": ariaDescribedBy }) => (
                <Select
                  value={formData.donationType}
                  disabled={chapaLocked}
                  onValueChange={(value) => {
                    if (value === "in_kind") {
                      setFormData((prev) => ({
                        ...prev,
                        donationType: value,
                        amount: "",
                        paymentMethod: "",
                        donationReference: "",
                      }));
                    } else {
                      setFormData((prev) => ({ ...prev, donationType: value }));
                    }
                  }}
                >
                  <SelectTrigger id={fieldId} aria-invalid={isInvalid} aria-describedby={ariaDescribedBy}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="monetary">{t("dashboard.donationForm.typeMonetary")}</SelectItem>
                    <SelectItem value="in_kind">{t("dashboard.donationForm.typeInKind")}</SelectItem>
                  </SelectContent>
                </Select>
              )}
            </AccessibleFormField>

            {/* Status */}
            <AccessibleFormField
              id="status"
              label={t("dashboard.donationForm.status")}
            >
              {({ id: fieldId, "aria-invalid": isInvalid, "aria-describedby": ariaDescribedBy }) => (
                <Select
                  value={formData.status}
                  disabled={chapaLocked}
                  onValueChange={(value) => {
                    if (value === "pledged") {
                      setFormData((prev) => ({
                        ...prev,
                        status: value,
                        paymentMethod: "",
                        donationReference: "",
                      }));
                    } else {
                      setFormData((prev) => ({ ...prev, status: value }));
                    }
                  }}
                >
                  <SelectTrigger id={fieldId} aria-invalid={isInvalid} aria-describedby={ariaDescribedBy}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="received">{t("dashboard.donationForm.statusReceived")}</SelectItem>
                    <SelectItem value="pledged">{t("dashboard.donationForm.statusPromised")}</SelectItem>
                  </SelectContent>
                </Select>
              )}
            </AccessibleFormField>

            {/* Amount & Currency (Monetary Only) */}
            {formData.donationType === "monetary" && (
              <>
                <AccessibleFormField
                  id="amount"
                  label={t("dashboard.donationForm.amount")}
                  required
                  error={getFieldError("amount")}
                  helperText={chapaLocked ? t("dashboard.donationForm.lockedChapaAmount") : undefined}
                >
                  {({ id: fieldId, "aria-invalid": isInvalid, "aria-describedby": ariaDescribedBy }) => (
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                      <Input
                        id={fieldId}
                        aria-invalid={isInvalid}
                        aria-describedby={ariaDescribedBy}
                        type="number"
                        step="0.01"
                        value={formData.amount}
                        disabled={chapaLocked}
                        onChange={(e) => setFormData((prev) => ({ ...prev, amount: e.target.value }))}
                        onBlur={() => handleBlur("amount")}
                        placeholder="0.00"
                        className={cn("pl-10 text-sm sm:text-base", isInvalid && "border-destructive")}
                        required
                      />
                    </div>
                  )}
                </AccessibleFormField>

                <AccessibleFormField
                  id="currency"
                  label={t("dashboard.donationForm.currency")}
                >
                  {({ id: fieldId, "aria-invalid": isInvalid, "aria-describedby": ariaDescribedBy }) => (
                    <Select
                      value={formData.currency}
                      disabled={chapaLocked}
                      onValueChange={(value) => setFormData((prev) => ({ ...prev, currency: value }))}
                    >
                      <SelectTrigger id={fieldId} aria-invalid={isInvalid} aria-describedby={ariaDescribedBy}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ETB">ETB - Ethiopian Birr</SelectItem>
                        <SelectItem value="USD">USD - US Dollar</SelectItem>
                        <SelectItem value="EUR">EUR - Euro</SelectItem>
                        <SelectItem value="GBP">GBP - British Pound</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                </AccessibleFormField>
              </>
            )}

            {/* Payment Method & Reference (Monetary + Received) */}
            {formData.donationType === "monetary" && formData.status === "received" && (
              <>
                <AccessibleFormField
                  id="paymentMethod"
                  label={t("dashboard.donationForm.paymentMethod")}
                  required
                  error={getFieldError("paymentMethod")}
                  helperText={chapaLocked ? t("dashboard.donationForm.lockedChapaPaid") : undefined}
                >
                  {({ id: fieldId, "aria-invalid": isInvalid, "aria-describedby": ariaDescribedBy }) => (
                    <Select
                      value={formData.paymentMethod}
                      disabled={chapaLocked}
                      onValueChange={(value) => {
                        setFormData((prev) => ({ ...prev, paymentMethod: value }));
                        setTouched((prev) => ({ ...prev, paymentMethod: true }));
                      }}
                    >
                      <SelectTrigger
                        id={fieldId}
                        aria-invalid={isInvalid}
                        aria-describedby={ariaDescribedBy}
                        className={cn(isInvalid && "border-destructive")}
                      >
                        <SelectValue placeholder={t("dashboard.donationForm.selectMethod")} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="cash">{t("dashboard.donationForm.cash")}</SelectItem>
                        <SelectItem value="bank_transfer">{t("dashboard.donationForm.transfer")}</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                </AccessibleFormField>

                <AccessibleFormField
                  id="donationReference"
                  label={t("dashboard.donationForm.referenceNumber")}
                  required
                  error={getFieldError("donationReference")}
                  helperText={
                    chapaLocked
                      ? t("dashboard.donationForm.lockedChapaReference")
                      : refChecking
                      ? t("dashboard.donationForm.checkingReference")
                      : t("dashboard.donationForm.referenceHelp")
                  }
                >
                  {({ id: fieldId, "aria-invalid": isInvalid, "aria-describedby": ariaDescribedBy }) => (
                    <Input
                      id={fieldId}
                      aria-invalid={isInvalid}
                      aria-describedby={ariaDescribedBy}
                      className={cn("text-sm sm:text-base font-mono", isInvalid && "border-destructive")}
                      value={formData.donationReference}
                      readOnly={chapaLocked}
                      onBlur={() => handleBlur("donationReference")}
                      onChange={(e) => {
                        if (chapaLocked) return;
                        const value = e.target.value;
                        setFormData((prev) => ({ ...prev, donationReference: value }));
                        const ref = value.trim();
                        if (!ref) {
                          setRefTaken(false);
                          setRefChecking(false);
                          return;
                        }
                        setRefChecking(true);
                        setRefTaken(false);
                        const handle = setTimeout(async () => {
                          try {
                            const res = await donationApi.getAll({ donationReference: ref, limit: 1 });
                            const matches = res?.data?.[0]?.data || [];
                            const clash = matches.some(
                              (d: any) => d._id !== id && (d.donationReference || "").trim() === ref
                            );
                            setRefTaken(clash);
                          } catch {
                            setRefTaken(false);
                          } finally {
                            setRefChecking(false);
                          }
                        }, 400);
                        return () => clearTimeout(handle);
                      }}
                      placeholder={t("dashboard.donationForm.referencePlaceholder")}
                      required
                    />
                  )}
                </AccessibleFormField>
              </>
            )}

            {/* Date Received or Promised */}
            <AccessibleFormField
              id="receivedAt"
              label={
                formData.status === "received"
                  ? t("dashboard.donationForm.dateReceived")
                  : t("dashboard.donationForm.promiseDate")
              }
              helperText={
                formData.status === "pledged" ? t("dashboard.donationForm.promiseDateHelp") : undefined
              }
              className={
                formData.status === "pledged" || formData.donationType === "in_kind"
                  ? "sm:col-span-2"
                  : undefined
              }
            >
              {({ id: fieldId, "aria-invalid": isInvalid, "aria-describedby": ariaDescribedBy }) => (
                <Input
                  id={fieldId}
                  aria-invalid={isInvalid}
                  aria-describedby={ariaDescribedBy}
                  className="text-sm sm:text-base"
                  type="date"
                  value={formData.receivedAt}
                  onChange={(e) => setFormData((prev) => ({ ...prev, receivedAt: e.target.value }))}
                />
              )}
            </AccessibleFormField>

            {/* Receipt (when received) */}
            {formData.status === "received" && (
              <AccessibleFormField
                id="receipt"
                label={t("dashboard.donationForm.receipt")}
                required
                error={getFieldError("receipt")}
                className="sm:col-span-2"
              >
                {({ id: fieldId, "aria-invalid": isInvalid, "aria-describedby": ariaDescribedBy }) => (
                  <div id={fieldId} aria-invalid={isInvalid} aria-describedby={ariaDescribedBy}>
                    {chapaLocked ? (
                      <div className="border rounded-xl p-4 flex items-center gap-3 bg-muted/40">
                        <FileText className="w-8 h-8 text-primary shrink-0" />
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-foreground">
                            {t("dashboard.donationForm.chapaReceipt")}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {t("dashboard.donationForm.chapaReceiptAuto")}
                          </p>
                        </div>
                      </div>
                    ) : selectedReceipt ? (
                      <div className="border rounded-xl p-4 flex items-center justify-between bg-card">
                        <div className="flex items-center gap-3 min-w-0">
                          <FileText className="w-8 h-8 text-primary shrink-0" />
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-foreground truncate">
                              {selectedReceipt.name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {(selectedReceipt.size / 1024 / 1024).toFixed(2)} MB
                            </p>
                          </div>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSelectedReceipt(null);
                            handleBlur("receipt");
                          }}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    ) : existingReceiptUrl ? (
                      <div className="border rounded-xl p-4 flex flex-wrap items-center justify-between gap-3 bg-card">
                        <div className="flex items-center gap-3 min-w-0">
                          <FileText className="w-8 h-8 text-primary shrink-0" />
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-foreground">
                              {t("dashboard.donationForm.currentReceipt")}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {t("dashboard.donationForm.receiptAttached")}
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-2 shrink-0">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              window.open(
                                existingReceiptUrl.startsWith("http")
                                  ? existingReceiptUrl
                                  : `${apiUrl}${existingReceiptUrl}`,
                                "_blank"
                              )
                            }
                          >
                            <Eye className="w-4 h-4 mr-2" />
                            {t("dashboard.donationForm.view")}
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => document.getElementById("receipt-input")?.click()}
                          >
                            <Upload className="w-4 h-4 mr-2" />
                            {t("dashboard.donationForm.replace")}
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            document.getElementById("receipt-input")?.click();
                          }
                        }}
                        className={cn(
                          "border-2 border-dashed rounded-xl p-6 text-center cursor-pointer hover:bg-muted/50 transition-colors",
                          isInvalid ? "border-destructive/60 bg-destructive/5" : "border-border/80"
                        )}
                        onClick={() => document.getElementById("receipt-input")?.click()}
                      >
                        <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                        <p className="text-sm font-medium text-foreground">
                          {t("dashboard.donationForm.uploadReceipt")}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {t("dashboard.donationForm.uploadReceiptHelp")}
                        </p>
                      </div>
                    )}
                    <input
                      id="receipt-input"
                      type="file"
                      accept="image/jpeg,image/jpg,image/png,application/pdf"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        if (file.size > 10 * 1024 * 1024) {
                          toast({
                            title: t("dashboard.donationForm.fileTooLargeTitle"),
                            description: t("dashboard.donationForm.fileTooLargeDesc"),
                            variant: "destructive",
                          });
                          return;
                        }
                        setSelectedReceipt(file);
                        handleBlur("receipt");
                      }}
                    />
                  </div>
                )}
              </AccessibleFormField>
            )}
          </div>
        </FormSection>

        {/* Section 3: Allocation */}
        <FormSection
          title={t("dashboard.donationForm.allocation")}
          description={t("dashboard.donationForm.allocationDesc")}
          icon={<Building2 className="h-5 w-5" />}
          collapsible
          defaultOpen={false}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
            {/* Family */}
            <AccessibleFormField
              id="familyId"
              label={t("dashboard.donationForm.family")}
              optionalLabel="optional"
            >
              {({ id: fieldId, "aria-invalid": isInvalid, "aria-describedby": ariaDescribedBy }) => (
                <Popover open={familyOpen} onOpenChange={setFamilyOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      id={fieldId}
                      type="button"
                      variant="plain"
                      role="combobox"
                      aria-expanded={familyOpen}
                      aria-invalid={isInvalid}
                      aria-describedby={ariaDescribedBy}
                      className={cn(
                        "form-combobox-trigger w-full h-10 justify-between rounded-md px-3 py-2 text-sm font-normal",
                        !formData.familyId && "text-muted-foreground"
                      )}
                    >
                      <span className="truncate">
                        {formData.familyId
                          ? familiesData?.data?.find((family: any) => family._id === formData.familyId)?.familyName ||
                            t("dashboard.donationForm.selectFamilyPlaceholder")
                          : t("dashboard.donationForm.selectFamilyPlaceholder")}
                      </span>
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent
                    className="w-[var(--radix-popover-trigger-width)] max-w-[calc(100vw-2rem)] p-0 overflow-hidden rounded-xl border border-border/70 shadow-xl"
                    align="start"
                    collisionPadding={16}
                  >
                    <Command>
                      <CommandInput placeholder={t("dashboard.donationForm.searchFamilies")} />
                      <CommandList>
                        <CommandEmpty>{t("dashboard.donationForm.noFamilyFound")}</CommandEmpty>
                        <CommandGroup>
                          <CommandItem
                            value=""
                            onSelect={() => {
                              setFormData((prev) => ({ ...prev, familyId: "" }));
                              setFamilyOpen(false);
                            }}
                          >
                            <Check
                              className={cn(
                                "mr-2 h-4 w-4 shrink-0 text-primary transition-opacity duration-150",
                                formData.familyId === "" ? "opacity-100" : "opacity-0"
                              )}
                            />
                            {t("dashboard.donationForm.none")}
                          </CommandItem>
                          {familiesData?.data?.map((family: any) => (
                            <CommandItem
                              key={family._id}
                              value={family.familyName}
                              onSelect={() => {
                                setFormData((prev) => ({ ...prev, familyId: family._id }));
                                setFamilyOpen(false);
                              }}
                            >
                              <Check
                                className={cn(
                                  "mr-2 h-4 w-4 shrink-0 text-primary transition-opacity duration-150",
                                  formData.familyId === family._id ? "opacity-100" : "opacity-0"
                                )}
                              />
                              <div className="min-w-0">
                                <p className="font-medium truncate">{family.familyName}</p>
                                <p className="text-xs text-muted-foreground truncate">{family.familyCode}</p>
                              </div>
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              )}
            </AccessibleFormField>

            {/* Event */}
            <AccessibleFormField
              id="eventId"
              label={t("dashboard.donationForm.event")}
              optionalLabel="optional"
            >
              {({ id: fieldId, "aria-invalid": isInvalid, "aria-describedby": ariaDescribedBy }) => (
                <Popover open={eventOpen} onOpenChange={setEventOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      id={fieldId}
                      type="button"
                      variant="plain"
                      role="combobox"
                      aria-expanded={eventOpen}
                      aria-invalid={isInvalid}
                      aria-describedby={ariaDescribedBy}
                      className={cn(
                        "form-combobox-trigger w-full h-10 justify-between rounded-md px-3 py-2 text-sm font-normal",
                        !formData.eventId && "text-muted-foreground"
                      )}
                    >
                      <span className="truncate">
                        {formData.eventId
                          ? eventsData?.data?.find((event: any) => event._id === formData.eventId)?.title ||
                            t("dashboard.donationForm.selectEventPlaceholder")
                          : t("dashboard.donationForm.selectEventPlaceholder")}
                      </span>
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent
                    className="w-[var(--radix-popover-trigger-width)] max-w-[calc(100vw-2rem)] p-0 overflow-hidden rounded-xl border border-border/70 shadow-xl"
                    align="start"
                    collisionPadding={16}
                  >
                    <Command>
                      <CommandInput placeholder={t("dashboard.donationForm.searchEvents")} />
                      <CommandList>
                        <CommandEmpty>{t("dashboard.donationForm.noEventFound")}</CommandEmpty>
                        <CommandGroup>
                          <CommandItem
                            value=""
                            onSelect={() => {
                              setFormData((prev) => ({ ...prev, eventId: "" }));
                              setEventOpen(false);
                            }}
                          >
                            <Check
                              className={cn(
                                "mr-2 h-4 w-4 shrink-0 text-primary transition-opacity duration-150",
                                formData.eventId === "" ? "opacity-100" : "opacity-0"
                              )}
                            />
                            {t("dashboard.donationForm.none")}
                          </CommandItem>
                          {eventsData?.data?.map((event: any) => (
                            <CommandItem
                              key={event._id}
                              value={event.title}
                              onSelect={() => {
                                setFormData((prev) => ({ ...prev, eventId: event._id }));
                                setEventOpen(false);
                              }}
                            >
                              <Check
                                className={cn(
                                  "mr-2 h-4 w-4 shrink-0 text-primary transition-opacity duration-150",
                                  formData.eventId === event._id ? "opacity-100" : "opacity-0"
                                )}
                              />
                              <div className="min-w-0">
                                <p className="font-medium truncate">{event.title}</p>
                                <p className="text-xs text-muted-foreground truncate">
                                  {event.startDate ? new Date(event.startDate).toLocaleDateString() : ""}
                                </p>
                              </div>
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              )}
            </AccessibleFormField>

            {/* Family Classification */}
            <AccessibleFormField
              id="familyClassification"
              label={t("dashboard.donationForm.familyClassification")}
              helperText={t("dashboard.donationForm.classificationHelp")}
              className="sm:col-span-2"
            >
              {({ id: fieldId, "aria-invalid": isInvalid, "aria-describedby": ariaDescribedBy }) => (
                <Select
                  value={formData.familyClassification || "none"}
                  onValueChange={(value) =>
                    setFormData((prev) => ({
                      ...prev,
                      familyClassification: value === "none" ? "" : value,
                    }))
                  }
                >
                  <SelectTrigger id={fieldId} aria-invalid={isInvalid} aria-describedby={ariaDescribedBy}>
                    <SelectValue placeholder={t("dashboard.donationForm.classificationPlaceholder")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">{t("dashboard.donationForm.classGeneral")}</SelectItem>
                    <SelectItem value="orphan">{t("dashboard.donationForm.classOrphan")}</SelectItem>
                    <SelectItem value="disabled_disease">
                      {t("dashboard.donationForm.classDisabledDisease")}
                    </SelectItem>
                    <SelectItem value="old_age">{t("dashboard.donationForm.classOldAge")}</SelectItem>
                    <SelectItem value="single_mother">
                      {t("dashboard.donationForm.classSingleMother")}
                    </SelectItem>
                  </SelectContent>
                </Select>
              )}
            </AccessibleFormField>
          </div>
        </FormSection>

        {/* Section 4: Notes */}
        <FormSection
          title={t("dashboard.donationForm.additionalInfo")}
          description={t("dashboard.donationForm.additionalInfoDesc")}
          icon={<FileText className="h-5 w-5" />}
          collapsible
          defaultOpen={false}
        >
          <div className="grid grid-cols-1 gap-4 sm:gap-5">
            {/* Description */}
            <AccessibleFormField
              id="description"
              label={t("dashboard.donationForm.description")}
              required={formData.donationType === "in_kind"}
              error={getFieldError("description")}
            >
              {({ id: fieldId, "aria-invalid": isInvalid, "aria-describedby": ariaDescribedBy }) => (
                <Textarea
                  id={fieldId}
                  aria-invalid={isInvalid}
                  aria-describedby={ariaDescribedBy}
                  className={cn("text-sm sm:text-base", isInvalid && "border-destructive")}
                  value={formData.description}
                  onBlur={() => handleBlur("description")}
                  onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                  placeholder={
                    formData.donationType === "in_kind"
                      ? t("dashboard.donationForm.descriptionPlaceholderInKind")
                      : t("dashboard.donationForm.descriptionPlaceholder")
                  }
                  rows={3}
                  required={formData.donationType === "in_kind"}
                />
              )}
            </AccessibleFormField>

            {/* Usage Note */}
            <AccessibleFormField
              id="usageNote"
              label={t("dashboard.donationForm.usageNote")}
            >
              {({ id: fieldId, "aria-invalid": isInvalid, "aria-describedby": ariaDescribedBy }) => (
                <Textarea
                  id={fieldId}
                  aria-invalid={isInvalid}
                  aria-describedby={ariaDescribedBy}
                  className="text-sm sm:text-base"
                  value={formData.usageNote}
                  onChange={(e) => setFormData((prev) => ({ ...prev, usageNote: e.target.value }))}
                  placeholder={t("dashboard.donationForm.usageNotePlaceholder")}
                  rows={3}
                />
              )}
            </AccessibleFormField>
          </div>
        </FormSection>

        {/* Form Actions Bar */}
        <FormActionsBar
          isSticky
          draftStatus={{
            isSaving: isDraftSaving,
            hasDraft,
            lastSaved: draftTimestamp,
            hasRequiredFields:
              Boolean(formData.donorId) &&
              (formData.donationType === "monetary"
                ? !isNaN(parseFloat(formData.amount)) &&
                  parseFloat(formData.amount) > 0 &&
                  (formData.status !== "received" ||
                    (Boolean(formData.donationReference.trim()) &&
                      Boolean(formData.paymentMethod)))
                : Boolean(formData.description.trim())) &&
              (formData.status !== "received" ||
                chapaLocked ||
                Boolean(selectedReceipt) ||
                Boolean(existingReceiptUrl) ||
                Boolean(donationData?.receiptUrl)),
          }}
          submitLabel={
            isEditMode
              ? t("dashboard.donationForm.updateDonation") || "Update Donation"
              : t("dashboard.donationForm.recordDonation") || "Record Donation"
          }
          cancelLabel={t("dashboard.donationForm.cancel") || "Cancel"}
          onCancel={() =>
            requestSafeClose(() => {
              clearDraft();
              navigate(getBackUrl());
            })
          }
          isSubmitting={loading}
        />
      </form>

      {/* Unsaved Changes Confirmation Modal */}
      <UnsavedChangesDialog
        open={showConfirmModal}
        onConfirm={confirmDiscard}
        onCancel={cancelDiscard}
      />
    </div>
  );
};

export default DonationForm;