import React, { useState, useEffect, useRef } from "react";
import { beneficiaryApi } from "@/services/api.service";
import { Family } from "@/types/api";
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
import { Loader2, UserPlus, Heart, Sparkles } from "lucide-react";
import ImageUpload from "@/components/ImageUpload";

// Shared UX Infrastructure
import { useFormDraft } from "@/hooks/use-form-draft";
import { useUnsavedChanges } from "@/hooks/use-unsaved-changes";
import { useHaptics } from "@/hooks/use-haptics";
import { scrollToFirstError } from "@/lib/form-accessibility";
import { AccessibleFormField } from "@/components/form/AccessibleFormField";
import { ResponsiveModal } from "@/components/form/ResponsiveModal";
import { UnsavedChangesDialog } from "@/components/form/UnsavedChangesDialog";

interface AddMemberModalProps {
  open: boolean;
  onClose: () => void;
  family: Family | null;
  onSuccess: () => void;
}

interface MemberFormData {
  fullName: string;
  age: string;
  gender: string;
  beneficiaryType: string;
  relationshipToHead: string;
  isOrphan: boolean;
  orphanType: string;
  occupation: string;
  monthlyIncome: string;
  educationStatus: string;
  healthStatus: string;
  photoUrl: string;
  isFamilyHead: boolean;
  notes: string;
}

const initialFormData: MemberFormData = {
  fullName: "",
  age: "",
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
};

const AddMemberModal: React.FC<AddMemberModalProps> = ({
  open,
  onClose,
  family,
  onSuccess,
}) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<MemberFormData>(initialFormData);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const { toast } = useToast();
  const haptics = useHaptics();

  const isDirty = Boolean(
    formData.fullName.trim() ||
    formData.age.trim() ||
    formData.relationshipToHead.trim() ||
    formData.photoUrl ||
    formData.notes.trim()
  );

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
      setFormData(initialFormData);
      onClose();
    },
  });

  // LocalStorage draft autosave
  const { clearDraft } = useFormDraft<MemberFormData>({
    key: `add_member_${family?.id || "temp"}`,
    data: formData,
    enabled: open,
    onRestore: (saved) => {
      setFormData(saved);
      toast({
        title: "Draft restored",
        description: "Restored your previous unsaved member details.",
      });
    },
  });

  const ageToDateOfBirth = (age: number): string => {
    if (!age || age < 0) return "";
    const currentYear = new Date().getFullYear();
    const birthYear = currentYear - age;
    return `${birthYear}-01-01T00:00:00.000Z`;
  };

  useEffect(() => {
    if (open) {
      setFormData(initialFormData);
      setTouched({});
      setSubmitAttempted(false);
    }
  }, [open]);

  const handleAgeChange = (ageVal: string) => {
    const ageNum = parseInt(ageVal, 10);
    const type = Number.isFinite(ageNum) && ageNum >= 18 ? "adult" : "child";
    setFormData((prev) => ({
      ...prev,
      age: ageVal,
      beneficiaryType: type,
      isOrphan: type === "adult" ? false : prev.isOrphan,
      orphanType: type === "adult" ? "none" : prev.orphanType,
    }));
  };

  const getFieldError = (field: "fullName" | "relationshipToHead" | "age"): string | null => {
    const isFieldTouched = touched[field] || submitAttempted;
    if (!isFieldTouched) return null;

    if (field === "fullName") {
      if (!formData.fullName.trim()) return "Full name is required";
      if (formData.fullName.trim().length < 2) return "Name must be at least 2 characters";
    }

    if (field === "relationshipToHead") {
      if (!formData.relationshipToHead.trim()) return "Relationship to head is required";
    }

    if (field === "age") {
      if (!formData.age.trim()) return "Age is required";
      const ageNum = parseInt(formData.age, 10);
      if (isNaN(ageNum) || ageNum < 0 || ageNum > 130) {
        return "Please enter a valid age between 0 and 130";
      }
    }

    return null;
  };

  const handleBlur = (field: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!family) return;
    setSubmitAttempted(true);

    const nameErr = getFieldError("fullName");
    const relErr = getFieldError("relationshipToHead");
    const ageErr = getFieldError("age");

    if (nameErr || relErr || ageErr) {
      haptics.error();
      scrollToFirstError(formRef.current);
      return;
    }

    setLoading(true);

    try {
      const ageNum = parseInt(formData.age, 10);
      const submitData = {
        familyId: family.id,
        fullName: formData.fullName.trim(),
        relationshipToHead: formData.relationshipToHead.trim(),
        age: ageNum,
        dateOfBirth: ageToDateOfBirth(ageNum),
        gender: formData.gender || undefined,
        beneficiaryType: formData.beneficiaryType,
        isOrphan: formData.beneficiaryType === "child" ? Boolean(formData.isOrphan) : false,
        orphanType: formData.beneficiaryType === "child" && formData.isOrphan ? formData.orphanType : "none",
        occupation: formData.beneficiaryType === "adult" ? formData.occupation.trim() || undefined : undefined,
        monthlyIncome:
          formData.beneficiaryType === "adult" && formData.monthlyIncome
            ? parseFloat(formData.monthlyIncome)
            : undefined,
        educationStatus: formData.educationStatus || undefined,
        healthStatus: formData.healthStatus || undefined,
        photoUrl: formData.photoUrl || undefined,
        isFamilyHead: formData.beneficiaryType === "adult" ? Boolean(formData.isFamilyHead) : false,
        verificationStatus: "pending",
        notes: formData.notes.trim() || undefined,
      };

      await beneficiaryApi.create(submitData);
      haptics.success();
      clearDraft();

      toast({
        title: "Member added successfully",
        description: `Added ${formData.fullName} to ${family.familyName}`,
      });

      onSuccess();
      onClose();
    } catch (error: any) {
      haptics.error();
      toast({
        title: "Error adding member",
        description: error.response?.data?.message || "Failed to add family member",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (!family) return null;

  return (
    <>
      <ResponsiveModal
        open={open}
        onOpenChange={(isOpen) => {
          if (!isOpen) {
            requestSafeClose(onClose);
          }
        }}
        title={
          <span className="flex items-center gap-2">
            <UserPlus className="h-5 w-5 text-primary flex-shrink-0" />
            <span>Add Member to {family.familyName}</span>
          </span>
        }
        description={
          <span>
            Family Code: <strong className="text-foreground">{family.familyCode}</strong> • Head:{" "}
            {family.headBeneficiary?.fullName || "Not designated"}
          </span>
        }
        maxWidthClass="max-w-2xl"
      >
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          noValidate
          className="space-y-5"
          data-lenis-prevent
        >
          {/* Identity & Household Role */}
          <div className="p-4 rounded-2xl border border-border/60 bg-muted/20 dark:bg-muted/10 space-y-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              Member Identity
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <AccessibleFormField
                id="fullName"
                label="Full Name"
                required
                error={getFieldError("fullName")}
              >
                {(fieldProps) => (
                  <Input
                    {...fieldProps}
                    value={formData.fullName}
                    onChange={(e) =>
                      setFormData({ ...formData, fullName: e.target.value })
                    }
                    onBlur={() => handleBlur("fullName")}
                    placeholder="e.g. Fatima Mohammed"
                    disabled={loading}
                    className="transition-all focus-visible:ring-2"
                  />
                )}
              </AccessibleFormField>

              <AccessibleFormField
                id="relationshipToHead"
                label="Relationship to Head"
                required
                helperText="e.g. Child, Spouse, Parent, Sibling"
                error={getFieldError("relationshipToHead")}
              >
                {(fieldProps) => (
                  <Input
                    {...fieldProps}
                    value={formData.relationshipToHead}
                    onChange={(e) =>
                      setFormData({ ...formData, relationshipToHead: e.target.value })
                    }
                    onBlur={() => handleBlur("relationshipToHead")}
                    placeholder="e.g. Child"
                    disabled={loading}
                    className="transition-all focus-visible:ring-2"
                  />
                )}
              </AccessibleFormField>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <AccessibleFormField
                id="age"
                label="Age"
                required
                helperText={
                  formData.age
                    ? `Classification: ${formData.beneficiaryType === "adult" ? "Adult (18+)" : "Child (Under 18)"}`
                    : "Years"
                }
                error={getFieldError("age")}
              >
                {(fieldProps) => (
                  <Input
                    {...fieldProps}
                    type="number"
                    min="0"
                    max="130"
                    value={formData.age}
                    onChange={(e) => handleAgeChange(e.target.value)}
                    onBlur={() => handleBlur("age")}
                    placeholder="e.g. 14"
                    disabled={loading}
                    className="transition-all focus-visible:ring-2"
                  />
                )}
              </AccessibleFormField>

              <AccessibleFormField
                id="gender"
                label="Gender"
                optionalLabel="Optional"
              >
                {(fieldProps) => (
                  <Select
                    value={formData.gender}
                    onValueChange={(val) => setFormData({ ...formData, gender: val })}
                    disabled={loading}
                  >
                    <SelectTrigger id={fieldProps.id}>
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                    <SelectContent data-lenis-prevent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              </AccessibleFormField>
            </div>
          </div>

          {/* Education & Health */}
          <div className="p-4 rounded-2xl border border-border/60 bg-muted/20 dark:bg-muted/10 space-y-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Heart className="h-3.5 w-3.5 text-primary" />
              Education & Health
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <AccessibleFormField
                id="educationStatus"
                label="Education Status"
                optionalLabel="Optional"
              >
                {(fieldProps) => (
                  <Select
                    value={formData.educationStatus}
                    onValueChange={(val) =>
                      setFormData({ ...formData, educationStatus: val })
                    }
                    disabled={loading}
                  >
                    <SelectTrigger id={fieldProps.id}>
                      <SelectValue placeholder="Select education level" />
                    </SelectTrigger>
                    <SelectContent data-lenis-prevent>
                      <SelectItem value="not_enrolled">Not Enrolled</SelectItem>
                      <SelectItem value="preschool">Preschool</SelectItem>
                      <SelectItem value="primary">Primary School</SelectItem>
                      <SelectItem value="secondary">Secondary School</SelectItem>
                      <SelectItem value="high_school">High School</SelectItem>
                      <SelectItem value="college">College / University</SelectItem>
                      <SelectItem value="graduated">Graduated</SelectItem>
                      <SelectItem value="illiterate">Illiterate</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              </AccessibleFormField>

              <AccessibleFormField
                id="healthStatus"
                label="Health Status"
                optionalLabel="Optional"
              >
                {(fieldProps) => (
                  <Select
                    value={formData.healthStatus}
                    onValueChange={(val) =>
                      setFormData({ ...formData, healthStatus: val })
                    }
                    disabled={loading}
                  >
                    <SelectTrigger id={fieldProps.id}>
                      <SelectValue placeholder="Select health status" />
                    </SelectTrigger>
                    <SelectContent data-lenis-prevent>
                      <SelectItem value="good">Good Health</SelectItem>
                      <SelectItem value="fair">Fair</SelectItem>
                      <SelectItem value="poor">Poor</SelectItem>
                      <SelectItem value="chronic_illness">Chronic Illness</SelectItem>
                      <SelectItem value="disability">Disability</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              </AccessibleFormField>
            </div>
          </div>

          {/* Photo Upload */}
          <div className="pt-1">
            <ImageUpload
              label="Beneficiary Photo (Optional)"
              value={formData.photoUrl}
              onChange={(url) => setFormData({ ...formData, photoUrl: url })}
              disabled={loading}
            />
          </div>

          {/* Conditional Adult Fields */}
          {formData.beneficiaryType === "adult" && (
            <div className="p-4 rounded-2xl border border-border/60 bg-muted/20 dark:bg-muted/10 space-y-4 animate-in fade-in-50 duration-150">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Adult Member Details
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <AccessibleFormField
                  id="occupation"
                  label="Occupation"
                  optionalLabel="Optional"
                >
                  {(fieldProps) => (
                    <Input
                      {...fieldProps}
                      value={formData.occupation}
                      onChange={(e) =>
                        setFormData({ ...formData, occupation: e.target.value })
                      }
                      placeholder="e.g. Day Laborer, Merchant"
                      disabled={loading}
                    />
                  )}
                </AccessibleFormField>

                <AccessibleFormField
                  id="monthlyIncome"
                  label="Monthly Income (ETB)"
                  optionalLabel="Optional"
                >
                  {(fieldProps) => (
                    <Input
                      {...fieldProps}
                      type="number"
                      step="0.01"
                      min="0"
                      value={formData.monthlyIncome}
                      onChange={(e) =>
                        setFormData({ ...formData, monthlyIncome: e.target.value })
                      }
                      placeholder="0.00"
                      disabled={loading}
                    />
                  )}
                </AccessibleFormField>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl border bg-background/50">
                <div className="space-y-0.5">
                  <Label htmlFor="isFamilyHead" className="text-sm font-medium cursor-pointer">
                    Designate as Head of Family
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Mark if this member will serve as the primary household head.
                  </p>
                </div>
                <Switch
                  id="isFamilyHead"
                  checked={formData.isFamilyHead}
                  onCheckedChange={(checked) =>
                    setFormData({ ...formData, isFamilyHead: checked })
                  }
                  disabled={loading}
                />
              </div>
            </div>
          )}

          {/* Conditional Child Orphan Fields */}
          {formData.beneficiaryType === "child" && (
            <div className="p-4 rounded-2xl border border-border/60 bg-muted/20 dark:bg-muted/10 space-y-3 animate-in fade-in-50 duration-150">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="isOrphanModal" className="text-sm font-medium cursor-pointer">
                    Orphan Status
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Check if child has lost one or both parents
                  </p>
                </div>
                <Switch
                  id="isOrphanModal"
                  checked={formData.isOrphan}
                  onCheckedChange={(checked) =>
                    setFormData({
                      ...formData,
                      isOrphan: checked,
                      orphanType: checked ? formData.orphanType : "none",
                    })
                  }
                  disabled={loading}
                />
              </div>

              {formData.isOrphan && (
                <div className="pt-2 animate-in fade-in-50 duration-150">
                  <AccessibleFormField
                    id="orphanTypeModal"
                    label="Orphan Type"
                    required
                  >
                    {(fieldProps) => (
                      <Select
                        value={formData.orphanType}
                        onValueChange={(val) =>
                          setFormData({ ...formData, orphanType: val })
                        }
                        disabled={loading}
                      >
                        <SelectTrigger id={fieldProps.id}>
                          <SelectValue placeholder="Select orphan type" />
                        </SelectTrigger>
                        <SelectContent data-lenis-prevent>
                          <SelectItem value="mother">Lost Mother</SelectItem>
                          <SelectItem value="father">Lost Father</SelectItem>
                          <SelectItem value="both">Lost Both Parents</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  </AccessibleFormField>
                </div>
              )}
            </div>
          )}

          {/* Notes */}
          <AccessibleFormField
            id="notes"
            label="Additional Notes"
            optionalLabel="Optional"
          >
            {(fieldProps) => (
              <Textarea
                {...fieldProps}
                value={formData.notes}
                onChange={(e) =>
                  setFormData({ ...formData, notes: e.target.value })
                }
                placeholder="Special medical conditions, disabilities, or needs..."
                rows={2}
                disabled={loading}
              />
            )}
          </AccessibleFormField>

          {/* Actions */}
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-3 border-t border-border/60">
            <Button
              type="button"
              variant="outline"
              onClick={() => requestSafeClose(onClose)}
              disabled={loading}
              className="w-full sm:w-auto"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto min-w-[130px] font-semibold"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Adding...
                </>
              ) : (
                <>
                  <UserPlus className="mr-2 h-4 w-4" />
                  Add Member
                </>
              )}
            </Button>
          </div>
        </form>
      </ResponsiveModal>

      {/* Discard confirmation dialog */}
      <UnsavedChangesDialog
        open={showConfirmModal}
        title="Discard member entry?"
        description="You have unsaved details in this form. If you close now, the entered information will be discarded."
        confirmLabel="Discard & Close"
        cancelLabel="Continue Editing"
        onConfirm={confirmDiscard}
        onCancel={cancelDiscard}
      />
    </>
  );
};

export default AddMemberModal;
