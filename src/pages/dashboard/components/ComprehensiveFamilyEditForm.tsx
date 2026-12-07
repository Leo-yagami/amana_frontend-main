import React, { useEffect, useState, useRef } from "react";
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
  Edit2,
  User,
  Save,
  Loader2,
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

interface ComprehensiveFamilyEditFormProps {
  familyId: string;
}

export interface MemberFormData {
  tempId: string;
  fullName: string;
  age?: string;
  ageGroup: "child" | "teen" | "adult" | "";
  gender: string;
  relationshipToHead?: string;
  educationStatus?: string;
  healthStatus?: string;
  occupation?: string;
  monthlyIncome?: string;
  photoUrl: string;
  isOrphan: boolean;
  orphanType: string;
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
  urgencyLevel: string;
  notes: string;
}

export default function ComprehensiveFamilyEditForm({
  familyId,
}: ComprehensiveFamilyEditFormProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { toast } = useToast();
  const haptics = useHaptics();
  const { isOnline, wasOffline } = useNetworkStatus();

  const formRef = useRef<HTMLFormElement>(null);
  const phoneInputRef = useRef<HTMLInputElement>(null);

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [isHousingOpen, setIsHousingOpen] = useState(false);
  const [isMemberDetailsOpen, setIsMemberDetailsOpen] = useState(false);

  const [familyData, setFamilyData] = useState<FamilyDataState>({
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
    urgencyLevel: "medium",
    notes: "",
  });

  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [members, setMembers] = useState<MemberFormData[]>([]);

  const initialCurrentMember: MemberFormData = {
    tempId: "",
    fullName: "",
    age: "",
    ageGroup: "",
    gender: "",
    relationshipToHead: "",
    educationStatus: "",
    healthStatus: "",
    occupation: "",
    monthlyIncome: "",
    photoUrl: "",
    isOrphan: false,
    orphanType: "none",
    isFamilyHead: false,
    notes: "",
    memberClassification: "",
  };

  const [currentMember, setCurrentMember] = useState<MemberFormData>(initialCurrentMember);
  const [editingMemberTempId, setEditingMemberTempId] = useState<string | null>(null);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [memberErrors, setMemberErrors] = useState<Record<string, string>>({});
  const [initialSnapshot, setInitialSnapshot] = useState<string>("");

  // Determine if user has made unsaved edits compared to initial fetched state
  const currentSnapshot = JSON.stringify({ familyData, documents, members });
  const isDirty = initialSnapshot !== "" && initialSnapshot !== currentSnapshot;

  // LocalStorage draft autosave for edit mode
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
    members: MemberFormData[];
  }>({
    key: `comprehensive_family_edit_${familyId}`,
    data: { familyData, documents, members },
    isDirty,
    enabled: !fetching,
    onRestore: (saved) => {
      if (saved.familyData) setFamilyData(saved.familyData);
      if (saved.documents) setDocuments(saved.documents);
      if (saved.members) setMembers(saved.members);
      toast({
        title: "Draft restored",
        description: "Your unsaved edits for this family have been restored.",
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
      navigate(`/dashboard/families/${familyId}`);
    },
  });

  // Fetch initial family data
  useEffect(() => {
    fetchFamily();
  }, [familyId]);

  const fetchFamily = async () => {
    setFetching(true);
    try {
      const response = await familyApi.getById(familyId);
      const family = response.data;

      const loadedFamilyData: FamilyDataState = {
        familyName: family.familyName || "",
        primaryPhone: formatEthiopianPhoneNumber(family.primaryPhone || ""),
        secondaryPhone: formatEthiopianPhoneNumber(family.secondaryPhone || ""),
        housingStatus: family.housingStatus || "",
        monthlyRentAmount: family.monthlyRentAmount ? String(family.monthlyRentAmount) : "",
        subCity: family.addressDetails?.subCity || "",
        woreda: family.addressDetails?.woreda || "",
        zone: family.addressDetails?.zone || "",
        block: family.addressDetails?.block || "",
        houseNumber: family.addressDetails?.houseNumber || "",
        landmark: family.addressDetails?.landmark || "",
        localMosque: family.addressDetails?.localMosque || "",
        address: family.address || "",
        description: family.description || "",
        urgencyLevel: family.urgencyLevel || "medium",
        notes: family.notes || "",
      };

      const hasHousingData = Boolean(
        loadedFamilyData.secondaryPhone ||
        loadedFamilyData.housingStatus ||
        loadedFamilyData.subCity ||
        loadedFamilyData.woreda ||
        loadedFamilyData.landmark
      );
      if (hasHousingData) {
        setIsHousingOpen(true);
      }

      const loadedDocs: DocumentItem[] = family.documents || [];

      const mappedMembers: MemberFormData[] = (family.members || []).map(
        (m: any, index: number) => ({
          tempId: `${m._id || index}-${Date.now()}`,
          fullName: m.fullName || "",
          age: m.age ? String(m.age) : "",
          ageGroup: m.ageGroup || (m.beneficiaryType === "adult" ? "adult" : "child"),
          gender: m.gender || "",
          relationshipToHead: m.relationshipToHead || "",
          educationStatus: m.education || "",
          healthStatus: m.healthStatus || "",
          occupation: m.occupation || "",
          monthlyIncome: m.monthlyIncome ? String(m.monthlyIncome) : "",
          photoUrl: m.photoUrl || "",
          isOrphan: m.isOrphan || false,
          orphanType: m.orphanType || "none",
          isFamilyHead: family.familyHead
            ? family.familyHead === m.fullName
            : Boolean(m.isHead),
          notes: m.notes || "",
          memberClassification: m.memberClassification || "",
        })
      );

      setFamilyData(loadedFamilyData);
      setDocuments(loadedDocs);
      setMembers(mappedMembers);
      setInitialSnapshot(
        JSON.stringify({
          familyData: loadedFamilyData,
          documents: loadedDocs,
          members: mappedMembers,
        })
      );
    } catch (err: any) {
      toast({
        title: t("common.error"),
        description: err.response?.data?.message || t("familyForm.fetchError"),
        variant: "destructive",
      });
      navigate("/dashboard/families");
    } finally {
      setFetching(false);
      autoFocusFirstFieldOnDesktop(formRef.current);
    }
  };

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
      if (members.length === 0) {
        return t("familyForm.validationMemberRequired") || "Add at least one family member";
      }
      const hasHead = members.some((m) => m.isFamilyHead);
      if (!hasHead) {
        return t("familyForm.validationHeadRequired") || "Please designate one adult member as Head of Family";
      }
    }

    return null;
  };

  const handleBlur = (field: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const handleAgeGroupChange = (ageGroup: "child" | "teen" | "adult") => {
    setCurrentMember((prev) => ({
      ...prev,
      ageGroup,
      isOrphan: ageGroup === "adult" ? false : prev.isOrphan,
      orphanType: ageGroup === "adult" ? "none" : prev.orphanType,
      memberClassification:
        ageGroup === "adult" ? "" : prev.isOrphan ? "orphan" : "",
    }));
    setMemberErrors((prev) => ({ ...prev, ageGroup: "" }));
  };

  const startEditingMember = (member: MemberFormData) => {
    setEditingMemberTempId(member.tempId);
    setCurrentMember({ ...member });
    if (
      member.educationStatus ||
      member.healthStatus ||
      member.occupation ||
      member.monthlyIncome
    ) {
      setIsMemberDetailsOpen(true);
    }
    setMemberErrors({});
    haptics.light();
  };

  const cancelEditingMember = () => {
    setEditingMemberTempId(null);
    setCurrentMember(initialCurrentMember);
    setIsMemberDetailsOpen(false);
    setMemberErrors({});
  };

  const addMember = () => {
    const errors: Record<string, string> = {};
    if (!currentMember.fullName.trim()) {
      errors.fullName = t("familyForm.validationNameAndAgeRequired") || "Name is required";
    }
    if (!currentMember.ageGroup) {
      errors.ageGroup = "Select an age group";
    }

    if (Object.keys(errors).length > 0) {
      setMemberErrors(errors);
      haptics.error();
      return;
    }

    if (editingMemberTempId) {
      setMembers((prev) =>
        prev.map((m) =>
          m.tempId === editingMemberTempId
            ? { ...currentMember, fullName: currentMember.fullName.trim() }
            : m
        )
      );
      setEditingMemberTempId(null);
      setCurrentMember(initialCurrentMember);
      setIsMemberDetailsOpen(false);
      setMemberErrors({});
      haptics.success();
      toast({
        title: t("common.success"),
        description: t("familyForm.memberUpdated") || "Member updated successfully",
      });
      return;
    }

    const memberToAdd: MemberFormData = {
      ...currentMember,
      tempId: Date.now().toString(),
      fullName: currentMember.fullName.trim(),
    };

    setMembers((prev) => {
      const updated = [...prev, memberToAdd];
      const adults = updated.filter((m) => m.ageGroup === "adult");
      if (adults.length === 1) {
        return updated.map((m) => ({
          ...m,
          isFamilyHead: m.ageGroup === "adult",
        }));
      }
      return updated;
    });

    setCurrentMember(initialCurrentMember);
    setIsMemberDetailsOpen(false);
    setMemberErrors({});
    haptics.success();

    toast({
      title: t("common.success"),
      description: t("familyForm.memberAdded"),
    });
  };

  const removeMember = (tempId: string) => {
    if (editingMemberTempId === tempId) {
      cancelEditingMember();
    }
    setMembers((prev) => {
      const filtered = prev.filter((m) => m.tempId !== tempId);
      const adults = filtered.filter((m) => m.ageGroup === "adult");
      if (adults.length === 1) {
        return filtered.map((m) => ({
          ...m,
          isFamilyHead: m.ageGroup === "adult",
        }));
      }
      return filtered;
    });
    haptics.light();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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
    const head = members.find((m) => m.isFamilyHead);
    if (!head) {
      toast({
        title: t("familyForm.validationHeadRequired"),
        description: "Please designate a Head of Family",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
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

      const membersPayload = members.map((m) => {
        const isAdult = m.ageGroup === "adult";
        return {
          fullName: m.fullName.trim(),
          gender: m.gender || undefined,
          age: m.age ? parseInt(m.age, 10) : undefined,
          ageGroup: m.ageGroup,
          relationshipToHead: m.relationshipToHead || (m.isFamilyHead ? "self" : "other"),
          education: m.educationStatus || undefined,
          healthStatus: m.healthStatus || undefined,
          occupation: m.occupation || undefined,
          monthlyIncome: m.monthlyIncome ? parseFloat(m.monthlyIncome) : 0,
          beneficiaryType: isAdult ? "adult" : "child",
          photoUrl: m.photoUrl || undefined,
          isOrphan: !isAdult ? Boolean(m.isOrphan) : false,
          orphanType: !isAdult && m.isOrphan ? m.orphanType : "none",
          isHead: Boolean(m.isFamilyHead),
          isFamilyHead: Boolean(m.isFamilyHead),
          notes: m.notes || undefined,
          memberClassification: m.memberClassification || undefined,
        };
      });

      const payload: any = {
        familyName: familyData.familyName.trim(),
        primaryPhone: cleanPhone,
        secondaryPhone: cleanSecondaryPhone,
        housingStatus: familyData.housingStatus || undefined,
        monthlyRentAmount: familyData.monthlyRentAmount ? parseFloat(familyData.monthlyRentAmount) : 0,
        addressDetails: hasAddressDetails ? addressDetails : undefined,
        address: familyData.address?.trim() || undefined,
        description: familyData.description?.trim() || undefined,
        urgencyLevel: familyData.urgencyLevel,
        notes: familyData.notes.trim() || "",
        familyHead: head.fullName,
        members: membersPayload,
        documents: documents.length > 0 ? documents : undefined,
        registrationCompleted: true,
        registrationType: "complete",
        registrationStatus: "pending",
      };

      await familyApi.update(familyId, payload);
      haptics.success();
      clearDraft();

      toast({
        title: t("common.success"),
        description: t("familyForm.updateSuccess") || "Family updated successfully",
      });

      navigate(`/dashboard/families/${familyId}`);
    } catch (err: any) {
      haptics.error();
      toast({
        title: t("common.error"),
        description: err.response?.data?.message || t("familyForm.updateError"),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex flex-col items-center justify-center p-16 space-y-4 min-h-[50vh]">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground animate-pulse">
          Loading family record...
        </p>
      </div>
    );
  }

  return (
    <>
      <form
        ref={formRef}
        onSubmit={handleSubmit}
        noValidate
        className="space-y-6 max-w-4xl mx-auto pb-0 sm:pb-8"
      >
        {/* Offline Banner */}
        <OfflineBanner isOnline={isOnline} wasOffline={wasOffline} />

        {/* Draft Restore Notice */}
        {showRestoreBanner && draftTimestamp && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 sm:p-4 rounded-2xl bg-primary/10 border border-primary/20 text-xs sm:text-sm animate-in fade-in-50 slide-in-from-top-1 duration-200">
            <div className="flex items-start sm:items-center gap-2.5 min-w-0">
              <div className="p-1.5 rounded-lg bg-primary/15 text-primary shrink-0 mt-0.5 sm:mt-0">
                <RotateCcw className="h-4 w-4" />
              </div>
              <span className="leading-snug text-foreground/90">
                You have a saved edit draft from{" "}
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
          title={t("familyForm.editFamilyInformation") || "Edit Family Information"}
          description="Update family name, priority tier, and primary contact phone."
          icon={<Users className="h-5 w-5" />}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {/* Family Name */}
            <AccessibleFormField
              id="familyName"
              label={t("familyForm.familyName")}
              required
              helperText="Official family or household name."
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
                  disabled={loading}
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
                  disabled={loading}
                  className="transition-[border-color,box-shadow] duration-150 ease-out focus-visible:ring-2 font-mono text-sm sm:text-base"
                />
              )}
            </AccessibleFormField>

            {/* Urgency Level */}
            <AccessibleFormField
              id="urgencyLevel"
              label={t("familyForm.urgencyLevel")}
              required
              helperText="Determines queue priority for emergency aid distributions."
            >
              {(fieldProps) => (
                <Select
                  value={familyData.urgencyLevel}
                  onValueChange={(value) =>
                    setFamilyData({ ...familyData, urgencyLevel: value })
                  }
                  disabled={loading}
                >
                  <SelectTrigger id={fieldProps.id} aria-describedby={fieldProps["aria-describedby"]}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent data-lenis-prevent>
                    <SelectItem value="low">{t("common.low")}</SelectItem>
                    <SelectItem value="medium">{t("common.medium")}</SelectItem>
                    <SelectItem value="high">{t("common.high")}</SelectItem>
                    <SelectItem value="critical">{t("common.critical")}</SelectItem>
                  </SelectContent>
                </Select>
              )}
            </AccessibleFormField>
          </div>

          {/* Notes */}
          <AccessibleFormField
            id="notes"
            label={t("familyForm.notes")}
            optionalLabel="Optional"
            helperText="Historical context, location notes, or special circumstances."
          >
            {(fieldProps) => (
              <Textarea
                {...fieldProps}
                value={familyData.notes}
                onChange={(e) =>
                  setFamilyData({ ...familyData, notes: e.target.value })
                }
                rows={3}
                disabled={loading}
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
                      disabled={loading}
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
                      disabled={loading}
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
                      disabled={loading}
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
                      disabled={loading}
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
                      disabled={loading}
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
                        disabled={loading}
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
                        disabled={loading}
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
                      disabled={loading}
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
                      disabled={loading}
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
                      disabled={loading}
                      className="h-9 text-xs rounded-lg"
                    />
                  </div>
                </div>
              </CollapsibleContent>
            </Collapsible>
          </div>
        </FormSection>

        {/* Section 2: Supporting Documents */}
        <FormSection
          title={t("familyForm.supportingDocuments")}
          description="Verification IDs, kebele documents, or health certificates."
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
            disabled={loading}
          />
        </FormSection>

        {/* Section 3: Family Members Management */}
        <FormSection
          title={t("familyForm.addFamilyMember")}
          description="Manage all members living in this family household."
          icon={<Heart className="h-5 w-5" />}
          badge={
            members.length > 0 ? (
              <span className="text-xs bg-primary/10 text-primary font-medium px-2 py-0.5 rounded-full">
                {members.length} members
              </span>
            ) : undefined
          }
        >
          {/* Add / Edit member intake card */}
          <div
            className={cn(
              "p-4 sm:p-5 rounded-xl border space-y-4 transition-colors duration-200",
              editingMemberTempId
                ? "bg-primary/5 border-primary/30 ring-1 ring-primary/20"
                : "bg-muted/20 dark:bg-muted/10"
            )}
          >
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-foreground flex items-center gap-1.5">
                {editingMemberTempId ? (
                  <>
                    <Edit2 className="h-4 w-4 text-primary" />
                    <span>
                      Editing: <span className="text-primary font-bold">{currentMember.fullName || "Member"}</span>
                    </span>
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4 text-primary" />
                    <span>Add Member</span>
                  </>
                )}
              </h4>
              {editingMemberTempId && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={cancelEditingMember}
                  className="h-7 px-2.5 rounded-lg text-xs text-muted-foreground hover:text-foreground shrink-0 active:scale-[0.97] transition-[transform,background-color,color] duration-150 ease-out"
                >
                  Cancel Edit
                </Button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Full Name */}
              <AccessibleFormField
                id="memberFullName"
                label={t("familyForm.fullName")}
                required
                error={memberErrors.fullName}
              >
                {(fieldProps) => (
                  <Input
                    {...fieldProps}
                    value={currentMember.fullName}
                    onChange={(e) => {
                      setCurrentMember({
                        ...currentMember,
                        fullName: e.target.value,
                      });
                      if (memberErrors.fullName) {
                        setMemberErrors((prev) => ({ ...prev, fullName: "" }));
                      }
                    }}
                    placeholder={t("familyForm.fullNamePlaceholder")}
                    disabled={loading}
                  />
                )}
              </AccessibleFormField>

              {/* Age Group */}
              <AccessibleFormField
                id="memberAgeGroup"
                label={t("familyForm.ageGroup")}
                required
                error={memberErrors.ageGroup}
              >
                {(fieldProps) => (
                  <Select
                    value={currentMember.ageGroup}
                    onValueChange={(value) =>
                      handleAgeGroupChange(value as "child" | "teen" | "adult")
                    }
                    disabled={loading}
                  >
                    <SelectTrigger id={fieldProps.id}>
                      <SelectValue placeholder={t("familyForm.agePlaceholder")} />
                    </SelectTrigger>
                    <SelectContent data-lenis-prevent>
                      <SelectItem value="child">{t("familyForm.ageChild")} (0–12)</SelectItem>
                      <SelectItem value="teen">{t("familyForm.ageTeen")} (13–17)</SelectItem>
                      <SelectItem value="adult">{t("familyForm.ageAdult")} (18+)</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              </AccessibleFormField>

              {/* Gender */}
              <AccessibleFormField
                id="memberGender"
                label={t("familyForm.gender")}
                optionalLabel="Optional"
              >
                {(fieldProps) => (
                  <Select
                    value={currentMember.gender}
                    onValueChange={(value) =>
                      setCurrentMember({ ...currentMember, gender: value })
                    }
                    disabled={loading}
                  >
                    <SelectTrigger id={fieldProps.id}>
                      <SelectValue placeholder={t("familyForm.genderPlaceholder")} />
                    </SelectTrigger>
                    <SelectContent data-lenis-prevent>
                      <SelectItem value="male">{t("common.male")}</SelectItem>
                      <SelectItem value="female">{t("common.female")}</SelectItem>
                      <SelectItem value="other">{t("common.other")}</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              </AccessibleFormField>
            </div>

            {/* Photo upload */}
            <div className="pt-1">
              <ImageUpload
                label={t("familyForm.memberPhoto")}
                value={currentMember.photoUrl}
                onChange={(url) =>
                  setCurrentMember({ ...currentMember, photoUrl: url })
                }
                disabled={loading}
              />
            </div>

            {/* Child orphan toggle */}
            {currentMember.ageGroup && currentMember.ageGroup !== "adult" && (
              <div className="p-3 rounded-lg border bg-background/50 space-y-3 animate-in fade-in-50 duration-150">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="memberOrphan" className="text-sm font-medium cursor-pointer">
                      {t("familyForm.orphanToggle")}
                    </Label>
                    <p className="text-xs text-muted-foreground">
                      Check if this child has lost one or both parents
                    </p>
                  </div>
                  <Switch
                    id="memberOrphan"
                    checked={currentMember.isOrphan}
                    onCheckedChange={(checked) =>
                      setCurrentMember({
                        ...currentMember,
                        isOrphan: checked,
                        orphanType: checked ? currentMember.orphanType : "none",
                        memberClassification: checked ? "orphan" : "",
                      })
                    }
                    disabled={loading}
                  />
                </div>

                {currentMember.isOrphan && (
                  <div className="pt-2 animate-in fade-in-50 duration-150">
                    <AccessibleFormField
                      id="memberOrphanType"
                      label={t("familyForm.orphanType")}
                      required
                    >
                      {(fieldProps) => (
                        <Select
                          value={currentMember.orphanType}
                          onValueChange={(value) =>
                            setCurrentMember({
                              ...currentMember,
                              orphanType: value,
                              memberClassification: "orphan",
                            })
                          }
                          disabled={loading}
                        >
                          <SelectTrigger id={fieldProps.id}>
                            <SelectValue placeholder={t("familyForm.orphanTypePlaceholder")} />
                          </SelectTrigger>
                          <SelectContent data-lenis-prevent>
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

            {/* Adult classification */}
            {currentMember.ageGroup === "adult" && (
              <div className="animate-in fade-in-50 duration-150">
                <AccessibleFormField
                  id="editMemberClassification"
                  label={t("familyForm.classification")}
                  helperText="Select vulnerability classification if applicable."
                >
                  {(fieldProps) => (
                    <Select
                      value={currentMember.memberClassification || "none"}
                      onValueChange={(value) =>
                        setCurrentMember({
                          ...currentMember,
                          memberClassification: value === "none" ? "" : value,
                        })
                      }
                      disabled={loading}
                    >
                      <SelectTrigger id={fieldProps.id}>
                        <SelectValue placeholder={t("familyForm.classificationPlaceholder")} />
                      </SelectTrigger>
                      <SelectContent data-lenis-prevent>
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
                    <Label htmlFor="memAgeEdit" className="text-xs font-medium text-muted-foreground">Exact Age (Years)</Label>
                    <Input
                      id="memAgeEdit"
                      type="number"
                      min="0"
                      max="130"
                      placeholder="e.g. 34"
                      value={currentMember.age || ""}
                      onChange={(e) => setCurrentMember({ ...currentMember, age: e.target.value })}
                      className="h-8 text-xs rounded-lg"
                    />
                  </div>

                  {/* Relationship to Head */}
                  <div className="space-y-1">
                    <Label htmlFor="memRelEdit" className="text-xs font-medium text-muted-foreground">Relationship to Head</Label>
                    <Select
                      value={currentMember.relationshipToHead || "other"}
                      onValueChange={(val) => setCurrentMember({ ...currentMember, relationshipToHead: val })}
                    >
                      <SelectTrigger id="memRelEdit" className="h-8 text-xs rounded-lg">
                        <SelectValue placeholder="Select relationship" />
                      </SelectTrigger>
                      <SelectContent className="text-xs" data-lenis-prevent>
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
                    <Label htmlFor="memEduEdit" className="text-xs font-medium text-muted-foreground">Education Level</Label>
                    <Input
                      id="memEduEdit"
                      placeholder="e.g. Primary, Grade 8, Illiterate..."
                      value={currentMember.educationStatus || ""}
                      onChange={(e) => setCurrentMember({ ...currentMember, educationStatus: e.target.value })}
                      className="h-8 text-xs rounded-lg"
                    />
                  </div>

                  {/* Health Status */}
                  <div className="space-y-1">
                    <Label htmlFor="memHealthEdit" className="text-xs font-medium text-muted-foreground">Health Status</Label>
                    <Input
                      id="memHealthEdit"
                      placeholder="e.g. Healthy, Diabetes, Asthma..."
                      value={currentMember.healthStatus || ""}
                      onChange={(e) => setCurrentMember({ ...currentMember, healthStatus: e.target.value })}
                      className="h-8 text-xs rounded-lg"
                    />
                  </div>

                  {/* Occupation */}
                  <div className="space-y-1">
                    <Label htmlFor="memOccEdit" className="text-xs font-medium text-muted-foreground">Occupation</Label>
                    <Input
                      id="memOccEdit"
                      placeholder="e.g. Day Laborer, Trader, None..."
                      value={currentMember.occupation || ""}
                      onChange={(e) => setCurrentMember({ ...currentMember, occupation: e.target.value })}
                      className="h-8 text-xs rounded-lg"
                    />
                  </div>

                  {/* Monthly Income (ETB) */}
                  <div className="space-y-1">
                    <Label htmlFor="memIncomeEdit" className="text-xs font-medium text-muted-foreground">Monthly Income (ETB)</Label>
                    <Input
                      id="memIncomeEdit"
                      type="number"
                      min="0"
                      placeholder="e.g. 2500"
                      value={currentMember.monthlyIncome || ""}
                      onChange={(e) => setCurrentMember({ ...currentMember, monthlyIncome: e.target.value })}
                      className="h-8 text-xs rounded-lg"
                    />
                  </div>
                </div>
              </CollapsibleContent>
            </Collapsible>

            {/* Add / Update member button */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <Button
                type="button"
                onClick={addMember}
                disabled={loading}
                variant="plain"
                className={cn(
                  "w-full sm:w-auto rounded-xl h-10 sm:h-9 px-4",
                  editingMemberTempId ? "form-btn-primary" : "form-btn-secondary"
                )}
              >
                {/* {editingMemberTempId ? (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    {t("familyForm.updateMember") || "Update Member"}
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4 mr-2" />
                    {t("familyForm.addToFamily")}
                  </>
                )} */}
                {editingMemberTempId ? (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    {t("familyForm.updateMember", { defaultValue: "Update Member" })}
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4 mr-2" />
                    {t("familyForm.addToFamily", { defaultValue: "Add to Family" })}
                  </>
                )}
              </Button>
              {editingMemberTempId && (
                <Button
                  type="button"
                  variant="plain"
                  onClick={cancelEditingMember}
                  disabled={loading}
                  className="form-btn-cancel w-full sm:w-auto rounded-xl h-10 sm:h-9 px-4"
                >
                  {t("common.cancel") || "Cancel"}
                </Button>
              )}
            </div>
          </div>

          {/* Members list & head selector */}
          {members.length > 0 && (
            <div className="space-y-4 pt-2">
              {/* Select Head */}
              {members.some((m) => m.ageGroup === "adult") && (
                <div className="p-4 rounded-xl border bg-primary/5 dark:bg-primary/10 space-y-2">
                  <Label htmlFor="selectHeadEdit" className="text-sm font-semibold flex items-center gap-1.5">
                    <User className="h-4 w-4 text-primary" />
                    {t("familyForm.headOfFamily")} *
                  </Label>
                  <Select
                    value={members.find((m) => m.isFamilyHead)?.tempId || "none"}
                    onValueChange={(tempId) => {
                      setMembers((prev) =>
                        prev.map((m) => ({
                          ...m,
                          isFamilyHead: m.tempId === tempId,
                        }))
                      );
                    }}
                    disabled={loading}
                  >
                    <SelectTrigger id="selectHeadEdit" className="bg-background">
                      <SelectValue placeholder={t("familyForm.selectAdultPlaceholder") || "Select adult as head"} />
                    </SelectTrigger>
                    <SelectContent data-lenis-prevent>
                      <SelectItem value="none">{t("familyForm.noHeadSelected")}</SelectItem>
                      {members
                        .filter((m) => m.ageGroup === "adult")
                        .map((m) => (
                          <SelectItem key={m.tempId} value={m.tempId}>
                            {m.fullName} (Adult)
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
                  <span>{t("familyForm.familyMembers", { count: members.length })}</span>
                  <span>
                    {members.filter((m) => m.ageGroup === "adult").length} Adults •{" "}
                    {members.filter((m) => m.ageGroup !== "adult").length} Children
                  </span>
                </div>

                <div className="divide-y divide-border border rounded-xl overflow-hidden bg-card">
                  {members.map((m) => (
                    <div
                      key={m.tempId}
                      className={cn(
                        "flex items-center justify-between gap-2 p-3 sm:p-4 transition-[background-color,border-color] duration-150 ease-out",
                        editingMemberTempId === m.tempId
                          ? "bg-primary/10 border-l-4 border-l-primary"
                          : "hover:bg-muted/30"
                      )}
                    >
                      {/* <div className="flex items-center gap-3 min-w-0">
                        {m.photoUrl ? (
                          <div className="w-10 h-10 rounded-full overflow-hidden border flex-shrink-0">
                            <img
                              src={m.photoUrl}
                              alt={m.fullName}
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
                            <span>{m.fullName}</span>
                            {m.isFamilyHead && (
                              <span className="text-[11px] font-semibold bg-primary/15 text-primary px-2 py-0.5 rounded-full">
                                {t("familyForm.headLabel") || "Head"}
                              </span>
                            )}
                          </p>
                          <p className="text-xs text-muted-foreground truncate">
                            {m.ageGroup ? t(`familyForm.age${m.ageGroup.charAt(0).toUpperCase() + m.ageGroup.slice(1)}`) : ""}
                            {m.age ? ` (${m.age} yrs)` : ""}
                            {m.relationshipToHead && m.relationshipToHead !== "other" ? ` • ${m.relationshipToHead}` : ""}
                            {m.gender ? ` • ${t(`common.${m.gender}`)}` : ""}
                            {m.isOrphan ? ` • Orphan (${m.orphanType})` : ""}
                            {m.occupation ? ` • ${m.occupation}` : ""}
                            {m.monthlyIncome ? ` (${m.monthlyIncome} ETB)` : ""}
                          </p>
                        </div>
                      </div> */}
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        {m.photoUrl ? (
                          <div className="w-10 h-10 rounded-full overflow-hidden border shrink-0">
                            <img src={m.photoUrl} alt={m.fullName} className="w-full h-full object-cover" />
                          </div>
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center shrink-0 text-muted-foreground">
                            <User className="h-5 w-5" />
                          </div>
                        )}

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="font-medium text-sm text-foreground truncate">{m.fullName}</span>
                            {m.isFamilyHead && (
                              <span className="shrink-0 text-[11px] font-semibold bg-primary/15 text-primary px-2 py-0.5 rounded-full">
                                {t("familyForm.headLabel", { defaultValue: "Head" })}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground truncate">
                            {m.ageGroup ? t(`familyForm.age${m.ageGroup.charAt(0).toUpperCase() + m.ageGroup.slice(1)}`) : ""}
                            {m.age ? ` (${m.age} yrs)` : ""}
                            {m.relationshipToHead && m.relationshipToHead !== "other" ? ` • ${m.relationshipToHead}` : ""}
                            {m.gender ? ` • ${t(`common.${m.gender}`)}` : ""}
                            {m.isOrphan ? ` • Orphan (${m.orphanType})` : ""}
                            {m.occupation ? ` • ${m.occupation}` : ""}
                            {m.monthlyIncome ? ` (${m.monthlyIncome} ETB)` : ""}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => startEditingMember(m)}
                          disabled={loading}
                          className={cn(
                            "h-8 w-8 rounded-full text-muted-foreground hover:text-foreground active:scale-[0.97] transition-[transform,background-color,color] duration-150 ease-out",
                            editingMemberTempId === m.tempId && "text-primary bg-primary/15"
                          )}
                          aria-label={`Edit ${m.fullName}`}
                        >
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => removeMember(m.tempId)}
                          disabled={loading}
                          className="text-muted-foreground hover:text-destructive h-8 w-8 rounded-full active:scale-[0.97] transition-[transform,background-color,color] duration-150 ease-out"
                          aria-label={`Remove ${m.fullName}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Inline error for missing members or head */}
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

        {/* Action Bar */}
        <FormActionsBar
          submitLabel={t("familyForm.saveChanges") || "Save Changes"}
          submitIcon={<Save className="h-4 w-4 mr-2" />}
          cancelLabel={t("common.cancel") || "Cancel"}
          isSubmitting={loading}
          isDisabled={loading}
          onCancel={() =>
            requestSafeClose(() => {
              clearDraft();
              navigate(`/dashboard/families/${familyId}`);
            })
          }
          draftStatus={{
            hasDraft,
            isSaving: isDraftSaving,
            lastSaved: draftTimestamp,
            hasRequiredFields:
              familyData.familyName.trim().length > 0 &&
              isValidEthiopianPhone(cleanPhoneNumber(familyData.primaryPhone)) &&
              members.length > 0 &&
              members.some((m) => m.isFamilyHead),
          }}
          isSticky
        />
      </form>

      {/* Unsaved Changes Confirmation Modal */}
      <UnsavedChangesDialog
        open={showConfirmModal}
        title="Discard unsaved edits?"
        description="You have unsaved changes to this family profile. If you leave now, your latest changes will not be saved to the database."
        confirmLabel="Discard & Leave"
        cancelLabel="Keep Editing"
        onConfirm={confirmDiscard}
        onCancel={cancelDiscard}
      />
    </>
  );
}