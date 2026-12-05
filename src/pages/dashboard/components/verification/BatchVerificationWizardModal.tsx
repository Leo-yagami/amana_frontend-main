import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useQueryClient } from "@tanstack/react-query";
import {
  Baby,
  Heart,
  Accessibility,
  Home,
  ShieldCheck,
  Check,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Users,
  Phone,
  User,
  CheckCircle2,
  X,
  FastForward,
  AlertCircle,
  Edit,
} from "lucide-react";
import { Family } from "@/types/api";
import { familyApi } from "@/services/api.service";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { SheetHandle, CLASSIFICATION_OPTIONS } from "./FamilyVerificationModal";
import { isFamilyIncomplete } from "@/utils/familyStatus";

export interface BatchVerificationWizardModalProps {
  families: Family[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onComplete: () => void;
}

interface FamilyBatchState {
  selectedClassification: string[];
  classificationMemberIds: Record<string, string[]>;
  isVerifiedInSession: boolean;
}

export const BatchVerificationWizardModal: React.FC<BatchVerificationWizardModalProps> = ({
  families,
  open,
  onOpenChange,
  onComplete,
}) => {
  const { t } = useTranslation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [batchState, setBatchState] = useState<Record<string, FamilyBatchState>>({});
  const [isSaving, setIsSaving] = useState(false);

  // References for horizontal scrolling
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const pillRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const isDraggingRef = useRef(false);
  const startXRef = useRef(0);
  const scrollLeftRef = useRef(0);

  // Initialize or reset state when dialog opens with families
  useEffect(() => {
    if (!open || families.length === 0) return;

    setCurrentIndex(0);
    const initialMap: Record<string, FamilyBatchState> = {};

    families.forEach((fam) => {
      const existing = Array.isArray(fam.familyClassification)
        ? fam.familyClassification.filter(Boolean)
        : [];

      const memberClassMap: Record<string, string[]> = {};
      const memberClassesSet = new Set<string>();

      (fam.members || []).forEach((m: any, idx: number) => {
        const cls = m.memberClassification;
        const mId = m._id || m.id || m.fullName || `__idx_${idx}`;
        if (cls) {
          memberClassesSet.add(cls);
          if (!memberClassMap[cls]) memberClassMap[cls] = [];
          memberClassMap[cls].push(mId);
        }
      });

      const combined = Array.from(new Set([...existing, ...Array.from(memberClassesSet)]));

      initialMap[fam._id] = {
        selectedClassification: combined,
        classificationMemberIds: memberClassMap,
        isVerifiedInSession: fam.registrationStatus === "verified",
      };
    });

    setBatchState(initialMap);
  }, [families, open]);

  // Center the active pill smoothly whenever currentIndex changes
  useEffect(() => {
    if (!open) return;
    const currentPill = pillRefs.current[currentIndex];
    if (currentPill && scrollContainerRef.current) {
      currentPill.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "center",
      });
    }
  }, [currentIndex, open]);

  if (!open || families.length === 0) return null;

  const currentFamily = families[currentIndex] || families[0];
  const isCurrentIncomplete = isFamilyIncomplete(currentFamily);
  const currentState: FamilyBatchState = batchState[currentFamily._id] || {
    selectedClassification: [],
    classificationMemberIds: {},
    isVerifiedInSession: false,
  };

  const familyMembers = currentFamily.members || [];
  const progressPercent = Math.round(((currentIndex + 1) / families.length) * 100);
  const verifiedCount = Object.values(batchState).filter((s) => s.isVerifiedInSession).length;

  // Horizontal scroll wheel & button navigation handlers
  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (!scrollContainerRef.current) return;
    if (e.deltaY !== 0) {
      e.preventDefault();
      scrollContainerRef.current.scrollLeft += e.deltaY * 1.2;
    }
  };

  const handleScrollLeft = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: -220, behavior: "smooth" });
    }
  };

  const handleScrollRight = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: 220, behavior: "smooth" });
    }
  };

  // Mouse drag-to-scroll
  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!scrollContainerRef.current) return;
    isDraggingRef.current = true;
    startXRef.current = e.pageX - scrollContainerRef.current.offsetLeft;
    scrollLeftRef.current = scrollContainerRef.current.scrollLeft;
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current || !scrollContainerRef.current) return;
    e.preventDefault();
    const x = e.pageX - scrollContainerRef.current.offsetLeft;
    const walk = (x - startXRef.current) * 1.5;
    scrollContainerRef.current.scrollLeft = scrollLeftRef.current - walk;
  };

  const handleMouseUpOrLeave = () => {
    isDraggingRef.current = false;
  };

  const handleToggleCategory = (catId: string) => {
    setBatchState((prev) => {
      const famState = prev[currentFamily._id] || {
        selectedClassification: [],
        classificationMemberIds: {},
        isVerifiedInSession: false,
      };

      const isSelected = famState.selectedClassification.includes(catId);
      const newSelected = isSelected
        ? famState.selectedClassification.filter((id) => id !== catId)
        : [...famState.selectedClassification, catId];

      const newMemberIds = { ...famState.classificationMemberIds };
      if (isSelected) {
        delete newMemberIds[catId];
      }

      return {
        ...prev,
        [currentFamily._id]: {
          ...famState,
          selectedClassification: newSelected,
          classificationMemberIds: newMemberIds,
        },
      };
    });
  };

  const handleToggleMember = (catId: string, memberId: string, checked: boolean) => {
    setBatchState((prev) => {
      const famState = prev[currentFamily._id] || {
        selectedClassification: [],
        classificationMemberIds: {},
        isVerifiedInSession: false,
      };

      const currentList = famState.classificationMemberIds[catId] || [];
      const updatedList = checked
        ? [...currentList, memberId]
        : currentList.filter((id) => id !== memberId);

      return {
        ...prev,
        [currentFamily._id]: {
          ...famState,
          classificationMemberIds: {
            ...famState.classificationMemberIds,
            [catId]: updatedList,
          },
        },
      };
    });
  };

  const saveCurrentFamily = async (): Promise<boolean> => {
    if (isCurrentIncomplete) {
      toast({
        title: "Family is incomplete",
        description: "Cannot verify a family without a family head. Please edit the family to add a head first.",
        variant: "destructive",
      });
      return false;
    }

    setIsSaving(true);
    try {
      const memberClassMap: Record<string, string> = {};
      Object.entries(currentState.classificationMemberIds).forEach(([cls, ids]) => {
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

      await familyApi.update(currentFamily._id, {
        isVerified: true,
        registrationStatus: "verified",
        familyClassification: currentState.selectedClassification.length > 0 ? currentState.selectedClassification : [],
        members: membersPayload,
      });

      setBatchState((prev) => ({
        ...prev,
        [currentFamily._id]: {
          ...prev[currentFamily._id],
          isVerifiedInSession: true,
        },
      }));

      return true;
    } catch (err: any) {
      toast({
        title: "Error saving family",
        description: err?.response?.data?.message || "Could not verify this family",
        variant: "destructive",
      });
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveAndNext = async () => {
    const success = await saveCurrentFamily();
    if (!success) return;

    if (currentIndex < families.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      handleFinish();
    }
  };

  const handleSkip = () => {
    if (currentIndex < families.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      handleFinish();
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  const handleFinish = () => {
    queryClient.invalidateQueries({ queryKey: ["families"] });
    queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    queryClient.invalidateQueries({ queryKey: ["dashboard", "overview"] });

    toast({
      title: "Batch Verification Complete",
      description: `Verified ${verifiedCount + (currentState.isVerifiedInSession ? 0 : 1)} of ${families.length} selected families.`,
    });

    onOpenChange(false);
    onComplete();
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent
        className={cn(
          "border border-primary/20 bg-card/95 shadow-2xl backdrop-blur-2xl overflow-hidden flex flex-col",
          // Mobile: bottom-anchored, full-height sheet inside AlertDialogContent's flex wrapper
          "self-end max-sm:-mb-[env(safe-area-inset-bottom)] max-w-none w-full",
          "h-[94svh] max-h-[94svh] rounded-t-3xl rounded-b-none p-0 gap-0",
          // sm+: Centered dialog with flex column layout
          "sm:self-center sm:h-[86svh] sm:max-h-[760px] sm:w-full sm:max-w-2xl",
          "sm:rounded-3xl sm:p-6 sm:gap-3"
        )}
      >
        <SheetHandle onClose={() => onOpenChange(false)} />

        {/* ── Wizard Header ───────────────────────────────────────────── */}
        <AlertDialogHeader className="shrink-0 space-y-2.5 text-left px-5 pt-3 pb-2 sm:p-0 border-b border-border/40 sm:border-b-0">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 shrink-0 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shadow-inner">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <AlertDialogTitle className="text-base sm:text-lg font-bold tracking-tight">
                    Batch Verification Wizard
                  </AlertDialogTitle>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-primary/15 text-primary border border-primary/25 tabular-nums">
                    {currentIndex + 1} of {families.length}
                  </span>
                </div>
                <AlertDialogDescription className="text-xs text-muted-foreground mt-0.5">
                  Review and classify each selected family page-by-page.
                </AlertDialogDescription>
              </div>
            </div>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => onOpenChange(false)}
              className="h-8 w-8 p-0 rounded-full text-muted-foreground hover:text-foreground shrink-0"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>

          {/* Stepper progress bar */}
          <div className="space-y-1.5 pt-0.5">
            <div className="h-1.5 w-full bg-muted/60 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-primary to-primary/80 transition-all duration-300 rounded-full"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            {/* Family Pill jump track with navigation controls */}
            <div className="relative flex items-center gap-1.5 w-full pt-0.5">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={handleScrollLeft}
                className="h-7 w-7 shrink-0 rounded-full bg-background/80 hover:bg-muted text-muted-foreground hover:text-foreground border border-border/40 shadow-sm"
                aria-label="Scroll left"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </Button>

              <div
                ref={scrollContainerRef}
                onWheel={handleWheel}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUpOrLeave}
                onMouseLeave={handleMouseUpOrLeave}
                className="flex-1 flex items-center gap-1.5 overflow-x-auto py-1 scroll-smooth select-none cursor-grab active:cursor-grabbing [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
              >
                {families.map((fam, idx) => {
                  const isCurrent = idx === currentIndex;
                  const isVer = batchState[fam._id]?.isVerifiedInSession;
                  const isIncomp = isFamilyIncomplete(fam);

                  return (
                    <button
                      ref={(el) => (pillRefs.current[idx] = el)}
                      key={fam._id}
                      type="button"
                      onClick={() => setCurrentIndex(idx)}
                      className={cn(
                        "shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all select-none",
                        isCurrent
                          ? isIncomp
                            ? "bg-destructive text-destructive-foreground shadow-md ring-2 ring-destructive/30 font-semibold"
                            : "bg-primary text-primary-foreground shadow-md ring-2 ring-primary/30 font-semibold"
                          : isIncomp
                          ? "bg-destructive/10 text-destructive border border-destructive/30 hover:bg-destructive/20"
                          : isVer
                          ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/25"
                          : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground border border-border/50"
                      )}
                    >
                      {isIncomp ? (
                        <AlertCircle className="w-3.5 h-3.5 stroke-[2.5] text-destructive shrink-0" />
                      ) : isVer ? (
                        <Check className="w-3.5 h-3.5 stroke-[3] text-emerald-500 shrink-0" />
                      ) : (
                        <span className="font-mono text-[11px] opacity-70 shrink-0">{idx + 1}.</span>
                      )}
                      <span className="truncate max-w-[130px]">{fam.familyName}</span>
                      {isIncomp && (
                        <span className="text-[10px] font-semibold opacity-90 shrink-0">
                          (Incomplete)
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={handleScrollRight}
                className="h-7 w-7 shrink-0 rounded-full bg-background/80 hover:bg-muted text-muted-foreground hover:text-foreground border border-border/40 shadow-sm"
                aria-label="Scroll right"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        </AlertDialogHeader>

        {/* ── Current Family Quick Card ───────────────────────────────── */}
        <div className="shrink-0 px-5 py-2 sm:px-0">
          <div className={cn(
            "rounded-2xl border p-3 sm:p-3.5 flex flex-col gap-2.5 shadow-inner transition-colors",
            isCurrentIncomplete
              ? "border-destructive/30 bg-destructive/5"
              : "border-primary/20 bg-muted/20"
          )}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-base font-bold text-foreground truncate">{currentFamily.familyName}</h3>
                  <span className="inline-flex items-center px-2 py-0.5 text-xs font-mono font-medium rounded-md bg-background border border-border/50 text-foreground">
                    {currentFamily.familyCode}
                  </span>
                  {currentState.isVerifiedInSession ? (
                    <Badge variant="outline" className="text-[11px] bg-emerald-500/10 text-emerald-600 border-emerald-500/30 font-medium">
                      Verified
                    </Badge>
                  ) : isCurrentIncomplete ? (
                    <Badge variant="outline" className="text-[11px] bg-destructive/10 text-destructive border-destructive/30 font-semibold">
                      Incomplete
                    </Badge>
                  ) : null}
                </div>
                <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-muted-foreground/70" />
                    Head: {isCurrentIncomplete ? (
                      <span className="text-destructive font-semibold inline-flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" /> Missing (Not recorded)
                      </span>
                    ) : (
                      <strong className="text-foreground font-medium">{currentFamily.familyHead}</strong>
                    )}
                  </span>
                  <span className="flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-muted-foreground/70" />
                    {currentFamily.primaryPhone}
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-muted-foreground/70" />
                    {familyMembers.length} members
                  </span>
                </div>
              </div>

              {isCurrentIncomplete && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => navigate(`/dashboard/families/${currentFamily._id}/edit`)}
                  className="rounded-xl h-8 text-xs font-semibold border-destructive/40 text-destructive hover:bg-destructive/15 shrink-0"
                >
                  <Edit className="w-3.5 h-3.5 mr-1.5" />
                  Edit Family to Add Head
                </Button>
              )}
            </div>

            {isCurrentIncomplete && (
              <div className="flex items-center gap-2 p-2 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-xs">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>
                  <strong>Family cannot be verified:</strong> A family head is required before verification. Please edit this family to add a head. You can skip to the next family below.
                </span>
              </div>
            )}
          </div>
        </div>

        {/* ── Scrollable Classifications & Member Checklist ───────────── */}
        <div
          className="flex-1 min-h-0 space-y-3 overflow-y-auto overscroll-contain px-5 py-2 sm:px-1"
          data-lenis-prevent
        >
          {CLASSIFICATION_OPTIONS.map(({ id, titleKey, defaultTitle, subtitleKey, defaultSubtitle, icon: Icon, color, bg }) => {
            const isSelected = currentState.selectedClassification.includes(id);
            const assignedCount = currentState.classificationMemberIds[id]?.length || 0;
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
                  className="flex min-h-[52px] w-full items-start gap-3 p-3 text-left transition-colors select-none active:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                >
                  <div className={cn("w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5 shadow-sm", bg)}>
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
                  <div className="px-4 pb-3 pt-2 space-y-2 border-t border-border/30 bg-muted/10">
                    <p className="text-[11px] font-semibold text-muted-foreground">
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
                          Object.entries(currentState.classificationMemberIds)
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
                                currentState.classificationMemberIds[id]?.includes(memberId) || false;

                              return (
                                <label
                                  key={memberId}
                                  className={cn(
                                    "flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border p-2 text-xs transition-all sm:min-h-0",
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
                                    className="h-4 w-4 shrink-0 border-muted-foreground/40 data-[state=checked]:bg-primary"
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

        {/* ── Wizard Navigation Footer (Always pinned at bottom) ──────── */}
        <div className="shrink-0 flex items-center justify-between gap-3 border-t border-border/40 bg-card/95 p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] backdrop-blur-xl sm:bg-transparent sm:p-0 sm:pt-3 sm:pb-0 sm:backdrop-blur-none">
          <Button
            type="button"
            variant="outline"
            disabled={currentIndex === 0 || isSaving}
            onClick={handlePrevious}
            className="h-10 sm:h-9 px-3.5 text-xs rounded-xl border-border/60"
          >
            <ChevronLeft className="w-4 h-4 mr-1" />
            Previous
          </Button>

          <div className="flex items-center gap-2.5">
            <Button
              type="button"
              variant="ghost"
              disabled={isSaving}
              onClick={handleSkip}
              className="h-10 sm:h-9 px-3.5 text-xs text-muted-foreground hover:text-foreground rounded-xl"
            >
              Skip
              <FastForward className="w-3.5 h-3.5 ml-1" />
            </Button>

            <Button
              type="button"
              disabled={isSaving || isCurrentIncomplete}
              onClick={handleSaveAndNext}
              className={cn(
                "h-10 sm:h-9 px-4 text-xs font-semibold rounded-xl transition-all shadow-sm",
                isCurrentIncomplete
                  ? "bg-muted text-muted-foreground cursor-not-allowed border border-border/50"
                  : "bg-primary text-primary-foreground hover:brightness-105 active:scale-[0.98]"
              )}
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-1.5" />
                  <span>Saving...</span>
                </>
              ) : isCurrentIncomplete ? (
                <>
                  <AlertCircle className="w-4 h-4 mr-1.5 text-destructive" />
                  <span>Cannot Verify (Incomplete)</span>
                </>
              ) : currentIndex === families.length - 1 ? (
                <>
                  <CheckCircle2 className="w-4 h-4 mr-1.5" />
                  <span>Save & Finish</span>
                </>
              ) : (
                <>
                  <span>Save & Next</span>
                  <ChevronRight className="w-4 h-4 ml-1" />
                </>
              )}
            </Button>
          </div>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default BatchVerificationWizardModal;
