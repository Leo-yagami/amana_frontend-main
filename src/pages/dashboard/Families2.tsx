// import React, { useState, useMemo, useRef, useLayoutEffect, useEffect, useCallback, useSyncExternalStore } from "react";
// import { useNavigate, useSearchParams } from "react-router-dom";
// import { useTranslation } from "react-i18next";
// import { useQuery, useQueryClient } from "@tanstack/react-query";
// import { createPortal } from "react-dom";
// import gsap from "gsap";
// import {
//   Search,
//   Plus,
//   MoreHorizontal,
//   ChevronDown,
//   ChevronUp,
//   ChevronRight,
//   Download,
//   Loader2,
//   CheckCircle2,
//   AlertCircle,
//   Clock,
//   Trash2,
//   Eye,
//   UserPlus,
//   Zap,
//   Edit2,
//   FileSpreadsheet,
//   Heart,
//   Users,
//   X,
//   Baby,
//   Accessibility,
//   Home,
//   CheckCircle,
//   SlidersHorizontal,
//   RotateCcw,
//   Sparkles,
//   ShieldCheck,
//   Check,
//   Layers,
//   Activity,
//   ListChecks,
//   CalendarDays,
// } from "lucide-react";

// import { familyApi, dashboardApi } from "@/services/api.service";
// import { Family, FamilyFilters } from "@/types/api";
// import { exportFamiliesToExcel } from "@/utils/familyExport";
// import { FamilyMoreFiltersContent } from "./components/FamilyMoreFiltersContent";
// import { countActiveExtendedFilters } from "@/utils/familyFilters";
// import { useHybridPaginationState } from "@/hooks/useHybridPagination";
// import { StreamPageWaymarker } from "@/components/dashboard/pagination/StreamPageWaymarker";
// import { KineticDialBead } from "@/components/dashboard/pagination/KineticDialBead";
// // import { HoldToLoadSentinel } from "@/components/dashboard/pagination/HoldToLoadSentinel";
// import { StreamSentinel } from "@/components/dashboard/pagination/StreamSentinel1";
// // import { useStreamPagination, buildStreamList } from "@/hooks/useStreamPagination";
// import { useStreamPagination, buildStreamList, useStableTotal } from "@/hooks/useStreamPagination";

// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Badge } from "@/components/ui/badge";
// import { Skeleton } from "@/components/ui/skeleton";
// import {
//   DropdownMenu,
//   DropdownMenuContent,
//   DropdownMenuItem,
//   DropdownMenuLabel,
//   DropdownMenuSeparator,
//   DropdownMenuTrigger,
// } from "@/components/ui/dropdown-menu";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
// } from "@/components/ui/select";
// import {
//   Popover,
//   PopoverContent,
//   PopoverTrigger,
// } from "@/components/ui/popover";
// import {
//   Sheet,
//   SheetContent,
//   SheetDescription,
//   SheetHeader,
//   SheetTitle,
// } from "@/components/ui/sheet";
// import { Checkbox } from "@/components/ui/checkbox";
// import { useToast } from "@/hooks/use-toast";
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
// import { cn } from "@/lib/utils";

// import RegistrationStatusBadge from "@/components/RegistrationStatusBadge";
// import FamilyVerificationModal from "./components/verification/FamilyVerificationModal";
// import BatchVerificationWizardModal from "./components/verification/BatchVerificationWizardModal";
// import { useFamilyStatusMutations } from "./components/verification/useFamilyStatusMutations";
// import { calculateClassificationStats } from "@/utils/classificationStats";
// import { isFamilyIncomplete, getEffectiveRegistrationStatus } from "@/utils/familyStatus";
// import FamilyClassificationBadge from "@/components/FamilyClassificationBadge";
// import QuickFamilyRegistrationModal from "./components/QuickFamilyRegistrationModal";
// import ImportFamiliesModal from "./components/ImportFamiliesModal";
// import { sidebarCollapsedStore } from "@/lib/sidebarStore";

// /* ══════════════════════════════════════════════════════════════════════════
//    Sheet Drag-Handle Component — Mobile hold & drag down interaction to close
//    ══════════════════════════════════════════════════════════════════════════ */
// const SheetHandle = ({ onClose }: { onClose?: () => void }) => {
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
//       sheetEl = (el.closest("[role='dialog'], [class*='SheetContent']") as HTMLElement) || el.parentElement;
//       if (sheetEl) sheetEl.style.transition = "none";
//     };

//     const handleMove = (clientY: number) => {
//       if (!dragging || !sheetEl) return;
//       currentY = clientY;
//       const dy = Math.max(0, currentY - startY);
//       sheetEl.style.transform = `translateY(${dy}px)`;
//       sheetEl.style.opacity = `${Math.max(0.3, 1 - dy / 350)}`;
//     };

//     const handleEnd = () => {
//       if (!dragging || !sheetEl) return;
//       dragging = false;
//       const dy = currentY - startY;
//       sheetEl.style.transition = "transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.25s ease";
//       if (dy > 60) {
//         sheetEl.style.transform = "translateY(100%)";
//         sheetEl.style.opacity = "0";
//         // Do NOT clear inline styles here. Clearing them causes the sheet to snap back to the top
//         // and triggers Radix's native exit animation, resulting in a "double modal" visual glitch.
//         // Radix will unmount the DOM node completely when onClose completes.
//         setTimeout(() => {
//           onClose();
//         }, 150);
//       } else {
//         sheetEl.style.transform = "translateY(0)";
//         sheetEl.style.opacity = "1";
//         setTimeout(() => {
//           if (sheetEl) {
//             sheetEl.style.transform = "";
//             sheetEl.style.opacity = "";
//             sheetEl.style.transition = "";
//           }
//         }, 250);
//       }
//     };

//     const onTouchStart = (e: TouchEvent) => handleStart(e.touches[0].clientY);
//     const onTouchMove = (e: TouchEvent) => { if (dragging) { handleMove(e.touches[0].clientY); e.preventDefault(); } };
//     const onTouchEnd = () => handleEnd();

//     const onMouseDown = (e: MouseEvent) => {
//       handleStart(e.clientY);
//       const onMM = (me: MouseEvent) => handleMove(me.clientY);
//       const onMU = () => {
//         handleEnd();
//         window.removeEventListener("mousemove", onMM);
//         window.removeEventListener("mouseup", onMU);
//       };
//       window.addEventListener("mousemove", onMM);
//       window.addEventListener("mouseup", onMU);
//     };

//     el.addEventListener("touchstart", onTouchStart, { passive: false });
//     el.addEventListener("touchmove", onTouchMove, { passive: false });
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
//     <div className="w-full py-2 flex justify-center items-center cursor-grab active:cursor-grabbing touch-none select-none shrink-0" ref={handleRef}>
//       <div className="h-1.5 w-12 rounded-full bg-muted-foreground/40 hover:bg-muted-foreground/60 active:bg-primary transition-colors" />
//     </div>
//   );
// };

// /* ══════════════════════════════════════════════════════════════════════════
//    Business logic helper — identical contract to Families1.tsx
//    ══════════════════════════════════════════════════════════════════════════ */
// function getEffectiveClassification(family: Family): string[] {
//   if (family.familyClassification && family.familyClassification.length > 0) {
//     return family.familyClassification;
//   }
//   const memberClasses = new Set(
//     (family.members || [])
//       .map((m: any) => m.memberClassification)
//       .filter(Boolean)
//   );
//   return memberClasses.size > 0 ? Array.from(memberClasses) : [];
// }

// /* ══════════════════════════════════════════════════════════════════════════
//    Responsive primitives
//    ══════════════════════════════════════════════════════════════════════════ */

// /** Single source of truth for viewport queries — subscribes, never polls. */
// function useMediaQuery(query: string): boolean {
//   const [matches, setMatches] = useState(() =>
//     typeof window !== "undefined" ? window.matchMedia(query).matches : false
//   );

//   useEffect(() => {
//     const mql = window.matchMedia(query);
//     const onChange = () => setMatches(mql.matches);
//     onChange();
//     mql.addEventListener("change", onChange);
//     return () => mql.removeEventListener("change", onChange);
//   }, [query]);

//   return matches;
// }

// /** Live reduced-motion flag (not a one-shot read) so mid-session OS changes apply. */
// function usePrefersReducedMotion(): boolean {
//   return useMediaQuery("(prefers-reduced-motion: reduce)");
// }

// /**
//  * Long-press → context actions. The touch-native replacement for onContextMenu.
//  * Cancels on scroll/drag so it never hijacks list scrolling.
//  */
// function useLongPress(
//   onLongPress: () => void,
//   { enabled = true, delay = 480, moveTolerance = 12 } = {}
// ) {
//   const timerRef = useRef<number | null>(null);
//   const originRef = useRef<{ x: number; y: number } | null>(null);
//   const firedRef = useRef(false);

//   const cancel = useCallback(() => {
//     if (timerRef.current !== null) {
//       window.clearTimeout(timerRef.current);
//       timerRef.current = null;
//     }
//     originRef.current = null;
//   }, []);

//   useEffect(() => cancel, [cancel]);

//   const onPointerDown = useCallback(
//     (e: React.PointerEvent) => {
//       if (!enabled || e.pointerType === "mouse") return;
//       firedRef.current = false;
//       originRef.current = { x: e.clientX, y: e.clientY };
//       timerRef.current = window.setTimeout(() => {
//         timerRef.current = null;
//         firedRef.current = true;
//         const nav = navigator as Navigator & { vibrate?: (p: number) => boolean };
//         if (typeof nav.vibrate === "function") nav.vibrate(12);
//         onLongPress();
//       }, delay);
//     },
//     [enabled, delay, onLongPress]
//   );

//   const onPointerMove = useCallback(
//     (e: React.PointerEvent) => {
//       const origin = originRef.current;
//       if (!origin || timerRef.current === null) return;
//       if (Math.hypot(e.clientX - origin.x, e.clientY - origin.y) > moveTolerance) cancel();
//     },
//     [cancel, moveTolerance]
//   );

//   return {
//     handlers: {
//       onPointerDown,
//       onPointerMove,
//       onPointerUp: cancel,
//       onPointerCancel: cancel,
//       onPointerLeave: cancel,
//     },
//     consumeLongPress: () => {
//       if (!firedRef.current) return false;
//       firedRef.current = false;
//       return true;
//     },
//   };
// }

// /* ══════════════════════════════════════════════════════════════════════════
//    Column model — generalises the sidebarCollapsedStore column trick into a
//    real viewport tier. One array feeds header + skeleton + rows, so there is
//    no width at which the table can look half-migrated.
//    ══════════════════════════════════════════════════════════════════════════ */

// type ColumnKey =
//   | "select"
//   | "family"
//   | "code"
//   | "status"
//   | "classification"
//   | "urgency"
//   | "registered"
//   | "actions";

// const COLUMN_WIDTH: Record<ColumnKey, string> = {
//   select: "44px",
//   family: "minmax(0, 1.6fr)",
//   code: "minmax(0, 1fr)",
//   status: "minmax(0, 1fr)",
//   classification: "minmax(0, 1fr)",
//   urgency: "minmax(0, 0.9fr)",
//   registered: "minmax(0, 1fr)",
//   actions: "88px",
// };

// /** tier 1 = lg, tier 2 = xl, tier 3 = 2xl (or xl with the sidebar collapsed). */
// function columnsForTier(tier: number): ColumnKey[] {
//   const cols: ColumnKey[] = ["select", "family"];
//   if (tier >= 2) cols.push("code");
//   cols.push("status", "classification", "urgency");
//   if (tier >= 3) cols.push("registered");
//   cols.push("actions");
//   return cols;
// }

// /* ══════════════════════════════════════════════════════════════════════════
//    Expandable Classification Card — GSAP FLIP.
//    Desktop: centred 600px dialog. Mobile: bottom sheet, same FLIP-from-trigger
//    motion, same staggered reveals, same count-up. transform/opacity + geometry
//    only; no filter blur on mobile (expensive on low-end GPUs).
//    ══════════════════════════════════════════════════════════════════════════ */
// const ExpandableClassificationCard = ({
//   classifications,
//   memberClassificationStats,
//   totalVerified,
//   t,
//   isCompact,
//   reducedMotion,
// }: {
//   classifications: { orphan: number; disabled_disease: number; old_age: number; single_mother: number; mixed: number };
//   memberClassificationStats: { orphan: number; disabled_disease: number; old_age: number; single_mother: number; mixed: number; totalMembers: number };
//   totalVerified: number;
//   t: (key: string) => string;
//   isCompact: boolean;
//   reducedMotion: boolean;
// }) => {
//   const [phase, setPhase] = useState<"closed" | "opening" | "open" | "closing">("closed");
//   const isAnimating = useRef(false);
//   const triggerRef = useRef<HTMLDivElement>(null);
//   const containerRef = useRef<HTMLDivElement>(null);
//   const contentRef = useRef<HTMLDivElement>(null);
//   const backdropRef = useRef<HTMLDivElement>(null);
//   const closeBtnRef = useRef<HTMLButtonElement>(null);
//   const dialogTitleId = useRef(`expand-class-${Date.now()}`);
//   const itemsRef = useRef<(HTMLDivElement | null)[]>([]);
//   const barsRef = useRef<(HTMLDivElement | null)[]>([]);
//   const countsFamilyRef = useRef<(HTMLSpanElement | null)[]>([]);
//   const countsMemberRef = useRef<(HTMLSpanElement | null)[]>([]);
//   const iconsRef = useRef<(HTMLDivElement | null)[]>([]);

//   // Live refs so an in-flight timeline reads the current mode, not a stale closure.
//   const compactRef = useRef(isCompact);
//   compactRef.current = isCompact;
//   const reducedRef = useRef(reducedMotion);
//   reducedRef.current = reducedMotion;

//   function open() {
//     if (phase !== "closed" || isAnimating.current) return;
//     isAnimating.current = true;
//     setPhase("opening");
//   }

//   function close() {
//     if (phase !== "open" || isAnimating.current) return;
//     isAnimating.current = true;
//     setPhase("closing");
//   }

//   const totalClassified =
//     (classifications.orphan || 0) +
//     (classifications.disabled_disease || 0) +
//     (classifications.old_age || 0) +
//     (classifications.single_mother || 0) +
//     (classifications.mixed || 0);

//   const memberTotalClassified =
//     (memberClassificationStats.orphan || 0) +
//     (memberClassificationStats.disabled_disease || 0) +
//     (memberClassificationStats.old_age || 0) +
//     (memberClassificationStats.single_mother || 0) +
//     (memberClassificationStats.mixed || 0);

//   const classificationItems = [
//     {
//       key: "orphan", label: t("dashboard.classifications.orphan") || "Orphan Family", icon: Baby,
//       color: "text-blue-500 dark:text-blue-400", barGradient: "bg-gradient-to-r from-blue-600 to-cyan-400",
//       bgGlow: "bg-blue-500/10 border-blue-500/20",
//       count: classifications.orphan || 0, memberCount: memberClassificationStats.orphan || 0,
//     },
//     {
//       key: "disabled_disease", label: t("dashboard.classifications.disabled_disease") || "Disabled / Chronic Illness", icon: Heart,
//       color: "text-pink-500 dark:text-pink-400", barGradient: "bg-gradient-to-r from-pink-600 to-rose-400",
//       bgGlow: "bg-pink-500/10 border-pink-500/20",
//       count: classifications.disabled_disease || 0, memberCount: memberClassificationStats.disabled_disease || 0,
//     },
//     {
//       key: "old_age", label: t("dashboard.classifications.old_age") || "Elderly Headed", icon: Accessibility,
//       color: "text-purple-500 dark:text-purple-400", barGradient: "bg-gradient-to-r from-purple-600 to-indigo-400",
//       bgGlow: "bg-purple-500/10 border-purple-500/20",
//       count: classifications.old_age || 0, memberCount: memberClassificationStats.old_age || 0,
//     },
//     {
//       key: "single_mother", label: t("dashboard.classifications.single_mother") || "Single Mother", icon: Home,
//       color: "text-amber-500 dark:text-amber-400", barGradient: "bg-gradient-to-r from-amber-600 to-orange-400",
//       bgGlow: "bg-amber-500/10 border-amber-500/20",
//       count: classifications.single_mother || 0, memberCount: memberClassificationStats.single_mother || 0,
//     },
//     {
//       key: "mixed", label: t("dashboard.classifications.mixed") || "Mixed Classification", icon: Layers,
//       color: "text-slate-600 dark:text-slate-400", barGradient: "bg-gradient-to-r from-gray-600 to-slate-400",
//       bgGlow: "bg-gray-500/10 border-gray-500/20",
//       count: classifications.mixed || 0, memberCount: memberClassificationStats.mixed || 0,
//     },
//   ];
//   const maxCount = Math.max(1, ...classificationItems.map((i) => i.count));
//   const targetCounts = classificationItems.map((i) => i.count);
//   const targetMemberCounts = classificationItems.map((i) => i.memberCount);

//   /** The one piece of breakpoint maths the FLIP needs: where the panel lands. */
//   const resolveTargetGeometry = () => {
//     const vw = window.innerWidth;
//     const vh = window.innerHeight;

//     if (compactRef.current) {
//       // Bottom sheet: full-bleed minus a hairline gutter, anchored to the thumb zone.
//       const gutter = 8;
//       const height = Math.min(vh * 0.86, 600);
//       return {
//         width: vw - gutter * 2,
//         left: gutter,
//         top: vh - height - gutter,
//         height,
//         borderRadius: 28,
//       };
//     }

//     const targetW = Math.min(600, vw * 0.92);
//     const height = Math.min(585, vh * 0.88);
//     return {
//       width: targetW,
//       left: (vw - targetW) / 2,
//       top: Math.max(24, (vh - 585) / 2),
//       height,
//       borderRadius: 24,
//     };
//   };

//   // ── Opening ──
//   useLayoutEffect(() => {
//     if (phase !== "opening") return;
//     const trigger = triggerRef.current;
//     const container = containerRef.current;
//     const backdrop = backdropRef.current;
//     const content = contentRef.current;
//     if (!trigger || !container || !backdrop || !content) return;

//     const compact = compactRef.current;
//     const rect = trigger.getBoundingClientRect();
//     const target = resolveTargetGeometry();

//     const items = classificationItems.map((_, i) => itemsRef.current[i]).filter(Boolean) as HTMLDivElement[];
//     const bars = classificationItems.map((_, i) => barsRef.current[i]).filter(Boolean) as HTMLDivElement[];
//     const famCounts = classificationItems.map((_, i) => countsFamilyRef.current[i]).filter(Boolean) as HTMLSpanElement[];
//     const memCounts = classificationItems.map((_, i) => countsMemberRef.current[i]).filter(Boolean) as HTMLSpanElement[];
//     const iconEls = classificationItems.map((_, i) => iconsRef.current[i]).filter(Boolean) as HTMLDivElement[];

//     gsap.set(container, { top: rect.top, left: rect.left, width: rect.width, height: rect.height, borderRadius: 16, autoAlpha: 0 });
//     gsap.set(content, { autoAlpha: 0 });
//     gsap.set(backdrop, { autoAlpha: 0 });
//     // Mobile: no blur filter — transform/opacity only keeps this cheap on low-end GPUs.
//     gsap.set(items, compact ? { autoAlpha: 0, y: 16 } : { autoAlpha: 0, y: 20, filter: "blur(6px)" });
//     gsap.set(iconEls, { scale: 0.5, autoAlpha: 0 });
//     gsap.set(bars, { width: "0%" });
//     famCounts.forEach((el) => { el.textContent = "0"; });
//     memCounts.forEach((el) => { el.textContent = "0"; });

//     const finish = () => {
//       isAnimating.current = false;
//       setPhase("open");
//       document.body.style.overflow = "hidden";
//       famCounts.forEach((el, i) => { el.textContent = String(targetCounts[i]); });
//       memCounts.forEach((el, i) => { el.textContent = String(targetMemberCounts[i]); });
//       bars.forEach((el, i) => { el.style.width = `${(targetCounts[i] / maxCount) * 100}%`; });
//       requestAnimationFrame(() => closeBtnRef.current?.focus());
//     };

//     if (reducedRef.current) {
//       const tl = gsap.timeline({ onComplete: finish });
//       tl.set(container, { autoAlpha: 1, ...target }, 0);
//       tl.set(items, { autoAlpha: 1, y: 0, filter: "blur(0px)" }, 0);
//       tl.set(iconEls, { scale: 1, autoAlpha: 1 }, 0);
//       tl.set(content, { autoAlpha: 1 }, 0);
//       tl.set(backdrop, { autoAlpha: 1 }, 0);
//       bars.forEach((el, i) => { tl.set(el, { width: `${(targetCounts[i] / maxCount) * 100}%` }, 0); });
//       return () => { tl.kill(); };
//     }

//     // Mobile trims the choreography (~0.95s vs ~1.85s) so it never feels sluggish on touch.
//     const tl = gsap.timeline({ onComplete: finish });
//     if (compact) {
//       tl.to(trigger, { scale: 0.97, duration: 0.08, ease: "power2.in" }, 0).to(trigger, { scale: 1, duration: 0.14, ease: "power2.out" }, 0.08);
//       tl.to(container, { autoAlpha: 1, duration: 0.12, ease: "power1.out" }, 0.16);
//       tl.to(trigger, { autoAlpha: 0, duration: 0.12, ease: "power1.out" }, 0.16);
//       tl.to(container, { ...target, duration: 0.52, ease: "expo.inOut" }, 0.18);
//       tl.to(backdrop, { autoAlpha: 1, duration: 0.3, ease: "power2.out" }, 0.2);
//       tl.to(content, { autoAlpha: 1, duration: 0.24, ease: "power2.out" }, 0.42);
//       tl.to(items, { autoAlpha: 1, y: 0, duration: 0.36, ease: "expo.out", stagger: 0.045 }, 0.48);
//       tl.to(iconEls, { scale: 1, autoAlpha: 1, duration: 0.32, ease: "back.out(1.6)", stagger: 0.045 }, 0.52);
//       bars.forEach((el, i) => { tl.to(el, { width: `${(targetCounts[i] / maxCount) * 100}%`, duration: 0.46, ease: "expo.out" }, 0.66); });
//       famCounts.forEach((el, i) => { const obj = { val: 0 }; tl.to(obj, { val: targetCounts[i], duration: 0.5, ease: "expo.out", onUpdate: () => { el.textContent = String(Math.round(obj.val)); } }, 0.72); });
//       memCounts.forEach((el, i) => { const obj = { val: 0 }; tl.to(obj, { val: targetMemberCounts[i], duration: 0.44, ease: "expo.out", onUpdate: () => { el.textContent = String(Math.round(obj.val)); } }, 0.78); });
//       return () => { tl.kill(); };
//     }

//     tl.to(trigger, { scale: 0.96, duration: 0.1, ease: "power2.in" }, 0).to(trigger, { scale: 1, duration: 0.18, ease: "power2.out" }, 0.1);
//     tl.to(container, { autoAlpha: 1, duration: 0.18, ease: "power1.out" }, 0.28);
//     tl.to(trigger, { autoAlpha: 0, duration: 0.18, ease: "power1.out" }, 0.28);
//     tl.to(container, { ...target, duration: 0.7, ease: "expo.inOut" }, 0.3);
//     tl.to(backdrop, { autoAlpha: 1, duration: 0.4, ease: "power2.out" }, 0.35);
//     tl.to(content, { autoAlpha: 1, duration: 0.3, ease: "power2.out" }, 0.7);
//     tl.to(items, { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 0.45, ease: "expo.out", stagger: 0.06 }, 0.78);
//     tl.to(iconEls, { scale: 1, autoAlpha: 1, duration: 0.4, ease: "back.out(1.7)", stagger: 0.06 }, 0.82);
//     bars.forEach((el, i) => { tl.to(el, { width: `${(targetCounts[i] / maxCount) * 100}%`, duration: 0.6, ease: "expo.out" }, 1.05); });
//     famCounts.forEach((el, i) => { const obj = { val: 0 }; tl.to(obj, { val: targetCounts[i], duration: 0.7, ease: "expo.out", onUpdate: () => { el.textContent = String(Math.round(obj.val)); } }, 1.15); });
//     memCounts.forEach((el, i) => { const obj = { val: 0 }; tl.to(obj, { val: targetMemberCounts[i], duration: 0.6, ease: "expo.out", onUpdate: () => { el.textContent = String(Math.round(obj.val)); } }, 1.25); });

//     return () => { tl.kill(); };
//   }, [phase]);

//   // ── Closing ──
//   useLayoutEffect(() => {
//     if (phase !== "closing") return;
//     const trigger = triggerRef.current;
//     const container = containerRef.current;
//     const backdrop = backdropRef.current;
//     const content = contentRef.current;
//     if (!trigger || !container || !backdrop || !content) return;

//     const compact = compactRef.current;
//     const rect = trigger.getBoundingClientRect();
//     const target = { top: rect.top, left: rect.left, width: rect.width, height: rect.height };
//     const items = classificationItems.map((_, i) => itemsRef.current[i]).filter(Boolean) as HTMLDivElement[];
//     const bars = classificationItems.map((_, i) => barsRef.current[i]).filter(Boolean) as HTMLDivElement[];
//     const famCounts = classificationItems.map((_, i) => countsFamilyRef.current[i]).filter(Boolean) as HTMLSpanElement[];
//     const memCounts = classificationItems.map((_, i) => countsMemberRef.current[i]).filter(Boolean) as HTMLSpanElement[];

//     const finish = () => {
//       isAnimating.current = false;
//       setPhase("closed");
//       document.body.style.overflow = "";
//       trigger.focus();
//     };

//     if (reducedRef.current) {
//       const tl = gsap.timeline({ onComplete: finish });
//       tl.set([backdrop, content, container], { autoAlpha: 0 }, 0);
//       tl.set(trigger, { autoAlpha: 1 }, 0);
//       return () => { tl.kill(); };
//     }

//     const speed = compact ? 0.78 : 1;
//     const tl = gsap.timeline({ onComplete: finish });
//     famCounts.forEach((el, i) => { const obj = { val: targetCounts[i] }; tl.to(obj, { val: 0, duration: 0.25 * speed, ease: "power2.in", onUpdate: () => { el.textContent = String(Math.round(obj.val)); } }, 0); });
//     memCounts.forEach((el, i) => { const obj = { val: targetMemberCounts[i] }; tl.to(obj, { val: 0, duration: 0.2 * speed, ease: "power2.in", onUpdate: () => { el.textContent = String(Math.round(obj.val)); } }, 0.05); });
//     tl.to(bars, { width: "0%", duration: 0.25 * speed, ease: "power2.in" }, 0);
//     tl.to([...items].reverse(), compact
//       ? { autoAlpha: 0, y: 8, duration: 0.18, ease: "power2.in", stagger: 0.02 }
//       : { autoAlpha: 0, y: 10, filter: "blur(3px)", duration: 0.2, ease: "power2.in", stagger: 0.03 }, 0.12);
//     tl.to(backdrop, { autoAlpha: 0, duration: 0.3 * speed, ease: "power2.in" }, 0.22);
//     tl.to(content, { autoAlpha: 0, duration: 0.15, ease: "power1.in" }, 0.22);
//     tl.to(container, { ...target, borderRadius: 16, duration: 0.5 * speed, ease: "expo.inOut" }, 0.26);
//     tl.to(container, { autoAlpha: 0, duration: 0.1, ease: "power1.in" }, 0.26 + 0.36 * speed);
//     tl.set(trigger, { autoAlpha: 1 }, 0.26 + 0.42 * speed);

//     return () => { tl.kill(); };
//   }, [phase]);

//   // Escape closes — parity with the desktop dialog contract.
//   useEffect(() => {
//     if (phase !== "open") return;
//     const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
//     window.addEventListener("keydown", onKey);
//     return () => window.removeEventListener("keydown", onKey);
//   }, [phase]);

//   // Release the scroll lock if this unmounts mid-animation.
//   useEffect(() => () => { document.body.style.overflow = ""; }, []);

//   const showPortal = phase !== "closed";

//   return (
//     <>
//       {/* Ribbon Segment Trigger (FLIP origin) */}
//       <div
//         ref={triggerRef}
//         onClick={open}
//         className="ribbon-segment group relative flex snap-start items-center gap-2.5 px-4 py-3 sm:px-5 cursor-pointer select-none transition-colors duration-500 min-h-[60px] min-w-[190px] sm:min-w-[200px] flex-1 border-l-[3px] border-primary/50 overflow-hidden bg-transparent active:bg-primary/10"
//         role="button"
//         tabIndex={0}
//         aria-haspopup="dialog"
//         aria-expanded={phase === "open" || phase === "opening"}
//         onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } }}
//       >
//         <div className="absolute inset-0 bg-gradient-to-r from-primary/15 via-primary/5 to-transparent dark:from-primary/20 dark:via-primary/10 opacity-0 group-hover:opacity-100 transition-all duration-700 ease-out -translate-x-4 group-hover:translate-x-0 pointer-events-none" />

//         <span className="absolute top-2.5 right-2.5 w-1.5 h-1.5 rounded-full bg-primary motion-safe:animate-pulse z-10" />

//         <div className="relative z-10 w-8 h-8 rounded-xl bg-background/50 backdrop-blur-sm border border-white/20 dark:border-white/10 flex items-center justify-center text-primary shrink-0 group-hover:scale-110 transition-transform duration-500 ease-out shadow-sm">
//           <Sparkles className="w-4 h-4" />
//         </div>

//         <div className="relative z-10 min-w-0 flex-1">
//           <div className="text-[10px] uppercase tracking-wider text-primary/70 font-semibold leading-none mb-1 flex items-center gap-1 group-hover:text-primary transition-colors duration-500">
//             Classifications
//             <ChevronRight className="w-3 h-3 opacity-60 lg:opacity-0 lg:group-hover:opacity-100 transition-all duration-500 ease-out lg:-translate-x-2 lg:group-hover:translate-x-0" />
//           </div>
//           <div className="flex items-baseline gap-1.5">
//             <span className="text-lg font-extrabold tabular-nums text-foreground leading-none">{totalVerified}</span>
//             <span className="text-[10px] text-muted-foreground font-medium truncate group-hover:text-foreground/70 transition-colors duration-500">
//               {totalClassified} fam · {memberTotalClassified}/{memberClassificationStats.totalMembers} mem
//             </span>
//           </div>
//         </div>
//       </div>

//       {/* Portal panel — centred dialog on desktop, bottom sheet on mobile */}
//       {showPortal &&
//         createPortal(
//           <>
//             <div
//               ref={backdropRef}
//               onClick={close}
//               className="fixed inset-0 z-[998] bg-background/80 backdrop-blur-xl"
//               style={{ visibility: "hidden", opacity: 0 }}
//             />
//             <div
//               ref={containerRef}
//               role="dialog"
//               aria-modal="true"
//               aria-labelledby={dialogTitleId.current}
//               className="fixed z-[999] flex flex-col overflow-hidden rounded-3xl border border-primary/20 bg-card/95 shadow-2xl backdrop-blur-2xl"
//               style={{ visibility: "hidden" }}
//             >
//               {/* ── PINNED HEADER (Stays fixed at top on scroll) ── */}
//               <div className="px-4 sm:px-6 pt-4 pb-3 border-b border-border/40 bg-card/95 backdrop-blur-md shrink-0">
//                 <div className="flex items-start justify-between gap-3">
//                   <div className="flex items-center gap-3 min-w-0">
//                     <div className="w-10 h-10 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shadow-inner shrink-0">
//                       <ShieldCheck className="w-5 h-5" />
//                     </div>
//                     <div className="min-w-0">
//                       <h3 id={dialogTitleId.current} className="text-base sm:text-lg font-bold tracking-tight text-foreground">
//                         {t("dashboard.classifications.title") || "Family Classifications"}
//                       </h3>
//                       <p className="mt-0.5 text-xs text-muted-foreground">
//                         {totalClassified} classified families &middot; {memberTotalClassified} registered members
//                       </p>
//                     </div>
//                   </div>
//                   <button
//                     ref={closeBtnRef}
//                     type="button"
//                     onClick={close}
//                     aria-label="Close classifications"
//                     className="flex h-11 w-11 lg:h-8 lg:w-8 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground active:bg-muted transition-colors border border-transparent hover:border-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
//                   >
//                     <X className="h-4 w-4" />
//                   </button>
//                 </div>
//               </div>

//               {/* ── SCROLLABLE CARDS CONTAINER ── */}
//               <div
//                 ref={contentRef}
//                 className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6 space-y-2.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
//                 data-lenis-prevent
//               >

//                 <div className="space-y-2.5">
//                   {classificationItems.map((item, i) => (
//                     <div
//                       key={item.key}
//                       ref={(el) => { itemsRef.current[i] = el; }}
//                       className="group bg-muted/20 hover:bg-muted/40 border border-border/40 hover:border-border/80 transition-colors rounded-2xl p-3 space-y-2"
//                     >
//                       <div className="flex items-center justify-between gap-2">
//                         <div className="flex items-center gap-3 min-w-0">
//                           <div
//                             ref={(el) => { iconsRef.current[i] = el; }}
//                             className={`w-8 h-8 rounded-xl ${item.bgGlow} flex items-center justify-center border shrink-0`}
//                           >
//                             <item.icon className={`h-4 w-4 ${item.color}`} />
//                           </div>
//                           <div className="min-w-0">
//                             <span className="text-sm font-semibold text-foreground block truncate">{item.label}</span>
//                             <span className="text-[11px] text-muted-foreground">Classification Category</span>
//                           </div>
//                         </div>

//                         <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
//                           <div className="bg-background/80 backdrop-blur-md px-2 sm:px-2.5 py-0.5 rounded-xl border border-border/40 text-right">
//                             <span ref={(el) => { countsFamilyRef.current[i] = el; }} className="text-sm font-bold text-foreground tabular-nums">
//                               {item.count}
//                             </span>
//                             <span className="ml-1 text-[10px] uppercase tracking-wider text-muted-foreground font-medium">fam</span>
//                           </div>
//                           <div className="bg-background/80 backdrop-blur-md px-2 sm:px-2.5 py-0.5 rounded-xl border border-border/40 text-right">
//                             <span ref={(el) => { countsMemberRef.current[i] = el; }} className="text-sm font-bold text-foreground tabular-nums">
//                               {item.memberCount}
//                             </span>
//                             <span className="ml-1 text-[10px] uppercase tracking-wider text-muted-foreground font-medium">mem</span>
//                           </div>
//                         </div>
//                       </div>

//                       <div className="h-1.5 rounded-full bg-muted/60 overflow-hidden relative">
//                         <div
//                           ref={(el) => { barsRef.current[i] = el; }}
//                           className={`h-full rounded-full ${item.barGradient} shadow-sm`}
//                           style={{ width: "0%" }}
//                         />
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               </div>
//             </div>
//           </>,
//           document.body
//         )}
//     </>
//   );
// };
// /* ══════════════════════════════════════════════════════════════════════════
//    Action model — one list drives the desktop dropdown, the desktop context
//    dock and the mobile long-press sheet, so no surface can drift out of sync.
//    ══════════════════════════════════════════════════════════════════════════ */
// type FamilyAction = {
//   key: string;
//   label: string;
//   icon: React.ComponentType<{ className?: string }>;
//   tone?: "default" | "primary" | "success" | "destructive";
//   run: () => void;
// };

// const TONE_TEXT: Record<NonNullable<FamilyAction["tone"]>, string> = {
//   default: "text-foreground",
//   primary: "text-primary",
//   success: "text-success",
//   destructive: "text-destructive",
// };

// const TONE_ICON: Record<NonNullable<FamilyAction["tone"]>, string> = {
//   default: "text-muted-foreground",
//   primary: "text-primary",
//   success: "text-success",
//   destructive: "text-destructive",
// };

// const getUrgencyBadge = (level: string) => {
//   switch (level) {
//     case "critical": return <Badge className="bg-destructive/10 text-destructive border-none shadow-none text-xs hover:bg-destructive/20 transition-colors px-2 py-0.5 rounded-sm">Critical</Badge>;
//     case "high": return <Badge className="bg-orange-500/10 text-orange-600 border-none shadow-none text-xs hover:bg-orange-500/20 transition-colors px-2 py-0.5 rounded-sm">High</Badge>;
//     case "medium": return <Badge className="bg-blue-500/10 text-blue-600 border-none shadow-none text-xs hover:bg-blue-500/20 transition-colors px-2 py-0.5 rounded-sm">Medium</Badge>;
//     default: return <Badge className="bg-muted text-muted-foreground border-none shadow-none text-xs hover:bg-muted/80 transition-colors px-2 py-0.5 rounded-sm">Low</Badge>;
//   }
// };

// /* ══════════════════════════════════════════════════════════════════════════
//    FamilyRecord — one record, two shapes. Card below lg, grid row at lg+.
//    Module scope + memo: rows must not remount when the page re-renders (e.g.
//    while typing in search), which would kill the entrance tween mid-flight.
//    ══════════════════════════════════════════════════════════════════════════ */
// type FamilyRecordProps = {
//   family: Family;
//   t: (key: string) => string;
//   isCardView: boolean;
//   columns: ColumnKey[];
//   gridTemplate: string;
//   columnTier: number;
//   hasHover: boolean;
//   selectionMode: boolean;
//   isSelected: boolean;
//   isContextTarget: boolean;
//   actions: FamilyAction[];
//   onOpen: (family: Family) => void;
//   onToggleSelect: (id: string) => void;
//   onContextRequest: (family: Family) => void;
// };

// /** Only re-render a record when something it actually displays changed. */
// function recordPropsEqual(a: FamilyRecordProps, b: FamilyRecordProps) {
//   return (
//     a.family === b.family &&
//     a.isCardView === b.isCardView &&
//     a.gridTemplate === b.gridTemplate &&
//     a.columnTier === b.columnTier &&
//     a.hasHover === b.hasHover &&
//     a.selectionMode === b.selectionMode &&
//     a.isSelected === b.isSelected &&
//     a.isContextTarget === b.isContextTarget &&
//     a.actions === b.actions &&
//     a.columns === b.columns &&
//     a.t === b.t &&
//     a.onOpen === b.onOpen &&
//     a.onToggleSelect === b.onToggleSelect &&
//     a.onContextRequest === b.onContextRequest
//   );
// }

// const FamilyRecord = React.memo(function FamilyRecord({
//   family,
//   t,
//   isCardView,
//   columns,
//   gridTemplate,
//   columnTier,
//   hasHover,
//   selectionMode,
//   isSelected,
//   isContextTarget,
//   actions,
//   onOpen,
//   onToggleSelect,
//   onContextRequest,
// }: FamilyRecordProps) {
//   const classification = getEffectiveClassification(family);

//   const { handlers: longPressHandlers, consumeLongPress } = useLongPress(
//     () => onContextRequest(family),
//     { enabled: !hasHover }
//   );

//   const activate = () => {
//     // A long-press already consumed this gesture — don't also navigate.
//     if (consumeLongPress()) return;
//     if (selectionMode) {
//       onToggleSelect(family._id);
//       return;
//     }
//     onOpen(family);
//   };

//   const rowActionMenu = (
//     <DropdownMenu>
//       <DropdownMenuTrigger asChild>
//         <Button
//           variant="ghost"
//           aria-label={`Actions for ${family.familyName}`}
//           className={cn(
//             "h-11 w-11 lg:h-8 lg:w-8 p-0 rounded-xl lg:rounded-md border border-transparent",
//             "hover:bg-background hover:border-border active:bg-muted transition-colors shadow-sm",
//             // Hover-to-reveal is pointer-only; on touch the trigger is always visible.
//             hasHover && "opacity-0 group-hover:opacity-100 focus-visible:opacity-100 data-[state=open]:opacity-100"
//           )}
//         >
//           <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
//         </Button>
//       </DropdownMenuTrigger>
//       <DropdownMenuContent align="end" className="w-56 rounded-xl shadow-xl border-border/40 p-1">
//         {actions.map((action, i) => (
//           <React.Fragment key={action.key}>
//             {action.key === "delete" && i > 0 && <DropdownMenuSeparator className="bg-border/40 my-1" />}
//             <DropdownMenuItem
//               onClick={action.run}
//               className={cn(
//                 "rounded-lg cursor-pointer py-2.5 lg:py-2 min-h-[44px] lg:min-h-0",
//                 action.tone && action.tone !== "default" && `${TONE_TEXT[action.tone]} font-medium`,
//                 action.tone === "destructive" && "focus:text-destructive focus:bg-destructive/10"
//               )}
//             >
//               <action.icon className={cn("mr-2 h-4 w-4 opacity-70", action.tone && TONE_ICON[action.tone])} />
//               {action.label}
//             </DropdownMenuItem>
//           </React.Fragment>
//         ))}
//       </DropdownMenuContent>
//     </DropdownMenu>
//   );

//   const incomplete = isFamilyIncomplete(family);
//   const effectiveStatus = getEffectiveRegistrationStatus(family);

//   /* ── CARD SHAPE (below lg) ── */
//   if (isCardView) {
//     return (
//       <div
//         {...longPressHandlers}
//         onClick={activate}
//         role="button"
//         tabIndex={0}
//         aria-label={`${family.familyName}, ${family.familyCode}`}
//         aria-pressed={selectionMode ? isSelected : undefined}
//         onKeyDown={(e) => {
//           if (e.key === "Enter" || e.key === " ") { e.preventDefault(); activate(); }
//         }}
//         style={{ clipPath: "inset(0 round 1rem)" }}
//         className={cn(
//           "family-row group relative flex flex-col gap-3 rounded-2xl border p-3.5 text-sm z-10 [clip-path:inset(0)]",
//           "bg-background/40 backdrop-blur-xl backdrop-saturate-150 border-white/10 dark:border-white/5 shadow-[0_8px_32px_0_rgba(0,0,0,0.05)] transition-[background-color,border-color,box-shadow] duration-200 ease-out",
//           "active:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
//           // pan-y keeps the list scrollable while long-press is armed; callout off
//           // stops iOS from opening its own text menu on hold.
//           "[touch-action:pan-y] [-webkit-touch-callout:none] select-none",
//           (isSelected || isContextTarget) && "bg-primary/10 border-primary/40 ring-1 ring-primary/20"
//         )}
//       >
//         <div className="flex items-start gap-3">
//           {selectionMode && (
//             <div
//               className="flex h-11 w-11 -m-1.5 shrink-0 items-center justify-center"
//               onClick={(e) => { e.stopPropagation(); onToggleSelect(family._id); }}
//             >
//               <Checkbox
//                 checked={isSelected}
//                 aria-label={`Select ${family.familyName}`}
//                 onCheckedChange={() => onToggleSelect(family._id)}
//                 className="h-5 w-5 border-muted-foreground/40 data-[state=checked]:bg-primary data-[state=checked]:border-primary"
//               />
//             </div>
//           )}

//           <div className="min-w-0 flex-1">
//             <div className="flex items-center gap-2">
//               <span className="font-semibold text-foreground truncate">{family.familyName}</span>
//               <span className="shrink-0 font-mono text-[10px] text-muted-foreground bg-muted/60 px-1.5 py-0.5 rounded">
//                 {family.familyCode}
//               </span>
//             </div>
//             <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
//               {incomplete ? (
//                 <span className="inline-flex items-center gap-1 text-destructive font-semibold">
//                   <AlertCircle className="w-3 h-3 shrink-0" /> No Head (Incomplete)
//                 </span>
//               ) : (
//                 <span className="truncate max-w-[120px] sm:max-w-[200px]">{family.familyHead}</span>
//               )}
//               <span aria-hidden="true" className="shrink-0">•</span>
//               <span className="shrink-0">{family?.members?.length || 0} members</span>
//               <span aria-hidden="true" className="shrink-0">•</span>
//               <span className="flex items-center gap-1 shrink-0 tabular-nums">
//                 <CalendarDays className="h-3 w-3 opacity-70" aria-hidden="true" />
//                 {new Date(family.createdAt).toLocaleDateString()}
//               </span>
//             </div>
//           </div>

//           <div className="shrink-0" onClick={(e) => e.stopPropagation()}>
//             {rowActionMenu}
//           </div>
//         </div>

//         <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
//           <RegistrationStatusBadge status={effectiveStatus} size="sm" />
//           {classification.length > 0 ? (
//             <FamilyClassificationBadge classification={classification} t={t} short />
//           ) : (
//             <span className="text-xs text-muted-foreground italic opacity-70">No classification</span>
//           )}
//           {getUrgencyBadge(family.urgencyLevel || "low")}
//         </div>
//       </div>
//     );
//   }

//   /* ── TABLE SHAPE (lg and up) ── */
//   const showCode = columns.includes("code");
//   const showRegistered = columns.includes("registered");

//   return (
//     <div
//       onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); onContextRequest(family); }}
//       style={{ gridTemplateColumns: gridTemplate }}
//       className={cn(
//         "family-row group grid items-center gap-4 py-2.5 px-4 border-b border-border/20 relative z-0 text-sm cursor-pointer",
//         "hover:bg-card hover:-translate-y-[2px] hover:shadow-[0_6px_16px_rgba(0,0,0,0.06)] hover:border-primary/20 hover:z-10 transition-all duration-300 ease-out",
//         (isSelected || isContextTarget) && "bg-primary/5 hover:bg-primary/10 border-primary/30"
//       )}
//       onClick={activate}
//     >
//       <div className="flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
//         <Checkbox
//           checked={isSelected}
//           aria-label={`Select ${family.familyName}`}
//           onCheckedChange={() => onToggleSelect(family._id)}
//           className={cn(
//             "border-muted-foreground/30 data-[state=checked]:bg-primary data-[state=checked]:border-primary transition-opacity",
//             hasHover && "opacity-0 group-hover:opacity-100 data-[state=checked]:opacity-100 focus-visible:opacity-100"
//           )}
//         />
//       </div>

//       <div className="flex flex-col min-w-0 pr-4">
//         <span className="font-semibold text-foreground truncate block">{family.familyName}</span>
//         <span className="text-xs text-muted-foreground mt-0.5 flex flex-wrap items-center gap-1.5">
//           {incomplete ? (
//             <span className="inline-flex items-center gap-1 text-destructive font-semibold">
//               <AlertCircle className="w-3 h-3 shrink-0" /> No Head (Incomplete)
//             </span>
//           ) : (
//             <span className="truncate max-w-[120px] lg:max-w-[200px]">{family.familyHead}</span>
//           )} 
//           <span className="shrink-0">•</span> 
//           <span className="shrink-0">{family?.members?.length || 0} members</span>
//           {/* At lg the Code column folds away — keep the value visible here. */}
//           {!showCode && (
//             <span className="font-mono text-[10px] bg-muted/50 px-1.5 py-0.5 rounded shrink-0">
//               {family.familyCode}
//             </span>
//           )}
//         </span>
//       </div>

//       {showCode && (
//         <div className="font-mono text-xs text-muted-foreground bg-muted/50 px-2 py-1 rounded w-max">
//           {family.familyCode}
//         </div>
//       )}

//       <div>
//         <RegistrationStatusBadge status={effectiveStatus} />
//       </div>

//       <div className="flex flex-wrap gap-1">
//         {classification.length > 0 ? (
//           <FamilyClassificationBadge classification={classification} t={t} short={columnTier === 1} />
//         ) : (
//           <span className="text-xs text-muted-foreground italic opacity-70">None</span>
//         )}
//       </div>

//       <div>{getUrgencyBadge(family.urgencyLevel || "low")}</div>

//       {showRegistered && (
//         <div className="text-xs text-muted-foreground tabular-nums">
//           {new Date(family.createdAt).toLocaleDateString()}
//         </div>
//       )}

//       <div className="flex justify-end" onClick={(e) => e.stopPropagation()}>
//         {rowActionMenu}
//       </div>
//     </div>
//   );
// }, recordPropsEqual);

// /* ══════════════════════════════════════════════════════════════════════════
//    Main Families2 Component — one responsive component, two interaction modes
//    ══════════════════════════════════════════════════════════════════════════ */
// const Families2 = () => {
//   const { t } = useTranslation();
//   const navigate = useNavigate();
//   const [searchParams, setSearchParams] = useSearchParams();
//   const { toast } = useToast();
//   const queryClient = useQueryClient();
//   const tableBodyRef = useRef<HTMLDivElement>(null);
//   const emptyStateRef = useRef<HTMLDivElement>(null);
//   const ribbonRef = useRef<HTMLDivElement>(null);

//   /* Horizontal wheel scrolling for the ribbon track on desktop */
//   useEffect(() => {
//     const el = ribbonRef.current;
//     if (!el) return;
//     const handleWheel = (e: WheelEvent) => {
//       if (e.deltaY !== 0 && el.scrollWidth > el.clientWidth) {
//         if (
//           (e.deltaY > 0 && el.scrollLeft < el.scrollWidth - el.clientWidth - 1) ||
//           (e.deltaY < 0 && el.scrollLeft > 1)
//         ) {
//           e.preventDefault();
//           el.scrollLeft += e.deltaY;
//         }
//       }
//     };
//     el.addEventListener("wheel", handleWheel, { passive: false });
//     return () => el.removeEventListener("wheel", handleWheel);
//   }, []);

//   /* ── Responsive state ─────────────────────────────────────────────────── */
//   const reducedMotion = usePrefersReducedMotion();
//   // Table starts at lg. Below that, the card list is the primary paradigm.
//   const isTableViewport = useMediaQuery("(min-width: 1024px)");
//   const isXl = useMediaQuery("(min-width: 1280px)");
//   const is2xl = useMediaQuery("(min-width: 1536px)");
//   // Pointer-based, not width-based: the true test for hover affordances.
//   const hasHover = useMediaQuery("(hover: hover) and (pointer: fine)");

//   // Generalised from the original sidebar-driven column trick: available width
//   // is a function of viewport tier AND sidebar state, not sidebar state alone.
//   const isSidebarCollapsed = useSyncExternalStore(
//     sidebarCollapsedStore.subscribe,
//     sidebarCollapsedStore.getSnapshot
//   );

//   const columnTier = useMemo(() => {
//     if (!isTableViewport) return 0;               // card list
//     if (is2xl) return 3;                          // + Registered
//     if (isXl) return isSidebarCollapsed ? 3 : 2;  // Registered only if sidebar gives it back
//     return 1;                                     // lg: densest table
//   }, [isTableViewport, isXl, is2xl, isSidebarCollapsed]);

//   const columns = useMemo(() => columnsForTier(columnTier), [columnTier]);
//   const gridTemplate = useMemo(
//     () => columns.map((c) => COLUMN_WIDTH[c]).join(" "),
//     [columns]
//   );
//   const isCardView = columnTier === 0;

//   /* ── Modals & floating toolbar state ──────────────────────────────────── */
//   const [showQuickAddModal, setShowQuickAddModal] = useState(false);
//   const [showImportModal, setShowImportModal] = useState(false);
//   const [isExporting, setIsExporting] = useState(false);
//   const [showInsights, setShowInsights] = useState(true);
//   const [isAccordionOpen, setIsAccordionOpen] = useState(true);
//   const [isInsightsMounted, setIsInsightsMounted] = useState(true);
//   const [showFilterSheet, setShowFilterSheet] = useState(false);
//   // Mobile bulk-select is an explicit mode, so a tap stays "open profile".
//   const [selectionMode, setSelectionMode] = useState(false);

//   const toggleInsights = () => {
//     if (!showInsights) {
//       setIsInsightsMounted(true);
//       setIsAccordionOpen(true);
//       setShowInsights(true);
//     } else {
//       setShowInsights(false);
//     }
//   };

//   /* ── Filters state ────────────────────────────────────────────────────── */
//   const [filters, setFilters] = useState<FamilyFilters>({
//     page: 1,
//     limit: 20,
//     search: "",
//     region: undefined,
//     urgencyLevel: undefined,
//     registrationStatus: undefined,
//   });
//   const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
//   const [contextMenuFamily, setContextMenuFamily] = useState<Family | null>(null);
//   const [isScrolled, setIsScrolled] = useState(false);
//   const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

//   /* URL-drivable urgency filter — /dashboard/families?urgency=critical preselects it */
//   const urlUrgency = searchParams.get("urgency");
//   useEffect(() => {
//     if (!urlUrgency) return;
//     setFilters((prev) =>
//       prev.urgencyLevel === urlUrgency
//         ? prev
//         : { ...prev, urgencyLevel: urlUrgency, page: 1 }
//     );
//   }, [urlUrgency]);

//   const extendedFilterCount = useMemo(() => {
//     return countActiveExtendedFilters(filters);
//   }, [filters]);

//   const activeFilterCount = useMemo(() => {
//     let n = 0;
//     if (filters.registrationStatus) n++;
//     if (filters.urgencyLevel) n++;
//     n += extendedFilterCount;
//     return n;
//   }, [filters.registrationStatus, filters.urgencyLevel, extendedFilterCount]);

//   const bulkDockRef = useRef<HTMLDivElement>(null);
//   const bulkPillRef = useRef<HTMLDivElement>(null);
//   const contextDockRef = useRef<HTMLDivElement>(null);
//   const contextPillRef = useRef<HTMLDivElement>(null);

//   /* ── Verification dialog & batch state ────────────────────────────────── */
//   const [verifyDialogFamily, setVerifyDialogFamily] = useState<Family | null>(null);
//   const [verifyDialogOpen, setVerifyDialogOpen] = useState(false);
//   const [batchWizardFamilies, setBatchWizardFamilies] = useState<Family[]>([]);
//   const [batchWizardOpen, setBatchWizardOpen] = useState(false);
//   const { revertToPending, batchRevertToPending } = useFamilyStatusMutations();

//   /* ── Mark as Pending confirmation dialog state ── */
//   const [pendingConfirmTarget, setPendingConfirmTarget] = useState<Family[] | null>(null);
//   const [isRevertingPending, setIsRevertingPending] = useState(false);

//   const hasBlockingModalOpen =
//     verifyDialogOpen ||
//     batchWizardOpen ||
//     Boolean(pendingConfirmTarget && pendingConfirmTarget.length > 0) ||
//     showFilterSheet ||
//     showQuickAddModal ||
//     showImportModal;

//   const showBulkDock = selectedIds.size > 0 && !contextMenuFamily && !hasBlockingModalOpen;
//   // Desktop keeps the floating context pill; touch gets a sheet instead.
//   const showContextDock = Boolean(contextMenuFamily) && hasHover;
//   const showContextSheet = Boolean(contextMenuFamily) && !hasHover;
//   const [isBulkDockMounted, setIsBulkDockMounted] = useState(false);
//   const [isContextDockMounted, setIsContextDockMounted] = useState(false);
//   const showBulkDockRef = useRef(showBulkDock);
//   showBulkDockRef.current = showBulkDock;

//   const clearBulkSelection = useCallback(() => {
//     setSelectedIds(new Set());
//     setSelectionMode(false);
//   }, []);

//   const lastContextFamilyRef = useRef<Family | null>(null);
//   if (contextMenuFamily) {
//     lastContextFamilyRef.current = contextMenuFamily;
//   }
//   const displayContextFamily = contextMenuFamily || lastContextFamilyRef.current;

//   // Leaving selection mode clears the selection so the two never disagree.
//   useEffect(() => {
//     if (!selectionMode) return;
//     if (isCardView) return;
//     setSelectionMode(false);
//   }, [isCardView, selectionMode]);

//   useEffect(() => {
//     const handleClickOutside = (e: MouseEvent) => {
//       const target = e.target as HTMLElement;
//       if (
//         (bulkDockRef.current && bulkDockRef.current.contains(target)) ||
//         (contextDockRef.current && contextDockRef.current.contains(target))
//       ) {
//         return;
//       }
//       setContextMenuFamily(null);
//     };

//     const handleGlobalContextMenu = (e: MouseEvent) => {
//       const target = e.target as HTMLElement;
//       if (!target.closest(".family-row")) {
//         setContextMenuFamily(null);
//       }
//     };

//     window.addEventListener("mousedown", handleClickOutside);
//     window.addEventListener("contextmenu", handleGlobalContextMenu);
//     return () => {
//       window.removeEventListener("mousedown", handleClickOutside);
//       window.removeEventListener("contextmenu", handleGlobalContextMenu);
//     };
//   }, []);

//   // Mobile bulk dock: tapping outside the dock (without scrolling or tapping a selectable card) dismisses it.
//   useEffect(() => {
//     if (!isCardView || !showBulkDock) return;

//     let pointerDownInfo: { id: number; x: number; y: number; outside: boolean } | null = null;

//     const isProtectedTarget = (target: Element | null) => {
//       if (!target) return false;
//       if (bulkDockRef.current?.contains(target)) return true;
//       if (target.closest("[data-bulk-select-control]")) return true;
//       if (selectionMode && target.closest(".family-row")) return true;
//       if (
//         target.closest(
//           "[role='dialog'], [role='alertdialog'], [role='menu'], [data-radix-popper-content-wrapper]"
//         )
//       ) {
//         return true;
//       }
//       return false;
//     };

//     const onPointerDown = (e: PointerEvent) => {
//       if (e.pointerType === "mouse" && e.button !== 0) return;
//       const target = e.target as Element | null;
//       pointerDownInfo = {
//         id: e.pointerId,
//         x: e.clientX,
//         y: e.clientY,
//         outside: !isProtectedTarget(target),
//       };
//     };

//     const onPointerMove = (e: PointerEvent) => {
//       if (!pointerDownInfo || e.pointerId !== pointerDownInfo.id) return;
//       if (Math.hypot(e.clientX - pointerDownInfo.x, e.clientY - pointerDownInfo.y) >= 10) {
//         pointerDownInfo = null;
//       }
//     };

//     const onPointerCancel = (e: PointerEvent) => {
//       if (pointerDownInfo && e.pointerId === pointerDownInfo.id) {
//         pointerDownInfo = null;
//       }
//     };

//     const onPointerUp = (e: PointerEvent) => {
//       if (!pointerDownInfo || e.pointerId !== pointerDownInfo.id) return;
//       const info = pointerDownInfo;
//       pointerDownInfo = null;
//       if (!info.outside) return;
//       if (Math.hypot(e.clientX - info.x, e.clientY - info.y) >= 10) return;
//       const upTarget = e.target as Element | null;
//       if (isProtectedTarget(upTarget)) return;
//       clearBulkSelection();
//     };

//     window.addEventListener("pointerdown", onPointerDown, true);
//     window.addEventListener("pointermove", onPointerMove, { passive: true, capture: true });
//     window.addEventListener("pointercancel", onPointerCancel, true);
//     window.addEventListener("pointerup", onPointerUp, true);

//     return () => {
//       window.removeEventListener("pointerdown", onPointerDown, true);
//       window.removeEventListener("pointermove", onPointerMove, true);
//       window.removeEventListener("pointercancel", onPointerCancel, true);
//       window.removeEventListener("pointerup", onPointerUp, true);
//     };
//   }, [isCardView, showBulkDock, selectionMode, clearBulkSelection]);

//   /* Hover pill — pointer-only. On touch it is never wired up at all. */
//   const handleDockItemHover = (
//     e: React.MouseEvent<HTMLElement>,
//     containerRef: React.RefObject<HTMLDivElement>,
//     pillRef: React.RefObject<HTMLDivElement>
//   ) => {
//     if (!hasHover || reducedMotion) return;
//     if (!containerRef.current || !pillRef.current) return;
//     const targetRect = e.currentTarget.getBoundingClientRect();
//     const parentRect = containerRef.current.getBoundingClientRect();
//     const left = targetRect.left - parentRect.left;
//     const top = targetRect.top - parentRect.top;
//     const width = targetRect.width;
//     const height = targetRect.height;

//     gsap.to(pillRef.current, {
//       left,
//       top,
//       width,
//       height,
//       opacity: 1,
//       scale: 1,
//       duration: 0.22,
//       ease: "power2.out",
//       overwrite: "auto",
//     });
//   };

//   const handleDockMouseLeave = (pillRef: React.RefObject<HTMLDivElement>) => {
//     if (!pillRef.current) return;
//     gsap.to(pillRef.current, {
//       opacity: 0,
//       scale: 0.95,
//       duration: 0.18,
//       ease: "power2.out",
//       overwrite: "auto",
//     });
//   };

//   const handleConfirmPending = useCallback(async () => {
//     if (!pendingConfirmTarget || pendingConfirmTarget.length === 0) return;
//     setIsRevertingPending(true);
//     try {
//       if (pendingConfirmTarget.length === 1) {
//         await revertToPending(pendingConfirmTarget[0]);
//       } else {
//         await batchRevertToPending(pendingConfirmTarget);
//       }
//       clearBulkSelection();
//       setPendingConfirmTarget(null);
//     } catch (err) {
//       console.error("Failed to mark family as pending:", err);
//     } finally {
//       setIsRevertingPending(false);
//     }
//   }, [pendingConfirmTarget, revertToPending, batchRevertToPending, clearBulkSelection]);

//   /* ── Data fetching (unchanged) ────────────────────────────────────────── */
//   // const { data: familiesData, isLoading, isFetching } = useQuery({
//   const { data: familiesData, isLoading, isFetching, isPlaceholderData, isError: isPageError, refetch: refetchPage } = useQuery({
//     queryKey: ["families", filters],
//     queryFn: async () => {
//       const response = await familyApi.getAll(filters);
//       return response?.data[0];
//     },
//     staleTime: 5 * 60 * 1000,
//   });

//   const { data: overview } = useQuery({
//     queryKey: ['dashboard', 'overview'],
//     queryFn: async () => {
//       const response = await dashboardApi.getOverview();
//       return response.data;
//     },
//     staleTime: 5 * 60 * 1000,
//   });

//   // const totalCount = familiesData?.pagination?.total || 0;
//     // Everything except `page`: a change here means a genuinely different list
//   const queryScopeKey = useMemo(() => {
//     const { page: _page, ...rest } = filters;
//     return JSON.stringify(rest);
//   }, [filters]);

//   // Keep the last known total while a page is in flight (the live value reads 0 between pages)
//   const totalCount = useStableTotal(familiesData?.pagination?.total, queryScopeKey);
//   const limit = filters.limit || 20;

//   /* ── Hybrid Pagination Engine (Stream ⇄ Paged) ────────────────────────── */
//   const {
//     mode: paginationMode,
//     setMode: setPaginationMode,
//     activePage,
//     setActivePage,
//     totalPages,
//     jumpToPage,
//   } = useHybridPaginationState({
//     totalCount,
//     // limit: filters.limit || 20,
//     limit,
//     syncUrl: true,
//     onPageChange: (newPage) => {
//       setFilters((prev) => ({ ...prev, page: newPage }));
//     },
//   });

//   // const [streamPages, setStreamPages] = useState<Record<number, Family[]>>({});
//   // const [isLoadingMore, setIsLoadingMore] = useState(false);
//   // const bottomSentinelRef = useRef<HTMLDivElement>(null);

//   // // Accumulate pages when in continuous stream mode
//   // useEffect(() => {
//   //   if (familiesData?.data && paginationMode === "stream") {
//   //     setStreamPages((prev) => ({
//   //       ...prev,
//   //       [filters.page || 1]: familiesData.data,
//   //     }));
//   //     setIsLoadingMore(false);
//   //   }
//   // }, [familiesData?.data, filters.page, paginationMode]);

//   // // Reset stream accumulated pages when query filters change
//   // const filterKey = `${filters.search}-${filters.urgencyLevel}-${filters.registrationStatus}-${filters.region}`;
//   // useEffect(() => {
//   //   setStreamPages({});
//   //   setIsLoadingMore(false);
//   // }, [filterKey]);

//   // const handleLoadMore = useCallback(() => {
//   //   if (isLoadingMore || isFetching || activePage >= totalPages) return;
//   //   setIsLoadingMore(true);
//   //   jumpToPage(activePage + 1);
//   // }, [isLoadingMore, isFetching, activePage, totalPages, jumpToPage]);

//   // const handleTableScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
//   //   setIsScrolled(e.currentTarget.scrollTop > 5);
//   // }, []);

//   // // In Paged mode: show current page only; In Stream mode: show accumulated pages in order
//   // const families = useMemo(() => {
//   //   if (paginationMode === "paged") {
//   //     return familiesData?.data || [];
//   //   }
//   //   const pageKeys = Object.keys(streamPages)
//   //     .map(Number)
//   //     .sort((a, b) => a - b);
//   //   if (pageKeys.length === 0) {
//   //     return familiesData?.data || [];
//   //   }
//   //   return pageKeys.flatMap((p) => streamPages[p] || []);
//   // }, [paginationMode, familiesData?.data, streamPages]);

//     // Everything except `page`: a change here means a genuinely different list
//   // const queryScopeKey = useMemo(() => {
//   //   const { page: _page, ...rest } = filters;
//   //   return JSON.stringify(rest);
//   // }, [filters]);

//   const stream = useStreamPagination<Family>({
//     mode: paginationMode,
//     activePage,
//     setActivePage,
//     totalPages,
//     jumpToPage,
//     fetchPage: filters.page || 1,
//     pageRows: familiesData?.data,
//     isFetching,
//     scopeKey: queryScopeKey,
//     setFetchPage: (p) => setFilters((prev) => ({ ...prev, page: p })),
//     loadPage: async (p) => {
//       const res = await queryClient.fetchQuery({
//         queryKey: ["families", { ...filters, page: p }],
//         queryFn: async () => (await familyApi.getAll({ ...filters, page: p }))?.data[0],
//         staleTime: 5 * 60 * 1000,
//       });
//       return res?.data || [];
//     },
//     getScroller: () => tableBodyRef.current,
//     reducedMotion,
//     isError: isPageError,
//     retry: () => refetchPage(),
//     onLoadError: () =>
//       toast({ title: "Error", description: "Could not load that page", variant: "destructive" }),
//   });

//   const handleTableScroll = useCallback(
//     (e: React.UIEvent<HTMLDivElement>) => {
//       setIsScrolled(e.currentTarget.scrollTop > 5);
//       stream.trackScroll();
//     },
//     [stream.trackScroll]
//   );

//   // Raw rows (exports, selection, stats): de-duped, in load order
//   const families = useMemo(() => buildStreamList(stream.batches).items, [stream.batches]);

//   const isInitialLoading = (isLoading || !familiesData) && families.length === 0;

//   // const sortedFamilies = useMemo(() => {
//   //   if (!families || families.length === 0) return [];
//   //   return [...families].sort((a: Family, b: Family) => {
//   //     const dateA = new Date(a.createdAt || 0).getTime();
//   //     const dateB = new Date(b.createdAt || 0).getTime();
//   //     const nameA = (a.familyName || "").toLowerCase();
//   //     const nameB = (b.familyName || "").toLowerCase();

//   //     if (sortOrder === "desc") {
//   //       return dateB - dateA || nameB.localeCompare(nameA);
//   //     } else {
//   //       return dateA - dateB || nameA.localeCompare(nameB);
//   //     }
//   //   });
//   // }, [families, sortOrder]);

//     // Sort WITHIN each page, never across pages: rows can't cross page boundaries, and
//   // waymarkers land on real page starts instead of `idx % limit`.
//   const { items: sortedFamilies, pageStartAt } = useMemo(() => {
//     const dir = sortOrder === "desc" ? -1 : 1;
//     const time = (v: any) => {
//       const t = new Date(v || 0).getTime();
//       return Number.isFinite(t) ? t : 0; // NaN would make the comparator inconsistent
//     };
//     return buildStreamList(stream.batches, (rows: Family[]) =>
//       [...rows].sort(
//         (a, b) =>
//           (time(a.createdAt) - time(b.createdAt) ||
//             (a.familyName || "").toLowerCase().localeCompare((b.familyName || "").toLowerCase()) ||
//             String(a._id).localeCompare(String(b._id))) * dir
//       )
//     );
//   }, [stream.batches, sortOrder]);

//   const calculatedLocalStats = useMemo(() => calculateClassificationStats(families), [families]);

//   const stats = useMemo(() => {
//     const ov = overview?.families;
//     const ovClasses = ov?.classifications;

//     return {
//       total: ov?.total ?? totalCount ?? 0,
//       verified: ov?.verified ?? calculatedLocalStats.totalVerified,
//       pending: ov?.pending ?? 0,
//       incomplete: ov?.incomplete ?? 0,
//       urgent: ov?.urgent ?? 0,
//       classifications: ovClasses
//         ? {
//             orphan: ovClasses.orphan || 0,
//             disabled_disease: ovClasses.disabled_disease || 0,
//             old_age: ovClasses.old_age || 0,
//             single_mother: ovClasses.single_mother || 0,
//             mixed: ovClasses.mixed || 0,
//           }
//         : calculatedLocalStats.counts,
//     };
//   }, [overview, totalCount, calculatedLocalStats]);

//   const memberClassificationStats = useMemo(() => {
//     if (overview?.families?.memberClassifications) {
//       return {
//         orphan: overview.families.memberClassifications.orphan || 0,
//         disabled_disease: overview.families.memberClassifications.disabled_disease || 0,
//         old_age: overview.families.memberClassifications.old_age || 0,
//         single_mother: overview.families.memberClassifications.single_mother || 0,
//         mixed: 0,
//         totalMembers: overview.families.memberClassifications.totalMembers || 0,
//       };
//     }
//     return calculatedLocalStats.memberCounts;
//   }, [overview, calculatedLocalStats]);

//   /* ── Row / card entrance stagger ──────────────────────────────────────── */
//     // Only rows that haven't revealed yet animate. Stream mode ignores the page, so scrolling
//   // between loaded pages never replays the entrance.
//   const revealScope = [
//     paginationMode === "paged" ? filters.page || 1 : "stream",
//     queryScopeKey,
//     sortOrder,
//     isCardView,
//   ].join("|");

//   useLayoutEffect(() => {
//     // if (reducedMotion) return;
//     // if (!isLoading && families.length > 0 && tableBodyRef.current) {
//     //   const rows = tableBodyRef.current.querySelectorAll(".family-row");
//     //   let targetRows = Array.from(rows) as HTMLElement[];
//     //   if (paginationMode === "stream" && activePage > 1) {
//     //     const startIndex = (activePage - 1) * (filters.limit || 20);
//     //     targetRows = targetRows.slice(startIndex);
//     //   }
//     //   if (targetRows.length === 0) return;
//     if (isLoading || !tableBodyRef.current) return;

//     if (sortedFamilies.length > 0) {
//       if (isCardView && isPlaceholderData) return; // skip mobile card reveal on stale placeholder data
//       const rows = Array.from(tableBodyRef.current.querySelectorAll<HTMLElement>(".family-row"));
//       const { fresh, delay } = stream.claimFresh(rows, sortedFamilies, revealScope);
//       if (fresh.length === 0) return;

//       if (isCardView) {
//         if (reducedMotion) {
//           gsap.fromTo(
//             fresh,
//             { opacity: 0 },
//             {
//               opacity: 1,
//               duration: 0.16,
//               ease: "power2.out",
//               delay,
//               overwrite: "auto",
//               clearProps: "opacity",
//             }
//           );
//           return;
//         }

//         const perCardStagger = Math.min(0.035, 0.21 / Math.max(fresh.length - 1, 1));
//         gsap.fromTo(
//           fresh,
//           { opacity: 0, y: 8, scale: 0.985 },
//           {
//             opacity: 1,
//             y: 0,
//             scale: 1,
//             duration: 0.24,
//             stagger: { each: perCardStagger, from: "start", grid: "auto" },
//             ease: "power3.out",
//             force3D: true,
//             overwrite: "auto",
//             delay,
//             clearProps: "opacity,transform",
//           }
//         );
//         return;
//       }

//       if (reducedMotion) return;
//       gsap.fromTo(
//         fresh,
//         { opacity: 0, y: 12 },
//         {
//           opacity: 1,
//           y: 0,
//           duration: 0.35,
//           stagger: 0.04,
//           ease: "power2.out",
//           overwrite: "auto",
//           delay,
//           clearProps: "opacity,transform",
//         }
//       );
//     // } else if (!isLoading && families.length === 0 && emptyStateRef.current) {
//     } else if (!reducedMotion && emptyStateRef.current) {
//       const icon = emptyStateRef.current.querySelector(".empty-icon");
//       const text = emptyStateRef.current.querySelectorAll("p");
//       gsap.fromTo(icon, { scale: 0.8, opacity: 0, y: 10 }, { scale: 1, opacity: 1, y: 0, duration: 0.5, ease: "back.out(1.5)", overwrite: "auto" });
//       gsap.fromTo(text, { opacity: 0, y: 5 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.1, delay: 0.1, ease: "power2.out", overwrite: "auto" });
//     }
//   // }, [families, isLoading, isCardView, reducedMotion]);
//     }, [sortedFamilies, isLoading, isPlaceholderData, isCardView, reducedMotion, revealScope]);

//   /* ── Impact ribbon stagger entrance & reverse exit ────────────────────── */
//   useLayoutEffect(() => {
//     if (!ribbonRef.current) return;

//     const container = ribbonRef.current;
//     const segments = container.querySelectorAll(".ribbon-segment:not(.exclude-stagger)");

//     if (reducedMotion) {
//       if (showInsights) {
//         setIsAccordionOpen(true);
//         if (segments.length > 0) gsap.set(segments, { opacity: 1, y: 0, clearProps: "filter" });
//       } else {
//         setIsAccordionOpen(false);
//         setIsInsightsMounted(false);
//       }
//       return;
//     }

//     if (showInsights) {
//       if (segments.length > 0) {
//         gsap.set(segments, isCardView ? { opacity: 0, y: 12 } : { opacity: 0, y: 16, filter: "blur(6px)" });
//       }

//       const tl = gsap.timeline({ overwrite: "auto", delay: 0.38 });
//       if (segments.length > 0) {
//         tl.to(
//           segments,
//           isCardView
//             ? { opacity: 1, y: 0, duration: 0.4, stagger: 0.06, ease: "back.out(1.2)" }
//             : { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.45, stagger: 0.07, ease: "back.out(1.2)" }
//         );
//       }

//       return () => { tl.kill(); };
//     }

//     const reversedSegments = Array.from(segments).reverse();
//     const tl = gsap.timeline({
//       overwrite: "auto",
//       onComplete: () => {
//         setIsAccordionOpen(false);
//         setTimeout(() => {
//           setIsInsightsMounted(false);
//         }, 500);
//       },
//     });

//     if (reversedSegments.length > 0) {
//       tl.to(
//         reversedSegments,
//         isCardView
//           ? { opacity: 0, y: 12, duration: 0.22, stagger: 0.05, ease: "power2.in" }
//           : { opacity: 0, y: 16, filter: "blur(6px)", duration: 0.22, stagger: 0.07, ease: "power2.in" }
//       );
//     } else {
//       setIsAccordionOpen(false);
//       setIsInsightsMounted(false);
//     }

//     return () => { tl.kill(); };
//   }, [showInsights, isCardView, reducedMotion]);

//   /* ── Bulk dock entrance & reverse exit ────────────────────────────────────
//      Mobile is a full-width bottom bar, so it rises straight up with no
//      xPercent centring; desktop keeps the centred floating pill. */
//   const dockEnterFrom = useMemo(() => (isCardView
//     ? { opacity: 0, y: 24, scale: 1, xPercent: 0 }
//     : { opacity: 0, y: 24, scale: 0.95, xPercent: -50 }), [isCardView]);
//   const dockEnterTo = useMemo(() => (isCardView
//     ? { opacity: 1, y: 0, scale: 1, xPercent: 0 }
//     : { opacity: 1, y: 0, scale: 1, xPercent: -50 }), [isCardView]);
//   const dockExitTo = useMemo(() => (isCardView
//     ? { opacity: 0, y: 20, scale: 1, xPercent: 0 }
//     : { opacity: 0, y: 20, scale: 0.95, xPercent: -50 }), [isCardView]);

//   useLayoutEffect(() => {
//     const el = bulkDockRef.current;
//     if (showBulkDock) {
//       if (el) gsap.killTweensOf(el);
//       setIsBulkDockMounted(true);
//     } else if (el) {
//       if (reducedMotion) {
//         setIsBulkDockMounted(false);
//         return;
//       }
//       gsap.killTweensOf(el);
//       gsap.to(el, {
//         ...dockExitTo,
//         duration: 0.16,
//         ease: "power3.out",
//         force3D: true,
//         overwrite: "auto",
//         onComplete: () => {
//           if (!showBulkDockRef.current) {
//             setIsBulkDockMounted(false);
//           }
//         },
//       });
//     } else {
//       setIsBulkDockMounted(false);
//     }
//   }, [showBulkDock, reducedMotion, dockExitTo]);

//   useLayoutEffect(() => {
//     if (isBulkDockMounted && bulkDockRef.current && showBulkDock) {
//       if (reducedMotion) {
//         gsap.set(bulkDockRef.current, dockEnterTo);
//         return;
//       }
//       gsap.fromTo(
//         bulkDockRef.current,
//         dockEnterFrom,
//         {
//           ...dockEnterTo,
//           duration: 0.24,
//           ease: "power3.out",
//           force3D: true,
//           overwrite: "auto",
//         }
//       );
//     }
//   }, [isBulkDockMounted, showBulkDock, reducedMotion, dockEnterFrom, dockEnterTo]);

//   /* ── Right-click context dock (pointer devices only) ──────────────────── */
//   useLayoutEffect(() => {
//     if (showContextDock) {
//       setIsContextDockMounted(true);
//     } else if (contextDockRef.current) {
//       if (reducedMotion) {
//         setIsContextDockMounted(false);
//         return;
//       }
//       gsap.to(contextDockRef.current, {
//         opacity: 0,
//         y: 20,
//         scale: 0.95,
//         xPercent: -50,
//         duration: 0.25,
//         ease: "power2.in",
//         overwrite: "auto",
//         onComplete: () => setIsContextDockMounted(false),
//       });
//     } else {
//       setIsContextDockMounted(false);
//     }
//   }, [showContextDock, reducedMotion]);

//   useLayoutEffect(() => {
//     if (isContextDockMounted && contextDockRef.current && showContextDock) {
//       if (reducedMotion) {
//         gsap.set(contextDockRef.current, { opacity: 1, y: 0, scale: 1, xPercent: -50 });
//         return;
//       }
//       gsap.fromTo(
//         contextDockRef.current,
//         { opacity: 0, y: 24, scale: 0.95, xPercent: -50 },
//         { opacity: 1, y: 0, scale: 1, xPercent: -50, duration: 0.35, ease: "back.out(1.4)", overwrite: "auto" }
//       );
//     }
//   }, [isContextDockMounted, showContextDock, reducedMotion]);

//   /* ── Handlers (business logic identical to Families1) ─────────────────── */
//   const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
//     setFilters((prev) => ({ ...prev, search: e.target.value, page: 1 }));
//   };

//   const handleFilterChange = (key: keyof FamilyFilters, value: any) => {
//     setFilters((prev) => ({ ...prev, [key]: value === "all" ? undefined : value, page: 1 }));
//   };

//   /* Urgency changes also update the URL (?urgency=), keeping the deep link honest. */
//   const handleUrgencyChange = (value: string) => {
//     handleFilterChange("urgencyLevel", value);
//     // if (value === "all") {
//     //   setSearchParams({}, { replace: true });
//     // } else {
//     //   setSearchParams({ urgency: value }, { replace: true });
//     // }
//         const next = new URLSearchParams(searchParams);
//     if (value === "all") next.delete("urgency");
//     else next.set("urgency", value);
//     setSearchParams(next, { replace: true });
//   };

//   const toggleSelectAll = () => {
//     if (selectedIds.size === families.length && families.length > 0) {
//       setSelectedIds(new Set());
//     } else {
//       setSelectedIds(new Set(families.map((f: Family) => f._id)));
//     }
//   };

//   const handleDelete = useCallback(async (id: string) => {
//     try {
//       await familyApi.delete(id);
//       toast({ title: t("common.deleted"), description: "Family removed successfully." });
//       queryClient.invalidateQueries({ queryKey: ["families"] });
//     } catch (error) {
//       toast({ title: "Error", description: "Could not delete family", variant: "destructive" });
//     }
//   }, [toast, t, queryClient]);

//   const handleVerify = useCallback((family: Family) => {
//     if (isFamilyIncomplete(family)) {
//       toast({
//         title: "Family is incomplete",
//         description: "Cannot verify a family without a family head. Please edit the family to add a head first.",
//         variant: "destructive",
//       });
//     }
//     setVerifyDialogFamily(family);
//     setVerifyDialogOpen(true);
//   }, [toast]);

//   const handleDockVerify = useCallback(() => {
//     if (selectedIds.size === 1) {
//       const fam = families.find((f: Family) => selectedIds.has(f._id));
//       if (fam) {
//         clearBulkSelection();
//         if (isFamilyIncomplete(fam)) {
//           toast({
//             title: "Cannot verify incomplete family",
//             description: "This family does not have a family head. Please edit the family to assign a head first.",
//             variant: "destructive",
//           });
//           navigate(`/dashboard/families/${fam._id}/edit`);
//           return;
//         }
//         handleVerify(fam);
//       }
//     } else if (selectedIds.size >= 2) {
//       const selectedFamilies = families.filter((f: Family) => selectedIds.has(f._id));
//       const allIncomp = selectedFamilies.every(isFamilyIncomplete);
//       if (allIncomp) {
//         toast({
//           title: "Cannot verify incomplete families",
//           description: "None of the selected families have a family head. Please edit them to assign heads first.",
//           variant: "destructive",
//         });
//         return;
//       }
//       setBatchWizardFamilies(selectedFamilies);
//       setBatchWizardOpen(true);
//       clearBulkSelection();
//     }
//   }, [selectedIds, families, toast, navigate, handleVerify, clearBulkSelection]);

//   const handleBulkStatusUpdate = async (status: string) => {
//     if (selectedIds.size === 0) return;
//     try {
//       await Promise.all(
//         Array.from(selectedIds).map((id) =>
//           familyApi.update(id, {
//             registrationStatus: status as any,
//             isVerified: status === "verified",
//           })
//         )
//       );
//       toast({ title: "Success", description: `Updated ${selectedIds.size} families.` });
//       setSelectedIds(new Set());
//       setSelectionMode(false);
//       queryClient.invalidateQueries({ queryKey: ["families"] });
//       queryClient.invalidateQueries({ queryKey: ["dashboard"] });
//     } catch (error) {
//       toast({ title: "Error", description: "Bulk status update failed", variant: "destructive" });
//     }
//   };

//   /* ===== PREVIOUS CSV EXPORT (commented for easy restoration) =====
//   const handleExportCSV = () => {
//     const exportData = selectedIds.size > 0 ? families.filter((f: Family) => selectedIds.has(f._id)) : families;
//     const csvContent = [
//       ["Family Code", "Family Name", "Head", "Members", "Status", "Urgency", "Created"].join(","),
//       ...exportData.map((f: Family) =>
//         [
//           f.familyCode,
//           `"${f.familyName}"`,
//           `"${f.familyHead || "N/A"}"`,
//           f.members?.length || 0,
//           f.registrationStatus,
//           f.urgencyLevel || "low",
//           new Date(f.createdAt).toLocaleDateString(),
//         ].join(",")
//       ),
//     ].join("\n");

//     const blob = new Blob([csvContent], { type: "text/csv" });
//     const url = window.URL.createObjectURL(blob);
//     const a = document.createElement("a");
//     a.href = url;
//     a.download = `families-export-${new Date().toISOString().split("T")[0]}.csv`;
//     a.click();
//   };
//   ===== END PREVIOUS CSV EXPORT ===== */

//   const handleExportExcel = async () => {
//     try {
//       setIsExporting(true);
//       let exportData: Family[] = [];

//       if (selectedIds.size > 0) {
//         exportData = families.filter((f: Family) => selectedIds.has(f._id));
//         clearBulkSelection();
//       } else {
//         // Complete backup: fetch all matching records without pagination limit (up to 10,000)
//         try {
//           const response = await familyApi.getAll({ ...filters, page: 1, limit: 10000 });
//           const fetched = response?.data?.[0]?.data;
//           if (Array.isArray(fetched) && fetched.length > 0) {
//             exportData = fetched;
//           } else {
//             exportData = families;
//           }
//         } catch (fetchErr) {
//           console.warn("Failed to fetch full families list for backup, exporting current view:", fetchErr);
//           exportData = families;
//         }
//       }

//       if (!exportData || exportData.length === 0) {
//         toast({
//           title: "Export Notice",
//           description: "No family records available to export.",
//         });
//         return;
//       }

//       const dateStr = new Date().toISOString().split("T")[0];
//       const filename = `amana-families-backup-${dateStr}.xlsx`;
//       exportFamiliesToExcel(exportData, filename);

//       toast({
//         title: "Backup Exported",
//         description: `Successfully exported ${exportData.length} families in template-compatible Excel format.`,
//       });
//     } catch (error) {
//       console.error("Export error:", error);
//       toast({
//         title: "Export Failed",
//         description: "Failed to generate Excel backup. Please try again.",
//         variant: "destructive",
//       });
//     } finally {
//       setIsExporting(false);
//     }
//   };

//   const handleExportCSV = handleExportExcel; // Backwards compatibility alias

//   const resetFilters = () => {
//     setFilters({
//       page: 1,
//       limit: 50,
//       search: "",
//       region: undefined,
//       subCity: undefined,
//       housingStatus: undefined,
//       classification: undefined,
//       familySizeRange: undefined,
//       urgencyLevel: undefined,
//       registrationStatus: undefined,
//     });
//     // setSearchParams({}, { replace: true });
//         const next = new URLSearchParams(searchParams);
//     next.delete("urgency");
//     setSearchParams(next, { replace: true });
//   };

//   /* One action list, three surfaces. */
//   const buildActions = useCallback(
//     (family: Family): FamilyAction[] => {
//       const actions: FamilyAction[] = [
//         { key: "view", label: "View Profile", icon: Eye, run: () => navigate(`/dashboard/families/${family._id}`) },
//         { key: "edit", label: "Edit Family", icon: Edit2, run: () => navigate(`/dashboard/families/${family._id}/edit`) },
//         { key: "member", label: "Add Member", icon: UserPlus, run: () => navigate(`/dashboard/families/${family._id}/edit?focus=members`) },
//         { key: "support", label: "Add Support", icon: Heart, tone: "primary", run: () => navigate(`/dashboard/support/new?familyId=${family._id}`) },
//       ];
//       const incomplete = isFamilyIncomplete(family);
//       if (family.registrationStatus !== "verified") {
//         if (incomplete) {
//           actions.push({
//             key: "edit_head",
//             label: "Edit to Add Head (Incomplete)",
//             icon: AlertCircle,
//             tone: "destructive",
//             run: () => {
//               toast({
//                 title: "Family is incomplete",
//                 description: "A family head is required before verifying. Please assign a head first.",
//                 variant: "destructive",
//               });
//               navigate(`/dashboard/families/${family._id}/edit`);
//             },
//           });
//         } else {
//           actions.push({ key: "verify", label: "Verify Family", icon: CheckCircle2, tone: "success", run: () => handleVerify(family) });
//         }
//       } else {
//         actions.push({ key: "edit_classification", label: "Edit Classification", icon: CheckCircle2, tone: "success", run: () => handleVerify(family) });
//         actions.push({ key: "mark_pending", label: "Mark as Pending", icon: Clock, tone: "default", run: () => setPendingConfirmTarget([family]) });
//       }
//       actions.push({ key: "delete", label: "Delete", icon: Trash2, tone: "destructive", run: () => handleDelete(family._id) });
//       return actions;
//     },
//     [navigate, handleVerify, handleDelete]
//   );
//   /* Stable row callbacks so memoised records don't re-render on every keystroke. */
//   const handleOpenFamily = useCallback((family: Family) => {
//     setContextMenuFamily(null);
//     navigate(`/dashboard/families/${family._id}`);
//   }, [navigate]);

//   const handleContextRequest = useCallback((family: Family) => {
//     setSelectedIds(new Set());
//     setContextMenuFamily(family);
//   }, []);

//   const handleToggleSelect = useCallback((id: string) => {
//     setSelectedIds((prev) => {
//       const next = new Set(prev);
//       if (next.has(id)) next.delete(id);
//       else next.add(id);
//       return next;
//     });
//   }, []);

//   const contextActions = displayContextFamily ? buildActions(displayContextFamily) : [];
//   const allSelected = sortedFamilies.length > 0 && selectedIds.size === sortedFamilies.length;

//   /* Per-family action lists, built once per data change. Passing a fresh array
//      on every render would silently defeat FamilyRecord's memo comparison. */
//   const actionsByFamily = useMemo(() => {
//     const map = new Map<string, FamilyAction[]>();
//     sortedFamilies.forEach((family: Family) => map.set(family._id, buildActions(family)));
//     return map;
//   }, [sortedFamilies, buildActions]);

//   /* ══════════════════════════════════════════════════════════════════════ */
//   return (
//     <div 
//       className="flex flex-col w-full min-w-0 h-[calc(100vh-3.5rem)] sm:h-[calc(100vh-4rem)] lg:h-[calc(100vh-5rem)] max-w-[1600px] mx-auto bg-transparent selection:bg-primary/20 relative overflow-hidden"
//     >
//       {/* ── FIFA-style Background Luminescence ── */}
//       <div className="pointer-events-none fixed top-0 left-0 w-full h-full z-0 overflow-hidden">
//         <div className="absolute top-[10%] left-[-10%] w-[40%] h-[60%] bg-primary/10 blur-[100px] rounded-full" />
//         <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-500/10 blur-[120px] rounded-full" />
        
//         {/* Luminous Lines */}
//         <div className="absolute top-[20%] left-[-20%] w-[140%] h-[1px] bg-gradient-to-r from-transparent via-primary/30 to-transparent rotate-[25deg]" />
//         <div className="absolute top-[60%] left-[-20%] w-[140%] h-[2px] bg-gradient-to-r from-transparent via-cyan-400/30 to-transparent -rotate-[15deg]" />
//         <div className="absolute top-[40%] left-[10%] w-[80%] h-[1px] bg-gradient-to-r from-transparent via-purple-500/20 to-transparent rotate-[45deg]" />
//       </div>

//       {/* ── HEADER ── */}
//       <div className="flex-none min-w-0 w-full px-4 sm:px-6 lg:px-8 pt-2 sm:pt-4 lg:pt-6 pb-4 space-y-4 lg:space-y-5 relative z-10">
//         <div className="flex items-start justify-between gap-3">
//           <div className="min-w-0">
//             <h1 className="text-2xl lg:text-3xl font-bold tracking-tight text-foreground flex flex-wrap items-center gap-x-3 gap-y-1">
//               Families
//               <Badge variant="secondary" className="font-mono text-xs font-medium bg-muted text-muted-foreground px-2 py-0.5 rounded-md">
//                 {totalCount} total
//               </Badge>
//             </h1>
//             <p className="text-muted-foreground mt-1 text-xs sm:text-sm">
//               Manage registered families, verify statuses, and assign aid.
//             </p>
//           </div>

//           {/* Primary action stays visible at every width; the rest collapse. */}
//           <div className="flex items-center gap-2 shrink-0">
//             <Button
//               variant="plain"
//               onClick={() => navigate("/dashboard/families/new")}
//               className="form-btn-primary h-11 lg:h-9 px-3.5 lg:px-4 rounded-xl lg:rounded-lg text-xs font-semibold"
//             >
//               <Plus className="w-4 h-4 lg:w-3.5 lg:h-3.5 lg:mr-1.5" />
//               <span className="hidden sm:inline">New Family</span>
//               <span className="sr-only sm:hidden">New Family</span>
//             </Button>

//             {/* Desktop: full button row. */}
//             <div className="hidden xl:flex items-center gap-2">
//               <Button
//                 variant="plain"
//                 size="sm"
//                 onClick={toggleInsights}
//                 className="form-btn-ghost h-9 px-3 rounded-lg text-xs font-medium"
//               >
//                 <ChevronDown
//                   className={cn(
//                     "w-4 h-4 mr-1.5 transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]",
//                     showInsights && "rotate-180"
//                   )}
//                 />
//                 {showInsights ? "Hide Metrics" : "Show Metrics"}
//               </Button>
//               <Button
//                 variant="plain"
//                 size="sm"
//                 onClick={handleExportExcel}
//                 disabled={isExporting}
//                 className="form-btn-cancel h-9 px-3 rounded-lg text-xs font-medium"
//               >
//                 {isExporting ? (
//                   <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin text-current opacity-75" />
//                 ) : (
//                   <Download className="w-3.5 h-3.5 mr-1.5 text-current opacity-75" />
//                 )}
//                 {isExporting ? "Exporting..." : "Export"}
//               </Button>
//               <Button
//                 variant="plain"
//                 size="sm"
//                 onClick={() => setShowImportModal(true)}
//                 className="form-btn-cancel h-9 px-3 rounded-lg text-xs font-medium"
//               >
//                 <FileSpreadsheet className="w-3.5 h-3.5 mr-1.5 text-current opacity-75" />
//                 Import
//               </Button>
//               <Button
//                 variant="plain"
//                 size="sm"
//                 onClick={() => setShowQuickAddModal(true)}
//                 className="form-btn-secondary h-9 px-3 rounded-lg text-xs font-medium"
//               >
//                 <Zap className="w-3.5 h-3.5 mr-1.5" />
//                 Quick Add
//               </Button>
//             </div>

//             {/* Below xl: secondary actions live in an overflow menu. */}
//             <DropdownMenu>
//               <DropdownMenuTrigger asChild className="xl:hidden">
//                 <Button
//                   variant="plain"
//                   aria-label="More actions"
//                   data-bulk-select-control="true"
//                   className="form-btn-cancel h-11 w-11 p-0 rounded-xl"
//                 >
//                   <MoreHorizontal className="w-4 h-4 text-current" />
//                 </Button>
//               </DropdownMenuTrigger>
//               <DropdownMenuContent align="end" className="w-56 rounded-xl shadow-xl border-border/40 p-1">
//                 <DropdownMenuLabel className="text-[11px] uppercase tracking-wider text-muted-foreground">
//                   Families
//                 </DropdownMenuLabel>
//                 <DropdownMenuItem onClick={() => setShowQuickAddModal(true)} className="rounded-lg cursor-pointer min-h-[44px] text-primary font-medium">
//                   <Zap className="mr-2 h-4 w-4" /> Quick Add
//                 </DropdownMenuItem>
//                 <DropdownMenuItem onClick={() => setShowImportModal(true)} className="rounded-lg cursor-pointer min-h-[44px]">
//                   <FileSpreadsheet className="mr-2 h-4 w-4 opacity-70" /> Import
//                 </DropdownMenuItem>
//                 <DropdownMenuItem
//                   onClick={handleExportExcel}
//                   disabled={isExporting}
//                   className="rounded-lg cursor-pointer min-h-[44px]"
//                 >
//                   {isExporting ? (
//                     <Loader2 className="mr-2 h-4 w-4 animate-spin opacity-70" />
//                   ) : (
//                     <Download className="mr-2 h-4 w-4 opacity-70" />
//                   )}
//                   Export Excel (.xlsx)
//                 </DropdownMenuItem>
//                 <DropdownMenuSeparator className="bg-border/40 my-1" />
//                 <DropdownMenuItem
//                   onClick={() => { setSelectionMode((v) => !v); if (selectionMode) setSelectedIds(new Set()); }}
//                   className="rounded-lg cursor-pointer min-h-[44px] lg:hidden"
//                 >
//                   <ListChecks className="mr-2 h-4 w-4 opacity-70" />
//                   {selectionMode ? "Exit selection" : "Select families"}
//                 </DropdownMenuItem>
//                 <DropdownMenuItem onClick={toggleInsights} className="rounded-lg cursor-pointer min-h-[44px]">
//                   {showInsights ? <ChevronUp className="mr-2 h-4 w-4 opacity-70" /> : <ChevronDown className="mr-2 h-4 w-4 opacity-70" />}
//                   {showInsights ? "Hide metrics" : "Show metrics"}
//                 </DropdownMenuItem>
//               </DropdownMenuContent>
//             </DropdownMenu>
//           </div>
//         </div>

//         {/* ── IMPACT RIBBON ── */}
//         <div className={cn("grid transition-[grid-template-rows,opacity,margin] duration-500 ease-in-out", isAccordionOpen ? "grid-rows-[1fr] opacity-100 mt-0" : "grid-rows-[0fr] opacity-0 -mt-2 pointer-events-none")}>
//           <div className="overflow-hidden min-h-0">
//             {isInsightsMounted && (
//               <div className="relative pt-1 lg:pt-2 min-w-0 w-full rounded-2xl">
//                 {/* Right blur indicator for scrollability hint */}
//                 <div className="pointer-events-none absolute right-0 top-1 lg:top-2 bottom-0 w-12 sm:w-16 bg-gradient-to-l from-background via-background/60 to-transparent z-10 rounded-r-2xl" />
//                 <div
//                   ref={ribbonRef}
//                   role="group"
//                   aria-label="Family metrics"
//                   className="flex overflow-x-auto items-stretch snap-x snap-mandatory scroll-px-3 overscroll-x-contain rounded-2xl border border-white/20 dark:border-white/10 bg-white/10 dark:bg-black/20 backdrop-blur-xl shadow-[0_8px_32px_0_rgba(0,0,0,0.05)] w-full [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
//                 >
//                   <div className="ribbon-segment group/segment flex snap-start items-center gap-2.5 px-4 sm:px-5 py-3 min-h-[60px] min-w-[160px] sm:min-w-[170px] flex-1 border-l-[3px] border-foreground/20 transition-colors duration-300 hover:bg-white/10 dark:hover:bg-white/5">
//                     <div className="w-8 h-8 rounded-xl bg-background/50 backdrop-blur-sm border border-white/20 dark:border-white/10 flex items-center justify-center text-foreground shrink-0 shadow-sm transition-transform group-hover/segment:scale-110">
//                       <Users className="w-4 h-4" />
//                     </div>
//                     <div className="min-w-0 flex-1">
//                       <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold leading-none mb-1">Total</div>
//                       <div className="flex items-baseline gap-1">
//                         <span className="text-lg font-extrabold tabular-nums text-foreground leading-none">{stats.total}</span>
//                         <span className="text-[10px] text-muted-foreground font-medium">families</span>
//                       </div>
//                     </div>
//                   </div>

//                   <div className="w-px bg-white/10 dark:bg-white/5 my-2 shrink-0" />

//                   <div className="ribbon-segment group/segment flex snap-start items-center gap-2.5 px-4 sm:px-5 py-3 min-h-[60px] min-w-[160px] sm:min-w-[170px] flex-1 border-l-[3px] border-orange-500/40 transition-colors duration-300 hover:bg-white/10 dark:hover:bg-white/5">
//                     <div className="w-8 h-8 rounded-xl bg-background/50 backdrop-blur-sm border border-white/20 dark:border-white/10 flex items-center justify-center text-orange-500 shrink-0 shadow-sm transition-transform group-hover/segment:scale-110">
//                       <Clock className="w-4 h-4" />
//                     </div>
//                     <div className="min-w-0 flex-1">
//                       <div className="text-[10px] uppercase tracking-wider text-orange-600/70 dark:text-orange-400/70 font-semibold leading-none mb-1">Pending</div>
//                       <div className="flex items-baseline gap-1">
//                         <span className="text-lg font-extrabold tabular-nums text-foreground leading-none">{stats.pending}</span>
//                         <span className="text-[10px] text-muted-foreground font-medium">review</span>
//                       </div>
//                     </div>
//                   </div>

//                   <div className="w-px bg-white/10 dark:bg-white/5 my-2 shrink-0" />

//                   <div className="ribbon-segment group/segment flex snap-start items-center gap-2.5 px-4 sm:px-5 py-3 min-h-[60px] min-w-[160px] sm:min-w-[170px] flex-1 border-l-[3px] border-amber-500/40 transition-colors duration-300 hover:bg-white/10 dark:hover:bg-white/5">
//                     <div className="w-8 h-8 rounded-xl bg-background/50 backdrop-blur-sm border border-white/20 dark:border-white/10 flex items-center justify-center text-amber-500 shrink-0 shadow-sm transition-transform group-hover/segment:scale-110">
//                       <AlertCircle className="w-4 h-4" />
//                     </div>
//                     <div className="min-w-0 flex-1">
//                       <div className="text-[10px] uppercase tracking-wider text-amber-600/70 dark:text-amber-400/70 font-semibold leading-none mb-1">Incomplete</div>
//                       <div className="flex items-baseline gap-1">
//                         <span className="text-lg font-extrabold tabular-nums text-foreground leading-none">{stats.incomplete}</span>
//                         <span className="text-[10px] text-muted-foreground font-medium">profiles</span>
//                       </div>
//                     </div>
//                   </div>

//                   <div className="w-px bg-white/10 dark:bg-white/5 my-2 shrink-0" />

//                   <div className="ribbon-segment group/segment flex snap-start items-center gap-2.5 px-4 sm:px-5 py-3 min-h-[60px] min-w-[160px] sm:min-w-[170px] flex-1 border-l-[3px] border-destructive/50 transition-colors duration-300 hover:bg-white/10 dark:hover:bg-white/5">
//                     <div className="w-8 h-8 rounded-xl bg-background/50 backdrop-blur-sm border border-white/20 dark:border-white/10 flex items-center justify-center text-destructive shrink-0 shadow-sm transition-transform group-hover/segment:scale-110">
//                       <Activity className="w-4 h-4" />
//                     </div>
//                     <div className="min-w-0 flex-1">
//                       <div className="text-[10px] uppercase tracking-wider text-destructive/70 font-semibold leading-none mb-1">Urgent</div>
//                       <div className="flex items-baseline gap-1">
//                         <span className="text-lg font-extrabold tabular-nums text-destructive leading-none">{stats.urgent}</span>
//                         <span className="text-[10px] text-muted-foreground font-medium">critical</span>
//                       </div>
//                     </div>
//                   </div>

//                   <div className="w-px bg-white/10 dark:bg-white/5 my-2 shrink-0" />

//                   <ExpandableClassificationCard
//                     classifications={stats.classifications}
//                     memberClassificationStats={memberClassificationStats}
//                     totalVerified={stats.verified}
//                     t={t}
//                     isCompact={!isTableViewport}
//                     reducedMotion={reducedMotion}
//                   />
//                 </div>
//               </div>
//             )}
//           </div>
//         </div>

//         {/* ── TOOLBAR ── */}
//         <div className="flex items-center gap-2 lg:gap-3 pt-1 pb-2 border-b border-border/40">
//           <div className="relative group flex-1 min-w-0 lg:max-w-xs">
//             <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors duration-150 pointer-events-none" />
//             <Input
//               placeholder={isCardView ? "Search families..." : "Filter by name, code..."}
//               value={filters.search}
//               onChange={handleSearch}
//               inputMode="search"
//               aria-label="Filter families by name or code"
//               className="pl-9 pr-3 h-11 lg:h-9 bg-muted/30 lg:bg-transparent border-transparent hover:bg-muted/40 focus:bg-background focus:border-primary/30 focus:ring-4 focus:ring-primary/10 shadow-none rounded-xl lg:rounded-lg text-sm text-ellipsis transition-[background-color,border-color,box-shadow] duration-150 ease-out"
//             />
//           </div>

//           {/* Below lg: one Filters trigger opening a sheet. */}
//           <Button
//             variant="plain"
//             onClick={() => setShowFilterSheet(true)}
//             aria-label={activeFilterCount > 0 ? `Filters, ${activeFilterCount} active` : "Filters"}
//             className={cn(
//               "lg:hidden relative h-11 shrink-0 gap-2 rounded-xl px-3.5 text-xs font-medium",
//               activeFilterCount > 0 ? "form-btn-secondary" : "form-btn-cancel"
//             )}
//           >
//             <SlidersHorizontal className="w-4 h-4 text-current opacity-80" />
//             <span>Filters</span>
//             {activeFilterCount > 0 && (
//               <span className="ml-0.5 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-primary px-1.5 text-[10px] font-bold tabular-nums text-primary-foreground">
//                 {activeFilterCount}
//               </span>
//             )}
//           </Button>

//           {/* Below lg: selection-mode toggle keeps bulk-select reachable. */}
//           <Button
//             variant="plain"
//             data-bulk-select-control="true"
//             onClick={() => { setSelectionMode((v) => !v); if (selectionMode) setSelectedIds(new Set()); }}
//             aria-pressed={selectionMode}
//             aria-label={selectionMode ? "Exit selection mode" : "Select families"}
//             className={cn(
//               "lg:hidden h-11 w-11 shrink-0 p-0 rounded-xl",
//               selectionMode ? "form-btn-primary" : "form-btn-cancel"
//             )}
//           >
//             <ListChecks className="w-4 h-4" />
//           </Button>

//           {/* lg and up: inline filter controls, unchanged. */}
//           <div className="hidden lg:flex flex-1 items-center gap-3">
//             <div className="h-4 w-px bg-border mx-1" />

//             <Select value={filters.registrationStatus || "all"} onValueChange={(val) => handleFilterChange("registrationStatus", val)}>
//               <SelectTrigger aria-label="Filter by status" className="h-9 w-auto gap-2 border-transparent hover:bg-muted/40 bg-transparent shadow-none px-3 focus:ring-0 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
//                 <div className="flex items-center gap-1.5">
//                   <CheckCircle2 className="w-3.5 h-3.5 opacity-70" />
//                   <span>Status</span>
//                 </div>
//               </SelectTrigger>
//               <SelectContent align="start" className="rounded-xl shadow-lg border-border/40">
//                 <SelectItem value="all" className="rounded-lg cursor-pointer">All Statuses</SelectItem>
//                 <SelectItem value="verified" className="rounded-lg cursor-pointer">Verified</SelectItem>
//                 <SelectItem value="pending" className="rounded-lg cursor-pointer">Pending</SelectItem>
//                 <SelectItem value="incomplete" className="rounded-lg cursor-pointer">Incomplete</SelectItem>
//                 <SelectItem value="rejected" className="rounded-lg cursor-pointer">Rejected</SelectItem>
//               </SelectContent>
//             </Select>

//             <Select value={filters.urgencyLevel || "all"} onValueChange={handleUrgencyChange}>
//               <SelectTrigger aria-label="Filter by urgency" className="h-9 w-auto gap-2 border-transparent hover:bg-muted/40 bg-transparent shadow-none px-3 focus:ring-0 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
//                 <div className="flex items-center gap-1.5">
//                   <AlertCircle className="w-3.5 h-3.5 opacity-70" />
//                   <span>Urgency</span>
//                 </div>
//               </SelectTrigger>
//               <SelectContent align="start" className="rounded-xl shadow-lg border-border/40">
//                 <SelectItem value="all" className="rounded-lg cursor-pointer">All Urgencies</SelectItem>
//                 <SelectItem value="critical" className="rounded-lg cursor-pointer text-destructive focus:text-destructive">Critical</SelectItem>
//                 <SelectItem value="high" className="rounded-lg cursor-pointer text-orange-600 focus:text-orange-600">High</SelectItem>
//                 <SelectItem value="medium" className="rounded-lg cursor-pointer text-blue-600 focus:text-blue-600">Medium</SelectItem>
//                 <SelectItem value="low" className="rounded-lg cursor-pointer">Low</SelectItem>
//               </SelectContent>
//             </Select>

//             <Popover>
//               <PopoverTrigger asChild>
//                 <Button variant="ghost" size="sm" className="h-9 px-3 text-muted-foreground hover:text-foreground hover:bg-muted/40 rounded-lg ml-auto text-sm font-medium">
//                   <SlidersHorizontal className="w-3.5 h-3.5 mr-2" />
//                   More Filters
//                   {extendedFilterCount > 0 && (
//                     <span className="ml-2 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
//                       {extendedFilterCount}
//                     </span>
//                   )}
//                 </Button>
//               </PopoverTrigger>
//               <PopoverContent align="end" className="w-88 p-4 rounded-2xl shadow-xl border-border/60 bg-popover/95 backdrop-blur-md">
//                 <FamilyMoreFiltersContent
//                   filters={filters}
//                   onFilterChange={handleFilterChange}
//                   onReset={() => {
//                     setFilters((prev) => ({
//                       ...prev,
//                       classification: undefined,
//                       housingStatus: undefined,
//                       subCity: undefined,
//                       familySizeRange: undefined,
//                       region: undefined,
//                       page: 1,
//                     }));
//                   }}
//                 />
//               </PopoverContent>
//             </Popover>
//           </div>
//         </div>
//       </div>
//       {/* ══ RECORD LIST — card list below lg, grid table at lg+ ══ */}
//       <div
//         className={cn(
//           "flex-1 min-h-0 flex flex-col px-4 sm:px-6 lg:px-8 pb-3",
//           selectedIds.size > 0 && isCardView && "pb-[calc(6.5rem+env(safe-area-inset-bottom))]"
//         )}
//         onClick={() => setContextMenuFamily(null)}
//       >
//         {/* ── MOBILE / TABLET: card list ── */}
//         {isCardView ? (
// //           <div
// //             data-lenis-prevent
// //             onScroll={(e) => setIsScrolled(e.currentTarget.scrollTop > 10)}
// //             className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden flex flex-col gap-3 pb-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
// //           >
// //             {/* Select-all strip only appears in selection mode */}
// //             {selectionMode && (
// //               <div className={cn(
// //                 "flex items-center justify-between gap-3 sticky top-0 z-30 transition-all duration-300 px-3.5 py-2",
// //                 isScrolled
// //                   ? "bg-background/85 dark:bg-background/90 backdrop-blur-xl border-x border-b border-white/20 dark:border-white/10 shadow-lg rounded-2xl"
// //                   : "bg-muted/30 border border-border/40 rounded-2xl"
// //               )}>
// //                 <label className="flex min-h-[44px] flex-1 items-center gap-3 text-xs font-medium text-foreground cursor-pointer select-none">
// //                   <Checkbox
// //                     checked={allSelected}
// //                     onCheckedChange={toggleSelectAll}
// //                     aria-label="Select all families"
// //                     className="h-5 w-5 border-muted-foreground/40 data-[state=checked]:bg-primary data-[state=checked]:border-primary"
// //                   />
// //                   <span>{allSelected ? "Deselect all" : "Select all"}</span>
// //                   <span className="text-muted-foreground tabular-nums font-semibold">({sortedFamilies.length})</span>
// //                 </label>
// //                 <Button
// //                   variant="ghost"
// //                   onClick={() => setSortOrder((p) => (p === "asc" ? "desc" : "asc"))}
// //                   className="h-10 gap-1.5 rounded-xl px-3 text-xs font-medium text-muted-foreground hover:text-foreground active:bg-muted"
// //                   aria-label={`Sort by date, currently ${sortOrder === "desc" ? "newest first" : "oldest first"}`}
// //                 >
// //                   {sortOrder === "desc" ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
// //                   {sortOrder === "desc" ? "Newest" : "Oldest"}
// //                 </Button>
// //               </div>
// //             )}

            

// //             {!selectionMode && sortedFamilies.length > 0 && (
// //               <div className={cn(
// //                 "flex items-center justify-between gap-2 sticky top-0 z-30 transition-all duration-300 ",
// //                 isScrolled
// //                   ? "bg-background/85 dark:bg-background/90 backdrop-blur-xl border border-white/20 dark:border-white/10 shadow-lg py-2 px-3.5 rounded-2xl"
// //                   : "bg-transparent border border-transparent py-1 px-2.5 rounded-2xl"

// //               )}>
// //                 <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
// //                   {sortedFamilies.length} shown
// //                 </span>
// //                 <Button
// //                   variant="ghost"
// //                   onClick={() => setSortOrder((p) => (p === "asc" ? "desc" : "asc"))}
// //                   className="h-10 gap-1.5 rounded-xl px-3 text-xs font-medium text-muted-foreground hover:text-foreground active:bg-muted"
// //                   aria-label={`Sort by date, currently ${sortOrder === "desc" ? "newest first" : "oldest first"}`}
// //                 >
// //                   {sortOrder === "desc" ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
// //                   {sortOrder === "desc" ? "Newest" : "Oldest"}
// //                 </Button>
// //               </div>
// //             )}

// //             {/* {!selectionMode && sortedFamilies.length > 0 && (
// //   <div className="sticky top-0 z-30 ">
// //     <div className={cn(
// //       "flex items-center justify-between gap-2 transition-all duration-300",
// //       isScrolled
// //         ? "bg-background/85 dark:bg-background/90 backdrop-blur-xl border border-white/20 dark:border-white/10 shadow-lg py-2 px-3.5 rounded-2xl"
// //         : "bg-transparent border border-transparent py-1 px-2.5 rounded-2xl"
// //     )}>
// //       <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
// //         {sortedFamilies.length} shown
// //       </span>
// //       <Button
// //         variant="ghost"
// //         onClick={() => setSortOrder((p) => (p === "asc" ? "desc" : "asc"))}
// //         className="h-10 gap-1.5 rounded-xl px-3 text-xs font-medium text-muted-foreground hover:text-foreground active:bg-muted"
// //         aria-label={`Sort by date, currently ${sortOrder === "desc" ? "newest first" : "oldest first"}`}
// //       >
// //         {sortOrder === "desc" ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
// //         {sortOrder === "desc" ? "Newest" : "Oldest"}
// //       </Button>
// //     </div>
// //   </div>
// // )} */}

// //             <div ref={tableBodyRef} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
// //               {isLoading ? (
// //                 Array.from({ length: 6 }).map((_, i) => (
// //                   <div key={i} className="rounded-2xl border border-border/40 bg-card/40 p-3.5 space-y-3">
// //                     <div className="flex items-start gap-3">
// //                       <div className="flex-1 space-y-2">
// //                         <Skeleton className="h-4 w-2/3" />
// //                         <Skeleton className="h-3 w-1/2" />
// //                       </div>
// //                       <Skeleton className="h-11 w-11 rounded-xl" />
// //                     </div>
// //                     <div className="flex gap-1.5">
// //                       <Skeleton className="h-6 w-20 rounded-full" />
// //                       <Skeleton className="h-6 w-16 rounded-full" />
// //                       <Skeleton className="h-6 w-14 rounded-full" />
// //                     </div>
// //                   </div>
// //                 ))
// //               ) : sortedFamilies.length === 0 ? (
// //                 <div className="py-16 text-center" ref={emptyStateRef}>
// //                   <div className="empty-icon mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-border/40 bg-muted/50 shadow-sm">
// //                     <Search className="h-6 w-6 text-muted-foreground/60" />
// //                   </div>
// //                   <p className="text-sm font-semibold text-foreground">No families found</p>
// //                   <p className="mx-auto mt-1.5 max-w-[250px] text-xs text-muted-foreground">
// //                     Try adjusting your filters, searching for a different term, or clearing existing filters.
// //                   </p>
// //                   {activeFilterCount > 0 && (
// //                     <Button variant="outline" onClick={resetFilters} className="mt-4 h-11 rounded-xl px-4 text-xs font-medium">
// //                       <RotateCcw className="mr-1.5 h-3.5 w-3.5" /> Clear filters
// //                     </Button>
// //                   )}
// //                 </div>
// //               ) : (
// //                 sortedFamilies.map((family: Family) => (
// //                   <FamilyRecord
// //                     key={family._id}
// //                     family={family}
// //                     t={t}
// //                     isCardView
// //                     columns={columns}
// //                     gridTemplate={gridTemplate}
// //                     columnTier={columnTier}
// //                     hasHover={hasHover}
// //                     selectionMode={selectionMode}
// //                     isSelected={selectedIds.has(family._id)}
// //                     isContextTarget={contextMenuFamily?._id === family._id}
// //                     actions={actionsByFamily.get(family._id) || []}
// //                     onOpen={handleOpenFamily}
// //                     onToggleSelect={handleToggleSelect}
// //                     onContextRequest={handleContextRequest}
// //                   />
// //                 ))
// //               )}
// //             </div>
// //           </div>
// <div className="relative flex-1 min-h-0 flex flex-col">
//   {/* Scrolling cards container with sticky header inside */}

//   <div
//       ref={tableBodyRef}
//     data-lenis-prevent
//     onScroll={(e) => {
//       setIsScrolled(e.currentTarget.scrollTop > 10);
//       // checkScrollNearBottom(e.currentTarget);
//       stream.trackScroll();
//     }}
//     // className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden rounded-t-2xl flex flex-col gap-3 pb-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
//     className="relative [overflow-anchor:none] scroll-pt-14 flex-1 min-h-0 overflow-y-auto overflow-x-hidden rounded-t-2xl flex flex-col gap-3 pb-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
//   >
//     {/* Select-all strip — sticky header */}
//     {selectionMode && (
//       <div
//         data-bulk-select-control="true"
//         style={{ clipPath: "inset(0 round 1rem)" }}
//         className={cn(
//           "sticky top-0 z-30 flex items-center justify-between gap-3 transition-all duration-300 px-3.5 py-2 mb-1",
//           isScrolled
//             ? "bg-background/85 dark:bg-background/90 backdrop-blur-xl border border-white/20 dark:border-white/10 shadow-lg rounded-2xl"
//             : "bg-muted/30 border border-border/40 rounded-2xl"
//         )}
//       >
//         <label className="flex min-h-[44px] flex-1 items-center gap-3 text-xs font-medium text-foreground cursor-pointer select-none">
//           <Checkbox
//             checked={allSelected}
//             onCheckedChange={toggleSelectAll}
//             aria-label="Select all families"
//             className="h-5 w-5 border-muted-foreground/40 data-[state=checked]:bg-primary data-[state=checked]:border-primary"
//           />
//           <span>{allSelected ? "Deselect all" : "Select all"}</span>
//           <span className="text-muted-foreground tabular-nums font-semibold">({sortedFamilies.length})</span>
//         </label>
//         <Button
//           variant="plain"
//           onClick={() => setSortOrder((p) => (p === "asc" ? "desc" : "asc"))}
//           className="form-btn-ghost h-10 gap-1.5 rounded-xl px-3 text-xs font-medium"
//           aria-label={`Sort by date, currently ${sortOrder === "desc" ? "newest first" : "oldest first"}`}
//         >
//           <ChevronDown
//             className={cn(
//               "h-4 w-4 transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]",
//               sortOrder === "asc" && "rotate-180"
//             )}
//           />
//           <span>{sortOrder === "desc" ? "Newest" : "Oldest"}</span>
//         </Button>
//       </div>
//     )}

//     {!selectionMode && sortedFamilies.length > 0 && (
//       <div
//         style={{ clipPath: "inset(0 round 1rem)" }}
//         className={cn(
//           "sticky top-0 z-30 flex items-center justify-between gap-2 transition-[background-color,border-color,box-shadow] duration-300 ease-out mb-1",
//           isScrolled
//             ? "bg-background/85 dark:bg-background/90 backdrop-blur-xl border border-white/20 dark:border-white/10 shadow-lg py-2 px-3.5 rounded-2xl"
//             : "bg-transparent border border-transparent py-1 px-2.5 rounded-2xl"
//         )}
//       >
//         <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
//           {sortedFamilies.length} shown
//         </span>
//         <Button
//           variant="plain"
//           onClick={() => setSortOrder((p) => (p === "asc" ? "desc" : "asc"))}
//           className="form-btn-ghost h-10 gap-1.5 rounded-xl px-3 text-xs font-medium"
//           aria-label={`Sort by date, currently ${sortOrder === "desc" ? "newest first" : "oldest first"}`}
//         >
//           <ChevronDown
//             className={cn(
//               "h-4 w-4 transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]",
//               sortOrder === "asc" && "rotate-180"
//             )}
//           />
//           <span>{sortOrder === "desc" ? "Newest" : "Oldest"}</span>
//         </Button>
//       </div>
//     )}
//     {/* <div ref={tableBodyRef} className="grid grid-cols-1 sm:grid-cols-2 gap-3"> */}
//     <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
//       {isInitialLoading ? (
//         Array.from({ length: 6 }).map((_, i) => (
//           <div key={i} className="rounded-2xl border border-border/40 bg-card/40 p-3.5 space-y-3">
//             <div className="flex items-start gap-3">
//               <div className="flex-1 space-y-2">
//                 <Skeleton className="h-4 w-2/3" />
//                 <Skeleton className="h-3 w-1/2" />
//               </div>
//               <Skeleton className="h-11 w-11 rounded-xl" />
//             </div>
//             <div className="flex gap-1.5">
//               <Skeleton className="h-6 w-20 rounded-full" />
//               <Skeleton className="h-6 w-16 rounded-full" />
//               <Skeleton className="h-6 w-14 rounded-full" />
//             </div>
//           </div>
//         ))
//       ) : sortedFamilies.length === 0 ? (
//         <div className="py-16 text-center" ref={emptyStateRef}>
//           <div className="empty-icon mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-border/40 bg-muted/50 shadow-sm">
//             <Search className="h-6 w-6 text-muted-foreground/60" />
//           </div>
//           <p className="text-sm font-semibold text-foreground">No families found</p>
//           <p className="mx-auto mt-1.5 max-w-[250px] text-xs text-muted-foreground">
//             Try adjusting your filters, searching for a different term, or clearing existing filters.
//           </p>
//           {activeFilterCount > 0 && (
//             <Button variant="outline" onClick={resetFilters} className="mt-4 h-11 rounded-xl px-4 text-xs font-medium">
//               <RotateCcw className="mr-1.5 h-3.5 w-3.5" /> Clear filters
//             </Button>
//           )}
//         </div>
//       ) : (
//         <>
//           {sortedFamilies.map((family: Family, idx: number) => (
//             <React.Fragment key={family._id}>
//               {/* {paginationMode === "stream" && idx > 0 && idx % (filters.limit || 20) === 0 && ( */}
//                 {paginationMode === "stream" && pageStartAt.has(idx) && (

//                 <StreamPageWaymarker
//                   // page={Math.floor(idx / (filters.limit || 20)) + 1}
//                   // limit={filters.limit || 20}
//                   className="col-span-full"
//                   page={pageStartAt.get(idx)!}
//                   limit={limit}
//                   total={totalCount}
//                   resourceName="Families"
//                 />
//               )}
//               <FamilyRecord
//                 family={family}
//                 t={t}
//                 isCardView
//                 columns={columns}
//                 gridTemplate={gridTemplate}
//                 columnTier={columnTier}
//                 hasHover={hasHover}
//                 selectionMode={selectionMode}
//                 isSelected={selectedIds.has(family._id)}
//                 isContextTarget={contextMenuFamily?._id === family._id}
//                 actions={actionsByFamily.get(family._id) || []}
//                 onOpen={handleOpenFamily}
//                 onToggleSelect={handleToggleSelect}
//                 onContextRequest={handleContextRequest}
//               />
//             </React.Fragment>
//           ))}
//         </>
//       )}
//     </div>
//     <StreamSentinel
//       binding={stream.sentinel}
//       mode={paginationMode}
//       totalPages={totalPages}
//       totalCount={totalCount}
//       resourceName="families"
//       scrollContainerRef={tableBodyRef}
//     />
//   </div>
// </div>
//         ) : (
//           /* ── DESKTOP: grid table. Dynamic height transition on show/hide metrics matching Donations2. ── */
//           <div
//             className={cn(
//               "w-full flex flex-col border border-border/40 rounded-2xl bg-card/30 shadow-sm overflow-hidden relative z-0 transition-[height,min-height] duration-500 ease-in-out mb-2",
//               isAccordionOpen ? "h-[calc(100vh-23.5rem)] min-h-[360px]" : "h-[calc(100vh-17.5rem)] min-h-[480px]"
//             )}
//           >
//             <div
//               style={{ gridTemplateColumns: gridTemplate, clipPath: "inset(0 round 1rem 1rem 0 0)" }}
//               className={cn(
//                 "absolute top-0 left-0 right-0 grid items-center gap-4 py-3.5 px-4 text-[13px] font-semibold text-muted-foreground uppercase tracking-wider select-none z-20 transition-all duration-300 rounded-t-2xl",
//                 isScrolled
//                   ? "bg-background/60 backdrop-blur-xl border-b border-border/60 shadow-sm"
//                   : "bg-card/25 backdrop-blur-md border-b border-transparent shadow-none"
//               )}
//             >
//               <div className="flex items-center justify-center">
//                 <Checkbox
//                   checked={allSelected}
//                   onCheckedChange={toggleSelectAll}
//                   aria-label="Select all families"
//                   className="border-muted-foreground/30 data-[state=checked]:bg-primary data-[state=checked]:border-primary"
//                 />
//               </div>
//               <div
//                 onClick={() => setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"))}
//                 role="button"
//                 tabIndex={0}
//                 aria-label={`Sort by family, currently ${sortOrder === "desc" ? "descending" : "ascending"}`}
//                 onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setSortOrder((p) => (p === "asc" ? "desc" : "asc")); } }}
//                 className="flex items-center gap-1.5 group cursor-pointer hover:text-foreground transition-colors select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
//               >
//                 <span>Family</span>
//                 <div className="flex flex-col ml-0.5 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity">
//                   <ChevronUp className={`w-3 h-3 -mb-1 transition-opacity ${sortOrder === "asc" ? "opacity-100 text-primary font-bold" : "opacity-30"}`} />
//                   <ChevronDown className={`w-3 h-3 transition-opacity ${sortOrder === "desc" ? "opacity-100 text-primary font-bold" : "opacity-30"}`} />
//                 </div>
//               </div>
//               {columns.includes("code") && <div>Code</div>}
//               <div>Status</div>
//               <div>Classification</div>
//               <div>Urgency</div>
//               {columns.includes("registered") && <div>Registered</div>}
//               <div className="text-right">Actions</div>
//             </div>

//             <div
//               className="flex-1 h-full overflow-y-auto overflow-x-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden pt-[48px] relative z-0 [mask-image:linear-gradient(to_bottom,transparent_0px,transparent_6px,black_42px)]"
//               data-lenis-prevent
//               ref={tableBodyRef}
//               onScroll={handleTableScroll}
//               style={{ scrollPaddingTop: 48 }}
//             >
//               <div className="flex flex-col relative z-0">
//                 {isInitialLoading ? (
//                   Array.from({ length: 10 }).map((_, i) => (
//                     <div key={i} style={{ gridTemplateColumns: gridTemplate }} className="grid gap-4 py-3 px-4 border-b border-border/10">
//                       <Skeleton className="w-4 h-4 rounded" />
//                       <div className="space-y-2"><Skeleton className="h-4 w-3/4" /><Skeleton className="h-3 w-1/2" /></div>
//                       {columns.includes("code") && <Skeleton className="h-4 w-1/2" />}
//                       <Skeleton className="h-6 w-20 rounded-full" />
//                       <Skeleton className="h-6 w-24 rounded-full" />
//                       <Skeleton className="h-6 w-16 rounded-full" />
//                       {columns.includes("registered") && <Skeleton className="h-6 w-20 rounded-full" />}
//                       <Skeleton className="h-8 w-8 rounded-md justify-self-end" />
//                     </div>
//                   ))
//                 ) : sortedFamilies.length === 0 ? (
//                   <div className="py-20 text-center" ref={emptyStateRef}>
//                     <div className="empty-icon w-14 h-14 rounded-2xl bg-muted/50 border border-border/40 flex items-center justify-center mx-auto mb-5 shadow-sm">
//                       <Search className="w-6 h-6 text-muted-foreground/60" />
//                     </div>
//                     <p className="text-sm font-semibold text-foreground">No families found</p>
//                     <p className="text-xs text-muted-foreground mt-1.5 max-w-[250px] mx-auto">
//                       Try adjusting your filters, searching for a different term, or clearing existing filters.
//                     </p>
//                   </div>
//                 ) : (
//                   <>
//                     {sortedFamilies.map((family: Family, idx: number) => (
//                       <React.Fragment key={family._id}>
//                         {/* {paginationMode === "stream" && idx > 0 && idx % (filters.limit || 20) === 0 && ( */}
//                         {/* {paginationMode === "stream" && pageStartAt.has(idx) && ( */}
//                         {paginationMode === "stream" && pageStartAt.has(idx) && (
//                           <StreamPageWaymarker
//                             // page={Math.floor(idx / (filters.limit || 20)) + 1}
//                             // limit={filters.limit || 20}
//                             page={pageStartAt.get(idx)!}
//                             limit={limit}
//                             total={totalCount}
//                             resourceName="Families"
//                           />
//                         )}
//                         <FamilyRecord
//                           family={family}
//                           t={t}
//                           isCardView={false}
//                           columns={columns}
//                           gridTemplate={gridTemplate}
//                           columnTier={columnTier}
//                           hasHover={hasHover}
//                           selectionMode={false}
//                           isSelected={selectedIds.has(family._id)}
//                           isContextTarget={contextMenuFamily?._id === family._id}
//                           actions={actionsByFamily.get(family._id) || []}
//                           onOpen={handleOpenFamily}
//                           onToggleSelect={handleToggleSelect}
//                           onContextRequest={handleContextRequest}
//                         />
//                       </React.Fragment>
//                     ))}
//                   </>
//                 )}
//               </div>
//               <StreamSentinel
//                 binding={stream.sentinel}
//                 mode={paginationMode}
//                 totalPages={totalPages}
//                 totalCount={totalCount}
//                 resourceName="families"
//                 scrollContainerRef={tableBodyRef}
//               />
//             </div>
//           </div>
//         )}

//         {/* Hold-to-Load Circular Sentinel for Stream Pagination
//         {paginationMode === "stream" && totalPages > 1 && (
//           <HoldToLoadSentinel
//             activePage={activePage}
//             totalPages={totalPages}
//             totalCount={totalCount}
//             resourceName="families"
//             isLoadingMore={isLoadingMore || (isFetching && families.length > 0)}
//             onLoadMore={handleLoadMore}
//             scrollContainerRef={tableBodyRef}
//           />
//         )} */}
//       </div>

//       {/* ── Kinetic Dial Bead Pagination Controller ── */}
//       {totalPages > 1 && (
//         <KineticDialBead
//           activePage={activePage}
//           totalPages={totalPages}
//           mode={paginationMode}
//           // onPageJump={jumpToPage}
//           onPageJump={stream.handleDialPageJump}
//           onModeToggle={() => setPaginationMode(paginationMode === "stream" ? "paged" : "stream")}
//           onScrollToTop={stream.handleScrollToTop}
//           className={showBulkDock ? "mb-16" : ""}
//         />
//       )}

//       {/* ══ BULK ACTION SURFACE ══
//           Mobile: full-width bottom bar, safe-area padded, ≥44px targets.
//           Desktop: the original floating pill with the GSAP hover pill. */}
//       {isBulkDockMounted && (
//         <div
//           ref={bulkDockRef}
//           onMouseLeave={hasHover ? () => handleDockMouseLeave(bulkPillRef) : undefined}
//           role="toolbar"
//           aria-label={`Bulk actions, ${selectedIds.size} selected`}
//           className={cn(
//             "fixed z-[44] bg-background/95 lg:bg-background/75 text-foreground border-border/60 backdrop-blur-xl ring-1 ring-white/10",
//             "shadow-[0_-12px_36px_-12px_rgba(0,0,0,0.22)] lg:shadow-[0_20px_50px_rgba(0,0,0,0.25)]",
//             isCardView
//               ? "bottom-0 left-0 right-0 border-t px-3 pt-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] flex flex-col gap-2"
//               : "bottom-6 left-1/2 w-max max-w-[92vw] rounded-full border px-4 py-2 flex items-center gap-2.5"
//           )}
//         >
//           {/* GSAP sliding hover pill — pointer devices only */}
//           {hasHover && !isCardView && (
//             <div ref={bulkPillRef} className="absolute bg-muted/80 backdrop-blur-md rounded-full pointer-events-none opacity-0 z-0 shadow-sm border border-border/40" />
//           )}

//           {isCardView ? (
//             <>
//               <div className="flex items-center justify-between gap-2">
//                 <span className="rounded-full border border-primary/25 bg-primary/15 px-2.5 py-1 text-xs font-semibold text-primary tabular-nums">
//                   {selectedIds.size} selected
//                 </span>
//                 <Button
//                   type="button"
//                   variant="plain"
//                   onClick={clearBulkSelection}
//                   aria-label="Clear selection"
//                   className="h-11 w-11 shrink-0 rounded-xl p-0 text-muted-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:bg-muted/60 [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground active:bg-muted active:scale-[0.97] transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:active:scale-100 touch-manipulation select-none"
//                 >
//                   <X className="h-5 w-5" />
//                 </Button>
//               </div>
//               {/* 3 primary bulk actions, thumb-sized, ≥8px apart */}
//               <div className="grid grid-cols-3 gap-2">
//                 <Button
//                   type="button"
//                   variant="plain"
//                   onClick={handleDockVerify}
//                   className="h-12 flex-col gap-0.5 rounded-xl bg-success/10 text-success [@media(hover:hover)_and_(pointer:fine)]:hover:bg-success/20 active:bg-success/25 active:scale-[0.97] transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:active:scale-100 text-[11px] font-semibold shadow-none border border-success/25 touch-manipulation select-none"
//                 >
//                   <CheckCircle className="h-4 w-4" />
//                   Verify
//                 </Button>
//                 <Button
//                   type="button"
//                   variant="plain"
//                   onClick={() => {
//                     const toRevert = families.filter((f: Family) => selectedIds.has(f._id));
//                     if (toRevert.length > 0) {
//                       setPendingConfirmTarget(toRevert);
//                       clearBulkSelection();
//                     }
//                   }}
//                   className="h-12 flex-col gap-0.5 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-amber-500/20 active:bg-amber-500/25 active:scale-[0.97] transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:active:scale-100 text-[11px] font-semibold shadow-none border border-amber-500/25 touch-manipulation select-none"
//                 >
//                   <Clock className="h-4 w-4" />
//                   Pending
//                 </Button>
//                 <Button
//                   type="button"
//                   variant="plain"
//                   onClick={handleExportExcel}
//                   disabled={isExporting}
//                   className="h-12 flex-col gap-0.5 rounded-xl bg-muted/40 border border-border/60 text-[11px] font-semibold text-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:bg-muted/70 active:bg-muted active:scale-[0.97] transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:active:scale-100 touch-manipulation select-none"
//                 >
//                   {isExporting ? (
//                     <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
//                   ) : (
//                     <Download className="h-4 w-4 text-muted-foreground" />
//                   )}
//                   Export
//                 </Button>
//               </div>
//             </>
//           ) : (
//             <>
//               <span
//                 onMouseEnter={() => handleDockMouseLeave(bulkPillRef)}
//                 className="relative z-10 text-xs font-semibold px-2.5 py-1 rounded-full bg-primary/15 text-primary border border-primary/25 cursor-default select-none tabular-nums"
//               >
//                 {selectedIds.size} selected
//               </span>
//               <div className="h-4 w-px bg-border/60 relative z-10" />
//               <Button
//                 size="sm"
//                 variant="ghost"
//                 onClick={handleDockVerify}
//                 onMouseEnter={(e) => handleDockItemHover(e, bulkDockRef, bulkPillRef)}
//                 className="relative z-10 h-8 text-xs text-foreground hover:bg-transparent rounded-full font-medium"
//               >
//                 <CheckCircle className="w-3.5 h-3.5 mr-1.5 text-success" /> Verify
//               </Button>
//               <Button
//                 size="sm"
//                 variant="ghost"
//                 onClick={() => {
//                   const toRevert = families.filter((f: Family) => selectedIds.has(f._id));
//                   if (toRevert.length > 0) {
//                     setPendingConfirmTarget(toRevert);
//                     clearBulkSelection();
//                   }
//                 }}
//                 onMouseEnter={(e) => handleDockItemHover(e, bulkDockRef, bulkPillRef)}
//                 className="relative z-10 h-8 text-xs text-foreground hover:bg-transparent rounded-full font-medium"
//               >
//                 <Clock className="w-3.5 h-3.5 mr-1.5 text-amber-500" /> Mark Pending
//               </Button>
//               <Button
//                 size="sm"
//                 variant="ghost"
//                 onClick={handleExportExcel}
//                 disabled={isExporting}
//                 onMouseEnter={(e) => handleDockItemHover(e, bulkDockRef, bulkPillRef)}
//                 className="relative z-10 h-8 text-xs text-foreground hover:bg-transparent rounded-full font-medium"
//               >
//                 {isExporting ? (
//                   <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin text-muted-foreground" />
//                 ) : (
//                   <Download className="w-3.5 h-3.5 mr-1.5 text-muted-foreground" />
//                 )}
//                 Export
//               </Button>
//               <div className="h-4 w-px bg-border/60 relative z-10" />
//               <Button
//                 size="sm"
//                 variant="ghost"
//                 onClick={clearBulkSelection}
//                 onMouseEnter={(e) => handleDockItemHover(e, bulkDockRef, bulkPillRef)}
//                 aria-label="Clear selection"
//                 className="relative z-10 h-8 w-8 p-0 flex items-center justify-center rounded-full text-muted-foreground hover:text-foreground hover:bg-transparent"
//               >
//                 <X className="w-4 h-4" />
//               </Button>
//             </>
//           )}
//         </div>
//       )}

//       {/* ══ DESKTOP RIGHT-CLICK CONTEXT DOCK (pointer devices) ══ */}
//       {isContextDockMounted && displayContextFamily && (
//         <div
//           ref={contextDockRef}
//           onMouseLeave={() => handleDockMouseLeave(contextPillRef)}
//           role="toolbar"
//           aria-label={`Actions for ${displayContextFamily.familyName}`}
//           className="fixed bottom-6 left-1/2 z-[100] bg-background/75 text-foreground px-4 py-2 rounded-full shadow-[0_20px_50px_rgba(0,0,0,0.25)] flex items-center gap-2.5 border border-border/60 backdrop-blur-xl ring-1 ring-white/10 w-max max-w-[92vw]"
//         >
//           <div ref={contextPillRef} className="absolute bg-muted/80 backdrop-blur-md rounded-full pointer-events-none opacity-0 z-0 shadow-sm border border-border/40" />

//           <span
//             onMouseEnter={() => handleDockMouseLeave(contextPillRef)}
//             className="relative z-10 text-xs font-semibold px-2.5 py-1 rounded-full bg-primary/15 text-primary border border-primary/25 flex items-center max-w-[160px] truncate cursor-default select-none"
//           >
//             {displayContextFamily.familyName}
//           </span>
//           <div className="h-4 w-px bg-border/60 relative z-10" />
//           <Button
//             size="sm"
//             variant="ghost"
//             onClick={() => navigate(`/dashboard/families/${displayContextFamily._id}`)}
//             onMouseEnter={(e) => handleDockItemHover(e, contextDockRef, contextPillRef)}
//             className="relative z-10 h-8 text-xs text-foreground hover:bg-transparent rounded-full font-medium"
//           >
//             <Eye className="w-3.5 h-3.5 mr-1.5 text-blue-500" /> View
//           </Button>
//           <Button
//             size="sm"
//             variant="ghost"
//             onClick={() => navigate(`/dashboard/support/new?familyId=${displayContextFamily._id}`)}
//             onMouseEnter={(e) => handleDockItemHover(e, contextDockRef, contextPillRef)}
//             className="relative z-10 h-8 text-xs text-foreground hover:bg-transparent rounded-full font-medium"
//           >
//             <Heart className="w-3.5 h-3.5 mr-1.5 text-pink-500" /> Support
//           </Button>
//           {isFamilyIncomplete(displayContextFamily) ? (
//             <Button
//               size="sm"
//               variant="ghost"
//               onClick={() => {
//                 navigate(`/dashboard/families/${displayContextFamily._id}/edit`);
//                 setContextMenuFamily(null);
//               }}
//               onMouseEnter={(e) => handleDockItemHover(e, contextDockRef, contextPillRef)}
//               className="relative z-10 h-8 text-xs text-destructive hover:bg-transparent rounded-full font-medium"
//             >
//               <AlertCircle className="w-3.5 h-3.5 mr-1.5 text-destructive" /> Edit Head
//             </Button>
//           ) : displayContextFamily.registrationStatus !== "verified" ? (
//             <Button
//               size="sm"
//               variant="ghost"
//               onClick={() => { handleVerify(displayContextFamily); setContextMenuFamily(null); }}
//               onMouseEnter={(e) => handleDockItemHover(e, contextDockRef, contextPillRef)}
//               className="relative z-10 h-8 text-xs text-foreground hover:bg-transparent rounded-full font-medium"
//             >
//               <CheckCircle2 className="w-3.5 h-3.5 mr-1.5 text-success" /> Verify
//             </Button>
//           ) : (
//             <>
//               <Button
//                 size="sm"
//                 variant="ghost"
//                 onClick={() => { handleVerify(displayContextFamily); setContextMenuFamily(null); }}
//                 onMouseEnter={(e) => handleDockItemHover(e, contextDockRef, contextPillRef)}
//                 className="relative z-10 h-8 text-xs text-foreground hover:bg-transparent rounded-full font-medium"
//               >
//                 <CheckCircle2 className="w-3.5 h-3.5 mr-1.5 text-success" /> Edit Class
//               </Button>
//               <Button
//                 size="sm"
//                 variant="ghost"
//                 onClick={() => {
//                 if (displayContextFamily) {
//                   setPendingConfirmTarget([displayContextFamily]);
//                 }
//                 setContextMenuFamily(null);
//               }}
//                 onMouseEnter={(e) => handleDockItemHover(e, contextDockRef, contextPillRef)}
//                 className="relative z-10 h-8 text-xs text-amber-500 hover:bg-transparent rounded-full font-medium"
//               >
//                 <Clock className="w-3.5 h-3.5 mr-1.5 text-amber-500" /> Pending
//               </Button>
//             </>
//           )}
//           <div className="h-4 w-px bg-border/60 relative z-10" />
//           <Button
//             size="sm"
//             variant="ghost"
//             onClick={() => setContextMenuFamily(null)}
//             onMouseEnter={(e) => handleDockItemHover(e, contextDockRef, contextPillRef)}
//             aria-label="Close actions"
//             className="relative z-10 h-8 w-8 p-0 flex items-center justify-center rounded-full text-muted-foreground hover:text-foreground hover:bg-transparent"
//           >
//             <X className="w-4 h-4" />
//           </Button>
//         </div>
//       )}

//       {/* ══ TOUCH LONG-PRESS ACTION SHEET — the context-menu equivalent ══ */}
//       <Sheet open={showContextSheet} onOpenChange={(open) => { if (!open) setContextMenuFamily(null); }}>
//         <SheetContent
//           side="bottom"
//           data-lenis-prevent
//           className="rounded-t-3xl border-t border-border/60 p-0 pb-[env(safe-area-inset-bottom)] max-h-[85svh] overflow-y-auto overscroll-contain [&>button]:hidden"
//         >
//           <SheetHandle onClose={() => setContextMenuFamily(null)} />
//           <SheetHeader className="px-5 pt-3 pb-3 text-left">
//             <SheetTitle className="truncate text-base font-bold tracking-tight">
//               {displayContextFamily?.familyName}
//             </SheetTitle>
//             <SheetDescription className="text-xs">
//               {displayContextFamily?.familyCode} · {displayContextFamily?.members?.length || 0} members
//             </SheetDescription>
//           </SheetHeader>

//           <div className="flex flex-col gap-1 border-t border-border/40 px-3 py-3">
//             {contextActions.map((action) => (
//               <button
//                 key={action.key}
//                 type="button"
//                 onClick={() => { action.run(); setContextMenuFamily(null); }}
//                 className={cn(
//                   "flex min-h-[52px] items-center gap-3.5 rounded-xl px-3 text-left text-sm font-medium transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
//                   "active:scale-[0.98] active:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
//                   action.tone ? TONE_TEXT[action.tone] : "text-foreground",
//                   action.tone === "destructive" && "active:bg-destructive/10"
//                 )}
//               >
//                 <span className={cn(
//                   "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border/50 bg-muted/40",
//                   action.tone && TONE_ICON[action.tone]
//                 )}>
//                   <action.icon className="h-4 w-4" />
//                 </span>
//                 {action.label}
//               </button>
//             ))}
//           </div>

//           <div className="border-t border-border/40 p-3">
//             <Button
//               variant="plain"
//               onClick={() => setContextMenuFamily(null)}
//               className="form-btn-cancel h-12 w-full rounded-xl text-sm font-semibold"
//             >
//               Cancel
//             </Button>
//           </div>
//         </SheetContent>
//       </Sheet>

//       {/* ══ MOBILE FILTER SHEET ══ */}
//       <Sheet open={showFilterSheet} onOpenChange={setShowFilterSheet}>
//         <SheetContent
//           side="bottom"
//           data-lenis-prevent
//           className="rounded-t-3xl border-t border-border/60 p-0 max-h-[88svh] flex flex-col [&>button]:hidden"
//         >
//           <SheetHandle onClose={() => setShowFilterSheet(false)} />
//           <SheetHeader className="px-5 pt-1 pb-3 text-left shrink-0">
//             <SheetTitle className="text-base font-bold tracking-tight">Filters</SheetTitle>
//             <SheetDescription className="text-xs">
//               {activeFilterCount > 0 ? `${activeFilterCount} active` : "No filters applied"}
//             </SheetDescription>
//           </SheetHeader>

//           <div
//             data-lenis-prevent
//             className="flex-1 overflow-y-auto overscroll-contain border-t border-border/40 px-5 py-4 space-y-5"
//           >
//             <div className="space-y-2">
//               <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Status</label>
//               <Select value={filters.registrationStatus || "all"} onValueChange={(val) => handleFilterChange("registrationStatus", val)}>
//                 <SelectTrigger aria-label="Filter by status" className="h-12 rounded-xl border-border bg-muted/30 px-3.5 text-sm">
//                   <div className="flex items-center gap-2.5 min-w-0">
//                     <CheckCircle2 className="h-4 w-4 shrink-0 opacity-70" />
//                     <span className="truncate">
//                       {filters.registrationStatus
//                         ? filters.registrationStatus.charAt(0).toUpperCase() + filters.registrationStatus.slice(1)
//                         : "All Statuses"}
//                     </span>
//                   </div>
//                 </SelectTrigger>
//                 <SelectContent className="rounded-xl">
//                   <SelectItem value="all" className="min-h-[44px] rounded-lg">All Statuses</SelectItem>
//                   <SelectItem value="verified" className="min-h-[44px] rounded-lg">Verified</SelectItem>
//                   <SelectItem value="pending" className="min-h-[44px] rounded-lg">Pending</SelectItem>
//                   <SelectItem value="incomplete" className="min-h-[44px] rounded-lg">Incomplete</SelectItem>
//                   <SelectItem value="rejected" className="min-h-[44px] rounded-lg">Rejected</SelectItem>
//                 </SelectContent>
//               </Select>
//             </div>

//             <div className="space-y-2">
//               <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Urgency</label>
//               <Select value={filters.urgencyLevel || "all"} onValueChange={handleUrgencyChange}>
//                 <SelectTrigger aria-label="Filter by urgency" className="h-12 rounded-xl border-border bg-muted/30 px-3.5 text-sm">
//                   <div className="flex items-center gap-2.5 min-w-0">
//                     <AlertCircle className="h-4 w-4 shrink-0 opacity-70" />
//                     <span className="truncate">
//                       {filters.urgencyLevel
//                         ? filters.urgencyLevel.charAt(0).toUpperCase() + filters.urgencyLevel.slice(1)
//                         : "All Urgencies"}
//                     </span>
//                   </div>
//                 </SelectTrigger>
//                 <SelectContent className="rounded-xl">
//                   <SelectItem value="all" className="min-h-[44px] rounded-lg">All Urgencies</SelectItem>
//                   <SelectItem value="critical" className="min-h-[44px] rounded-lg text-destructive focus:text-destructive">Critical</SelectItem>
//                   <SelectItem value="high" className="min-h-[44px] rounded-lg text-orange-600 focus:text-orange-600">High</SelectItem>
//                   <SelectItem value="medium" className="min-h-[44px] rounded-lg text-blue-600 focus:text-blue-600">Medium</SelectItem>
//                   <SelectItem value="low" className="min-h-[44px] rounded-lg">Low</SelectItem>
//                 </SelectContent>
//               </Select>
//             </div>

//             <div className="pt-2 border-t border-border/40">
//               <FamilyMoreFiltersContent
//                 filters={filters}
//                 onFilterChange={handleFilterChange}
//                 onReset={() => {
//                   setFilters((prev) => ({
//                     ...prev,
//                     classification: undefined,
//                     housingStatus: undefined,
//                     subCity: undefined,
//                     familySizeRange: undefined,
//                     region: undefined,
//                     page: 1,
//                   }));
//                 }}
//               />
//             </div>
//           </div>

//           {/* Sticky footer keeps both actions inside the thumb zone */}
//           <div className="shrink-0 flex items-center gap-2.5 border-t border-border/40 p-3.5 pb-[max(1rem,calc(env(safe-area-inset-bottom)+0.5rem))]">
//             <Button
//               variant="plain"
//               onClick={resetFilters}
//               className="form-btn-cancel h-12 flex-1 rounded-xl text-sm font-semibold"
//             >
//               <RotateCcw className="mr-1.5 h-4 w-4" /> Reset
//             </Button>
//             <Button
//               variant="plain"
//               onClick={() => setShowFilterSheet(false)}
//               className="form-btn-primary h-12 flex-[1.4] rounded-xl text-sm font-semibold"
//             >
//               Show {totalCount ? `${sortedFamilies.length} ` : ""}results
//             </Button>
//           </div>
//         </SheetContent>
//       </Sheet>

//       {/* ══ MODALS ══ */}
//       {showQuickAddModal && (
//         <QuickFamilyRegistrationModal
//           open={showQuickAddModal}
//           onClose={() => setShowQuickAddModal(false)}
//           onSuccess={(id, addMem) => {
//             setShowQuickAddModal(false);
//             queryClient.invalidateQueries({ queryKey: ["families"] });
//             if (addMem) navigate(`/dashboard/families/${id}/edit?focus=members`);
//           }}
//         />
//       )}

//       {showImportModal && (
//         <ImportFamiliesModal
//           open={showImportModal}
//           onClose={() => setShowImportModal(false)}
//           onImported={() => {
//             setShowImportModal(false);
//             queryClient.invalidateQueries({ queryKey: ["families"] });
//             queryClient.invalidateQueries({ queryKey: ["dashboard", "overview"] });
//           }}
//         />
//       )}

//       {/* ══ VERIFICATION & BATCH WIZARD MODALS ══ */}
//       <FamilyVerificationModal
//         family={verifyDialogFamily}
//         open={verifyDialogOpen}
//         onOpenChange={setVerifyDialogOpen}
//         onSuccess={clearBulkSelection}
//       />

//       <BatchVerificationWizardModal
//         families={batchWizardFamilies}
//         open={batchWizardOpen}
//         onOpenChange={setBatchWizardOpen}
//         onComplete={clearBulkSelection}
//       />

//       {/* ══ MARK AS PENDING CONFIRMATION MODAL ══ */}
//       <AlertDialog
//         open={Boolean(pendingConfirmTarget && pendingConfirmTarget.length > 0)}
//         onOpenChange={(open) => {
//           if (!open && !isRevertingPending) {
//             setPendingConfirmTarget(null);
//           }
//         }}
//       >
//         <AlertDialogContent className="w-[calc(100vw-2rem)] sm:max-w-md rounded-2xl sm:rounded-3xl border border-border/40 bg-background/95 backdrop-blur-xl p-5 sm:p-6 shadow-2xl">
//           <AlertDialogHeader className="space-y-3 text-left">
//             <div className="flex items-center gap-3">
//               <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-500/15 border border-amber-500/25 text-amber-600 dark:text-amber-400 shadow-sm">
//                 <Clock className="h-5 w-5" />
//               </div>
//               <div className="min-w-0 flex-1">
//                 <AlertDialogTitle className="text-base sm:text-lg font-bold tracking-tight text-foreground">
//                   {pendingConfirmTarget?.length === 1
//                     ? `Mark "${pendingConfirmTarget[0].familyName || "Family"}" as Pending?`
//                     : `Mark ${pendingConfirmTarget?.length || 0} Families as Pending?`}
//                 </AlertDialogTitle>
//                 <p className="text-xs text-muted-foreground/80 mt-0.5">
//                   Confirm registration status change
//                 </p>
//               </div>
//             </div>

//             <AlertDialogDescription className="text-xs sm:text-sm text-muted-foreground leading-relaxed pt-1">
//               {pendingConfirmTarget?.length === 1 ? (
//                 <>
//                   Are you sure you want to revert{" "}
//                   <strong className="text-foreground font-semibold">
//                     {pendingConfirmTarget[0].familyName}
//                   </strong>{" "}
//                   {pendingConfirmTarget[0].familyCode && (
//                     <span className="font-mono text-xs text-primary bg-primary/10 px-1.5 py-0.5 rounded-md ml-0.5">
//                       {pendingConfirmTarget[0].familyCode}
//                     </span>
//                   )}{" "}
//                   to <span className="text-amber-600 dark:text-amber-400 font-medium">Pending</span> status?
//                   All assigned classifications and member details will be preserved.
//                 </>
//               ) : (
//                 <>
//                   Are you sure you want to revert{" "}
//                   <strong className="text-foreground font-semibold">
//                     {pendingConfirmTarget?.length} selected families
//                   </strong>{" "}
//                   to <span className="text-amber-600 dark:text-amber-400 font-medium">Pending</span> status?
//                   All classifications and member information will remain preserved.
//                 </>
//               )}
//             </AlertDialogDescription>
//           </AlertDialogHeader>

//           {/* Families list preview */}
//           {pendingConfirmTarget && pendingConfirmTarget.length > 0 && (
//             <div
//               data-lenis-prevent
//               className="mt-2 p-3 rounded-xl bg-muted/40 border border-border/30 max-h-36 overflow-y-auto overscroll-contain space-y-1.5"
//             >
//               {pendingConfirmTarget.slice(0, 5).map((fam) => (
//                 <div key={fam._id} className="flex items-center justify-between text-xs">
//                   <span className="font-medium truncate max-w-[200px] text-foreground">
//                     {fam.familyName}
//                   </span>
//                   <span className="font-mono text-[11px] text-muted-foreground">
//                     {fam.familyCode || `${fam.members?.length || 0} members`}
//                   </span>
//                 </div>
//               ))}
//               {pendingConfirmTarget.length > 5 && (
//                 <p className="text-[11px] text-muted-foreground/70 italic text-center pt-1">
//                   + {pendingConfirmTarget.length - 5} more families
//                 </p>
//               )}
//             </div>
//           )}

//           <AlertDialogFooter className="mt-5 flex-row items-center justify-end gap-2.5 sm:space-x-0">
//             <AlertDialogCancel
//               disabled={isRevertingPending}
//               className="mt-0 h-10 px-4 rounded-xl text-xs sm:text-sm font-medium border-border/50 hover:bg-muted/60"
//             >
//               Cancel
//             </AlertDialogCancel>
//             <Button
//               type="button"
//               onClick={handleConfirmPending}
//               disabled={isRevertingPending}
//               className="h-10 px-4 rounded-xl text-xs sm:text-sm font-semibold bg-amber-600 hover:bg-amber-700 text-white shadow-sm"
//             >
//               {isRevertingPending ? (
//                 <>
//                   <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
//                   Updating...
//                 </>
//               ) : (
//                 <>
//                   <Clock className="w-4 h-4 mr-1.5" />
//                   Mark as Pending
//                 </>
//               )}
//             </Button>
//           </AlertDialogFooter>
//         </AlertDialogContent>
//       </AlertDialog>

//     </div>
//   );
// };

// export default Families2;




import React, { useState, useMemo, useRef, useLayoutEffect, useEffect, useCallback, useSyncExternalStore } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createPortal } from "react-dom";
import gsap from "gsap";
import {
  Search,
  Plus,
  MoreHorizontal,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  Download,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Clock,
  Trash2,
  Eye,
  UserPlus,
  Zap,
  Edit2,
  FileSpreadsheet,
  Heart,
  Users,
  X,
  Baby,
  Accessibility,
  Home,
  CheckCircle,
  SlidersHorizontal,
  RotateCcw,
  Sparkles,
  ShieldCheck,
  Layers,
  Activity,
  ListChecks,
  CalendarDays,
} from "lucide-react";

import { familyApi, dashboardApi } from "@/services/api.service";
import { Family, FamilyFilters } from "@/types/api";
import { exportFamiliesToExcel } from "@/utils/familyExport";
import { FamilyMoreFiltersContent } from "./components/FamilyMoreFiltersContent";
import { countActiveExtendedFilters } from "@/utils/familyFilters";
import { useHybridPaginationState } from "@/hooks/useHybridPagination";
import { StreamPageWaymarker } from "@/components/dashboard/pagination/StreamPageWaymarker";
import { KineticDialBead } from "@/components/dashboard/pagination/KineticDialBead";
import { StreamSentinel } from "@/components/dashboard/pagination/StreamSentinel1";
import { useStreamPagination, buildStreamList, useStableTotal } from "@/hooks/useStreamPagination";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";

import RegistrationStatusBadge from "@/components/RegistrationStatusBadge";
import FamilyVerificationModal from "./components/verification/FamilyVerificationModal";
import BatchVerificationWizardModal from "./components/verification/BatchVerificationWizardModal";
import { useFamilyStatusMutations } from "./components/verification/useFamilyStatusMutations";
import { calculateClassificationStats } from "@/utils/classificationStats";
import { isFamilyIncomplete, getEffectiveRegistrationStatus } from "@/utils/familyStatus";
import FamilyClassificationBadge from "@/components/FamilyClassificationBadge";
import QuickFamilyRegistrationModal from "./components/QuickFamilyRegistrationModal";
import ImportFamiliesModal from "./components/ImportFamiliesModal";
import { sidebarCollapsedStore } from "@/lib/sidebarStore";
import RecordSupportModal from "./components/RecordSupportModal";

/* ══════════════════════════════════════════════════════════════════════════
   Sheet Drag-Handle Component — Mobile hold & drag down interaction to close
   ══════════════════════════════════════════════════════════════════════════ */
const SheetHandle = ({ onClose }: { onClose?: () => void }) => {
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
      sheetEl = (el.closest("[role='dialog'], [class*='SheetContent']") as HTMLElement) || el.parentElement;
      if (sheetEl) sheetEl.style.transition = "none";
    };

    const handleMove = (clientY: number) => {
      if (!dragging || !sheetEl) return;
      currentY = clientY;
      const dy = Math.max(0, currentY - startY);
      sheetEl.style.transform = `translateY(${dy}px)`;
      sheetEl.style.opacity = `${Math.max(0.3, 1 - dy / 350)}`;
    };

    const handleEnd = () => {
      if (!dragging || !sheetEl) return;
      dragging = false;
      const dy = currentY - startY;
      sheetEl.style.transition = "transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.25s ease";
      if (dy > 60) {
        sheetEl.style.transform = "translateY(100%)";
        sheetEl.style.opacity = "0";
        // Do NOT clear inline styles here. Clearing them causes the sheet to snap back to the top
        // and triggers Radix's native exit animation, resulting in a "double modal" visual glitch.
        // Radix will unmount the DOM node completely when onClose completes.
        setTimeout(() => {
          onClose();
        }, 150);
      } else {
        sheetEl.style.transform = "translateY(0)";
        sheetEl.style.opacity = "1";
        setTimeout(() => {
          if (sheetEl) {
            sheetEl.style.transform = "";
            sheetEl.style.opacity = "";
            sheetEl.style.transition = "";
          }
        }, 250);
      }
    };

    const onTouchStart = (e: TouchEvent) => handleStart(e.touches[0].clientY);
    const onTouchMove = (e: TouchEvent) => { if (dragging) { handleMove(e.touches[0].clientY); e.preventDefault(); } };
    const onTouchEnd = () => handleEnd();

    const onMouseDown = (e: MouseEvent) => {
      handleStart(e.clientY);
      const onMM = (me: MouseEvent) => handleMove(me.clientY);
      const onMU = () => {
        handleEnd();
        window.removeEventListener("mousemove", onMM);
        window.removeEventListener("mouseup", onMU);
      };
      window.addEventListener("mousemove", onMM);
      window.addEventListener("mouseup", onMU);
    };

    el.addEventListener("touchstart", onTouchStart, { passive: false });
    el.addEventListener("touchmove", onTouchMove, { passive: false });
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
    <div className="w-full py-2 flex justify-center items-center cursor-grab active:cursor-grabbing touch-none select-none shrink-0" ref={handleRef}>
      <div className="h-1.5 w-12 rounded-full bg-muted-foreground/40 hover:bg-muted-foreground/60 active:bg-primary transition-colors" />
    </div>
  );
};

/* ══════════════════════════════════════════════════════════════════════════
   Business logic helper — identical contract to Families1.tsx
   ══════════════════════════════════════════════════════════════════════════ */
function getEffectiveClassification(family: Family): string[] {
  if (family.familyClassification && family.familyClassification.length > 0) {
    return family.familyClassification;
  }
  const memberClasses = new Set(
    (family.members || [])
      .map((m: any) => m.memberClassification)
      .filter(Boolean)
  );
  return memberClasses.size > 0 ? Array.from(memberClasses) : [];
}

/* ══════════════════════════════════════════════════════════════════════════
   Responsive primitives
   ══════════════════════════════════════════════════════════════════════════ */

/** Single source of truth for viewport queries — subscribes, never polls. */
function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia(query).matches : false
  );

  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = () => setMatches(mql.matches);
    onChange();
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, [query]);

  return matches;
}

/** Live reduced-motion flag (not a one-shot read) so mid-session OS changes apply. */
function usePrefersReducedMotion(): boolean {
  return useMediaQuery("(prefers-reduced-motion: reduce)");
}

/**
 * Long-press → context actions. The touch-native replacement for onContextMenu.
 * Cancels on scroll/drag so it never hijacks list scrolling.
 */
function useLongPress(
  onLongPress: () => void,
  { enabled = true, delay = 480, moveTolerance = 12 } = {}
) {
  const timerRef = useRef<number | null>(null);
  const originRef = useRef<{ x: number; y: number } | null>(null);
  const firedRef = useRef(false);

  const cancel = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    originRef.current = null;
  }, []);

  useEffect(() => cancel, [cancel]);

  const onPointerDown = useCallback(
    (e: React.PointerEvent) => {
      if (!enabled || e.pointerType === "mouse") return;
      firedRef.current = false;
      originRef.current = { x: e.clientX, y: e.clientY };
      timerRef.current = window.setTimeout(() => {
        timerRef.current = null;
        firedRef.current = true;
        const nav = navigator as Navigator & { vibrate?: (p: number) => boolean };
        if (typeof nav.vibrate === "function") nav.vibrate(12);
        onLongPress();
      }, delay);
    },
    [enabled, delay, onLongPress]
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent) => {
      const origin = originRef.current;
      if (!origin || timerRef.current === null) return;
      if (Math.hypot(e.clientX - origin.x, e.clientY - origin.y) > moveTolerance) cancel();
    },
    [cancel, moveTolerance]
  );

  return {
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: cancel,
      onPointerCancel: cancel,
      onPointerLeave: cancel,
    },
    consumeLongPress: () => {
      if (!firedRef.current) return false;
      firedRef.current = false;
      return true;
    },
  };
}

/* ══════════════════════════════════════════════════════════════════════════
   Column model — generalises the sidebarCollapsedStore column trick into a
   real viewport tier. One array feeds header + skeleton + rows, so there is
   no width at which the table can look half-migrated.
   ══════════════════════════════════════════════════════════════════════════ */

type ColumnKey =
  | "select"
  | "family"
  | "code"
  | "status"
  | "classification"
  | "urgency"
  | "registered"
  | "actions";

const COLUMN_WIDTH: Record<ColumnKey, string> = {
  select: "44px",
  family: "minmax(0, 1.6fr)",
  code: "minmax(0, 1fr)",
  status: "minmax(0, 1fr)",
  classification: "minmax(0, 1fr)",
  urgency: "minmax(0, 0.9fr)",
  registered: "minmax(0, 1fr)",
  actions: "88px",
};

/** tier 1 = lg, tier 2 = xl, tier 3 = 2xl (or xl with the sidebar collapsed). */
function columnsForTier(tier: number): ColumnKey[] {
  const cols: ColumnKey[] = ["select", "family"];
  if (tier >= 2) cols.push("code");
  cols.push("status", "classification", "urgency");
  if (tier >= 3) cols.push("registered");
  cols.push("actions");
  return cols;
}

/* ══════════════════════════════════════════════════════════════════════════
   Expandable Classification Card — GSAP FLIP.
   Desktop: centred 600px dialog. Mobile: bottom sheet, same FLIP-from-trigger
   motion, same staggered reveals, same count-up. transform/opacity + geometry
   only; no filter blur on mobile (expensive on low-end GPUs).
   ══════════════════════════════════════════════════════════════════════════ */
const ExpandableClassificationCard = ({
  classifications,
  memberClassificationStats,
  totalVerified,
  t,
  isCompact,
  reducedMotion,
}: {
  classifications: { orphan: number; disabled_disease: number; old_age: number; single_mother: number; mixed: number };
  memberClassificationStats: { orphan: number; disabled_disease: number; old_age: number; single_mother: number; mixed: number; totalMembers: number };
  totalVerified: number;
  t: (key: string) => string;
  isCompact: boolean;
  reducedMotion: boolean;
}) => {
  const [phase, setPhase] = useState<"closed" | "opening" | "open" | "closing">("closed");
  const isAnimating = useRef(false);
  const triggerRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const dialogTitleId = useRef(`expand-class-${Date.now()}`);
  const itemsRef = useRef<(HTMLDivElement | null)[]>([]);
  const barsRef = useRef<(HTMLDivElement | null)[]>([]);
  const countsFamilyRef = useRef<(HTMLSpanElement | null)[]>([]);
  const countsMemberRef = useRef<(HTMLSpanElement | null)[]>([]);
  const iconsRef = useRef<(HTMLDivElement | null)[]>([]);

  // Live refs so an in-flight timeline reads the current mode, not a stale closure.
  const compactRef = useRef(isCompact);
  compactRef.current = isCompact;
  const reducedRef = useRef(reducedMotion);
  reducedRef.current = reducedMotion;

  function open() {
    if (phase !== "closed" || isAnimating.current) return;
    isAnimating.current = true;
    setPhase("opening");
  }

  function close() {
    if (phase !== "open" || isAnimating.current) return;
    isAnimating.current = true;
    setPhase("closing");
  }

  const totalClassified =
    (classifications.orphan || 0) +
    (classifications.disabled_disease || 0) +
    (classifications.old_age || 0) +
    (classifications.single_mother || 0) +
    (classifications.mixed || 0);

  const memberTotalClassified =
    (memberClassificationStats.orphan || 0) +
    (memberClassificationStats.disabled_disease || 0) +
    (memberClassificationStats.old_age || 0) +
    (memberClassificationStats.single_mother || 0) +
    (memberClassificationStats.mixed || 0);

  const classificationItems = [
    {
      key: "orphan", label: t("dashboard.classifications.orphan") || "Orphan Family", icon: Baby,
      color: "text-blue-500 dark:text-blue-400", barGradient: "bg-gradient-to-r from-blue-600 to-cyan-400",
      bgGlow: "bg-blue-500/10 border-blue-500/20",
      count: classifications.orphan || 0, memberCount: memberClassificationStats.orphan || 0,
    },
    {
      key: "disabled_disease", label: t("dashboard.classifications.disabled_disease") || "Disabled / Chronic Illness", icon: Heart,
      color: "text-pink-500 dark:text-pink-400", barGradient: "bg-gradient-to-r from-pink-600 to-rose-400",
      bgGlow: "bg-pink-500/10 border-pink-500/20",
      count: classifications.disabled_disease || 0, memberCount: memberClassificationStats.disabled_disease || 0,
    },
    {
      key: "old_age", label: t("dashboard.classifications.old_age") || "Elderly Headed", icon: Accessibility,
      color: "text-purple-500 dark:text-purple-400", barGradient: "bg-gradient-to-r from-purple-600 to-indigo-400",
      bgGlow: "bg-purple-500/10 border-purple-500/20",
      count: classifications.old_age || 0, memberCount: memberClassificationStats.old_age || 0,
    },
    {
      key: "single_mother", label: t("dashboard.classifications.single_mother") || "Single Mother", icon: Home,
      color: "text-amber-500 dark:text-amber-400", barGradient: "bg-gradient-to-r from-amber-600 to-orange-400",
      bgGlow: "bg-amber-500/10 border-amber-500/20",
      count: classifications.single_mother || 0, memberCount: memberClassificationStats.single_mother || 0,
    },
    {
      key: "mixed", label: t("dashboard.classifications.mixed") || "Mixed Classification", icon: Layers,
      color: "text-slate-600 dark:text-slate-400", barGradient: "bg-gradient-to-r from-gray-600 to-slate-400",
      bgGlow: "bg-gray-500/10 border-gray-500/20",
      count: classifications.mixed || 0, memberCount: memberClassificationStats.mixed || 0,
    },
  ];
  const maxCount = Math.max(1, ...classificationItems.map((i) => i.count));
  const targetCounts = classificationItems.map((i) => i.count);
  const targetMemberCounts = classificationItems.map((i) => i.memberCount);

  /** The one piece of breakpoint maths the FLIP needs: where the panel lands. */
  const resolveTargetGeometry = () => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    if (compactRef.current) {
      // Bottom sheet: full-bleed minus a hairline gutter, anchored to the thumb zone.
      const gutter = 8;
      const height = Math.min(vh * 0.86, 600);
      return {
        width: vw - gutter * 2,
        left: gutter,
        top: vh - height - gutter,
        height,
        borderRadius: 28,
      };
    }

    const targetW = Math.min(600, vw * 0.92);
    const height = Math.min(585, vh * 0.88);
    return {
      width: targetW,
      left: (vw - targetW) / 2,
      top: Math.max(24, (vh - 585) / 2),
      height,
      borderRadius: 24,
    };
  };

  // ── Opening ──
  useLayoutEffect(() => {
    if (phase !== "opening") return;
    const trigger = triggerRef.current;
    const container = containerRef.current;
    const backdrop = backdropRef.current;
    const content = contentRef.current;
    if (!trigger || !container || !backdrop || !content) return;

    const compact = compactRef.current;
    const rect = trigger.getBoundingClientRect();
    const target = resolveTargetGeometry();

    const items = classificationItems.map((_, i) => itemsRef.current[i]).filter(Boolean) as HTMLDivElement[];
    const bars = classificationItems.map((_, i) => barsRef.current[i]).filter(Boolean) as HTMLDivElement[];
    const famCounts = classificationItems.map((_, i) => countsFamilyRef.current[i]).filter(Boolean) as HTMLSpanElement[];
    const memCounts = classificationItems.map((_, i) => countsMemberRef.current[i]).filter(Boolean) as HTMLSpanElement[];
    const iconEls = classificationItems.map((_, i) => iconsRef.current[i]).filter(Boolean) as HTMLDivElement[];

    gsap.set(container, { top: rect.top, left: rect.left, width: rect.width, height: rect.height, borderRadius: 16, autoAlpha: 0 });
    gsap.set(content, { autoAlpha: 0 });
    gsap.set(backdrop, { autoAlpha: 0 });
    // Mobile: no blur filter — transform/opacity only keeps this cheap on low-end GPUs.
    gsap.set(items, compact ? { autoAlpha: 0, y: 16 } : { autoAlpha: 0, y: 20, filter: "blur(6px)" });
    gsap.set(iconEls, { scale: 0.5, autoAlpha: 0 });
    gsap.set(bars, { width: "0%" });
    famCounts.forEach((el) => { el.textContent = "0"; });
    memCounts.forEach((el) => { el.textContent = "0"; });

    const finish = () => {
      isAnimating.current = false;
      setPhase("open");
      document.body.style.overflow = "hidden";
      famCounts.forEach((el, i) => { el.textContent = String(targetCounts[i]); });
      memCounts.forEach((el, i) => { el.textContent = String(targetMemberCounts[i]); });
      bars.forEach((el, i) => { el.style.width = `${(targetCounts[i] / maxCount) * 100}%`; });
      requestAnimationFrame(() => closeBtnRef.current?.focus());
    };

    if (reducedRef.current) {
      const tl = gsap.timeline({ onComplete: finish });
      tl.set(container, { autoAlpha: 1, ...target }, 0);
      tl.set(items, { autoAlpha: 1, y: 0, filter: "blur(0px)" }, 0);
      tl.set(iconEls, { scale: 1, autoAlpha: 1 }, 0);
      tl.set(content, { autoAlpha: 1 }, 0);
      tl.set(backdrop, { autoAlpha: 1 }, 0);
      bars.forEach((el, i) => { tl.set(el, { width: `${(targetCounts[i] / maxCount) * 100}%` }, 0); });
      return () => { tl.kill(); };
    }

    // Mobile trims the choreography (~0.95s vs ~1.85s) so it never feels sluggish on touch.
    const tl = gsap.timeline({ onComplete: finish });
    if (compact) {
      tl.to(trigger, { scale: 0.97, duration: 0.08, ease: "power2.in" }, 0).to(trigger, { scale: 1, duration: 0.14, ease: "power2.out" }, 0.08);
      tl.to(container, { autoAlpha: 1, duration: 0.12, ease: "power1.out" }, 0.16);
      tl.to(trigger, { autoAlpha: 0, duration: 0.12, ease: "power1.out" }, 0.16);
      tl.to(container, { ...target, duration: 0.52, ease: "expo.inOut" }, 0.18);
      tl.to(backdrop, { autoAlpha: 1, duration: 0.3, ease: "power2.out" }, 0.2);
      tl.to(content, { autoAlpha: 1, duration: 0.24, ease: "power2.out" }, 0.42);
      tl.to(items, { autoAlpha: 1, y: 0, duration: 0.36, ease: "expo.out", stagger: 0.045 }, 0.48);
      tl.to(iconEls, { scale: 1, autoAlpha: 1, duration: 0.32, ease: "back.out(1.6)", stagger: 0.045 }, 0.52);
      bars.forEach((el, i) => { tl.to(el, { width: `${(targetCounts[i] / maxCount) * 100}%`, duration: 0.46, ease: "expo.out" }, 0.66); });
      famCounts.forEach((el, i) => { const obj = { val: 0 }; tl.to(obj, { val: targetCounts[i], duration: 0.5, ease: "expo.out", onUpdate: () => { el.textContent = String(Math.round(obj.val)); } }, 0.72); });
      memCounts.forEach((el, i) => { const obj = { val: 0 }; tl.to(obj, { val: targetMemberCounts[i], duration: 0.44, ease: "expo.out", onUpdate: () => { el.textContent = String(Math.round(obj.val)); } }, 0.78); });
      return () => { tl.kill(); };
    }

    tl.to(trigger, { scale: 0.96, duration: 0.1, ease: "power2.in" }, 0).to(trigger, { scale: 1, duration: 0.18, ease: "power2.out" }, 0.1);
    tl.to(container, { autoAlpha: 1, duration: 0.18, ease: "power1.out" }, 0.28);
    tl.to(trigger, { autoAlpha: 0, duration: 0.18, ease: "power1.out" }, 0.28);
    tl.to(container, { ...target, duration: 0.7, ease: "expo.inOut" }, 0.3);
    tl.to(backdrop, { autoAlpha: 1, duration: 0.4, ease: "power2.out" }, 0.35);
    tl.to(content, { autoAlpha: 1, duration: 0.3, ease: "power2.out" }, 0.7);
    tl.to(items, { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 0.45, ease: "expo.out", stagger: 0.06 }, 0.78);
    tl.to(iconEls, { scale: 1, autoAlpha: 1, duration: 0.4, ease: "back.out(1.7)", stagger: 0.06 }, 0.82);
    bars.forEach((el, i) => { tl.to(el, { width: `${(targetCounts[i] / maxCount) * 100}%`, duration: 0.6, ease: "expo.out" }, 1.05); });
    famCounts.forEach((el, i) => { const obj = { val: 0 }; tl.to(obj, { val: targetCounts[i], duration: 0.7, ease: "expo.out", onUpdate: () => { el.textContent = String(Math.round(obj.val)); } }, 1.15); });
    memCounts.forEach((el, i) => { const obj = { val: 0 }; tl.to(obj, { val: targetMemberCounts[i], duration: 0.6, ease: "expo.out", onUpdate: () => { el.textContent = String(Math.round(obj.val)); } }, 1.25); });

    return () => { tl.kill(); };
  }, [phase]);

  // ── Closing ──
  useLayoutEffect(() => {
    if (phase !== "closing") return;
    const trigger = triggerRef.current;
    const container = containerRef.current;
    const backdrop = backdropRef.current;
    const content = contentRef.current;
    if (!trigger || !container || !backdrop || !content) return;

    const compact = compactRef.current;
    const rect = trigger.getBoundingClientRect();
    const target = { top: rect.top, left: rect.left, width: rect.width, height: rect.height };
    const items = classificationItems.map((_, i) => itemsRef.current[i]).filter(Boolean) as HTMLDivElement[];
    const bars = classificationItems.map((_, i) => barsRef.current[i]).filter(Boolean) as HTMLDivElement[];
    const famCounts = classificationItems.map((_, i) => countsFamilyRef.current[i]).filter(Boolean) as HTMLSpanElement[];
    const memCounts = classificationItems.map((_, i) => countsMemberRef.current[i]).filter(Boolean) as HTMLSpanElement[];

    const finish = () => {
      isAnimating.current = false;
      setPhase("closed");
      document.body.style.overflow = "";
      trigger.focus();
    };

    if (reducedRef.current) {
      const tl = gsap.timeline({ onComplete: finish });
      tl.set([backdrop, content, container], { autoAlpha: 0 }, 0);
      tl.set(trigger, { autoAlpha: 1 }, 0);
      return () => { tl.kill(); };
    }

    const speed = compact ? 0.78 : 1;
    const tl = gsap.timeline({ onComplete: finish });
    famCounts.forEach((el, i) => { const obj = { val: targetCounts[i] }; tl.to(obj, { val: 0, duration: 0.25 * speed, ease: "power2.in", onUpdate: () => { el.textContent = String(Math.round(obj.val)); } }, 0); });
    memCounts.forEach((el, i) => { const obj = { val: targetMemberCounts[i] }; tl.to(obj, { val: 0, duration: 0.2 * speed, ease: "power2.in", onUpdate: () => { el.textContent = String(Math.round(obj.val)); } }, 0.05); });
    tl.to(bars, { width: "0%", duration: 0.25 * speed, ease: "power2.in" }, 0);
    tl.to([...items].reverse(), compact
      ? { autoAlpha: 0, y: 8, duration: 0.18, ease: "power2.in", stagger: 0.02 }
      : { autoAlpha: 0, y: 10, filter: "blur(3px)", duration: 0.2, ease: "power2.in", stagger: 0.03 }, 0.12);
    tl.to(backdrop, { autoAlpha: 0, duration: 0.3 * speed, ease: "power2.in" }, 0.22);
    tl.to(content, { autoAlpha: 0, duration: 0.15, ease: "power1.in" }, 0.22);
    tl.to(container, { ...target, borderRadius: 16, duration: 0.5 * speed, ease: "expo.inOut" }, 0.26);
    tl.to(container, { autoAlpha: 0, duration: 0.1, ease: "power1.in" }, 0.26 + 0.36 * speed);
    tl.set(trigger, { autoAlpha: 1 }, 0.26 + 0.42 * speed);

    return () => { tl.kill(); };
  }, [phase]);

  // Escape closes — parity with the desktop dialog contract.
  useEffect(() => {
    if (phase !== "open") return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase]);

  // Release the scroll lock if this unmounts mid-animation.
  useEffect(() => () => { document.body.style.overflow = ""; }, []);

  const showPortal = phase !== "closed";

  return (
    <>
      {/* Ribbon Segment Trigger (FLIP origin) */}
      <div
        ref={triggerRef}
        onClick={open}
        className="ribbon-segment group relative flex snap-start items-center gap-2.5 px-4 py-3 sm:px-5 cursor-pointer select-none transition-colors duration-500 min-h-[60px] min-w-[190px] sm:min-w-[200px] flex-1 border-l-[3px] border-primary/50 overflow-hidden bg-transparent active:bg-primary/10"
        role="button"
        tabIndex={0}
        aria-haspopup="dialog"
        aria-expanded={phase === "open" || phase === "opening"}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-primary/15 via-primary/5 to-transparent dark:from-primary/20 dark:via-primary/10 opacity-0 group-hover:opacity-100 transition-all duration-700 ease-out -translate-x-4 group-hover:translate-x-0 pointer-events-none" />

        <span className="absolute top-2.5 right-2.5 w-1.5 h-1.5 rounded-full bg-primary motion-safe:animate-pulse z-10" />

        <div className="relative z-10 w-8 h-8 rounded-xl bg-background/50 backdrop-blur-sm border border-white/20 dark:border-white/10 flex items-center justify-center text-primary shrink-0 group-hover:scale-110 transition-transform duration-500 ease-out shadow-sm">
          <Sparkles className="w-4 h-4" />
        </div>

        <div className="relative z-10 min-w-0 flex-1">
          <div className="text-[10px] uppercase tracking-wider text-primary/70 font-semibold leading-none mb-1 flex items-center gap-1 group-hover:text-primary transition-colors duration-500">
            Classifications
            <ChevronRight className="w-3 h-3 opacity-60 lg:opacity-0 lg:group-hover:opacity-100 transition-all duration-500 ease-out lg:-translate-x-2 lg:group-hover:translate-x-0" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-lg font-extrabold tabular-nums text-foreground leading-none">{totalVerified}</span>
            <span className="text-[10px] text-muted-foreground font-medium truncate group-hover:text-foreground/70 transition-colors duration-500">
              {totalClassified} fam · {memberTotalClassified}/{memberClassificationStats.totalMembers} mem
            </span>
          </div>
        </div>
      </div>

      {/* Portal panel — centred dialog on desktop, bottom sheet on mobile */}
      {showPortal &&
        createPortal(
          <>
            <div
              ref={backdropRef}
              onClick={close}
              className="fixed inset-0 z-[998] bg-background/80 backdrop-blur-xl"
              style={{ visibility: "hidden", opacity: 0 }}
            />
            <div
              ref={containerRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={dialogTitleId.current}
              className="fixed z-[999] flex flex-col overflow-hidden rounded-3xl border border-primary/20 bg-card/95 shadow-2xl backdrop-blur-2xl"
              style={{ visibility: "hidden" }}
            >
              {/* ── PINNED HEADER (Stays fixed at top on scroll) ── */}
              <div className="px-4 sm:px-6 pt-4 pb-3 border-b border-border/40 bg-card/95 backdrop-blur-md shrink-0">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shadow-inner shrink-0">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <h3 id={dialogTitleId.current} className="text-base sm:text-lg font-bold tracking-tight text-foreground">
                        {t("dashboard.classifications.title") || "Family Classifications"}
                      </h3>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {totalClassified} classified families &middot; {memberTotalClassified} registered members
                      </p>
                    </div>
                  </div>
                  <button
                    ref={closeBtnRef}
                    type="button"
                    onClick={close}
                    aria-label="Close classifications"
                    className="flex h-11 w-11 lg:h-8 lg:w-8 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground active:bg-muted transition-colors border border-transparent hover:border-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* ── SCROLLABLE CARDS CONTAINER ── */}
              <div
                ref={contentRef}
                className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6 space-y-2.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                data-lenis-prevent
              >
                <div className="space-y-2.5">
                  {classificationItems.map((item, i) => (
                    <div
                      key={item.key}
                      ref={(el) => { itemsRef.current[i] = el; }}
                      className="group bg-muted/20 hover:bg-muted/40 border border-border/40 hover:border-border/80 transition-colors rounded-2xl p-3 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            ref={(el) => { iconsRef.current[i] = el; }}
                            className={`w-8 h-8 rounded-xl ${item.bgGlow} flex items-center justify-center border shrink-0`}
                          >
                            <item.icon className={`h-4 w-4 ${item.color}`} />
                          </div>
                          <div className="min-w-0">
                            <span className="text-sm font-semibold text-foreground block truncate">{item.label}</span>
                            <span className="text-[11px] text-muted-foreground">Classification Category</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                          <div className="bg-background/80 backdrop-blur-md px-2 sm:px-2.5 py-0.5 rounded-xl border border-border/40 text-right">
                            <span ref={(el) => { countsFamilyRef.current[i] = el; }} className="text-sm font-bold text-foreground tabular-nums">
                              {item.count}
                            </span>
                            <span className="ml-1 text-[10px] uppercase tracking-wider text-muted-foreground font-medium">fam</span>
                          </div>
                          <div className="bg-background/80 backdrop-blur-md px-2 sm:px-2.5 py-0.5 rounded-xl border border-border/40 text-right">
                            <span ref={(el) => { countsMemberRef.current[i] = el; }} className="text-sm font-bold text-foreground tabular-nums">
                              {item.memberCount}
                            </span>
                            <span className="ml-1 text-[10px] uppercase tracking-wider text-muted-foreground font-medium">mem</span>
                          </div>
                        </div>
                      </div>

                      <div className="h-1.5 rounded-full bg-muted/60 overflow-hidden relative">
                        <div
                          ref={(el) => { barsRef.current[i] = el; }}
                          className={`h-full rounded-full ${item.barGradient} shadow-sm`}
                          style={{ width: "0%" }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>,
          document.body
        )}
    </>
  );
};

/* ══════════════════════════════════════════════════════════════════════════
   Action model — one list drives the desktop dropdown, the desktop context
   dock and the mobile long-press sheet, so no surface can drift out of sync.
   ══════════════════════════════════════════════════════════════════════════ */
type FamilyAction = {
  key: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  tone?: "default" | "primary" | "success" | "destructive";
  run: () => void;
};

const TONE_TEXT: Record<NonNullable<FamilyAction["tone"]>, string> = {
  default: "text-foreground",
  primary: "text-primary",
  success: "text-success",
  destructive: "text-destructive",
};

const TONE_ICON: Record<NonNullable<FamilyAction["tone"]>, string> = {
  default: "text-muted-foreground",
  primary: "text-primary",
  success: "text-success",
  destructive: "text-destructive",
};

const getUrgencyBadge = (level: string) => {
  switch (level) {
    case "critical": return <Badge className="bg-destructive/10 text-destructive border-none shadow-none text-xs hover:bg-destructive/20 transition-colors px-2 py-0.5 rounded-sm">Critical</Badge>;
    case "high": return <Badge className="bg-orange-500/10 text-orange-600 border-none shadow-none text-xs hover:bg-orange-500/20 transition-colors px-2 py-0.5 rounded-sm">High</Badge>;
    case "medium": return <Badge className="bg-blue-500/10 text-blue-600 border-none shadow-none text-xs hover:bg-blue-500/20 transition-colors px-2 py-0.5 rounded-sm">Medium</Badge>;
    default: return <Badge className="bg-muted text-muted-foreground border-none shadow-none text-xs hover:bg-muted/80 transition-colors px-2 py-0.5 rounded-sm">Low</Badge>;
  }
};

/* ══════════════════════════════════════════════════════════════════════════
   FamilyRecord — one record, two shapes. Card below lg, grid row at lg+.
   Module scope + memo: rows must not remount when the page re-renders (e.g.
   while typing in search), which would kill the entrance tween mid-flight.
   ══════════════════════════════════════════════════════════════════════════ */
type FamilyRecordProps = {
  family: Family;
  t: (key: string) => string;
  isCardView: boolean;
  columns: ColumnKey[];
  gridTemplate: string;
  columnTier: number;
  hasHover: boolean;
  selectionMode: boolean;
  isSelected: boolean;
  isContextTarget: boolean;
  actions: FamilyAction[];
  onOpen: (family: Family) => void;
  onToggleSelect: (id: string) => void;
  onContextRequest: (family: Family) => void;
};

/** Only re-render a record when something it actually displays changed. */
function recordPropsEqual(a: FamilyRecordProps, b: FamilyRecordProps) {
  return (
    a.family === b.family &&
    a.isCardView === b.isCardView &&
    a.gridTemplate === b.gridTemplate &&
    a.columnTier === b.columnTier &&
    a.hasHover === b.hasHover &&
    a.selectionMode === b.selectionMode &&
    a.isSelected === b.isSelected &&
    a.isContextTarget === b.isContextTarget &&
    a.actions === b.actions &&
    a.columns === b.columns &&
    a.t === b.t &&
    a.onOpen === b.onOpen &&
    a.onToggleSelect === b.onToggleSelect &&
    a.onContextRequest === b.onContextRequest
  );
}

const FamilyRecord = React.memo(function FamilyRecord({
  family,
  t,
  isCardView,
  columns,
  gridTemplate,
  columnTier,
  hasHover,
  selectionMode,
  isSelected,
  isContextTarget,
  actions,
  onOpen,
  onToggleSelect,
  onContextRequest,
}: FamilyRecordProps) {
  const classification = getEffectiveClassification(family);

  const { handlers: longPressHandlers, consumeLongPress } = useLongPress(
    () => onContextRequest(family),
    { enabled: !hasHover }
  );

  const activate = () => {
    // A long-press already consumed this gesture — don't also navigate.
    if (consumeLongPress()) return;
    if (selectionMode) {
      onToggleSelect(family._id);
      return;
    }
    onOpen(family);
  };

  const rowActionMenu = (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          aria-label={`Actions for ${family.familyName}`}
          className={cn(
            "h-11 w-11 lg:h-8 lg:w-8 p-0 rounded-xl lg:rounded-md border border-transparent",
            "hover:bg-background hover:border-border active:bg-muted transition-colors shadow-sm",
            // Hover-to-reveal is pointer-only; on touch the trigger is always visible.
            hasHover && "opacity-0 group-hover:opacity-100 focus-visible:opacity-100 data-[state=open]:opacity-100"
          )}
        >
          <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56 rounded-xl shadow-xl border-border/40 p-1">
        {actions.map((action, i) => (
          <React.Fragment key={action.key}>
            {action.key === "delete" && i > 0 && <DropdownMenuSeparator className="bg-border/40 my-1" />}
            <DropdownMenuItem
              onClick={action.run}
              className={cn(
                "rounded-lg cursor-pointer py-2.5 lg:py-2 min-h-[44px] lg:min-h-0",
                action.tone && action.tone !== "default" && `${TONE_TEXT[action.tone]} font-medium`,
                action.tone === "destructive" && "focus:text-destructive focus:bg-destructive/10"
              )}
            >
              <action.icon className={cn("mr-2 h-4 w-4 opacity-70", action.tone && TONE_ICON[action.tone])} />
              {action.label}
            </DropdownMenuItem>
          </React.Fragment>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );

  const incomplete = isFamilyIncomplete(family);
  const effectiveStatus = getEffectiveRegistrationStatus(family);

  /* ── CARD SHAPE (below lg) ── */
  if (isCardView) {
    return (
      <div
        {...longPressHandlers}
        onClick={activate}
        // FIX 6: Android fires a native contextmenu during the hold; swallow it.
        onContextMenu={(e) => e.preventDefault()}
        role="button"
        tabIndex={0}
        aria-label={`${family.familyName}, ${family.familyCode}`}
        aria-pressed={selectionMode ? isSelected : undefined}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") { e.preventDefault(); activate(); }
        }}
        style={{ clipPath: "inset(0 round 1rem)" }}
        className={cn(
          "family-row group relative flex flex-col gap-3 rounded-2xl border p-3.5 text-sm z-10 [clip-path:inset(0)]",
          "bg-background/40 backdrop-blur-xl backdrop-saturate-150 border-white/10 dark:border-white/5 shadow-[0_8px_32px_0_rgba(0,0,0,0.05)] transition-[background-color,border-color,box-shadow] duration-200 ease-out",
          "active:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          // pan-y keeps the list scrollable while long-press is armed; callout off
          // stops iOS from opening its own text menu on hold.
          "[touch-action:pan-y] [-webkit-touch-callout:none] select-none",
          (isSelected || isContextTarget) && "bg-primary/10 border-primary/40 ring-1 ring-primary/20"
        )}
      >
        <div className="flex items-start gap-3">
          {selectionMode && (
            <div
              className="flex h-11 w-11 -m-1.5 shrink-0 items-center justify-center"
              onClick={(e) => { e.stopPropagation(); onToggleSelect(family._id); }}
            >
              <Checkbox
                checked={isSelected}
                aria-label={`Select ${family.familyName}`}
                onCheckedChange={() => onToggleSelect(family._id)}
                className="h-5 w-5 border-muted-foreground/40 data-[state=checked]:bg-primary data-[state=checked]:border-primary"
              />
            </div>
          )}

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-foreground truncate">{family.familyName}</span>
              <span className="shrink-0 font-mono text-[10px] text-muted-foreground bg-muted/60 px-1.5 py-0.5 rounded">
                {family.familyCode}
              </span>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
              {incomplete ? (
                <span className="inline-flex items-center gap-1 text-destructive font-semibold">
                  <AlertCircle className="w-3 h-3 shrink-0" /> No Head (Incomplete)
                </span>
              ) : (
                <span className="truncate max-w-[120px] sm:max-w-[200px]">{family.familyHead}</span>
              )}
              <span aria-hidden="true" className="shrink-0">•</span>
              <span className="shrink-0">{family?.members?.length || 0} members</span>
              <span aria-hidden="true" className="shrink-0">•</span>
              <span className="flex items-center gap-1 shrink-0 tabular-nums">
                <CalendarDays className="h-3 w-3 opacity-70" aria-hidden="true" />
                {new Date(family.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>

          <div className="shrink-0" onClick={(e) => e.stopPropagation()}>
            {rowActionMenu}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
          <RegistrationStatusBadge status={effectiveStatus} size="sm" />
          {classification.length > 0 ? (
            <FamilyClassificationBadge classification={classification} t={t} short />
          ) : (
            <span className="text-xs text-muted-foreground italic opacity-70">No classification</span>
          )}
          {getUrgencyBadge(family.urgencyLevel || "low")}
        </div>
      </div>
    );
  }

  /* ── TABLE SHAPE (lg and up) ── */
  const showCode = columns.includes("code");
  const showRegistered = columns.includes("registered");

  return (
    <div
      onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); onContextRequest(family); }}
      style={{ gridTemplateColumns: gridTemplate }}
      className={cn(
        "family-row group grid items-center gap-4 py-2.5 px-4 border-b border-border/20 relative z-0 text-sm cursor-pointer",
        "hover:bg-card hover:-translate-y-[2px] hover:shadow-[0_6px_16px_rgba(0,0,0,0.06)] hover:border-primary/20 hover:z-10 transition-all duration-300 ease-out",
        (isSelected || isContextTarget) && "bg-primary/5 hover:bg-primary/10 border-primary/30"
      )}
      onClick={activate}
    >
      <div className="flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
        <Checkbox
          checked={isSelected}
          aria-label={`Select ${family.familyName}`}
          onCheckedChange={() => onToggleSelect(family._id)}
          className={cn(
            "border-muted-foreground/30 data-[state=checked]:bg-primary data-[state=checked]:border-primary transition-opacity",
            hasHover && "opacity-0 group-hover:opacity-100 data-[state=checked]:opacity-100 focus-visible:opacity-100"
          )}
        />
      </div>

      <div className="flex flex-col min-w-0 pr-4">
        <span className="font-semibold text-foreground truncate block">{family.familyName}</span>
        <span className="text-xs text-muted-foreground mt-0.5 flex flex-wrap items-center gap-1.5">
          {incomplete ? (
            <span className="inline-flex items-center gap-1 text-destructive font-semibold">
              <AlertCircle className="w-3 h-3 shrink-0" /> No Head (Incomplete)
            </span>
          ) : (
            <span className="truncate max-w-[120px] lg:max-w-[200px]">{family.familyHead}</span>
          )}
          <span className="shrink-0">•</span>
          <span className="shrink-0">{family?.members?.length || 0} members</span>
          {/* At lg the Code column folds away — keep the value visible here. */}
          {!showCode && (
            <span className="font-mono text-[10px] bg-muted/50 px-1.5 py-0.5 rounded shrink-0">
              {family.familyCode}
            </span>
          )}
        </span>
      </div>

      {showCode && (
        <div className="font-mono text-xs text-muted-foreground bg-muted/50 px-2 py-1 rounded w-max">
          {family.familyCode}
        </div>
      )}

      <div>
        <RegistrationStatusBadge status={effectiveStatus} />
      </div>

      <div className="flex flex-wrap gap-1">
        {classification.length > 0 ? (
          <FamilyClassificationBadge classification={classification} t={t} short={columnTier === 1} />
        ) : (
          <span className="text-xs text-muted-foreground italic opacity-70">None</span>
        )}
      </div>

      <div>{getUrgencyBadge(family.urgencyLevel || "low")}</div>

      {showRegistered && (
        <div className="text-xs text-muted-foreground tabular-nums">
          {new Date(family.createdAt).toLocaleDateString()}
        </div>
      )}

      <div className="flex justify-end" onClick={(e) => e.stopPropagation()}>
        {rowActionMenu}
      </div>
    </div>
  );
}, recordPropsEqual);

/* ══════════════════════════════════════════════════════════════════════════
   Main Families2 Component — one responsive component, two interaction modes
   ══════════════════════════════════════════════════════════════════════════ */
const Families2 = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const tableBodyRef = useRef<HTMLDivElement>(null);
  const emptyStateRef = useRef<HTMLDivElement>(null);
  const ribbonRef = useRef<HTMLDivElement>(null);

  /* Horizontal wheel scrolling for the ribbon track on desktop */
  useEffect(() => {
    const el = ribbonRef.current;
    if (!el) return;
    const handleWheel = (e: WheelEvent) => {
      if (e.deltaY !== 0 && el.scrollWidth > el.clientWidth) {
        if (
          (e.deltaY > 0 && el.scrollLeft < el.scrollWidth - el.clientWidth - 1) ||
          (e.deltaY < 0 && el.scrollLeft > 1)
        ) {
          e.preventDefault();
          el.scrollLeft += e.deltaY;
        }
      }
    };
    el.addEventListener("wheel", handleWheel, { passive: false });
    return () => el.removeEventListener("wheel", handleWheel);
  }, []);

  /* ── Responsive state ─────────────────────────────────────────────────── */
  const reducedMotion = usePrefersReducedMotion();
  // Table starts at lg. Below that, the card list is the primary paradigm.
  const isTableViewport = useMediaQuery("(min-width: 1024px)");
  const isXl = useMediaQuery("(min-width: 1280px)");
  const is2xl = useMediaQuery("(min-width: 1536px)");
  // Pointer-based, not width-based: the true test for hover affordances.
  const hasHover = useMediaQuery("(hover: hover) and (pointer: fine)");

  // FIX 1: live ref so global listeners always read the current pointer mode,
  // plus a timestamp of the last long-press open for the sheet's safety net.
  const hasHoverRef = useRef(hasHover);
  hasHoverRef.current = hasHover;
  const contextOpenedAtRef = useRef(0);

  // Generalised from the original sidebar-driven column trick: available width
  // is a function of viewport tier AND sidebar state, not sidebar state alone.
  const isSidebarCollapsed = useSyncExternalStore(
    sidebarCollapsedStore.subscribe,
    sidebarCollapsedStore.getSnapshot
  );

  const columnTier = useMemo(() => {
    if (!isTableViewport) return 0;               // card list
    if (is2xl) return 3;                          // + Registered
    if (isXl) return isSidebarCollapsed ? 3 : 2;  // Registered only if sidebar gives it back
    return 1;                                     // lg: densest table
  }, [isTableViewport, isXl, is2xl, isSidebarCollapsed]);

  const columns = useMemo(() => columnsForTier(columnTier), [columnTier]);
  const gridTemplate = useMemo(
    () => columns.map((c) => COLUMN_WIDTH[c]).join(" "),
    [columns]
  );
  const isCardView = columnTier === 0;

  /* ── Modals & floating toolbar state ──────────────────────────────────── */
  const [showQuickAddModal, setShowQuickAddModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [supportFamily, setSupportFamily] = useState<Family | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [showInsights, setShowInsights] = useState(true);
  const [isAccordionOpen, setIsAccordionOpen] = useState(true);
  const [isInsightsMounted, setIsInsightsMounted] = useState(true);
  const [showFilterSheet, setShowFilterSheet] = useState(false);
  // Mobile bulk-select is an explicit mode, so a tap stays "open profile".
  const [selectionMode, setSelectionMode] = useState(false);

  const toggleInsights = () => {
    if (!showInsights) {
      setIsInsightsMounted(true);
      setIsAccordionOpen(true);
      setShowInsights(true);
    } else {
      setShowInsights(false);
    }
  };

  /* ── Filters state ────────────────────────────────────────────────────── */
  const [filters, setFilters] = useState<FamilyFilters>({
    page: 1,
    limit: 20,
    search: "",
    region: undefined,
    urgencyLevel: undefined,
    registrationStatus: undefined,
  });
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [contextMenuFamily, setContextMenuFamily] = useState<Family | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  /* URL-drivable urgency filter — /dashboard/families?urgency=critical preselects it */
  const urlUrgency = searchParams.get("urgency");
  useEffect(() => {
    if (!urlUrgency) return;
    setFilters((prev) =>
      prev.urgencyLevel === urlUrgency
        ? prev
        : { ...prev, urgencyLevel: urlUrgency, page: 1 }
    );
  }, [urlUrgency]);

  const extendedFilterCount = useMemo(() => {
    return countActiveExtendedFilters(filters);
  }, [filters]);

  const activeFilterCount = useMemo(() => {
    let n = 0;
    if (filters.registrationStatus) n++;
    if (filters.urgencyLevel) n++;
    n += extendedFilterCount;
    return n;
  }, [filters.registrationStatus, filters.urgencyLevel, extendedFilterCount]);

  const bulkDockRef = useRef<HTMLDivElement>(null);
  const bulkPillRef = useRef<HTMLDivElement>(null);
  const contextDockRef = useRef<HTMLDivElement>(null);
  const contextPillRef = useRef<HTMLDivElement>(null);

  /* ── Verification dialog & batch state ────────────────────────────────── */
  const [verifyDialogFamily, setVerifyDialogFamily] = useState<Family | null>(null);
  const [verifyDialogOpen, setVerifyDialogOpen] = useState(false);
  const [batchWizardFamilies, setBatchWizardFamilies] = useState<Family[]>([]);
  const [batchWizardOpen, setBatchWizardOpen] = useState(false);
  const { revertToPending, batchRevertToPending } = useFamilyStatusMutations();

  /* ── Mark as Pending confirmation dialog state ── */
  const [pendingConfirmTarget, setPendingConfirmTarget] = useState<Family[] | null>(null);
  const [isRevertingPending, setIsRevertingPending] = useState(false);

  const hasBlockingModalOpen =
    verifyDialogOpen ||
    batchWizardOpen ||
    Boolean(pendingConfirmTarget && pendingConfirmTarget.length > 0) ||
    showFilterSheet ||
    showQuickAddModal ||
    showImportModal;

  const showBulkDock = selectedIds.size > 0 && !contextMenuFamily && !hasBlockingModalOpen;
  // Desktop keeps the floating context pill; touch gets a sheet instead.
  const showContextDock = Boolean(contextMenuFamily) && hasHover;
  const showContextSheet = Boolean(contextMenuFamily) && !hasHover;
  const [isBulkDockMounted, setIsBulkDockMounted] = useState(false);
  const [isContextDockMounted, setIsContextDockMounted] = useState(false);
  const showBulkDockRef = useRef(showBulkDock);
  showBulkDockRef.current = showBulkDock;

  const clearBulkSelection = useCallback(() => {
    setSelectedIds(new Set());
    setSelectionMode(false);
  }, []);

  const lastContextFamilyRef = useRef<Family | null>(null);
  if (contextMenuFamily) {
    lastContextFamilyRef.current = contextMenuFamily;
  }
  const displayContextFamily = contextMenuFamily || lastContextFamilyRef.current;

  // Leaving selection mode clears the selection so the two never disagree.
  useEffect(() => {
    if (!selectionMode) return;
    if (isCardView) return;
    setSelectionMode(false);
  }, [isCardView, selectionMode]);

  // FIX 2: these global listeners are pointer-device only. On touch, browsers
  // synthesize mouse events after a tap/hold, which used to close the sheet.
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (!hasHoverRef.current) return;
      const target = e.target as HTMLElement;
      if (
        (bulkDockRef.current && bulkDockRef.current.contains(target)) ||
        (contextDockRef.current && contextDockRef.current.contains(target))
      ) {
        return;
      }
      setContextMenuFamily(null);
    };

    const handleGlobalContextMenu = (e: MouseEvent) => {
      if (!hasHoverRef.current) return;
      const target = e.target as HTMLElement;
      if (!target.closest(".family-row")) {
        setContextMenuFamily(null);
      }
    };

    window.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("contextmenu", handleGlobalContextMenu);
    return () => {
      window.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("contextmenu", handleGlobalContextMenu);
    };
  }, []);

  // Mobile bulk dock: tapping outside the dock (without scrolling or tapping a selectable card) dismisses it.
  useEffect(() => {
    if (!isCardView || !showBulkDock) return;

    let pointerDownInfo: { id: number; x: number; y: number; outside: boolean } | null = null;

    const isProtectedTarget = (target: Element | null) => {
      if (!target) return false;
      if (bulkDockRef.current?.contains(target)) return true;
      if (target.closest("[data-bulk-select-control]")) return true;
      if (selectionMode && target.closest(".family-row")) return true;
      if (
        target.closest(
          "[role='dialog'], [role='alertdialog'], [role='menu'], [data-radix-popper-content-wrapper]"
        )
      ) {
        return true;
      }
      return false;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      const target = e.target as Element | null;
      pointerDownInfo = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        outside: !isProtectedTarget(target),
      };
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!pointerDownInfo || e.pointerId !== pointerDownInfo.id) return;
      if (Math.hypot(e.clientX - pointerDownInfo.x, e.clientY - pointerDownInfo.y) >= 10) {
        pointerDownInfo = null;
      }
    };

    const onPointerCancel = (e: PointerEvent) => {
      if (pointerDownInfo && e.pointerId === pointerDownInfo.id) {
        pointerDownInfo = null;
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!pointerDownInfo || e.pointerId !== pointerDownInfo.id) return;
      const info = pointerDownInfo;
      pointerDownInfo = null;
      if (!info.outside) return;
      if (Math.hypot(e.clientX - info.x, e.clientY - info.y) >= 10) return;
      const upTarget = e.target as Element | null;
      if (isProtectedTarget(upTarget)) return;
      clearBulkSelection();
    };

    window.addEventListener("pointerdown", onPointerDown, true);
    window.addEventListener("pointermove", onPointerMove, { passive: true, capture: true });
    window.addEventListener("pointercancel", onPointerCancel, true);
    window.addEventListener("pointerup", onPointerUp, true);

    return () => {
      window.removeEventListener("pointerdown", onPointerDown, true);
      window.removeEventListener("pointermove", onPointerMove, true);
      window.removeEventListener("pointercancel", onPointerCancel, true);
      window.removeEventListener("pointerup", onPointerUp, true);
    };
  }, [isCardView, showBulkDock, selectionMode, clearBulkSelection]);

  /* Hover pill — pointer-only. On touch it is never wired up at all. */
  const handleDockItemHover = (
    e: React.MouseEvent<HTMLElement>,
    containerRef: React.RefObject<HTMLDivElement>,
    pillRef: React.RefObject<HTMLDivElement>
  ) => {
    if (!hasHover || reducedMotion) return;
    if (!containerRef.current || !pillRef.current) return;
    const targetRect = e.currentTarget.getBoundingClientRect();
    const parentRect = containerRef.current.getBoundingClientRect();
    const left = targetRect.left - parentRect.left;
    const top = targetRect.top - parentRect.top;
    const width = targetRect.width;
    const height = targetRect.height;

    gsap.to(pillRef.current, {
      left,
      top,
      width,
      height,
      opacity: 1,
      scale: 1,
      duration: 0.22,
      ease: "power2.out",
      overwrite: "auto",
    });
  };

  const handleDockMouseLeave = (pillRef: React.RefObject<HTMLDivElement>) => {
    if (!pillRef.current) return;
    gsap.to(pillRef.current, {
      opacity: 0,
      scale: 0.95,
      duration: 0.18,
      ease: "power2.out",
      overwrite: "auto",
    });
  };

  const handleConfirmPending = useCallback(async () => {
    if (!pendingConfirmTarget || pendingConfirmTarget.length === 0) return;
    setIsRevertingPending(true);
    try {
      if (pendingConfirmTarget.length === 1) {
        await revertToPending(pendingConfirmTarget[0]);
      } else {
        await batchRevertToPending(pendingConfirmTarget);
      }
      clearBulkSelection();
      setPendingConfirmTarget(null);
    } catch (err) {
      console.error("Failed to mark family as pending:", err);
    } finally {
      setIsRevertingPending(false);
    }
  }, [pendingConfirmTarget, revertToPending, batchRevertToPending, clearBulkSelection]);

  /* ── Data fetching ────────────────────────────────────────────────────── */
  const { data: familiesData, isLoading, isFetching, isPlaceholderData, isError: isPageError, refetch: refetchPage } = useQuery({
    queryKey: ["families", filters],
    queryFn: async () => {
      const response = await familyApi.getAll(filters);
      return response?.data[0];
    },
    staleTime: 5 * 60 * 1000,
  });

  const { data: overview } = useQuery({
    queryKey: ['dashboard', 'overview'],
    queryFn: async () => {
      const response = await dashboardApi.getOverview();
      return response.data;
    },
    staleTime: 5 * 60 * 1000,
  });

  // Everything except `page`: a change here means a genuinely different list
  const queryScopeKey = useMemo(() => {
    const { page: _page, ...rest } = filters;
    return JSON.stringify(rest);
  }, [filters]);

  // Keep the last known total while a page is in flight (the live value reads 0 between pages)
  const totalCount = useStableTotal(familiesData?.pagination?.total, queryScopeKey);
  const limit = filters.limit || 20;

  /* ── Hybrid Pagination Engine (Stream ⇄ Paged) ────────────────────────── */
  const {
    mode: paginationMode,
    setMode: setPaginationMode,
    activePage,
    setActivePage,
    totalPages,
    jumpToPage,
  } = useHybridPaginationState({
    totalCount,
    limit,
    syncUrl: true,
    onPageChange: (newPage) => {
      setFilters((prev) => ({ ...prev, page: newPage }));
    },
  });

  const stream = useStreamPagination<Family>({
    mode: paginationMode,
    activePage,
    setActivePage,
    totalPages,
    jumpToPage,
    fetchPage: filters.page || 1,
    pageRows: familiesData?.data,
    isFetching,
    scopeKey: queryScopeKey,
    setFetchPage: (p) => setFilters((prev) => ({ ...prev, page: p })),
    loadPage: async (p) => {
      const res = await queryClient.fetchQuery({
        queryKey: ["families", { ...filters, page: p }],
        queryFn: async () => (await familyApi.getAll({ ...filters, page: p }))?.data[0],
        staleTime: 5 * 60 * 1000,
      });
      return res?.data || [];
    },
    getScroller: () => tableBodyRef.current,
    reducedMotion,
    isError: isPageError,
    retry: () => refetchPage(),
    onLoadError: () =>
      toast({ title: "Error", description: "Could not load that page", variant: "destructive" }),
  });

  const handleTableScroll = useCallback(
    (e: React.UIEvent<HTMLDivElement>) => {
      setIsScrolled(e.currentTarget.scrollTop > 5);
      stream.trackScroll();
    },
    [stream.trackScroll]
  );

  // Raw rows (exports, selection, stats): de-duped, in load order
  const families = useMemo(() => buildStreamList(stream.batches).items, [stream.batches]);

  const isInitialLoading = (isLoading || !familiesData) && families.length === 0;

  // Sort WITHIN each page, never across pages: rows can't cross page boundaries, and
  // waymarkers land on real page starts instead of `idx % limit`.
  const { items: sortedFamilies, pageStartAt } = useMemo(() => {
    const dir = sortOrder === "desc" ? -1 : 1;
    const time = (v: any) => {
      const t = new Date(v || 0).getTime();
      return Number.isFinite(t) ? t : 0; // NaN would make the comparator inconsistent
    };
    return buildStreamList(stream.batches, (rows: Family[]) =>
      [...rows].sort(
        (a, b) =>
          (time(a.createdAt) - time(b.createdAt) ||
            (a.familyName || "").toLowerCase().localeCompare((b.familyName || "").toLowerCase()) ||
            String(a._id).localeCompare(String(b._id))) * dir
      )
    );
  }, [stream.batches, sortOrder]);

  const calculatedLocalStats = useMemo(() => calculateClassificationStats(families), [families]);

  const stats = useMemo(() => {
    const ov = overview?.families;
    const ovClasses = ov?.classifications;

    return {
      total: ov?.total ?? totalCount ?? 0,
      verified: ov?.verified ?? calculatedLocalStats.totalVerified,
      pending: ov?.pending ?? 0,
      incomplete: ov?.incomplete ?? 0,
      urgent: ov?.urgent ?? 0,
      classifications: ovClasses
        ? {
            orphan: ovClasses.orphan || 0,
            disabled_disease: ovClasses.disabled_disease || 0,
            old_age: ovClasses.old_age || 0,
            single_mother: ovClasses.single_mother || 0,
            mixed: ovClasses.mixed || 0,
          }
        : calculatedLocalStats.counts,
    };
  }, [overview, totalCount, calculatedLocalStats]);

  const memberClassificationStats = useMemo(() => {
    if (overview?.families?.memberClassifications) {
      return {
        orphan: overview.families.memberClassifications.orphan || 0,
        disabled_disease: overview.families.memberClassifications.disabled_disease || 0,
        old_age: overview.families.memberClassifications.old_age || 0,
        single_mother: overview.families.memberClassifications.single_mother || 0,
        mixed: 0,
        totalMembers: overview.families.memberClassifications.totalMembers || 0,
      };
    }
    return calculatedLocalStats.memberCounts;
  }, [overview, calculatedLocalStats]);

  /* ── Row / card entrance stagger ──────────────────────────────────────── */
  // Only rows that haven't revealed yet animate. Stream mode ignores the page, so scrolling
  // between loaded pages never replays the entrance.
  const revealScope = [
    paginationMode === "paged" ? filters.page || 1 : "stream",
    queryScopeKey,
    sortOrder,
    isCardView,
  ].join("|");

  useLayoutEffect(() => {
    if (isLoading || !tableBodyRef.current) return;

    if (sortedFamilies.length > 0) {
      if (isCardView && isPlaceholderData) return; // skip mobile card reveal on stale placeholder data
      const rows = Array.from(tableBodyRef.current.querySelectorAll<HTMLElement>(".family-row"));
      const { fresh, delay } = stream.claimFresh(rows, sortedFamilies, revealScope);
      if (fresh.length === 0) return;

      if (isCardView) {
        if (reducedMotion) {
          gsap.fromTo(
            fresh,
            { opacity: 0 },
            {
              opacity: 1,
              duration: 0.16,
              ease: "power2.out",
              delay,
              overwrite: "auto",
              clearProps: "opacity",
            }
          );
          return;
        }

        const perCardStagger = Math.min(0.035, 0.21 / Math.max(fresh.length - 1, 1));
        gsap.fromTo(
          fresh,
          { opacity: 0, y: 8, scale: 0.985 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.24,
            stagger: { each: perCardStagger, from: "start", grid: "auto" },
            ease: "power3.out",
            force3D: true,
            overwrite: "auto",
            delay,
            clearProps: "opacity,transform",
          }
        );
        return;
      }

      if (reducedMotion) return;
      gsap.fromTo(
        fresh,
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: 0.35,
          stagger: 0.04,
          ease: "power2.out",
          overwrite: "auto",
          delay,
          clearProps: "opacity,transform",
        }
      );
    } else if (!reducedMotion && emptyStateRef.current) {
      const icon = emptyStateRef.current.querySelector(".empty-icon");
      const text = emptyStateRef.current.querySelectorAll("p");
      gsap.fromTo(icon, { scale: 0.8, opacity: 0, y: 10 }, { scale: 1, opacity: 1, y: 0, duration: 0.5, ease: "back.out(1.5)", overwrite: "auto" });
      gsap.fromTo(text, { opacity: 0, y: 5 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.1, delay: 0.1, ease: "power2.out", overwrite: "auto" });
    }
  }, [sortedFamilies, isLoading, isPlaceholderData, isCardView, reducedMotion, revealScope]);

  /* ── Impact ribbon stagger entrance & reverse exit ────────────────────── */
  useLayoutEffect(() => {
    if (!ribbonRef.current) return;

    const container = ribbonRef.current;
    const segments = container.querySelectorAll(".ribbon-segment:not(.exclude-stagger)");

    if (reducedMotion) {
      if (showInsights) {
        setIsAccordionOpen(true);
        if (segments.length > 0) gsap.set(segments, { opacity: 1, y: 0, clearProps: "filter" });
      } else {
        setIsAccordionOpen(false);
        setIsInsightsMounted(false);
      }
      return;
    }

    if (showInsights) {
      if (segments.length > 0) {
        gsap.set(segments, isCardView ? { opacity: 0, y: 12 } : { opacity: 0, y: 16, filter: "blur(6px)" });
      }

      const tl = gsap.timeline({ overwrite: "auto", delay: 0.38 });
      if (segments.length > 0) {
        tl.to(
          segments,
          isCardView
            ? { opacity: 1, y: 0, duration: 0.4, stagger: 0.06, ease: "back.out(1.2)" }
            : { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.45, stagger: 0.07, ease: "back.out(1.2)" }
        );
      }

      return () => { tl.kill(); };
    }

    const reversedSegments = Array.from(segments).reverse();
    const tl = gsap.timeline({
      overwrite: "auto",
      onComplete: () => {
        setIsAccordionOpen(false);
        setTimeout(() => {
          setIsInsightsMounted(false);
        }, 500);
      },
    });

    if (reversedSegments.length > 0) {
      tl.to(
        reversedSegments,
        isCardView
          ? { opacity: 0, y: 12, duration: 0.22, stagger: 0.05, ease: "power2.in" }
          : { opacity: 0, y: 16, filter: "blur(6px)", duration: 0.22, stagger: 0.07, ease: "power2.in" }
      );
    } else {
      setIsAccordionOpen(false);
      setIsInsightsMounted(false);
    }

    return () => { tl.kill(); };
  }, [showInsights, isCardView, reducedMotion]);

  /* ── Bulk dock entrance & reverse exit ────────────────────────────────────
     Mobile is a full-width bottom bar, so it rises straight up with no
     xPercent centring; desktop keeps the centred floating pill. */
  const dockEnterFrom = useMemo(() => (isCardView
    ? { opacity: 0, y: 24, scale: 1, xPercent: 0 }
    : { opacity: 0, y: 24, scale: 0.95, xPercent: -50 }), [isCardView]);
  const dockEnterTo = useMemo(() => (isCardView
    ? { opacity: 1, y: 0, scale: 1, xPercent: 0 }
    : { opacity: 1, y: 0, scale: 1, xPercent: -50 }), [isCardView]);
  const dockExitTo = useMemo(() => (isCardView
    ? { opacity: 0, y: 20, scale: 1, xPercent: 0 }
    : { opacity: 0, y: 20, scale: 0.95, xPercent: -50 }), [isCardView]);

  useLayoutEffect(() => {
    const el = bulkDockRef.current;
    if (showBulkDock) {
      if (el) gsap.killTweensOf(el);
      setIsBulkDockMounted(true);
    } else if (el) {
      if (reducedMotion) {
        setIsBulkDockMounted(false);
        return;
      }
      gsap.killTweensOf(el);
      gsap.to(el, {
        ...dockExitTo,
        duration: 0.16,
        ease: "power3.out",
        force3D: true,
        overwrite: "auto",
        onComplete: () => {
          if (!showBulkDockRef.current) {
            setIsBulkDockMounted(false);
          }
        },
      });
    } else {
      setIsBulkDockMounted(false);
    }
  }, [showBulkDock, reducedMotion, dockExitTo]);

  useLayoutEffect(() => {
    if (isBulkDockMounted && bulkDockRef.current && showBulkDock) {
      if (reducedMotion) {
        gsap.set(bulkDockRef.current, dockEnterTo);
        return;
      }
      gsap.fromTo(
        bulkDockRef.current,
        dockEnterFrom,
        {
          ...dockEnterTo,
          duration: 0.24,
          ease: "power3.out",
          force3D: true,
          overwrite: "auto",
        }
      );
    }
  }, [isBulkDockMounted, showBulkDock, reducedMotion, dockEnterFrom, dockEnterTo]);

  /* ── Right-click context dock (pointer devices only) ──────────────────── */
  useLayoutEffect(() => {
    if (showContextDock) {
      setIsContextDockMounted(true);
    } else if (contextDockRef.current) {
      if (reducedMotion) {
        setIsContextDockMounted(false);
        return;
      }
      gsap.to(contextDockRef.current, {
        opacity: 0,
        y: 20,
        scale: 0.95,
        xPercent: -50,
        duration: 0.25,
        ease: "power2.in",
        overwrite: "auto",
        onComplete: () => setIsContextDockMounted(false),
      });
    } else {
      setIsContextDockMounted(false);
    }
  }, [showContextDock, reducedMotion]);

  useLayoutEffect(() => {
    if (isContextDockMounted && contextDockRef.current && showContextDock) {
      if (reducedMotion) {
        gsap.set(contextDockRef.current, { opacity: 1, y: 0, scale: 1, xPercent: -50 });
        return;
      }
      gsap.fromTo(
        contextDockRef.current,
        { opacity: 0, y: 24, scale: 0.95, xPercent: -50 },
        { opacity: 1, y: 0, scale: 1, xPercent: -50, duration: 0.35, ease: "back.out(1.4)", overwrite: "auto" }
      );
    }
  }, [isContextDockMounted, showContextDock, reducedMotion]);

  /* ── Handlers (business logic identical to Families1) ─────────────────── */
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilters((prev) => ({ ...prev, search: e.target.value, page: 1 }));
  };

  const handleFilterChange = (key: keyof FamilyFilters, value: any) => {
    setFilters((prev) => ({ ...prev, [key]: value === "all" ? undefined : value, page: 1 }));
  };

  /* Urgency changes also update the URL (?urgency=), keeping the deep link honest. */
  const handleUrgencyChange = (value: string) => {
    handleFilterChange("urgencyLevel", value);
    const next = new URLSearchParams(searchParams);
    if (value === "all") next.delete("urgency");
    else next.set("urgency", value);
    setSearchParams(next, { replace: true });
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === families.length && families.length > 0) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(families.map((f: Family) => f._id)));
    }
  };

  const handleDelete = useCallback(async (id: string) => {
    try {
      await familyApi.delete(id);
      toast({ title: t("common.deleted"), description: "Family removed successfully." });
      queryClient.invalidateQueries({ queryKey: ["families"] });
    } catch (error) {
      toast({ title: "Error", description: "Could not delete family", variant: "destructive" });
    }
  }, [toast, t, queryClient]);

  const handleVerify = useCallback((family: Family) => {
    if (isFamilyIncomplete(family)) {
      toast({
        title: "Family is incomplete",
        description: "Cannot verify a family without a family head. Please edit the family to add a head first.",
        variant: "destructive",
      });
    }
    setVerifyDialogFamily(family);
    setVerifyDialogOpen(true);
  }, [toast]);

  const handleDockVerify = useCallback(() => {
    if (selectedIds.size === 1) {
      const fam = families.find((f: Family) => selectedIds.has(f._id));
      if (fam) {
        clearBulkSelection();
        if (isFamilyIncomplete(fam)) {
          toast({
            title: "Cannot verify incomplete family",
            description: "This family does not have a family head. Please edit the family to assign a head first.",
            variant: "destructive",
          });
          navigate(`/dashboard/families/${fam._id}/edit`);
          return;
        }
        handleVerify(fam);
      }
    } else if (selectedIds.size >= 2) {
      const selectedFamilies = families.filter((f: Family) => selectedIds.has(f._id));
      const allIncomp = selectedFamilies.every(isFamilyIncomplete);
      if (allIncomp) {
        toast({
          title: "Cannot verify incomplete families",
          description: "None of the selected families have a family head. Please edit them to assign heads first.",
          variant: "destructive",
        });
        return;
      }
      setBatchWizardFamilies(selectedFamilies);
      setBatchWizardOpen(true);
      clearBulkSelection();
    }
  }, [selectedIds, families, toast, navigate, handleVerify, clearBulkSelection]);

  const handleBulkStatusUpdate = async (status: string) => {
    if (selectedIds.size === 0) return;
    try {
      await Promise.all(
        Array.from(selectedIds).map((id) =>
          familyApi.update(id, {
            registrationStatus: status as any,
            isVerified: status === "verified",
          })
        )
      );
      toast({ title: "Success", description: `Updated ${selectedIds.size} families.` });
      setSelectedIds(new Set());
      setSelectionMode(false);
      queryClient.invalidateQueries({ queryKey: ["families"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    } catch (error) {
      toast({ title: "Error", description: "Bulk status update failed", variant: "destructive" });
    }
  };

  const handleExportExcel = async () => {
    try {
      setIsExporting(true);
      let exportData: Family[] = [];

      if (selectedIds.size > 0) {
        exportData = families.filter((f: Family) => selectedIds.has(f._id));
        clearBulkSelection();
      } else {
        // Complete backup: fetch all matching records without pagination limit (up to 10,000)
        try {
          const response = await familyApi.getAll({ ...filters, page: 1, limit: 10000 });
          const fetched = response?.data?.[0]?.data;
          if (Array.isArray(fetched) && fetched.length > 0) {
            exportData = fetched;
          } else {
            exportData = families;
          }
        } catch (fetchErr) {
          console.warn("Failed to fetch full families list for backup, exporting current view:", fetchErr);
          exportData = families;
        }
      }

      if (!exportData || exportData.length === 0) {
        toast({
          title: "Export Notice",
          description: "No family records available to export.",
        });
        return;
      }

      const dateStr = new Date().toISOString().split("T")[0];
      const filename = `amana-families-backup-${dateStr}.xlsx`;
      exportFamiliesToExcel(exportData, filename);

      toast({
        title: "Backup Exported",
        description: `Successfully exported ${exportData.length} families in template-compatible Excel format.`,
      });
    } catch (error) {
      console.error("Export error:", error);
      toast({
        title: "Export Failed",
        description: "Failed to generate Excel backup. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsExporting(false);
    }
  };

  const resetFilters = () => {
    setFilters({
      page: 1,
      limit: 50,
      search: "",
      region: undefined,
      subCity: undefined,
      housingStatus: undefined,
      classification: undefined,
      familySizeRange: undefined,
      urgencyLevel: undefined,
      registrationStatus: undefined,
    });
    const next = new URLSearchParams(searchParams);
    next.delete("urgency");
    setSearchParams(next, { replace: true });
  };

  /* One action list, three surfaces. */
  const handleAddSupport = useCallback((family: Family) => {
    setSupportFamily(family);
    setContextMenuFamily(null);
  }, []);

  const buildActions = useCallback(
    (family: Family): FamilyAction[] => {
      const actions: FamilyAction[] = [
        { key: "view", label: "View Profile", icon: Eye, run: () => navigate(`/dashboard/families/${family._id}`) },
        { key: "edit", label: "Edit Family", icon: Edit2, run: () => navigate(`/dashboard/families/${family._id}/edit`) },
        { key: "member", label: "Add Member", icon: UserPlus, run: () => navigate(`/dashboard/families/${family._id}/edit?focus=members`) },
        { key: "support", label: "Add Support", icon: Heart, tone: "primary", run: () => handleAddSupport(family) },
      ];
      const incomplete = isFamilyIncomplete(family);
      if (family.registrationStatus !== "verified") {
        if (incomplete) {
          actions.push({
            key: "edit_head",
            label: "Edit to Add Head (Incomplete)",
            icon: AlertCircle,
            tone: "destructive",
            run: () => {
              toast({
                title: "Family is incomplete",
                description: "A family head is required before verifying. Please assign a head first.",
                variant: "destructive",
              });
              navigate(`/dashboard/families/${family._id}/edit`);
            },
          });
        } else {
          actions.push({ key: "verify", label: "Verify Family", icon: CheckCircle2, tone: "success", run: () => handleVerify(family) });
        }
      } else {
        actions.push({ key: "edit_classification", label: "Edit Classification", icon: CheckCircle2, tone: "success", run: () => handleVerify(family) });
        actions.push({ key: "mark_pending", label: "Mark as Pending", icon: Clock, tone: "default", run: () => setPendingConfirmTarget([family]) });
      }
      actions.push({ key: "delete", label: "Delete", icon: Trash2, tone: "destructive", run: () => handleDelete(family._id) });
      return actions;
    },
    [navigate, handleVerify, handleDelete, handleAddSupport]
  );

  /* Stable row callbacks so memoised records don't re-render on every keystroke. */
  const handleOpenFamily = useCallback((family: Family) => {
    setContextMenuFamily(null);
    navigate(`/dashboard/families/${family._id}`);
  }, [navigate]);

  // FIX 3: stamp the open time so the sheet can ignore the release gesture.
  const handleContextRequest = useCallback((family: Family) => {
    contextOpenedAtRef.current = Date.now();
    setSelectedIds(new Set());
    setContextMenuFamily(family);
  }, []);

  const handleToggleSelect = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const contextActions = displayContextFamily ? buildActions(displayContextFamily) : [];
  const allSelected = sortedFamilies.length > 0 && selectedIds.size === sortedFamilies.length;

  /* Per-family action lists, built once per data change. Passing a fresh array
     on every render would silently defeat FamilyRecord's memo comparison. */
  const actionsByFamily = useMemo(() => {
    const map = new Map<string, FamilyAction[]>();
    sortedFamilies.forEach((family: Family) => map.set(family._id, buildActions(family)));
    return map;
  }, [sortedFamilies, buildActions]);

  /* ══════════════════════════════════════════════════════════════════════ */
  return (
    <div
      className="flex flex-col w-full min-w-0 h-[calc(100vh-3.5rem)] sm:h-[calc(100vh-4rem)] lg:h-[calc(100vh-5rem)] max-w-[1600px] mx-auto bg-transparent selection:bg-primary/20 relative overflow-hidden"
    >
      {/* ── FIFA-style Background Luminescence ── */}
      <div className="pointer-events-none fixed top-0 left-0 w-full h-full z-0 overflow-hidden">
        <div className="absolute top-[10%] left-[-10%] w-[40%] h-[60%] bg-primary/10 blur-[100px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-500/10 blur-[120px] rounded-full" />

        {/* Luminous Lines */}
        <div className="absolute top-[20%] left-[-20%] w-[140%] h-[1px] bg-gradient-to-r from-transparent via-primary/30 to-transparent rotate-[25deg]" />
        <div className="absolute top-[60%] left-[-20%] w-[140%] h-[2px] bg-gradient-to-r from-transparent via-cyan-400/30 to-transparent -rotate-[15deg]" />
        <div className="absolute top-[40%] left-[10%] w-[80%] h-[1px] bg-gradient-to-r from-transparent via-purple-500/20 to-transparent rotate-[45deg]" />
      </div>

      {/* ── HEADER ── */}
      <div className="flex-none min-w-0 w-full px-4 sm:px-6 lg:px-8 pt-2 sm:pt-4 lg:pt-6 pb-4 space-y-4 lg:space-y-5 relative z-10">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-2xl lg:text-3xl font-bold tracking-tight text-foreground flex flex-wrap items-center gap-x-3 gap-y-1">
              Families
              <Badge variant="secondary" className="font-mono text-xs font-medium bg-muted text-muted-foreground px-2 py-0.5 rounded-md">
                {totalCount} total
              </Badge>
            </h1>
            <p className="text-muted-foreground mt-1 text-xs sm:text-sm">
              Manage registered families, verify statuses, and assign aid.
            </p>
          </div>

          {/* Primary action stays visible at every width; the rest collapse. */}
          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant="plain"
              onClick={() => navigate("/dashboard/families/new")}
              className="form-btn-primary h-11 lg:h-9 px-3.5 lg:px-4 rounded-xl lg:rounded-lg text-xs font-semibold"
            >
              <Plus className="w-4 h-4 lg:w-3.5 lg:h-3.5 lg:mr-1.5" />
              <span className="hidden sm:inline">New Family</span>
              <span className="sr-only sm:hidden">New Family</span>
            </Button>

            {/* Desktop: full button row. */}
            <div className="hidden xl:flex items-center gap-2">
              <Button
                variant="plain"
                size="sm"
                onClick={toggleInsights}
                className="form-btn-ghost h-9 px-3 rounded-lg text-xs font-medium"
              >
                <ChevronDown
                  className={cn(
                    "w-4 h-4 mr-1.5 transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]",
                    showInsights && "rotate-180"
                  )}
                />
                {showInsights ? "Hide Metrics" : "Show Metrics"}
              </Button>
              <Button
                variant="plain"
                size="sm"
                onClick={handleExportExcel}
                disabled={isExporting}
                className="form-btn-cancel h-9 px-3 rounded-lg text-xs font-medium"
              >
                {isExporting ? (
                  <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin text-current opacity-75" />
                ) : (
                  <Download className="w-3.5 h-3.5 mr-1.5 text-current opacity-75" />
                )}
                {isExporting ? "Exporting..." : "Export"}
              </Button>
              <Button
                variant="plain"
                size="sm"
                onClick={() => setShowImportModal(true)}
                className="form-btn-cancel h-9 px-3 rounded-lg text-xs font-medium"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 mr-1.5 text-current opacity-75" />
                Import
              </Button>
              <Button
                variant="plain"
                size="sm"
                onClick={() => setShowQuickAddModal(true)}
                className="form-btn-secondary h-9 px-3 rounded-lg text-xs font-medium"
              >
                <Zap className="w-3.5 h-3.5 mr-1.5" />
                Quick Add
              </Button>
            </div>

            {/* Below xl: secondary actions live in an overflow menu. */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild className="xl:hidden">
                <Button
                  variant="plain"
                  aria-label="More actions"
                  data-bulk-select-control="true"
                  className="form-btn-cancel h-11 w-11 p-0 rounded-xl"
                >
                  <MoreHorizontal className="w-4 h-4 text-current" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 rounded-xl shadow-xl border-border/40 p-1">
                <DropdownMenuLabel className="text-[11px] uppercase tracking-wider text-muted-foreground">
                  Families
                </DropdownMenuLabel>
                <DropdownMenuItem onClick={() => setShowQuickAddModal(true)} className="rounded-lg cursor-pointer min-h-[44px] text-primary font-medium">
                  <Zap className="mr-2 h-4 w-4" /> Quick Add
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setShowImportModal(true)} className="rounded-lg cursor-pointer min-h-[44px]">
                  <FileSpreadsheet className="mr-2 h-4 w-4 opacity-70" /> Import
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={handleExportExcel}
                  disabled={isExporting}
                  className="rounded-lg cursor-pointer min-h-[44px]"
                >
                  {isExporting ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin opacity-70" />
                  ) : (
                    <Download className="mr-2 h-4 w-4 opacity-70" />
                  )}
                  Export Excel (.xlsx)
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-border/40 my-1" />
                <DropdownMenuItem
                  onClick={() => { setSelectionMode((v) => !v); if (selectionMode) setSelectedIds(new Set()); }}
                  className="rounded-lg cursor-pointer min-h-[44px] lg:hidden"
                >
                  <ListChecks className="mr-2 h-4 w-4 opacity-70" />
                  {selectionMode ? "Exit selection" : "Select families"}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={toggleInsights} className="rounded-lg cursor-pointer min-h-[44px]">
                  {showInsights ? <ChevronUp className="mr-2 h-4 w-4 opacity-70" /> : <ChevronDown className="mr-2 h-4 w-4 opacity-70" />}
                  {showInsights ? "Hide metrics" : "Show metrics"}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* ── IMPACT RIBBON ── */}
        <div className={cn("grid transition-[grid-template-rows,opacity,margin] duration-500 ease-in-out", isAccordionOpen ? "grid-rows-[1fr] opacity-100 mt-0" : "grid-rows-[0fr] opacity-0 -mt-2 pointer-events-none")}>
          <div className="overflow-hidden min-h-0">
            {isInsightsMounted && (
              <div className="relative pt-1 lg:pt-2 min-w-0 w-full rounded-2xl">
                {/* Right blur indicator for scrollability hint */}
                <div className="pointer-events-none absolute right-0 top-1 lg:top-2 bottom-0 w-12 sm:w-16 bg-gradient-to-l from-background via-background/60 to-transparent z-10 rounded-r-2xl" />
                <div
                  ref={ribbonRef}
                  role="group"
                  aria-label="Family metrics"
                  className="flex overflow-x-auto items-stretch snap-x snap-mandatory scroll-px-3 overscroll-x-contain rounded-2xl border border-white/20 dark:border-white/10 bg-white/10 dark:bg-black/20 backdrop-blur-xl shadow-[0_8px_32px_0_rgba(0,0,0,0.05)] w-full [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
                >
                  <div className="ribbon-segment group/segment flex snap-start items-center gap-2.5 px-4 sm:px-5 py-3 min-h-[60px] min-w-[160px] sm:min-w-[170px] flex-1 border-l-[3px] border-foreground/20 transition-colors duration-300 hover:bg-white/10 dark:hover:bg-white/5">
                    <div className="w-8 h-8 rounded-xl bg-background/50 backdrop-blur-sm border border-white/20 dark:border-white/10 flex items-center justify-center text-foreground shrink-0 shadow-sm transition-transform group-hover/segment:scale-110">
                      <Users className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold leading-none mb-1">Total</div>
                      <div className="flex items-baseline gap-1">
                        <span className="text-lg font-extrabold tabular-nums text-foreground leading-none">{stats.total}</span>
                        <span className="text-[10px] text-muted-foreground font-medium">families</span>
                      </div>
                    </div>
                  </div>

                  <div className="w-px bg-white/10 dark:bg-white/5 my-2 shrink-0" />

                  <div className="ribbon-segment group/segment flex snap-start items-center gap-2.5 px-4 sm:px-5 py-3 min-h-[60px] min-w-[160px] sm:min-w-[170px] flex-1 border-l-[3px] border-orange-500/40 transition-colors duration-300 hover:bg-white/10 dark:hover:bg-white/5">
                    <div className="w-8 h-8 rounded-xl bg-background/50 backdrop-blur-sm border border-white/20 dark:border-white/10 flex items-center justify-center text-orange-500 shrink-0 shadow-sm transition-transform group-hover/segment:scale-110">
                      <Clock className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[10px] uppercase tracking-wider text-orange-600/70 dark:text-orange-400/70 font-semibold leading-none mb-1">Pending</div>
                      <div className="flex items-baseline gap-1">
                        <span className="text-lg font-extrabold tabular-nums text-foreground leading-none">{stats.pending}</span>
                        <span className="text-[10px] text-muted-foreground font-medium">review</span>
                      </div>
                    </div>
                  </div>

                  <div className="w-px bg-white/10 dark:bg-white/5 my-2 shrink-0" />

                  <div className="ribbon-segment group/segment flex snap-start items-center gap-2.5 px-4 sm:px-5 py-3 min-h-[60px] min-w-[160px] sm:min-w-[170px] flex-1 border-l-[3px] border-amber-500/40 transition-colors duration-300 hover:bg-white/10 dark:hover:bg-white/5">
                    <div className="w-8 h-8 rounded-xl bg-background/50 backdrop-blur-sm border border-white/20 dark:border-white/10 flex items-center justify-center text-amber-500 shrink-0 shadow-sm transition-transform group-hover/segment:scale-110">
                      <AlertCircle className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[10px] uppercase tracking-wider text-amber-600/70 dark:text-amber-400/70 font-semibold leading-none mb-1">Incomplete</div>
                      <div className="flex items-baseline gap-1">
                        <span className="text-lg font-extrabold tabular-nums text-foreground leading-none">{stats.incomplete}</span>
                        <span className="text-[10px] text-muted-foreground font-medium">profiles</span>
                      </div>
                    </div>
                  </div>

                  <div className="w-px bg-white/10 dark:bg-white/5 my-2 shrink-0" />

                  <div className="ribbon-segment group/segment flex snap-start items-center gap-2.5 px-4 sm:px-5 py-3 min-h-[60px] min-w-[160px] sm:min-w-[170px] flex-1 border-l-[3px] border-destructive/50 transition-colors duration-300 hover:bg-white/10 dark:hover:bg-white/5">
                    <div className="w-8 h-8 rounded-xl bg-background/50 backdrop-blur-sm border border-white/20 dark:border-white/10 flex items-center justify-center text-destructive shrink-0 shadow-sm transition-transform group-hover/segment:scale-110">
                      <Activity className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[10px] uppercase tracking-wider text-destructive/70 font-semibold leading-none mb-1">Urgent</div>
                      <div className="flex items-baseline gap-1">
                        <span className="text-lg font-extrabold tabular-nums text-destructive leading-none">{stats.urgent}</span>
                        <span className="text-[10px] text-muted-foreground font-medium">critical</span>
                      </div>
                    </div>
                  </div>

                  <div className="w-px bg-white/10 dark:bg-white/5 my-2 shrink-0" />

                  <ExpandableClassificationCard
                    classifications={stats.classifications}
                    memberClassificationStats={memberClassificationStats}
                    totalVerified={stats.verified}
                    t={t}
                    isCompact={!isTableViewport}
                    reducedMotion={reducedMotion}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ── TOOLBAR ── */}
        <div className="flex items-center gap-2 lg:gap-3 pt-1 pb-2 border-b border-border/40">
          <div className="relative group flex-1 min-w-0 lg:max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors duration-150 pointer-events-none" />
            <Input
              placeholder={isCardView ? "Search families..." : "Filter by name, code..."}
              value={filters.search}
              onChange={handleSearch}
              inputMode="search"
              aria-label="Filter families by name or code"
              className="pl-9 pr-3 h-11 lg:h-9 bg-muted/30 lg:bg-transparent border-transparent hover:bg-muted/40 focus:bg-background focus:border-primary/30 focus:ring-4 focus:ring-primary/10 shadow-none rounded-xl lg:rounded-lg text-sm text-ellipsis transition-[background-color,border-color,box-shadow] duration-150 ease-out"
            />
          </div>

          {/* Below lg: one Filters trigger opening a sheet. */}
          <Button
            variant="plain"
            onClick={() => setShowFilterSheet(true)}
            aria-label={activeFilterCount > 0 ? `Filters, ${activeFilterCount} active` : "Filters"}
            className={cn(
              "lg:hidden relative h-11 shrink-0 gap-2 rounded-xl px-3.5 text-xs font-medium",
              activeFilterCount > 0 ? "form-btn-secondary" : "form-btn-cancel"
            )}
          >
            <SlidersHorizontal className="w-4 h-4 text-current opacity-80" />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="ml-0.5 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-primary px-1.5 text-[10px] font-bold tabular-nums text-primary-foreground">
                {activeFilterCount}
              </span>
            )}
          </Button>

          {/* Below lg: selection-mode toggle keeps bulk-select reachable. */}
          <Button
            variant="plain"
            data-bulk-select-control="true"
            onClick={() => { setSelectionMode((v) => !v); if (selectionMode) setSelectedIds(new Set()); }}
            aria-pressed={selectionMode}
            aria-label={selectionMode ? "Exit selection mode" : "Select families"}
            className={cn(
              "lg:hidden h-11 w-11 shrink-0 p-0 rounded-xl",
              selectionMode ? "form-btn-primary" : "form-btn-cancel"
            )}
          >
            <ListChecks className="w-4 h-4" />
          </Button>

          {/* lg and up: inline filter controls, unchanged. */}
          <div className="hidden lg:flex flex-1 items-center gap-3">
            <div className="h-4 w-px bg-border mx-1" />

            <Select value={filters.registrationStatus || "all"} onValueChange={(val) => handleFilterChange("registrationStatus", val)}>
              <SelectTrigger aria-label="Filter by status" className="h-9 w-auto gap-2 border-transparent hover:bg-muted/40 bg-transparent shadow-none px-3 focus:ring-0 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 opacity-70" />
                  <span>Status</span>
                </div>
              </SelectTrigger>
              <SelectContent align="start" className="rounded-xl shadow-lg border-border/40">
                <SelectItem value="all" className="rounded-lg cursor-pointer">All Statuses</SelectItem>
                <SelectItem value="verified" className="rounded-lg cursor-pointer">Verified</SelectItem>
                <SelectItem value="pending" className="rounded-lg cursor-pointer">Pending</SelectItem>
                <SelectItem value="incomplete" className="rounded-lg cursor-pointer">Incomplete</SelectItem>
                <SelectItem value="rejected" className="rounded-lg cursor-pointer">Rejected</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filters.urgencyLevel || "all"} onValueChange={handleUrgencyChange}>
              <SelectTrigger aria-label="Filter by urgency" className="h-9 w-auto gap-2 border-transparent hover:bg-muted/40 bg-transparent shadow-none px-3 focus:ring-0 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                <div className="flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 opacity-70" />
                  <span>Urgency</span>
                </div>
              </SelectTrigger>
              <SelectContent align="start" className="rounded-xl shadow-lg border-border/40">
                <SelectItem value="all" className="rounded-lg cursor-pointer">All Urgencies</SelectItem>
                <SelectItem value="critical" className="rounded-lg cursor-pointer text-destructive focus:text-destructive">Critical</SelectItem>
                <SelectItem value="high" className="rounded-lg cursor-pointer text-orange-600 focus:text-orange-600">High</SelectItem>
                <SelectItem value="medium" className="rounded-lg cursor-pointer text-blue-600 focus:text-blue-600">Medium</SelectItem>
                <SelectItem value="low" className="rounded-lg cursor-pointer">Low</SelectItem>
              </SelectContent>
            </Select>

            <Popover>
              <PopoverTrigger asChild>
                <Button variant="ghost" size="sm" className="h-9 px-3 text-muted-foreground hover:text-foreground hover:bg-muted/40 rounded-lg ml-auto text-sm font-medium">
                  <SlidersHorizontal className="w-3.5 h-3.5 mr-2" />
                  More Filters
                  {extendedFilterCount > 0 && (
                    <span className="ml-2 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                      {extendedFilterCount}
                    </span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-88 p-4 rounded-2xl shadow-xl border-border/60 bg-popover/95 backdrop-blur-md">
                <FamilyMoreFiltersContent
                  filters={filters}
                  onFilterChange={handleFilterChange}
                  onReset={() => {
                    setFilters((prev) => ({
                      ...prev,
                      classification: undefined,
                      housingStatus: undefined,
                      subCity: undefined,
                      familySizeRange: undefined,
                      region: undefined,
                      page: 1,
                    }));
                  }}
                />
              </PopoverContent>
            </Popover>
          </div>
        </div>
      </div>

      {/* ══ RECORD LIST — card list below lg, grid table at lg+ ══ */}
      <div
        className={cn(
          "flex-1 min-h-0 flex flex-col px-4 sm:px-6 lg:px-8 pb-3",
          selectedIds.size > 0 && isCardView && "pb-[calc(6.5rem+env(safe-area-inset-bottom))]"
        )}
        // FIX 4: on touch the Sheet overlay handles dismissal. This wrapper click
        // used to fire on finger-lift after a long-press and immediately close the sheet.
        onClick={() => { if (hasHoverRef.current) setContextMenuFamily(null); }}
      >
        {/* ── MOBILE / TABLET: card list ── */}
        {isCardView ? (
          <div className="relative flex-1 min-h-0 flex flex-col">
            {/* Scrolling cards container with sticky header inside */}
            <div
              ref={tableBodyRef}
              data-lenis-prevent
              onScroll={(e) => {
                setIsScrolled(e.currentTarget.scrollTop > 10);
                stream.trackScroll();
              }}
              className="relative [overflow-anchor:none] scroll-pt-14 flex-1 min-h-0 overflow-y-auto overflow-x-hidden rounded-t-2xl flex flex-col gap-3 pb-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {/* Select-all strip — sticky header */}
              {selectionMode && (
                <div
                  data-bulk-select-control="true"
                  style={{ clipPath: "inset(0 round 1rem)" }}
                  className={cn(
                    "sticky top-0 z-30 flex items-center justify-between gap-3 transition-all duration-300 px-3.5 py-2 mb-1",
                    isScrolled
                      ? "bg-background/85 dark:bg-background/90 backdrop-blur-xl border border-white/20 dark:border-white/10 shadow-lg rounded-2xl"
                      : "bg-muted/30 border border-border/40 rounded-2xl"
                  )}
                >
                  <label className="flex min-h-[44px] flex-1 items-center gap-3 text-xs font-medium text-foreground cursor-pointer select-none">
                    <Checkbox
                      checked={allSelected}
                      onCheckedChange={toggleSelectAll}
                      aria-label="Select all families"
                      className="h-5 w-5 border-muted-foreground/40 data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                    />
                    <span>{allSelected ? "Deselect all" : "Select all"}</span>
                    <span className="text-muted-foreground tabular-nums font-semibold">({sortedFamilies.length})</span>
                  </label>
                  <Button
                    variant="plain"
                    onClick={() => setSortOrder((p) => (p === "asc" ? "desc" : "asc"))}
                    className="form-btn-ghost h-10 gap-1.5 rounded-xl px-3 text-xs font-medium"
                    aria-label={`Sort by date, currently ${sortOrder === "desc" ? "newest first" : "oldest first"}`}
                  >
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]",
                        sortOrder === "asc" && "rotate-180"
                      )}
                    />
                    <span>{sortOrder === "desc" ? "Newest" : "Oldest"}</span>
                  </Button>
                </div>
              )}

              {!selectionMode && sortedFamilies.length > 0 && (
                <div
                  style={{ clipPath: "inset(0 round 1rem)" }}
                  className={cn(
                    "sticky top-0 z-30 flex items-center justify-between gap-2 transition-[background-color,border-color,box-shadow] duration-300 ease-out mb-1",
                    isScrolled
                      ? "bg-background/85 dark:bg-background/90 backdrop-blur-xl border border-white/20 dark:border-white/10 shadow-lg py-2 px-3.5 rounded-2xl"
                      : "bg-transparent border border-transparent py-1 px-2.5 rounded-2xl"
                  )}
                >
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    {sortedFamilies.length} shown
                  </span>
                  <Button
                    variant="plain"
                    onClick={() => setSortOrder((p) => (p === "asc" ? "desc" : "asc"))}
                    className="form-btn-ghost h-10 gap-1.5 rounded-xl px-3 text-xs font-medium"
                    aria-label={`Sort by date, currently ${sortOrder === "desc" ? "newest first" : "oldest first"}`}
                  >
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]",
                        sortOrder === "asc" && "rotate-180"
                      )}
                    />
                    <span>{sortOrder === "desc" ? "Newest" : "Oldest"}</span>
                  </Button>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {isInitialLoading ? (
                  Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="rounded-2xl border border-border/40 bg-card/40 p-3.5 space-y-3">
                      <div className="flex items-start gap-3">
                        <div className="flex-1 space-y-2">
                          <Skeleton className="h-4 w-2/3" />
                          <Skeleton className="h-3 w-1/2" />
                        </div>
                        <Skeleton className="h-11 w-11 rounded-xl" />
                      </div>
                      <div className="flex gap-1.5">
                        <Skeleton className="h-6 w-20 rounded-full" />
                        <Skeleton className="h-6 w-16 rounded-full" />
                        <Skeleton className="h-6 w-14 rounded-full" />
                      </div>
                    </div>
                  ))
                ) : sortedFamilies.length === 0 ? (
                  <div className="py-16 text-center" ref={emptyStateRef}>
                    <div className="empty-icon mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-border/40 bg-muted/50 shadow-sm">
                      <Search className="h-6 w-6 text-muted-foreground/60" />
                    </div>
                    <p className="text-sm font-semibold text-foreground">No families found</p>
                    <p className="mx-auto mt-1.5 max-w-[250px] text-xs text-muted-foreground">
                      Try adjusting your filters, searching for a different term, or clearing existing filters.
                    </p>
                    {activeFilterCount > 0 && (
                      <Button variant="outline" onClick={resetFilters} className="mt-4 h-11 rounded-xl px-4 text-xs font-medium">
                        <RotateCcw className="mr-1.5 h-3.5 w-3.5" /> Clear filters
                      </Button>
                    )}
                  </div>
                ) : (
                  <>
                    {sortedFamilies.map((family: Family, idx: number) => (
                      <React.Fragment key={family._id}>
                        {paginationMode === "stream" && pageStartAt.has(idx) && (
                          <StreamPageWaymarker
                            className="col-span-full"
                            page={pageStartAt.get(idx)!}
                            limit={limit}
                            total={totalCount}
                            resourceName="Families"
                          />
                        )}
                        <FamilyRecord
                          family={family}
                          t={t}
                          isCardView
                          columns={columns}
                          gridTemplate={gridTemplate}
                          columnTier={columnTier}
                          hasHover={hasHover}
                          selectionMode={selectionMode}
                          isSelected={selectedIds.has(family._id)}
                          isContextTarget={contextMenuFamily?._id === family._id}
                          actions={actionsByFamily.get(family._id) || []}
                          onOpen={handleOpenFamily}
                          onToggleSelect={handleToggleSelect}
                          onContextRequest={handleContextRequest}
                        />
                      </React.Fragment>
                    ))}
                  </>
                )}
              </div>
              <StreamSentinel
                binding={stream.sentinel}
                mode={paginationMode}
                totalPages={totalPages}
                totalCount={totalCount}
                resourceName="families"
                scrollContainerRef={tableBodyRef}
              />
            </div>
          </div>
        ) : (
          /* ── DESKTOP: grid table. Dynamic height transition on show/hide metrics matching Donations2. ── */
          <div
            className={cn(
              "w-full flex flex-col border border-border/40 rounded-2xl bg-card/30 shadow-sm overflow-hidden relative z-0 transition-[height,min-height] duration-500 ease-in-out mb-2",
              isAccordionOpen ? "h-[calc(100vh-23.5rem)] min-h-[360px]" : "h-[calc(100vh-17.5rem)] min-h-[480px]"
            )}
          >
            <div
              style={{ gridTemplateColumns: gridTemplate, clipPath: "inset(0 round 1rem 1rem 0 0)" }}
              className={cn(
                "absolute top-0 left-0 right-0 grid items-center gap-4 py-3.5 px-4 text-[13px] font-semibold text-muted-foreground uppercase tracking-wider select-none z-20 transition-all duration-300 rounded-t-2xl",
                isScrolled
                  ? "bg-background/60 backdrop-blur-xl border-b border-border/60 shadow-sm"
                  : "bg-card/25 backdrop-blur-md border-b border-transparent shadow-none"
              )}
            >
              <div className="flex items-center justify-center">
                <Checkbox
                  checked={allSelected}
                  onCheckedChange={toggleSelectAll}
                  aria-label="Select all families"
                  className="border-muted-foreground/30 data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                />
              </div>
              <div
                onClick={() => setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"))}
                role="button"
                tabIndex={0}
                aria-label={`Sort by family, currently ${sortOrder === "desc" ? "descending" : "ascending"}`}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setSortOrder((p) => (p === "asc" ? "desc" : "asc")); } }}
                className="flex items-center gap-1.5 group cursor-pointer hover:text-foreground transition-colors select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
              >
                <span>Family</span>
                <div className="flex flex-col ml-0.5 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity">
                  <ChevronUp className={`w-3 h-3 -mb-1 transition-opacity ${sortOrder === "asc" ? "opacity-100 text-primary font-bold" : "opacity-30"}`} />
                  <ChevronDown className={`w-3 h-3 transition-opacity ${sortOrder === "desc" ? "opacity-100 text-primary font-bold" : "opacity-30"}`} />
                </div>
              </div>
              {columns.includes("code") && <div>Code</div>}
              <div>Status</div>
              <div>Classification</div>
              <div>Urgency</div>
              {columns.includes("registered") && <div>Registered</div>}
              <div className="text-right">Actions</div>
            </div>

            <div
              className="flex-1 h-full overflow-y-auto overflow-x-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden pt-[48px] relative z-0 [mask-image:linear-gradient(to_bottom,transparent_0px,transparent_6px,black_42px)]"
              data-lenis-prevent
              ref={tableBodyRef}
              onScroll={handleTableScroll}
              style={{ scrollPaddingTop: 48 }}
            >
              <div className="flex flex-col relative z-0">
                {isInitialLoading ? (
                  Array.from({ length: 10 }).map((_, i) => (
                    <div key={i} style={{ gridTemplateColumns: gridTemplate }} className="grid gap-4 py-3 px-4 border-b border-border/10">
                      <Skeleton className="w-4 h-4 rounded" />
                      <div className="space-y-2"><Skeleton className="h-4 w-3/4" /><Skeleton className="h-3 w-1/2" /></div>
                      {columns.includes("code") && <Skeleton className="h-4 w-1/2" />}
                      <Skeleton className="h-6 w-20 rounded-full" />
                      <Skeleton className="h-6 w-24 rounded-full" />
                      <Skeleton className="h-6 w-16 rounded-full" />
                      {columns.includes("registered") && <Skeleton className="h-6 w-20 rounded-full" />}
                      <Skeleton className="h-8 w-8 rounded-md justify-self-end" />
                    </div>
                  ))
                ) : sortedFamilies.length === 0 ? (
                  <div className="py-20 text-center" ref={emptyStateRef}>
                    <div className="empty-icon w-14 h-14 rounded-2xl bg-muted/50 border border-border/40 flex items-center justify-center mx-auto mb-5 shadow-sm">
                      <Search className="w-6 h-6 text-muted-foreground/60" />
                    </div>
                    <p className="text-sm font-semibold text-foreground">No families found</p>
                    <p className="text-xs text-muted-foreground mt-1.5 max-w-[250px] mx-auto">
                      Try adjusting your filters, searching for a different term, or clearing existing filters.
                    </p>
                  </div>
                ) : (
                  <>
                    {sortedFamilies.map((family: Family, idx: number) => (
                      <React.Fragment key={family._id}>
                        {paginationMode === "stream" && pageStartAt.has(idx) && (
                          <StreamPageWaymarker
                            page={pageStartAt.get(idx)!}
                            limit={limit}
                            total={totalCount}
                            resourceName="Families"
                          />
                        )}
                        <FamilyRecord
                          family={family}
                          t={t}
                          isCardView={false}
                          columns={columns}
                          gridTemplate={gridTemplate}
                          columnTier={columnTier}
                          hasHover={hasHover}
                          selectionMode={false}
                          isSelected={selectedIds.has(family._id)}
                          isContextTarget={contextMenuFamily?._id === family._id}
                          actions={actionsByFamily.get(family._id) || []}
                          onOpen={handleOpenFamily}
                          onToggleSelect={handleToggleSelect}
                          onContextRequest={handleContextRequest}
                        />
                      </React.Fragment>
                    ))}
                  </>
                )}
              </div>
              <StreamSentinel
                binding={stream.sentinel}
                mode={paginationMode}
                totalPages={totalPages}
                totalCount={totalCount}
                resourceName="families"
                scrollContainerRef={tableBodyRef}
              />
            </div>
          </div>
        )}
      </div>

      {/* ── Kinetic Dial Bead Pagination Controller ── */}
      {totalPages > 1 && (
        <KineticDialBead
          activePage={activePage}
          totalPages={totalPages}
          mode={paginationMode}
          onPageJump={stream.handleDialPageJump}
          onModeToggle={() => setPaginationMode(paginationMode === "stream" ? "paged" : "stream")}
          onScrollToTop={stream.handleScrollToTop}
          className={showBulkDock ? "mb-16" : ""}
        />
      )}

      {/* ══ BULK ACTION SURFACE ══
          Mobile: full-width bottom bar, safe-area padded, ≥44px targets.
          Desktop: the original floating pill with the GSAP hover pill. */}
      {isBulkDockMounted && (
        <div
          ref={bulkDockRef}
          onMouseLeave={hasHover ? () => handleDockMouseLeave(bulkPillRef) : undefined}
          role="toolbar"
          aria-label={`Bulk actions, ${selectedIds.size} selected`}
          className={cn(
            "fixed z-[44] bg-background/95 lg:bg-background/75 text-foreground border-border/60 backdrop-blur-xl ring-1 ring-white/10",
            "shadow-[0_-12px_36px_-12px_rgba(0,0,0,0.22)] lg:shadow-[0_20px_50px_rgba(0,0,0,0.25)]",
            isCardView
              ? "bottom-0 left-0 right-0 border-t px-3 pt-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] flex flex-col gap-2"
              : "bottom-6 left-1/2 w-max max-w-[92vw] rounded-full border px-4 py-2 flex items-center gap-2.5"
          )}
        >
          {/* GSAP sliding hover pill — pointer devices only */}
          {hasHover && !isCardView && (
            <div ref={bulkPillRef} className="absolute bg-muted/80 backdrop-blur-md rounded-full pointer-events-none opacity-0 z-0 shadow-sm border border-border/40" />
          )}

          {isCardView ? (
            <>
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full border border-primary/25 bg-primary/15 px-2.5 py-1 text-xs font-semibold text-primary tabular-nums">
                  {selectedIds.size} selected
                </span>
                <Button
                  type="button"
                  variant="plain"
                  onClick={clearBulkSelection}
                  aria-label="Clear selection"
                  className="h-11 w-11 shrink-0 rounded-xl p-0 text-muted-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:bg-muted/60 [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground active:bg-muted active:scale-[0.97] transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:active:scale-100 touch-manipulation select-none"
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>
              {/* 3 primary bulk actions, thumb-sized, ≥8px apart */}
              <div className="grid grid-cols-3 gap-2">
                <Button
                  type="button"
                  variant="plain"
                  onClick={handleDockVerify}
                  className="h-12 flex-col gap-0.5 rounded-xl bg-success/10 text-success [@media(hover:hover)_and_(pointer:fine)]:hover:bg-success/20 active:bg-success/25 active:scale-[0.97] transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:active:scale-100 text-[11px] font-semibold shadow-none border border-success/25 touch-manipulation select-none"
                >
                  <CheckCircle className="h-4 w-4" />
                  Verify
                </Button>
                <Button
                  type="button"
                  variant="plain"
                  onClick={() => {
                    const toRevert = families.filter((f: Family) => selectedIds.has(f._id));
                    if (toRevert.length > 0) {
                      setPendingConfirmTarget(toRevert);
                      clearBulkSelection();
                    }
                  }}
                  className="h-12 flex-col gap-0.5 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-amber-500/20 active:bg-amber-500/25 active:scale-[0.97] transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:active:scale-100 text-[11px] font-semibold shadow-none border border-amber-500/25 touch-manipulation select-none"
                >
                  <Clock className="h-4 w-4" />
                  Pending
                </Button>
                <Button
                  type="button"
                  variant="plain"
                  onClick={handleExportExcel}
                  disabled={isExporting}
                  className="h-12 flex-col gap-0.5 rounded-xl bg-muted/40 border border-border/60 text-[11px] font-semibold text-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:bg-muted/70 active:bg-muted active:scale-[0.97] transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:active:scale-100 touch-manipulation select-none"
                >
                  {isExporting ? (
                    <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                  ) : (
                    <Download className="h-4 w-4 text-muted-foreground" />
                  )}
                  Export
                </Button>
              </div>
            </>
          ) : (
            <>
              <span
                onMouseEnter={() => handleDockMouseLeave(bulkPillRef)}
                className="relative z-10 text-xs font-semibold px-2.5 py-1 rounded-full bg-primary/15 text-primary border border-primary/25 cursor-default select-none tabular-nums"
              >
                {selectedIds.size} selected
              </span>
              <div className="h-4 w-px bg-border/60 relative z-10" />
              <Button
                size="sm"
                variant="ghost"
                onClick={handleDockVerify}
                onMouseEnter={(e) => handleDockItemHover(e, bulkDockRef, bulkPillRef)}
                className="relative z-10 h-8 text-xs text-foreground hover:bg-transparent rounded-full font-medium"
              >
                <CheckCircle className="w-3.5 h-3.5 mr-1.5 text-success" /> Verify
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  const toRevert = families.filter((f: Family) => selectedIds.has(f._id));
                  if (toRevert.length > 0) {
                    setPendingConfirmTarget(toRevert);
                    clearBulkSelection();
                  }
                }}
                onMouseEnter={(e) => handleDockItemHover(e, bulkDockRef, bulkPillRef)}
                className="relative z-10 h-8 text-xs text-foreground hover:bg-transparent rounded-full font-medium"
              >
                <Clock className="w-3.5 h-3.5 mr-1.5 text-amber-500" /> Mark Pending
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={handleExportExcel}
                disabled={isExporting}
                onMouseEnter={(e) => handleDockItemHover(e, bulkDockRef, bulkPillRef)}
                className="relative z-10 h-8 text-xs text-foreground hover:bg-transparent rounded-full font-medium"
              >
                {isExporting ? (
                  <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin text-muted-foreground" />
                ) : (
                  <Download className="w-3.5 h-3.5 mr-1.5 text-muted-foreground" />
                )}
                Export
              </Button>
              <div className="h-4 w-px bg-border/60 relative z-10" />
              <Button
                size="sm"
                variant="ghost"
                onClick={clearBulkSelection}
                onMouseEnter={(e) => handleDockItemHover(e, bulkDockRef, bulkPillRef)}
                aria-label="Clear selection"
                className="relative z-10 h-8 w-8 p-0 flex items-center justify-center rounded-full text-muted-foreground hover:text-foreground hover:bg-transparent"
              >
                <X className="w-4 h-4" />
              </Button>
            </>
          )}
        </div>
      )}

      {/* ══ DESKTOP RIGHT-CLICK CONTEXT DOCK (pointer devices) ══ */}
      {isContextDockMounted && displayContextFamily && (
        <div
          ref={contextDockRef}
          onMouseLeave={() => handleDockMouseLeave(contextPillRef)}
          role="toolbar"
          aria-label={`Actions for ${displayContextFamily.familyName}`}
          className="fixed bottom-6 left-1/2 z-[100] bg-background/75 text-foreground px-4 py-2 rounded-full shadow-[0_20px_50px_rgba(0,0,0,0.25)] flex items-center gap-2.5 border border-border/60 backdrop-blur-xl ring-1 ring-white/10 w-max max-w-[92vw]"
        >
          <div ref={contextPillRef} className="absolute bg-muted/80 backdrop-blur-md rounded-full pointer-events-none opacity-0 z-0 shadow-sm border border-border/40" />

          <span
            onMouseEnter={() => handleDockMouseLeave(contextPillRef)}
            className="relative z-10 text-xs font-semibold px-2.5 py-1 rounded-full bg-primary/15 text-primary border border-primary/25 flex items-center max-w-[160px] truncate cursor-default select-none"
          >
            {displayContextFamily.familyName}
          </span>
          <div className="h-4 w-px bg-border/60 relative z-10" />
          <Button
            size="sm"
            variant="ghost"
            onClick={() => navigate(`/dashboard/families/${displayContextFamily._id}`)}
            onMouseEnter={(e) => handleDockItemHover(e, contextDockRef, contextPillRef)}
            className="relative z-10 h-8 text-xs text-foreground hover:bg-transparent rounded-full font-medium"
          >
            <Eye className="w-3.5 h-3.5 mr-1.5 text-blue-500" /> View
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => handleAddSupport(displayContextFamily)}
            onMouseEnter={(e) => handleDockItemHover(e, contextDockRef, contextPillRef)}
            className="relative z-10 h-8 text-xs text-foreground hover:bg-transparent rounded-full font-medium"
          >
            <Heart className="w-3.5 h-3.5 mr-1.5 text-pink-500" /> Support
          </Button>
          {isFamilyIncomplete(displayContextFamily) ? (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                navigate(`/dashboard/families/${displayContextFamily._id}/edit`);
                setContextMenuFamily(null);
              }}
              onMouseEnter={(e) => handleDockItemHover(e, contextDockRef, contextPillRef)}
              className="relative z-10 h-8 text-xs text-destructive hover:bg-transparent rounded-full font-medium"
            >
              <AlertCircle className="w-3.5 h-3.5 mr-1.5 text-destructive" /> Edit Head
            </Button>
          ) : displayContextFamily.registrationStatus !== "verified" ? (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => { handleVerify(displayContextFamily); setContextMenuFamily(null); }}
              onMouseEnter={(e) => handleDockItemHover(e, contextDockRef, contextPillRef)}
              className="relative z-10 h-8 text-xs text-foreground hover:bg-transparent rounded-full font-medium"
            >
              <CheckCircle2 className="w-3.5 h-3.5 mr-1.5 text-success" /> Verify
            </Button>
          ) : (
            <>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => { handleVerify(displayContextFamily); setContextMenuFamily(null); }}
                onMouseEnter={(e) => handleDockItemHover(e, contextDockRef, contextPillRef)}
                className="relative z-10 h-8 text-xs text-foreground hover:bg-transparent rounded-full font-medium"
              >
                <CheckCircle2 className="w-3.5 h-3.5 mr-1.5 text-success" /> Edit Class
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  if (displayContextFamily) {
                    setPendingConfirmTarget([displayContextFamily]);
                  }
                  setContextMenuFamily(null);
                }}
                onMouseEnter={(e) => handleDockItemHover(e, contextDockRef, contextPillRef)}
                className="relative z-10 h-8 text-xs text-amber-500 hover:bg-transparent rounded-full font-medium"
              >
                <Clock className="w-3.5 h-3.5 mr-1.5 text-amber-500" /> Pending
              </Button>
            </>
          )}
          <div className="h-4 w-px bg-border/60 relative z-10" />
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setContextMenuFamily(null)}
            onMouseEnter={(e) => handleDockItemHover(e, contextDockRef, contextPillRef)}
            aria-label="Close actions"
            className="relative z-10 h-8 w-8 p-0 flex items-center justify-center rounded-full text-muted-foreground hover:text-foreground hover:bg-transparent"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      )}

      {/* ══ TOUCH LONG-PRESS ACTION SHEET — the context-menu equivalent ══ */}
      {/* FIX 5: ignore dismissals caused by the same gesture that opened the sheet. */}
      <Sheet
        open={showContextSheet}
        onOpenChange={(open) => {
          if (open) return;
          if (Date.now() - contextOpenedAtRef.current < 400) return;
          setContextMenuFamily(null);
        }}
      >
        <SheetContent
          side="bottom"
          data-lenis-prevent
          className="rounded-t-3xl border-t border-border/60 p-0 pb-[env(safe-area-inset-bottom)] max-h-[85svh] overflow-y-auto overscroll-contain [&>button]:hidden"
        >
          <SheetHandle onClose={() => setContextMenuFamily(null)} />
          <SheetHeader className="px-5 pt-3 pb-3 text-left">
            <SheetTitle className="truncate text-base font-bold tracking-tight">
              {displayContextFamily?.familyName}
            </SheetTitle>
            <SheetDescription className="text-xs">
              {displayContextFamily?.familyCode} · {displayContextFamily?.members?.length || 0} members
            </SheetDescription>
          </SheetHeader>

          <div className="flex flex-col gap-1 border-t border-border/40 px-3 py-3">
            {contextActions.map((action) => (
              <button
                key={action.key}
                type="button"
                onClick={() => { action.run(); setContextMenuFamily(null); }}
                className={cn(
                  "flex min-h-[52px] items-center gap-3.5 rounded-xl px-3 text-left text-sm font-medium transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
                  "active:scale-[0.98] active:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  action.tone ? TONE_TEXT[action.tone] : "text-foreground",
                  action.tone === "destructive" && "active:bg-destructive/10"
                )}
              >
                <span className={cn(
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border/50 bg-muted/40",
                  action.tone && TONE_ICON[action.tone]
                )}>
                  <action.icon className="h-4 w-4" />
                </span>
                {action.label}
              </button>
            ))}
          </div>

          <div className="border-t border-border/40 p-3">
            <Button
              variant="plain"
              onClick={() => setContextMenuFamily(null)}
              className="form-btn-cancel h-12 w-full rounded-xl text-sm font-semibold"
            >
              Cancel
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      {/* ══ MOBILE FILTER SHEET ══ */}
      <Sheet open={showFilterSheet} onOpenChange={setShowFilterSheet}>
        <SheetContent
          side="bottom"
          data-lenis-prevent
          className="rounded-t-3xl border-t border-border/60 p-0 max-h-[88svh] flex flex-col [&>button]:hidden"
        >
          <SheetHandle onClose={() => setShowFilterSheet(false)} />
          <SheetHeader className="px-5 pt-1 pb-3 text-left shrink-0">
            <SheetTitle className="text-base font-bold tracking-tight">Filters</SheetTitle>
            <SheetDescription className="text-xs">
              {activeFilterCount > 0 ? `${activeFilterCount} active` : "No filters applied"}
            </SheetDescription>
          </SheetHeader>

          <div
            data-lenis-prevent
            className="flex-1 overflow-y-auto overscroll-contain border-t border-border/40 px-5 py-4 space-y-5"
          >
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Status</label>
              <Select value={filters.registrationStatus || "all"} onValueChange={(val) => handleFilterChange("registrationStatus", val)}>
                <SelectTrigger aria-label="Filter by status" className="h-12 rounded-xl border-border bg-muted/30 px-3.5 text-sm">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <CheckCircle2 className="h-4 w-4 shrink-0 opacity-70" />
                    <span className="truncate">
                      {filters.registrationStatus
                        ? filters.registrationStatus.charAt(0).toUpperCase() + filters.registrationStatus.slice(1)
                        : "All Statuses"}
                    </span>
                  </div>
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  <SelectItem value="all" className="min-h-[44px] rounded-lg">All Statuses</SelectItem>
                  <SelectItem value="verified" className="min-h-[44px] rounded-lg">Verified</SelectItem>
                  <SelectItem value="pending" className="min-h-[44px] rounded-lg">Pending</SelectItem>
                  <SelectItem value="incomplete" className="min-h-[44px] rounded-lg">Incomplete</SelectItem>
                  <SelectItem value="rejected" className="min-h-[44px] rounded-lg">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Urgency</label>
              <Select value={filters.urgencyLevel || "all"} onValueChange={handleUrgencyChange}>
                <SelectTrigger aria-label="Filter by urgency" className="h-12 rounded-xl border-border bg-muted/30 px-3.5 text-sm">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <AlertCircle className="h-4 w-4 shrink-0 opacity-70" />
                    <span className="truncate">
                      {filters.urgencyLevel
                        ? filters.urgencyLevel.charAt(0).toUpperCase() + filters.urgencyLevel.slice(1)
                        : "All Urgencies"}
                    </span>
                  </div>
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  <SelectItem value="all" className="min-h-[44px] rounded-lg">All Urgencies</SelectItem>
                  <SelectItem value="critical" className="min-h-[44px] rounded-lg text-destructive focus:text-destructive">Critical</SelectItem>
                  <SelectItem value="high" className="min-h-[44px] rounded-lg text-orange-600 focus:text-orange-600">High</SelectItem>
                  <SelectItem value="medium" className="min-h-[44px] rounded-lg text-blue-600 focus:text-blue-600">Medium</SelectItem>
                  <SelectItem value="low" className="min-h-[44px] rounded-lg">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="pt-2 border-t border-border/40">
              <FamilyMoreFiltersContent
                filters={filters}
                onFilterChange={handleFilterChange}
                onReset={() => {
                  setFilters((prev) => ({
                    ...prev,
                    classification: undefined,
                    housingStatus: undefined,
                    subCity: undefined,
                    familySizeRange: undefined,
                    region: undefined,
                    page: 1,
                  }));
                }}
              />
            </div>
          </div>

          {/* Sticky footer keeps both actions inside the thumb zone */}
          <div className="shrink-0 flex items-center gap-2.5 border-t border-border/40 p-3.5 pb-[max(1rem,calc(env(safe-area-inset-bottom)+0.5rem))]">
            <Button
              variant="plain"
              onClick={resetFilters}
              className="form-btn-cancel h-12 flex-1 rounded-xl text-sm font-semibold"
            >
              <RotateCcw className="mr-1.5 h-4 w-4" /> Reset
            </Button>
            <Button
              variant="plain"
              onClick={() => setShowFilterSheet(false)}
              className="form-btn-primary h-12 flex-[1.4] rounded-xl text-sm font-semibold"
            >
              Show {totalCount ? `${sortedFamilies.length} ` : ""}results
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      {/* ══ MODALS ══ */}
      {supportFamily && (
        <RecordSupportModal
          open={Boolean(supportFamily)}
          onClose={() => setSupportFamily(null)}
          targetType="family"
          targetId={supportFamily._id}
          targetName={supportFamily.familyName}
          onSuccess={() => setSupportFamily(null)}
        />
      )}

      {showQuickAddModal && (
        <QuickFamilyRegistrationModal
          open={showQuickAddModal}
          onClose={() => setShowQuickAddModal(false)}
          onSuccess={(id, addMem) => {
            setShowQuickAddModal(false);
            queryClient.invalidateQueries({ queryKey: ["families"] });
            if (addMem) navigate(`/dashboard/families/${id}/edit?focus=members`);
          }}
        />
      )}

      {showImportModal && (
        <ImportFamiliesModal
          open={showImportModal}
          onClose={() => setShowImportModal(false)}
          onImported={() => {
            setShowImportModal(false);
            queryClient.invalidateQueries({ queryKey: ["families"] });
            queryClient.invalidateQueries({ queryKey: ["dashboard", "overview"] });
          }}
        />
      )}

      {/* ══ VERIFICATION & BATCH WIZARD MODALS ══ */}
      <FamilyVerificationModal
        family={verifyDialogFamily}
        open={verifyDialogOpen}
        onOpenChange={setVerifyDialogOpen}
        onSuccess={clearBulkSelection}
      />

      <BatchVerificationWizardModal
        families={batchWizardFamilies}
        open={batchWizardOpen}
        onOpenChange={setBatchWizardOpen}
        onComplete={clearBulkSelection}
      />

      {/* ══ MARK AS PENDING CONFIRMATION MODAL ══ */}
      <AlertDialog
        open={Boolean(pendingConfirmTarget && pendingConfirmTarget.length > 0)}
        onOpenChange={(open) => {
          if (!open && !isRevertingPending) {
            setPendingConfirmTarget(null);
          }
        }}
      >
        <AlertDialogContent className="w-[calc(100vw-2rem)] sm:max-w-md rounded-2xl sm:rounded-3xl border border-border/40 bg-background/95 backdrop-blur-xl p-5 sm:p-6 shadow-2xl">
          <AlertDialogHeader className="space-y-3 text-left">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-500/15 border border-amber-500/25 text-amber-600 dark:text-amber-400 shadow-sm">
                <Clock className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <AlertDialogTitle className="text-base sm:text-lg font-bold tracking-tight text-foreground">
                  {pendingConfirmTarget?.length === 1
                    ? `Mark "${pendingConfirmTarget[0].familyName || "Family"}" as Pending?`
                    : `Mark ${pendingConfirmTarget?.length || 0} Families as Pending?`}
                </AlertDialogTitle>
                <p className="text-xs text-muted-foreground/80 mt-0.5">
                  Confirm registration status change
                </p>
              </div>
            </div>

            <AlertDialogDescription className="text-xs sm:text-sm text-muted-foreground leading-relaxed pt-1">
              {pendingConfirmTarget?.length === 1 ? (
                <>
                  Are you sure you want to revert{" "}
                  <strong className="text-foreground font-semibold">
                    {pendingConfirmTarget[0].familyName}
                  </strong>{" "}
                  {pendingConfirmTarget[0].familyCode && (
                    <span className="font-mono text-xs text-primary bg-primary/10 px-1.5 py-0.5 rounded-md ml-0.5">
                      {pendingConfirmTarget[0].familyCode}
                    </span>
                  )}{" "}
                  to <span className="text-amber-600 dark:text-amber-400 font-medium">Pending</span> status?
                  All assigned classifications and member details will be preserved.
                </>
              ) : (
                <>
                  Are you sure you want to revert{" "}
                  <strong className="text-foreground font-semibold">
                    {pendingConfirmTarget?.length} selected families
                  </strong>{" "}
                  to <span className="text-amber-600 dark:text-amber-400 font-medium">Pending</span> status?
                  All classifications and member information will remain preserved.
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>

          {/* Families list preview */}
          {pendingConfirmTarget && pendingConfirmTarget.length > 0 && (
            <div
              data-lenis-prevent
              className="mt-2 p-3 rounded-xl bg-muted/40 border border-border/30 max-h-36 overflow-y-auto overscroll-contain space-y-1.5"
            >
              {pendingConfirmTarget.slice(0, 5).map((fam) => (
                <div key={fam._id} className="flex items-center justify-between text-xs">
                  <span className="font-medium truncate max-w-[200px] text-foreground">
                    {fam.familyName}
                  </span>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {fam.familyCode || `${fam.members?.length || 0} members`}
                  </span>
                </div>
              ))}
              {pendingConfirmTarget.length > 5 && (
                <p className="text-[11px] text-muted-foreground/70 italic text-center pt-1">
                  + {pendingConfirmTarget.length - 5} more families
                </p>
              )}
            </div>
          )}

          <AlertDialogFooter className="mt-5 flex-row items-center justify-end gap-2.5 sm:space-x-0">
            <AlertDialogCancel
              disabled={isRevertingPending}
              className="mt-0 h-10 px-4 rounded-xl text-xs sm:text-sm font-medium border-border/50 hover:bg-muted/60"
            >
              Cancel
            </AlertDialogCancel>
            <Button
              type="button"
              onClick={handleConfirmPending}
              disabled={isRevertingPending}
              className="h-10 px-4 rounded-xl text-xs sm:text-sm font-semibold bg-amber-600 hover:bg-amber-700 text-white shadow-sm"
            >
              {isRevertingPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
                  Updating...
                </>
              ) : (
                <>
                  <Clock className="w-4 h-4 mr-1.5" />
                  Mark as Pending
                </>
              )}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Families2;
