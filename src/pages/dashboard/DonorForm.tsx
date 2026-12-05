import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  User,
  Phone,
  FileText,
  Building2,
  ArrowLeft,
  RotateCcw,
  Loader2,
  Save,
  Check,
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
import { useToast } from "@/hooks/use-toast";
import { donorApi } from "@/services/api.service";
import ImageUpload from "@/components/ImageUpload";

// Shared UX Infrastructure
import { useFormDraft } from "@/hooks/use-form-draft";
import { useUnsavedChanges } from "@/hooks/use-unsaved-changes";
import { useNetworkStatus } from "@/hooks/use-network-status";
import { useHaptics } from "@/hooks/use-haptics";
import {
  formatEthiopianPhoneNumber,
  isValidEthiopianPhone,
  handlePhoneChangeWithCursor,
} from "@/lib/phone-utils";
import {
  scrollToFirstError,
  autoFocusFirstFieldOnDesktop,
} from "@/lib/form-accessibility";
import { AccessibleFormField } from "@/components/form/AccessibleFormField";
import { FormSection } from "@/components/form/FormSection";
import { FormActionsBar } from "@/components/form/FormActionsBar";
import { OfflineBanner } from "@/components/form/OfflineBanner";
import { UnsavedChangesDialog } from "@/components/form/UnsavedChangesDialog";
import { formatDraftTime } from "@/utils/draftTimeFormat";

const NS = "dashboard.donorForm";

interface DonorFormData {
  name: string;
  email: string;
  phone: string;
  donorType: string;
  establishmentDate: string;
  primaryAid:
    | ""
    | "emergency_relief"
    | "child_welfare"
    | "medical_aid"
    | "food_distribution"
    | "education_fund"
    | "wash_programs"
    | "other";
  logo: string;
  notes: string;
}

const initialFormData: DonorFormData = {
  name: "",
  email: "",
  phone: "",
  donorType: "Individual",
  establishmentDate: "",
  primaryAid: "",
  logo: "",
  notes: "",
};

const DonorForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const haptics = useHaptics();
  const { isOnline, wasOffline } = useNetworkStatus();

  const formRef = useRef<HTMLFormElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const initialDataRef = useRef<DonorFormData | null>(null);

  const [loading, setLoading] = useState(false);
  const isEditMode = !!id;

  const [formData, setFormData] = useState<DonorFormData>(initialFormData);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [serverErrors, setServerErrors] = useState<Record<string, string>>({});

  // Fetch donor data if editing
  const { data: donorData, isLoading: isLoadingDonor } = useQuery({
    queryKey: ["donor", id],
    queryFn: async () => {
      if (!id) return null;
      const response = await donorApi.getById(id);
      return response.data;
    },
    enabled: isEditMode,
  });

  useEffect(() => {
    if (donorData) {
      const loaded: DonorFormData = {
        name: donorData.name || "",
        email: donorData.email || "",
        phone: formatEthiopianPhoneNumber(donorData.phone || ""),
        donorType: donorData.donorType || "Individual",
        establishmentDate: donorData.establishmentDate
          ? new Date(donorData.establishmentDate).toISOString().slice(0, 10)
          : "",
        primaryAid: (donorData.primaryAid || "") as DonorFormData["primaryAid"],
        logo: donorData.avatar || "",
        notes: donorData.notes || "",
      };
      setFormData(loaded);
      initialDataRef.current = loaded;
    }
  }, [donorData]);

  // Autofocus first input on desktop
  useEffect(() => {
    autoFocusFirstFieldOnDesktop(formRef.current);
  }, []);

  const isDirty =
    !isEditMode &&
    Boolean(
      formData.name.trim() ||
      formData.email.trim() ||
      formData.phone.trim() ||
      (formData.donorType && formData.donorType !== "Individual") ||
      formData.establishmentDate ||
      formData.primaryAid ||
      formData.logo ||
      formData.notes.trim()
    );

  // Draft autosave with restore banner (create mode only)
  const {
    hasDraft,
    showRestoreBanner,
    draftTimestamp,
    restoreDraft,
    dismissRestoreBanner,
    clearDraft,
    saveDraftNow,
    isSaving: isDraftSaving,
  } = useFormDraft<DonorFormData>({
    key: "donor_form_create",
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

  // Unsaved changes confirmation dialog
  const {
    showConfirmModal,
    requestSafeClose,
    confirmDiscard,
    cancelDiscard,
  } = useUnsavedChanges({
    isDirty,
    onConfirmDiscard: () => {
      clearDraft();
      navigate("/dashboard/donors");
    },
  });

  const handleBlur = (field: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const getFieldError = (field: "name" | "email" | "phone"): string | null => {
    if (serverErrors[field]) return serverErrors[field];
    const isFieldTouched = touched[field] || submitAttempted;
    if (!isFieldTouched) return null;

    if (field === "name") {
      if (!formData.name.trim()) {
        return t(`${NS}.nameRequired`) || "Donor name is required";
      }
      if (formData.name.trim().length < 2) {
        return "Donor name must be at least 2 characters";
      }
    }

    if (field === "email") {
      const isIndividual = formData.donorType === "Individual";
      if (isIndividual && !formData.email.trim()) {
        return t(`${NS}.emailRequired`) || "Email is required for individual donors";
      }
      if (formData.email.trim()) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email.trim())) {
          return t(`${NS}.emailInvalid`) || "Please enter a valid email address";
        }
      }
    }

    if (field === "phone") {
      const isIndividual = formData.donorType === "Individual";
      if (isIndividual && !formData.phone.trim()) {
        return t(`${NS}.phoneRequired`) || "Phone number is required for individual donors";
      }
      if (formData.phone.trim()) {
        if (!isValidEthiopianPhone(formData.phone)) {
          return t(`${NS}.phoneInvalid`) || "Please enter a valid Ethiopian phone number (+251 9... / 09...)";
        }
      }
    }

    return null;
  };

  const isOrgOrEmbassy =
    formData.donorType === "Organization" || formData.donorType === "Embassy";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitAttempted(true);
    setServerErrors({});

    const nameErr = getFieldError("name");
    const emailErr = getFieldError("email");
    const phoneErr = getFieldError("phone");

    if (nameErr || emailErr || phoneErr) {
      haptics.error();
      scrollToFirstError(formRef.current);
      toast({
        title: t("common.validationError") || "Validation Error",
        description: nameErr || emailErr || phoneErr || t("common.fixErrors", "Please fix errors"),
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    const payload: Record<string, unknown> = {
      ...formData,
      name: formData.name.trim(),
      email: formData.email.trim() || undefined,
      phone: formData.phone.replace(/\s+/g, ""),
      notes: formData.notes.trim() || undefined,
    };

    if (!isOrgOrEmbassy) {
      delete payload.establishmentDate;
      delete payload.primaryAid;
      delete payload.avatar;
    } else {
      payload.avatar = formData.logo || undefined;
      payload.establishmentDate = formData.establishmentDate || undefined;
      payload.primaryAid = formData.primaryAid || undefined;
    }

    try {
      if (isEditMode && id) {
        await donorApi.update(id, payload);
        haptics.success();
        toast({
          title: t(`${NS}.toastUpdateTitle`) || "Success",
          description: t(`${NS}.toastUpdateDesc`) || "Donor updated successfully",
        });
      } else {
        await donorApi.create(payload);
        haptics.success();
        toast({
          title: t(`${NS}.toastCreateTitle`) || "Success",
          description: t(`${NS}.toastCreateDesc`) || "Donor registered successfully",
        });
      }

      clearDraft();
      queryClient.invalidateQueries({ queryKey: ["donors"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      navigate("/dashboard/donors");
    } catch (error: any) {
      haptics.error();
      const serverMsg = error.response?.data?.message || "";
      const newErrors: Record<string, string> = {};

      if (serverMsg.toLowerCase().includes("email")) {
        newErrors.email = serverMsg;
      }
      if (serverMsg.toLowerCase().includes("phone")) {
        newErrors.phone = serverMsg;
      }

      if (Object.keys(newErrors).length > 0) {
        setServerErrors(newErrors);
        scrollToFirstError(formRef.current);
      } else {
        toast({
          title: t(`${NS}.toastErrorTitle`) || "Error",
          description: serverMsg || t(`${NS}.toastErrorDesc`) || "Failed to save donor record",
          variant: "destructive",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  if (isLoadingDonor) {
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
            navigate("/dashboard/donors");
          }}
          className="rounded-full active:scale-[0.97] transition-[transform,background-color,color] duration-150 ease-out"
          aria-label={t("common.back") || "Back"}
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl lg:text-3xl font-bold text-foreground">
            {isEditMode ? t(`${NS}.editTitle`, "Edit Donor") : t(`${NS}.addTitle`, "Add Donor")}
          </h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            {isEditMode ? t(`${NS}.editSubtitle`, "Update donor details") : t(`${NS}.addSubtitle`, "Register a new contributor or partner")}
          </p>
        </div>
      </div>

      {/* Form Content */}
      <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-6 max-w-4xl mx-auto pb-0 sm:pb-8">
        {/* Offline banner */}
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
                variant="plain"
                className="form-btn-ghost h-8 px-3 rounded-xl text-xs font-medium"
                onClick={dismissRestoreBanner}
              >
                Dismiss
              </Button>
              <Button
                type="button"
                size="sm"
                variant="plain"
                className="form-btn-primary h-8 px-3.5 rounded-xl text-xs font-medium shadow-sm"
                onClick={restoreDraft}
              >
                <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
                Restore Draft
              </Button>
            </div>
          </div>
        )}
        {/* Section 1: Basic Information */}
        <FormSection
          title={t(`${NS}.basicInfo`, "Basic Information")}
          description={t(`${NS}.basicInfoDesc`, "Contributor identity and categorization")}
          icon={<User className="h-5 w-5" />}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <AccessibleFormField
                id="donorName"
                label={t(`${NS}.donorName`, "Donor / Organization Name")}
                required
                error={getFieldError("name")}
              >
                {(fieldProps) => (
                  <Input
                    {...fieldProps}
                    value={formData.name}
                    onChange={(e) => {
                      setFormData({ ...formData, name: e.target.value });
                      if (serverErrors.name) setServerErrors({ ...serverErrors, name: "" });
                    }}
                    onBlur={() => handleBlur("name")}
                    placeholder={t(`${NS}.donorNamePh`, "e.g., Al-Amal Foundation / Fatima Ahmed")}
                    disabled={loading}
                    className="text-sm font-medium"
                  />
                )}
              </AccessibleFormField>
            </div>

            <div>
              <AccessibleFormField
                id="donorType"
                label={t(`${NS}.donorType`, "Donor Classification")}
              >
                {(fieldProps) => (
                  <Select
                    value={formData.donorType}
                    onValueChange={(val) => setFormData({ ...formData, donorType: val })}
                    disabled={loading}
                  >
                    <SelectTrigger id={fieldProps.id}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent data-lenis-prevent>
                      <SelectItem value="Individual">{t(`${NS}.typeIndividual`, "Individual")}</SelectItem>
                      <SelectItem value="Corporate">{t(`${NS}.typeCorporate`, "Corporate")}</SelectItem>
                      <SelectItem value="Foundation">{t(`${NS}.typeFoundation`, "Foundation")}</SelectItem>
                      <SelectItem value="Organization">{t(`${NS}.typeOrganization`, "Organization")}</SelectItem>
                      <SelectItem value="Embassy">{t(`${NS}.typeEmbassy`, "Embassy")}</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              </AccessibleFormField>
            </div>

            {/* Organization / Embassy specific fields */}
            {isOrgOrEmbassy && (
              <>
                <div>
                  <AccessibleFormField
                    id="establishmentDate"
                    label={t(`${NS}.establishmentDate`, "Establishment Date")}
                    optionalLabel="Optional"
                  >
                    {(fieldProps) => (
                      <Input
                        {...fieldProps}
                        type="date"
                        value={formData.establishmentDate}
                        onChange={(e) =>
                          setFormData({ ...formData, establishmentDate: e.target.value })
                        }
                        disabled={loading}
                      />
                    )}
                  </AccessibleFormField>
                </div>

                <div className="sm:col-span-2">
                  <AccessibleFormField
                    id="primaryAid"
                    label={t(`${NS}.primaryAid`, "Primary Aid Category Focus")}
                    optionalLabel="Optional"
                  >
                    {(fieldProps) => (
                      <Select
                        value={formData.primaryAid}
                        onValueChange={(val) =>
                          setFormData({
                            ...formData,
                            primaryAid: val as DonorFormData["primaryAid"],
                          })
                        }
                        disabled={loading}
                      >
                        <SelectTrigger id={fieldProps.id}>
                          <SelectValue placeholder={t(`${NS}.primaryAidPh`, "Select primary focus")} />
                        </SelectTrigger>
                        <SelectContent data-lenis-prevent>
                          <SelectItem value="emergency_relief">{t(`${NS}.aidEmergencyRelief`, "Emergency Relief")}</SelectItem>
                          <SelectItem value="child_welfare">{t(`${NS}.aidChildWelfare`, "Child Welfare")}</SelectItem>
                          <SelectItem value="medical_aid">{t(`${NS}.aidMedical`, "Medical Aid")}</SelectItem>
                          <SelectItem value="food_distribution">{t(`${NS}.aidFoodDistribution`, "Food Distribution")}</SelectItem>
                          <SelectItem value="education_fund">{t(`${NS}.aidEducation`, "Education Fund")}</SelectItem>
                          <SelectItem value="wash_programs">{t(`${NS}.aidWash`, "WASH Programs")}</SelectItem>
                          <SelectItem value="other">{t(`${NS}.aidOther`, "Other Support")}</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  </AccessibleFormField>
                </div>

                <div className="sm:col-span-2">
                  <ImageUpload
                    label={t(`${NS}.logo`, "Organization Logo / Emblem")}
                    value={formData.logo}
                    onChange={(url) => setFormData({ ...formData, logo: url })}
                    disabled={loading}
                    uploadPath="/upload/donor-logo"
                    fieldName="logo"
                  />
                </div>
              </>
            )}
          </div>
        </FormSection>

        {/* Section 2: Contact Information */}
        <FormSection
          title={t(`${NS}.contactInfo`, "Contact Information")}
          description={t(`${NS}.contactInfoDesc`, "Direct communication channels")}
          icon={<Phone className="h-5 w-5" />}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <AccessibleFormField
              id="email"
              label={t(`${NS}.email`, "Email Address")}
              optionalLabel={formData.donorType !== "Individual" ? "Optional" : undefined}
              error={getFieldError("email")}
            >
              {(fieldProps) => (
                <Input
                  {...fieldProps}
                  type="email"
                  value={formData.email}
                  onChange={(e) => {
                    setFormData({ ...formData, email: e.target.value });
                    if (serverErrors.email) setServerErrors({ ...serverErrors, email: "" });
                  }}
                  onBlur={() => handleBlur("email")}
                  placeholder={t(`${NS}.emailPh`, "donor@example.com")}
                  disabled={loading}
                />
              )}
            </AccessibleFormField>

            <AccessibleFormField
              id="phone"
              label={t(`${NS}.phone`, "Phone Number")}
              optionalLabel={formData.donorType !== "Individual" ? "Optional" : undefined}
              helperText="Ethiopian format: +251 9... or 09..."
              error={getFieldError("phone")}
            >
              {(fieldProps) => (
                <Input
                  {...fieldProps}
                  ref={phoneRef}
                  value={formData.phone}
                  onChange={(e) => {
                    handlePhoneChangeWithCursor(e.target, (formatted) => {
                      setFormData({ ...formData, phone: formatted });
                    });
                    if (serverErrors.phone) setServerErrors({ ...serverErrors, phone: "" });
                  }}
                  onBlur={() => handleBlur("phone")}
                  placeholder={t(`${NS}.phonePh`, "+251 91 234 5678")}
                  disabled={loading}
                />
              )}
            </AccessibleFormField>
          </div>
        </FormSection>

        {/* Section 3: Notes & Documentation */}
        <FormSection
          title={t(`${NS}.additionalInfo`, "Additional Information")}
          description={t(`${NS}.additionalInfoDesc`, "Internal remarks and background information")}
          icon={<FileText className="h-5 w-5" />}
          collapsible
          defaultOpen={true}
        >
          <AccessibleFormField
            id="notes"
            label={t(`${NS}.notes`, "Internal Notes")}
            optionalLabel="Optional"
          >
            {(fieldProps) => (
              <Textarea
                {...fieldProps}
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder={t(`${NS}.notesPh`, "Special agreements, contact preferences, partnership history...")}
                rows={4}
                disabled={loading}
              />
            )}
          </AccessibleFormField>
        </FormSection>

        {/* Sticky Form Actions Bar */}
        <FormActionsBar
          isSticky
          draftStatus={{
            isSaving: isDraftSaving,
            hasDraft,
            lastSaved: draftTimestamp,
            hasRequiredFields:
              formData.name.trim().length >= 2 &&
              (formData.donorType !== "Individual" ||
                (formData.email.trim().length > 0 && formData.phone.trim().length > 0)),
          }}
          submitLabel={isEditMode ? t(`${NS}.updateDonor`, "Update Donor") : t(`${NS}.createDonor`, "Register Donor")}
          cancelLabel={t(`${NS}.cancel`, "Cancel")}
          onCancel={() =>
            requestSafeClose(() => {
              clearDraft();
              navigate("/dashboard/donors");
            })
          }
          isSubmitting={loading}
          isDisabled={loading}
        />
      </form>

      {/* Unsaved changes confirmation dialog */}
      <UnsavedChangesDialog
        open={showConfirmModal}
        title="Discard donor details?"
        description="You have unsaved changes in this donor form. Discarding will lose the entered contributor profile."
        confirmLabel="Discard & Exit"
        cancelLabel="Continue Editing"
        onConfirm={confirmDiscard}
        onCancel={cancelDiscard}
      />
    </div>
  );
};

export default DonorForm;
