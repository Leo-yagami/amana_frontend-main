import React, { useState, useEffect, useRef } from "react";
import { Plus, X, Loader2, Heart, Package, Calendar } from "lucide-react";
import { supportHistoryApi, donorApi } from "@/services/api.service";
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
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "react-i18next";
import { Donor } from "@/types/api";

// Shared UX Infrastructure
import { useFormDraft } from "@/hooks/use-form-draft";
import { useUnsavedChanges } from "@/hooks/use-unsaved-changes";
import { useHaptics } from "@/hooks/use-haptics";
import { scrollToFirstError } from "@/lib/form-accessibility";
import { AccessibleFormField } from "@/components/form/AccessibleFormField";
import { ResponsiveModal } from "@/components/form/ResponsiveModal";
import { UnsavedChangesDialog } from "@/components/form/UnsavedChangesDialog";

const NS = "dashboard.recordSupport";

interface SupportItem {
  name: string;
  quantity: string;
  unit: string;
}

interface SupportFormData {
  supportType: string;
  supportDate: string;
  amountValue: string;
  currency: string;
  deliveredBy: string;
  donorId: string;
  volunteerId: string;
  description: string;
  notes: string;
}

interface RecordSupportModalProps {
  open: boolean;
  onClose: () => void;
  targetType: "family" | "beneficiary" | "event";
  targetId: string;
  targetName: string;
  onSuccess: () => void;
}

const initialFormData: SupportFormData = {
  supportType: "",
  supportDate: new Date().toISOString().split("T")[0],
  amountValue: "",
  currency: "ETB",
  deliveredBy: "",
  donorId: "",
  volunteerId: "",
  description: "",
  notes: "",
};

const RecordSupportModal: React.FC<RecordSupportModalProps> = ({
  open,
  onClose,
  targetType,
  targetId,
  targetName,
  onSuccess,
}) => {
  const { t } = useTranslation();
  const { toast } = useToast();
  const haptics = useHaptics();
  const formRef = useRef<HTMLFormElement>(null);

  const [loading, setLoading] = useState(false);
  const [donors, setDonors] = useState<Donor[]>([]);
  const [loadingDonors, setLoadingDonors] = useState(false);

  const [formData, setFormData] = useState<SupportFormData>(initialFormData);
  const [items, setItems] = useState<SupportItem[]>([]);
  const [currentItem, setCurrentItem] = useState<SupportItem>({
    name: "",
    quantity: "",
    unit: "",
  });

  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [itemError, setItemError] = useState("");

  const isDirty = Boolean(
    formData.supportType ||
    formData.amountValue ||
    items.length > 0 ||
    formData.description.trim() ||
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
      setItems([]);
      onClose();
    },
  });

  // LocalStorage draft autosave
  const { clearDraft } = useFormDraft<{
    formData: SupportFormData;
    items: SupportItem[];
  }>({
    key: `record_support_${targetType}_${targetId}`,
    data: { formData, items },
    enabled: open,
    onRestore: (saved) => {
      if (saved.formData) setFormData(saved.formData);
      if (saved.items) setItems(saved.items);
      toast({
        title: "Draft restored",
        description: "Restored your previous unsaved aid distribution entry.",
      });
    },
  });

  useEffect(() => {
    if (open) {
      setFormData(initialFormData);
      setItems([]);
      setCurrentItem({ name: "", quantity: "", unit: "" });
      setTouched({});
      setSubmitAttempted(false);
      fetchDonors();
    }
  }, [open]);

  const fetchDonors = async () => {
    setLoadingDonors(true);
    try {
      const response = await donorApi.getAll({ limit: 100 });
      setDonors(response.data?.data || []);
    } catch (error) {
      console.error("Failed to fetch donors", error);
    } finally {
      setLoadingDonors(false);
    }
  };

  const getFieldError = (field: "supportType" | "supportDate"): string | null => {
    const isFieldTouched = touched[field] || submitAttempted;
    if (!isFieldTouched) return null;

    if (field === "supportType") {
      if (!formData.supportType) return t(`${NS}.selectType`) || "Support type is required";
    }

    if (field === "supportDate") {
      if (!formData.supportDate) return "Support distribution date is required";
    }

    return null;
  };

  const handleBlur = (field: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const addItem = () => {
    if (!currentItem.name.trim() || !currentItem.quantity.trim() || !currentItem.unit.trim()) {
      setItemError("Please fill out item name, quantity, and unit");
      haptics.error();
      return;
    }

    setItems((prev) => [...prev, { ...currentItem, name: currentItem.name.trim() }]);
    setCurrentItem({ name: "", quantity: "", unit: "" });
    setItemError("");
    haptics.light();
  };

  const removeItem = (index: number) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
    haptics.light();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitAttempted(true);

    const typeErr = getFieldError("supportType");
    const dateErr = getFieldError("supportDate");

    if (typeErr || dateErr) {
      haptics.error();
      scrollToFirstError(formRef.current);
      return;
    }

    setLoading(true);

    try {
      const supportData: any = {
        supportType: formData.supportType,
        supportDate: new Date(formData.supportDate).toISOString(),
        targetType: targetType,
        amountValue: formData.amountValue ? parseFloat(formData.amountValue) : undefined,
        currency: formData.currency || undefined,
        itemsProvided: items.length > 0 ? items : undefined,
        description: formData.description.trim() || undefined,
        notes: formData.notes.trim() || undefined,
      };

      if (targetType === "family") {
        supportData.familyId = targetId;
      } else if (targetType === "beneficiary") {
        supportData.beneficiaryId = targetId;
      } else if (targetType === "event") {
        supportData.eventId = targetId;
      }

      await supportHistoryApi.create(supportData);
      haptics.success();
      clearDraft();

      toast({
        title: t(`${NS}.toastSuccessTitle`) || "Support Recorded",
        description: t(`${NS}.toastSuccessDesc`) || `Recorded support for ${targetName}`,
      });

      onSuccess();
      onClose();
    } catch (error: any) {
      haptics.error();
      toast({
        title: t(`${NS}.toastErrorTitle`) || "Error",
        description: error.response?.data?.message || t(`${NS}.toastErrorDesc`) || "Failed to record support",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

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
            <Heart className="h-5 w-5 text-rose-500 flex-shrink-0" />
            <span>{t(`${NS}.title`) || "Record Aid / Support"}</span>
          </span>
        }
        description={
          <span>
            {t(`${NS}.description`, { name: targetName }) || `Recording aid distributed to: ${targetName}`}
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
          {/* Support Type & Distribution Date */}
          <div className="p-4 rounded-2xl border border-border/60 bg-muted/20 dark:bg-muted/10 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <AccessibleFormField
                id="supportType"
                label={t(`${NS}.supportType`) || "Support Category"}
                required
                error={getFieldError("supportType")}
              >
                {(fieldProps) => (
                  <Select
                    value={formData.supportType}
                    onValueChange={(val) => {
                      setFormData({ ...formData, supportType: val });
                      if (touched.supportType) handleBlur("supportType");
                    }}
                    disabled={loading}
                  >
                    <SelectTrigger id={fieldProps.id}>
                      <SelectValue placeholder={t(`${NS}.selectType`) || "Select category"} />
                    </SelectTrigger>
                    <SelectContent data-lenis-prevent>
                      <SelectItem value="financial">{t(`${NS}.typeFinancial`) || "Financial Assistance"}</SelectItem>
                      <SelectItem value="food">{t(`${NS}.typeFood`) || "Food Rations"}</SelectItem>
                      <SelectItem value="clothing">{t(`${NS}.typeClothing`) || "Clothing & Textiles"}</SelectItem>
                      <SelectItem value="education">{t(`${NS}.typeEducation`) || "Educational Supplies"}</SelectItem>
                      <SelectItem value="medical">{t(`${NS}.typeMedical`) || "Medical / Health Aid"}</SelectItem>
                      <SelectItem value="housing">{t(`${NS}.typeHousing`) || "Housing / Shelter"}</SelectItem>
                      <SelectItem value="other">{t(`${NS}.typeOther`) || "Other Support"}</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              </AccessibleFormField>

              <AccessibleFormField
                id="supportDate"
                label={t(`${NS}.date`) || "Distribution Date"}
                required
                error={getFieldError("supportDate")}
              >
                {(fieldProps) => (
                  <Input
                    {...fieldProps}
                    type="date"
                    value={formData.supportDate}
                    onChange={(e) =>
                      setFormData({ ...formData, supportDate: e.target.value })
                    }
                    onBlur={() => handleBlur("supportDate")}
                    disabled={loading}
                    className="transition-all focus-visible:ring-2"
                  />
                )}
              </AccessibleFormField>
            </div>
          </div>

          {/* Financial Value (Optional or Conditional) */}
          <div className="p-4 rounded-2xl border border-border/60 bg-muted/20 dark:bg-muted/10 space-y-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Heart className="h-3.5 w-3.5 text-primary" />
              {t(`${NS}.financialSupport`) || "Financial Value (If Applicable)"}
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <AccessibleFormField
                  id="amountValue"
                  label={t(`${NS}.amount`) || "Amount"}
                  optionalLabel="Optional"
                >
                  {(fieldProps) => (
                    <Input
                      {...fieldProps}
                      type="number"
                      step="0.01"
                      min="0"
                      value={formData.amountValue}
                      onChange={(e) =>
                        setFormData({ ...formData, amountValue: e.target.value })
                      }
                      placeholder={t(`${NS}.amountPh`) || "0.00"}
                      disabled={loading}
                      className="transition-all focus-visible:ring-2"
                    />
                  )}
                </AccessibleFormField>
              </div>

              <div>
                <AccessibleFormField
                  id="currency"
                  label={t(`${NS}.currency`) || "Currency"}
                  optionalLabel="Default ETB"
                >
                  {(fieldProps) => (
                    <Select
                      value={formData.currency}
                      onValueChange={(val) => setFormData({ ...formData, currency: val })}
                      disabled={loading}
                    >
                      <SelectTrigger id={fieldProps.id}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent data-lenis-prevent>
                        <SelectItem value="ETB">ETB (Birr)</SelectItem>
                        <SelectItem value="USD">USD ($)</SelectItem>
                        <SelectItem value="EUR">EUR (€)</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                </AccessibleFormField>
              </div>
            </div>
          </div>

          {/* In-Kind Items Provided */}
          <div className="p-4 rounded-2xl border border-border/60 bg-muted/20 dark:bg-muted/10 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <Package className="h-3.5 w-3.5 text-primary" />
                {t(`${NS}.itemsProvided`) || "In-Kind Items Distributed"}
              </h4>
              {items.length > 0 && (
                <span className="text-xs font-medium text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                  {items.length} item{items.length > 1 ? "s" : ""}
                </span>
              )}
            </div>

            {/* List of current items */}
            {items.length > 0 && (
              <div className="space-y-2">
                {items.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-2.5 rounded-xl border border-border/50 bg-background/60 backdrop-blur-sm text-xs sm:text-sm"
                  >
                    <span className="font-medium text-foreground">
                      {item.name} —{" "}
                      <span className="text-muted-foreground font-normal">
                        {item.quantity} {item.unit}
                      </span>
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeItem(idx)}
                      disabled={loading}
                      className="h-7 w-7 rounded-full text-muted-foreground hover:text-destructive"
                      aria-label={`Remove ${item.name}`}
                    >
                      <X className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ))}
              </div>
            )}

            {/* Add item input row */}
            <div className="grid grid-cols-12 gap-2 pt-1 items-end">
              <div className="col-span-12 sm:col-span-5 space-y-1">
                <Label htmlFor="itemName" className="text-xs font-medium text-muted-foreground">
                  {t(`${NS}.itemName`) || "Item Name"}
                </Label>
                <Input
                  id="itemName"
                  value={currentItem.name}
                  onChange={(e) =>
                    setCurrentItem({ ...currentItem, name: e.target.value })
                  }
                  placeholder={t(`${NS}.itemNamePh`) || "e.g. Flour, Uniform"}
                  disabled={loading}
                  className="h-9 text-xs sm:text-sm"
                />
              </div>

              <div className="col-span-6 sm:col-span-3 space-y-1">
                <Label htmlFor="itemQuantity" className="text-xs font-medium text-muted-foreground">
                  {t(`${NS}.quantity`) || "Quantity"}
                </Label>
                <Input
                  id="itemQuantity"
                  type="number"
                  step="0.1"
                  min="0"
                  value={currentItem.quantity}
                  onChange={(e) =>
                    setCurrentItem({ ...currentItem, quantity: e.target.value })
                  }
                  placeholder={t(`${NS}.quantityPh`) || "e.g. 25"}
                  disabled={loading}
                  className="h-9 text-xs sm:text-sm"
                />
              </div>

              <div className="col-span-6 sm:col-span-2 space-y-1">
                <Label htmlFor="itemUnit" className="text-xs font-medium text-muted-foreground">
                  {t(`${NS}.unit`) || "Unit"}
                </Label>
                <Input
                  id="itemUnit"
                  value={currentItem.unit}
                  onChange={(e) =>
                    setCurrentItem({ ...currentItem, unit: e.target.value })
                  }
                  placeholder={t(`${NS}.unitPh`) || "kg, pcs"}
                  disabled={loading}
                  className="h-9 text-xs sm:text-sm"
                />
              </div>

              <div className="col-span-12 sm:col-span-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={addItem}
                  disabled={loading || !currentItem.name || !currentItem.quantity || !currentItem.unit}
                  className="w-full h-9 text-xs gap-1"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add</span>
                </Button>
              </div>
            </div>

            {itemError && (
              <p role="alert" className="text-xs text-destructive">
                {itemError}
              </p>
            )}
          </div>

          {/* Description & Notes */}
          <div className="space-y-4">
            <AccessibleFormField
              id="description"
              label={t(`${NS}.description`) || "Context / Purpose"}
              optionalLabel="Optional"
            >
              {(fieldProps) => (
                <Textarea
                  {...fieldProps}
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  placeholder={t(`${NS}.descriptionPh`) || "Purpose of aid distribution, emergency context..."}
                  rows={2}
                  disabled={loading}
                />
              )}
            </AccessibleFormField>

            <AccessibleFormField
              id="notes"
              label={t(`${NS}.notes`) || "Internal Notes"}
              optionalLabel="Optional"
            >
              {(fieldProps) => (
                <Textarea
                  {...fieldProps}
                  value={formData.notes}
                  onChange={(e) =>
                    setFormData({ ...formData, notes: e.target.value })
                  }
                  placeholder={t(`${NS}.notesPh`) || "Additional observations, receipt numbers..."}
                  rows={2}
                  disabled={loading}
                />
              )}
            </AccessibleFormField>
          </div>

          {/* Actions */}
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-3 border-t border-border/60">
            <Button
              type="button"
              variant="outline"
              onClick={() => requestSafeClose(onClose)}
              disabled={loading}
              className="w-full sm:w-auto"
            >
              {t(`${NS}.cancel`) || "Cancel"}
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto min-w-[140px] font-semibold"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {t(`${NS}.recording`) || "Recording..."}
                </>
              ) : (
                <>
                  <Heart className="mr-2 h-4 w-4 text-rose-300" />
                  {t(`${NS}.recordSupportBtn`) || "Record Support"}
                </>
              )}
            </Button>
          </div>
        </form>
      </ResponsiveModal>

      {/* Discard confirmation dialog */}
      <UnsavedChangesDialog
        open={showConfirmModal}
        title="Discard aid record entry?"
        description="You have unsaved aid information in this form. If you close now, the entered items will not be logged."
        confirmLabel="Discard & Close"
        cancelLabel="Continue Editing"
        onConfirm={confirmDiscard}
        onCancel={cancelDiscard}
      />
    </>
  );
};

export default RecordSupportModal;
