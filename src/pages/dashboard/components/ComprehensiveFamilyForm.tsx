import React, { useState, useRef, useEffect, useId } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import {
  Plus,
  Trash2,
  User,
  Save,
  Heart,
  Accessibility,
  Home,
  Users,
  FileText,
  AlertCircle,
  RotateCcw,
  ChevronDown,
  Building2,
  MapPin,
} from "lucide-react";
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";
import { familyApi } from "@/services/api.service";
import ImageUpload from "@/components/ImageUpload";
import DocumentUpload from "@/components/DocumentUpload";
import type { DocumentItem } from "@/components/DocumentUpload";

// Shared UX Infrastructure
import { useFormDraft } from "@/hooks/use-form-draft";
import { useUnsavedChanges } from "@/hooks/use-unsaved-changes";
import { useNetworkStatus } from "@/hooks/use-network-status";
import { useHaptics } from "@/hooks/use-haptics";
import {
  cleanPhoneNumber,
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

export interface BeneficiaryFormData {
  tempId: string;
  fullName: string;
  age?: string;
  ageGroup: "child" | "teen" | "adult" | "";
  gender: string;
  beneficiaryType: string;
  relationshipToHead?: string;
  isOrphan: boolean;
  orphanType: string;
  occupation?: string;
  monthlyIncome?: string;
  educationStatus?: string;
  healthStatus?: string;
  photoUrl: string;
  isFamilyHead: boolean;
  notes?: string;
  memberClassification: string;
}

interface FamilyDataState {
  familyName: string;
  primaryPhone: string;
  secondaryPhone: string;
  housingStatus: string;
  monthlyRentAmount: string;
  subCity: string;
  woreda: string;
  zone: string;
  block: string;
  houseNumber: string;
  landmark: string;
  localMosque: string;
  address: string;
  description: string;
  familySize: string;
  childrenCount: string;
  urgencyLevel: string;
  notes: string;
}

export default function ComprehensiveFamilyForm() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { toast } = useToast();
  const haptics = useHaptics();
  const { isOnline, wasOffline } = useNetworkStatus();
  const formRef = useRef<HTMLFormElement>(null);
  const phoneInputRef = useRef<HTMLInputElement>(null);

  const [isHousingOpen, setIsHousingOpen] = useState(false);
  const [isMemberDetailsOpen, setIsMemberDetailsOpen] = useState(false);

  const initialFamilyData: FamilyDataState = {
    familyName: "",
    primaryPhone: "",
    secondaryPhone: "",
    housingStatus: "",
    monthlyRentAmount: "",
    subCity: "",
    woreda: "",
    zone: "",
    block: "",
    houseNumber: "",
    landmark: "",
    localMosque: "",
    address: "",
    description: "",
    familySize: "",
    childrenCount: "",
    urgencyLevel: "medium",
    notes: "",
  };

  const initialMemberData: BeneficiaryFormData = {
    tempId: "",
    fullName: "",
    age: "",
    ageGroup: "",
    gender: "",
    beneficiaryType: "child",
    relationshipToHead: "",
    isOrphan: false,
    orphanType: "none",
    occupation: "",
    monthlyIncome: "",
    educationStatus: "",
    healthStatus: "",
    photoUrl: "",
    isFamilyHead: false,
    notes: "",
    memberClassification: "",
  };

  const [familyData, setFamilyData] = useState<FamilyDataState>(initialFamilyData);
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [beneficiaries, setBeneficiaries] = useState<BeneficiaryFormData[]>([]);
  const [currentBeneficiary, setCurrentBeneficiary] = useState<BeneficiaryFormData>(initialMemberData);
  const [loading, setLoading] = useState<boolean>(false);
  const [savingAnother, setSavingAnother] = useState<boolean>(false);

  // Validation & Touched state
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitAttempted, setSubmitAttempted] = useState<boolean>(false);
  const [memberErrors, setMemberErrors] = useState<Record<string, string>>({});

  // Form dirtiness calculation for accidental loss prevention
  const isDirty = Boolean(
    familyData.familyName.trim() ||
    familyData.primaryPhone.trim() ||
    familyData.notes.trim() ||
    familyData.description.trim() ||
    documents.length > 0 ||
    beneficiaries.length > 0
  );

  // Local storage draft autosave
  const {
    hasDraft,
    showRestoreBanner,
    draftTimestamp,
    restoreDraft,
    clearDraft,
    dismissRestoreBanner,
    isSaving: isDraftSaving,
  } = useFormDraft<{
    familyData: FamilyDataState;
    documents: DocumentItem[];
    beneficiaries: BeneficiaryFormData[];
  }>({
    key: "comprehensive_family_create",
    data: { familyData, documents, beneficiaries },
    isDirty,
    enabled: true,
    onRestore: (saved) => {
      if (saved.familyData) setFamilyData(saved.familyData);
      if (saved.documents) setDocuments(saved.documents);
      if (saved.beneficiaries) setBeneficiaries(saved.beneficiaries);
      toast({
        title: "Draft restored",
        description: "Your previous unsaved form session has been restored.",
      });
    },
  });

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
      navigate("/dashboard/families");
    },
  });

  // Autofocus first input on desktop
  useEffect(() => {
    autoFocusFirstFieldOnDesktop(formRef.current);
  }, []);

  // Field validation rules
  const getFieldError = (field: "familyName" | "primaryPhone" | "members"): string | null => {
    const isFieldTouched = touched[field] || submitAttempted;
    if (!isFieldTouched) return null;

    if (field === "familyName") {
      if (!familyData.familyName.trim()) {
        return t("familyForm.validationNameRequired") || "Family name is required";
      }
      if (familyData.familyName.trim().length < 2) {
        return "Family name must be at least 2 characters";
      }
    }

    if (field === "primaryPhone") {
      const clean = cleanPhoneNumber(familyData.primaryPhone);
      if (!clean) {
        return t("familyForm.validationPhoneRequired") || "Phone number is required";
      }
      if (!isValidEthiopianPhone(clean)) {
        return (
          t("familyForm.validationPhoneFormat") ||
          "Enter a valid 10-digit Ethiopian number (+251 9/7... or 09/07...)"
        );
      }
    }

    if (field === "members") {
      if (beneficiaries.length === 0) {
        return t("familyForm.validationMemberRequired") || "Add at least one family member";
      }
      const hasHead = beneficiaries.some((b) => b.isFamilyHead);
      if (!hasHead) {
        return "Please designate one adult member as Head of Family";
      }
    }

    return null;
  };

  const handleBlur = (field: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const handleAgeGroupChange = (ageGroup: "child" | "teen" | "adult") => {
    setCurrentBeneficiary((prev) => ({
      ...prev,
      ageGroup,
      beneficiaryType: ageGroup === "adult" ? "adult" : "child",
      isOrphan: ageGroup === "adult" ? false : prev.isOrphan,
      orphanType: ageGroup === "adult" ? "none" : prev.orphanType,
      memberClassification:
        ageGroup === "adult" ? "" : prev.isOrphan ? "orphan" : "",
    }));
    setMemberErrors((prev) => ({ ...prev, ageGroup: "" }));
  };

  // Add beneficiary
  const addBeneficiary = () => {
    const errors: Record<string, string> = {};
    if (!currentBeneficiary.fullName.trim()) {
      errors.fullName = t("familyForm.validationNameAndAgeRequired") || "Name is required";
    }
    if (!currentBeneficiary.ageGroup) {
      errors.ageGroup = "Select an age group";
    }

    if (Object.keys(errors).length > 0) {
      setMemberErrors(errors);
      haptics.error();
      return;
    }

    const beneficiaryToAdd: BeneficiaryFormData = {
      ...currentBeneficiary,
      tempId: Date.now().toString(),
      fullName: currentBeneficiary.fullName.trim(),
      isFamilyHead: false,
    };

    let updatedBeneficiaries = [...beneficiaries, beneficiaryToAdd];

    // If this is the only adult, automatically make them head of family
    const adults = updatedBeneficiaries.filter((b) => b.beneficiaryType === "adult");
    if (adults.length === 1) {
      updatedBeneficiaries = updatedBeneficiaries.map((b) => ({
        ...b,
        isFamilyHead: b.beneficiaryType === "adult",
      }));
    }

    setBeneficiaries(updatedBeneficiaries);
    setCurrentBeneficiary(initialMemberData);
    setIsMemberDetailsOpen(false);
    setMemberErrors({});
    haptics.success();

    toast({
      title: t("common.success"),
      description: t("familyForm.memberAdded"),
    });
  };

  // Remove beneficiary
  const removeBeneficiary = (tempId: string) => {
    let updated = beneficiaries.filter((b) => b.tempId !== tempId);

    const adults = updated.filter((b) => b.beneficiaryType === "adult");
    if (adults.length === 1) {
      updated = updated.map((b) => ({
        ...b,
        isFamilyHead: b.beneficiaryType === "adult",
      }));
    }

    setBeneficiaries(updated);
    haptics.light();
  };

  // Submit handler
  const handleFormSubmit = async (e?: React.FormEvent, isSaveAndAddAnother = false) => {
    if (e) e.preventDefault();
    setSubmitAttempted(true);

    const nameErr = getFieldError("familyName");
    const phoneErr = getFieldError("primaryPhone");
    const memberErr = getFieldError("members");

    if (nameErr || phoneErr || memberErr) {
      haptics.error();
      toast({
        title: t("familyForm.validationError") || "Please fix the errors below",
        description: nameErr || phoneErr || memberErr || "",
        variant: "destructive",
      });
      scrollToFirstError(formRef.current);
      return;
    }

    const cleanPhone = cleanPhoneNumber(familyData.primaryPhone);
    const headMember =
      beneficiaries.find((b) => b.isFamilyHead) ||
      beneficiaries.find((b) => b.beneficiaryType === "adult") ||
      beneficiaries[0];

    if (!headMember) {
      toast({
        title: "Validation Error",
        description: "Please designate a Head of Family",
        variant: "destructive",
      });
      return;
    }

    if (isSaveAndAddAnother) {
      setSavingAnother(true);
    } else {
      setLoading(true);
    }

    try {
      const membersPayload = beneficiaries.map((m) => {
        const isAdult = m.ageGroup === "adult";
        return {
          fullName: m.fullName.trim(),
          gender: m.gender || undefined,
          age: m.age ? parseInt(m.age, 10) : undefined,
          beneficiaryType: isAdult ? "adult" : "child",
          ageGroup: m.ageGroup,
          relationshipToHead: m.relationshipToHead || (m.isFamilyHead ? "self" : "other"),
          education: m.educationStatus || undefined,
          healthStatus: m.healthStatus || undefined,
          occupation: m.occupation || undefined,
          monthlyIncome: m.monthlyIncome ? parseFloat(m.monthlyIncome) : 0,
          isHead: Boolean(m.isFamilyHead),
          isFamilyHead: Boolean(m.isFamilyHead),
          photoUrl: m.photoUrl || undefined,
          isOrphan: !isAdult ? Boolean(m.isOrphan) : false,
          orphanType: !isAdult && m.isOrphan ? m.orphanType : "none",
          memberClassification: m.memberClassification || undefined,
          notes: m.notes || undefined,
        };
      });

      const familySize =
        familyData.familySize && familyData.familySize.trim() !== ""
          ? parseInt(familyData.familySize, 10)
          : beneficiaries.length;

      const childrenCount =
        familyData.childrenCount && familyData.childrenCount.trim() !== ""
          ? parseInt(familyData.childrenCount, 10)
          : beneficiaries.filter((m) => m.beneficiaryType === "child").length;

      const cleanSecondaryPhone = familyData.secondaryPhone?.trim()
        ? cleanPhoneNumber(familyData.secondaryPhone)
        : undefined;

      const addressDetails = {
        subCity: familyData.subCity?.trim() || "",
        woreda: familyData.woreda?.trim() || "",
        zone: familyData.zone?.trim() || "",
        block: familyData.block?.trim() || "",
        houseNumber: familyData.houseNumber?.trim() || "",
        landmark: familyData.landmark?.trim() || "",
        localMosque: familyData.localMosque?.trim() || "",
      };

      const hasAddressDetails = Object.values(addressDetails).some((v) => Boolean(v));

      const submitData: any = {
        familyName: familyData.familyName.trim(),
        familyHead: headMember.fullName,
        description: familyData.description.trim() || undefined,
        urgencyLevel: familyData.urgencyLevel,
        primaryPhone: cleanPhone,
        secondaryPhone: cleanSecondaryPhone,
        housingStatus: familyData.housingStatus || undefined,
        monthlyRentAmount: familyData.monthlyRentAmount ? parseFloat(familyData.monthlyRentAmount) : 0,
        addressDetails: hasAddressDetails ? addressDetails : undefined,
        address: familyData.address?.trim() || undefined,
        familySize,
        notes: familyData.notes.trim() || undefined,
        documents: documents.length > 0 ? documents : undefined,
        members: membersPayload,
      };

      await familyApi.create(submitData);
      haptics.success();
      clearDraft();

      toast({
        title: t("common.success"),
        description: t("familyForm.registerSuccess", {
          name: familyData.familyName,
          count: beneficiaries.length,
        }),
      });

      if (isSaveAndAddAnother) {
        setFamilyData(initialFamilyData);
        setDocuments([]);
        setBeneficiaries([]);
        setCurrentBeneficiary(initialMemberData);
        setTouched({});
        setSubmitAttempted(false);
        autoFocusFirstFieldOnDesktop(formRef.current);
      } else {
        navigate("/dashboard/families");
      }
    } catch (error: any) {
      haptics.error();
      toast({
        title: t("common.error"),
        description: error.response?.data?.message || t("familyForm.registerError"),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
      setSavingAnother(false);
    }
  };

  return (
    <>
      <form
        ref={formRef}
        onSubmit={(e) => handleFormSubmit(e, false)}
        noValidate
        className="space-y-6 max-w-4xl mx-auto pb-0 sm:pb-8"
      >
        {/* Offline Banner */}
        <OfflineBanner isOnline={isOnline} wasOffline={wasOffline} />

        {/* Draft Restore Notice if available */}
        {showRestoreBanner && draftTimestamp && (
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
                variant="ghost"
                size="sm"
                onClick={dismissRestoreBanner}
                className="h-8 px-3 rounded-xl text-xs font-medium text-muted-foreground hover:text-foreground active:scale-[0.97] transition-[transform,background-color,color] duration-150 ease-out"
              >
                Dismiss
              </Button>
              <Button
                type="button"
                variant="plain"
                size="sm"
                onClick={restoreDraft}
                className="form-btn-primary h-8 px-3.5 rounded-xl text-xs font-medium"
              >
                <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
                Restore Draft
              </Button>
            </div>
          </div>
        )}

        {/* Section 1: Family Basic Information */}
        <FormSection
          title={t("familyForm.familyInformation")}
          description="Enter core identity, emergency level, and verified contact details."
          icon={<Users className="h-5 w-5" />}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {/* Family Name */}
            <AccessibleFormField
              id="familyName"
              label={t("familyForm.familyName")}
              required
              helperText="Legal surname or household identification title."
              error={getFieldError("familyName")}
            >
              {(fieldProps) => (
                <Input
                  {...fieldProps}
                  value={familyData.familyName}
                  onChange={(e) =>
                    setFamilyData({ ...familyData, familyName: e.target.value })
                  }
                  onBlur={() => handleBlur("familyName")}
                  placeholder={t("familyForm.familyNamePlaceholder")}
                  disabled={loading || savingAnother}
                  className="transition-[border-color,box-shadow] duration-150 ease-out focus-visible:ring-2"
                />
              )}
            </AccessibleFormField>

            {/* Primary Phone */}
            <AccessibleFormField
              id="primaryPhone"
              label={t("familyForm.phoneNumber")}
              required
              helperText={t("familyForm.phoneHint") || "Ethiopian phone number (+251 or 09/07)."}
              error={getFieldError("primaryPhone")}
            >
              {(fieldProps) => (
                <Input
                  {...fieldProps}
                  ref={phoneInputRef}
                  type="tel"
                  inputMode="tel"
                  value={familyData.primaryPhone}
                  onChange={(e) =>
                    handlePhoneChangeWithCursor(e.target, (formatted) =>
                      setFamilyData({ ...familyData, primaryPhone: formatted })
                    )
                  }
                  onBlur={() => handleBlur("primaryPhone")}
                  placeholder={t("familyForm.phonePlaceholder") || "+251 91 123 4567"}
                  disabled={loading || savingAnother}
                  className="transition-[border-color,box-shadow] duration-150 ease-out focus-visible:ring-2 font-mono text-sm sm:text-base"
                />
              )}
            </AccessibleFormField>

            {/* Urgency Level */}
            <AccessibleFormField
              id="urgencyLevel"
              label={t("familyForm.urgencyLevel")}
              required
              helperText="Assessment tier determines aid prioritization."
            >
              {(fieldProps) => (
                <Select
                  value={familyData.urgencyLevel}
                  onValueChange={(value) =>
                    setFamilyData({ ...familyData, urgencyLevel: value })
                  }
                  disabled={loading || savingAnother}
                >
                  <SelectTrigger id={fieldProps.id} aria-describedby={fieldProps["aria-describedby"]}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">{t("common.low")}</SelectItem>
                    <SelectItem value="medium">{t("common.medium")}</SelectItem>
                    <SelectItem value="high">{t("common.high")}</SelectItem>
                    <SelectItem value="critical">{t("common.critical")}</SelectItem>
                  </SelectContent>
                </Select>
              )}
            </AccessibleFormField>

            {/* Optional Description / Situation */}
            <AccessibleFormField
              id="description"
              label="Overview / Situation"
              optionalLabel="Optional"
              helperText="Brief summary of hardship or family status."
            >
              {(fieldProps) => (
                <Input
                  {...fieldProps}
                  value={familyData.description}
                  onChange={(e) =>
                    setFamilyData({ ...familyData, description: e.target.value })
                  }
                  placeholder="e.g. Internally displaced, single parent household"
                  disabled={loading || savingAnother}
                />
              )}
            </AccessibleFormField>
          </div>

          {/* Notes */}
          <AccessibleFormField
            id="notes"
            label={t("familyForm.notes")}
            optionalLabel="Optional"
            helperText="Internal case notes, medical flags, or delivery instructions."
          >
            {(fieldProps) => (
              <Textarea
                {...fieldProps}
                value={familyData.notes}
                onChange={(e) =>
                  setFamilyData({ ...familyData, notes: e.target.value })
                }
                placeholder={t("familyForm.notesPlaceholder")}
                rows={3}
                disabled={loading || savingAnother}
                className="resize-y min-h-[72px]"
              />
            )}
          </AccessibleFormField>

          {/* Collapsible: Living Conditions & Address (Optional Import Fields) */}
          <div className="pt-1">
            <Collapsible
              open={isHousingOpen}
              onOpenChange={setIsHousingOpen}
              className="rounded-xl border border-border/60 bg-muted/20 overflow-hidden transition-[border-color,background-color] duration-150 ease-out"
            >
              <CollapsibleTrigger asChild>
                <button
                  type="button"
                  className="form-collapsible-trigger w-full flex items-center justify-between gap-3 p-3.5 sm:p-4 text-left rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                >
                  <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
                    <div className="h-8 w-8 sm:h-9 sm:w-9 rounded-lg bg-primary/10 border border-primary/20 text-primary flex items-center justify-center shrink-0 mt-0.5 sm:mt-0">
                      <Home className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="text-xs sm:text-sm font-semibold text-foreground flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 leading-snug">
                        <span>Living Conditions &amp; Structured Address</span>
                        <span className="text-[11px] font-normal text-muted-foreground">(Optional)</span>
                      </h4>
                      <p className="text-[11px] sm:text-xs text-muted-foreground mt-0.5 leading-snug">
                        Secondary phone, tenancy, rent, and local administrative landmarks.
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 inline-flex items-center gap-1 rounded-full px-2 sm:px-2.5 h-8 text-xs font-medium text-muted-foreground">
                    <span className="hidden sm:inline">{isHousingOpen ? "Hide" : "Show Fields"}</span>
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]",
                        isHousingOpen && "rotate-180"
                      )}
                    />
                  </span>
                </button>
              </CollapsibleTrigger>

              <CollapsibleContent className="px-3.5 pb-3.5 sm:px-4 sm:pb-4 pt-3.5 border-t border-border/40 space-y-4 animate-in fade-in-0 duration-150">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Secondary Phone */}
                  <div className="space-y-1.5">
                    <Label htmlFor="secondaryPhone" className="text-xs font-medium text-foreground">
                      Secondary Contact Phone
                    </Label>
                    <Input
                      id="secondaryPhone"
                      type="tel"
                      value={familyData.secondaryPhone}
                      onChange={(e) =>
                        handlePhoneChangeWithCursor(e.target, (formatted) =>
                          setFamilyData({ ...familyData, secondaryPhone: formatted })
                        )
                      }
                      placeholder="+251 91 234 5678"
                      disabled={loading || savingAnother}
                      className="h-9 text-xs rounded-lg"
                    />
                  </div>

                  {/* Housing Status */}
                  <div className="space-y-1.5">
                    <Label htmlFor="housingStatus" className="text-xs font-medium text-foreground">
                      Housing Status
                    </Label>
                    <Select
                      value={familyData.housingStatus || "none"}
                      onValueChange={(val) =>
                        setFamilyData({
                          ...familyData,
                          housingStatus: val === "none" ? "" : val,
                        })
                      }
                      disabled={loading || savingAnother}
                    >
                      <SelectTrigger id="housingStatus" className="h-9 text-xs rounded-lg">
                        <SelectValue placeholder="Select housing status" />
                      </SelectTrigger>
                      <SelectContent className="text-xs">
                        <SelectItem value="none">Not specified</SelectItem>
                        <SelectItem value="rent">Rented House</SelectItem>
                        <SelectItem value="own">Self-Owned Property</SelectItem>
                        <SelectItem value="sublet">Sublet / Shared Room</SelectItem>
                        <SelectItem value="other">Informal / Sheltered</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Monthly Rent (ETB) */}
                  <div className="space-y-1.5">
                    <Label htmlFor="monthlyRentAmount" className="text-xs font-medium text-foreground">
                      Monthly Rent (ETB)
                    </Label>
                    <Input
                      id="monthlyRentAmount"
                      type="number"
                      min="0"
                      value={familyData.monthlyRentAmount}
                      onChange={(e) =>
                        setFamilyData({ ...familyData, monthlyRentAmount: e.target.value })
                      }
                      placeholder="e.g. 3500"
                      disabled={loading || savingAnother}
                      className="h-9 text-xs rounded-lg"
                    />
                  </div>

                  {/* Sub-city */}
                  <div className="space-y-1.5">
                    <Label htmlFor="subCity" className="text-xs font-medium text-foreground">
                      Sub-city (Kifle Ketema)
                    </Label>
                    <Input
                      id="subCity"
                      value={familyData.subCity}
                      onChange={(e) =>
                        setFamilyData({ ...familyData, subCity: e.target.value })
                      }
                      placeholder="e.g. Bole, Kirkos, Yeka"
                      disabled={loading || savingAnother}
                      className="h-9 text-xs rounded-lg"
                    />
                  </div>

                  {/* Woreda */}
                  <div className="space-y-1.5">
                    <Label htmlFor="woreda" className="text-xs font-medium text-foreground">
                      Woreda
                    </Label>
                    <Input
                      id="woreda"
                      value={familyData.woreda}
                      onChange={(e) =>
                        setFamilyData({ ...familyData, woreda: e.target.value })
                      }
                      placeholder="e.g. 03 or Woreda 12"
                      disabled={loading || savingAnother}
                      className="h-9 text-xs rounded-lg"
                    />
                  </div>

                  {/* Zone & Block */}
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="zone" className="text-xs font-medium text-foreground">
                        Zone
                      </Label>
                      <Input
                        id="zone"
                        value={familyData.zone}
                        onChange={(e) =>
                          setFamilyData({ ...familyData, zone: e.target.value })
                        }
                        placeholder="Zone 1"
                        disabled={loading || savingAnother}
                        className="h-9 text-xs rounded-lg"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="block" className="text-xs font-medium text-foreground">
                        Block
                      </Label>
                      <Input
                        id="block"
                        value={familyData.block}
                        onChange={(e) =>
                          setFamilyData({ ...familyData, block: e.target.value })
                        }
                        placeholder="Block A"
                        disabled={loading || savingAnother}
                        className="h-9 text-xs rounded-lg"
                      />
                    </div>
                  </div>

                  {/* House Number */}
                  <div className="space-y-1.5">
                    <Label htmlFor="houseNumber" className="text-xs font-medium text-foreground">
                      House Number
                    </Label>
                    <Input
                      id="houseNumber"
                      value={familyData.houseNumber}
                      onChange={(e) =>
                        setFamilyData({ ...familyData, houseNumber: e.target.value })
                      }
                      placeholder="e.g. 1045 or New"
                      disabled={loading || savingAnother}
                      className="h-9 text-xs rounded-lg"
                    />
                  </div>

                  {/* Landmark */}
                  <div className="space-y-1.5">
                    <Label htmlFor="landmark" className="text-xs font-medium text-foreground">
                      Prominent Landmark
                    </Label>
                    <Input
                      id="landmark"
                      value={familyData.landmark}
                      onChange={(e) =>
                        setFamilyData({ ...familyData, landmark: e.target.value })
                      }
                      placeholder="e.g. Behind Health Center"
                      disabled={loading || savingAnother}
                      className="h-9 text-xs rounded-lg"
                    />
                  </div>

                  {/* Local Mosque */}
                  <div className="space-y-1.5 md:col-span-2">
                    <Label htmlFor="localMosque" className="text-xs font-medium text-foreground">
                      Local Mosque
                    </Label>
                    <Input
                      id="localMosque"
                      value={familyData.localMosque}
                      onChange={(e) =>
                        setFamilyData({ ...familyData, localMosque: e.target.value })
                      }
                      placeholder="e.g. Bilal Mosque / Al-Noor"
                      disabled={loading || savingAnother}
                      className="h-9 text-xs rounded-lg"
                    />
                  </div>
                </div>
              </CollapsibleContent>
            </Collapsible>
          </div>
        </FormSection>

        {/* Section 2: Supporting Documents (Progressive Disclosure) */}
        <FormSection
          title={t("familyForm.supportingDocuments")}
          description="Upload national ID, kebele letters, or medical verification certificates."
          icon={<FileText className="h-5 w-5" />}
          collapsible
          defaultOpen={documents.length > 0}
          badge={
            documents.length > 0 ? (
              <span className="text-xs bg-primary/10 text-primary font-medium px-2 py-0.5 rounded-full">
                {documents.length} file{documents.length > 1 ? "s" : ""}
              </span>
            ) : undefined
          }
        >
          <DocumentUpload
            documents={documents}
            onChange={setDocuments}
            disabled={loading || savingAnother}
          />
        </FormSection>

        {/* Section 3: Family Members */}
        <FormSection
          title={t("familyForm.addFamilyMember")}
          description="Add all living members in this household. One adult must be designated as Head of Family."
          icon={<Heart className="h-5 w-5" />}
          badge={
            beneficiaries.length > 0 ? (
              <span className="text-xs bg-primary/10 text-primary font-medium px-2 py-0.5 rounded-full">
                {beneficiaries.length} added
              </span>
            ) : undefined
          }
        >
          {/* Member intake card */}
          <div className="p-4 sm:p-5 rounded-xl border bg-muted/20 dark:bg-muted/10 space-y-4">
            <h4 className="text-sm font-semibold text-foreground flex items-center gap-1.5">
              <Plus className="h-4 w-4 text-primary" />
              Member Information
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Member Full Name */}
              <AccessibleFormField
                id="benFullName"
                label={t("familyForm.fullName")}
                required
                error={memberErrors.fullName}
              >
                {(fieldProps) => (
                  <Input
                    {...fieldProps}
                    value={currentBeneficiary.fullName}
                    onChange={(e) => {
                      setCurrentBeneficiary({
                        ...currentBeneficiary,
                        fullName: e.target.value,
                      });
                      if (memberErrors.fullName) {
                        setMemberErrors((prev) => ({ ...prev, fullName: "" }));
                      }
                    }}
                    placeholder={t("familyForm.fullNamePlaceholder")}
                    disabled={loading || savingAnother}
                  />
                )}
              </AccessibleFormField>

              {/* Age Group */}
              <AccessibleFormField
                id="benAgeGroup"
                label={t("familyForm.age")}
                required
                error={memberErrors.ageGroup}
              >
                {(fieldProps) => (
                  <Select
                    value={currentBeneficiary.ageGroup}
                    onValueChange={(value) =>
                      handleAgeGroupChange(value as "child" | "teen" | "adult")
                    }
                    disabled={loading || savingAnother}
                  >
                    <SelectTrigger id={fieldProps.id}>
                      <SelectValue placeholder={t("familyForm.agePlaceholder")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="child">{t("familyForm.ageChild")} (0–12)</SelectItem>
                      <SelectItem value="teen">{t("familyForm.ageTeen")} (13–17)</SelectItem>
                      <SelectItem value="adult">{t("familyForm.ageAdult")} (18+)</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              </AccessibleFormField>

              {/* Gender */}
              <AccessibleFormField
                id="benGender"
                label={t("familyForm.gender")}
                optionalLabel="Optional"
              >
                {(fieldProps) => (
                  <Select
                    value={currentBeneficiary.gender}
                    onValueChange={(value) =>
                      setCurrentBeneficiary({
                        ...currentBeneficiary,
                        gender: value,
                      })
                    }
                    disabled={loading || savingAnother}
                  >
                    <SelectTrigger id={fieldProps.id}>
                      <SelectValue placeholder={t("familyForm.genderPlaceholder")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">{t("common.male")}</SelectItem>
                      <SelectItem value="female">{t("common.female")}</SelectItem>
                      <SelectItem value="other">{t("common.other")}</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              </AccessibleFormField>
            </div>

            {/* Member Photo */}
            <div className="pt-1">
              <ImageUpload
                label={t("familyForm.memberPhoto")}
                value={currentBeneficiary.photoUrl}
                onChange={(url) =>
                  setCurrentBeneficiary({ ...currentBeneficiary, photoUrl: url })
                }
                disabled={loading || savingAnother}
              />
            </div>

            {/* Conditional child orphan toggle */}
            {currentBeneficiary.ageGroup && currentBeneficiary.ageGroup !== "adult" && (
              <div className="p-3 rounded-lg border bg-background/50 space-y-3 animate-in fade-in-50 duration-150">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="benOrphan" className="text-sm font-medium cursor-pointer">
                      {t("familyForm.orphanToggle")}
                    </Label>
                    <p className="text-xs text-muted-foreground">
                      Mark if child has lost one or both parents
                    </p>
                  </div>
                  <Switch
                    id="benOrphan"
                    checked={currentBeneficiary.isOrphan}
                    onCheckedChange={(checked) =>
                      setCurrentBeneficiary({
                        ...currentBeneficiary,
                        isOrphan: checked,
                        orphanType: checked ? currentBeneficiary.orphanType : "none",
                        memberClassification: checked ? "orphan" : "",
                      })
                    }
                    disabled={loading || savingAnother}
                  />
                </div>

                {currentBeneficiary.isOrphan && (
                  <div className="pt-2 animate-in fade-in-50 duration-150">
                    <AccessibleFormField
                      id="benOrphanType"
                      label={t("familyForm.orphanType")}
                      required
                    >
                      {(fieldProps) => (
                        <Select
                          value={currentBeneficiary.orphanType}
                          onValueChange={(value) =>
                            setCurrentBeneficiary({
                              ...currentBeneficiary,
                              orphanType: value,
                              memberClassification: "orphan",
                            })
                          }
                          disabled={loading || savingAnother}
                        >
                          <SelectTrigger id={fieldProps.id}>
                            <SelectValue placeholder={t("familyForm.orphanTypePlaceholder")} />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="mother">{t("familyForm.lostMother")}</SelectItem>
                            <SelectItem value="father">{t("familyForm.lostFather")}</SelectItem>
                            <SelectItem value="both">{t("familyForm.lostBoth")}</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    </AccessibleFormField>
                  </div>
                )}
              </div>
            )}

            {/* Conditional adult classification */}
            {currentBeneficiary.ageGroup === "adult" && (
              <div className="animate-in fade-in-50 duration-150">
                <AccessibleFormField
                  id="benClassification"
                  label={t("familyForm.classification")}
                  helperText="Special vulnerability category if applicable."
                >
                  {(fieldProps) => (
                    <Select
                      value={currentBeneficiary.memberClassification || "none"}
                      onValueChange={(value) =>
                        setCurrentBeneficiary({
                          ...currentBeneficiary,
                          memberClassification: value === "none" ? "" : value,
                        })
                      }
                      disabled={loading || savingAnother}
                    >
                      <SelectTrigger id={fieldProps.id}>
                        <SelectValue placeholder={t("familyForm.classificationPlaceholder")} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">{t("familyForm.classificationNone")}</SelectItem>
                        <SelectItem value="disabled_disease">
                          <span className="flex items-center gap-2">
                            <Heart className="h-4 w-4 text-pink-500" />
                            {t("familyForm.classificationDisabled")}
                          </span>
                        </SelectItem>
                        <SelectItem value="old_age">
                          <span className="flex items-center gap-2">
                            <Accessibility className="h-4 w-4 text-purple-500" />
                            {t("familyForm.classificationOldAge")}
                          </span>
                        </SelectItem>
                        <SelectItem value="single_mother">
                          <span className="flex items-center gap-2">
                            <Home className="h-4 w-4 text-amber-500" />
                            {t("familyForm.classificationSingleMother")}
                          </span>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                </AccessibleFormField>
              </div>
            )}

            {/* Collapsible: Member Detailed Socio-Economic Profile (Optional) */}
            <Collapsible
              open={isMemberDetailsOpen}
              onOpenChange={setIsMemberDetailsOpen}
              className="rounded-xl border border-border/50 bg-muted/20 overflow-hidden transition-[border-color,background-color] duration-150 ease-out"
            >
              <CollapsibleTrigger asChild>
                <button
                  type="button"
                  className="form-collapsible-trigger w-full flex items-center justify-between gap-2.5 p-3 sm:px-3.5 sm:py-3 text-left rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                >
                  <span className="text-xs font-semibold text-muted-foreground flex items-center gap-2 min-w-0 flex-1 flex-wrap leading-snug">
                    <User className="h-3.5 w-3.5 text-primary shrink-0" />
                    <span>Detailed Socio-Economic Profile</span>
                    <span className="font-normal">(Optional)</span>
                  </span>
                  <span className="shrink-0 inline-flex items-center gap-1 rounded-full px-2 h-7 text-xs font-medium text-muted-foreground">
                    <span className="hidden sm:inline">{isMemberDetailsOpen ? "Hide Details" : "Add Details"}</span>
                    <ChevronDown
                      className={cn(
                        "h-3.5 w-3.5 transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]",
                        isMemberDetailsOpen && "rotate-180"
                      )}
                    />
                  </span>
                </button>
              </CollapsibleTrigger>

              <CollapsibleContent className="space-y-3 px-3 pb-3 sm:px-3.5 sm:pb-3.5 pt-2.5 border-t border-border/40 animate-in fade-in-0 duration-150">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Exact Age */}
                  <div className="space-y-1">
                    <Label htmlFor="memAge" className="text-xs font-medium text-muted-foreground">Exact Age (Years)</Label>
                    <Input
                      id="memAge"
                      type="number"
                      min="0"
                      max="130"
                      placeholder="e.g. 34"
                      value={currentBeneficiary.age || ""}
                      onChange={(e) => setCurrentBeneficiary({ ...currentBeneficiary, age: e.target.value })}
                      className="h-8 text-xs rounded-lg"
                    />
                  </div>

                  {/* Relationship to Head */}
                  <div className="space-y-1">
                    <Label htmlFor="memRel" className="text-xs font-medium text-muted-foreground">Relationship to Head</Label>
                    <Select
                      value={currentBeneficiary.relationshipToHead || "other"}
                      onValueChange={(val) => setCurrentBeneficiary({ ...currentBeneficiary, relationshipToHead: val })}
                    >
                      <SelectTrigger id="memRel" className="h-8 text-xs rounded-lg">
                        <SelectValue placeholder="Select relationship" />
                      </SelectTrigger>
                      <SelectContent className="text-xs">
                        <SelectItem value="self">Self (Head)</SelectItem>
                        <SelectItem value="spouse">Spouse</SelectItem>
                        <SelectItem value="child">Child / Dependent</SelectItem>
                        <SelectItem value="parent">Parent</SelectItem>
                        <SelectItem value="sibling">Sibling</SelectItem>
                        <SelectItem value="other">Other Relative</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Education Status */}
                  <div className="space-y-1">
                    <Label htmlFor="memEdu" className="text-xs font-medium text-muted-foreground">Education Level</Label>
                    <Input
                      id="memEdu"
                      placeholder="e.g. Primary, Grade 8, Illiterate..."
                      value={currentBeneficiary.educationStatus || ""}
                      onChange={(e) => setCurrentBeneficiary({ ...currentBeneficiary, educationStatus: e.target.value })}
                      className="h-8 text-xs rounded-lg"
                    />
                  </div>

                  {/* Health Status */}
                  <div className="space-y-1">
                    <Label htmlFor="memHealth" className="text-xs font-medium text-muted-foreground">Health Status</Label>
                    <Input
                      id="memHealth"
                      placeholder="e.g. Healthy, Diabetes, Asthma..."
                      value={currentBeneficiary.healthStatus || ""}
                      onChange={(e) => setCurrentBeneficiary({ ...currentBeneficiary, healthStatus: e.target.value })}
                      className="h-8 text-xs rounded-lg"
                    />
                  </div>

                  {/* Occupation */}
                  <div className="space-y-1">
                    <Label htmlFor="memOcc" className="text-xs font-medium text-muted-foreground">Occupation</Label>
                    <Input
                      id="memOcc"
                      placeholder="e.g. Day Laborer, Trader, None..."
                      value={currentBeneficiary.occupation || ""}
                      onChange={(e) => setCurrentBeneficiary({ ...currentBeneficiary, occupation: e.target.value })}
                      className="h-8 text-xs rounded-lg"
                    />
                  </div>

                  {/* Monthly Income (ETB) */}
                  <div className="space-y-1">
                    <Label htmlFor="memIncome" className="text-xs font-medium text-muted-foreground">Monthly Income (ETB)</Label>
                    <Input
                      id="memIncome"
                      type="number"
                      min="0"
                      placeholder="e.g. 2500"
                      value={currentBeneficiary.monthlyIncome || ""}
                      onChange={(e) => setCurrentBeneficiary({ ...currentBeneficiary, monthlyIncome: e.target.value })}
                      className="h-8 text-xs rounded-lg"
                    />
                  </div>
                </div>
              </CollapsibleContent>
            </Collapsible>

            {/* Add to family button */}
            <Button
              type="button"
              onClick={addBeneficiary}
              disabled={loading || savingAnother}
              variant="plain"
              className="form-btn-secondary w-full sm:w-auto rounded-xl h-10 sm:h-9 px-4"
            >
              <Plus className="h-4 w-4 mr-2" />
              {t("familyForm.addToFamily")}
            </Button>
          </div>

          {/* Members list display & head selection */}
          {beneficiaries.length > 0 && (
            <div className="space-y-4 pt-2">
              {/* Head of Family Selection Card */}
              {beneficiaries.some((b) => b.beneficiaryType === "adult") && (
                <div className="p-4 rounded-xl border bg-primary/5 dark:bg-primary/10 space-y-2">
                  <Label htmlFor="selectHead" className="text-sm font-semibold flex items-center gap-1.5">
                    <User className="h-4 w-4 text-primary" />
                    {t("familyForm.headOfFamily")} *
                  </Label>
                  <Select
                    value={beneficiaries.find((b) => b.isFamilyHead)?.tempId || "none"}
                    onValueChange={(tempId) => {
                      setBeneficiaries(
                        beneficiaries.map((b) => ({
                          ...b,
                          isFamilyHead: b.tempId === tempId,
                        }))
                      );
                    }}
                    disabled={loading || savingAnother}
                  >
                    <SelectTrigger id="selectHead" className="bg-background">
                      <SelectValue placeholder={t("familyForm.selectHeadPlaceholder")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">{t("familyForm.noHeadSelected")}</SelectItem>
                      {beneficiaries
                        .filter((b) => b.beneficiaryType === "adult")
                        .map((ben) => (
                          <SelectItem key={ben.tempId} value={ben.tempId}>
                            {ben.fullName} (Adult)
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    {t("familyForm.headHelper") || "One adult member must be designated as household head."}
                  </p>
                </div>
              )}

              {/* Members listing */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-muted-foreground px-1">
                  <span>
                    {beneficiaries.length} Member{beneficiaries.length > 1 ? "s" : ""} added
                  </span>
                  <span>
                    {beneficiaries.filter((b) => b.beneficiaryType === "adult").length} Adults •{" "}
                    {beneficiaries.filter((b) => b.beneficiaryType === "child").length} Children
                  </span>
                </div>

                <div className="divide-y divide-border border rounded-xl overflow-hidden bg-card">
                  {beneficiaries.map((ben) => (
                    <div
                      key={ben.tempId}
                      className="flex items-center justify-between p-3 sm:p-4 hover:bg-muted/30 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {ben.photoUrl ? (
                          <div className="w-10 h-10 rounded-full overflow-hidden border flex-shrink-0">
                            <img
                              src={ben.photoUrl}
                              alt={ben.fullName}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center flex-shrink-0 text-muted-foreground">
                            <User className="h-5 w-5" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="font-medium text-sm text-foreground truncate flex items-center gap-2">
                            <span>{ben.fullName}</span>
                            {ben.isFamilyHead && (
                              <span className="text-[11px] font-semibold bg-primary/15 text-primary px-2 py-0.5 rounded-full">
                                {t("familyForm.familyHead") || "Head"}
                              </span>
                            )}
                          </p>
                          <p className="text-xs text-muted-foreground truncate">
                            {ben.ageGroup ? t(`familyForm.age${ben.ageGroup.charAt(0).toUpperCase() + ben.ageGroup.slice(1)}`) : ""}
                            {ben.age ? ` (${ben.age} yrs)` : ""}
                            {ben.relationshipToHead && ben.relationshipToHead !== "other" ? ` • ${ben.relationshipToHead}` : ""}
                            {ben.gender ? ` • ${t(`common.${ben.gender}`)}` : ""}
                            {ben.isOrphan ? ` • Orphan (${ben.orphanType})` : ""}
                            {ben.occupation ? ` • ${ben.occupation}` : ""}
                            {ben.monthlyIncome ? ` (${ben.monthlyIncome} ETB)` : ""}
                          </p>
                        </div>
                      </div>

                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeBeneficiary(ben.tempId)}
                        disabled={loading || savingAnother}
                        className="text-muted-foreground hover:text-destructive h-8 w-8 rounded-full shrink-0 active:scale-[0.97] transition-[transform,background-color,color] duration-150 ease-out"
                        aria-label={`Remove ${ben.fullName}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Inline error for missing members or missing head */}
          {getFieldError("members") && (
            <div
              role="alert"
              className="p-3 rounded-lg bg-destructive/10 text-destructive text-xs font-medium flex items-center gap-2 animate-in fade-in-50 duration-150"
            >
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              <span>{getFieldError("members")}</span>
            </div>
          )}
        </FormSection>

        {/* Form Action Bar */}
        <FormActionsBar
          submitLabel={
            beneficiaries.length > 0
              ? t("familyForm.registerFamily", { count: beneficiaries.length }) || `Register Family (${beneficiaries.length})`
              : "Register Family"
          }
          submitIcon={<Save className="h-4 w-4 mr-2" />}
          cancelLabel={t("common.cancel") || "Cancel"}
          isSubmitting={loading}
          isSavingAndAdding={savingAnother}
          isDisabled={loading || savingAnother}
          onCancel={() =>
            requestSafeClose(() => {
              clearDraft();
              navigate("/dashboard/families");
            })
          }
          saveAndAddAnotherLabel="Save & Add Another"
          onSaveAndAddAnother={() => handleFormSubmit(undefined, true)}
          draftStatus={{
            hasDraft,
            isSaving: isDraftSaving,
            lastSaved: draftTimestamp,
            hasRequiredFields:
              familyData.familyName.trim().length > 0 &&
              isValidEthiopianPhone(cleanPhoneNumber(familyData.primaryPhone)) &&
              beneficiaries.length > 0 &&
              beneficiaries.some((b) => b.isFamilyHead),
          }}
          isSticky
        />
      </form>

      {/* Unsaved Changes Confirmation Dialog */}
      <UnsavedChangesDialog
        open={showConfirmModal}
        title="Discard unsaved family data?"
        description="You have unsaved changes in this registration form. If you leave now, the information entered will be discarded."
        confirmLabel="Discard & Leave"
        cancelLabel="Continue Editing"
        onConfirm={confirmDiscard}
        onCancel={cancelDiscard}
      />
    </>
  );
}
