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
  const startTimeRef = useRef<number | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const haptics = useHaptics();

  // Reset state on open/close
  useEffect(() => {
    if (isOpen) {
      setProgress(0);
      setIsHolding(false);
      setHasTriggered(false);
    } else {
      cancelHold();
    }
  }, [isOpen]);

  const cancelHold = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    startTimeRef.current = null;
    setIsHolding(false);
    setProgress(0);
  }, []);

  const handlePointerDown = (e: React.PointerEvent) => {
    if (isDeleting || hasTriggered) return;
    // Only respond to primary click
    if (e.button !== 0) return;

    haptics.medium();
    setIsHolding(true);
    setHasTriggered(false);
    startTimeRef.current = performance.now();

    const updateProgress = () => {
      if (!startTimeRef.current) return;
      const elapsed = performance.now() - startTimeRef.current;
      const currentProgress = Math.min((elapsed / HOLD_DURATION_MS) * 100, 100);
      setProgress(currentProgress);

      if (currentProgress >= 100) {
        setHasTriggered(true);
        setIsHolding(false);
        startTimeRef.current = null;
        haptics.success();
        onConfirm();
      } else {
        animationFrameRef.current = requestAnimationFrame(updateProgress);
      }
    };

    animationFrameRef.current = requestAnimationFrame(updateProgress);
  };

  const handlePointerUp = () => {
    if (hasTriggered || isDeleting) return;
    cancelHold();
  };

  // Keyboard accessibility: Allow Space/Enter hold
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      if (!isHolding && !hasTriggered && !isDeleting) {
        e.preventDefault();
        haptics.medium();
        setIsHolding(true);
        startTimeRef.current = performance.now();

        const updateProgress = () => {
          if (!startTimeRef.current) return;
          const elapsed = performance.now() - startTimeRef.current;
          const currentProgress = Math.min((elapsed / HOLD_DURATION_MS) * 100, 100);
          setProgress(currentProgress);

          if (currentProgress >= 100) {
            setHasTriggered(true);
            setIsHolding(false);
            startTimeRef.current = null;
            haptics.success();
            onConfirm();
          } else {
            animationFrameRef.current = requestAnimationFrame(updateProgress);
          }
        };

        animationFrameRef.current = requestAnimationFrame(updateProgress);
      }
    }
  };

  const handleKeyUp = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      if (!hasTriggered && !isDeleting) {
        cancelHold();
      }
    }
  };

  if (!user) return null;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && !isDeleting && onClose()}>
      <DialogContent
        className="sm:max-w-[480px] p-6 rounded-2xl border-destructive/30 bg-card/95 backdrop-blur-2xl shadow-2xl overflow-hidden"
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
            variant="outline"
            onClick={onClose}
            disabled={isDeleting || isHolding}
            className="rounded-xl h-10 text-xs px-4 border-border/70 hover:bg-muted/50"
          >
            Cancel
          </Button>

          <button
            type="button"
            data-testid="hold-to-delete-button"
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            onKeyDown={handleKeyDown}
            onKeyUp={handleKeyUp}
            disabled={isDeleting || hasTriggered}
            className={`relative overflow-hidden group select-none rounded-xl h-10 px-5 font-semibold text-xs transition-all duration-200 active:scale-[0.98] outline-none focus-visible:ring-2 focus-visible:ring-destructive focus-visible:ring-offset-2 ${
              isDeleting || hasTriggered
                ? "bg-destructive/60 cursor-not-allowed text-white"
                : "bg-destructive text-destructive-foreground hover:bg-destructive/90 shadow-sm"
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
            <span className="relative z-10 flex items-center justify-center gap-2">
              {isDeleting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Purging records...</span>
                </>
              ) : isHolding ? (
                <>
                  <Trash2 className="w-3.5 h-3.5 animate-pulse" />
                  <span>Hold to confirm ({Math.round((1 - progress / 100) * 2)}s)...</span>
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
