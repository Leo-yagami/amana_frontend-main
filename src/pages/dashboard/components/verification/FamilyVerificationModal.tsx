// import React, { useState, useEffect, useRef } from "react";
// import { useNavigate } from "react-router-dom";
// import { useTranslation } from "react-i18next";
// import { useQueryClient } from "@tanstack/react-query";
// import {
//   Baby,
//   Heart,
//   Accessibility,
//   Home,
//   ShieldCheck,
//   Check,
//   Loader2,
//   AlertCircle,
//   Edit,
// } from "lucide-react";
// import { Family } from "@/types/api";
// import { familyApi } from "@/services/api.service";
// import { Button } from "@/components/ui/button";
// import { Badge } from "@/components/ui/badge";
// import { Checkbox } from "@/components/ui/checkbox";
// import {
//   AlertDialog,
//   AlertDialogAction,
//   AlertDialogCancel,
//   AlertDialogContent,
//   AlertDialogDescription,
//   AlertDialogFooter,
//   AlertDialogHeader,
//   AlertDialogTitle,
// } from "@/components/ui/alert-dialog";
// import { useToast } from "@/hooks/use-toast";
// import { cn } from "@/lib/utils";
// import { isFamilyIncomplete } from "@/utils/familyStatus";

// /* ══════════════════════════════════════════════════════════════════════════
//    Sheet Drag-Handle Component — Mobile hold & drag down interaction to close
//    ══════════════════════════════════════════════════════════════════════════ */
// export const SheetHandle = ({ onClose }: { onClose?: () => void }) => {
//   const handleRef = useRef<HTMLDivElement>(null);

//   useEffect(() => {
//     const el = handleRef.current;
//     if (!el || !onClose) return;

//     let startY = 0;
//     let currentY = 0;
//     let dragging = false;
//     let sheetEl: HTMLElement | null = null;

//     const handleStart = (clientY: number) => {
//       startY = clientY;
//       currentY = clientY;
//       dragging = true;
//       sheetEl =
//         (el.closest("[role='dialog'], [class*='SheetContent']") as HTMLElement) ||
//         el.parentElement;
//       if (sheetEl) sheetEl.style.transition = "none";
//     };

//     const handleMove = (clientY: number) => {
//       if (!dragging || !sheetEl) return;
//       currentY = clientY;
//       const dy = Math.max(0, currentY - startY);
//       sheetEl.style.transform = `translateY(${dy}px)`;
//     };

//     const handleEnd = () => {
//       if (!dragging || !sheetEl) return;
//       dragging = false;
//       const dy = currentY - startY;
//       sheetEl.style.transition = "transform 0.25s cubic-bezier(0.32, 0.72, 0, 1)";
//       if (dy > 120) {
//         sheetEl.style.transform = "translateY(100%)";
//         setTimeout(onClose, 220);
//       } else {
//         sheetEl.style.transform = "translateY(0)";
//       }
//     };

//     const onTouchStart = (e: TouchEvent) => handleStart(e.touches[0].clientY);
//     const onTouchMove = (e: TouchEvent) => handleMove(e.touches[0].clientY);
//     const onTouchEnd = () => handleEnd();

//     const onMouseDown = (e: MouseEvent) => {
//       handleStart(e.clientY);
//       const onMouseMove = (ev: MouseEvent) => handleMove(ev.clientY);
//       const onMouseUp = () => {
//         handleEnd();
//         window.removeEventListener("mousemove", onMouseMove);
//         window.removeEventListener("mouseup", onMouseUp);
//       };
//       window.addEventListener("mousemove", onMouseMove);
//       window.addEventListener("mouseup", onMouseUp);
//     };

//     el.addEventListener("touchstart", onTouchStart, { passive: true });
//     el.addEventListener("touchmove", onTouchMove, { passive: true });
//     el.addEventListener("touchend", onTouchEnd);
//     el.addEventListener("mousedown", onMouseDown);

//     return () => {
//       el.removeEventListener("touchstart", onTouchStart);
//       el.removeEventListener("touchmove", onTouchMove);
//       el.removeEventListener("touchend", onTouchEnd);
//       el.removeEventListener("mousedown", onMouseDown);
//     };
//   }, [onClose]);

//   return (
//     <div
//       ref={handleRef}
//       className="flex justify-center items-center pt-3 pb-2 cursor-grab active:cursor-grabbing touch-none select-none sm:hidden"
//       aria-label="Drag to close"
//     >
//       <div className="w-12 h-1.5 rounded-full bg-muted-foreground/30 hover:bg-muted-foreground/50 transition-colors" />
//     </div>
//   );
// };

// export interface FamilyVerificationModalProps {
//   family: Family | null;
//   open: boolean;
//   onOpenChange: (open: boolean) => void;
//   onSuccess?: (updatedFamily?: Family) => void;
// }

// export const CLASSIFICATION_OPTIONS = [
//   {
//     id: "orphan",
//     titleKey: "dashboard.classifications.orphan",
//     defaultTitle: "Orphan Family",
//     subtitleKey: "dashboard.classifications.orphanDesc",
//     defaultSubtitle: "Families with orphaned children requiring aid",
//     icon: Baby,
//     color: "text-blue-500",
//     bg: "bg-blue-500/10 border-blue-500/20",
//   },
//   {
//     id: "disabled_disease",
//     titleKey: "dashboard.classifications.disabled_disease",
//     defaultTitle: "Disabled / Illness",
//     subtitleKey: "dashboard.classifications.disabledDiseaseDesc",
//     defaultSubtitle: "Family head or member living with chronic illness or disability",
//     icon: Heart,
//     color: "text-pink-500",
//     bg: "bg-pink-500/10 border-pink-500/20",
//   },
//   {
//     id: "old_age",
//     titleKey: "dashboard.classifications.old_age",
//     defaultTitle: "Elderly Head",
//     subtitleKey: "dashboard.classifications.oldAgeDesc",
//     defaultSubtitle: "Senior citizen household without primary earner",
//     icon: Accessibility,
//     color: "text-purple-500",
//     bg: "bg-purple-500/10 border-purple-500/20",
//   },
//   {
//     id: "single_mother",
//     titleKey: "dashboard.classifications.single_mother",
//     defaultTitle: "Single Mother",
//     subtitleKey: "dashboard.classifications.singleMotherDesc",
//     defaultSubtitle: "Single mother leading household needing support",
//     icon: Home,
//     color: "text-amber-500",
//     bg: "bg-amber-500/10 border-amber-500/20",
//   },
// ] as const;

// export const FamilyVerificationModal: React.FC<FamilyVerificationModalProps> = ({
//   family,
//   open,
//   onOpenChange,
//   onSuccess,
// }) => {
//   const { t } = useTranslation();
//   const { toast } = useToast();
//   const queryClient = useQueryClient();
//   const navigate = useNavigate();

//   const [selectedClassification, setSelectedClassification] = useState<string[]>([]);
//   const [classificationMemberIds, setClassificationMemberIds] = useState<Record<string, string[]>>({});
//   const [isSubmitting, setIsSubmitting] = useState(false);

//   // Sync state whenever dialog opens with a new or updated family
//   useEffect(() => {
//     if (!family || !open) return;

//     // Existing family-level classifications
//     const existing = Array.isArray(family.familyClassification)
//       ? family.familyClassification.filter(Boolean)
//       : [];

//     // Existing member-level assignments
//     const memberClassMap: Record<string, string[]> = {};
//     const memberClassesSet = new Set<string>();

//     (family.members || []).forEach((m: any, idx: number) => {
//       const cls = m.memberClassification;
//       const mId = m._id || m.id || m.fullName || `__idx_${idx}`;
//       if (cls) {
//         memberClassesSet.add(cls);
//         if (!memberClassMap[cls]) memberClassMap[cls] = [];
//         memberClassMap[cls].push(mId);
//       }
//     });

//     // Merge both sources so user sees complete picture
//     const combined = Array.from(new Set([...existing, ...Array.from(memberClassesSet)]));
//     setSelectedClassification(combined);
//     setClassificationMemberIds(memberClassMap);
//   }, [family, open]);

//   if (!family) return null;

//   const isIncomplete = isFamilyIncomplete(family);
//   const isAlreadyVerified = family.registrationStatus === "verified";
//   const familyMembers = family.members || [];

//   const handleToggleCategory = (id: string) => {
//     if (selectedClassification.includes(id)) {
//       setSelectedClassification((prev) => prev.filter((v) => v !== id));
//       setClassificationMemberIds((prev) => {
//         const { [id]: _, ...rest } = prev;
//         return rest;
//       });
//     } else {
//       setSelectedClassification((prev) => [...prev, id]);
//     }
//   };

//   const handleToggleMember = (categoryId: string, memberId: string, checked: boolean) => {
//     setClassificationMemberIds((prev) => {
//       const current = prev[categoryId] || [];
//       return {
//         ...prev,
//         [categoryId]: checked
//           ? [...current, memberId]
//           : current.filter((m) => m !== memberId),
//       };
//     });
//   };

//   const handleConfirm = async () => {
//     if (!family) return;
//     if (isIncomplete) {
//       toast({
//         title: "Family is incomplete",
//         description: "Cannot verify a family without a family head. Please edit the family to add a head first.",
//         variant: "destructive",
//       });
//       return;
//     }
//     setIsSubmitting(true);

//     try {
//       // Map members to their chosen classifications
//       const memberClassMap: Record<string, string> = {};
//       Object.entries(classificationMemberIds).forEach(([cls, ids]) => {
//         ids.forEach((id) => {
//           memberClassMap[id] = cls;
//         });
//       });

//       const membersPayload = familyMembers.map((m: any, idx: number) => {
//         const memberId = m._id || m.id || m.fullName || `__idx_${idx}`;
//         return {
//           fullName: m.fullName,
//           gender: m.gender || undefined,
//           ageGroup: m.ageGroup,
//           beneficiaryType: m.beneficiaryType || (m.ageGroup === "adult" ? "adult" : "child"),
//           photoUrl: m.photoUrl || undefined,
//           isOrphan: m.isOrphan || false,
//           orphanType: m.orphanType || "none",
//           memberClassification: memberClassMap[memberId] !== undefined ? memberClassMap[memberId] : null,
//         };
//       });

//       const res = await familyApi.update(family._id, {
//         isVerified: true,
//         registrationStatus: "verified",
//         familyClassification: selectedClassification.length > 0 ? selectedClassification : [],
//         members: membersPayload,
//       });

//       toast({
//         title: t("common.success") || "Verified",
//         description: isAlreadyVerified
//           ? "Family classification updated successfully."
//           : "Family verified and classifications saved.",
//       });

//       queryClient.invalidateQueries({ queryKey: ["families"] });
//       queryClient.invalidateQueries({ queryKey: ["dashboard"] });
//       queryClient.invalidateQueries({ queryKey: ["dashboard", "overview"] });

//       onOpenChange(false);
//       if (onSuccess) onSuccess(res?.data);
//     } catch (error: any) {
//       toast({
//         title: t("common.error") || "Error",
//         description: error?.response?.data?.message || "Could not update family verification",
//         variant: "destructive",
//       });
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   return (
//     <AlertDialog open={open} onOpenChange={onOpenChange}>
//       <AlertDialogContent
//         className={cn(
//           "border border-primary/20 bg-card/95 shadow-2xl backdrop-blur-2xl overflow-hidden flex flex-col",
//           // Mobile: bottom-anchored, full-height sheet
//           "left-0 right-0 top-auto bottom-0 max-w-none w-full translate-x-0 translate-y-0",
//           "h-[92svh] rounded-t-3xl rounded-b-none p-0 gap-0",
//           // sm+: Centered dialog
//           "sm:left-[50%] sm:top-[50%] sm:bottom-auto sm:h-[86svh] sm:max-h-[720px] sm:w-full sm:max-w-xl",
//           "sm:translate-x-[-50%] sm:translate-y-[-50%] sm:rounded-3xl sm:p-6 sm:gap-3"
//         )}
//       >
//         <SheetHandle onClose={() => onOpenChange(false)} />

//         <AlertDialogHeader className="shrink-0 space-y-2 text-left px-5 pt-3 pb-3 sm:p-0 border-b border-border/40 sm:border-b-0">
//           <div className="flex items-center gap-3">
//             <div className="w-10 h-10 shrink-0 rounded-2xl bg-success/10 border border-success/20 flex items-center justify-center text-success shadow-inner">
//               <ShieldCheck className="w-5 h-5" />
//             </div>
//             <div className="min-w-0">
//               <AlertDialogTitle className="text-lg sm:text-xl font-bold tracking-tight">
//                 {isAlreadyVerified
//                   ? "Edit Family Classification"
//                   : "Verify Family Profile"}
//               </AlertDialogTitle>
//               <p className="text-xs text-muted-foreground">
//                 <span className="font-semibold text-foreground">{family.familyName}</span>{" "}
//                 ({family.familyCode}) &middot; {familyMembers.length} registered members
//               </p>
//             </div>
//           </div>
//           <AlertDialogDescription className="text-xs text-muted-foreground pt-1">
//             Select social aid classification categories and assign individual family members:
//           </AlertDialogDescription>
//         </AlertDialogHeader>

//         {isIncomplete && (
//           <div className="shrink-0 mx-4 mt-2 sm:mx-0 p-3 rounded-2xl border border-destructive/30 bg-destructive/10 flex items-center justify-between gap-3 text-destructive text-xs">
//             <div className="flex items-center gap-2">
//               <AlertCircle className="w-4 h-4 shrink-0" />
//               <span>
//                 <strong>Incomplete Family:</strong> No family head is recorded. A family head must be assigned before verification can proceed.
//               </span>
//             </div>
//             <Button
//               type="button"
//               size="sm"
//               variant="outline"
//               onClick={() => {
//                 onOpenChange(false);
//                 navigate(`/dashboard/families/${family._id}/edit`);
//               }}
//               className="h-7 px-2.5 text-xs rounded-lg border-destructive/40 text-destructive hover:bg-destructive/15 shrink-0"
//             >
//               <Edit className="w-3 h-3 mr-1" />
//               Edit Family
//             </Button>
//           </div>
//         )}

//         {/* Scrollable list of categories and member checklists */}
//         <div
//           className="flex-1 min-h-0 space-y-3 overflow-y-auto overscroll-contain px-4 py-3 sm:px-1"
//           data-lenis-prevent
//         >
//           {CLASSIFICATION_OPTIONS.map(({ id, titleKey, defaultTitle, subtitleKey, defaultSubtitle, icon: Icon, color, bg }) => {
//             const isSelected = selectedClassification.includes(id);
//             const assignedCount = classificationMemberIds[id]?.length || 0;
//             const title = t(titleKey) || defaultTitle;
//             const subtitle = t(subtitleKey) || defaultSubtitle;

//             return (
//               <div
//                 key={id}
//                 className={cn(
//                   "rounded-2xl border transition-all duration-200 overflow-hidden",
//                   isSelected
//                     ? "border-primary/40 bg-card shadow-sm ring-1 ring-primary/20"
//                     : "border-border/40 bg-muted/20 hover:border-border hover:bg-muted/30"
//                 )}
//               >
//                 <button
//                   type="button"
//                   aria-pressed={isSelected}
//                   onClick={() => handleToggleCategory(id)}
//                   className="flex min-h-[56px] w-full items-start gap-3 p-3.5 text-left transition-colors select-none active:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
//                 >
//                   <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 shadow-sm", bg)}>
//                     <Icon className={cn("w-4 h-4", color)} />
//                   </div>

//                   <div className="flex-1 min-w-0 pr-2">
//                     <div className="flex items-center gap-2">
//                       <h4 className="text-sm font-semibold text-foreground">{title}</h4>
//                       {isSelected && assignedCount > 0 && (
//                         <Badge
//                           variant="secondary"
//                           className="text-[10px] font-mono font-medium px-1.5 py-0 bg-primary/10 text-primary border-primary/20"
//                         >
//                           {assignedCount} mem
//                         </Badge>
//                       )}
//                     </div>
//                     <p className="text-xs text-muted-foreground mt-0.5 leading-snug">{subtitle}</p>
//                   </div>

//                   <div
//                     className={cn(
//                       "w-5 h-5 rounded-full flex items-center justify-center transition-all shrink-0 mt-0.5",
//                       isSelected
//                         ? "bg-primary text-primary-foreground scale-100 shadow-sm"
//                         : "border border-border/60 opacity-40 scale-90"
//                     )}
//                   >
//                     {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
//                   </div>
//                 </button>

//                 {isSelected && (
//                   <div className="px-4 pb-3.5 pt-2 space-y-2 border-t border-border/30 bg-muted/10 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-top-1 duration-200">
//                     <p className="text-xs font-semibold text-muted-foreground">
//                       {id === "orphan"
//                         ? "Select orphaned member(s):"
//                         : "Assign family member(s) to this category:"}
//                     </p>

//                     {familyMembers.length === 0 ? (
//                       <p className="text-xs text-muted-foreground italic">
//                         No members registered in this family profile.
//                       </p>
//                     ) : (
//                       (() => {
//                         const eligible = familyMembers.filter(
//                           (m: any) =>
//                             (id !== "orphan" || m.ageGroup === "child" || m.ageGroup === "teen" || m.isOrphan) &&
//                             (id !== "single_mother" || m.ageGroup === "adult") &&
//                             (id !== "old_age" || m.ageGroup === "adult")
//                         );

//                         const alreadyAssignedIds = new Set(
//                           Object.entries(classificationMemberIds)
//                             .filter(([cls]) => cls !== id)
//                             .flatMap(([, ids]) => ids)
//                         );

//                         const filtered = eligible.filter((m: any) => {
//                           const mId = m._id || m.id || m.fullName || `__idx_${familyMembers.indexOf(m)}`;
//                           return !alreadyAssignedIds.has(mId);
//                         });

//                         if (filtered.length === 0) {
//                           return (
//                             <p className="text-xs text-muted-foreground italic">
//                               No eligible or unassigned members available for this category.
//                             </p>
//                           );
//                         }

//                         return (
//                           <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
//                             {filtered.map((member: any) => {
//                               const memberId =
//                                 member._id || member.id || member.fullName || `__idx_${familyMembers.indexOf(member)}`;
//                               const isChecked =
//                                 classificationMemberIds[id]?.includes(memberId) || false;

//                               return (
//                                 <label
//                                   key={memberId}
//                                   className={cn(
//                                     "flex min-h-[48px] cursor-pointer items-center gap-2.5 rounded-xl border p-2 text-xs transition-all sm:min-h-0",
//                                     isChecked
//                                       ? "bg-primary/10 border-primary/30 text-foreground font-medium"
//                                       : "bg-card border-border/40 text-muted-foreground hover:bg-muted/40 hover:text-foreground active:bg-muted/60"
//                                   )}
//                                 >
//                                   <Checkbox
//                                     checked={isChecked}
//                                     onCheckedChange={(checked) =>
//                                       handleToggleMember(id, memberId, Boolean(checked))
//                                     }
//                                     className="h-5 w-5 shrink-0 border-muted-foreground/40 data-[state=checked]:bg-primary sm:h-4 sm:w-4"
//                                   />
//                                   <span className="truncate flex-1">{member.fullName}</span>
//                                   {member.ageGroup && (
//                                     <span className="text-[10px] font-mono text-muted-foreground/70 uppercase">
//                                       ({member.ageGroup})
//                                     </span>
//                                   )}
//                                 </label>
//                               );
//                             })}
//                           </div>
//                         );
//                       })()
//                     )}
//                   </div>
//                 )}
//               </div>
//             );
//           })}
//         </div>

//         {/* Sticky footer */}
//         <AlertDialogFooter className="shrink-0 gap-2 border-t border-border/40 bg-card/95 p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] backdrop-blur-xl sm:gap-0 sm:bg-transparent sm:p-0 sm:pt-3 sm:pb-0 sm:backdrop-blur-none">
//           <AlertDialogCancel
//             disabled={isSubmitting}
//             onClick={() => onOpenChange(false)}
//             className="mt-0 h-12 flex-1 rounded-xl border-border/50 text-sm font-semibold sm:h-9 sm:flex-none sm:text-xs sm:font-medium"
//           >
//             {t("common.cancel") || "Cancel"}
//           </AlertDialogCancel>
//           <AlertDialogAction
//             disabled={isSubmitting || isIncomplete}
//             onClick={(e) => {
//               e.preventDefault();
//               handleConfirm();
//             }}
//             className={cn(
//               "h-12 flex-[1.4] rounded-xl text-sm font-semibold sm:h-9 sm:flex-none sm:px-5 sm:text-xs sm:font-medium transition-all",
//               isIncomplete
//                 ? "bg-muted text-muted-foreground cursor-not-allowed border border-border/50"
//                 : "bg-primary text-primary-foreground hover:opacity-90 active:opacity-80"
//             )}
//           >
//             {isSubmitting ? (
//               <Loader2 className="w-4 h-4 animate-spin mr-1.5" />
//             ) : isIncomplete ? (
//               <AlertCircle className="w-4 h-4 mr-1.5 text-destructive" />
//             ) : null}
//             {isIncomplete
//               ? "Cannot Verify (Missing Head)"
//               : isAlreadyVerified
//               ? "Save Classification"
//               : selectedClassification.length > 0
//               ? "Confirm & Verify"
//               : "Verify Family"}
//           </AlertDialogAction>
//         </AlertDialogFooter>
//       </AlertDialogContent>
//     </AlertDialog>
//   );
// };

// export default FamilyVerificationModal;

/* ══════════════════════════════════════════════════════════════════════════
   FamilyVerificationModal1
   Verify a family, or edit its aid classification.

   Mobile  (<640px)  Bottom sheet. Drag the handle or header to dismiss
                     (velocity-aware). Actions sit in a thumb-reach dock.
   Desktop (≥640px)  Floating right drawer. Actions pinned under the header.

   Same props as FamilyVerificationModal, so swapping is a one-line import.
   Needs `@radix-ui/react-dialog` (already a dependency of shadcn's dialog).
   ══════════════════════════════════════════════════════════════════════════ */
// import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import { useTranslation } from "react-i18next";
// import { useQueryClient } from "@tanstack/react-query";
// import * as DialogPrimitive from "@radix-ui/react-dialog";
// import {
//   Accessibility,
//   AlertCircle,
//   Baby,
//   Check,
//   ClipboardList,
//   Heart,
//   History,
//   Home,
//   Loader2,
//   Tags,
//   User,
//   X,
//   type LucideIcon,
// } from "lucide-react";
// import type { Family } from "@/types/api";
// import { familyApi } from "@/services/api.service";
// import { useToast } from "@/hooks/use-toast";
// import { cn } from "@/lib/utils";
// import { isFamilyIncomplete } from "@/utils/familyStatus";

// export interface FamilyVerificationModalProps {
//   family: Family | null;
//   open: boolean;
//   onOpenChange: (open: boolean) => void;
//   onSuccess?: (updatedFamily?: Family) => void;
// }

// export const SheetHandle = ({ onClose }: { onClose?: () => void }) => {
//   const handleRef = useRef<HTMLDivElement>(null);

//   useEffect(() => {
//     const el = handleRef.current;
//     if (!el || !onClose) return;

//     let startY = 0;
//     let currentY = 0;
//     let dragging = false;
//     let sheetEl: HTMLElement | null = null;
//     let closeTimer: number | undefined;
//     let resetTimer: number | undefined;

//     const findSheetEl = () =>
//       (el.closest("[role='dialog'], [role='alertdialog'], [class*='SheetContent']") as HTMLElement) ||
//       el.parentElement;

//     const handleStart = (clientY: number) => {
//       window.clearTimeout(closeTimer);
//       window.clearTimeout(resetTimer);
//       startY = clientY;
//       currentY = clientY;
//       dragging = true;
//       sheetEl = findSheetEl();
//       if (sheetEl) sheetEl.style.transition = "none";
//     };

//     const handleMove = (clientY: number) => {
//       if (!dragging || !sheetEl) return;
//       currentY = clientY;
//       const dy = Math.max(0, currentY - startY);
//       sheetEl.style.transform = `translate3d(0, ${dy}px, 0)`;
//     };

//     const handleEnd = () => {
//       if (!dragging || !sheetEl) return;
//       dragging = false;
//       const target = sheetEl;
//       const dy = Math.max(0, currentY - startY);
//       const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
//       if (reducedMotion) {
//         if (dy > 120) {
//           onClose();
//         } else {
//           target.style.transform = "";
//           target.style.transition = "";
//         }
//         return;
//       }

//       target.style.transition = "transform 220ms cubic-bezier(0.32, 0.72, 0, 1)";
//       if (dy > 120) {
//         target.style.transform = "translate3d(0, 100%, 0)";
//         closeTimer = window.setTimeout(onClose, 200);
//       } else {
//         target.style.transform = "translate3d(0, 0, 0)";
//         resetTimer = window.setTimeout(() => {
//           target.style.transform = "";
//           target.style.transition = "";
//         }, 230);
//       }
//     };

//     const onTouchStart = (e: TouchEvent) => handleStart(e.touches[0].clientY);
//     const onTouchMove = (e: TouchEvent) => handleMove(e.touches[0].clientY);
//     const onTouchEnd = () => handleEnd();

//     let onMouseMove: ((ev: MouseEvent) => void) | null = null;
//     let onMouseUp: (() => void) | null = null;

//     const onMouseDown = (e: MouseEvent) => {
//       handleStart(e.clientY);
//       onMouseMove = (ev: MouseEvent) => handleMove(ev.clientY);
//       onMouseUp = () => {
//         handleEnd();
//         if (onMouseMove) window.removeEventListener("mousemove", onMouseMove);
//         if (onMouseUp) window.removeEventListener("mouseup", onMouseUp);
//         onMouseMove = null;
//         onMouseUp = null;
//       };
//       window.addEventListener("mousemove", onMouseMove);
//       window.addEventListener("mouseup", onMouseUp);
//     };

//     el.addEventListener("touchstart", onTouchStart, { passive: true });
//     el.addEventListener("touchmove", onTouchMove, { passive: true });
//     el.addEventListener("touchend", onTouchEnd);
//     el.addEventListener("touchcancel", onTouchEnd);
//     el.addEventListener("mousedown", onMouseDown);

//     return () => {
//       window.clearTimeout(closeTimer);
//       window.clearTimeout(resetTimer);
//       if (onMouseMove) window.removeEventListener("mousemove", onMouseMove);
//       if (onMouseUp) window.removeEventListener("mouseup", onMouseUp);
//       el.removeEventListener("touchstart", onTouchStart);
//       el.removeEventListener("touchmove", onTouchMove);
//       el.removeEventListener("touchend", onTouchEnd);
//       el.removeEventListener("touchcancel", onTouchEnd);
//       el.removeEventListener("mousedown", onMouseDown);
//     };
//   }, [onClose]);

//   return (
//     <div
//       ref={handleRef}
//       className="flex justify-center items-center pt-3 pb-2 cursor-grab active:cursor-grabbing touch-none select-none sm:hidden"
//       aria-label="Drag to close"
//     >
//       <div className="w-12 h-1.5 rounded-full bg-muted-foreground/30 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-muted-foreground/50 transition-colors duration-150" />
//     </div>
//   );
// };

// export const CLASSIFICATION_OPTIONS = [
//   {
//     id: "orphan",
//     titleKey: "dashboard.classifications.orphan",
//     defaultTitle: "Orphan Family",
//     subtitleKey: "dashboard.classifications.orphanDesc",
//     defaultSubtitle: "Families with orphaned children requiring aid",
//     icon: Baby,
//     color: "text-blue-500",
//     bg: "bg-blue-500/10 border-blue-500/20",
//   },
//   {
//     id: "disabled_disease",
//     titleKey: "dashboard.classifications.disabled_disease",
//     defaultTitle: "Disabled / Illness",
//     subtitleKey: "dashboard.classifications.disabledDiseaseDesc",
//     defaultSubtitle: "Family head or member living with chronic illness or disability",
//     icon: Heart,
//     color: "text-pink-500",
//     bg: "bg-pink-500/10 border-pink-500/20",
//   },
//   {
//     id: "old_age",
//     titleKey: "dashboard.classifications.old_age",
//     defaultTitle: "Elderly Head",
//     subtitleKey: "dashboard.classifications.oldAgeDesc",
//     defaultSubtitle: "Senior citizen household without primary earner",
//     icon: Accessibility,
//     color: "text-purple-500",
//     bg: "bg-purple-500/10 border-purple-500/20",
//   },
//   {
//     id: "single_mother",
//     titleKey: "dashboard.classifications.single_mother",
//     defaultTitle: "Single Mother",
//     subtitleKey: "dashboard.classifications.singleMotherDesc",
//     defaultSubtitle: "Single mother leading household needing support",
//     icon: Home,
//     color: "text-amber-500",
//     bg: "bg-amber-500/10 border-amber-500/20",
//   },
// ] as const;

// /* ─── Types & helpers ──────────────────────────────────────────────────── */

// type MemberLike = Record<string, any>;
// interface MemberEntry {
//   member: MemberLike;
//   key: string;
// }
// interface Snapshot {
//   selected: string[];
//   assignments: Record<string, string[]>;
// }
// type ChangeTone = "verify" | "add" | "update" | "remove";
// interface Change {
//   id: string;
//   tone: ChangeTone;
//   title: string;
//   detail?: string;
// }

// const EASE_OUT = "cubic-bezier(0.23, 1, 0.32, 1)";
// const EASE_DRAWER = "cubic-bezier(0.32, 0.72, 0, 1)";
// const HEAD_WARNING_ID = "fv-head-warning";

// const STATUS_CFG: Record<string, { label: string; dot: string }> = {
//   verified: { label: "Verified", dot: "bg-emerald-500" },
//   pending: { label: "Pending review", dot: "bg-amber-500" },
//   incomplete: { label: "Incomplete", dot: "bg-destructive" },
// };

// const URGENCY_CFG: Record<string, { label: string; dot: string }> = {
//   critical: { label: "Critical", dot: "bg-rose-500" },
//   high: { label: "High", dot: "bg-orange-500" },
//   medium: { label: "Medium", dot: "bg-amber-500" },
//   low: { label: "Low", dot: "bg-emerald-500" },
// };

// const TONE_DOT: Record<ChangeTone, string> = {
//   verify: "bg-primary",
//   add: "bg-emerald-500",
//   update: "bg-amber-500",
//   remove: "bg-destructive",
// };

// // Same id strategy the payload has always used, so assignments stay compatible.
// const memberKey = (m: MemberLike, idx: number): string =>
//   m?._id || m?.id || m?.fullName || `__idx_${idx}`;

// const isEligible = (categoryId: string, m: MemberLike): boolean => {
//   if (categoryId === "orphan") return m.ageGroup === "child" || m.ageGroup === "teen" || !!m.isOrphan;
//   if (categoryId === "single_mother" || categoryId === "old_age") return m.ageGroup === "adult";
//   return true;
// };

// const sameSet = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x));

// const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// const formatDate = (value?: string | null) => {
//   if (!value) return null;
//   const d = new Date(value);
//   return Number.isNaN(d.getTime())
//     ? null
//     : d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
// };

// const buildSnapshot = (family: Family | null): Snapshot => {
//   if (!family) return { selected: [], assignments: {} };
//   const existing = Array.isArray(family.familyClassification)
//     ? (family.familyClassification as string[]).filter(Boolean)
//     : [];
//   const assignments: Record<string, string[]> = {};
//   const fromMembers = new Set<string>();
//   ((family.members || []) as MemberLike[]).forEach((m, idx) => {
//     const cls = m.memberClassification;
//     if (!cls) return;
//     fromMembers.add(cls);
//     if (!assignments[cls]) assignments[cls] = [];
//     assignments[cls].push(memberKey(m, idx));
//   });
//   // Merge both sources so the person sees the complete picture
//   return { selected: Array.from(new Set([...existing, ...fromMembers])), assignments };
// };

// const getHeadName = (family: Family, entries: MemberEntry[]): string | null => {
//   const raw = (family as any).familyHead;
//   if (typeof raw === "string" && raw.trim()) return raw.trim();
//   if (raw && typeof raw === "object" && typeof raw.fullName === "string") return raw.fullName;
//   const flagged = entries.find(({ member }) => member.isFamilyHead || member.isHead);
//   return flagged ? (flagged.member.fullName as string) : null;
// };

// /* ─── Motion ───────────────────────────────────────────────────────────────
//    All durations/curves live here so the whole component moves as one.
//    • Keyframes (not transitions) for open/close: Radix waits for them before unmounting.
//    • Sheet keyframes leave out the resting value on purpose: the exit starts from
//      wherever the drag left the sheet, so a flick-to-dismiss never jumps back first.
//    • Exit is faster than enter. Reduced motion keeps fades, drops movement. */
// const FV_CSS = `
// .fv-panel,.fv-overlay{--fv-ease-out:cubic-bezier(.23,1,.32,1);--fv-ease-drawer:cubic-bezier(.32,.72,0,1)}

// .fv-overlay[data-state=open]{animation:fv-fade-in 200ms var(--fv-ease-out)}
// .fv-overlay[data-state=closed]{animation:fv-fade-out 160ms var(--fv-ease-out) forwards}

// .fv-panel[data-state=open]{animation:fv-sheet-in 320ms var(--fv-ease-drawer)}
// .fv-panel[data-state=closed]{animation:fv-sheet-out 220ms var(--fv-ease-out) forwards}
// @media (min-width:640px){
//   .fv-panel[data-state=open]{animation:fv-drawer-in 280ms var(--fv-ease-drawer)}
//   .fv-panel[data-state=closed]{animation:fv-drawer-out 180ms var(--fv-ease-out) forwards}
// }

// @keyframes fv-fade-in{from{opacity:0}}
// @keyframes fv-fade-out{to{opacity:0}}
// @keyframes fv-sheet-in{from{transform:translate3d(0,100%,0)}}
// @keyframes fv-sheet-out{to{transform:translate3d(0,100%,0)}}
// @keyframes fv-drawer-in{from{opacity:0;transform:translate3d(28px,0,0)}}
// @keyframes fv-drawer-out{to{opacity:0;transform:translate3d(20px,0,0)}}
// @keyframes fv-rise{from{opacity:0;transform:translate3d(0,4px,0)}}

// .fv-press,.fv-press-row{-webkit-tap-highlight-color:transparent;touch-action:manipulation}
// .fv-press{transition:transform 140ms var(--fv-ease-out),background-color 160ms ease,border-color 160ms ease,color 160ms ease,opacity 160ms ease}
// .fv-press:active:not(:disabled){transform:scale(.97)}
// .fv-press-row{transition:transform 140ms var(--fv-ease-out),background-color 160ms ease,border-color 160ms ease}
// .fv-press-row:active:not(:disabled){transform:scale(.99)}

// .fv-collapse{display:grid;grid-template-rows:0fr;opacity:0;visibility:hidden;transition:grid-template-rows 220ms var(--fv-ease-out),opacity 140ms ease,visibility 0s linear 220ms}
// .fv-collapse[data-open=true]{grid-template-rows:1fr;opacity:1;visibility:visible;transition:grid-template-rows 260ms var(--fv-ease-out),opacity 200ms ease 40ms,visibility 0s}
// .fv-collapse>div{min-height:0;overflow:hidden}

// .fv-rise{animation:fv-rise 200ms var(--fv-ease-out) both}

// @media (prefers-reduced-motion:reduce){
//   .fv-overlay[data-state=open],.fv-panel[data-state=open]{animation:fv-fade-in 140ms linear}
//   .fv-overlay[data-state=closed],.fv-panel[data-state=closed]{animation:fv-fade-out 120ms linear forwards}
//   .fv-collapse,.fv-collapse[data-open=true]{transition:opacity 120ms linear}
//   .fv-press:active:not(:disabled),.fv-press-row:active:not(:disabled){transform:none}
//   .fv-rise{animation:fv-fade-in 120ms linear both}
// }
// `;

// /* ─── Small presentational pieces ──────────────────────────────────────── */

// const SectionHeading = ({
//   icon: Icon,
//   children,
//   aside,
// }: {
//   icon: LucideIcon;
//   children: React.ReactNode;
//   aside?: React.ReactNode;
// }) => (
//   <div className="mb-2 flex items-center justify-between gap-3">
//     <h3 className="flex items-center gap-2 text-[13px] font-medium text-foreground/90">
//       <Icon className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
//       {children}
//     </h3>
//     {aside ? <span className="text-xs tabular-nums text-muted-foreground">{aside}</span> : null}
//   </div>
// );

// const Dot = ({ className }: { className: string }) => (
//   <span aria-hidden="true" className={cn("h-1.5 w-1.5 shrink-0 rounded-full", className)} />
// );

// const SummaryRow = ({ label, children }: { label: string; children: React.ReactNode }) => (
//   <div className="flex min-h-[32px] items-center justify-between gap-4 text-[13px]">
//     <dt className="shrink-0 text-muted-foreground">{label}</dt>
//     <dd className="flex min-w-0 items-center justify-end gap-2 text-right font-medium text-foreground">
//       {children}
//     </dd>
//   </div>
// );

// const Tick = ({ on, round = false }: { on: boolean; round?: boolean }) => (
//   <span
//     aria-hidden="true"
//     className={cn(
//       "flex shrink-0 items-center justify-center border transition-[background-color,border-color] duration-150",
//       round ? "h-[22px] w-[22px] rounded-full" : "h-[18px] w-[18px] rounded-md",
//       on ? "border-primary bg-primary text-primary-foreground" : "border-border"
//     )}
//   >
//     <Check
//       className={cn(
//         "stroke-[3] transition-[opacity,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none",
//         round ? "h-3.5 w-3.5" : "h-3 w-3",
//         on ? "scale-100 opacity-100" : "scale-75 opacity-0"
//       )}
//     />
//   </span>
// );

// interface MemberOptionProps {
//   member: MemberLike;
//   checked: boolean;
//   lockedLabel?: string;
//   onToggle: () => void;
// }

// const MemberOption = ({ member, checked, lockedLabel, onToggle }: MemberOptionProps) => {
//   const locked = Boolean(lockedLabel);
//   const relation = member.relationshipToHead || member.ageGroup;
//   const age = member.age ? `${member.age} yrs` : null;
//   const meta = [relation ? cap(String(relation)) : null, age].filter(Boolean).join(", ");

//   return (
//     <button
//       type="button"
//       role="checkbox"
//       aria-checked={checked}
//       disabled={locked}
//       onClick={onToggle}
//       className={cn(
//         "fv-press-row flex min-h-[48px] w-full items-center gap-2.5 rounded-xl border px-2.5 py-2 text-left",
//         "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/70 disabled:cursor-not-allowed disabled:opacity-55",
//         checked
//           ? "border-primary/35 bg-primary/10"
//           : "border-border/50 bg-background/40 [@media(hover:hover)_and_(pointer:fine)]:hover:enabled:bg-muted/40"
//       )}
//     >
//       <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted/50">
//         {member.photoUrl ? (
//           <img
//             src={member.photoUrl}
//             alt=""
//             loading="lazy"
//             decoding="async"
//             className="h-full w-full object-cover"
//           />
//         ) : (
//           <User className="h-4 w-4 text-muted-foreground/70" aria-hidden="true" />
//         )}
//       </span>
//       <span className="min-w-0 flex-1">
//         <span className="block truncate text-[13px] font-medium text-foreground">{member.fullName}</span>
//         {(lockedLabel || meta) && (
//           <span className="block truncate text-[11px] text-muted-foreground">{lockedLabel || meta}</span>
//         )}
//       </span>
//       <Tick on={checked} />
//     </button>
//   );
// };

// interface ActionBarProps {
//   placement: "top" | "dock";
//   label: string;
//   busyLabel: string;
//   cancelLabel: string;
//   disabled: boolean;
//   submitting: boolean;
//   describedBy?: string;
//   onConfirm: () => void;
//   onCancel: () => void;
// }

// /* Rendered twice (header on desktop, dock on mobile); CSS hides the inactive one,
//    so it is never in the tab order or the accessibility tree. */
// const ActionBar = ({
//   placement,
//   label,
//   busyLabel,
//   cancelLabel,
//   disabled,
//   submitting,
//   describedBy,
//   onConfirm,
//   onCancel,
// }: ActionBarProps) => {
//   const focusRing =
//     "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card";

//   const primary = (
//     <button
//       type="button"
//       onClick={onConfirm}
//       disabled={disabled || submitting}
//       aria-busy={submitting}
//       aria-describedby={describedBy}
//       className={cn(
//         "fv-press inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground sm:h-10",
//         "shadow-[inset_0_1px_0_0_rgba(255,255,255,0.18)] disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground disabled:shadow-none",
//         "[@media(hover:hover)_and_(pointer:fine)]:hover:enabled:bg-primary/90",
//         focusRing,
//         placement === "dock" ? "flex-[1.4]" : "flex-1"
//       )}
//     >
//       {submitting ? (
//         <Loader2 className="h-4 w-4 animate-spin [animation-duration:700ms]" aria-hidden="true" />
//       ) : null}
//       {submitting ? busyLabel : label}
//     </button>
//   );

//   const cancel = (
//     <button
//       type="button"
//       onClick={onCancel}
//       disabled={submitting}
//       className={cn(
//         "fv-press inline-flex h-11 flex-1 items-center justify-center rounded-xl border border-border/60 px-4 text-sm font-medium text-muted-foreground sm:h-10",
//         "disabled:cursor-not-allowed disabled:opacity-50",
//         "[@media(hover:hover)_and_(pointer:fine)]:hover:enabled:bg-muted/40 [@media(hover:hover)_and_(pointer:fine)]:hover:enabled:text-foreground",
//         focusRing
//       )}
//     >
//       {cancelLabel}
//     </button>
//   );

//   return placement === "top" ? (
//     <div className="hidden gap-2 px-5 pb-4 sm:flex">
//       {primary}
//       {cancel}
//     </div>
//   ) : (
//     <div className="flex gap-2 border-t border-border/50 bg-card px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:hidden">
//       {cancel}
//       {primary}
//     </div>
//   );
// };

// /* ─── Component ────────────────────────────────────────────────────────── */

// export const FamilyVerificationModal1: React.FC<FamilyVerificationModalProps> = ({
//   family,
//   open,
//   onOpenChange,
//   onSuccess,
// }) => {
//   const { t } = useTranslation();
//   const { toast } = useToast();
//   const queryClient = useQueryClient();
//   const navigate = useNavigate();

//   const panelRef = useRef<HTMLDivElement>(null);
//   const overlayRef = useRef<HTMLDivElement>(null);
//   const scrollerRef = useRef<HTMLDivElement>(null);
//   const rowRefs = useRef<Record<string, HTMLDivElement | null>>({});
//   const revealTimer = useRef<number | undefined>(undefined);
//   const drag = useRef({ active: false, id: -1, startY: 0, startT: 0, dy: 0, h: 0 });

//   const [selected, setSelected] = useState<string[]>([]);
//   const [assignments, setAssignments] = useState<Record<string, string[]>>({});
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [scrolled, setScrolled] = useState(false);

//   const entries = useMemo<MemberEntry[]>(
//     () =>
//       ((family?.members ?? []) as MemberLike[]).map((member, index) => ({
//         member,
//         key: memberKey(member, index),
//       })),
//     [family?.members]
//   );

//   const keyToName = useMemo(() => {
//     const map: Record<string, string> = {};
//     entries.forEach(({ member, key }) => {
//       map[key] = member.fullName;
//     });
//     return map;
//   }, [entries]);

//   const baseline = useMemo(() => buildSnapshot(family), [family]);
//   const isAlreadyVerified = family?.registrationStatus === "verified";
//   const isIncomplete = family ? isFamilyIncomplete(family) : false;

//   // Seed when the dialog opens (or switches family) — before paint, so nothing flashes.
//   // Deliberately not keyed on the `family` object: a background refetch must not wipe choices.
//   useLayoutEffect(() => {
//     if (!open) return;
//     setSelected(baseline.selected);
//     setAssignments(baseline.assignments);
//     setScrolled(false);
//     setIsSubmitting(false);
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [open, family?._id]);

//   useEffect(() => () => window.clearTimeout(revealTimer.current), []);

//   // member key -> category that already holds them (a member has one classification)
//   const lockedBy = useMemo(() => {
//     const map: Record<string, string> = {};
//     Object.entries(assignments).forEach(([cls, ids]) => {
//       ids.forEach((id) => {
//         map[id] = cls;
//       });
//     });
//     return map;
//   }, [assignments]);

//   // What saving will do, derived from the baseline — also drives the dirty state.
//   const changes = useMemo<Change[]>(() => {
//     const list: Change[] = [];
//     if (!isAlreadyVerified) {
//       list.push({
//         id: "verify",
//         tone: "verify",
//         title: "Verify family",
//         detail: "Marks this registration as verified",
//       });
//     }
//     const names = (ids: string[]) =>
//       ids
//         .map((k) => keyToName[k])
//         .filter(Boolean)
//         .join(", ");

//     CLASSIFICATION_OPTIONS.forEach((opt) => {
//       const title = String(t(opt.titleKey, { defaultValue: opt.defaultTitle }));
//       const isOn = selected.includes(opt.id);
//       const wasOn = baseline.selected.includes(opt.id);
//       const nowIds = assignments[opt.id] ?? [];
//       const wasIds = baseline.assignments[opt.id] ?? [];

//       if (isOn && !wasOn) {
//         list.push({ id: opt.id, tone: "add", title: `Add ${title}`, detail: names(nowIds) || "No members assigned" });
//       } else if (!isOn && wasOn) {
//         const was = names(wasIds);
//         list.push({ id: opt.id, tone: "remove", title: `Remove ${title}`, detail: was ? `Unassigns ${was}` : undefined });
//       } else if (isOn && wasOn && !sameSet(nowIds, wasIds)) {
//         list.push({ id: opt.id, tone: "update", title: `Update ${title}`, detail: names(nowIds) || "No members assigned" });
//       }
//     });
//     return list;
//   }, [selected, assignments, baseline, keyToName, isAlreadyVerified, t]);

//   const isDirty = changes.some((c) => c.tone !== "verify");

//   if (!family) return null;

//   /* ── Derived (no hooks below this line) ─────────────────────────────── */

//   const canSubmit = !isIncomplete && !isSubmitting && (!isAlreadyVerified || isDirty);
//   const headName = getHeadName(family, entries);
//   const status = STATUS_CFG[String(family.registrationStatus)] ?? STATUS_CFG.pending;
//   const urgency = family.urgencyLevel
//     ? URGENCY_CFG[String(family.urgencyLevel)] ?? URGENCY_CFG.low
//     : null;
//   const registered = formatDate(family.createdAt);
//   const primaryLabel = isAlreadyVerified ? "Save classification" : "Verify family";
//   const busyLabel = isAlreadyVerified ? "Saving…" : "Verifying…";
//   const cancelLabel = String(t("common.cancel", { defaultValue: "Cancel" }));
//   const titleById: Record<string, string> = {};
//   CLASSIFICATION_OPTIONS.forEach((o) => {
//     titleById[o.id] = String(t(o.titleKey, { defaultValue: o.defaultTitle }));
//   });

//   /* ── Handlers ───────────────────────────────────────────────────────── */

//   const handleOpenChange = (next: boolean) => {
//     if (!next && isSubmitting) return; // never close mid-save
//     onOpenChange(next);
//   };

//   // "I heard that" — a small refusal when an outside tap would have thrown away choices
//   const nudge = () => {
//     const el = panelRef.current;
//     if (!el || typeof el.animate !== "function") return;
//     if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
//     el.animate(
//       [{ transform: "scale(1)" }, { transform: "scale(0.985)", offset: 0.4 }, { transform: "scale(1)" }],
//       { duration: 260, easing: EASE_OUT }
//     );
//   };

//   // After a category opens, scroll just enough to show its member list (never past the row's top)
//   const revealRow = (id: string) => {
//     window.clearTimeout(revealTimer.current);
//     revealTimer.current = window.setTimeout(() => {
//       const row = rowRefs.current[id];
//       const scroller = scrollerRef.current;
//       if (!row || !scroller) return;
//       const r = row.getBoundingClientRect();
//       const box = scroller.getBoundingClientRect();
//       const delta = Math.max(0, Math.min(r.bottom - box.bottom + 16, r.top - box.top - 8));
//       if (delta > 0) {
//         const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
//         scroller.scrollBy({ top: delta, behavior: reduce ? "auto" : "smooth" });
//       }
//     }, 240);
//   };

//   const toggleCategory = (id: string) => {
//     const isOn = selected.includes(id);
//     setSelected((prev) => (isOn ? prev.filter((v) => v !== id) : [...prev, id]));
//     if (isOn) {
//       setAssignments((prev) => {
//         const { [id]: _removed, ...rest } = prev;
//         return rest;
//       });
//     } else {
//       revealRow(id);
//     }
//   };

//   const toggleMember = (categoryId: string, key: string) => {
//     setAssignments((prev) => {
//       const current = prev[categoryId] ?? [];
//       return {
//         ...prev,
//         [categoryId]: current.includes(key) ? current.filter((k) => k !== key) : [...current, key],
//       };
//     });
//   };

//   const goAssignHead = () => {
//     onOpenChange(false);
//     navigate(`/dashboard/families/${family._id}/edit`);
//   };

//   const handleConfirm = async () => {
//     if (!canSubmit) return;
//     setIsSubmitting(true);
//     try {
//       const memberClassMap: Record<string, string> = {};
//       Object.entries(assignments).forEach(([cls, ids]) => {
//         ids.forEach((id) => {
//           memberClassMap[id] = cls;
//         });
//       });

//       const membersPayload = entries.map(({ member: m, key }) => ({
//         fullName: m.fullName,
//         gender: m.gender || undefined,
//         ageGroup: m.ageGroup,
//         beneficiaryType: m.beneficiaryType || (m.ageGroup === "adult" ? "adult" : "child"),
//         photoUrl: m.photoUrl || undefined,
//         isOrphan: m.isOrphan || false,
//         orphanType: m.orphanType || "none",
//         memberClassification: memberClassMap[key] !== undefined ? memberClassMap[key] : null,
//       }));

//       const res = await familyApi.update(family._id, {
//         isVerified: true,
//         registrationStatus: "verified",
//         familyClassification: selected,
//         members: membersPayload,
//       });

//       toast({
//         title: String(t("common.success", { defaultValue: "Success" })),
//         description: isAlreadyVerified ? "Classification saved." : "Family verified.",
//       });

//       queryClient.invalidateQueries({ queryKey: ["families"] });
//       queryClient.invalidateQueries({ queryKey: ["family", family._id] });
//       queryClient.invalidateQueries({ queryKey: ["dashboard"] });
//       queryClient.invalidateQueries({ queryKey: ["dashboard", "overview"] });

//       // Stay in the "saving" state while the panel animates out (it resets on the next open)
//       onOpenChange(false);
//       onSuccess?.(res?.data);
//     } catch (error: any) {
//       toast({
//         title: String(t("common.error", { defaultValue: "Error" })),
//         description: error?.response?.data?.message || "Could not update family verification",
//         variant: "destructive",
//       });
//       setIsSubmitting(false);
//     }
//   };

//   /* Drag to dismiss (mobile sheet). Transform is written straight to the node:
//      no state, no re-render, no inherited-variable recalculation per frame. */
//   const onDragStart = (e: React.PointerEvent<HTMLDivElement>) => {
//     const panel = panelRef.current;
//     if (!panel || drag.current.active) return; // ignore a second finger
//     if (e.pointerType === "mouse" && e.button !== 0) return;
//     if (!window.matchMedia("(max-width: 639px)").matches) return;
//     if ((e.target as HTMLElement).closest("button, a, [role='checkbox']")) return;
//     drag.current = {
//       active: true,
//       id: e.pointerId,
//       startY: e.clientY,
//       startT: performance.now(),
//       dy: 0,
//       h: panel.offsetHeight,
//     };
//     e.currentTarget.setPointerCapture(e.pointerId);
//     panel.style.transition = "none";
//   };

//   const onDragMove = (e: React.PointerEvent<HTMLDivElement>) => {
//     const d = drag.current;
//     const panel = panelRef.current;
//     if (!d.active || e.pointerId !== d.id || !panel) return;
//     d.dy = e.clientY - d.startY;
//     // Friction instead of a wall when pulling upwards
//     const y = d.dy >= 0 ? d.dy : -Math.sqrt(-d.dy) * 2;
//     panel.style.transform = `translate3d(0, ${y}px, 0)`;
//     if (overlayRef.current) {
//       overlayRef.current.style.opacity = String(Math.max(0.15, 1 - Math.max(0, d.dy) / d.h));
//     }
//   };

//   const settleDrag = (e: React.PointerEvent<HTMLDivElement>, allowClose: boolean) => {
//     const d = drag.current;
//     if (!d.active || e.pointerId !== d.id) return;
//     d.active = false;
//     const panel = panelRef.current;
//     const overlay = overlayRef.current;
//     if (!panel) return;

//     const velocity = d.dy / Math.max(1, performance.now() - d.startT); // px per ms
//     const shouldClose =
//       allowClose && !isSubmitting && (d.dy > d.h * 0.25 || (velocity > 0.4 && d.dy > 24));

//     if (shouldClose) {
//       onOpenChange(false); // exit keyframes continue from the current offset
//       return;
//     }
//     panel.style.transition = `transform 300ms ${EASE_DRAWER}`;
//     panel.style.transform = "";
//     if (overlay) {
//       overlay.style.transition = `opacity 300ms ${EASE_DRAWER}`;
//       overlay.style.opacity = "";
//     }
//     window.setTimeout(() => {
//       panel.style.transition = "";
//       if (overlay) overlay.style.transition = "";
//     }, 320);
//   };

//   /* ── Render ─────────────────────────────────────────────────────────── */

//   return (
//     <>
//       <style>{FV_CSS}</style>
//       <DialogPrimitive.Root open={open} onOpenChange={handleOpenChange}>
//         <DialogPrimitive.Portal>
//           <DialogPrimitive.Overlay
//             ref={overlayRef}
//             className="fv-overlay fixed inset-0 z-50 bg-black/55 backdrop-blur-[6px]"
//           />
//           <DialogPrimitive.Content
//             ref={panelRef}
//             data-lenis-prevent
//             onOpenAutoFocus={(event) => {
//               event.preventDefault();
//               panelRef.current?.focus({ preventScroll: true });
//             }}
//             onEscapeKeyDown={(event) => {
//               if (isSubmitting) event.preventDefault();
//             }}
//             onPointerDownOutside={(event) => {
//               if (isDirty || isSubmitting) {
//                 event.preventDefault();
//                 nudge();
//               }
//             }}
//             onKeyDown={(event) => {
//               if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
//                 event.preventDefault();
//                 void handleConfirm();
//               }
//             }}
//             className={cn(
//               "fv-panel fixed z-50 flex flex-col overflow-hidden bg-card text-card-foreground outline-none",
//               // Mobile: bottom sheet
//               "inset-x-0 bottom-0 h-[92svh] rounded-t-[28px] border border-b-0 border-border/60 shadow-[0_-24px_60px_-24px_rgba(0,0,0,0.6)]",
//               // sm+: floating drawer
//               "sm:inset-y-3 sm:left-auto sm:right-3 sm:h-auto sm:w-[440px] sm:max-w-[calc(100vw-1.5rem)] sm:rounded-[28px] sm:border-b sm:shadow-[0_32px_90px_-28px_rgba(0,0,0,0.75)]"
//             )}
//           >
//             {/* Warm light from the top-left + a catch-light on the top edge */}
//             <div
//               aria-hidden="true"
//               className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-56 bg-gradient-to-br from-primary/[0.14] via-primary/[0.04] to-transparent"
//             />
//             <div
//               aria-hidden="true"
//               className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-foreground/25 to-transparent"
//             />

//             {/* ── Header zone: identity + actions (the border appears once content scrolls) ── */}
//             <div
//               className={cn(
//                 "relative shrink-0 border-b transition-colors duration-200",
//                 scrolled ? "border-border/60" : "border-transparent"
//               )}
//             >
//               <div
//                 className="touch-none select-none sm:touch-auto"
//                 onPointerDown={onDragStart}
//                 onPointerMove={onDragMove}
//                 onPointerUp={(e) => settleDrag(e, true)}
//                 onPointerCancel={(e) => settleDrag(e, false)}
//               >
//                 <div aria-hidden="true" className="flex justify-center pb-1 pt-2.5 sm:hidden">
//                   <span className="h-1 w-10 rounded-full bg-foreground/20" />
//                 </div>

//                 <div className="flex items-center justify-between px-5 pt-1 sm:pt-5">
//                   <span className="font-mono text-xs text-muted-foreground">
//                     {family.familyCode || "Family"}
//                   </span>
//                   <DialogPrimitive.Close asChild>
//                     <button
//                       type="button"
//                       aria-label="Close"
//                       className="fv-press -mr-2 flex h-10 w-10 items-center justify-center rounded-full text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:h-8 sm:w-8 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-muted/50 [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground"
//                     >
//                       <X className="h-4 w-4" aria-hidden="true" />
//                     </button>
//                   </DialogPrimitive.Close>
//                 </div>

//                 <div className="px-5 pb-4 pt-1.5">
//                   <DialogPrimitive.Title className="line-clamp-2 break-words text-[22px] font-semibold leading-tight tracking-tight text-foreground sm:text-xl">
//                     <span className="sr-only">
//                       {isAlreadyVerified ? "Edit classification for " : "Verify "}
//                     </span>
//                     {family.familyName}
//                   </DialogPrimitive.Title>
//                   <DialogPrimitive.Description className="mt-1 text-[13px] leading-snug text-muted-foreground">
//                     {isAlreadyVerified
//                       ? "Update the aid categories this family receives and who each one covers."
//                       : "Confirm the details, then choose the aid categories that apply."}
//                   </DialogPrimitive.Description>
//                 </div>
//               </div>

//               <ActionBar
//                 placement="top"
//                 label={primaryLabel}
//                 busyLabel={busyLabel}
//                 cancelLabel={cancelLabel}
//                 disabled={!canSubmit}
//                 submitting={isSubmitting}
//                 describedBy={isIncomplete ? HEAD_WARNING_ID : undefined}
//                 onConfirm={handleConfirm}
//                 onCancel={() => handleOpenChange(false)}
//               />
//             </div>

//             {/* ── Scrolling body ── */}
//             <div
//               ref={scrollerRef}
//               data-lenis-prevent
//               onScroll={(e) => {
//                 const next = e.currentTarget.scrollTop > 2;
//                 setScrolled((prev) => (prev === next ? prev : next));
//               }}
//               className="min-h-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
//             >
//               {isIncomplete && (
//                 <div
//                   id={HEAD_WARNING_ID}
//                   className="mx-5 mt-4 flex items-start gap-3 rounded-2xl border border-destructive/30 bg-destructive/10 p-3.5"
//                 >
//                   <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" aria-hidden="true" />
//                   <div className="min-w-0 flex-1">
//                     <p className="text-[13px] font-medium text-foreground">Family head missing</p>
//                     <p className="mt-0.5 text-xs leading-snug text-muted-foreground">
//                       Assign a head before this family can be verified.
//                     </p>
//                   </div>
//                   <button
//                     type="button"
//                     onClick={goAssignHead}
//                     className="fv-press h-8 shrink-0 rounded-lg border border-destructive/40 px-3 text-xs font-medium text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [@media(hover:hover)_and_(pointer:fine)]:hover:bg-destructive/10"
//                   >
//                     Assign head
//                   </button>
//                 </div>
//               )}

//               {/* Summary */}
//               <section className="px-5 py-4">
//                 <SectionHeading icon={ClipboardList}>Summary</SectionHeading>
//                 <dl>
//                   <SummaryRow label="Status">
//                     <Dot className={status.dot} />
//                     {status.label}
//                   </SummaryRow>
//                   <SummaryRow label="Family head">
//                     {headName ? (
//                       <span className="truncate">{headName}</span>
//                     ) : (
//                       <span className="text-destructive">Not assigned</span>
//                     )}
//                   </SummaryRow>
//                   <SummaryRow label="Members">
//                     <span className="tabular-nums">{entries.length} registered</span>
//                   </SummaryRow>
//                   {urgency && (
//                     <SummaryRow label="Urgency">
//                       <Dot className={urgency.dot} />
//                       {urgency.label}
//                     </SummaryRow>
//                   )}
//                   {registered && <SummaryRow label="Registered">{registered}</SummaryRow>}
//                 </dl>
//               </section>

//               {/* Aid classification */}
//               <section className="border-t border-border/50 pt-4">
//                 <div className="px-5">
//                   <SectionHeading
//                     icon={Tags}
//                     aside={selected.length ? `${selected.length} selected` : "None selected"}
//                   >
//                     Aid classification
//                   </SectionHeading>
//                 </div>

//                 <div
//                   role="group"
//                   aria-label="Aid classification"
//                   className="divide-y divide-border/40 border-t border-border/40"
//                 >
//                   {CLASSIFICATION_OPTIONS.map((opt) => {
//                     const Icon = opt.icon;
//                     const isOn = selected.includes(opt.id);
//                     const assigned = assignments[opt.id]?.length ?? 0;
//                     const subtitle = String(t(opt.subtitleKey, { defaultValue: opt.defaultSubtitle }));
//                     const eligible = entries.filter(({ member }) => isEligible(opt.id, member));

//                     return (
//                       <div
//                         key={opt.id}
//                         ref={(el) => {
//                           rowRefs.current[opt.id] = el;
//                         }}
//                         className={cn("transition-colors duration-200", isOn && "bg-primary/[0.04]")}
//                       >
//                         <button
//                           type="button"
//                           role="checkbox"
//                           aria-checked={isOn}
//                           aria-controls={`fv-members-${opt.id}`}
//                           onClick={() => toggleCategory(opt.id)}
//                           className="fv-press-row flex min-h-[64px] w-full items-center gap-3 px-5 py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/70 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-muted/30"
//                         >
//                           {/* The tile lights up in the category colour once it is chosen */}
//                           <span
//                             className={cn(
//                               "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-colors duration-200",
//                               isOn ? opt.bg : "border-border/50 bg-muted/40"
//                             )}
//                           >
//                             <Icon
//                               className={cn(
//                                 "h-4 w-4 transition-colors duration-200",
//                                 isOn ? opt.color : "text-muted-foreground"
//                               )}
//                               aria-hidden="true"
//                             />
//                           </span>
//                           <span className="min-w-0 flex-1">
//                             <span className="block text-sm font-medium text-foreground">{titleById[opt.id]}</span>
//                             <span className="mt-0.5 block text-xs leading-snug text-muted-foreground">
//                               {subtitle}
//                             </span>
//                           </span>
//                           {isOn && (
//                             <span className="shrink-0 rounded-full border border-border/50 px-2 py-0.5 text-[11px] tabular-nums text-muted-foreground">
//                               {assigned ? `${assigned} assigned` : "No members"}
//                             </span>
//                           )}
//                           <Tick on={isOn} round />
//                         </button>

//                         {/* Members — a branch off the tile, like a timeline */}
//                         <div id={`fv-members-${opt.id}`} className="fv-collapse" data-open={isOn}>
//                           <div>
//                             <div className="relative pb-4 pl-[4.25rem] pr-5 before:absolute before:bottom-6 before:left-[2.375rem] before:top-0 before:w-px before:bg-border/60">
//                               <p className="mb-2 text-xs text-muted-foreground">
//                                 {opt.id === "orphan" ? "Select the orphaned members" : "Assign family members"}
//                               </p>
//                               {entries.length === 0 ? (
//                                 <p className="text-xs italic text-muted-foreground">
//                                   No members registered in this family yet.
//                                 </p>
//                               ) : eligible.length === 0 ? (
//                                 <p className="text-xs italic text-muted-foreground">
//                                   No eligible members for this category.
//                                 </p>
//                               ) : (
//                                 <ul className="space-y-1.5">
//                                   {eligible.map(({ member, key }) => {
//                                     const owner = lockedBy[key];
//                                     const lockedLabel =
//                                       owner && owner !== opt.id
//                                         ? `In ${titleById[owner] ?? "another category"}`
//                                         : undefined;
//                                     return (
//                                       <li key={key}>
//                                         <MemberOption
//                                           member={member}
//                                           checked={assignments[opt.id]?.includes(key) ?? false}
//                                           lockedLabel={lockedLabel}
//                                           onToggle={() => toggleMember(opt.id, key)}
//                                         />
//                                       </li>
//                                     );
//                                   })}
//                                 </ul>
//                               )}
//                             </div>
//                           </div>
//                         </div>
//                       </div>
//                     );
//                   })}
//                 </div>
//               </section>

//               {/* Changes — what Save / Verify will do */}
//               <section className="border-t border-border/50 px-5 py-4">
//                 <SectionHeading icon={History} aside={changes.length ? String(changes.length) : undefined}>
//                   Changes
//                 </SectionHeading>
//                 {changes.length === 0 ? (
//                   <p className="text-xs leading-relaxed text-muted-foreground">
//                     No changes yet. Adjust the categories above to enable saving.
//                   </p>
//                 ) : (
//                   <ol className="relative space-y-3">
//                     <span aria-hidden="true" className="absolute bottom-2 left-[3px] top-2 w-px bg-border/60" />
//                     {changes.map((c) => (
//                       <li key={c.id} className="fv-rise relative pl-5">
//                         <span
//                           aria-hidden="true"
//                           className={cn(
//                             "absolute left-0 top-[7px] h-[7px] w-[7px] rounded-full ring-4 ring-card",
//                             TONE_DOT[c.tone]
//                           )}
//                         />
//                         <p className="text-[13px] font-medium text-foreground">{c.title}</p>
//                         {c.detail && <p className="mt-0.5 truncate text-xs text-muted-foreground">{c.detail}</p>}
//                       </li>
//                     ))}
//                   </ol>
//                 )}
//               </section>
//             </div>

//             {/* ── Mobile dock ── */}
//             <ActionBar
//               placement="dock"
//               label={primaryLabel}
//               busyLabel={busyLabel}
//               cancelLabel={cancelLabel}
//               disabled={!canSubmit}
//               submitting={isSubmitting}
//               describedBy={isIncomplete ? HEAD_WARNING_ID : undefined}
//               onConfirm={handleConfirm}
//               onCancel={() => handleOpenChange(false)}
//             />
//           </DialogPrimitive.Content>
//         </DialogPrimitive.Portal>
//       </DialogPrimitive.Root>
//     </>
//   );
// };

// export default FamilyVerificationModal1;

// import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import { useTranslation } from "react-i18next";
// import { useQueryClient } from "@tanstack/react-query";
// import * as DialogPrimitive from "@radix-ui/react-dialog";
// import {
//   Accessibility,
//   AlertCircle,
//   Baby,
//   Check,
//   ClipboardList,
//   Heart,
//   History,
//   Home,
//   Loader2,
//   Lock,
//   Tags,
//   User,
//   X,
//   type LucideIcon,
// } from "lucide-react";
// import type { Family } from "@/types/api";
// import { familyApi } from "@/services/api.service";
// import { useToast } from "@/hooks/use-toast";
// import { cn } from "@/lib/utils";
// import { isFamilyIncomplete } from "@/utils/familyStatus";

// export interface FamilyVerificationModalProps {
//   family: Family | null;
//   open: boolean;
//   onOpenChange: (open: boolean) => void;
//   onSuccess?: (updatedFamily?: Family) => void;
// }

// export const SheetHandle = ({ onClose }: { onClose?: () => void }) => {
//   const handleRef = useRef<HTMLDivElement>(null);

//   useEffect(() => {
//     const el = handleRef.current;
//     if (!el || !onClose) return;

//     let startY = 0;
//     let currentY = 0;
//     let dragging = false;
//     let sheetEl: HTMLElement | null = null;
//     let closeTimer: number | undefined;
//     let resetTimer: number | undefined;

//     const findSheetEl = () =>
//       (el.closest("[role='dialog'], [role='alertdialog'], [class*='SheetContent']") as HTMLElement) ||
//       el.parentElement;

//     const handleStart = (clientY: number) => {
//       window.clearTimeout(closeTimer);
//       window.clearTimeout(resetTimer);
//       startY = clientY;
//       currentY = clientY;
//       dragging = true;
//       sheetEl = findSheetEl();
//       if (sheetEl) sheetEl.style.transition = "none";
//     };

//     const handleMove = (clientY: number) => {
//       if (!dragging || !sheetEl) return;
//       currentY = clientY;
//       const dy = Math.max(0, currentY - startY);
//       sheetEl.style.transform = `translate3d(0, ${dy}px, 0)`;
//     };

//     const handleEnd = () => {
//       if (!dragging || !sheetEl) return;
//       dragging = false;
//       const target = sheetEl;
//       const dy = Math.max(0, currentY - startY);
//       const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
//       if (reducedMotion) {
//         if (dy > 120) {
//           onClose();
//         } else {
//           target.style.transform = "";
//           target.style.transition = "";
//         }
//         return;
//       }

//       target.style.transition = "transform 220ms cubic-bezier(0.32, 0.72, 0, 1)";
//       if (dy > 120) {
//         target.style.transform = "translate3d(0, 100%, 0)";
//         closeTimer = window.setTimeout(onClose, 200);
//       } else {
//         target.style.transform = "translate3d(0, 0, 0)";
//         resetTimer = window.setTimeout(() => {
//           target.style.transform = "";
//           target.style.transition = "";
//         }, 230);
//       }
//     };

//     const onTouchStart = (e: TouchEvent) => handleStart(e.touches[0].clientY);
//     const onTouchMove = (e: TouchEvent) => handleMove(e.touches[0].clientY);
//     const onTouchEnd = () => handleEnd();

//     let onMouseMove: ((ev: MouseEvent) => void) | null = null;
//     let onMouseUp: (() => void) | null = null;

//     const onMouseDown = (e: MouseEvent) => {
//       handleStart(e.clientY);
//       onMouseMove = (ev: MouseEvent) => handleMove(ev.clientY);
//       onMouseUp = () => {
//         handleEnd();
//         if (onMouseMove) window.removeEventListener("mousemove", onMouseMove);
//         if (onMouseUp) window.removeEventListener("mouseup", onMouseUp);
//         onMouseMove = null;
//         onMouseUp = null;
//       };
//       window.addEventListener("mousemove", onMouseMove);
//       window.addEventListener("mouseup", onMouseUp);
//     };

//     el.addEventListener("touchstart", onTouchStart, { passive: true });
//     el.addEventListener("touchmove", onTouchMove, { passive: true });
//     el.addEventListener("touchend", onTouchEnd);
//     el.addEventListener("touchcancel", onTouchEnd);
//     el.addEventListener("mousedown", onMouseDown);

//     return () => {
//       window.clearTimeout(closeTimer);
//       window.clearTimeout(resetTimer);
//       if (onMouseMove) window.removeEventListener("mousemove", onMouseMove);
//       if (onMouseUp) window.removeEventListener("mouseup", onMouseUp);
//       el.removeEventListener("touchstart", onTouchStart);
//       el.removeEventListener("touchmove", onTouchMove);
//       el.removeEventListener("touchend", onTouchEnd);
//       el.removeEventListener("touchcancel", onTouchEnd);
//       el.removeEventListener("mousedown", onMouseDown);
//     };
//   }, [onClose]);

//   return (
//     <div
//       ref={handleRef}
//       className="flex justify-center items-center pt-3 pb-2 cursor-grab active:cursor-grabbing touch-none select-none sm:hidden"
//       aria-label="Drag to close"
//     >
//       <div className="w-12 h-1.5 rounded-full bg-muted-foreground/30 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-muted-foreground/50 transition-colors duration-150" />
//     </div>
//   );
// };

// export const CLASSIFICATION_OPTIONS = [
//   {
//     id: "orphan",
//     titleKey: "dashboard.classifications.orphan",
//     defaultTitle: "Orphan Family",
//     subtitleKey: "dashboard.classifications.orphanDesc",
//     defaultSubtitle: "Families with orphaned children requiring aid",
//     icon: Baby,
//     color: "text-blue-500",
//     bg: "bg-blue-500/10 border-blue-500/20",
//   },
//   {
//     id: "disabled_disease",
//     titleKey: "dashboard.classifications.disabled_disease",
//     defaultTitle: "Disabled / Illness",
//     subtitleKey: "dashboard.classifications.disabledDiseaseDesc",
//     defaultSubtitle: "Family head or member living with chronic illness or disability",
//     icon: Heart,
//     color: "text-pink-500",
//     bg: "bg-pink-500/10 border-pink-500/20",
//   },
//   {
//     id: "old_age",
//     titleKey: "dashboard.classifications.old_age",
//     defaultTitle: "Elderly Head",
//     subtitleKey: "dashboard.classifications.oldAgeDesc",
//     defaultSubtitle: "Senior citizen household without primary earner",
//     icon: Accessibility,
//     color: "text-purple-500",
//     bg: "bg-purple-500/10 border-purple-500/20",
//   },
//   {
//     id: "single_mother",
//     titleKey: "dashboard.classifications.single_mother",
//     defaultTitle: "Single Mother",
//     subtitleKey: "dashboard.classifications.singleMotherDesc",
//     defaultSubtitle: "Single mother leading household needing support",
//     icon: Home,
//     color: "text-amber-500",
//     bg: "bg-amber-500/10 border-amber-500/20",
//   },
// ] as const;

// /* ─── Types & helpers ──────────────────────────────────────────────────── */

// type MemberLike = Record<string, any>;
// interface MemberEntry {
//   member: MemberLike;
//   key: string;
// }
// interface Snapshot {
//   selected: string[];
//   assignments: Record<string, string[]>;
// }
// type ChangeTone = "verify" | "add" | "update" | "remove";
// interface Change {
//   id: string;
//   tone: ChangeTone;
//   title: string;
//   detail?: string;
// }

// const EASE_OUT = "cubic-bezier(0.23, 1, 0.32, 1)";
// const EASE_DRAWER = "cubic-bezier(0.32, 0.72, 0, 1)";
// const HEAD_WARNING_ID = "fv-head-warning";

// const STATUS_CFG: Record<string, { label: string; dot: string }> = {
//   verified: { label: "Verified", dot: "bg-emerald-500" },
//   pending: { label: "Pending review", dot: "bg-amber-500" },
//   incomplete: { label: "Incomplete", dot: "bg-destructive" },
// };

// const URGENCY_CFG: Record<string, { label: string; dot: string }> = {
//   critical: { label: "Critical", dot: "bg-rose-500" },
//   high: { label: "High", dot: "bg-orange-500" },
//   medium: { label: "Medium", dot: "bg-amber-500" },
//   low: { label: "Low", dot: "bg-emerald-500" },
// };

// const TONE_DOT: Record<ChangeTone, string> = {
//   verify: "bg-primary",
//   add: "bg-emerald-500",
//   update: "bg-amber-500",
//   remove: "bg-destructive",
// };

// // Same id strategy the payload has always used, so assignments stay compatible.
// const memberKey = (m: MemberLike, idx: number): string =>
//   m?._id || m?.id || m?.fullName || `__idx_${idx}`;

// const isEligible = (categoryId: string, m: MemberLike): boolean => {
//   if (categoryId === "orphan") return m.ageGroup === "child" || m.ageGroup === "teen" || !!m.isOrphan;
//   if (categoryId === "single_mother" || categoryId === "old_age") return m.ageGroup === "adult";
//   return true;
// };

// const sameSet = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x));

// const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// const formatDate = (value?: string | null) => {
//   if (!value) return null;
//   const d = new Date(value);
//   return Number.isNaN(d.getTime())
//     ? null
//     : d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
// };

// const buildSnapshot = (family: Family | null): Snapshot => {
//   if (!family) return { selected: [], assignments: {} };
//   const existing = Array.isArray(family.familyClassification)
//     ? (family.familyClassification as string[]).filter(Boolean)
//     : [];
//   const assignments: Record<string, string[]> = {};
//   const fromMembers = new Set<string>();
//   ((family.members || []) as MemberLike[]).forEach((m, idx) => {
//     const cls = m.memberClassification;
//     if (!cls) return;
//     fromMembers.add(cls);
//     if (!assignments[cls]) assignments[cls] = [];
//     assignments[cls].push(memberKey(m, idx));
//   });
//   // Merge both sources so the person sees the complete picture
//   return { selected: Array.from(new Set([...existing, ...fromMembers])), assignments };
// };

// const getHeadName = (family: Family, entries: MemberEntry[]): string | null => {
//   const raw = (family as any).familyHead;
//   if (typeof raw === "string" && raw.trim()) return raw.trim();
//   if (raw && typeof raw === "object" && typeof raw.fullName === "string") return raw.fullName;
//   const flagged = entries.find(({ member }) => member.isFamilyHead || member.isHead);
//   return flagged ? (flagged.member.fullName as string) : null;
// };

// /* ─── Motion ───────────────────────────────────────────────────────────────
//    All durations/curves live here so the whole component moves as one.
//    • Keyframes (not transitions) for open/close: Radix waits for them before unmounting.
//    • Sheet keyframes leave out the resting value on purpose: the exit starts from
//      wherever the drag left the sheet, so a flick-to-dismiss never jumps back first.
//    • Exit is faster than enter. Reduced motion keeps fades, drops movement.
//    • Full-bleed rows press with a background tint, contained cards press with a scale
//      (a scaled edge-to-edge row just shifts its content a couple of pixels sideways).
//    • The header glow is a masked tint, not a gradient: the mask owns the falloff, so it
//      fades to nothing well before the header's bottom edge and never reaches the body. */
// const FV_CSS = `
// .fv-panel,.fv-overlay{--fv-ease-out:cubic-bezier(.23,1,.32,1);--fv-ease-drawer:cubic-bezier(.32,.72,0,1)}

// .fv-overlay[data-state=open]{animation:fv-fade-in 200ms var(--fv-ease-out)}
// .fv-overlay[data-state=closed]{animation:fv-fade-out 160ms var(--fv-ease-out) forwards}

// .fv-panel[data-state=open]{animation:fv-sheet-in 320ms var(--fv-ease-drawer)}
// .fv-panel[data-state=closed]{animation:fv-sheet-out 220ms var(--fv-ease-out) forwards}
// @media (min-width:640px){
//   .fv-panel[data-state=open]{animation:fv-drawer-in 280ms var(--fv-ease-drawer)}
//   .fv-panel[data-state=closed]{animation:fv-drawer-out 180ms var(--fv-ease-out) forwards}
// }

// @keyframes fv-fade-in{from{opacity:0}}
// @keyframes fv-fade-out{to{opacity:0}}
// @keyframes fv-sheet-in{from{transform:translate3d(0,100%,0)}}
// @keyframes fv-sheet-out{to{transform:translate3d(0,100%,0)}}
// @keyframes fv-drawer-in{from{opacity:0;transform:translate3d(28px,0,0)}}
// @keyframes fv-drawer-out{to{opacity:0;transform:translate3d(20px,0,0)}}
// @keyframes fv-rise{from{opacity:0;transform:translate3d(0,4px,0)}}

// .fv-glow{
//   -webkit-mask-image:radial-gradient(120% 105% at 0% 0%,#000 0%,rgba(0,0,0,.55) 24%,rgba(0,0,0,.2) 46%,transparent 70%);
//   mask-image:radial-gradient(120% 105% at 0% 0%,#000 0%,rgba(0,0,0,.55) 24%,rgba(0,0,0,.2) 46%,transparent 70%);
// }

// .fv-press,.fv-press-row,.fv-tap{-webkit-tap-highlight-color:transparent;touch-action:manipulation}
// .fv-press{transition:transform 140ms var(--fv-ease-out),background-color 160ms ease,border-color 160ms ease,color 160ms ease,opacity 160ms ease}
// .fv-press:active:not(:disabled){transform:scale(.97)}
// .fv-press-row{transition:transform 140ms var(--fv-ease-out),background-color 160ms ease,border-color 160ms ease}
// .fv-press-row:active:not(:disabled){transform:scale(.98)}

// .fv-collapse{display:grid;grid-template-rows:0fr;opacity:0;visibility:hidden;transition:grid-template-rows 220ms var(--fv-ease-out),opacity 140ms ease,visibility 0s linear 220ms}
// .fv-collapse[data-open=true]{grid-template-rows:1fr;opacity:1;visibility:visible;transition:grid-template-rows 260ms var(--fv-ease-out),opacity 200ms ease 40ms,visibility 0s}
// .fv-collapse>div{min-height:0;overflow:hidden}

// .fv-rise{animation:fv-rise 200ms var(--fv-ease-out) both}

// @media (prefers-reduced-motion:reduce){
//   .fv-overlay[data-state=open],.fv-panel[data-state=open]{animation:fv-fade-in 140ms linear}
//   .fv-overlay[data-state=closed],.fv-panel[data-state=closed]{animation:fv-fade-out 120ms linear forwards}
//   .fv-collapse{transition:opacity 120ms linear,visibility 0s linear 120ms}
//   .fv-collapse[data-open=true]{transition:opacity 120ms linear,visibility 0s}
//   .fv-press:active:not(:disabled),.fv-press-row:active:not(:disabled){transform:none}
//   .fv-rise{animation:fv-fade-in 120ms linear both}
// }
// `;

// /* ─── Small presentational pieces ──────────────────────────────────────── */

// const SectionHeading = ({
//   icon: Icon,
//   children,
//   aside,
// }: {
//   icon: LucideIcon;
//   children: React.ReactNode;
//   aside?: React.ReactNode;
// }) => (
//   <div className="mb-2 flex items-center justify-between gap-3">
//     <h3 className="flex items-center gap-2 text-[13px] font-medium text-foreground/90">
//       <Icon className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
//       {children}
//     </h3>
//     {aside ? <span className="text-xs tabular-nums text-muted-foreground">{aside}</span> : null}
//   </div>
// );

// const Dot = ({ className }: { className: string }) => (
//   <span aria-hidden="true" className={cn("h-1.5 w-1.5 shrink-0 rounded-full", className)} />
// );

// const SummaryRow = ({ label, children }: { label: string; children: React.ReactNode }) => (
//   <div className="flex min-h-[32px] items-center justify-between gap-4 text-[13px]">
//     <dt className="shrink-0 text-muted-foreground">{label}</dt>
//     <dd className="flex min-w-0 items-center justify-end gap-2 text-right font-medium text-foreground">
//       {children}
//     </dd>
//   </div>
// );

// const Tick = ({ on, round = false }: { on: boolean; round?: boolean }) => (
//   <span
//     aria-hidden="true"
//     className={cn(
//       "flex shrink-0 items-center justify-center border transition-[background-color,border-color] duration-150",
//       round ? "h-[22px] w-[22px] rounded-full" : "h-[18px] w-[18px] rounded-md",
//       on ? "border-primary bg-primary text-primary-foreground" : "border-border"
//     )}
//   >
//     <Check
//       className={cn(
//         "stroke-[3] transition-[opacity,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none",
//         round ? "h-3.5 w-3.5" : "h-3 w-3",
//         on ? "scale-100 opacity-100" : "scale-75 opacity-0"
//       )}
//     />
//   </span>
// );

// interface MemberOptionProps {
//   member: MemberLike;
//   checked: boolean;
//   lockedLabel?: string;
//   onToggle: () => void;
// }

// const MemberOption = ({ member, checked, lockedLabel, onToggle }: MemberOptionProps) => {
//   const locked = Boolean(lockedLabel);
//   const relation = member.relationshipToHead || member.ageGroup;
//   const age = member.age ? `${member.age} yrs` : null;
//   const meta = [relation ? cap(String(relation)) : null, age].filter(Boolean).join(", ");

//   return (
//     <button
//       type="button"
//       role="checkbox"
//       aria-checked={checked}
//       disabled={locked}
//       onClick={onToggle}
//       className={cn(
//         "fv-press-row flex min-h-[48px] w-full items-center gap-2.5 rounded-xl border px-2.5 py-2 text-left",
//         "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/70 disabled:cursor-not-allowed",
//         checked
//           ? "border-primary/35 bg-primary/10"
//           : locked
//             ? "border-border/30 bg-muted/20"
//             : "border-border/50 bg-background/40 [@media(hover:hover)_and_(pointer:fine)]:hover:enabled:bg-muted/40"
//       )}
//     >
//       <span
//         className={cn(
//           "flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted/50",
//           locked && "opacity-60"
//         )}
//       >
//         {member.photoUrl ? (
//           <img
//             src={member.photoUrl}
//             alt=""
//             loading="lazy"
//             decoding="async"
//             className="h-full w-full object-cover"
//           />
//         ) : (
//           <User className="h-4 w-4 text-muted-foreground/70" aria-hidden="true" />
//         )}
//       </span>
//       <span className="min-w-0 flex-1">
//         <span
//           className={cn(
//             "block truncate text-[13px] font-medium",
//             locked ? "text-foreground/70" : "text-foreground"
//           )}
//         >
//           {member.fullName}
//         </span>
//         {(lockedLabel || meta) && (
//           <span className="block truncate text-[11px] text-muted-foreground">{lockedLabel || meta}</span>
//         )}
//       </span>
//       {locked ? (
//         <span
//           aria-hidden="true"
//           className="flex h-[18px] w-[18px] shrink-0 items-center justify-center text-muted-foreground/70"
//         >
//           <Lock className="h-3.5 w-3.5" />
//         </span>
//       ) : (
//         <Tick on={checked} />
//       )}
//     </button>
//   );
// };

// interface ActionBarProps {
//   placement: "top" | "dock";
//   label: string;
//   busyLabel: string;
//   cancelLabel: string;
//   disabled: boolean;
//   submitting: boolean;
//   describedBy?: string;
//   onConfirm: () => void;
//   onCancel: () => void;
// }

// /* Rendered twice (header on desktop, dock on mobile); CSS hides the inactive one,
//    so it is never in the tab order or the accessibility tree. */
// const ActionBar = ({
//   placement,
//   label,
//   busyLabel,
//   cancelLabel,
//   disabled,
//   submitting,
//   describedBy,
//   onConfirm,
//   onCancel,
// }: ActionBarProps) => {
//   const focusRing =
//     "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card";

//   const primary = (
//     <button
//       type="button"
//       onClick={onConfirm}
//       disabled={disabled || submitting}
//       aria-busy={submitting}
//       aria-describedby={describedBy}
//       className={cn(
//         "fv-press inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground sm:h-10",
//         "shadow-[inset_0_1px_0_0_rgba(255,255,255,0.18)] disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground disabled:shadow-none",
//         "[@media(hover:hover)_and_(pointer:fine)]:hover:enabled:bg-primary/90",
//         focusRing,
//         placement === "dock" ? "flex-[1.4]" : "flex-1"
//       )}
//     >
//       {submitting ? (
//         <Loader2 className="h-4 w-4 animate-spin [animation-duration:700ms]" aria-hidden="true" />
//       ) : null}
//       {submitting ? busyLabel : label}
//     </button>
//   );

//   const cancel = (
//     <button
//       type="button"
//       onClick={onCancel}
//       disabled={submitting}
//       className={cn(
//         "fv-press inline-flex h-11 flex-1 items-center justify-center rounded-xl border border-border/60 px-4 text-sm font-medium text-muted-foreground sm:h-10",
//         "disabled:cursor-not-allowed disabled:opacity-50",
//         "[@media(hover:hover)_and_(pointer:fine)]:hover:enabled:bg-muted/40 [@media(hover:hover)_and_(pointer:fine)]:hover:enabled:text-foreground",
//         focusRing
//       )}
//     >
//       {cancelLabel}
//     </button>
//   );

//   return placement === "top" ? (
//     <div className="hidden gap-2 px-5 pb-4 sm:flex">
//       {primary}
//       {cancel}
//     </div>
//   ) : (
//     <div className="flex gap-2 border-t border-border/50 bg-card px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:hidden">
//       {cancel}
//       {primary}
//     </div>
//   );
// };

// /* ─── Component ────────────────────────────────────────────────────────── */

// export const FamilyVerificationModal1: React.FC<FamilyVerificationModalProps> = ({
//   family,
//   open,
//   onOpenChange,
//   onSuccess,
// }) => {
//   const { t } = useTranslation();
//   const { toast } = useToast();
//   const queryClient = useQueryClient();
//   const navigate = useNavigate();

//   const panelRef = useRef<HTMLDivElement>(null);
//   const overlayRef = useRef<HTMLDivElement>(null);
//   const scrollerRef = useRef<HTMLDivElement>(null);
//   const rowRefs = useRef<Record<string, HTMLDivElement | null>>({});
//   const revealTimer = useRef<number | undefined>(undefined);
//   const drag = useRef({ active: false, id: -1, startY: 0, startT: 0, dy: 0, h: 0 });

//   const [selected, setSelected] = useState<string[]>([]);
//   const [assignments, setAssignments] = useState<Record<string, string[]>>({});
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [scrolled, setScrolled] = useState(false);

//   const entries = useMemo<MemberEntry[]>(
//     () =>
//       ((family?.members ?? []) as MemberLike[]).map((member, index) => ({
//         member,
//         key: memberKey(member, index),
//       })),
//     [family?.members]
//   );

//   const keyToName = useMemo(() => {
//     const map: Record<string, string> = {};
//     entries.forEach(({ member, key }) => {
//       map[key] = member.fullName;
//     });
//     return map;
//   }, [entries]);

//   const baseline = useMemo(() => buildSnapshot(family), [family]);
//   const isAlreadyVerified = family?.registrationStatus === "verified";
//   const isIncomplete = family ? isFamilyIncomplete(family) : false;

//   // Seed when the dialog opens (or switches family) — before paint, so nothing flashes.
//   // Deliberately not keyed on the `family` object: a background refetch must not wipe choices.
//   useLayoutEffect(() => {
//     if (!open) return;
//     setSelected(baseline.selected);
//     setAssignments(baseline.assignments);
//     setScrolled(false);
//     setIsSubmitting(false);
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [open, family?._id]);

//   useEffect(() => () => window.clearTimeout(revealTimer.current), []);

//   // member key -> category that already holds them (a member has one classification)
//   const lockedBy = useMemo(() => {
//     const map: Record<string, string> = {};
//     Object.entries(assignments).forEach(([cls, ids]) => {
//       ids.forEach((id) => {
//         map[id] = cls;
//       });
//     });
//     return map;
//   }, [assignments]);

//   // What saving will do, derived from the baseline — also drives the dirty state.
//   const changes = useMemo<Change[]>(() => {
//     const list: Change[] = [];
//     if (!isAlreadyVerified) {
//       list.push({
//         id: "verify",
//         tone: "verify",
//         title: "Verify family",
//         detail: "Marks this registration as verified",
//       });
//     }
//     const names = (ids: string[]) =>
//       ids
//         .map((k) => keyToName[k])
//         .filter(Boolean)
//         .join(", ");

//     CLASSIFICATION_OPTIONS.forEach((opt) => {
//       const title = String(t(opt.titleKey, { defaultValue: opt.defaultTitle }));
//       const isOn = selected.includes(opt.id);
//       const wasOn = baseline.selected.includes(opt.id);
//       const nowIds = assignments[opt.id] ?? [];
//       const wasIds = baseline.assignments[opt.id] ?? [];

//       if (isOn && !wasOn) {
//         list.push({ id: opt.id, tone: "add", title: `Add ${title}`, detail: names(nowIds) || "No members assigned" });
//       } else if (!isOn && wasOn) {
//         const was = names(wasIds);
//         list.push({ id: opt.id, tone: "remove", title: `Remove ${title}`, detail: was ? `Unassigns ${was}` : undefined });
//       } else if (isOn && wasOn && !sameSet(nowIds, wasIds)) {
//         list.push({ id: opt.id, tone: "update", title: `Update ${title}`, detail: names(nowIds) || "No members assigned" });
//       }
//     });
//     return list;
//   }, [selected, assignments, baseline, keyToName, isAlreadyVerified, t]);

//   const isDirty = changes.some((c) => c.tone !== "verify");

//   if (!family) return null;

//   /* ── Derived (no hooks below this line) ─────────────────────────────── */

//   const canSubmit = !isIncomplete && !isSubmitting && (!isAlreadyVerified || isDirty);
//   const headName = getHeadName(family, entries);
//   const status = STATUS_CFG[String(family.registrationStatus)] ?? STATUS_CFG.pending;
//   const urgency = family.urgencyLevel
//     ? URGENCY_CFG[String(family.urgencyLevel)] ?? URGENCY_CFG.low
//     : null;
//   const registered = formatDate(family.createdAt);
//   const primaryLabel = isAlreadyVerified ? "Save classification" : "Verify family";
//   const busyLabel = isAlreadyVerified ? "Saving…" : "Verifying…";
//   const cancelLabel = String(t("common.cancel", { defaultValue: "Cancel" }));
//   const titleById: Record<string, string> = {};
//   CLASSIFICATION_OPTIONS.forEach((o) => {
//     titleById[o.id] = String(t(o.titleKey, { defaultValue: o.defaultTitle }));
//   });

//   /* ── Handlers ───────────────────────────────────────────────────────── */

//   const handleOpenChange = (next: boolean) => {
//     if (!next && isSubmitting) return; // never close mid-save
//     onOpenChange(next);
//   };

//   // "I heard that" — a small refusal when an outside tap would have thrown away choices
//   const nudge = () => {
//     const el = panelRef.current;
//     if (!el || typeof el.animate !== "function") return;
//     if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
//     el.animate(
//       [{ transform: "scale(1)" }, { transform: "scale(0.985)", offset: 0.4 }, { transform: "scale(1)" }],
//       { duration: 260, easing: EASE_OUT }
//     );
//   };

//   // After a category opens, scroll just enough to show its member list (never past the row's top)
//   const revealRow = (id: string) => {
//     window.clearTimeout(revealTimer.current);
//     revealTimer.current = window.setTimeout(() => {
//       const row = rowRefs.current[id];
//       const scroller = scrollerRef.current;
//       if (!row || !scroller) return;
//       const r = row.getBoundingClientRect();
//       const box = scroller.getBoundingClientRect();
//       const delta = Math.max(0, Math.min(r.bottom - box.bottom + 16, r.top - box.top - 8));
//       if (delta > 0) {
//         const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
//         scroller.scrollBy({ top: delta, behavior: reduce ? "auto" : "smooth" });
//       }
//     }, 240);
//   };

//   const toggleCategory = (id: string) => {
//     const isOn = selected.includes(id);
//     setSelected((prev) => (isOn ? prev.filter((v) => v !== id) : [...prev, id]));
//     if (isOn) {
//       setAssignments((prev) => {
//         const { [id]: _removed, ...rest } = prev;
//         return rest;
//       });
//     } else {
//       revealRow(id);
//     }
//   };

//   const toggleMember = (categoryId: string, key: string) => {
//     setAssignments((prev) => {
//       const current = prev[categoryId] ?? [];
//       return {
//         ...prev,
//         [categoryId]: current.includes(key) ? current.filter((k) => k !== key) : [...current, key],
//       };
//     });
//   };

//   const goAssignHead = () => {
//     onOpenChange(false);
//     navigate(`/dashboard/families/${family._id}/edit`);
//   };

//   const handleConfirm = async () => {
//     if (!canSubmit) return;
//     setIsSubmitting(true);
//     try {
//       const memberClassMap: Record<string, string> = {};
//       Object.entries(assignments).forEach(([cls, ids]) => {
//         ids.forEach((id) => {
//           memberClassMap[id] = cls;
//         });
//       });

//       const membersPayload = entries.map(({ member: m, key }) => ({
//         fullName: m.fullName,
//         gender: m.gender || undefined,
//         ageGroup: m.ageGroup,
//         beneficiaryType: m.beneficiaryType || (m.ageGroup === "adult" ? "adult" : "child"),
//         photoUrl: m.photoUrl || undefined,
//         isOrphan: m.isOrphan || false,
//         orphanType: m.orphanType || "none",
//         memberClassification: memberClassMap[key] !== undefined ? memberClassMap[key] : null,
//       }));

//       const res = await familyApi.update(family._id, {
//         isVerified: true,
//         registrationStatus: "verified",
//         familyClassification: selected,
//         members: membersPayload,
//       });

//       toast({
//         title: String(t("common.success", { defaultValue: "Success" })),
//         description: isAlreadyVerified ? "Classification saved." : "Family verified.",
//       });

//       queryClient.invalidateQueries({ queryKey: ["families"] });
//       queryClient.invalidateQueries({ queryKey: ["family", family._id] });
//       queryClient.invalidateQueries({ queryKey: ["dashboard"] });
//       queryClient.invalidateQueries({ queryKey: ["dashboard", "overview"] });

//       // Stay in the "saving" state while the panel animates out (it resets on the next open)
//       onOpenChange(false);
//       onSuccess?.(res?.data);
//     } catch (error: any) {
//       toast({
//         title: String(t("common.error", { defaultValue: "Error" })),
//         description: error?.response?.data?.message || "Could not update family verification",
//         variant: "destructive",
//       });
//       setIsSubmitting(false);
//     }
//   };

//   /* Drag to dismiss (mobile sheet). Transform is written straight to the node:
//      no state, no re-render, no inherited-variable recalculation per frame. */
//   const onDragStart = (e: React.PointerEvent<HTMLDivElement>) => {
//     const panel = panelRef.current;
//     if (!panel || drag.current.active) return; // ignore a second finger
//     if (e.pointerType === "mouse" && e.button !== 0) return;
//     if (!window.matchMedia("(max-width: 639px)").matches) return;
//     if ((e.target as HTMLElement).closest("button, a, [role='checkbox']")) return;
//     drag.current = {
//       active: true,
//       id: e.pointerId,
//       startY: e.clientY,
//       startT: performance.now(),
//       dy: 0,
//       h: panel.offsetHeight,
//     };
//     e.currentTarget.setPointerCapture(e.pointerId);
//     panel.style.transition = "none";
//   };

//   const onDragMove = (e: React.PointerEvent<HTMLDivElement>) => {
//     const d = drag.current;
//     const panel = panelRef.current;
//     if (!d.active || e.pointerId !== d.id || !panel) return;
//     d.dy = e.clientY - d.startY;
//     // Friction instead of a wall when pulling upwards
//     const y = d.dy >= 0 ? d.dy : -Math.sqrt(-d.dy) * 2;
//     panel.style.transform = `translate3d(0, ${y}px, 0)`;
//     if (overlayRef.current) {
//       overlayRef.current.style.opacity = String(Math.max(0.15, 1 - Math.max(0, d.dy) / d.h));
//     }
//   };

//   const settleDrag = (e: React.PointerEvent<HTMLDivElement>, allowClose: boolean) => {
//     const d = drag.current;
//     if (!d.active || e.pointerId !== d.id) return;
//     d.active = false;
//     const panel = panelRef.current;
//     const overlay = overlayRef.current;
//     if (!panel) return;

//     const velocity = d.dy / Math.max(1, performance.now() - d.startT); // px per ms
//     const shouldClose =
//       allowClose && !isSubmitting && (d.dy > d.h * 0.25 || (velocity > 0.4 && d.dy > 24));

//     if (shouldClose) {
//       onOpenChange(false); // exit keyframes continue from the current offset
//       return;
//     }
//     panel.style.transition = `transform 300ms ${EASE_DRAWER}`;
//     panel.style.transform = "";
//     if (overlay) {
//       overlay.style.transition = `opacity 300ms ${EASE_DRAWER}`;
//       overlay.style.opacity = "";
//     }
//     window.setTimeout(() => {
//       panel.style.transition = "";
//       if (overlay) overlay.style.transition = "";
//     }, 320);
//   };

//   /* ── Render ─────────────────────────────────────────────────────────── */

//   return (
//     <>
//       <style>{FV_CSS}</style>
//       <DialogPrimitive.Root open={open} onOpenChange={handleOpenChange}>
//         <DialogPrimitive.Portal>
//           <DialogPrimitive.Overlay
//             ref={overlayRef}
//             className="fv-overlay fixed inset-0 z-50 bg-black/55 backdrop-blur-[6px]"
//           />
//           <DialogPrimitive.Content
//             ref={panelRef}
//             data-lenis-prevent
//             onOpenAutoFocus={(event) => {
//               event.preventDefault();
//               panelRef.current?.focus({ preventScroll: true });
//             }}
//             onEscapeKeyDown={(event) => {
//               if (isSubmitting) event.preventDefault();
//             }}
//             onPointerDownOutside={(event) => {
//               if (isDirty || isSubmitting) {
//                 event.preventDefault();
//                 nudge();
//               }
//             }}
//             onKeyDown={(event) => {
//               if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
//                 event.preventDefault();
//                 void handleConfirm();
//               }
//             }}
//             className={cn(
//               "fv-panel fixed z-50 flex flex-col overflow-hidden bg-card text-card-foreground outline-none",
//               // Mobile: bottom sheet
//               "inset-x-0 bottom-0 h-[92svh] rounded-t-[28px] border border-b-0 border-border/60 shadow-[0_-24px_60px_-24px_rgba(0,0,0,0.6)]",
//               // sm+: floating drawer
//               "sm:inset-y-3 sm:left-auto sm:right-3 sm:h-auto sm:w-[440px] sm:max-w-[calc(100vw-1.5rem)] sm:rounded-[28px] sm:border-b sm:shadow-[0_32px_90px_-28px_rgba(0,0,0,0.75)]"
//             )}
//           >
//             {/* ── Header zone: identity + actions.
//                 The glow and the catch-light live INSIDE this box (isolate + -z-10), so they can
//                 never reach the scrolling body. Once content scrolls under the header the glow
//                 settles to half strength and the hairline appears. ── */}
//             <div
//               className={cn(
//                 "relative isolate shrink-0 border-b transition-colors duration-200",
//                 scrolled ? "border-border/60" : "border-transparent"
//               )}
//             >
//               <div
//                 aria-hidden="true"
//                 className={cn(
//                   "fv-glow pointer-events-none absolute inset-0 -z-10 bg-primary/[0.16] transition-opacity duration-300",
//                   scrolled ? "opacity-50" : "opacity-100"
//                 )}
//               />
//               <div
//                 aria-hidden="true"
//                 className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-foreground/25 to-transparent"
//               />

//               <div
//                 className="touch-none select-none sm:touch-auto"
//                 onPointerDown={onDragStart}
//                 onPointerMove={onDragMove}
//                 onPointerUp={(e) => settleDrag(e, true)}
//                 onPointerCancel={(e) => settleDrag(e, false)}
//               >
//                 <div aria-hidden="true" className="flex justify-center pb-1 pt-2.5 sm:hidden">
//                   <span className="h-1 w-10 rounded-full bg-foreground/20" />
//                 </div>

//                 <div className="flex items-center justify-between px-5 pt-1 sm:pt-5">
//                   <span className="font-mono text-xs text-muted-foreground">
//                     {family.familyCode || "Family"}
//                   </span>
//                   <DialogPrimitive.Close asChild>
//                     <button
//                       type="button"
//                       aria-label="Close"
//                       className="fv-press -mr-2 flex h-10 w-10 items-center justify-center rounded-full text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:h-8 sm:w-8 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-muted/50 [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground"
//                     >
//                       <X className="h-4 w-4" aria-hidden="true" />
//                     </button>
//                   </DialogPrimitive.Close>
//                 </div>

//                 <div className="px-5 pb-4 pt-1.5">
//                   <DialogPrimitive.Title className="line-clamp-2 break-words text-[22px] font-semibold leading-tight tracking-tight text-foreground sm:text-xl">
//                     <span className="sr-only">
//                       {isAlreadyVerified ? "Edit classification for " : "Verify "}
//                     </span>
//                     {family.familyName}
//                   </DialogPrimitive.Title>
//                   <DialogPrimitive.Description className="mt-1 text-[13px] leading-snug text-muted-foreground">
//                     {isAlreadyVerified
//                       ? "Update the aid categories this family receives and who each one covers."
//                       : "Confirm the details, then choose the aid categories that apply."}
//                   </DialogPrimitive.Description>
//                 </div>
//               </div>

//               <ActionBar
//                 placement="top"
//                 label={primaryLabel}
//                 busyLabel={busyLabel}
//                 cancelLabel={cancelLabel}
//                 disabled={!canSubmit}
//                 submitting={isSubmitting}
//                 describedBy={isIncomplete ? HEAD_WARNING_ID : undefined}
//                 onConfirm={handleConfirm}
//                 onCancel={() => handleOpenChange(false)}
//               />
//             </div>

//             {/* ── Scrolling body ── */}
//             <div
//               ref={scrollerRef}
//               data-lenis-prevent
//               onScroll={(e) => {
//                 const next = e.currentTarget.scrollTop > 2;
//                 setScrolled((prev) => (prev === next ? prev : next));
//               }}
//               className="min-h-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
//             >
//               {/* Soft top edge: content dissolves under the header instead of being sliced mid-line.
//                   Sticky + negative margin, so it takes no layout space. */}
//               <div
//                 aria-hidden="true"
//                 className={cn(
//                   "pointer-events-none sticky top-0 z-10 -mb-4 h-4 bg-gradient-to-b from-card to-transparent transition-opacity duration-200",
//                   scrolled ? "opacity-100" : "opacity-0"
//                 )}
//               />

//               {isIncomplete && (
//                 <div
//                   id={HEAD_WARNING_ID}
//                   className="mx-5 mt-4 flex items-start gap-3 rounded-2xl border border-destructive/30 bg-destructive/10 p-3.5"
//                 >
//                   <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" aria-hidden="true" />
//                   <div className="min-w-0 flex-1">
//                     <p className="text-[13px] font-medium text-foreground">Family head missing</p>
//                     <p className="mt-0.5 text-xs leading-snug text-muted-foreground">
//                       Assign a head before this family can be verified.
//                     </p>
//                   </div>
//                   <button
//                     type="button"
//                     onClick={goAssignHead}
//                     className="fv-press h-8 shrink-0 rounded-lg border border-destructive/40 px-3 text-xs font-medium text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [@media(hover:hover)_and_(pointer:fine)]:hover:bg-destructive/10"
//                   >
//                     Assign head
//                   </button>
//                 </div>
//               )}

//               {/* Summary */}
//               <section className="px-5 py-4">
//                 <SectionHeading icon={ClipboardList}>Summary</SectionHeading>
//                 <dl>
//                   <SummaryRow label="Status">
//                     <Dot className={status.dot} />
//                     {status.label}
//                   </SummaryRow>
//                   <SummaryRow label="Family head">
//                     {headName ? (
//                       <span className="truncate">{headName}</span>
//                     ) : (
//                       <span className="text-destructive">Not assigned</span>
//                     )}
//                   </SummaryRow>
//                   <SummaryRow label="Members">
//                     <span className="tabular-nums">{entries.length} registered</span>
//                   </SummaryRow>
//                   {urgency && (
//                     <SummaryRow label="Urgency">
//                       <Dot className={urgency.dot} />
//                       {urgency.label}
//                     </SummaryRow>
//                   )}
//                   {registered && <SummaryRow label="Registered">{registered}</SummaryRow>}
//                 </dl>
//               </section>

//               {/* Aid classification */}
//               <section className="border-t border-border/50 pt-4">
//                 <div className="px-5">
//                   <SectionHeading
//                     icon={Tags}
//                     aside={selected.length ? `${selected.length} selected` : "None selected"}
//                   >
//                     Aid classification
//                   </SectionHeading>
//                 </div>

//                 <div
//                   role="group"
//                   aria-label="Aid classification"
//                   className="divide-y divide-border/40 border-t border-border/40"
//                 >
//                   {CLASSIFICATION_OPTIONS.map((opt) => {
//                     const Icon = opt.icon;
//                     const isOn = selected.includes(opt.id);
//                     const assigned = assignments[opt.id]?.length ?? 0;
//                     const subtitle = String(t(opt.subtitleKey, { defaultValue: opt.defaultSubtitle }));
//                     const eligible = entries.filter(({ member }) => isEligible(opt.id, member));

//                     return (
//                       <div
//                         key={opt.id}
//                         ref={(el) => {
//                           rowRefs.current[opt.id] = el;
//                         }}
//                         className={cn("transition-colors duration-200", isOn && "bg-primary/[0.04]")}
//                       >
//                         {/* Full-bleed row: presses with a background tint, not a scale */}
//                         <button
//                           type="button"
//                           role="checkbox"
//                           aria-checked={isOn}
//                           aria-controls={`fv-members-${opt.id}`}
//                           onClick={() => toggleCategory(opt.id)}
//                           className="fv-tap flex min-h-[64px] w-full items-center gap-3 px-5 py-3 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/70 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-muted/30 active:bg-muted/50"
//                         >
//                           {/* The tile lights up in the category colour once it is chosen */}
//                           <span
//                             className={cn(
//                               "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-colors duration-200",
//                               isOn ? opt.bg : "border-border/50 bg-muted/40"
//                             )}
//                           >
//                             <Icon
//                               className={cn(
//                                 "h-4 w-4 transition-colors duration-200",
//                                 isOn ? opt.color : "text-muted-foreground"
//                               )}
//                               aria-hidden="true"
//                             />
//                           </span>
//                           <span className="min-w-0 flex-1">
//                             {/* The count sits beside the title, so it appearing never re-wraps the subtitle */}
//                             <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
//                               <span className="text-sm font-medium text-foreground">{titleById[opt.id]}</span>
//                               {isOn && (
//                                 <span className="fv-rise rounded-full border border-border/50 px-2 py-0.5 text-[11px] leading-none tabular-nums text-muted-foreground">
//                                   {assigned ? `${assigned} assigned` : "No members"}
//                                 </span>
//                               )}
//                             </span>
//                             <span className="mt-0.5 block text-xs leading-snug text-muted-foreground">
//                               {subtitle}
//                             </span>
//                           </span>
//                           <Tick on={isOn} round />
//                         </button>

//                         {/* Members — a branch off the tile, like a timeline */}
//                         <div id={`fv-members-${opt.id}`} className="fv-collapse" data-open={isOn}>
//                           <div>
//                             <div className="relative pb-4 pl-[4.25rem] pr-5 before:absolute before:bottom-6 before:left-[2.375rem] before:top-0 before:w-px before:bg-border/60">
//                               <p className="mb-2 text-xs text-muted-foreground">
//                                 {opt.id === "orphan" ? "Select the orphaned members" : "Assign family members"}
//                               </p>
//                               {entries.length === 0 ? (
//                                 <p className="text-xs italic text-muted-foreground">
//                                   No members registered in this family yet.
//                                 </p>
//                               ) : eligible.length === 0 ? (
//                                 <p className="text-xs italic text-muted-foreground">
//                                   No eligible members for this category.
//                                 </p>
//                               ) : (
//                                 <ul className="space-y-1.5">
//                                   {eligible.map(({ member, key }) => {
//                                     const owner = lockedBy[key];
//                                     const lockedLabel =
//                                       owner && owner !== opt.id
//                                         ? `In ${titleById[owner] ?? "another category"}`
//                                         : undefined;
//                                     return (
//                                       <li key={key}>
//                                         <MemberOption
//                                           member={member}
//                                           checked={assignments[opt.id]?.includes(key) ?? false}
//                                           lockedLabel={lockedLabel}
//                                           onToggle={() => toggleMember(opt.id, key)}
//                                         />
//                                       </li>
//                                     );
//                                   })}
//                                 </ul>
//                               )}
//                             </div>
//                           </div>
//                         </div>
//                       </div>
//                     );
//                   })}
//                 </div>
//               </section>

//               {/* Changes — what Save / Verify will do */}
//               <section className="border-t border-border/50 px-5 py-4">
//                 <SectionHeading icon={History} aside={changes.length ? String(changes.length) : undefined}>
//                   Changes
//                 </SectionHeading>
//                 {changes.length === 0 ? (
//                   <p className="text-xs leading-relaxed text-muted-foreground">
//                     No changes yet. Adjust the categories above to enable saving.
//                   </p>
//                 ) : (
//                   <ol className="relative space-y-3">
//                     <span aria-hidden="true" className="absolute bottom-2 left-[3px] top-2 w-px bg-border/60" />
//                     {changes.map((c) => (
//                       <li key={c.id} className="fv-rise relative pl-5">
//                         <span
//                           aria-hidden="true"
//                           className={cn(
//                             "absolute left-0 top-[7px] h-[7px] w-[7px] rounded-full ring-4 ring-card",
//                             TONE_DOT[c.tone]
//                           )}
//                         />
//                         <p className="text-[13px] font-medium text-foreground">{c.title}</p>
//                         {c.detail && <p className="mt-0.5 truncate text-xs text-muted-foreground">{c.detail}</p>}
//                       </li>
//                     ))}
//                   </ol>
//                 )}
//               </section>
//             </div>

//             {/* ── Mobile dock ── */}
//             <ActionBar
//               placement="dock"
//               label={primaryLabel}
//               busyLabel={busyLabel}
//               cancelLabel={cancelLabel}
//               disabled={!canSubmit}
//               submitting={isSubmitting}
//               describedBy={isIncomplete ? HEAD_WARNING_ID : undefined}
//               onConfirm={handleConfirm}
//               onCancel={() => handleOpenChange(false)}
//             />
//           </DialogPrimitive.Content>
//         </DialogPrimitive.Portal>
//       </DialogPrimitive.Root>
//     </>
//   );
// };

// export default FamilyVerificationModal1;

// import React, { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import { useTranslation } from "react-i18next";
// import { useQueryClient } from "@tanstack/react-query";
// import * as DialogPrimitive from "@radix-ui/react-dialog";
// import {
//   Accessibility,
//   AlertCircle,
//   Baby,
//   Check,
//   ClipboardList,
//   Heart,
//   History,
//   Home,
//   Loader2,
//   Lock,
//   Tags,
//   User,
//   X,
//   type LucideIcon,
// } from "lucide-react";
// import type { Family } from "@/types/api";
// import { familyApi } from "@/services/api.service";
// import { useToast } from "@/hooks/use-toast";
// import { cn } from "@/lib/utils";
// import { isFamilyIncomplete } from "@/utils/familyStatus";

// export interface FamilyVerificationModalProps {
//   family: Family | null;
//   open: boolean;
//   onOpenChange: (open: boolean) => void;
//   onSuccess?: (updatedFamily?: Family) => void;
// }

// export const SheetHandle = ({ onClose }: { onClose?: () => void }) => {
//   const handleRef = useRef<HTMLDivElement>(null);

//   useEffect(() => {
//     const el = handleRef.current;
//     if (!el || !onClose) return;

//     let startY = 0;
//     let currentY = 0;
//     let dragging = false;
//     let sheetEl: HTMLElement | null = null;
//     let closeTimer: number | undefined;
//     let resetTimer: number | undefined;

//     const findSheetEl = () =>
//       (el.closest("[role='dialog'], [role='alertdialog'], [class*='SheetContent']") as HTMLElement) ||
//       el.parentElement;

//     const handleStart = (clientY: number) => {
//       window.clearTimeout(closeTimer);
//       window.clearTimeout(resetTimer);
//       startY = clientY;
//       currentY = clientY;
//       dragging = true;
//       sheetEl = findSheetEl();
//       if (sheetEl) sheetEl.style.transition = "none";
//     };

//     const handleMove = (clientY: number) => {
//       if (!dragging || !sheetEl) return;
//       currentY = clientY;
//       const dy = Math.max(0, currentY - startY);
//       sheetEl.style.transform = `translate3d(0, ${dy}px, 0)`;
//     };

//     const handleEnd = () => {
//       if (!dragging || !sheetEl) return;
//       dragging = false;
//       const target = sheetEl;
//       const dy = Math.max(0, currentY - startY);
//       const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
//       if (reducedMotion) {
//         if (dy > 120) {
//           onClose();
//         } else {
//           target.style.transform = "";
//           target.style.transition = "";
//         }
//         return;
//       }

//       target.style.transition = "transform 220ms cubic-bezier(0.32, 0.72, 0, 1)";
//       if (dy > 120) {
//         target.style.transform = "translate3d(0, 100%, 0)";
//         closeTimer = window.setTimeout(onClose, 200);
//       } else {
//         target.style.transform = "translate3d(0, 0, 0)";
//         resetTimer = window.setTimeout(() => {
//           target.style.transform = "";
//           target.style.transition = "";
//         }, 230);
//       }
//     };

//     const onTouchStart = (e: TouchEvent) => handleStart(e.touches[0].clientY);
//     const onTouchMove = (e: TouchEvent) => handleMove(e.touches[0].clientY);
//     const onTouchEnd = () => handleEnd();

//     let onMouseMove: ((ev: MouseEvent) => void) | null = null;
//     let onMouseUp: (() => void) | null = null;

//     const onMouseDown = (e: MouseEvent) => {
//       handleStart(e.clientY);
//       onMouseMove = (ev: MouseEvent) => handleMove(ev.clientY);
//       onMouseUp = () => {
//         handleEnd();
//         if (onMouseMove) window.removeEventListener("mousemove", onMouseMove);
//         if (onMouseUp) window.removeEventListener("mouseup", onMouseUp);
//         onMouseMove = null;
//         onMouseUp = null;
//       };
//       window.addEventListener("mousemove", onMouseMove);
//       window.addEventListener("mouseup", onMouseUp);
//     };

//     el.addEventListener("touchstart", onTouchStart, { passive: true });
//     el.addEventListener("touchmove", onTouchMove, { passive: true });
//     el.addEventListener("touchend", onTouchEnd);
//     el.addEventListener("touchcancel", onTouchEnd);
//     el.addEventListener("mousedown", onMouseDown);

//     return () => {
//       window.clearTimeout(closeTimer);
//       window.clearTimeout(resetTimer);
//       if (onMouseMove) window.removeEventListener("mousemove", onMouseMove);
//       if (onMouseUp) window.removeEventListener("mouseup", onMouseUp);
//       el.removeEventListener("touchstart", onTouchStart);
//       el.removeEventListener("touchmove", onTouchMove);
//       el.removeEventListener("touchend", onTouchEnd);
//       el.removeEventListener("touchcancel", onTouchEnd);
//       el.removeEventListener("mousedown", onMouseDown);
//     };
//   }, [onClose]);

//   return (
//     <div
//       ref={handleRef}
//       className="flex justify-center items-center pt-3 pb-2 cursor-grab active:cursor-grabbing touch-none select-none sm:hidden"
//       aria-label="Drag to close"
//     >
//       <div className="w-12 h-1.5 rounded-full bg-muted-foreground/30 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-muted-foreground/50 transition-colors duration-150" />
//     </div>
//   );
// };

// export const CLASSIFICATION_OPTIONS = [
//   {
//     id: "orphan",
//     titleKey: "dashboard.classifications.orphan",
//     defaultTitle: "Orphan Family",
//     subtitleKey: "dashboard.classifications.orphanDesc",
//     defaultSubtitle: "Families with orphaned children requiring aid",
//     icon: Baby,
//     color: "text-blue-500",
//     bg: "bg-blue-500/10 border-blue-500/20",
//   },
//   {
//     id: "disabled_disease",
//     titleKey: "dashboard.classifications.disabled_disease",
//     defaultTitle: "Disabled / Illness",
//     subtitleKey: "dashboard.classifications.disabledDiseaseDesc",
//     defaultSubtitle: "Family head or member living with chronic illness or disability",
//     icon: Heart,
//     color: "text-pink-500",
//     bg: "bg-pink-500/10 border-pink-500/20",
//   },
//   {
//     id: "old_age",
//     titleKey: "dashboard.classifications.old_age",
//     defaultTitle: "Elderly Head",
//     subtitleKey: "dashboard.classifications.oldAgeDesc",
//     defaultSubtitle: "Senior citizen household without primary earner",
//     icon: Accessibility,
//     color: "text-purple-500",
//     bg: "bg-purple-500/10 border-purple-500/20",
//   },
//   {
//     id: "single_mother",
//     titleKey: "dashboard.classifications.single_mother",
//     defaultTitle: "Single Mother",
//     subtitleKey: "dashboard.classifications.singleMotherDesc",
//     defaultSubtitle: "Single mother leading household needing support",
//     icon: Home,
//     color: "text-amber-500",
//     bg: "bg-amber-500/10 border-amber-500/20",
//   },
// ] as const;

// /* ─── Types & helpers ──────────────────────────────────────────────────── */

// type MemberLike = Record<string, any>;
// interface MemberEntry {
//   member: MemberLike;
//   key: string;
// }
// interface Snapshot {
//   selected: string[];
//   assignments: Record<string, string[]>;
// }
// type ChangeTone = "verify" | "add" | "update" | "remove";
// interface Change {
//   id: string;
//   tone: ChangeTone;
//   title: string;
//   detail?: string;
// }

// const EASE_OUT = "cubic-bezier(0.23, 1, 0.32, 1)";
// const EASE_DRAWER = "cubic-bezier(0.32, 0.72, 0, 1)";
// const HEAD_WARNING_ID = "fv-head-warning";

// const STATUS_CFG: Record<string, { label: string; dot: string }> = {
//   verified: { label: "Verified", dot: "bg-emerald-500" },
//   pending: { label: "Pending review", dot: "bg-amber-500" },
//   incomplete: { label: "Incomplete", dot: "bg-destructive" },
// };

// const URGENCY_CFG: Record<string, { label: string; dot: string }> = {
//   critical: { label: "Critical", dot: "bg-rose-500" },
//   high: { label: "High", dot: "bg-orange-500" },
//   medium: { label: "Medium", dot: "bg-amber-500" },
//   low: { label: "Low", dot: "bg-emerald-500" },
// };

// const TONE_DOT: Record<ChangeTone, string> = {
//   verify: "bg-primary",
//   add: "bg-emerald-500",
//   update: "bg-amber-500",
//   remove: "bg-destructive",
// };

// // Same id strategy the payload has always used, so assignments stay compatible.
// const memberKey = (m: MemberLike, idx: number): string =>
//   m?._id || m?.id || m?.fullName || `__idx_${idx}`;

// const isEligible = (categoryId: string, m: MemberLike): boolean => {
//   if (categoryId === "orphan") return m.ageGroup === "child" || m.ageGroup === "teen" || !!m.isOrphan;
//   if (categoryId === "single_mother" || categoryId === "old_age") return m.ageGroup === "adult";
//   return true;
// };

// const sameSet = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x));

// // Tiny cubic-bezier solver, so the one scripted motion (the scroll that follows an expanding
// // list) rides exactly the same curve as the CSS height transition it is chasing.
// const makeBezier = (x1: number, y1: number, x2: number, y2: number) => {
//   const cx = 3 * x1;
//   const bx = 3 * (x2 - x1) - cx;
//   const ax = 1 - cx - bx;
//   const cy = 3 * y1;
//   const by = 3 * (y2 - y1) - cy;
//   const ay = 1 - cy - by;
//   const sx = (t: number) => ((ax * t + bx) * t + cx) * t;
//   const sy = (t: number) => ((ay * t + by) * t + cy) * t;
//   const dx = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
//   return (x: number) => {
//     if (x <= 0) return 0;
//     if (x >= 1) return 1;
//     let lo = 0;
//     let hi = 1;
//     let t = x;
//     for (let i = 0; i < 12; i++) {
//       const err = sx(t) - x;
//       if (Math.abs(err) < 1e-4) break;
//       if (err > 0) hi = t;
//       else lo = t;
//       const d = dx(t);
//       const next = Math.abs(d) > 1e-6 ? t - err / d : (lo + hi) / 2;
//       t = next > lo && next < hi ? next : (lo + hi) / 2;
//     }
//     return sy(t);
//   };
// };
// const easeDrawer = makeBezier(0.32, 0.72, 0, 1);

// const stagger = (i: number) => ({ "--fv-i": Math.min(i, 6) }) as React.CSSProperties;

// const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// const formatDate = (value?: string | null) => {
//   if (!value) return null;
//   const d = new Date(value);
//   return Number.isNaN(d.getTime())
//     ? null
//     : d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
// };

// const buildSnapshot = (family: Family | null): Snapshot => {
//   if (!family) return { selected: [], assignments: {} };
//   const existing = Array.isArray(family.familyClassification)
//     ? (family.familyClassification as string[]).filter(Boolean)
//     : [];
//   const assignments: Record<string, string[]> = {};
//   const fromMembers = new Set<string>();
//   ((family.members || []) as MemberLike[]).forEach((m, idx) => {
//     const cls = m.memberClassification;
//     if (!cls) return;
//     fromMembers.add(cls);
//     if (!assignments[cls]) assignments[cls] = [];
//     assignments[cls].push(memberKey(m, idx));
//   });
//   // Merge both sources so the person sees the complete picture
//   return { selected: Array.from(new Set([...existing, ...fromMembers])), assignments };
// };

// const getHeadName = (family: Family, entries: MemberEntry[]): string | null => {
//   const raw = (family as any).familyHead;
//   if (typeof raw === "string" && raw.trim()) return raw.trim();
//   if (raw && typeof raw === "object" && typeof raw.fullName === "string") return raw.fullName;
//   const flagged = entries.find(({ member }) => member.isFamilyHead || member.isHead);
//   return flagged ? (flagged.member.fullName as string) : null;
// };

// /* ─── Motion ───────────────────────────────────────────────────────────────
//    All durations/curves live here so the whole component moves as one.
//    • Keyframes (not transitions) for open/close: Radix waits for them before unmounting.
//    • Sheet keyframes leave out the resting value on purpose: the exit starts from
//      wherever the drag left the sheet, so a flick-to-dismiss never jumps back first.
//    • Exit is faster than enter. Reduced motion keeps fades, drops movement.
//    • Full-bleed rows press with a background tint, contained cards press with a scale
//      (a scaled edge-to-edge row just shifts its content a couple of pixels sideways).
//    • The header glow is a masked tint, not a gradient: the mask owns the falloff, so it
//      fades to nothing well before the header's bottom edge and never reaches the body.
//    • A category's member list opens in two layers that overlap on purpose: the box grows on the
//      drawer curve while each item fades/rises on its own short transition, staggered 40ms apart,
//      with NO container-level fade (the old 40ms-delayed fade made the content arrive after the
//      space had already opened, which read as lag). Items use transitions, not keyframes, so a
//      second tap mid-open retargets from where it is instead of restarting. */
// const FV_CSS = `
// .fv-panel,.fv-overlay{--fv-ease-out:cubic-bezier(.23,1,.32,1);--fv-ease-drawer:cubic-bezier(.32,.72,0,1)}

// .fv-overlay[data-state=open]{animation:fv-fade-in 200ms var(--fv-ease-out)}
// .fv-overlay[data-state=closed]{animation:fv-fade-out 160ms var(--fv-ease-out) forwards}

// .fv-panel[data-state=open]{animation:fv-sheet-in 320ms var(--fv-ease-drawer)}
// .fv-panel[data-state=closed]{animation:fv-sheet-out 220ms var(--fv-ease-out) forwards}
// @media (min-width:640px){
//   .fv-panel[data-state=open]{animation:fv-drawer-in 280ms var(--fv-ease-drawer)}
//   .fv-panel[data-state=closed]{animation:fv-drawer-out 180ms var(--fv-ease-out) forwards}
// }

// @keyframes fv-fade-in{from{opacity:0}}
// @keyframes fv-fade-out{to{opacity:0}}
// @keyframes fv-sheet-in{from{transform:translate3d(0,100%,0)}}
// @keyframes fv-sheet-out{to{transform:translate3d(0,100%,0)}}
// @keyframes fv-drawer-in{from{opacity:0;transform:translate3d(28px,0,0)}}
// @keyframes fv-drawer-out{to{opacity:0;transform:translate3d(20px,0,0)}}
// @keyframes fv-rise{from{opacity:0;transform:translate3d(0,4px,0)}}

// .fv-glow{
//   -webkit-mask-image:radial-gradient(120% 105% at 0% 0%,#000 0%,rgba(0,0,0,.55) 24%,rgba(0,0,0,.2) 46%,transparent 70%);
//   mask-image:radial-gradient(120% 105% at 0% 0%,#000 0%,rgba(0,0,0,.55) 24%,rgba(0,0,0,.2) 46%,transparent 70%);
// }

// .fv-press,.fv-press-row,.fv-tap{-webkit-tap-highlight-color:transparent;touch-action:manipulation}
// .fv-press{transition:transform 140ms var(--fv-ease-out),background-color 160ms ease,border-color 160ms ease,color 160ms ease,opacity 160ms ease}
// .fv-press:active:not(:disabled){transform:scale(.97)}
// .fv-press-row{transition:transform 140ms var(--fv-ease-out),background-color 160ms ease,border-color 160ms ease}
// .fv-press-row:active:not(:disabled){transform:scale(.98)}

// .fv-collapse{display:grid;grid-template-rows:0fr;visibility:hidden;transition:grid-template-rows 220ms var(--fv-ease-drawer),visibility 0s linear 220ms}
// .fv-collapse[data-open=true]{grid-template-rows:1fr;visibility:visible;transition:grid-template-rows 320ms var(--fv-ease-drawer),visibility 0s}
// .fv-collapse>div{min-height:0;overflow:hidden}

// .fv-item{opacity:0;transform:translate3d(0,6px,0);transition:opacity 110ms ease-out,transform 160ms var(--fv-ease-out)}
// .fv-collapse[data-open=true] .fv-item{opacity:1;transform:none;transition:opacity 200ms ease-out calc(var(--fv-i,0)*40ms + 30ms),transform 300ms var(--fv-ease-out) calc(var(--fv-i,0)*40ms + 30ms)}

// .fv-rise{animation:fv-rise 200ms var(--fv-ease-out) both}

// @media (prefers-reduced-motion:reduce){
//   .fv-overlay[data-state=open],.fv-panel[data-state=open]{animation:fv-fade-in 140ms linear}
//   .fv-overlay[data-state=closed],.fv-panel[data-state=closed]{animation:fv-fade-out 120ms linear forwards}
//   .fv-collapse{transition:visibility 0s linear 120ms}
//   .fv-collapse[data-open=true]{transition:visibility 0s}
//   .fv-item{transform:none;transition:opacity 120ms linear}
//   .fv-collapse[data-open=true] .fv-item{transition:opacity 120ms linear}
//   .fv-press:active:not(:disabled),.fv-press-row:active:not(:disabled){transform:none}
//   .fv-rise{animation:fv-fade-in 120ms linear both}
// }
// `;

// /* ─── Small presentational pieces ──────────────────────────────────────── */

// const SectionHeading = ({
//   icon: Icon,
//   children,
//   aside,
// }: {
//   icon: LucideIcon;
//   children: React.ReactNode;
//   aside?: React.ReactNode;
// }) => (
//   <div className="mb-2 flex items-center justify-between gap-3">
//     <h3 className="flex items-center gap-2 text-[13px] font-medium text-foreground/90">
//       <Icon className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
//       {children}
//     </h3>
//     {aside ? <span className="text-xs tabular-nums text-muted-foreground">{aside}</span> : null}
//   </div>
// );

// const Dot = ({ className }: { className: string }) => (
//   <span aria-hidden="true" className={cn("h-1.5 w-1.5 shrink-0 rounded-full", className)} />
// );

// const SummaryRow = ({ label, children }: { label: string; children: React.ReactNode }) => (
//   <div className="flex min-h-[32px] items-center justify-between gap-4 text-[13px]">
//     <dt className="shrink-0 text-muted-foreground">{label}</dt>
//     <dd className="flex min-w-0 items-center justify-end gap-2 text-right font-medium text-foreground">
//       {children}
//     </dd>
//   </div>
// );

// const Tick = ({ on, round = false }: { on: boolean; round?: boolean }) => (
//   <span
//     aria-hidden="true"
//     className={cn(
//       "flex shrink-0 items-center justify-center border transition-[background-color,border-color] duration-150",
//       round ? "h-[22px] w-[22px] rounded-full" : "h-[18px] w-[18px] rounded-md",
//       on ? "border-primary bg-primary text-primary-foreground" : "border-border"
//     )}
//   >
//     <Check
//       className={cn(
//         "stroke-[3] transition-[opacity,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none",
//         round ? "h-3.5 w-3.5" : "h-3 w-3",
//         on ? "scale-100 opacity-100" : "scale-75 opacity-0"
//       )}
//     />
//   </span>
// );

// interface MemberOptionProps {
//   member: MemberLike;
//   checked: boolean;
//   lockedLabel?: string;
//   onToggle: () => void;
// }

// const MemberOption = ({ member, checked, lockedLabel, onToggle }: MemberOptionProps) => {
//   const locked = Boolean(lockedLabel);
//   const relation = member.relationshipToHead || member.ageGroup;
//   const age = member.age ? `${member.age} yrs` : null;
//   const meta = [relation ? cap(String(relation)) : null, age].filter(Boolean).join(", ");

//   return (
//     <button
//       type="button"
//       role="checkbox"
//       aria-checked={checked}
//       disabled={locked}
//       onClick={onToggle}
//       className={cn(
//         "fv-press-row flex min-h-[48px] w-full items-center gap-2.5 rounded-xl border px-2.5 py-2 text-left",
//         "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/70 disabled:cursor-not-allowed",
//         checked
//           ? "border-primary/35 bg-primary/10"
//           : locked
//             ? "border-border/30 bg-muted/20"
//             : "border-border/50 bg-background/40 [@media(hover:hover)_and_(pointer:fine)]:hover:enabled:bg-muted/40"
//       )}
//     >
//       <span
//         className={cn(
//           "flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted/50",
//           locked && "opacity-60"
//         )}
//       >
//         {member.photoUrl ? (
//           <img
//             src={member.photoUrl}
//             alt=""
//             decoding="async"
//             className="h-full w-full object-cover"
//           />
//         ) : (
//           <User className="h-4 w-4 text-muted-foreground/70" aria-hidden="true" />
//         )}
//       </span>
//       <span className="min-w-0 flex-1">
//         <span
//           className={cn(
//             "block truncate text-[13px] font-medium",
//             locked ? "text-foreground/70" : "text-foreground"
//           )}
//         >
//           {member.fullName}
//         </span>
//         {(lockedLabel || meta) && (
//           <span className="block truncate text-[11px] text-muted-foreground">{lockedLabel || meta}</span>
//         )}
//       </span>
//       {locked ? (
//         <span
//           aria-hidden="true"
//           className="flex h-[18px] w-[18px] shrink-0 items-center justify-center text-muted-foreground/70"
//         >
//           <Lock className="h-3.5 w-3.5" />
//         </span>
//       ) : (
//         <Tick on={checked} />
//       )}
//     </button>
//   );
// };

// interface ActionBarProps {
//   placement: "top" | "dock";
//   label: string;
//   busyLabel: string;
//   cancelLabel: string;
//   disabled: boolean;
//   submitting: boolean;
//   describedBy?: string;
//   onConfirm: () => void;
//   onCancel: () => void;
// }

// /* Rendered twice (header on desktop, dock on mobile); CSS hides the inactive one,
//    so it is never in the tab order or the accessibility tree. */
// const ActionBar = ({
//   placement,
//   label,
//   busyLabel,
//   cancelLabel,
//   disabled,
//   submitting,
//   describedBy,
//   onConfirm,
//   onCancel,
// }: ActionBarProps) => {
//   const focusRing =
//     "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card";

//   const primary = (
//     <button
//       type="button"
//       onClick={onConfirm}
//       disabled={disabled || submitting}
//       aria-busy={submitting}
//       aria-describedby={describedBy}
//       className={cn(
//         "fv-press inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground sm:h-10",
//         "shadow-[inset_0_1px_0_0_rgba(255,255,255,0.18)] disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground disabled:shadow-none",
//         "[@media(hover:hover)_and_(pointer:fine)]:hover:enabled:bg-primary/90",
//         focusRing,
//         placement === "dock" ? "flex-[1.4]" : "flex-1"
//       )}
//     >
//       {submitting ? (
//         <Loader2 className="h-4 w-4 animate-spin [animation-duration:700ms]" aria-hidden="true" />
//       ) : null}
//       {submitting ? busyLabel : label}
//     </button>
//   );

//   const cancel = (
//     <button
//       type="button"
//       onClick={onCancel}
//       disabled={submitting}
//       className={cn(
//         "fv-press inline-flex h-11 flex-1 items-center justify-center rounded-xl border border-border/60 px-4 text-sm font-medium text-muted-foreground sm:h-10",
//         "disabled:cursor-not-allowed disabled:opacity-50",
//         "[@media(hover:hover)_and_(pointer:fine)]:hover:enabled:bg-muted/40 [@media(hover:hover)_and_(pointer:fine)]:hover:enabled:text-foreground",
//         focusRing
//       )}
//     >
//       {cancelLabel}
//     </button>
//   );

//   return placement === "top" ? (
//     <div className="hidden gap-2 px-5 pb-4 sm:flex">
//       {primary}
//       {cancel}
//     </div>
//   ) : (
//     <div className="flex gap-2 border-t border-border/50 bg-card px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:hidden">
//       {cancel}
//       {primary}
//     </div>
//   );
// };

// /* ─── Category row ─────────────────────────────────────────────────────────
//    Memoised on purpose: opening "Orphan" re-renders only the Orphan row, not the whole panel,
//    so the commit that starts the animation stays far under a frame (this matters most in dev
//    builds / StrictMode, where a full-panel render is several times slower).
//    The member list is always mounted (just collapsed), so its natural height is known up front
//    and its avatars are already decoded by the time it opens. */

// type ClassificationOption = (typeof CLASSIFICATION_OPTIONS)[number];

// interface CategoryRowProps {
//   opt: ClassificationOption;
//   isOn: boolean;
//   assignedKeys: string[] | undefined;
//   entries: MemberEntry[];
//   lockedBy: Record<string, string>;
//   titleById: Record<string, string>;
//   onToggleCategory: (id: string, wasOn: boolean) => void;
//   onToggleMember: (categoryId: string, key: string) => void;
//   onReveal: (row: HTMLElement, extraHeight: number) => void;
// }

// // lockedBy is rebuilt on every assignment change; only re-render when a member THIS row lists moved.
// const rowPropsEqual = (a: CategoryRowProps, b: CategoryRowProps) =>
//   a.opt === b.opt &&
//   a.isOn === b.isOn &&
//   a.assignedKeys === b.assignedKeys &&
//   a.entries === b.entries &&
//   a.titleById === b.titleById &&
//   a.onToggleCategory === b.onToggleCategory &&
//   a.onToggleMember === b.onToggleMember &&
//   a.onReveal === b.onReveal &&
//   (a.lockedBy === b.lockedBy || a.entries.every(({ key }) => a.lockedBy[key] === b.lockedBy[key]));

// const CategoryRow = memo(function CategoryRow({
//   opt,
//   isOn,
//   assignedKeys,
//   entries,
//   lockedBy,
//   titleById,
//   onToggleCategory,
//   onToggleMember,
//   onReveal,
// }: CategoryRowProps) {
//   const { t } = useTranslation();
//   const rowRef = useRef<HTMLDivElement>(null);
//   const innerRef = useRef<HTMLDivElement>(null);
//   const Icon = opt.icon;
//   const assigned = assignedKeys?.length ?? 0;
//   const subtitle = String(t(opt.subtitleKey, { defaultValue: opt.defaultSubtitle }));
//   const eligible = useMemo(
//     () => entries.filter(({ member }) => isEligible(opt.id, member)),
//     [entries, opt.id]
//   );

//   const handleToggle = () => {
//     // Measure before the state change: the list is already laid out at its full height inside
//     // the clipped box, so we know where the row's bottom edge is going to end up.
//     if (!isOn && rowRef.current && innerRef.current) {
//       const visible = innerRef.current.getBoundingClientRect().height;
//       onReveal(rowRef.current, Math.max(0, innerRef.current.scrollHeight - visible));
//     }
//     onToggleCategory(opt.id, isOn);
//   };

//   return (
//     <div ref={rowRef} className={cn("transition-colors duration-200", isOn && "bg-primary/[0.04]")}>
//       {/* Full-bleed row: presses with a background tint, not a scale */}
//       <button
//         type="button"
//         role="checkbox"
//         aria-checked={isOn}
//         aria-controls={`fv-members-${opt.id}`}
//         onClick={handleToggle}
//         className="fv-tap flex min-h-[64px] w-full items-center gap-3 px-5 py-3 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/70 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-muted/30 active:bg-muted/50"
//       >
//         {/* The tile lights up in the category colour once it is chosen */}
//         <span
//           className={cn(
//             "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-colors duration-200",
//             isOn ? opt.bg : "border-border/50 bg-muted/40"
//           )}
//         >
//           <Icon
//             className={cn("h-4 w-4 transition-colors duration-200", isOn ? opt.color : "text-muted-foreground")}
//             aria-hidden="true"
//           />
//         </span>
//         <span className="min-w-0 flex-1">
//           {/* The count sits beside the title, so it appearing never re-wraps the subtitle */}
//           <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
//             <span className="text-sm font-medium text-foreground">{titleById[opt.id]}</span>
//             {isOn && (
//               <span className="fv-rise rounded-full border border-border/50 px-2 py-0.5 text-[11px] leading-none tabular-nums text-muted-foreground">
//                 {assigned ? `${assigned} assigned` : "No members"}
//               </span>
//             )}
//           </span>
//           <span className="mt-0.5 block text-xs leading-snug text-muted-foreground">{subtitle}</span>
//         </span>
//         <Tick on={isOn} round />
//       </button>

//       {/* Members — a branch off the tile, like a timeline */}
//       <div id={`fv-members-${opt.id}`} className="fv-collapse" data-open={isOn}>
//         <div ref={innerRef}>
//           <div className="relative pb-4 pl-[4.25rem] pr-5 before:absolute before:bottom-6 before:left-[2.375rem] before:top-0 before:w-px before:bg-border/60">
//             <p className="fv-item mb-2 text-xs text-muted-foreground" style={stagger(0)}>
//               {opt.id === "orphan" ? "Select the orphaned members" : "Assign family members"}
//             </p>
//             {entries.length === 0 ? (
//               <p className="fv-item text-xs italic text-muted-foreground" style={stagger(1)}>
//                 No members registered in this family yet.
//               </p>
//             ) : eligible.length === 0 ? (
//               <p className="fv-item text-xs italic text-muted-foreground" style={stagger(1)}>
//                 No eligible members for this category.
//               </p>
//             ) : (
//               <ul className="space-y-1.5">
//                 {eligible.map(({ member, key }, idx) => {
//                   const owner = lockedBy[key];
//                   const lockedLabel =
//                     owner && owner !== opt.id ? `In ${titleById[owner] ?? "another category"}` : undefined;
//                   return (
//                     <li key={key} className="fv-item" style={stagger(idx + 1)}>
//                       <MemberOption
//                         member={member}
//                         checked={assignedKeys?.includes(key) ?? false}
//                         lockedLabel={lockedLabel}
//                         onToggle={() => onToggleMember(opt.id, key)}
//                       />
//                     </li>
//                   );
//                 })}
//               </ul>
//             )}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }, rowPropsEqual);

// /* ─── Component ────────────────────────────────────────────────────────── */

// export const FamilyVerificationModal1: React.FC<FamilyVerificationModalProps> = ({
//   family,
//   open,
//   onOpenChange,
//   onSuccess,
// }) => {
//   const { t } = useTranslation();
//   const { toast } = useToast();
//   const queryClient = useQueryClient();
//   const navigate = useNavigate();

//   const panelRef = useRef<HTMLDivElement>(null);
//   const overlayRef = useRef<HTMLDivElement>(null);
//   const scrollerRef = useRef<HTMLDivElement>(null);
//   const stopScroll = useRef<(() => void) | null>(null);
//   const drag = useRef({ active: false, id: -1, startY: 0, startT: 0, dy: 0, h: 0 });

//   const [selected, setSelected] = useState<string[]>([]);
//   const [assignments, setAssignments] = useState<Record<string, string[]>>({});
//   const [isSubmitting, setIsSubmitting] = useState(false);

//   const entries = useMemo<MemberEntry[]>(
//     () =>
//       ((family?.members ?? []) as MemberLike[]).map((member, index) => ({
//         member,
//         key: memberKey(member, index),
//       })),
//     [family?.members]
//   );

//   const keyToName = useMemo(() => {
//     const map: Record<string, string> = {};
//     entries.forEach(({ member, key }) => {
//       map[key] = member.fullName;
//     });
//     return map;
//   }, [entries]);

//   const baseline = useMemo(() => buildSnapshot(family), [family]);
//   const isAlreadyVerified = family?.registrationStatus === "verified";
//   const isIncomplete = family ? isFamilyIncomplete(family) : false;

//   // Seed when the dialog opens (or switches family) — before paint, so nothing flashes.
//   // Deliberately not keyed on the `family` object: a background refetch must not wipe choices.
//   useLayoutEffect(() => {
//     if (!open) return;
//     setSelected(baseline.selected);
//     setAssignments(baseline.assignments);
//     setIsSubmitting(false);
//     // "scrolled" lives on the panel as a data attribute (no state, no re-render per scroll)
//     panelRef.current?.removeAttribute("data-scrolled");
//     if (scrollerRef.current) scrollerRef.current.scrollTop = 0;
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [open, family?._id]);

//   useEffect(() => () => stopScroll.current?.(), []);

//   // member key -> category that already holds them (a member has one classification)
//   const lockedBy = useMemo(() => {
//     const map: Record<string, string> = {};
//     Object.entries(assignments).forEach(([cls, ids]) => {
//       ids.forEach((id) => {
//         map[id] = cls;
//       });
//     });
//     return map;
//   }, [assignments]);

//   const titleById = useMemo(() => {
//     const map: Record<string, string> = {};
//     CLASSIFICATION_OPTIONS.forEach((o) => {
//       map[o.id] = String(t(o.titleKey, { defaultValue: o.defaultTitle }));
//     });
//     return map;
//   }, [t]);

//   // Stable identities, so memoised rows can skip renders they have no reason to do.
//   const onToggleCategory = useCallback((id: string, wasOn: boolean) => {
//     setSelected((prev) => (wasOn ? prev.filter((v) => v !== id) : prev.includes(id) ? prev : [...prev, id]));
//     if (wasOn) {
//       setAssignments((prev) => {
//         const { [id]: _removed, ...rest } = prev;
//         return rest;
//       });
//     }
//   }, []);

//   const onToggleMember = useCallback((categoryId: string, key: string) => {
//     setAssignments((prev) => {
//       const current = prev[categoryId] ?? [];
//       return {
//         ...prev,
//         [categoryId]: current.includes(key) ? current.filter((k) => k !== key) : [...current, key],
//       };
//     });
//   }, []);

//   // Scroll just enough to keep a freshly opened list in view. The target is worked out from the
//   // list's final height at tap time and played on the same curve/duration as the CSS expand,
//   // so the two move together. (A smooth scrollBy fired mid-expand chases a moving target:
//   // the browser clamps it to the half-grown height and the scroll ends short and late.)
//   const onReveal = useCallback((row: HTMLElement, extraHeight: number) => {
//     const scroller = scrollerRef.current;
//     if (!scroller) return;
//     const r = row.getBoundingClientRect();
//     const box = scroller.getBoundingClientRect();
//     const delta = Math.max(0, Math.min(r.bottom + extraHeight - box.bottom + 16, r.top - box.top - 8));
//     if (delta < 1) return;

//     stopScroll.current?.();
//     if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
//       scroller.scrollTop += delta;
//       return;
//     }
//     const from = scroller.scrollTop;
//     const t0 = performance.now();
//     const duration = 320;
//     const ctrl = new AbortController();
//     let raf = 0;
//     const stop = () => {
//       window.cancelAnimationFrame(raf);
//       ctrl.abort();
//       if (stopScroll.current === stop) stopScroll.current = null;
//     };
//     const tick = (now: number) => {
//       const p = Math.min(1, (now - t0) / duration);
//       scroller.scrollTop = from + delta * easeDrawer(p);
//       if (p < 1) raf = window.requestAnimationFrame(tick);
//       else stop();
//     };
//     // Hand control straight back if the person grabs the scroller
//     scroller.addEventListener("wheel", stop, { passive: true, signal: ctrl.signal });
//     scroller.addEventListener("touchstart", stop, { passive: true, signal: ctrl.signal });
//     stopScroll.current = stop;
//     raf = window.requestAnimationFrame(tick);
//   }, []);

//   // What saving will do, derived from the baseline — also drives the dirty state.
//   const changes = useMemo<Change[]>(() => {
//     const list: Change[] = [];
//     if (!isAlreadyVerified) {
//       list.push({
//         id: "verify",
//         tone: "verify",
//         title: "Verify family",
//         detail: "Marks this registration as verified",
//       });
//     }
//     const names = (ids: string[]) =>
//       ids
//         .map((k) => keyToName[k])
//         .filter(Boolean)
//         .join(", ");

//     CLASSIFICATION_OPTIONS.forEach((opt) => {
//       const title = titleById[opt.id];
//       const isOn = selected.includes(opt.id);
//       const wasOn = baseline.selected.includes(opt.id);
//       const nowIds = assignments[opt.id] ?? [];
//       const wasIds = baseline.assignments[opt.id] ?? [];

//       if (isOn && !wasOn) {
//         list.push({ id: opt.id, tone: "add", title: `Add ${title}`, detail: names(nowIds) || "No members assigned" });
//       } else if (!isOn && wasOn) {
//         const was = names(wasIds);
//         list.push({ id: opt.id, tone: "remove", title: `Remove ${title}`, detail: was ? `Unassigns ${was}` : undefined });
//       } else if (isOn && wasOn && !sameSet(nowIds, wasIds)) {
//         list.push({ id: opt.id, tone: "update", title: `Update ${title}`, detail: names(nowIds) || "No members assigned" });
//       }
//     });
//     return list;
//   }, [selected, assignments, baseline, keyToName, isAlreadyVerified, titleById]);

//   const isDirty = changes.some((c) => c.tone !== "verify");

//   if (!family) return null;

//   /* ── Derived (no hooks below this line) ─────────────────────────────── */

//   const canSubmit = !isIncomplete && !isSubmitting && (!isAlreadyVerified || isDirty);
//   const headName = getHeadName(family, entries);
//   const status = STATUS_CFG[String(family.registrationStatus)] ?? STATUS_CFG.pending;
//   const urgency = family.urgencyLevel
//     ? URGENCY_CFG[String(family.urgencyLevel)] ?? URGENCY_CFG.low
//     : null;
//   const registered = formatDate(family.createdAt);
//   const primaryLabel = isAlreadyVerified ? "Save classification" : "Verify family";
//   const busyLabel = isAlreadyVerified ? "Saving…" : "Verifying…";
//   const cancelLabel = String(t("common.cancel", { defaultValue: "Cancel" }));

//   /* ── Handlers ───────────────────────────────────────────────────────── */

//   const handleOpenChange = (next: boolean) => {
//     if (!next && isSubmitting) return; // never close mid-save
//     onOpenChange(next);
//   };

//   // "I heard that" — a small refusal when an outside tap would have thrown away choices
//   const nudge = () => {
//     const el = panelRef.current;
//     if (!el || typeof el.animate !== "function") return;
//     if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
//     el.animate(
//       [{ transform: "scale(1)" }, { transform: "scale(0.985)", offset: 0.4 }, { transform: "scale(1)" }],
//       { duration: 260, easing: EASE_OUT }
//     );
//   };

//   const goAssignHead = () => {
//     onOpenChange(false);
//     navigate(`/dashboard/families/${family._id}/edit`);
//   };

//   const handleConfirm = async () => {
//     if (!canSubmit) return;
//     setIsSubmitting(true);
//     try {
//       const memberClassMap: Record<string, string> = {};
//       Object.entries(assignments).forEach(([cls, ids]) => {
//         ids.forEach((id) => {
//           memberClassMap[id] = cls;
//         });
//       });

//       const membersPayload = entries.map(({ member: m, key }) => ({
//         fullName: m.fullName,
//         gender: m.gender || undefined,
//         ageGroup: m.ageGroup,
//         beneficiaryType: m.beneficiaryType || (m.ageGroup === "adult" ? "adult" : "child"),
//         photoUrl: m.photoUrl || undefined,
//         isOrphan: m.isOrphan || false,
//         orphanType: m.orphanType || "none",
//         memberClassification: memberClassMap[key] !== undefined ? memberClassMap[key] : null,
//       }));

//       const res = await familyApi.update(family._id, {
//         isVerified: true,
//         registrationStatus: "verified",
//         familyClassification: selected,
//         members: membersPayload,
//       });

//       toast({
//         title: String(t("common.success", { defaultValue: "Success" })),
//         description: isAlreadyVerified ? "Classification saved." : "Family verified.",
//       });

//       queryClient.invalidateQueries({ queryKey: ["families"] });
//       queryClient.invalidateQueries({ queryKey: ["family", family._id] });
//       queryClient.invalidateQueries({ queryKey: ["dashboard"] });
//       queryClient.invalidateQueries({ queryKey: ["dashboard", "overview"] });

//       // Stay in the "saving" state while the panel animates out (it resets on the next open)
//       onOpenChange(false);
//       onSuccess?.(res?.data);
//     } catch (error: any) {
//       toast({
//         title: String(t("common.error", { defaultValue: "Error" })),
//         description: error?.response?.data?.message || "Could not update family verification",
//         variant: "destructive",
//       });
//       setIsSubmitting(false);
//     }
//   };

//   /* Drag to dismiss (mobile sheet). Transform is written straight to the node:
//      no state, no re-render, no inherited-variable recalculation per frame. */
//   const onDragStart = (e: React.PointerEvent<HTMLDivElement>) => {
//     const panel = panelRef.current;
//     if (!panel || drag.current.active) return; // ignore a second finger
//     if (e.pointerType === "mouse" && e.button !== 0) return;
//     if (!window.matchMedia("(max-width: 639px)").matches) return;
//     if ((e.target as HTMLElement).closest("button, a, [role='checkbox']")) return;
//     drag.current = {
//       active: true,
//       id: e.pointerId,
//       startY: e.clientY,
//       startT: performance.now(),
//       dy: 0,
//       h: panel.offsetHeight,
//     };
//     e.currentTarget.setPointerCapture(e.pointerId);
//     panel.style.transition = "none";
//   };

//   const onDragMove = (e: React.PointerEvent<HTMLDivElement>) => {
//     const d = drag.current;
//     const panel = panelRef.current;
//     if (!d.active || e.pointerId !== d.id || !panel) return;
//     d.dy = e.clientY - d.startY;
//     // Friction instead of a wall when pulling upwards
//     const y = d.dy >= 0 ? d.dy : -Math.sqrt(-d.dy) * 2;
//     panel.style.transform = `translate3d(0, ${y}px, 0)`;
//     if (overlayRef.current) {
//       overlayRef.current.style.opacity = String(Math.max(0.15, 1 - Math.max(0, d.dy) / d.h));
//     }
//   };

//   const settleDrag = (e: React.PointerEvent<HTMLDivElement>, allowClose: boolean) => {
//     const d = drag.current;
//     if (!d.active || e.pointerId !== d.id) return;
//     d.active = false;
//     const panel = panelRef.current;
//     const overlay = overlayRef.current;
//     if (!panel) return;

//     const velocity = d.dy / Math.max(1, performance.now() - d.startT); // px per ms
//     const shouldClose =
//       allowClose && !isSubmitting && (d.dy > d.h * 0.25 || (velocity > 0.4 && d.dy > 24));

//     if (shouldClose) {
//       onOpenChange(false); // exit keyframes continue from the current offset
//       return;
//     }
//     panel.style.transition = `transform 300ms ${EASE_DRAWER}`;
//     panel.style.transform = "";
//     if (overlay) {
//       overlay.style.transition = `opacity 300ms ${EASE_DRAWER}`;
//       overlay.style.opacity = "";
//     }
//     window.setTimeout(() => {
//       panel.style.transition = "";
//       if (overlay) overlay.style.transition = "";
//     }, 320);
//   };

//   /* ── Render ─────────────────────────────────────────────────────────── */

//   return (
//     <>
//       <style>{FV_CSS}</style>
//       <DialogPrimitive.Root open={open} onOpenChange={handleOpenChange}>
//         <DialogPrimitive.Portal>
//           <DialogPrimitive.Overlay
//             ref={overlayRef}
//             className="fv-overlay fixed inset-0 z-50 bg-black/55 backdrop-blur-[6px]"
//           />
//           <DialogPrimitive.Content
//             ref={panelRef}
//             data-lenis-prevent
//             onOpenAutoFocus={(event) => {
//               event.preventDefault();
//               panelRef.current?.focus({ preventScroll: true });
//             }}
//             onEscapeKeyDown={(event) => {
//               if (isSubmitting) event.preventDefault();
//             }}
//             onPointerDownOutside={(event) => {
//               if (isDirty || isSubmitting) {
//                 event.preventDefault();
//                 nudge();
//               }
//             }}
//             onKeyDown={(event) => {
//               if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
//                 event.preventDefault();
//                 void handleConfirm();
//               }
//             }}
//             className={cn(
//               "fv-panel group/panel fixed z-50 flex flex-col overflow-hidden bg-card text-card-foreground outline-none",
//               // Mobile: bottom sheet
//               "inset-x-0 bottom-0 h-[92svh] rounded-t-[28px] border border-b-0 border-border/60 shadow-[0_-24px_60px_-24px_rgba(0,0,0,0.6)]",
//               // sm+: floating drawer
//               "sm:inset-y-3 sm:left-auto sm:right-3 sm:h-auto sm:w-[440px] sm:max-w-[calc(100vw-1.5rem)] sm:rounded-[28px] sm:border-b sm:shadow-[0_32px_90px_-28px_rgba(0,0,0,0.75)]"
//             )}
//           >
//             {/* ── Header zone: identity + actions.
//                 The glow and the catch-light live INSIDE this box (isolate + -z-10), so they can
//                 never reach the scrolling body. Once content scrolls under the header the glow
//                 settles to half strength and the hairline appears. ── */}
//             <div
//               className="relative isolate shrink-0 border-b border-transparent transition-colors duration-200 group-data-[scrolled=true]/panel:border-border/60"
//             >
//               <div
//                 aria-hidden="true"
//                 className="fv-glow pointer-events-none absolute inset-0 -z-10 bg-primary/[0.16] opacity-100 transition-opacity duration-300 group-data-[scrolled=true]/panel:opacity-50"
//               />
//               <div
//                 aria-hidden="true"
//                 className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-foreground/25 to-transparent"
//               />

//               <div
//                 className="touch-none select-none sm:touch-auto"
//                 onPointerDown={onDragStart}
//                 onPointerMove={onDragMove}
//                 onPointerUp={(e) => settleDrag(e, true)}
//                 onPointerCancel={(e) => settleDrag(e, false)}
//               >
//                 <div aria-hidden="true" className="flex justify-center pb-1 pt-2.5 sm:hidden">
//                   <span className="h-1 w-10 rounded-full bg-foreground/20" />
//                 </div>

//                 <div className="flex items-center justify-between px-5 pt-1 sm:pt-5">
//                   <span className="font-mono text-xs text-muted-foreground">
//                     {family.familyCode || "Family"}
//                   </span>
//                   <DialogPrimitive.Close asChild>
//                     <button
//                       type="button"
//                       aria-label="Close"
//                       className="fv-press -mr-2 flex h-10 w-10 items-center justify-center rounded-full text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:h-8 sm:w-8 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-muted/50 [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground"
//                     >
//                       <X className="h-4 w-4" aria-hidden="true" />
//                     </button>
//                   </DialogPrimitive.Close>
//                 </div>

//                 <div className="px-5 pb-4 pt-1.5">
//                   <DialogPrimitive.Title className="line-clamp-2 break-words text-[22px] font-semibold leading-tight tracking-tight text-foreground sm:text-xl">
//                     <span className="sr-only">
//                       {isAlreadyVerified ? "Edit classification for " : "Verify "}
//                     </span>
//                     {family.familyName}
//                   </DialogPrimitive.Title>
//                   <DialogPrimitive.Description className="mt-1 text-[13px] leading-snug text-muted-foreground">
//                     {isAlreadyVerified
//                       ? "Update the aid categories this family receives and who each one covers."
//                       : "Confirm the details, then choose the aid categories that apply."}
//                   </DialogPrimitive.Description>
//                 </div>
//               </div>

//               <ActionBar
//                 placement="top"
//                 label={primaryLabel}
//                 busyLabel={busyLabel}
//                 cancelLabel={cancelLabel}
//                 disabled={!canSubmit}
//                 submitting={isSubmitting}
//                 describedBy={isIncomplete ? HEAD_WARNING_ID : undefined}
//                 onConfirm={handleConfirm}
//                 onCancel={() => handleOpenChange(false)}
//               />
//             </div>

//             {/* ── Scrolling body ── */}
//             <div
//               ref={scrollerRef}
//               data-lenis-prevent
//               onScroll={(e) => {
//                 const next = e.currentTarget.scrollTop > 2 ? "true" : "false";
//                 const panel = panelRef.current;
//                 if (panel && panel.dataset.scrolled !== next) panel.dataset.scrolled = next;
//               }}
//               className="min-h-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
//             >
//               {/* Soft top edge: content dissolves under the header instead of being sliced mid-line.
//                   Sticky + negative margin, so it takes no layout space. */}
//               <div
//                 aria-hidden="true"
//                 className="pointer-events-none sticky top-0 z-10 -mb-4 h-4 bg-gradient-to-b from-card to-transparent opacity-0 transition-opacity duration-200 group-data-[scrolled=true]/panel:opacity-100"
//               />

//               {isIncomplete && (
//                 <div
//                   id={HEAD_WARNING_ID}
//                   className="mx-5 mt-4 flex items-start gap-3 rounded-2xl border border-destructive/30 bg-destructive/10 p-3.5"
//                 >
//                   <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" aria-hidden="true" />
//                   <div className="min-w-0 flex-1">
//                     <p className="text-[13px] font-medium text-foreground">Family head missing</p>
//                     <p className="mt-0.5 text-xs leading-snug text-muted-foreground">
//                       Assign a head before this family can be verified.
//                     </p>
//                   </div>
//                   <button
//                     type="button"
//                     onClick={goAssignHead}
//                     className="fv-press h-8 shrink-0 rounded-lg border border-destructive/40 px-3 text-xs font-medium text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [@media(hover:hover)_and_(pointer:fine)]:hover:bg-destructive/10"
//                   >
//                     Assign head
//                   </button>
//                 </div>
//               )}

//               {/* Summary */}
//               <section className="px-5 py-4">
//                 <SectionHeading icon={ClipboardList}>Summary</SectionHeading>
//                 <dl>
//                   <SummaryRow label="Status">
//                     <Dot className={status.dot} />
//                     {status.label}
//                   </SummaryRow>
//                   <SummaryRow label="Family head">
//                     {headName ? (
//                       <span className="truncate">{headName}</span>
//                     ) : (
//                       <span className="text-destructive">Not assigned</span>
//                     )}
//                   </SummaryRow>
//                   <SummaryRow label="Members">
//                     <span className="tabular-nums">{entries.length} registered</span>
//                   </SummaryRow>
//                   {urgency && (
//                     <SummaryRow label="Urgency">
//                       <Dot className={urgency.dot} />
//                       {urgency.label}
//                     </SummaryRow>
//                   )}
//                   {registered && <SummaryRow label="Registered">{registered}</SummaryRow>}
//                 </dl>
//               </section>

//               {/* Aid classification */}
//               <section className="border-t border-border/50 pt-4">
//                 <div className="px-5">
//                   <SectionHeading
//                     icon={Tags}
//                     aside={selected.length ? `${selected.length} selected` : "None selected"}
//                   >
//                     Aid classification
//                   </SectionHeading>
//                 </div>

//                 <div
//                   role="group"
//                   aria-label="Aid classification"
//                   className="divide-y divide-border/40 border-t border-border/40"
//                 >
//                   {CLASSIFICATION_OPTIONS.map((opt) => (
//                     <CategoryRow
//                       key={opt.id}
//                       opt={opt}
//                       isOn={selected.includes(opt.id)}
//                       assignedKeys={assignments[opt.id]}
//                       entries={entries}
//                       lockedBy={lockedBy}
//                       titleById={titleById}
//                       onToggleCategory={onToggleCategory}
//                       onToggleMember={onToggleMember}
//                       onReveal={onReveal}
//                     />
//                   ))}
//                 </div>
//               </section>

//               {/* Changes — what Save / Verify will do */}
//               <section className="border-t border-border/50 px-5 py-4">
//                 <SectionHeading icon={History} aside={changes.length ? String(changes.length) : undefined}>
//                   Changes
//                 </SectionHeading>
//                 {changes.length === 0 ? (
//                   <p className="text-xs leading-relaxed text-muted-foreground">
//                     No changes yet. Adjust the categories above to enable saving.
//                   </p>
//                 ) : (
//                   <ol className="relative space-y-3">
//                     <span aria-hidden="true" className="absolute bottom-2 left-[3px] top-2 w-px bg-border/60" />
//                     {changes.map((c) => (
//                       <li key={c.id} className="fv-rise relative pl-5">
//                         <span
//                           aria-hidden="true"
//                           className={cn(
//                             "absolute left-0 top-[7px] h-[7px] w-[7px] rounded-full ring-4 ring-card",
//                             TONE_DOT[c.tone]
//                           )}
//                         />
//                         <p className="text-[13px] font-medium text-foreground">{c.title}</p>
//                         {c.detail && <p className="mt-0.5 truncate text-xs text-muted-foreground">{c.detail}</p>}
//                       </li>
//                     ))}
//                   </ol>
//                 )}
//               </section>
//             </div>

//             {/* ── Mobile dock ── */}
//             <ActionBar
//               placement="dock"
//               label={primaryLabel}
//               busyLabel={busyLabel}
//               cancelLabel={cancelLabel}
//               disabled={!canSubmit}
//               submitting={isSubmitting}
//               describedBy={isIncomplete ? HEAD_WARNING_ID : undefined}
//               onConfirm={handleConfirm}
//               onCancel={() => handleOpenChange(false)}
//             />
//           </DialogPrimitive.Content>
//         </DialogPrimitive.Portal>
//       </DialogPrimitive.Root>
//     </>
//   );
// };

// export default FamilyVerificationModal1;

/* ══════════════════════════════════════════════════════════════════════════
   FamilyVerificationModal1
   Verify a family, or edit its aid classification.

   Mobile  (<640px)  Bottom sheet. Drag the handle or header to dismiss
                     (velocity-aware). Actions sit in a thumb-reach dock.
   Desktop (≥640px)  Floating right drawer. Actions pinned under the header.

   Same props as FamilyVerificationModal, so swapping is a one-line import.
   Needs `@radix-ui/react-dialog` (already a dependency of shadcn's dialog).
   ══════════════════════════════════════════════════════════════════════════ */
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useQueryClient } from "@tanstack/react-query";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import {
  Accessibility,
  AlertCircle,
  Baby,
  Check,
  ClipboardList,
  Copy,
  Heart,
  History,
  Home,
  Loader2,
  Lock,
  Tags,
  User,
  X,
  type LucideIcon,
} from "lucide-react";
import type { Family } from "@/types/api";
import { familyApi } from "@/services/api.service";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { isFamilyIncomplete } from "@/utils/familyStatus";

export interface FamilyVerificationModalProps {
  family: Family | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: (updatedFamily?: Family) => void;
}

export const SheetHandle = ({ onClose }: { onClose?: () => void }) => {
  const handleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = handleRef.current;
    if (!el || !onClose) return;

    let startY = 0;
    let currentY = 0;
    let dragging = false;
    let sheetEl: HTMLElement | null = null;
    let closeTimer: number | undefined;
    let resetTimer: number | undefined;

    const findSheetEl = () =>
      (el.closest("[role='dialog'], [role='alertdialog'], [class*='SheetContent']") as HTMLElement) ||
      el.parentElement;

    const handleStart = (clientY: number) => {
      window.clearTimeout(closeTimer);
      window.clearTimeout(resetTimer);
      startY = clientY;
      currentY = clientY;
      dragging = true;
      sheetEl = findSheetEl();
      if (sheetEl) sheetEl.style.transition = "none";
    };

    const handleMove = (clientY: number) => {
      if (!dragging || !sheetEl) return;
      currentY = clientY;
      const dy = Math.max(0, currentY - startY);
      sheetEl.style.transform = `translate3d(0, ${dy}px, 0)`;
    };

    const handleEnd = () => {
      if (!dragging || !sheetEl) return;
      dragging = false;
      const target = sheetEl;
      const dy = Math.max(0, currentY - startY);
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reducedMotion) {
        if (dy > 120) {
          onClose();
        } else {
          target.style.transform = "";
          target.style.transition = "";
        }
        return;
      }

      target.style.transition = "transform 220ms cubic-bezier(0.32, 0.72, 0, 1)";
      if (dy > 120) {
        target.style.transform = "translate3d(0, 100%, 0)";
        closeTimer = window.setTimeout(onClose, 200);
      } else {
        target.style.transform = "translate3d(0, 0, 0)";
        resetTimer = window.setTimeout(() => {
          target.style.transform = "";
          target.style.transition = "";
        }, 230);
      }
    };

    const onTouchStart = (e: TouchEvent) => handleStart(e.touches[0].clientY);
    const onTouchMove = (e: TouchEvent) => handleMove(e.touches[0].clientY);
    const onTouchEnd = () => handleEnd();

    let onMouseMove: ((ev: MouseEvent) => void) | null = null;
    let onMouseUp: (() => void) | null = null;

    const onMouseDown = (e: MouseEvent) => {
      handleStart(e.clientY);
      onMouseMove = (ev: MouseEvent) => handleMove(ev.clientY);
      onMouseUp = () => {
        handleEnd();
        if (onMouseMove) window.removeEventListener("mousemove", onMouseMove);
        if (onMouseUp) window.removeEventListener("mouseup", onMouseUp);
        onMouseMove = null;
        onMouseUp = null;
      };
      window.addEventListener("mousemove", onMouseMove);
      window.addEventListener("mouseup", onMouseUp);
    };

    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchmove", onTouchMove, { passive: true });
    el.addEventListener("touchend", onTouchEnd);
    el.addEventListener("touchcancel", onTouchEnd);
    el.addEventListener("mousedown", onMouseDown);

    return () => {
      window.clearTimeout(closeTimer);
      window.clearTimeout(resetTimer);
      if (onMouseMove) window.removeEventListener("mousemove", onMouseMove);
      if (onMouseUp) window.removeEventListener("mouseup", onMouseUp);
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
      el.removeEventListener("touchend", onTouchEnd);
      el.removeEventListener("touchcancel", onTouchEnd);
      el.removeEventListener("mousedown", onMouseDown);
    };
  }, [onClose]);

  return (
    <div
      ref={handleRef}
      className="flex justify-center items-center pt-3 pb-2 cursor-grab active:cursor-grabbing touch-none select-none sm:hidden"
      aria-label="Drag to close"
    >
      <div className="w-12 h-1.5 rounded-full bg-muted-foreground/30 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-muted-foreground/50 transition-colors duration-150" />
    </div>
  );
};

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

/* ─── Types & helpers ──────────────────────────────────────────────────── */

type MemberLike = Record<string, any>;
interface MemberEntry {
  member: MemberLike;
  key: string;
}
interface Snapshot {
  selected: string[];
  assignments: Record<string, string[]>;
}
type ChangeTone = "verify" | "add" | "update" | "remove";
interface Change {
  id: string;
  tone: ChangeTone;
  title: string;
  detail?: string;
}

const EASE_OUT = "cubic-bezier(0.23, 1, 0.32, 1)";
const EASE_DRAWER = "cubic-bezier(0.32, 0.72, 0, 1)";
const HEAD_WARNING_ID = "fv-head-warning";
const SUCCESS_HOLD = 340; // ms the success state stays readable before the panel leaves

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const STATUS_CFG: Record<string, { label: string; dot: string }> = {
  verified: { label: "Verified", dot: "bg-emerald-500" },
  pending: { label: "Pending review", dot: "bg-amber-500" },
  incomplete: { label: "Incomplete", dot: "bg-destructive" },
};

const URGENCY_CFG: Record<string, { label: string; dot: string }> = {
  critical: { label: "Critical", dot: "bg-rose-500" },
  high: { label: "High", dot: "bg-orange-500" },
  medium: { label: "Medium", dot: "bg-amber-500" },
  low: { label: "Low", dot: "bg-emerald-500" },
};

const TONE_DOT: Record<ChangeTone, string> = {
  verify: "bg-primary",
  add: "bg-emerald-500",
  update: "bg-amber-500",
  remove: "bg-destructive",
};

// Same id strategy the payload has always used, so assignments stay compatible.
const memberKey = (m: MemberLike, idx: number): string =>
  m?._id || m?.id || m?.fullName || `__idx_${idx}`;

const isEligible = (categoryId: string, m: MemberLike): boolean => {
  if (categoryId === "orphan") return m.ageGroup === "child" || m.ageGroup === "teen" || !!m.isOrphan;
  if (categoryId === "single_mother" || categoryId === "old_age") return m.ageGroup === "adult";
  return true;
};

const sameSet = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x));

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const formatDate = (value?: string | null) => {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime())
    ? null
    : d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
};

const buildSnapshot = (family: Family | null): Snapshot => {
  if (!family) return { selected: [], assignments: {} };
  const existing = Array.isArray(family.familyClassification)
    ? (family.familyClassification as string[]).filter(Boolean)
    : [];
  const assignments: Record<string, string[]> = {};
  const fromMembers = new Set<string>();
  ((family.members || []) as MemberLike[]).forEach((m, idx) => {
    const cls = m.memberClassification;
    if (!cls) return;
    fromMembers.add(cls);
    if (!assignments[cls]) assignments[cls] = [];
    assignments[cls].push(memberKey(m, idx));
  });
  // Merge both sources so the person sees the complete picture
  return { selected: Array.from(new Set([...existing, ...fromMembers])), assignments };
};

const getHeadName = (family: Family, entries: MemberEntry[]): string | null => {
  const raw = (family as any).familyHead;
  if (typeof raw === "string" && raw.trim()) return raw.trim();
  if (raw && typeof raw === "object" && typeof raw.fullName === "string") return raw.fullName;
  const flagged = entries.find(({ member }) => member.isFamilyHead || member.isHead);
  return flagged ? (flagged.member.fullName as string) : null;
};

/* ─── Motion ───────────────────────────────────────────────────────────────
   All durations/curves live here so the whole component moves as one.
   • Keyframes (not transitions) for open/close: Radix waits for them before unmounting.
   • Sheet keyframes leave out the resting value on purpose: the exit starts from
     wherever the drag left the sheet, so a flick-to-dismiss never jumps back first.
   • Exit is faster than enter. Reduced motion keeps fades, drops movement. */
const FV_CSS = `
.fv-panel,.fv-overlay{--fv-ease-out:cubic-bezier(.23,1,.32,1);--fv-ease-drawer:cubic-bezier(.32,.72,0,1)}

.fv-overlay[data-state=open]{animation:fv-fade-in 200ms var(--fv-ease-out)}
.fv-overlay[data-state=closed]{animation:fv-fade-out 160ms var(--fv-ease-out) forwards}

.fv-panel[data-state=open]{animation:fv-sheet-in 320ms var(--fv-ease-drawer)}
.fv-panel[data-state=closed]{animation:fv-sheet-out 220ms var(--fv-ease-out) forwards}
@media (min-width:640px){
  .fv-panel[data-state=open]{animation:fv-drawer-in 280ms var(--fv-ease-drawer)}
  .fv-panel[data-state=closed]{animation:fv-drawer-out 180ms var(--fv-ease-out) forwards}
}

@keyframes fv-fade-in{from{opacity:0}}
@keyframes fv-fade-out{to{opacity:0}}
@keyframes fv-sheet-in{from{transform:translate3d(0,100%,0)}}
@keyframes fv-sheet-out{to{transform:translate3d(0,100%,0)}}
@keyframes fv-drawer-in{from{opacity:0;transform:translate3d(28px,0,0)}}
@keyframes fv-drawer-out{to{opacity:0;transform:translate3d(20px,0,0)}}
@keyframes fv-rise{from{opacity:0;transform:translate3d(0,4px,0)}}

.fv-press,.fv-press-row{-webkit-tap-highlight-color:transparent;touch-action:manipulation}
.fv-press{transition:transform 140ms var(--fv-ease-out),background-color 160ms ease,border-color 160ms ease,color 160ms ease,opacity 160ms ease}
.fv-press:active:not(:disabled){transform:scale(.97)}
.fv-press-row{transition:transform 140ms var(--fv-ease-out),background-color 160ms ease,border-color 160ms ease}
.fv-press-row:active:not(:disabled){transform:scale(.99)}

.fv-collapse{display:grid;grid-template-rows:0fr;opacity:0;visibility:hidden;transition:grid-template-rows 220ms var(--fv-ease-out),opacity 140ms ease,visibility 0s linear 220ms}
.fv-collapse[data-open=true]{grid-template-rows:1fr;opacity:1;visibility:visible;transition:grid-template-rows 260ms var(--fv-ease-out),opacity 200ms ease 40ms,visibility 0s}
.fv-collapse>div{min-height:0;overflow:hidden}
/* The category you just opened lets its members arrive one after another */
.fv-collapse[data-fresh=true][data-open=true] li{animation:fv-rise 220ms var(--fv-ease-out) both;animation-delay:calc(var(--i, 0) * 26ms + 50ms)}

.fv-rise{animation:fv-rise 200ms var(--fv-ease-out) both}

/* Blur-fade swap: bridges two states so they read as one thing changing */
@keyframes fv-swap{from{opacity:0;filter:blur(3px);transform:translate3d(0,3px,0) scale(.97)}}
.fv-swap{animation:fv-swap 220ms var(--fv-ease-out) both}

/* One-shot outline when a change jumps you to its category */
@keyframes fv-flash{from{box-shadow:inset 0 0 0 1.5px currentColor}to{box-shadow:inset 0 0 0 1.5px transparent}}
.fv-row[data-flash=true]{animation:fv-flash 900ms var(--fv-ease-out) 220ms both}

@media (prefers-reduced-motion:reduce){
  .fv-overlay[data-state=open],.fv-panel[data-state=open]{animation:fv-fade-in 140ms linear}
  .fv-overlay[data-state=closed],.fv-panel[data-state=closed]{animation:fv-fade-out 120ms linear forwards}
  .fv-collapse,.fv-collapse[data-open=true]{transition:opacity 120ms linear}
  .fv-collapse[data-fresh=true][data-open=true] li{animation:fv-fade-in 120ms linear both;animation-delay:0s}
  .fv-press:active:not(:disabled),.fv-press-row:active:not(:disabled){transform:none}
  .fv-rise,.fv-swap{animation:fv-fade-in 120ms linear both}
}
`;

/* ─── Small presentational pieces ──────────────────────────────────────── */

/* Cursor-following light — fine pointers only. Spring-smoothed and written straight to
   `transform` (no state, no inherited variables), so a moving cursor costs no re-render
   and no style recalculation. Pressing swells it. Absent on touch and under reduced motion. */
const Spotlight = ({ className, size = 168 }: { className?: string; size?: number }) => {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    const host = el?.parentElement;
    if (!el || !host) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (prefersReducedMotion()) return;

    let raf = 0;
    let seeded = false;
    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    let ts = 1;
    let cs = 1;

    const frame = () => {
      cx += (tx - cx) * 0.2;
      cy += (ty - cy) * 0.2;
      cs += (ts - cs) * 0.22;
      el.style.transform = `translate3d(${cx - size / 2}px, ${cy - size / 2}px, 0) scale(${cs})`;
      const settled = Math.abs(tx - cx) + Math.abs(ty - cy) + Math.abs(ts - cs) < 0.02;
      raf = settled ? 0 : requestAnimationFrame(frame);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const aim = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      tx = e.clientX - r.left;
      ty = e.clientY - r.top;
      if (!seeded) {
        cx = tx;
        cy = ty;
        seeded = true;
      }
      kick();
    };
    const onEnter = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      seeded = false;
      aim(e);
      el.style.opacity = "1";
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "touch") aim(e);
    };
    const onLeave = () => {
      el.style.opacity = "0";
      ts = 1;
      kick();
    };
    const swell = () => {
      ts = 1.45;
      kick();
    };
    const release = () => {
      ts = 1;
      kick();
    };

    host.addEventListener("pointerenter", onEnter);
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    host.addEventListener("pointerdown", swell);
    host.addEventListener("pointerup", release);
    host.addEventListener("pointercancel", release);
    return () => {
      cancelAnimationFrame(raf);
      host.removeEventListener("pointerenter", onEnter);
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      host.removeEventListener("pointerdown", swell);
      host.removeEventListener("pointerup", release);
      host.removeEventListener("pointercancel", release);
    };
  }, [size]);

  return (
    <span
      ref={ref}
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute left-0 top-0 -z-10 rounded-full opacity-0 transition-opacity duration-200",
        className
      )}
      style={{ width: size, height: size, background: "radial-gradient(closest-side, currentColor, transparent)" }}
    />
  );
};

/* Re-keys its child whenever `id` changes and plays the blur-fade swap.
   The first value never animates, so nothing swaps while the panel is opening. */
const Swap = ({
  id,
  className,
  children,
}: {
  id: React.Key;
  className?: string;
  children: React.ReactNode;
}) => {
  const first = useRef(id);
  const changed = useRef(false);
  if (first.current !== id) changed.current = true;
  return (
    <span key={id} className={cn(changed.current && "fv-swap", className)}>
      {children}
    </span>
  );
};

const SectionHeading = ({
  icon: Icon,
  children,
  aside,
}: {
  icon: LucideIcon;
  children: React.ReactNode;
  aside?: React.ReactNode;
}) => (
  <div className="mb-2 flex items-center justify-between gap-3">
    <h3 className="flex items-center gap-2 text-[13px] font-medium text-foreground/90">
      <Icon className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
      {children}
    </h3>
    {aside ? <span className="text-xs tabular-nums text-muted-foreground">{aside}</span> : null}
  </div>
);

const Dot = ({ className }: { className: string }) => (
  <span aria-hidden="true" className={cn("h-1.5 w-1.5 shrink-0 rounded-full transition-colors duration-300", className)} />
);

const SummaryRow = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="flex min-h-[32px] items-center justify-between gap-4 text-[13px]">
    <dt className="shrink-0 text-muted-foreground">{label}</dt>
    <dd className="flex min-w-0 items-center justify-end gap-2 text-right font-medium text-foreground">
      {children}
    </dd>
  </div>
);

const Tick = ({
  on,
  round = false,
  preview = true,
}: {
  on: boolean;
  round?: boolean;
  preview?: boolean;
}) => (
  <span
    aria-hidden="true"
    className={cn(
      "relative flex shrink-0 items-center justify-center border transition-[background-color,border-color] duration-150",
      round ? "h-[22px] w-[22px] rounded-full" : "h-[18px] w-[18px] rounded-md",
      on ? "border-primary bg-primary text-primary-foreground" : "border-border"
    )}
  >
    {/* One-shot ping, played from toggleCategory */}
    {round && (
      <span
        data-fv-ring
        className="pointer-events-none absolute inset-[-2px] rounded-full border-2 border-primary opacity-0"
      />
    )}
    {/* Slight overshoot on the way in; a ghost of the tick previews the click on hover */}
    <Check
      className={cn(
        "stroke-[3] transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.34,1.4,0.64,1)] motion-reduce:transition-none",
        round ? "h-3.5 w-3.5" : "h-3 w-3",
        on
          ? "scale-100 opacity-100"
          : cn(
              "scale-75 opacity-0",
              preview &&
                "[@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-90 [@media(hover:hover)_and_(pointer:fine)]:group-hover:opacity-30"
            )
      )}
    />
  </span>
);

interface MemberOptionProps {
  member: MemberLike;
  checked: boolean;
  lockedLabel?: string;
  onToggle: () => void;
}

const MemberOption = ({ member, checked, lockedLabel, onToggle }: MemberOptionProps) => {
  const ref = useRef<HTMLButtonElement>(null);
  const locked = Boolean(lockedLabel);
  const relation = member.relationshipToHead || member.ageGroup;
  const age = member.age ? `${member.age} yrs` : null;
  const meta = [relation ? cap(String(relation)) : null, age].filter(Boolean).join(", ");

  // A locked row can still be pressed: it answers with a short "no" instead of going dead
  const handleClick = () => {
    if (!locked) return onToggle();
    if (prefersReducedMotion()) return;
    ref.current?.animate(
      [
        { transform: "translateX(0)" },
        { transform: "translateX(-3px)", offset: 0.2 },
        { transform: "translateX(3px)", offset: 0.45 },
        { transform: "translateX(-2px)", offset: 0.7 },
        { transform: "translateX(0)" },
      ],
      { duration: 280, easing: EASE_OUT }
    );
  };

  return (
    <button
      ref={ref}
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-disabled={locked || undefined}
      onClick={handleClick}
      className={cn(
        "group flex min-h-[48px] w-full items-center gap-2.5 rounded-xl border px-2.5 py-2 text-left",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/70",
        locked
          ? "cursor-not-allowed border-dashed border-border/50 bg-transparent opacity-70"
          : cn(
              "fv-press-row",
              checked
                ? "border-primary/35 bg-primary/10"
                : "border-border/50 bg-foreground/[0.03] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-foreground/[0.06]"
            )
      )}
    >
      <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted/50">
        {member.photoUrl ? (
          <img
            src={member.photoUrl}
            alt=""
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
        ) : (
          <User className="h-4 w-4 text-muted-foreground/70" aria-hidden="true" />
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[13px] font-medium text-foreground">{member.fullName}</span>
        {(lockedLabel || meta) && (
          <span className="block truncate text-xs text-muted-foreground">{lockedLabel || meta}</span>
        )}
      </span>
      {locked ? (
        <span aria-hidden="true" className="flex h-[18px] w-[18px] shrink-0 items-center justify-center">
          <Lock className="h-3.5 w-3.5 text-muted-foreground/70" />
        </span>
      ) : (
        <Tick on={checked} />
      )}
    </button>
  );
};

interface ActionBarProps {
  placement: "top" | "dock";
  label: string;
  busyLabel: string;
  doneLabel: string;
  cancelLabel: string;
  blocked: boolean;
  phase: "idle" | "busy" | "done";
  describedBy?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

/* Rendered twice (header on desktop, dock on mobile); CSS hides the inactive one,
   so it is never in the tab order or the accessibility tree.
   idle → busy → done: the label swaps through a blur-fade instead of snapping. */
const ActionBar = ({
  placement,
  label,
  busyLabel,
  doneLabel,
  cancelLabel,
  blocked,
  phase,
  describedBy,
  onConfirm,
  onCancel,
}: ActionBarProps) => {
  const submitting = phase !== "idle";
  const unavailable = blocked && !submitting; // can't be pressed, so it shouldn't glow either
  const focusRing =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card";

  const primary = (
    <button
      type="button"
      onClick={onConfirm}
      disabled={unavailable}
      aria-busy={phase === "busy"}
      aria-describedby={describedBy}
      className={cn(
        "fv-press relative isolate inline-flex h-11 items-center justify-center overflow-hidden rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground sm:h-10",
        "shadow-[inset_0_1px_0_0_rgba(255,255,255,0.18)] disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground disabled:shadow-none",
        "[@media(hover:hover)_and_(pointer:fine)]:hover:enabled:bg-primary/90",
        focusRing,
        placement === "dock" ? "flex-[1.4]" : "flex-1"
      )}
    >
      {!unavailable && <Spotlight className="text-white/25" size={132} />}
      <Swap id={phase} className="inline-flex items-center gap-2">
        {phase === "busy" ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin [animation-duration:700ms]" aria-hidden="true" />
            {busyLabel}
          </>
        ) : phase === "done" ? (
          <>
            <Check className="h-4 w-4 stroke-[3]" aria-hidden="true" />
            {doneLabel}
          </>
        ) : (
          label
        )}
      </Swap>
    </button>
  );

  const cancel = (
    <button
      type="button"
      onClick={onCancel}
      disabled={submitting}
      className={cn(
        "fv-press inline-flex h-11 flex-1 items-center justify-center rounded-xl border border-border/60 px-4 text-sm font-medium text-muted-foreground sm:h-10",
        "disabled:cursor-not-allowed disabled:opacity-50",
        "[@media(hover:hover)_and_(pointer:fine)]:hover:enabled:bg-muted/40 [@media(hover:hover)_and_(pointer:fine)]:hover:enabled:text-foreground",
        focusRing
      )}
    >
      {cancelLabel}
    </button>
  );

  return placement === "top" ? (
    <div className="hidden gap-2 px-5 pb-4 sm:flex">
      {primary}
      {cancel}
    </div>
  ) : (
    <div className="flex gap-2 border-t border-border/50 bg-card px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:hidden">
      {cancel}
      {primary}
    </div>
  );
};

/* ─── Component ────────────────────────────────────────────────────────── */

export const FamilyVerificationModal1: React.FC<FamilyVerificationModalProps> = ({
  family,
  open,
  onOpenChange,
  onSuccess,
}) => {
  const { t } = useTranslation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const panelRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const revealTimer = useRef<number | undefined>(undefined);
  const drag = useRef({ active: false, id: -1, startY: 0, startT: 0, dy: 0, h: 0 });

  const [selected, setSelected] = useState<string[]>([]);
  const [assignments, setAssignments] = useState<Record<string, string[]>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const [copied, setCopied] = useState(false);
  const [flashId, setFlashId] = useState<string | null>(null);
  const [freshId, setFreshId] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const timers = useRef<{ close?: number; notify?: number; copy?: number; flash?: number }>({});

  const entries = useMemo<MemberEntry[]>(
    () =>
      ((family?.members ?? []) as MemberLike[]).map((member, index) => ({
        member,
        key: memberKey(member, index),
      })),
    [family?.members]
  );

  const keyToName = useMemo(() => {
    const map: Record<string, string> = {};
    entries.forEach(({ member, key }) => {
      map[key] = member.fullName;
    });
    return map;
  }, [entries]);

  const baseline = useMemo(() => buildSnapshot(family), [family]);
  const isAlreadyVerified = family?.registrationStatus === "verified";
  const isIncomplete = family ? isFamilyIncomplete(family) : false;

  // Seed when the dialog opens (or switches family) — before paint, so nothing flashes.
  // Deliberately not keyed on the `family` object: a background refetch must not wipe choices.
  useLayoutEffect(() => {
    if (!open) return;
    setSelected(baseline.selected);
    setAssignments(baseline.assignments);
    setScrolled(false);
    setIsSubmitting(false);
    setIsDone(false);
    setCopied(false);
    setFlashId(null);
    setFreshId(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, family?._id]);

  useEffect(
    () => () => {
      window.clearTimeout(revealTimer.current);
      Object.values(timers.current).forEach((id) => window.clearTimeout(id));
    },
    []
  );

  // member key -> category that already holds them (a member has one classification)
  const lockedBy = useMemo(() => {
    const map: Record<string, string> = {};
    Object.entries(assignments).forEach(([cls, ids]) => {
      ids.forEach((id) => {
        map[id] = cls;
      });
    });
    return map;
  }, [assignments]);

  // What saving will do, derived from the baseline — also drives the dirty state.
  const changes = useMemo<Change[]>(() => {
    const list: Change[] = [];
    if (!isAlreadyVerified) {
      list.push({
        id: "verify",
        tone: "verify",
        title: "Verify family",
        detail: "Marks this registration as verified",
      });
    }
    const names = (ids: string[]) =>
      ids
        .map((k) => keyToName[k])
        .filter(Boolean)
        .join(", ");

    CLASSIFICATION_OPTIONS.forEach((opt) => {
      const title = String(t(opt.titleKey, { defaultValue: opt.defaultTitle }));
      const isOn = selected.includes(opt.id);
      const wasOn = baseline.selected.includes(opt.id);
      const nowIds = assignments[opt.id] ?? [];
      const wasIds = baseline.assignments[opt.id] ?? [];

      if (isOn && !wasOn) {
        list.push({ id: opt.id, tone: "add", title: `Add ${title}`, detail: names(nowIds) || "No members assigned" });
      } else if (!isOn && wasOn) {
        const was = names(wasIds);
        list.push({ id: opt.id, tone: "remove", title: `Remove ${title}`, detail: was ? `Unassigns ${was}` : undefined });
      } else if (isOn && wasOn && !sameSet(nowIds, wasIds)) {
        list.push({ id: opt.id, tone: "update", title: `Update ${title}`, detail: names(nowIds) || "No members assigned" });
      }
    });
    return list;
  }, [selected, assignments, baseline, keyToName, isAlreadyVerified, t]);

  const isDirty = changes.some((c) => c.tone !== "verify");

  if (!family) return null;

  /* ── Derived (no hooks below this line) ─────────────────────────────── */

  const canSubmit = !isIncomplete && !isSubmitting && (!isAlreadyVerified || isDirty);
  const headName = getHeadName(family, entries);
  // On success the Summary confirms what the button just said
  const status = isDone
    ? STATUS_CFG.verified
    : STATUS_CFG[String(family.registrationStatus)] ?? STATUS_CFG.pending;
  const urgency = family.urgencyLevel
    ? URGENCY_CFG[String(family.urgencyLevel)] ?? URGENCY_CFG.low
    : null;
  const registered = formatDate(family.createdAt);
  const primaryLabel = isAlreadyVerified ? "Save classification" : "Verify family";
  const busyLabel = isAlreadyVerified ? "Saving…" : "Verifying…";
  const doneLabel = isAlreadyVerified ? "Saved" : "Verified";
  const blocked = isIncomplete || (isAlreadyVerified && !isDirty);
  const phase: "idle" | "busy" | "done" = isDone ? "done" : isSubmitting ? "busy" : "idle";
  const cancelLabel = String(t("common.cancel", { defaultValue: "Cancel" }));
  const titleById: Record<string, string> = {};
  CLASSIFICATION_OPTIONS.forEach((o) => {
    titleById[o.id] = String(t(o.titleKey, { defaultValue: o.defaultTitle }));
  });

  /* ── Handlers ───────────────────────────────────────────────────────── */

  const handleOpenChange = (next: boolean) => {
    if (!next && isSubmitting) return; // never close mid-save
    onOpenChange(next);
  };

  // "I heard that" — a small refusal when an outside tap would have thrown away choices
  const nudge = () => {
    const el = panelRef.current;
    if (!el || typeof el.animate !== "function") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.animate(
      [{ transform: "scale(1)" }, { transform: "scale(0.985)", offset: 0.4 }, { transform: "scale(1)" }],
      { duration: 260, easing: EASE_OUT }
    );
  };

  // After a category opens, scroll just enough to show its member list (never past the row's top)
  const revealRow = (id: string) => {
    window.clearTimeout(revealTimer.current);
    revealTimer.current = window.setTimeout(() => {
      const row = rowRefs.current[id];
      const scroller = scrollerRef.current;
      if (!row || !scroller) return;
      const r = row.getBoundingClientRect();
      const box = scroller.getBoundingClientRect();
      const delta = Math.max(0, Math.min(r.bottom - box.bottom + 16, r.top - box.top - 8));
      if (delta > 0) {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        scroller.scrollBy({ top: delta, behavior: reduce ? "auto" : "smooth" });
      }
    }, 240);
  };

  // One-shot flourish when a category is chosen: the tile pops, a ring pings out of the tick
  const burst = (id: string) => {
    if (prefersReducedMotion()) return;
    const row = rowRefs.current[id];
    row?.querySelector<HTMLElement>("[data-fv-tile]")?.animate(
      [{ transform: "scale(0.88)" }, { transform: "scale(1.07)", offset: 0.55 }, { transform: "scale(1)" }],
      { duration: 320, easing: EASE_OUT }
    );
    row?.querySelector<HTMLElement>("[data-fv-ring]")?.animate(
      [
        { transform: "scale(0.7)", opacity: 0.55 },
        { transform: "scale(1.9)", opacity: 0 },
      ],
      { duration: 520, easing: EASE_OUT }
    );
  };

  // Tap a change to jump to its category; the row outlines itself once, then lets go
  const jumpToRow = (id: string) => {
    const row = rowRefs.current[id];
    const scroller = scrollerRef.current;
    if (!row || !scroller) return;
    const top =
      row.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop - 12;
    scroller.scrollTo({ top: Math.max(0, top), behavior: prefersReducedMotion() ? "auto" : "smooth" });
    window.clearTimeout(timers.current.flash);
    setFlashId(id);
    timers.current.flash = window.setTimeout(() => setFlashId(null), 1300);
  };

  const copyCode = async () => {
    if (!family.familyCode) return;
    try {
      await navigator.clipboard.writeText(family.familyCode);
      setCopied(true);
      window.clearTimeout(timers.current.copy);
      timers.current.copy = window.setTimeout(() => setCopied(false), 1400);
    } catch {
      /* clipboard unavailable (insecure context or permissions): stay quiet */
    }
  };

  const toggleCategory = (id: string) => {
    const isOn = selected.includes(id);
    navigator.vibrate?.(8);
    setSelected((prev) => (isOn ? prev.filter((v) => v !== id) : [...prev, id]));
    if (isOn) {
      setAssignments((prev) => {
        const { [id]: _removed, ...rest } = prev;
        return rest;
      });
    } else {
      setFreshId(id);
      burst(id);
      revealRow(id);
    }
  };

  const toggleMember = (categoryId: string, key: string) => {
    setAssignments((prev) => {
      const current = prev[categoryId] ?? [];
      return {
        ...prev,
        [categoryId]: current.includes(key) ? current.filter((k) => k !== key) : [...current, key],
      };
    });
  };

  const goAssignHead = () => {
    onOpenChange(false);
    navigate(`/dashboard/families/${family._id}/edit`);
  };

  const handleConfirm = async () => {
    if (!canSubmit) return;
    setIsSubmitting(true);
    try {
      const memberClassMap: Record<string, string> = {};
      Object.entries(assignments).forEach(([cls, ids]) => {
        ids.forEach((id) => {
          memberClassMap[id] = cls;
        });
      });

      const membersPayload = entries.map(({ member: m, key }) => ({
        fullName: m.fullName,
        gender: m.gender || undefined,
        ageGroup: m.ageGroup,
        beneficiaryType: m.beneficiaryType || (m.ageGroup === "adult" ? "adult" : "child"),
        photoUrl: m.photoUrl || undefined,
        isOrphan: m.isOrphan || false,
        orphanType: m.orphanType || "none",
        memberClassification: memberClassMap[key] !== undefined ? memberClassMap[key] : null,
      }));

      const res = await familyApi.update(family._id, {
        isVerified: true,
        registrationStatus: "verified",
        familyClassification: selected,
        members: membersPayload,
      });

      toast({
        title: String(t("common.success", { defaultValue: "Success" })),
        description: isAlreadyVerified ? "Classification saved." : "Family verified.",
      });

      queryClient.invalidateQueries({ queryKey: ["families"] });
      queryClient.invalidateQueries({ queryKey: ["family", family._id] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard", "overview"] });

      // Success reads as a state change on the button, then the panel leaves.
      // `onSuccess` waits for the exit so a parent that swaps in a skeleton can't cut it short.
      setIsDone(true);
      timers.current.close = window.setTimeout(
        () => {
          onOpenChange(false);
          timers.current.notify = window.setTimeout(() => onSuccess?.(res?.data), 260);
        },
        prefersReducedMotion() ? 0 : SUCCESS_HOLD
      );
    } catch (error: any) {
      toast({
        title: String(t("common.error", { defaultValue: "Error" })),
        description: error?.response?.data?.message || "Could not update family verification",
        variant: "destructive",
      });
      setIsSubmitting(false);
    }
  };

  /* Drag to dismiss (mobile sheet). Transform is written straight to the node:
     no state, no re-render, no inherited-variable recalculation per frame. */
  const onDragStart = (e: React.PointerEvent<HTMLDivElement>) => {
    const panel = panelRef.current;
    if (!panel || drag.current.active) return; // ignore a second finger
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (!window.matchMedia("(max-width: 639px)").matches) return;
    if ((e.target as HTMLElement).closest("button, a, [role='checkbox']")) return;
    drag.current = {
      active: true,
      id: e.pointerId,
      startY: e.clientY,
      startT: performance.now(),
      dy: 0,
      h: panel.offsetHeight,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
    panel.style.transition = "none";
  };

  const onDragMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    const panel = panelRef.current;
    if (!d.active || e.pointerId !== d.id || !panel) return;
    d.dy = e.clientY - d.startY;
    // Friction instead of a wall when pulling upwards
    const y = d.dy >= 0 ? d.dy : -Math.sqrt(-d.dy) * 2;
    panel.style.transform = `translate3d(0, ${y}px, 0)`;
    if (overlayRef.current) {
      overlayRef.current.style.opacity = String(Math.max(0.15, 1 - Math.max(0, d.dy) / d.h));
    }
  };

  const settleDrag = (e: React.PointerEvent<HTMLDivElement>, allowClose: boolean) => {
    const d = drag.current;
    if (!d.active || e.pointerId !== d.id) return;
    d.active = false;
    const panel = panelRef.current;
    const overlay = overlayRef.current;
    if (!panel) return;

    const velocity = d.dy / Math.max(1, performance.now() - d.startT); // px per ms
    const shouldClose =
      allowClose && !isSubmitting && (d.dy > d.h * 0.25 || (velocity > 0.4 && d.dy > 24));

    if (shouldClose) {
      onOpenChange(false); // exit keyframes continue from the current offset
      return;
    }
    panel.style.transition = `transform 300ms ${EASE_DRAWER}`;
    panel.style.transform = "";
    if (overlay) {
      overlay.style.transition = `opacity 300ms ${EASE_DRAWER}`;
      overlay.style.opacity = "";
    }
    window.setTimeout(() => {
      panel.style.transition = "";
      if (overlay) overlay.style.transition = "";
    }, 320);
  };

  /* ── Render ─────────────────────────────────────────────────────────── */

  return (
    <>
      <style>{FV_CSS}</style>
      <DialogPrimitive.Root open={open} onOpenChange={handleOpenChange}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay
            ref={overlayRef}
            className="fv-overlay fixed inset-0 z-50 bg-black/55 backdrop-blur-[6px]"
          />
          <DialogPrimitive.Content
            ref={panelRef}
            data-lenis-prevent
            onOpenAutoFocus={(event) => {
              event.preventDefault();
              panelRef.current?.focus({ preventScroll: true });
            }}
            onEscapeKeyDown={(event) => {
              if (isSubmitting) event.preventDefault();
            }}
            onPointerDownOutside={(event) => {
              if (isDirty || isSubmitting) {
                event.preventDefault();
                nudge();
              }
            }}
            onKeyDown={(event) => {
              if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
                event.preventDefault();
                void handleConfirm();
              }
            }}
            className={cn(
              "fv-panel fixed z-50 flex flex-col overflow-hidden bg-card text-card-foreground outline-none",
              // Mobile: bottom sheet
              "inset-x-0 bottom-0 h-[92svh] rounded-t-[28px] border border-b-0 border-border/60 shadow-[0_-24px_60px_-24px_rgba(0,0,0,0.6)]",
              // sm+: floating drawer
              "sm:inset-y-3 sm:left-auto sm:right-3 sm:h-auto sm:w-[440px] sm:max-w-[calc(100vw-1.5rem)] sm:rounded-[28px] sm:border-b sm:shadow-[0_32px_90px_-28px_rgba(0,0,0,0.75)]"
            )}
          >
            {/* ── Header zone: identity + actions. The light lives in here, so scrolled content never passes through it ── */}
            <div
              className={cn(
                "relative isolate shrink-0 border-b transition-colors duration-200",
                scrolled ? "border-border/60" : "border-transparent"
              )}
            >
              {/* Light from the top-left corner. It fades out fully before this zone's bottom edge,
                  and settles back once the content starts to scroll. */}
              <div
                aria-hidden="true"
                className={cn(
                  "pointer-events-none absolute inset-0 -z-10 text-primary/[0.2] transition-opacity duration-300",
                  scrolled && "opacity-50"
                )}
                style={{ background: "radial-gradient(ellipse 90% 130% at 0% 0%, currentColor, transparent 62%)" }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-foreground/25 to-transparent"
              />
              <div
                className="touch-none select-none sm:touch-auto"
                onPointerDown={onDragStart}
                onPointerMove={onDragMove}
                onPointerUp={(e) => settleDrag(e, true)}
                onPointerCancel={(e) => settleDrag(e, false)}
              >
                <div aria-hidden="true" className="flex justify-center pb-1 pt-2.5 sm:hidden">
                  <span className="h-1 w-10 rounded-full bg-foreground/20" />
                </div>

                <div className="flex items-center justify-between px-5 pt-1 sm:pt-5">
                  {family.familyCode ? (
                    <button
                      type="button"
                      onClick={copyCode}
                      aria-label={`Copy family code ${family.familyCode}`}
                      className="fv-press group -ml-2 inline-flex h-8 items-center rounded-lg px-2 font-mono text-xs text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [@media(hover:hover)_and_(pointer:fine)]:hover:bg-muted/40 [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground"
                    >
                      <Swap id={copied ? "copied" : "code"} className="inline-flex items-center gap-1.5">
                        {copied ? (
                          <>
                            <Check className="h-3 w-3 text-emerald-500" aria-hidden="true" />
                            Copied
                          </>
                        ) : (
                          <>
                            {family.familyCode}
                            <Copy
                              className="h-3 w-3 opacity-0 transition-opacity duration-150 [@media(hover:hover)_and_(pointer:fine)]:group-hover:opacity-60"
                              aria-hidden="true"
                            />
                          </>
                        )}
                      </Swap>
                    </button>
                  ) : (
                    <span className="font-mono text-xs text-muted-foreground">Family</span>
                  )}
                  <DialogPrimitive.Close asChild>
                    <button
                      type="button"
                      aria-label="Close"
                      className="fv-press group -mr-2 flex h-10 w-10 items-center justify-center rounded-full text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:h-8 sm:w-8 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-muted/50 [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground"
                    >
                      <X
                        className="h-4 w-4 transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:group-hover:rotate-90"
                        aria-hidden="true"
                      />
                    </button>
                  </DialogPrimitive.Close>
                </div>

                <div className="px-5 pb-4 pt-1.5">
                  <DialogPrimitive.Title className="line-clamp-2 break-words text-[22px] font-semibold leading-tight tracking-tight text-foreground [text-wrap:balance] sm:text-xl">
                    <span className="sr-only">
                      {isAlreadyVerified ? "Edit classification for " : "Verify "}
                    </span>
                    {family.familyName}
                  </DialogPrimitive.Title>
                  <DialogPrimitive.Description className="mt-1 text-[13px] leading-snug text-muted-foreground [text-wrap:pretty]">
                    {isAlreadyVerified
                      ? "Update the aid categories this family receives and who each one covers."
                      : "Confirm the details, then choose the aid categories that apply."}
                  </DialogPrimitive.Description>
                </div>
              </div>

              <ActionBar
                placement="top"
                label={primaryLabel}
                busyLabel={busyLabel}
                cancelLabel={cancelLabel}
                blocked={blocked}
                phase={phase}
                doneLabel={doneLabel}
                describedBy={isIncomplete ? HEAD_WARNING_ID : undefined}
                onConfirm={handleConfirm}
                onCancel={() => handleOpenChange(false)}
              />
            </div>

            {/* ── Scrolling body. Edge fades replace the hard clip; sections keep 16px of padding, so nothing is faded at rest ── */}
            <div className="relative min-h-0 flex-1">
              <div
                ref={scrollerRef}
                data-lenis-prevent
                onScroll={(e) => {
                  const next = e.currentTarget.scrollTop > 2;
                  setScrolled((prev) => (prev === next ? prev : next));
                }}
                className="absolute inset-0 overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                {isIncomplete && (
                  <div
                    id={HEAD_WARNING_ID}
                    className="mx-5 mt-4 flex items-start gap-3 rounded-2xl border border-destructive/30 bg-destructive/10 p-3.5"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" aria-hidden="true" />
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-medium text-foreground">Family head missing</p>
                      <p className="mt-0.5 text-xs leading-snug text-muted-foreground">
                        Assign a head before this family can be verified.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={goAssignHead}
                      className="fv-press h-8 shrink-0 rounded-lg border border-destructive/40 px-3 text-xs font-medium text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [@media(hover:hover)_and_(pointer:fine)]:hover:bg-destructive/10"
                    >
                      Assign head
                    </button>
                  </div>
                )}

                {/* Summary */}
                <section className="px-5 py-4">
                  <SectionHeading icon={ClipboardList}>Summary</SectionHeading>
                  <dl>
                    <SummaryRow label="Status">
                      <Dot className={status.dot} />
                      <Swap id={status.label}>{status.label}</Swap>
                    </SummaryRow>
                    <SummaryRow label="Family head">
                      {headName ? (
                        <span className="truncate">{headName}</span>
                      ) : (
                        <span className="text-destructive">Not assigned</span>
                      )}
                    </SummaryRow>
                    <SummaryRow label="Members">
                      <span className="tabular-nums">{entries.length} registered</span>
                    </SummaryRow>
                    {urgency && (
                      <SummaryRow label="Urgency">
                        <Dot className={urgency.dot} />
                        {urgency.label}
                      </SummaryRow>
                    )}
                    {registered && <SummaryRow label="Registered">{registered}</SummaryRow>}
                  </dl>
                </section>

                {/* Aid classification */}
                <section className="border-t border-border/50 pt-4">
                  <div className="px-5">
                    <SectionHeading
                      icon={Tags}
                      aside={selected.length ? `${selected.length} selected` : "None selected"}
                    >
                      Aid classification
                    </SectionHeading>
                  </div>

                  <div
                    role="group"
                    aria-label="Aid classification"
                    className="divide-y divide-border/40 border-t border-border/40"
                  >
                    {CLASSIFICATION_OPTIONS.map((opt) => {
                      const Icon = opt.icon;
                      const isOn = selected.includes(opt.id);
                      const assigned = assignments[opt.id]?.length ?? 0;
                      const subtitle = String(t(opt.subtitleKey, { defaultValue: opt.defaultSubtitle }));
                      const eligible = entries.filter(({ member }) => isEligible(opt.id, member));

                      return (
                        <div
                          key={opt.id}
                          ref={(el) => {
                            rowRefs.current[opt.id] = el;
                          }}
                          data-flash={flashId === opt.id}
                          className={cn(
                            "fv-row transition-colors duration-200 data-[flash=true]:text-primary",
                            isOn && "bg-primary/[0.05]"
                          )}
                        >
                          <button
                            type="button"
                            role="checkbox"
                            aria-checked={isOn}
                            aria-controls={`fv-members-${opt.id}`}
                            onClick={() => toggleCategory(opt.id)}
                            className="fv-press-row group relative isolate flex min-h-[64px] w-full items-center gap-3 overflow-hidden px-5 py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/70 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-muted/20"
                          >
                            <Spotlight className="text-primary/[0.14]" />

                            {/* Hover previews the category colour; choosing it commits */}
                            <span
                              data-fv-tile
                              className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border/50 bg-muted/40"
                            >
                              <Icon
                                className={cn(
                                  "h-4 w-4 text-muted-foreground transition-opacity duration-200",
                                  isOn
                                    ? "opacity-0"
                                    : "[@media(hover:hover)_and_(pointer:fine)]:group-hover:opacity-40"
                                )}
                                aria-hidden="true"
                              />
                              <span
                                aria-hidden="true"
                                className={cn(
                                  "absolute inset-[-1px] flex items-center justify-center rounded-xl border transition-opacity duration-200",
                                  opt.bg,
                                  isOn
                                    ? "opacity-100"
                                    : "opacity-0 [@media(hover:hover)_and_(pointer:fine)]:group-hover:opacity-60"
                                )}
                              >
                                <Icon className={cn("h-4 w-4", opt.color)} />
                              </span>
                            </span>

                            <span className="min-w-0 flex-1">
                              <span className="block text-sm font-medium text-foreground">{titleById[opt.id]}</span>
                              <span className="mt-0.5 block text-xs leading-snug text-muted-foreground">
                                {subtitle}
                              </span>
                            </span>

                            {isOn && (
                              <span className="fv-rise shrink-0 rounded-full border border-border/50 px-2 py-0.5 text-[11px] tabular-nums text-muted-foreground">
                                <Swap id={assigned} className="inline-block">
                                  {assigned ? `${assigned} assigned` : "No members"}
                                </Swap>
                              </span>
                            )}
                            <Tick on={isOn} round />
                          </button>

                          {/* Members — a branch off the tile, like a timeline */}
                          <div id={`fv-members-${opt.id}`} className="fv-collapse" data-open={isOn} data-fresh={freshId === opt.id}>
                            <div>
                              <div className="relative pb-4 pl-[4.25rem] pr-5 before:absolute before:bottom-6 before:left-[2.375rem] before:top-0 before:w-px before:bg-border/60">
                                <p className="mb-2 text-xs text-muted-foreground">
                                  {opt.id === "orphan" ? "Select the orphaned members" : "Assign family members"}
                                </p>
                                {entries.length === 0 ? (
                                  <p className="text-xs italic text-muted-foreground">
                                    No members registered in this family yet.
                                  </p>
                                ) : eligible.length === 0 ? (
                                  <p className="text-xs italic text-muted-foreground">
                                    No eligible members for this category.
                                  </p>
                                ) : (
                                  <ul className="space-y-1.5">
                                    {eligible.map(({ member, key }, index) => {
                                      const owner = lockedBy[key];
                                      const lockedLabel =
                                        owner && owner !== opt.id
                                          ? `In ${titleById[owner] ?? "another category"}`
                                          : undefined;
                                      return (
                                        <li key={key} style={{ "--i": Math.min(index, 6) } as React.CSSProperties}>
                                          <MemberOption
                                            member={member}
                                            checked={assignments[opt.id]?.includes(key) ?? false}
                                            lockedLabel={lockedLabel}
                                            onToggle={() => toggleMember(opt.id, key)}
                                          />
                                        </li>
                                      );
                                    })}
                                  </ul>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>

                {/* Changes — what Save / Verify will do */}
                <section className="border-t border-border/50 px-5 py-4">
                  <SectionHeading icon={History} aside={changes.length ? String(changes.length) : undefined}>
                    Changes
                  </SectionHeading>
                  {changes.length === 0 ? (
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      No changes yet. Adjust the categories above to enable saving.
                    </p>
                  ) : (
                    <ol className="relative space-y-3">
                      <span aria-hidden="true" className="absolute bottom-2 left-[3px] top-2 w-px bg-border/60" />
                      {changes.map((c) => {
                        const body = (
                          <>
                            <p className="text-[13px] font-medium text-foreground">{c.title}</p>
                            {c.detail && <p className="mt-0.5 truncate text-xs text-muted-foreground">{c.detail}</p>}
                          </>
                        );
                        return (
                          <li key={c.id} className="fv-rise relative pl-5">
                            <span
                              aria-hidden="true"
                              className={cn(
                                "absolute left-0 top-[7px] h-[7px] w-[7px] rounded-full ring-4 ring-card",
                                TONE_DOT[c.tone]
                              )}
                            />
                            {c.id === "verify" ? (
                              body
                            ) : (
                              <button
                                type="button"
                                onClick={() => jumpToRow(c.id)}
                                aria-label={`${c.title}. Jump to this category`}
                                className="fv-press-row -mx-2 -my-1 block w-[calc(100%+1rem)] rounded-lg px-2 py-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/70 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-muted/40"
                              >
                                {body}
                              </button>
                            )}
                          </li>
                        );
                      })}
                    </ol>
                  )}
                </section>
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-4 bg-gradient-to-b from-card to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-4 bg-gradient-to-t from-card to-transparent"
              />
            </div>

            {/* ── Mobile dock ── */}
            <ActionBar
              placement="dock"
              label={primaryLabel}
              busyLabel={busyLabel}
              cancelLabel={cancelLabel}
              blocked={blocked}
              phase={phase}
                doneLabel={doneLabel}
              describedBy={isIncomplete ? HEAD_WARNING_ID : undefined}
              onConfirm={handleConfirm}
              onCancel={() => handleOpenChange(false)}
            />
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </>
  );
};

export default FamilyVerificationModal1;