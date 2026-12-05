import React, { useState, useRef, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { familyApi } from "@/services/api.service";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Zap } from "lucide-react";

// Shared UX Infrastructure
import { useFormDraft } from "@/hooks/use-form-draft";
import { useUnsavedChanges } from "@/hooks/use-unsaved-changes";
import { useHaptics } from "@/hooks/use-haptics";
import {
  cleanPhoneNumber,
  isValidEthiopianPhone,
  handlePhoneChangeWithCursor,
} from "@/lib/phone-utils";
import { scrollToFirstError, autoFocusFirstFieldOnDesktop } from "@/lib/form-accessibility";
import { AccessibleFormField } from "@/components/form/AccessibleFormField";
import { ResponsiveModal } from "@/components/form/ResponsiveModal";
import { UnsavedChangesDialog } from "@/components/form/UnsavedChangesDialog";
import { cn } from "@/lib/utils";

interface QuickFamilyRegistrationModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: (familyId: string, shouldAddMember: boolean) => void;
}

interface QuickFormData {
  familyName: string;
  phoneNumber: string;
  briefReason: string;
  addFirstMember: boolean;
}

const initialFormData: QuickFormData = {
  familyName: "",
  phoneNumber: "",
  briefReason: "",
  addFirstMember: false,
};

const QuickFamilyRegistrationModal: React.FC<QuickFamilyRegistrationModalProps> = ({
  open,
  onClose,
  onSuccess,
}) => {
  const { t } = useTranslation();
  const { toast } = useToast();
  const haptics = useHaptics();

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<QuickFormData>(initialFormData);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitAttempted, setSubmitAttempted] = useState(false);

  const formRef = useRef<HTMLFormElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);

  const isDirty = Boolean(
    formData.familyName.trim() ||
    formData.phoneNumber.trim() ||
    formData.briefReason.trim()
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
      setFormData(initialFormData);
      onClose();
    },
  });

  // LocalStorage draft autosave
  const { clearDraft } = useFormDraft<QuickFormData>({
    key: "quick_family_registration",
    data: formData,
    enabled: open,
    onRestore: (saved) => {
      setFormData(saved);
      toast({
        title: "Draft restored",
        description: "Restored your quick registration intake draft.",
      });
    },
  });

  useEffect(() => {
    if (open) {
      setFormData(initialFormData);
      setTouched({});
      setSubmitAttempted(false);
      autoFocusFirstFieldOnDesktop(formRef.current);
    }
  }, [open]);

  const getFieldError = (field: "familyName" | "phoneNumber"): string | null => {
    const isFieldTouched = touched[field] || submitAttempted;
    if (!isFieldTouched) return null;

    if (field === "familyName") {
      if (!formData.familyName.trim()) {
        return t("quickRegistration.familyName") || "Family name is required";
      }
      if (formData.familyName.trim().length < 2) {
        return "Family name must be at least 2 characters";
      }
    }

    if (field === "phoneNumber") {
      const clean = cleanPhoneNumber(formData.phoneNumber);
      if (!clean) {
        return t("quickRegistration.phoneNumber") || "Phone number is required";
      }
      if (!isValidEthiopianPhone(clean)) {
        return (
          t("familyForm.validationPhoneFormat") ||
          "Enter a valid Ethiopian number (e.g. +251 91 123 4567 or 0911234567)"
        );
      }
    }

    return null;
  };

  const handleBlur = (field: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitAttempted(true);

    const nameErr = getFieldError("familyName");
    const phoneErr = getFieldError("phoneNumber");

    if (nameErr || phoneErr) {
      haptics.error();
      scrollToFirstError(formRef.current);
      return;
    }

    setLoading(true);

    try {
      const cleanPhone = cleanPhoneNumber(formData.phoneNumber);
      const familyData = {
        familyName: formData.familyName.trim(),
        primaryPhone: cleanPhone,
        notes: formData.briefReason.trim() || undefined,
        urgencyLevel: "medium",
        registrationStatus: "incomplete",
        registrationCompleted: false,
        registrationType: "quick",
        members: [],
      };

      const response = await familyApi.create(familyData);
      haptics.success();
      clearDraft();

      toast({
        title: t("quickRegistration.successTitle") || "Family created",
        description: t("quickRegistration.successDesc") || "Quick registration created successfully.",
      });

      const newId = response.data?._id || response.data?.id;
      onSuccess(newId, formData.addFirstMember);
      setFormData(initialFormData);
      onClose();
    } catch (error: any) {
      haptics.error();
      toast({
        title: t("common.error") || "Error",
        description: error.response?.data?.message || t("quickRegistration.errorDesc") || "Failed to register family",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const briefReasonLabel = (
    t("quickRegistration.briefReason") || "Brief Reason / Situation"
  ).replace(/\s*\(Optional\)\s*$/i, "");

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
          <span className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-500/12 border border-amber-500/25 text-amber-500">
              <Zap className="h-4 w-4" />
            </span>
            <span className="truncate">{t("quickRegistration.title") || "Quick Family Registration"}</span>
          </span>
        }
        description={
          t("quickRegistration.description") ||
          "Rapid initial intake to log urgent family contact before complete census."
        }
        maxWidthClass="max-w-xl"
      >
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          noValidate
          className="space-y-4"
          data-lenis-prevent
        >
          {/* Quick Intake Fields */}
          <div className="p-4 sm:p-5 rounded-2xl border border-border/60 bg-muted/20 dark:bg-muted/10 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <AccessibleFormField
              id="quickFamilyName"
              label={t("quickRegistration.familyName") || "Family Name"}
              required
              error={getFieldError("familyName")}
            >
              {(fieldProps) => (
                <Input
                  {...fieldProps}
                  value={formData.familyName}
                  onChange={(e) =>
                    setFormData({ ...formData, familyName: e.target.value })
                  }
                  onBlur={() => handleBlur("familyName")}
                  placeholder={t("quickRegistration.familyNamePlaceholder") || "e.g. Al-Mansoor Family"}
                  disabled={loading}
                  className="h-11 sm:h-10 transition-[border-color,box-shadow] duration-150 ease-out focus-visible:ring-2"
                />
              )}
            </AccessibleFormField>

            <AccessibleFormField
              id="quickPhoneNumber"
              label={t("quickRegistration.phoneNumber") || "Primary Phone"}
              required
              helperText="Ethiopian mobile or landline (+251 9... / 09...)"
              error={getFieldError("phoneNumber")}
            >
              {(fieldProps) => (
                <Input
                  {...fieldProps}
                  ref={phoneRef}
                  type="tel"
                  inputMode="tel"
                  value={formData.phoneNumber}
                  onChange={(e) =>
                    handlePhoneChangeWithCursor(e.target, (formatted) =>
                      setFormData({ ...formData, phoneNumber: formatted })
                    )
                  }
                  onBlur={() => handleBlur("phoneNumber")}
                  placeholder={t("quickRegistration.phonePlaceholder") || "+251 91 123 4567"}
                  disabled={loading}
                  className="h-11 sm:h-10 transition-[border-color,box-shadow] duration-150 ease-out focus-visible:ring-2 font-mono text-sm"
                />
              )}
            </AccessibleFormField>

            <AccessibleFormField
              id="quickBriefReason"
              label={briefReasonLabel}
              optionalLabel="Optional"
              className="sm:col-span-2"
            >
              {(fieldProps) => (
                <Textarea
                  {...fieldProps}
                  value={formData.briefReason}
                  onChange={(e) =>
                    setFormData({ ...formData, briefReason: e.target.value })
                  }
                  placeholder={
                    t("quickRegistration.briefReasonPlaceholder") ||
                    "Why is this family urgently registering?"
                  }
                  rows={3}
                  disabled={loading}
                  className="min-h-[84px] resize-y"
                />
              )}
            </AccessibleFormField>

            <label
              htmlFor="addFirstMemberCheck"
              className={cn(
                "sm:col-span-2 flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer select-none min-h-[48px] transition-[background-color,border-color] duration-150 ease-out",
                formData.addFirstMember
                  ? "border-primary/40 bg-primary/10 text-foreground"
                  : "border-border/60 bg-background/50 dark:bg-white/[0.03] text-muted-foreground hover:bg-muted/35"
              )}
            >
              <Checkbox
                id="addFirstMemberCheck"
                checked={formData.addFirstMember}
                onCheckedChange={(checked) =>
                  setFormData({ ...formData, addFirstMember: Boolean(checked) })
                }
                disabled={loading}
                className="h-4 w-4 rounded-[4px]"
              />
              <span className="text-xs sm:text-sm font-medium text-foreground/90 leading-snug">
                {t("quickRegistration.addFirstMember") || "Proceed to add first member immediately after save"}
              </span>
            </label>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 sm:gap-3 pt-3.5 border-t border-border/50">
            <Button
              type="button"
              variant="plain"
              onClick={() => requestSafeClose(onClose)}
              disabled={loading}
              className="form-btn-cancel w-full sm:w-auto h-11 sm:h-9 px-4 rounded-xl text-sm font-medium"
            >
              {t("quickRegistration.cancel") || "Cancel"}
            </Button>
            <Button
              type="submit"
              variant="plain"
              disabled={loading}
              className="form-btn-primary w-full sm:w-auto min-w-[160px] h-11 sm:h-9 px-5 rounded-xl text-sm font-semibold"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {t("quickRegistration.registering") || "Registering..."}
                </>
              ) : (
                <>
                  <Zap className="mr-2 h-4 w-4 text-current" />
                  {t("quickRegistration.quickRegister") || "Register"}
                </>
              )}
            </Button>
          </div>
        </form>
      </ResponsiveModal>

      {/* Discard confirmation dialog */}
      <UnsavedChangesDialog
        open={showConfirmModal}
        title="Discard quick registration?"
        description="You have entered information in this registration intake. Discarding will clear these details."
        confirmLabel="Discard & Close"
        cancelLabel="Continue Editing"
        onConfirm={confirmDiscard}
        onCancel={cancelDiscard}
      />
    </>
  );
};

export default QuickFamilyRegistrationModal;
