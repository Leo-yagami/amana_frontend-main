import React, { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useQueryClient } from "@tanstack/react-query";
import {
  Baby,
  Heart,
  Accessibility,
  Home,
  ShieldCheck,
  Check,
  Loader2,
} from "lucide-react";
import { Family } from "@/types/api";
import { familyApi } from "@/services/api.service";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

/* ══════════════════════════════════════════════════════════════════════════
   Sheet Drag-Handle Component — Mobile hold & drag down interaction to close
   ══════════════════════════════════════════════════════════════════════════ */
export const SheetHandle = ({ onClose }: { onClose?: () => void }) => {
  const handleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = handleRef.current;
    if (!el || !onClose) return;

    let startY = 0;
    let currentY = 0;
    let dragging = false;
    let sheetEl: HTMLElement | null = null;

    const handleStart = (clientY: number) => {
      startY = clientY;
      currentY = clientY;
      dragging = true;
      sheetEl =
        (el.closest("[role='dialog'], [class*='SheetContent']") as HTMLElement) ||
        el.parentElement;
      if (sheetEl) sheetEl.style.transition = "none";
    };

    const handleMove = (clientY: number) => {
      if (!dragging || !sheetEl) return;
      currentY = clientY;
      const dy = Math.max(0, currentY - startY);
      sheetEl.style.transform = `translateY(${dy}px)`;
    };

    const handleEnd = () => {
      if (!dragging || !sheetEl) return;
      dragging = false;
      const dy = currentY - startY;
      sheetEl.style.transition = "transform 0.25s cubic-bezier(0.32, 0.72, 0, 1)";
      if (dy > 120) {
        sheetEl.style.transform = "translateY(100%)";
        setTimeout(onClose, 220);
      } else {
        sheetEl.style.transform = "translateY(0)";
      }
    };

    const onTouchStart = (e: TouchEvent) => handleStart(e.touches[0].clientY);
    const onTouchMove = (e: TouchEvent) => handleMove(e.touches[0].clientY);
    const onTouchEnd = () => handleEnd();

    const onMouseDown = (e: MouseEvent) => {
      handleStart(e.clientY);
      const onMouseMove = (ev: MouseEvent) => handleMove(ev.clientY);
      const onMouseUp = () => {
        handleEnd();
        window.removeEventListener("mousemove", onMouseMove);
        window.removeEventListener("mouseup", onMouseUp);
      };
      window.addEventListener("mousemove", onMouseMove);
      window.addEventListener("mouseup", onMouseUp);
    };

    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchmove", onTouchMove, { passive: true });
    el.addEventListener("touchend", onTouchEnd);
    el.addEventListener("mousedown", onMouseDown);

    return () => {
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
      el.removeEventListener("touchend", onTouchEnd);
      el.removeEventListener("mousedown", onMouseDown);
    };
  }, [onClose]);

  return (
    <div
      ref={handleRef}
      className="flex justify-center items-center pt-3 pb-2 cursor-grab active:cursor-grabbing touch-none select-none sm:hidden"
      aria-label="Drag to close"
    >
      <div className="w-12 h-1.5 rounded-full bg-muted-foreground/30 hover:bg-muted-foreground/50 transition-colors" />
    </div>
  );
};

export interface FamilyVerificationModalProps {
  family: Family | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: (updatedFamily?: Family) => void;
}

export const CLASSIFICATION_OPTIONS = [
  {
    id: "orphan",
    titleKey: "dashboard.classifications.orphan",
    defaultTitle: "Orphan Family",
    subtitleKey: "dashboard.classifications.orphanDesc",
    defaultSubtitle: "Families with orphaned children requiring aid",
    icon: Baby,
    color: "text-blue-500",
    bg: "bg-blue-500/10 border-blue-500/20",
  },
  {
    id: "disabled_disease",
    titleKey: "dashboard.classifications.disabled_disease",
    defaultTitle: "Disabled / Illness",
    subtitleKey: "dashboard.classifications.disabledDiseaseDesc",
    defaultSubtitle: "Family head or member living with chronic illness or disability",
    icon: Heart,
    color: "text-pink-500",
    bg: "bg-pink-500/10 border-pink-500/20",
  },
  {
    id: "old_age",
    titleKey: "dashboard.classifications.old_age",
    defaultTitle: "Elderly Head",
    subtitleKey: "dashboard.classifications.oldAgeDesc",
    defaultSubtitle: "Senior citizen household without primary earner",
    icon: Accessibility,
    color: "text-purple-500",
    bg: "bg-purple-500/10 border-purple-500/20",
  },
  {
    id: "single_mother",
    titleKey: "dashboard.classifications.single_mother",
    defaultTitle: "Single Mother",
    subtitleKey: "dashboard.classifications.singleMotherDesc",
    defaultSubtitle: "Single mother leading household needing support",
    icon: Home,
    color: "text-amber-500",
    bg: "bg-amber-500/10 border-amber-500/20",
  },
] as const;

export const FamilyVerificationModal: React.FC<FamilyVerificationModalProps> = ({
  family,
  open,
  onOpenChange,
  onSuccess,
}) => {
  const { t } = useTranslation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [selectedClassification, setSelectedClassification] = useState<string[]>([]);
  const [classificationMemberIds, setClassificationMemberIds] = useState<Record<string, string[]>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Sync state whenever dialog opens with a new or updated family
  useEffect(() => {
    if (!family || !open) return;

    // Existing family-level classifications
    const existing = Array.isArray(family.familyClassification)
      ? family.familyClassification.filter(Boolean)
      : [];

    // Existing member-level assignments
    const memberClassMap: Record<string, string[]> = {};
    const memberClassesSet = new Set<string>();

    (family.members || []).forEach((m: any, idx: number) => {
      const cls = m.memberClassification;
      const mId = m._id || m.id || m.fullName || `__idx_${idx}`;
      if (cls) {
        memberClassesSet.add(cls);
        if (!memberClassMap[cls]) memberClassMap[cls] = [];
        memberClassMap[cls].push(mId);
      }
    });

    // Merge both sources so user sees complete picture
    const combined = Array.from(new Set([...existing, ...Array.from(memberClassesSet)]));
    setSelectedClassification(combined);
    setClassificationMemberIds(memberClassMap);
  }, [family, open]);

  if (!family) return null;

  const isAlreadyVerified = family.registrationStatus === "verified";
  const familyMembers = family.members || [];

  const handleToggleCategory = (id: string) => {
    if (selectedClassification.includes(id)) {
      setSelectedClassification((prev) => prev.filter((v) => v !== id));
      setClassificationMemberIds((prev) => {
        const { [id]: _, ...rest } = prev;
        return rest;
      });
    } else {
      setSelectedClassification((prev) => [...prev, id]);
    }
  };

  const handleToggleMember = (categoryId: string, memberId: string, checked: boolean) => {
    setClassificationMemberIds((prev) => {
      const current = prev[categoryId] || [];
      return {
        ...prev,
        [categoryId]: checked
          ? [...current, memberId]
          : current.filter((m) => m !== memberId),
      };
    });
  };

  const handleConfirm = async () => {
    if (!family) return;
    setIsSubmitting(true);

    try {
      // Map members to their chosen classifications
      const memberClassMap: Record<string, string> = {};
      Object.entries(classificationMemberIds).forEach(([cls, ids]) => {
        ids.forEach((id) => {
          memberClassMap[id] = cls;
        });
      });

      const membersPayload = familyMembers.map((m: any, idx: number) => {
        const memberId = m._id || m.id || m.fullName || `__idx_${idx}`;
        return {
          fullName: m.fullName,
          gender: m.gender || undefined,
          ageGroup: m.ageGroup,
          beneficiaryType: m.beneficiaryType || (m.ageGroup === "adult" ? "adult" : "child"),
          photoUrl: m.photoUrl || undefined,
          isOrphan: m.isOrphan || false,
          orphanType: m.orphanType || "none",
          memberClassification: memberClassMap[memberId] !== undefined ? memberClassMap[memberId] : null,
        };
      });

      const res = await familyApi.update(family._id, {
        isVerified: true,
        registrationStatus: "verified",
        familyClassification: selectedClassification.length > 0 ? selectedClassification : [],
        members: membersPayload,
      });

      toast({
        title: t("common.success") || "Verified",
        description: isAlreadyVerified
          ? "Family classification updated successfully."
          : "Family verified and classifications saved.",
      });

      queryClient.invalidateQueries({ queryKey: ["families"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard", "overview"] });

      onOpenChange(false);
      if (onSuccess) onSuccess(res?.data);
    } catch (error: any) {
      toast({
        title: t("common.error") || "Error",
        description: error?.response?.data?.message || "Could not update family verification",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent
        className={cn(
          "border border-primary/20 bg-card/95 shadow-2xl backdrop-blur-2xl overflow-hidden",
          // Mobile: bottom-anchored, full-height sheet
          "left-0 right-0 top-auto bottom-0 max-w-none w-full translate-x-0 translate-y-0",
          "h-[92svh] rounded-t-3xl rounded-b-none grid-rows-[auto_auto_1fr_auto] gap-0 p-0",
          // sm+: Centered dialog
          "sm:left-[50%] sm:top-[50%] sm:bottom-auto sm:h-auto sm:max-h-[90svh] sm:w-full sm:max-w-xl",
          "sm:translate-x-[-50%] sm:translate-y-[-50%] sm:rounded-3xl sm:p-6 md:p-7 sm:gap-4 sm:grid-rows-none"
        )}
      >
        <SheetHandle onClose={() => onOpenChange(false)} />

        <AlertDialogHeader className="space-y-2 text-left px-5 pt-3 pb-3 sm:p-0 border-b border-border/40 sm:border-b-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 shrink-0 rounded-2xl bg-success/10 border border-success/20 flex items-center justify-center text-success shadow-inner">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <AlertDialogTitle className="text-lg sm:text-xl font-bold tracking-tight">
                {isAlreadyVerified
                  ? "Edit Family Classification"
                  : "Verify Family Profile"}
              </AlertDialogTitle>
              <p className="text-xs text-muted-foreground">
                <span className="font-semibold text-foreground">{family.familyName}</span>{" "}
                ({family.familyCode}) &middot; {familyMembers.length} registered members
              </p>
            </div>
          </div>
          <AlertDialogDescription className="text-xs text-muted-foreground pt-1">
            Select social aid classification categories and assign individual family members:
          </AlertDialogDescription>
        </AlertDialogHeader>

        {/* Scrollable list of categories and member checklists */}
        <div
          className="min-h-0 space-y-3 overflow-y-auto overscroll-contain px-4 py-3 sm:px-1 sm:max-h-[60vh]"
          data-lenis-prevent
        >
          {CLASSIFICATION_OPTIONS.map(({ id, titleKey, defaultTitle, subtitleKey, defaultSubtitle, icon: Icon, color, bg }) => {
            const isSelected = selectedClassification.includes(id);
            const assignedCount = classificationMemberIds[id]?.length || 0;
            const title = t(titleKey) || defaultTitle;
            const subtitle = t(subtitleKey) || defaultSubtitle;

            return (
              <div
                key={id}
                className={cn(
                  "rounded-2xl border transition-all duration-200 overflow-hidden",
                  isSelected
                    ? "border-primary/40 bg-card shadow-sm ring-1 ring-primary/20"
                    : "border-border/40 bg-muted/20 hover:border-border hover:bg-muted/30"
                )}
              >
                <button
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleToggleCategory(id)}
                  className="flex min-h-[56px] w-full items-start gap-3 p-3.5 text-left transition-colors select-none active:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                >
                  <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 shadow-sm", bg)}>
                    <Icon className={cn("w-4 h-4", color)} />
                  </div>

                  <div className="flex-1 min-w-0 pr-2">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-semibold text-foreground">{title}</h4>
                      {isSelected && assignedCount > 0 && (
                        <Badge
                          variant="secondary"
                          className="text-[10px] font-mono font-medium px-1.5 py-0 bg-primary/10 text-primary border-primary/20"
                        >
                          {assignedCount} mem
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5 leading-snug">{subtitle}</p>
                  </div>

                  <div
                    className={cn(
                      "w-5 h-5 rounded-full flex items-center justify-center transition-all shrink-0 mt-0.5",
                      isSelected
                        ? "bg-primary text-primary-foreground scale-100 shadow-sm"
                        : "border border-border/60 opacity-40 scale-90"
                    )}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </div>
                </button>

                {isSelected && (
                  <div className="px-4 pb-3.5 pt-2 space-y-2 border-t border-border/30 bg-muted/10 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-top-1 duration-200">
                    <p className="text-xs font-semibold text-muted-foreground">
                      {id === "orphan"
                        ? "Select orphaned member(s):"
                        : "Assign family member(s) to this category:"}
                    </p>

                    {familyMembers.length === 0 ? (
                      <p className="text-xs text-muted-foreground italic">
                        No members registered in this family profile.
                      </p>
                    ) : (
                      (() => {
                        const eligible = familyMembers.filter(
                          (m: any) =>
                            (id !== "orphan" || m.ageGroup === "child" || m.ageGroup === "teen" || m.isOrphan) &&
                            (id !== "single_mother" || m.ageGroup === "adult") &&
                            (id !== "old_age" || m.ageGroup === "adult")
                        );

                        const alreadyAssignedIds = new Set(
                          Object.entries(classificationMemberIds)
                            .filter(([cls]) => cls !== id)
                            .flatMap(([, ids]) => ids)
                        );

                        const filtered = eligible.filter((m: any) => {
                          const mId = m._id || m.id || m.fullName || `__idx_${familyMembers.indexOf(m)}`;
                          return !alreadyAssignedIds.has(mId);
                        });

                        if (filtered.length === 0) {
                          return (
                            <p className="text-xs text-muted-foreground italic">
                              No eligible or unassigned members available for this category.
                            </p>
                          );
                        }

                        return (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                            {filtered.map((member: any) => {
                              const memberId =
                                member._id || member.id || member.fullName || `__idx_${familyMembers.indexOf(member)}`;
                              const isChecked =
                                classificationMemberIds[id]?.includes(memberId) || false;

                              return (
                                <label
                                  key={memberId}
                                  className={cn(
                                    "flex min-h-[48px] cursor-pointer items-center gap-2.5 rounded-xl border p-2 text-xs transition-all sm:min-h-0",
                                    isChecked
                                      ? "bg-primary/10 border-primary/30 text-foreground font-medium"
                                      : "bg-card border-border/40 text-muted-foreground hover:bg-muted/40 hover:text-foreground active:bg-muted/60"
                                  )}
                                >
                                  <Checkbox
                                    checked={isChecked}
                                    onCheckedChange={(checked) =>
                                      handleToggleMember(id, memberId, Boolean(checked))
                                    }
                                    className="h-5 w-5 shrink-0 border-muted-foreground/40 data-[state=checked]:bg-primary sm:h-4 sm:w-4"
                                  />
                                  <span className="truncate flex-1">{member.fullName}</span>
                                  {member.ageGroup && (
                                    <span className="text-[10px] font-mono text-muted-foreground/70 uppercase">
                                      ({member.ageGroup})
                                    </span>
                                  )}
                                </label>
                              );
                            })}
                          </div>
                        );
                      })()
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Sticky footer */}
        <AlertDialogFooter className="shrink-0 gap-2 border-t border-border/40 bg-card/95 p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] backdrop-blur-xl sm:gap-0 sm:bg-transparent sm:p-0 sm:pt-3 sm:pb-0 sm:backdrop-blur-none">
          <AlertDialogCancel
            disabled={isSubmitting}
            onClick={() => onOpenChange(false)}
            className="mt-0 h-12 flex-1 rounded-xl border-border/50 text-sm font-semibold sm:h-9 sm:flex-none sm:text-xs sm:font-medium"
          >
            {t("common.cancel") || "Cancel"}
          </AlertDialogCancel>
          <AlertDialogAction
            disabled={isSubmitting}
            onClick={(e) => {
              e.preventDefault();
              handleConfirm();
            }}
            className="h-12 flex-[1.4] rounded-xl bg-primary text-sm font-semibold text-primary-foreground hover:opacity-90 active:opacity-80 sm:h-9 sm:flex-none sm:px-5 sm:text-xs sm:font-medium"
          >
            {isSubmitting ? (
              <Loader2 className="w-4 h-4 animate-spin mr-1.5" />
            ) : null}
            {isAlreadyVerified
              ? "Save Classification"
              : selectedClassification.length > 0
              ? "Confirm & Verify"
              : "Verify Family"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default FamilyVerificationModal;
