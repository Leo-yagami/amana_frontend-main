import * as React from "react";
import { Button } from "@/components/ui/button";
import { Loader2, Save, Plus, ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FormActionsBarProps {
  submitLabel: string;
  submitIcon?: React.ReactNode;
  cancelLabel?: string;
  isSubmitting?: boolean;
  isDisabled?: boolean;
  onCancel?: () => void;
  saveAndAddAnotherLabel?: string;
  onSaveAndAddAnother?: () => void;
  isSavingAndAdding?: boolean;
  isSticky?: boolean;
  draftStatus?: {
    isSaving: boolean;
    hasDraft: boolean;
    lastSaved?: Date | null;
    hasRequiredFields?: boolean;
  };
  className?: string;
}

export const FormActionsBar: React.FC<FormActionsBarProps> = ({
  submitLabel,
  submitIcon = <Save className="h-4 w-4 mr-2" />,
  cancelLabel = "Cancel",
  isSubmitting = false,
  isDisabled = false,
  onCancel,
  saveAndAddAnotherLabel,
  onSaveAndAddAnother,
  isSavingAndAdding = false,
  isSticky = false,
  draftStatus,
  className,
}) => {
  const isDraftVisible = Boolean(draftStatus && (draftStatus.hasDraft || draftStatus.isSaving));
  const isSavingDraft = Boolean(draftStatus?.isSaving);
  const hasSavedDraft = Boolean(draftStatus?.hasDraft);
  const hasRequiredFields = draftStatus?.hasRequiredFields ?? true;
  const lastSavedMs =
    draftStatus?.lastSaved instanceof Date
      ? draftStatus.lastSaved.getTime()
      : draftStatus?.lastSaved
        ? new Date(draftStatus.lastSaved).getTime()
        : null;

  const [isStatusExpanded, setIsStatusExpanded] = React.useState(false);
  const [peekNonce, setPeekNonce] = React.useState(0);
  const wasSavingRef = React.useRef(false);
  const hasSavedInSessionRef = React.useRef(false);
  const hasAutoExpandedOnceRef = React.useRef(false);
  const prevRequiredRef = React.useRef(hasRequiredFields);
  const prevLastSavedRef = React.useRef<number | null>(lastSavedMs);
  const prevPeekNonceRef = React.useRef(0);
  const collapseTimerRef = React.useRef<number | null>(null);

  const clearCollapseTimer = React.useCallback(() => {
    if (collapseTimerRef.current !== null) {
      window.clearTimeout(collapseTimerRef.current);
      collapseTimerRef.current = null;
    }
  }, []);

  React.useEffect(() => () => clearCollapseTimer(), [clearCollapseTimer]);

  React.useEffect(() => {
    if (!isDraftVisible) {
      clearCollapseTimer();
      wasSavingRef.current = false;
      hasSavedInSessionRef.current = false;
      hasAutoExpandedOnceRef.current = false;
      prevRequiredRef.current = hasRequiredFields;
      prevLastSavedRef.current = lastSavedMs;
      setIsStatusExpanded(false);
      return;
    }

    if (isSavingDraft) {
      wasSavingRef.current = true;
      return;
    }

    const didCompleteSave = wasSavingRef.current;
    const didUpdateTimestamp =
      lastSavedMs !== null &&
      prevLastSavedRef.current !== null &&
      lastSavedMs !== prevLastSavedRef.current;
    const didSaveInSession = didCompleteSave || didUpdateTimestamp;
    if (didSaveInSession) {
      hasSavedInSessionRef.current = true;
    }

    const didJustMeetRequired = !prevRequiredRef.current && hasRequiredFields;
    const didUserPeek = peekNonce !== prevPeekNonceRef.current;

    wasSavingRef.current = false;
    prevRequiredRef.current = hasRequiredFields;
    prevLastSavedRef.current = lastSavedMs;
    prevPeekNonceRef.current = peekNonce;

    // Auto-expand once on the first completed save after required fields are filled;
    // any further expansions happen only when the user explicitly clicks the pill.
    const shouldFirstSaveExpand =
      hasSavedDraft &&
      hasRequiredFields &&
      !hasAutoExpandedOnceRef.current &&
      (didSaveInSession || (didJustMeetRequired && hasSavedInSessionRef.current));

    if (shouldFirstSaveExpand) {
      hasAutoExpandedOnceRef.current = true;
    }

    if ((hasSavedDraft && didUserPeek) || shouldFirstSaveExpand) {
      clearCollapseTimer();
      setIsStatusExpanded(true);
      collapseTimerRef.current = window.setTimeout(() => {
        setIsStatusExpanded(false);
        collapseTimerRef.current = null;
      }, 1000);
    }
  }, [
    isDraftVisible,
    isSavingDraft,
    hasSavedDraft,
    hasRequiredFields,
    lastSavedMs,
    peekNonce,
    clearCollapseTimer,
  ]);

  const isExpanded = isStatusExpanded || !onCancel;
  const statusLabel = isSavingDraft ? "Saving draft..." : "Draft autosaved";

  return (
    <div
      className={cn(
        "flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-3 transition-[background-color,border-color,box-shadow,opacity] duration-200 ease-out",
        isSticky
          ? "sticky bottom-0 -mx-4 px-5 pt-3.5 pb-[max(1.25rem,calc(env(safe-area-inset-bottom)+0.625rem))] sm:bottom-3 sm:mx-0 sm:p-4 rounded-t-3xl sm:rounded-2xl border-t border-x sm:border border-border/60 dark:border-border/40 bg-card/95 dark:bg-card/90 backdrop-blur-xl z-30 shadow-[0_-8px_24px_rgba(0,0,0,0.15)] dark:shadow-[0_-8px_32px_rgba(0,0,0,0.45)] sm:shadow-[0_12px_36px_rgb(0,0,0,0.08)] dark:sm:shadow-[0_12px_36px_rgb(0,0,0,0.35)]"
          : "pt-4 border-t border-border/60",
        className
      )}
    >
      {/* Left: Mini bento utility row on mobile (full-flex Cancel + morphing status tile) */}
      <div className="flex flex-row items-stretch sm:items-center sm:justify-start gap-2 sm:gap-3 w-full sm:w-auto">
        {onCancel && (
          <Button
            type="button"
            variant="plain"
            onClick={onCancel}
            disabled={isSubmitting || isSavingAndAdding}
            className="form-btn-cancel flex-1 sm:flex-initial min-w-0 sm:w-auto text-sm font-medium rounded-xl h-9 px-4"
          >
            <ArrowLeft className="h-4 w-4 mr-1.5 hidden sm:inline" />
            <span className="truncate">{cancelLabel}</span>
          </Button>
        )}

        {isDraftVisible && (
          <button
            type="button"
            onClick={() => {
              if (hasSavedDraft || isSavingDraft) {
                if (isStatusExpanded) {
                  clearCollapseTimer();
                  setIsStatusExpanded(false);
                } else {
                  setPeekNonce((n) => n + 1);
                }
              }
            }}
            title={statusLabel}
            aria-label={statusLabel}
            data-expanded={isExpanded ? "true" : "false"}
            className={cn(
              "h-9 px-3.5 rounded-xl border border-border/50 dark:border-white/[0.08] bg-muted/40 sm:h-auto sm:px-0 sm:pl-1 sm:rounded-none sm:border-0 sm:bg-transparent text-xs text-muted-foreground flex items-center justify-center sm:justify-start select-none animate-in fade-in-0 duration-150 transition-[background-color,border-color,transform] duration-150 ease-out active:scale-[0.97] motion-reduce:active:scale-100 sm:active:scale-100 sm:cursor-default",
              onCancel ? "shrink-0 max-w-[55%] sm:max-w-none" : "w-full sm:w-auto"
            )}
          >
            <span
              className={cn(
                "w-2 h-2 rounded-full shrink-0 transition-[background-color,box-shadow] duration-200",
                isSavingDraft
                  ? "bg-amber-500 animate-pulse"
                  : isExpanded
                    ? "bg-emerald-500"
                    : "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.55)] sm:shadow-none"
              )}
            />
            <span
              className="form-draft-label"
              data-expanded={isExpanded ? "true" : "false"}
            >
              <span className="form-draft-label__inner">{statusLabel}</span>
            </span>
          </button>
        )}
      </div>

      {/* Right: Action Buttons */}
      <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-2 sm:gap-2.5 w-full sm:w-auto">
        {onSaveAndAddAnother && saveAndAddAnotherLabel && (
          <Button
            type="button"
            variant="plain"
            onClick={onSaveAndAddAnother}
            disabled={isDisabled || isSubmitting || isSavingAndAdding}
            className="form-btn-secondary w-full sm:w-auto text-sm font-medium rounded-xl h-10 sm:h-9 px-4"
          >
            {isSavingAndAdding ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Plus className="h-4 w-4 mr-1.5" />
                {saveAndAddAnotherLabel}
              </>
            )}
          </Button>
        )}

        <Button
          type="submit"
          variant="plain"
          disabled={isDisabled || isSubmitting || isSavingAndAdding}
          className="form-btn-primary w-full sm:w-auto text-sm font-semibold min-w-[130px] rounded-xl h-10 sm:h-9 px-5"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              {submitIcon}
              {submitLabel}
            </>
          )}
        </Button>
      </div>
    </div>
  );
};
