import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RoleBadge } from "@/components/ui/RoleBadge";
import { useHaptics } from "@/hooks/use-haptics";
import type { AdminUser } from "@/types/api";
import { AlertTriangle, Trash2, Loader2, RotateCcw, ShieldAlert, HeartHandshake } from "lucide-react";

interface HoldToDeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void> | void;
  user: AdminUser | null;
  isDeleting?: boolean;
}

const HOLD_DURATION_MS = 2000;

export const HoldToDeleteModal: React.FC<HoldToDeleteModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  user,
  isDeleting = false,
}) => {
  const [progress, setProgress] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  const [hasTriggered, setHasTriggered] = useState(false);
  const hasTriggeredRef = useRef(false);
  const startTimeRef = useRef<number | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const onConfirmRef = useRef(onConfirm);
  const haptics = useHaptics();

  useEffect(() => {
    onConfirmRef.current = onConfirm;
  }, [onConfirm]);

  const cancelHold = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    startTimeRef.current = null;
    setIsHolding(false);
    setProgress(0);
  }, []);

  // Reset state on open/close
  useEffect(() => {
    if (isOpen) {
      hasTriggeredRef.current = false;
      setHasTriggered(false);
      setProgress(0);
      setIsHolding(false);
    } else {
      cancelHold();
    }
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
    };
  }, [isOpen, cancelHold]);

  const triggerConfirm = useCallback(() => {
    if (hasTriggeredRef.current) return;
    hasTriggeredRef.current = true;
    setHasTriggered(true);
    setIsHolding(false);
    setProgress(100);
    startTimeRef.current = null;
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    haptics.success();
    try {
      onConfirmRef.current();
    } catch (err) {
      console.error("Error invoking onConfirm:", err);
    }
  }, [haptics]);

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (isDeleting || hasTriggeredRef.current) return;
    // Only respond to primary click
    if (e.button !== 0) return;

    // Capture pointer so moving off button or minor finger twitch does not abort
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // In synthetic or test environments, setPointerCapture may not be present
    }

    haptics.medium?.();
    hasTriggeredRef.current = false;
    setHasTriggered(false);
    setIsHolding(true);
    startTimeRef.current = performance.now();

    const updateProgress = () => {
      if (!startTimeRef.current || hasTriggeredRef.current) return;
      const elapsed = performance.now() - startTimeRef.current;
      const currentProgress = Math.min((elapsed / HOLD_DURATION_MS) * 100, 100);
      setProgress(currentProgress);

      if (currentProgress >= 100) {
        triggerConfirm();
      } else {
        animationFrameRef.current = requestAnimationFrame(updateProgress);
      }
    };

    animationFrameRef.current = requestAnimationFrame(updateProgress);
  };

  const handlePointerUp = (e?: React.PointerEvent<HTMLButtonElement>) => {
    if (
      e &&
      e.currentTarget &&
      typeof e.currentTarget.hasPointerCapture === "function" &&
      e.currentTarget.hasPointerCapture(e.pointerId)
    ) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Safe fallback
      }
    }
    if (hasTriggeredRef.current || isDeleting) return;
    cancelHold();
  };

  // Keyboard accessibility: Allow Space/Enter hold
  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      if (e.repeat) return; // Prevent OS keyboard auto-repeat from restarting hold
      if (!isHolding && !hasTriggeredRef.current && !isDeleting) {
        e.preventDefault();
        haptics.medium?.();
        hasTriggeredRef.current = false;
        setHasTriggered(false);
        setIsHolding(true);
        startTimeRef.current = performance.now();

        const updateProgress = () => {
          if (!startTimeRef.current || hasTriggeredRef.current) return;
          const elapsed = performance.now() - startTimeRef.current;
          const currentProgress = Math.min((elapsed / HOLD_DURATION_MS) * 100, 100);
          setProgress(currentProgress);

          if (currentProgress >= 100) {
            triggerConfirm();
          } else {
            animationFrameRef.current = requestAnimationFrame(updateProgress);
          }
        };

        animationFrameRef.current = requestAnimationFrame(updateProgress);
      }
    }
  };

  const handleKeyUp = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      if (!hasTriggeredRef.current && !isDeleting) {
        cancelHold();
      }
    }
  };

  if (!user) return null;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && !isDeleting && onClose()}>
      <DialogContent
        data-lenis-prevent
        className="w-[calc(100%-2rem)] sm:max-w-[480px] p-5 sm:p-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] rounded-2xl border-destructive/30 bg-card/95 backdrop-blur-2xl shadow-2xl overflow-hidden"
        style={{ transformOrigin: "center" }}
      >
        <DialogHeader className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-destructive/10 border border-destructive/20 flex items-center justify-center text-destructive flex-shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <DialogTitle className="text-lg font-bold text-foreground flex items-center gap-2">
                <span>Permanent User Deletion</span>
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                This action is destructive and irreversible without audit rollback.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {/* Target Entity Card */}
        <div className="mt-4 p-4 rounded-xl border border-border/60 bg-muted/30 space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-destructive/10 border border-destructive/20 flex items-center justify-center text-destructive font-bold text-xs flex-shrink-0">
                {(user.fullName || user.name || "?").slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-sm text-foreground truncate">
                  {user.fullName || user.name}
                </p>
                <p className="text-xs text-muted-foreground truncate">{user.email}</p>
              </div>
            </div>
            <RoleBadge role={user.role} size="sm" />
          </div>

          <div className="pt-2 border-t border-border/40 grid grid-cols-2 gap-2 text-[11px] text-muted-foreground">
            <div>
              <span className="font-medium text-foreground">Account Status: </span>
              {user.isDeleted ? (
                <span className="text-destructive font-semibold">Soft-Deleted</span>
              ) : (
                <span>{user.isActive ? "Active" : "Disabled"}</span>
              )}
            </div>
            {user.donorId && (
              <div className="flex items-center gap-1">
                <HeartHandshake className="w-3.5 h-3.5 text-primary" />
                <span className="font-medium text-foreground">Linked Donor Profile</span>
              </div>
            )}
          </div>
        </div>

        {/* Warning & Bulk Audit Rollback Notice */}
        <div className="mt-3 p-3.5 rounded-xl border border-destructive/20 bg-destructive/5 space-y-1.5 text-xs text-destructive/90 dark:text-destructive/80">
          <p className="font-semibold flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4 flex-shrink-0" />
            <span>Cascading Deletion Footprint</span>
          </p>
          <p className="text-[11px] leading-relaxed opacity-90">
            Completely purges this user, their linked donor profile, and all personal donation/support records from the active database.
          </p>
          <div className="pt-1.5 border-t border-destructive/20 flex items-center gap-1.5 text-[11px] text-foreground font-medium">
            <RotateCcw className="w-3.5 h-3.5 text-purple-500 shrink-0" />
            <span>A single bulk audit snapshot will be archived for atomic rollback.</span>
          </div>
        </div>

        {/* Emil Kowalski Hold-to-Delete Action */}
        <DialogFooter className="mt-6 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
          <Button
            type="button"
            variant="plain"
            onClick={onClose}
            disabled={isDeleting || isHolding}
            className="form-btn-cancel rounded-xl h-10 text-xs px-4 touch-manipulation select-none"
          >
            Cancel
          </Button>

          <button
            type="button"
            data-testid="hold-to-delete-button"
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onLostPointerCapture={handlePointerUp}
            onPointerLeave={(e) => {
              // Only cancel if pointer is NOT captured to this button
              if (!e.currentTarget.hasPointerCapture?.(e.pointerId)) {
                handlePointerUp(e);
              }
            }}
            onKeyDown={handleKeyDown}
            onKeyUp={handleKeyUp}
            disabled={isDeleting || hasTriggered}
            className={`relative overflow-hidden group select-none touch-none rounded-xl h-10 px-5 font-semibold text-xs transition-[background-color,box-shadow,opacity,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] motion-reduce:active:scale-100 motion-reduce:transition-[background-color,opacity] outline-none focus-visible:ring-2 focus-visible:ring-destructive focus-visible:ring-offset-2 ${
              isDeleting || hasTriggered
                ? "bg-destructive/60 cursor-not-allowed text-white"
                : "bg-destructive text-destructive-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:bg-destructive/90 shadow-sm"
            }`}
          >
            {/* Emil Kowalski Progress Fill Layer */}
            <span
              className="absolute inset-0 bg-red-700 dark:bg-red-800 transition-[clip-path] pointer-events-none"
              style={{
                clipPath: `inset(0 ${100 - progress}% 0 0)`,
                transition: isHolding ? "none" : "clip-path 200ms ease-out",
              }}
            />

            {/* Label and State */}
            <span className="relative z-10 flex items-center justify-center gap-2 pointer-events-none select-none">
              {isDeleting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Purging records...</span>
                </>
              ) : isHolding ? (
                <>
                  <Trash2 className="w-3.5 h-3.5 animate-pulse" />
                  <span>
                    Hold to confirm ({Math.max(0, 2 - (progress / 100) * 2).toFixed(1)}s)...
                  </span>
                </>
              ) : (
                <>
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Hold to Delete (2s)</span>
                </>
              )}
            </span>
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
