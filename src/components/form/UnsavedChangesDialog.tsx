import * as React from "react";
import * as AlertDialogPrimitive from "@radix-ui/react-alert-dialog";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { AlertTriangle } from "lucide-react";

export interface UnsavedChangesDialogProps {
  open: boolean;
  title?: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export const UnsavedChangesDialog: React.FC<UnsavedChangesDialogProps> = ({
  open,
  title = "Discard unsaved changes?",
  description = "You have unsaved changes in this form. If you leave now, your current progress will be lost.",
  confirmLabel = "Discard changes",
  cancelLabel = "Keep editing",
  onConfirm,
  onCancel,
}) => {
  return (
    <AlertDialog open={open} onOpenChange={(isOpen) => !isOpen && onCancel()}>
      <AlertDialogContent className="max-w-[420px] p-0 gap-0 overflow-hidden rounded-3xl border border-border/50 bg-card/95 backdrop-blur-xl shadow-2xl">
        {/* Subtle ambient catchlight along top edge */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-amber-500/[0.08] via-amber-500/[0.02] to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-foreground/20 to-transparent"
        />

        <AlertDialogHeader className="relative px-5 pt-5 pb-4 sm:px-6 sm:pt-6 sm:pb-5 text-left space-y-3">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-amber-500/25 bg-amber-500/10 text-amber-500 shadow-inner">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1 space-y-1.5 pt-0.5">
              <AlertDialogTitle className="text-base sm:text-lg font-bold tracking-tight text-foreground leading-snug">
                {title}
              </AlertDialogTitle>
              <AlertDialogDescription className="text-[13px] text-muted-foreground leading-relaxed">
                {description}
              </AlertDialogDescription>
            </div>
          </div>
        </AlertDialogHeader>

        <AlertDialogFooter className="relative flex-col-reverse sm:flex-row sm:justify-end gap-2 sm:gap-2.5 sm:space-x-0 border-t border-border/40 bg-muted/20 px-5 py-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] sm:px-6 sm:py-4">
          <AlertDialogPrimitive.Cancel asChild>
            <Button
              type="button"
              variant="plain"
              onClick={onCancel}
              className="form-btn-cancel mt-0 w-full sm:w-auto h-11 sm:h-9 px-4 rounded-xl text-sm font-medium touch-manipulation select-none"
            >
              {cancelLabel}
            </Button>
          </AlertDialogPrimitive.Cancel>
          <AlertDialogPrimitive.Action asChild>
            <Button
              type="button"
              variant="plain"
              onClick={onConfirm}
              className="form-btn-destructive w-full sm:w-auto h-11 sm:h-9 px-4 rounded-xl text-sm font-semibold border-0 touch-manipulation select-none"
            >
              {confirmLabel}
            </Button>
          </AlertDialogPrimitive.Action>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
