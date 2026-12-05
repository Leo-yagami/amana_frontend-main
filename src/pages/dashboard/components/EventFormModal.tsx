import React, { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Calendar as CalendarIcon,
  Loader2,
  CalendarDays,
  MapPin,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { format } from "date-fns";
import { formatDraftTime } from "@/utils/draftTimeFormat";
import { useToast } from "@/hooks/use-toast";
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
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { eventApi } from "@/services/api.service";
import { Event } from "@/types/api";
import ImageUpload from "@/components/ImageUpload";

// Shared UX Infrastructure
import { useFormDraft } from "@/hooks/use-form-draft";
import { useUnsavedChanges } from "@/hooks/use-unsaved-changes";
import { useHaptics } from "@/hooks/use-haptics";
import { scrollToFirstError } from "@/lib/form-accessibility";
import { AccessibleFormField } from "@/components/form/AccessibleFormField";
import { ResponsiveModal } from "@/components/form/ResponsiveModal";
import { UnsavedChangesDialog } from "@/components/form/UnsavedChangesDialog";

interface EventFormModalProps {
  open: boolean;
  onClose: () => void;
  event?: Event | null;
}

const NS = "dashboard.eventForm";

interface EventFormData {
  title: string;
  description: string;
  eventType: string;
  startDate: Date | undefined;
  endDate: Date | undefined;
  eventDate: Date | undefined;
  location: string;
  targetAmount: string;
  status: string;
  organizedBy: string;
  imageUrls: string;
}

const initialFormData: EventFormData = {
  title: "",
  description: "",
  eventType: "other",
  startDate: undefined,
  endDate: undefined,
  eventDate: undefined,
  location: "",
  targetAmount: "",
  status: "draft",
  organizedBy: "",
  imageUrls: "",
};

const EventFormModal: React.FC<EventFormModalProps> = ({ open, onClose, event }) => {
  const { t } = useTranslation();
  const { toast } = useToast();
  const haptics = useHaptics();
  const queryClient = useQueryClient();
  const formRef = useRef<HTMLFormElement>(null);
  const isEditMode = !!event;

  const [formData, setFormData] = useState<EventFormData>(initialFormData);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [openDatePicker, setOpenDatePicker] = useState<"eventDate" | "startDate" | "endDate" | null>(null);

  // Populate form when editing or resetting
  useEffect(() => {
    if (event) {
      setFormData({
        title: event.title || "",
        description: event.description || "",
        eventType: event.eventType || "other",
        startDate: event.startDate ? new Date(event.startDate) : undefined,
        endDate: event.endDate ? new Date(event.endDate) : undefined,
        eventDate: event.eventDate ? new Date(event.eventDate) : undefined,
        location: event.location || "",
        targetAmount: event.targetAmount ? String(event.targetAmount) : "",
        status: event.status || "draft",
        organizedBy: event.organizedBy || "",
        imageUrls: event.imageUrls || "",
      });
    } else {
      setFormData(initialFormData);
    }
    setTouched({});
    setSubmitAttempted(false);
    setOpenDatePicker(null);
  }, [event, open]);

  const isDirty = Boolean(
    formData.title.trim() ||
    formData.description.trim() ||
    formData.location.trim() ||
    formData.targetAmount.trim() ||
    formData.organizedBy.trim() ||
    formData.imageUrls ||
    formData.startDate ||
    formData.endDate ||
    formData.eventDate
  );

  // Draft autosave (create mode only)
  const {
    showRestoreBanner,
    draftTimestamp,
    restoreDraft,
    dismissRestoreBanner,
    clearDraft,
  } = useFormDraft<EventFormData>({
    key: `event_form_${event?._id || "create"}`,
    data: formData,
    isDirty: !isEditMode && isDirty,
    enabled: open && !isEditMode,
    onRestore: (saved) => {
      setFormData({
        ...saved,
        startDate: saved.startDate ? new Date(saved.startDate) : undefined,
        endDate: saved.endDate ? new Date(saved.endDate) : undefined,
        eventDate: saved.eventDate ? new Date(saved.eventDate) : undefined,
      });
      toast({
        title: "Draft restored",
        description: "Your previous event session has been restored.",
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
      onClose();
    },
  });

  const handleBlur = (field: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const getFieldError = (field: "title" | "targetAmount" | "endDate"): string | null => {
    const isTouched = touched[field] || submitAttempted;
    if (!isTouched) return null;

    if (field === "title" && !formData.title.trim()) {
      return t(`${NS}.err.titleRequired`, "Event title is required");
    }

    if (field === "endDate" && formData.startDate && formData.endDate && formData.startDate > formData.endDate) {
      return t(`${NS}.err.endDate`, "End date must be after start date");
    }

    if (field === "targetAmount") {
      if (formData.targetAmount && isNaN(Number(formData.targetAmount))) {
        return t(`${NS}.err.amountValid`, "Target amount must be a valid number");
      }
      if (formData.targetAmount && Number(formData.targetAmount) < 0) {
        return t(`${NS}.err.amountNegative`, "Target amount cannot be negative");
      }
    }

    return null;
  };

  const createMutation = useMutation({
    mutationFn: (data: any) => eventApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["events"] });
      haptics.success();
      toast({
        title: t("common.success") || "Success",
        description: t(`${NS}.createSuccess`, "Event created successfully!"),
      });
      clearDraft();
      onClose();
    },
    onError: (error: any) => {
      haptics.error();
      toast({
        title: t("common.error") || "Error",
        description: error?.response?.data?.message || t(`${NS}.createErr`, "Failed to create event"),
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: any) => eventApi.update(event!._id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["events"] });
      queryClient.invalidateQueries({ queryKey: ["event", event!._id] });
      haptics.success();
      toast({
        title: t("common.success") || "Success",
        description: t(`${NS}.updateSuccess`, "Event updated successfully!"),
      });
      clearDraft();
      onClose();
    },
    onError: (error: any) => {
      haptics.error();
      toast({
        title: t("common.error") || "Error",
        description: error?.response?.data?.message || t(`${NS}.updateErr`, "Failed to update event"),
        variant: "destructive",
      });
    },
  });

  const isLoading = createMutation.isPending || updateMutation.isPending;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitAttempted(true);

    const hasTitle = !!formData.title.trim();
    const hasInvalidDates =
      formData.startDate && formData.endDate && formData.startDate > formData.endDate;
    const hasInvalidAmount =
      formData.targetAmount && (isNaN(Number(formData.targetAmount)) || Number(formData.targetAmount) < 0);

    if (!hasTitle || hasInvalidDates || hasInvalidAmount) {
      haptics.error();
      scrollToFirstError(formRef.current);
      toast({
        title: t("common.validationError") || "Validation Error",
        description: t(`${NS}.err.fixErrors`, "Please fix the errors in the form"),
        variant: "destructive",
      });
      return;
    }

    const submitData: any = {
      title: formData.title.trim(),
      description: formData.description.trim() || undefined,
      eventType: formData.eventType,
      startDate: formData.startDate ? formData.startDate.toISOString() : undefined,
      endDate: formData.endDate ? formData.endDate.toISOString() : undefined,
      eventDate: formData.eventDate ? formData.eventDate.toISOString() : undefined,
      location: formData.location.trim() || undefined,
      targetAmount: formData.targetAmount ? Number(formData.targetAmount) : undefined,
      status: formData.status,
      organizedBy: formData.organizedBy.trim() || undefined,
      imageUrls: formData.imageUrls || undefined,
    };

    if (isEditMode) {
      updateMutation.mutate(submitData);
    } else {
      createMutation.mutate(submitData);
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
          <span className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary/12 border border-primary/25 text-primary">
              <CalendarDays className="h-4 w-4" />
            </span>
            <span className="truncate">
              {isEditMode
                ? t(`${NS}.editTitle`, "Edit Event")
                : t(`${NS}.createTitle`, "Create New Event")}
            </span>
          </span>
        }
        description={
          <span>
            {isEditMode
              ? t(`${NS}.editDesc`, "Update campaign event schedule, goals, and details")
              : t(`${NS}.createDesc`, "Define a community event, distribution campaign, or fundraiser")}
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
          {/* Restore Draft Banner */}
          {showRestoreBanner && draftTimestamp && !isEditMode && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-primary/10 border border-primary/20 text-xs sm:text-sm animate-in fade-in-50 slide-in-from-top-1 duration-200">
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
              <div className="flex items-center justify-end gap-2 shrink-0 w-full sm:w-auto pt-1.5 sm:pt-0 border-t border-primary/15 sm:border-t-0">
                <Button
                  type="button"
                  size="sm"
                  variant="plain"
                  onClick={dismissRestoreBanner}
                  className="form-btn-ghost h-8 px-3 rounded-xl text-xs font-medium touch-manipulation"
                >
                  Dismiss
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="plain"
                  onClick={restoreDraft}
                  className="form-btn-primary h-8 px-3.5 rounded-xl text-xs font-medium touch-manipulation"
                >
                  <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
                  Restore Draft
                </Button>
              </div>
            </div>
          )}

          {/* Section 1: Event Identity */}
          <div className="p-4 rounded-2xl border border-border/60 bg-muted/20 dark:bg-muted/10 space-y-4">
            <AccessibleFormField
              id="title"
              label={t(`${NS}.eventTitle`, "Event Title")}
              required
              error={getFieldError("title")}
            >
              {(fieldProps) => (
                <Input
                  {...fieldProps}
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  onBlur={() => handleBlur("title")}
                  placeholder={t(`${NS}.eventTitlePh`, "e.g., Annual Winter Relief Drive")}
                  disabled={isLoading}
                  className="h-11 sm:h-10 text-sm font-medium transition-[border-color,box-shadow] duration-150 ease-out focus-visible:ring-2"
                />
              )}
            </AccessibleFormField>

            <AccessibleFormField
              id="description"
              label={t(`${NS}.description`, "Description")}
              optionalLabel="Optional"
            >
              {(fieldProps) => (
                <Textarea
                  {...fieldProps}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder={t(`${NS}.descriptionPh`, "Describe event activities, goals, and distribution details...")}
                  rows={3}
                  disabled={isLoading}
                  className="min-h-[84px] resize-y text-sm transition-[border-color,box-shadow] duration-150 ease-out"
                />
              )}
            </AccessibleFormField>

            {/* Type & Status */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <AccessibleFormField id="eventType" label={t(`${NS}.eventType`, "Event Type")}>
                {(fieldProps) => (
                  <Select
                    value={formData.eventType}
                    onValueChange={(value) => setFormData({ ...formData, eventType: value })}
                    disabled={isLoading}
                  >
                    <SelectTrigger
                      id={fieldProps.id}
                      className="h-11 sm:h-10 transition-[border-color,box-shadow] duration-150 ease-out"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent
                      data-lenis-prevent
                      className="origin-[var(--radix-select-content-transform-origin)] duration-150"
                    >
                      <SelectItem value="fundraising">{t(`${NS}.type.fundraising`, "Fundraising")}</SelectItem>
                      <SelectItem value="distribution">{t(`${NS}.type.distribution`, "Distribution")}</SelectItem>
                      <SelectItem value="awareness">{t(`${NS}.type.awareness`, "Awareness")}</SelectItem>
                      <SelectItem value="food_package">{t(`${NS}.type.food_package`, "Food Package")}</SelectItem>
                      <SelectItem value="medical_aid">{t(`${NS}.type.medical_aid`, "Medical Aid")}</SelectItem>
                      <SelectItem value="job_opportunity">{t(`${NS}.type.job_opportunity`, "Job Opportunity")}</SelectItem>
                      <SelectItem value="other">{t(`${NS}.type.other`, "Other")}</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              </AccessibleFormField>

              <AccessibleFormField id="status" label={t(`${NS}.status`, "Status")}>
                {(fieldProps) => (
                  <Select
                    value={formData.status}
                    onValueChange={(value) => setFormData({ ...formData, status: value })}
                    disabled={isLoading}
                  >
                    <SelectTrigger
                      id={fieldProps.id}
                      className="h-11 sm:h-10 transition-[border-color,box-shadow] duration-150 ease-out"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent
                      data-lenis-prevent
                      className="origin-[var(--radix-select-content-transform-origin)] duration-150"
                    >
                      <SelectItem value="draft">{t(`${NS}.statusVal.draft`, "Draft")}</SelectItem>
                      <SelectItem value="upcoming">{t(`${NS}.statusVal.upcoming`, "Upcoming")}</SelectItem>
                      <SelectItem value="ongoing">{t(`${NS}.statusVal.ongoing`, "Ongoing")}</SelectItem>
                      <SelectItem value="completed">{t(`${NS}.statusVal.completed`, "Completed")}</SelectItem>
                      <SelectItem value="cancelled">{t(`${NS}.statusVal.cancelled`, "Cancelled")}</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              </AccessibleFormField>
            </div>
          </div>

          {/* Section 2: Timeline & Dates */}
          <div className="p-4 rounded-2xl border border-border/60 bg-muted/20 dark:bg-muted/10 space-y-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <CalendarIcon className="h-3.5 w-3.5 text-primary" />
              Event Timeline
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {(
                [
                  {
                    key: "eventDate",
                    label: t(`${NS}.eventDate`, "Target Event Date"),
                    selected: formData.eventDate,
                    error: undefined,
                  },
                  {
                    key: "startDate",
                    label: t(`${NS}.startDate`, "Start Date"),
                    selected: formData.startDate,
                    error: undefined,
                  },
                  {
                    key: "endDate",
                    label: t(`${NS}.endDate`, "End Date"),
                    selected: formData.endDate,
                    error: getFieldError("endDate"),
                  },
                ] as const
              ).map(({ key, label, selected, error }) => (
                <AccessibleFormField
                  key={key}
                  id={key}
                  label={label}
                  optionalLabel="Optional"
                  error={error}
                >
                  {({ id: fieldId, "aria-invalid": isInvalid, "aria-describedby": ariaDescribedBy }) => (
                    <Popover
                      open={openDatePicker === key}
                      onOpenChange={(isOpen) => setOpenDatePicker(isOpen ? key : null)}
                    >
                      <PopoverTrigger asChild>
                        <Button
                          id={fieldId}
                          type="button"
                          variant="plain"
                          role="combobox"
                          aria-expanded={openDatePicker === key}
                          aria-invalid={isInvalid}
                          aria-describedby={ariaDescribedBy}
                          disabled={isLoading}
                          className={cn(
                            "form-combobox-trigger w-full h-11 sm:h-10 justify-start text-left rounded-md px-3 text-xs font-normal touch-manipulation",
                            !selected && "text-muted-foreground"
                          )}
                        >
                          <CalendarIcon className="mr-2 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                          <span className="truncate">
                            {selected ? format(selected, "PPP") : t(`${NS}.pickDate`, "Pick a date")}
                          </span>
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent
                        className="w-auto p-0 rounded-xl border-border/60"
                        align="start"
                        sideOffset={6}
                        data-lenis-prevent
                      >
                        <Calendar
                          mode="single"
                          selected={selected}
                          onSelect={(date) => {
                            setFormData((prev) => ({ ...prev, [key]: date }));
                            if (key === "endDate") {
                              handleBlur("endDate");
                            }
                            setOpenDatePicker(null);
                          }}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  )}
                </AccessibleFormField>
              ))}
            </div>
          </div>

          {/* Section 3: Logistics & Target Budget */}
          <div className="p-4 rounded-2xl border border-border/60 bg-muted/20 dark:bg-muted/10 space-y-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-primary" />
              Logistics & Budget
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <AccessibleFormField
                id="location"
                label={t(`${NS}.location`, "Location")}
                optionalLabel="Optional"
              >
                {(fieldProps) => (
                  <Input
                    {...fieldProps}
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder={t(`${NS}.locationPh`, "e.g., Community Hall, Hawassa")}
                    disabled={isLoading}
                    className="h-11 sm:h-10 text-sm transition-[border-color,box-shadow] duration-150 ease-out focus-visible:ring-2"
                  />
                )}
              </AccessibleFormField>

              <AccessibleFormField
                id="targetAmount"
                label={t(`${NS}.targetAmount`, "Target Budget (ETB)")}
                optionalLabel="Optional"
                helperText={t(`${NS}.codeHint`, "Event tracking code will be generated automatically")}
                error={getFieldError("targetAmount")}
              >
                {(fieldProps) => (
                  <Input
                    {...fieldProps}
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.targetAmount}
                    onChange={(e) => setFormData({ ...formData, targetAmount: e.target.value })}
                    onBlur={() => handleBlur("targetAmount")}
                    placeholder="0.00"
                    disabled={isLoading}
                    className="h-11 sm:h-10 text-sm tabular-nums transition-[border-color,box-shadow] duration-150 ease-out focus-visible:ring-2"
                  />
                )}
              </AccessibleFormField>

              <div className="sm:col-span-2">
                <AccessibleFormField
                  id="organizedBy"
                  label={t(`${NS}.organizedBy`, "Organized By")}
                  optionalLabel="Optional"
                >
                  {(fieldProps) => (
                    <Input
                      {...fieldProps}
                      value={formData.organizedBy}
                      onChange={(e) => setFormData({ ...formData, organizedBy: e.target.value })}
                      placeholder={t(`${NS}.organizedByPh`, "e.g., Amana Youth Committee")}
                      disabled={isLoading}
                      className="h-11 sm:h-10 text-sm transition-[border-color,box-shadow] duration-150 ease-out focus-visible:ring-2"
                    />
                  )}
                </AccessibleFormField>
              </div>
            </div>
          </div>

          {/* Section 4: Event Photo / Banner */}
          <div className="p-4 rounded-2xl border border-border/60 bg-muted/20 dark:bg-muted/10 space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5 mb-2">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              {t(`${NS}.photo`, "Event Banner / Photo")}
            </h4>
            <ImageUpload
              label={t(`${NS}.photo`, "Event Photo")}
              value={formData.imageUrls}
              onChange={(url) => setFormData({ ...formData, imageUrls: url })}
            />
          </div>

          {/* Actions */}
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 sm:gap-3 pt-3.5 border-t border-border/50">
            <Button
              type="button"
              variant="plain"
              onClick={() => requestSafeClose(onClose)}
              disabled={isLoading}
              className="form-btn-cancel w-full sm:w-auto h-11 sm:h-9 px-4 rounded-xl text-sm font-medium touch-manipulation"
            >
              {t(`${NS}.cancel`, "Cancel")}
            </Button>
            <Button
              type="submit"
              variant="plain"
              disabled={isLoading}
              className="form-btn-primary w-full sm:w-auto min-w-[150px] h-11 sm:h-9 px-5 rounded-xl text-sm font-semibold touch-manipulation"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <CalendarDays className="mr-2 h-4 w-4 text-current" />
                  {isEditMode ? t(`${NS}.update`, "Update Event") : t(`${NS}.create`, "Create Event")}
                </>
              )}
            </Button>
          </div>
        </form>
      </ResponsiveModal>

      {/* Discard confirmation dialog */}
      <UnsavedChangesDialog
        open={showConfirmModal}
        title="Discard event changes?"
        description="You have unsaved changes in this event form. Closing now will discard any unsaved modifications."
        confirmLabel="Discard & Close"
        cancelLabel="Continue Editing"
        onConfirm={confirmDiscard}
        onCancel={cancelDiscard}
      />
    </>
  );
};

export default EventFormModal;
