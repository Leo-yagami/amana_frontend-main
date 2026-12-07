// import React, { useState, useMemo, useRef, useLayoutEffect, useEffect, useCallback, useSyncExternalStore } from "react";
// import { useNavigate } from "react-router-dom";
// import { useTranslation } from "react-i18next";
// import { useQuery, useQueryClient } from "@tanstack/react-query";
// import gsap from "gsap";
// import { Flip } from "gsap/Flip";

// gsap.registerPlugin(Flip);
// import {
//   Search, Plus, Filter, MoreHorizontal, ChevronDown, ChevronUp, ChevronLeft, ChevronRight, ArrowUpDown,
//   Download, DollarSign, User, Clock, Trash2, Eye, Edit2, Calendar, CheckCircle2,
//   AlertCircle, ShieldCheck, X, SlidersHorizontal, RotateCcw, Heart, Tag, Baby, Accessibility, Home, Layers, Globe, Activity, RotateCcw as RotateCcwIcon, Zap, CheckCircle, ListChecks, CalendarDays, Loader2
// } from "lucide-react";
// import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

// import { donationApi, dashboardApi } from "@/services/api.service";
// import { DonationFilters, Donation } from "@/types/api";
// import { formatCompactCurrency } from "@/utils/currencyFormat";
// import { useHybridPaginationState } from "@/hooks/useHybridPagination";
// import { StreamPageWaymarker } from "@/components/dashboard/pagination/StreamPageWaymarker";
// import { KineticDialBead } from "@/components/dashboard/pagination/KineticDialBead";
// import { HoldToLoadSentinel } from "@/components/dashboard/pagination/HoldToLoadSentinel";

// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Badge } from "@/components/ui/badge";
// import { Skeleton } from "@/components/ui/skeleton";
// import {
//   DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger, DropdownMenuLabel
// } from "@/components/ui/dropdown-menu";
// import {
//   Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
// } from "@/components/ui/select";
// import {
//   Popover, PopoverContent, PopoverTrigger,
// } from "@/components/ui/popover";
// import {
//   Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle,
// } from "@/components/ui/sheet";
// import { Checkbox } from "@/components/ui/checkbox";
// import { Calendar as CalendarPicker } from "@/components/ui/calendar";
// import type { DateRange } from "react-day-picker";
// import { format, isSameDay, startOfYear, subMonths } from "date-fns";
// import { exportDonationsPdf } from "@/lib/exportDonationPdf";
// import { DonationExportStudio } from "@/components/dashboard/export/DonationExportStudio";
// import type { DocumentType } from "@/types/export";
// import { useToast } from "@/hooks/use-toast";
// import FamilyClassificationBadge from "@/components/FamilyClassificationBadge";
// import { sidebarCollapsedStore } from "@/lib/sidebarStore";
// import { cn } from "@/lib/utils";
// import { DonationMoreFiltersContent } from "./components/DonationMoreFiltersContent";
// import { countActiveDonationExtendedFilters, matchDonationFilters } from "@/utils/donationFilters";
// import { hasActiveExtendedFilters, paginateFilteredRows } from "@/utils/donationPaginationFilter";

// type ChartTimeRange = '1M' | '3M' | '6M' | '1Y' | 'Total';

// const chartDataSets: Record<ChartTimeRange, { name: string; amount: number; inKind: number }[]> = {
//   '1M': [
//     { name: 'Week 1', amount: 12000, inKind: 4500 },
//     { name: 'Week 2', amount: 18000, inKind: 5200 },
//     { name: 'Week 3', amount: 15500, inKind: 3800 },
//     { name: 'Week 4', amount: 22400, inKind: 6100 },
//   ],
//   '3M': [
//     { name: 'Month 1', amount: 48000, inKind: 18000 },
//     { name: 'Month 2', amount: 62000, inKind: 21000 },
//     { name: 'Month 3', amount: 75000, inKind: 24500 },
//   ],
//   '6M': [
//     { name: 'M1', amount: 45000, inKind: 16000 },
//     { name: 'M2', amount: 48000, inKind: 18000 },
//     { name: 'M3', amount: 52000, inKind: 19500 },
//     { name: 'M4', amount: 62000, inKind: 21000 },
//     { name: 'M5', amount: 68000, inKind: 22000 },
//     { name: 'M6', amount: 75000, inKind: 24500 },
//   ],
//   '1Y': [
//     { name: 'Jan', amount: 42000, inKind: 15000 },
//     { name: 'Feb', amount: 45000, inKind: 16000 },
//     { name: 'Mar', amount: 48000, inKind: 18000 },
//     { name: 'Apr', amount: 52000, inKind: 19500 },
//     { name: 'May', amount: 58000, inKind: 20000 },
//     { name: 'Jun', amount: 62000, inKind: 21000 },
//     { name: 'Jul', amount: 68000, inKind: 22000 },
//     { name: 'Aug', amount: 75000, inKind: 24500 },
//     { name: 'Sep', amount: 82000, inKind: 26000 },
//     { name: 'Oct', amount: 88000, inKind: 28000 },
//     { name: 'Nov', amount: 95000, inKind: 31000 },
//     { name: 'Dec', amount: 105000, inKind: 35000 },
//   ],
//   'Total': [
//     { name: '2023 Q1', amount: 120000, inKind: 40000 },
//     { name: '2023 Q2', amount: 155000, inKind: 48000 },
//     { name: '2023 Q3', amount: 180000, inKind: 55000 },
//     { name: '2023 Q4', amount: 210000, inKind: 62000 },
//     { name: '2024 Q1', amount: 240000, inKind: 70000 },
//     { name: '2024 Q2', amount: 290000, inKind: 85000 },
//     { name: '2024 Q3', amount: 350000, inKind: 98000 },
//     { name: '2024 Q4', amount: 420000, inKind: 110000 },
//   ]
// };

// const periodTotal = (range: ChartTimeRange) =>
//   (chartDataSets[range] || []).reduce((sum, d) => sum + (d.amount || 0) + (d.inKind || 0), 0);

// const CustomTooltip = ({ active, payload, label }: any) => {
//   if (active && payload && payload.length) {
//     return (
//       <div className="bg-background/80 backdrop-blur-xl border border-border/60 p-4 rounded-2xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.5)]">
//         <p className="text-[11px] uppercase tracking-widest text-muted-foreground font-semibold mb-3">{label}</p>
//         <div className="space-y-2">
//           {payload.map((entry: any, index: number) => (
//             <div key={index} className="flex items-center gap-4">
//               <div className="flex items-center gap-2">
//                 <div className="w-2.5 h-2.5 rounded-full shadow-sm" style={{ backgroundColor: entry.color }} />
//                 <span className="text-sm font-medium text-foreground">{entry.name === 'amount' ? 'Monetary' : 'In-Kind'}</span>
//               </div>
//               <span className="text-sm font-bold tabular-nums text-foreground ml-auto">
//                 {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'ETB', maximumFractionDigits: 0 }).format(entry.value)}
//               </span>
//             </div>
//           ))}
//         </div>
//         <div className="h-px bg-border/40 w-full my-3" />
//         <div className="flex items-center justify-between">
//           <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-widest">Total</span>
//           <span className="text-sm font-extrabold tabular-nums text-foreground">
//             {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'ETB', maximumFractionDigits: 0 }).format(payload[0].value + (payload[1]?.value || 0))}
//           </span>
//         </div>
//       </div>
//     );
//   }
//   return null;
// };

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

// function usePrefersReducedMotion(): boolean {
//   return useMediaQuery("(prefers-reduced-motion: reduce)");
// }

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
//         document.removeEventListener("mousemove", onMM);
//         document.removeEventListener("mouseup", onMU);
//       };
//       document.addEventListener("mousemove", onMM);
//       document.addEventListener("mouseup", onMU);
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
//     <div
//       ref={handleRef}
//       className="absolute left-0 top-0 right-0 z-50 flex h-10 w-full cursor-grab items-center justify-center active:cursor-grabbing lg:hidden"
//       aria-hidden="true"
//     >
//       <div className="h-1.5 w-12 rounded-full bg-muted-foreground/20 transition-colors active:bg-muted-foreground/40" />
//     </div>
//   );
// };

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

// // Types & Column Model
// type ColumnKey =
//   | "select"
//   | "reference"
//   | "donor"
//   | "amount"
//   | "type"
//   | "date"
//   | "classification"
//   | "allocated"
//   | "actions";

// const COLUMN_WIDTH: Record<ColumnKey, string> = {
//   select: "44px",
//   reference: "minmax(0, 0.9fr)",
//   donor: "minmax(0, 1.5fr)",
//   amount: "minmax(0, 1fr)",
//   type: "minmax(0, 1.1fr)",
//   date: "minmax(0, 1fr)",
//   classification: "minmax(0, 1.1fr)",
//   allocated: "minmax(0, 1.2fr)",
//   actions: "88px",
// };

// /** tier 1 = lg, tier 2 = xl, tier 3 = 2xl */
// function columnsForTier(tier: number, isSidebarCollapsed: boolean): ColumnKey[] {
//   const cols: ColumnKey[] = ["select"];
//   if (tier >= 3 || (tier === 2 && isSidebarCollapsed)) {
//     cols.push("reference");
//   }
//   cols.push("donor", "amount", "type", "date");
//   if (tier >= 2 || isSidebarCollapsed) {
//     cols.push("classification");
//   }
//   if (tier >= 3) {
//     cols.push("allocated");
//   }
//   cols.push("actions");
//   return cols;
// }

// // Utils
// const formatCurrency = (amount: number) => {
//   return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'ETB', maximumFractionDigits: 0 }).format(amount);
// };

// const getTypeBadge = (type: string) => {
//   const types: Record<string, { label: string; color: string; bg: string }> = {
//     monetary: { label: "Monetary", color: "text-emerald-500", bg: "bg-emerald-500/10 border-emerald-500/20" },
//     in_kind: { label: "In-Kind", color: "text-purple-500", bg: "bg-purple-500/10 border-purple-500/20" },
//     service: { label: "Service", color: "text-blue-500", bg: "bg-blue-500/10 border-blue-500/20" },
//   };
//   const config = types[type] || { label: type, color: "text-slate-500", bg: "bg-slate-500/10 border-slate-500/20" };
//   return (
//     <Badge variant="outline" className={cn("text-[10px] uppercase font-mono px-1.5 py-0", config.color, config.bg)}>
//       {config.label}
//     </Badge>
//   );
// };

// const getStatusBadge = (status: string) => {
//   const statuses: Record<string, { label: string; color: string; bg: string }> = {
//     completed: { label: "Completed", color: "text-emerald-500", bg: "bg-emerald-500/10 border-emerald-500/20" },
//     pending: { label: "Pending", color: "text-amber-500", bg: "bg-amber-500/10 border-amber-500/20" },
//     failed: { label: "Failed", color: "text-destructive", bg: "bg-destructive/10 border-destructive/20" },
//   };
//   const config = statuses[status] || { label: status, color: "text-slate-500", bg: "bg-slate-500/10 border-slate-500/20" };
//   return (
//     <Badge variant="outline" className={cn("text-[10px] uppercase font-mono px-1.5 py-0", config.color, config.bg)}>
//       {config.label}
//     </Badge>
//   );
// };

// const getReferenceLabel = (donation: any) => {
//   if (!donation) return "N/A";
//   if (donation.reference) return donation.reference.substring(0, 8).toUpperCase();
//   return donation._id?.substring(0, 8).toUpperCase() || "N/A";
// };

// type DonationAction = {
//   key: string;
//   label: string;
//   icon: React.ComponentType<{ className?: string }>;
//   tone?: "default" | "primary" | "success" | "destructive";
//   run: () => void;
// };

// const TONE_TEXT: Record<string, string> = {
//   default: "text-foreground",
//   primary: "text-primary",
//   success: "text-emerald-500",
//   destructive: "text-destructive",
// };

// const TONE_ICON: Record<string, string> = {
//   default: "text-muted-foreground",
//   primary: "text-primary",
//   success: "text-emerald-500",
//   destructive: "text-destructive",
// };

// // ─── DONATION RECORD COMPONENT ───
// type DonationRecordProps = {
//   donation: any;
//   t: (key: string) => string;
//   isCardView: boolean;
//   columns: ColumnKey[];
//   gridTemplate: string;
//   columnTier: number;
//   hasHover: boolean;
//   selectionMode: boolean;
//   isSelected: boolean;
//   isContextTarget: boolean;
//   actions: DonationAction[];
//   onOpen: (d: any) => void;
//   onToggleSelect: (id: string) => void;
//   onContextRequest: (d: any) => void;
// };

// const DonationRecord = React.memo(function DonationRecord({
//   donation,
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
// }: DonationRecordProps) {
//   const { handlers: longPressHandlers, consumeLongPress } = useLongPress(
//     () => onContextRequest(donation),
//     { enabled: !hasHover }
//   );

//   const activate = () => {
//     if (consumeLongPress()) return;
//     if (selectionMode) {
//       onToggleSelect(donation._id);
//       return;
//     }
//     onOpen(donation);
//   };

//   const rowActionMenu = (
//     <DropdownMenu>
//       <DropdownMenuTrigger asChild>
//         <Button
//           variant="ghost"
//           aria-label={`Actions for donation ${getReferenceLabel(donation)}`}
//           className={cn(
//             "h-11 w-11 lg:h-8 lg:w-8 p-0 rounded-xl lg:rounded-md border border-transparent",
//             "hover:bg-background hover:border-border active:bg-muted transition-colors shadow-sm",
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

//   if (isCardView) {
//     return (
//       <div
//         {...longPressHandlers}
//         onClick={activate}
//         role="button"
//         tabIndex={0}
//         aria-label={`Donation ${getReferenceLabel(donation)} by ${donation.donorName || "Anonymous"}`}
//         aria-pressed={selectionMode ? isSelected : undefined}
//         onKeyDown={(e) => {
//           if (e.key === "Enter" || e.key === " ") { e.preventDefault(); activate(); }
//         }}
//         className={cn(
//           "donation-row group relative isolate [transform:translateZ(0)] flex flex-col gap-3.5 rounded-2xl border p-4 sm:p-5 text-sm z-10 overflow-hidden w-full min-w-0",
//           "bg-background/40 backdrop-blur-xl backdrop-saturate-150 border-white/10 dark:border-white/5 shadow-[0_8px_32px_0_rgba(0,0,0,0.05)] transition-all duration-300",
//           "hover:border-primary/30 hover:shadow-[0_12px_36px_rgba(0,0,0,0.08)]",
//           "active:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
//           "[touch-action:pan-y] [-webkit-touch-callout:none] select-none",
//           (isSelected || isContextTarget) && "bg-primary/10 border-primary/40 ring-1 ring-primary/20",
//           donation.isDeleted && "opacity-75 bg-destructive/5 border-destructive/20"
//         )}
//       >
//         <div className="flex items-start justify-between gap-3 min-w-0 w-full">
//           <div className="flex items-start gap-3 min-w-0 flex-1">
//             {selectionMode ? (
//               <div
//                 className="flex h-11 w-11 -m-1.5 shrink-0 items-center justify-center cursor-pointer"
//                 onClick={(e) => { e.stopPropagation(); onToggleSelect(donation._id); }}
//               >
//                 <Checkbox
//                   checked={isSelected}
//                   aria-label={`Select donation ${getReferenceLabel(donation)}`}
//                   onCheckedChange={() => onToggleSelect(donation._id)}
//                   className="h-5 w-5 border-muted-foreground/40 data-[state=checked]:bg-primary data-[state=checked]:border-primary"
//                 />
//               </div>
//             ) : (
//               <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border/40 bg-muted/30">
//                 <User className="h-4 w-4 text-muted-foreground" />
//               </div>
//             )}
//             <div className="min-w-0 flex-1">
//               <div className="flex items-center gap-2 flex-wrap">
//                 <span className={cn(
//                   "font-semibold truncate max-w-[140px] sm:max-w-[200px]",
//                   donation.isDeleted ? "text-muted-foreground line-through" : "text-foreground"
//                 )}>
//                   {donation.donorName || "Anonymous"}
//                 </span>
//                 {donation.isDeleted && (
//                   <Badge variant="destructive" className="text-[10px] uppercase font-mono px-1.5 py-0 bg-destructive/15 text-destructive border-destructive/30">
//                     Deleted
//                   </Badge>
//                 )}
//                 <span className="shrink-0 font-mono text-[10px] text-muted-foreground bg-muted/60 px-1.5 py-0.5 rounded border border-border/40">
//                   {getReferenceLabel(donation)}
//                 </span>
//               </div>
//               <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
//                 <span className="font-bold text-foreground shrink-0">
//                   {donation.donationType === "monetary" ? formatCurrency(Number(donation.amount || 0)) : "In-Kind"}
//                 </span>
//                 <span aria-hidden="true" className="shrink-0">•</span>
//                 <span className="flex items-center gap-1 shrink-0 tabular-nums">
//                   <Calendar className="h-3 w-3 opacity-70" aria-hidden="true" />
//                   {new Date(donation.receivedAt).toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric" })}
//                 </span>
//               </div>
//             </div>
//           </div>

//           <div className="shrink-0" onClick={(e) => e.stopPropagation()}>
//             {rowActionMenu}
//           </div>
//         </div>

//         <div className="flex flex-wrap items-center gap-1.5 mt-1 pt-3 border-t border-white/10 dark:border-white/5">
//           {getTypeBadge(donation.donationType)}
//           {getStatusBadge(donation.status)}
//           {donation.familyClassification && (
//             <FamilyClassificationBadge classification={donation.familyClassification} t={t} short />
//           )}
//         </div>
//       </div>
//     );
//   }

//   // Desktop Table Row
//   return (
//     <div
//       onClick={activate}
//       onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); onContextRequest(donation); }}
//       style={{ gridTemplateColumns: gridTemplate }}
//       role="row"
//       tabIndex={0}
//       aria-selected={isSelected}
//       className={cn(
//         "donation-row group grid items-center gap-4 py-3.5 px-5 border-b border-border/20 relative z-0 text-sm cursor-pointer",
//         "hover:bg-card hover:-translate-y-[2px] hover:shadow-[0_6px_16px_rgba(0,0,0,0.06)] hover:border-primary/20 hover:z-10 transition-all duration-300 ease-out",
//         (isSelected || isContextTarget) && "bg-primary/5 hover:bg-primary/10 border-primary/30",
//         donation.isDeleted && "opacity-75 bg-destructive/5"
//       )}
//     >
//       <div className="flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
//         <Checkbox
//           checked={isSelected}
//           onCheckedChange={() => onToggleSelect(donation._id)}
//           className={cn(
//             "border-muted-foreground/30 transition-opacity data-[state=checked]:border-primary data-[state=checked]:bg-primary",
//             hasHover && "opacity-0 group-hover:opacity-100 data-[state=checked]:opacity-100 focus-visible:opacity-100"
//           )}
//         />
//       </div>

//       {columns.includes("reference") && (
//         <div>
//           <span className="font-mono text-xs font-semibold text-muted-foreground bg-muted/50 px-2 py-0.5 rounded inline-block border border-border/40">
//             {getReferenceLabel(donation)}
//           </span>
//         </div>
//       )}

//       {columns.includes("donor") && (
//         <div className="flex min-w-0 items-center gap-2.5 pr-2">
//           <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border/40 bg-muted">
//             <User className="h-3.5 w-3.5 text-muted-foreground" />
//           </div>
//           <span className={cn(
//             "block truncate font-medium",
//             donation.isDeleted ? "text-muted-foreground line-through" : "text-foreground"
//           )}>
//             {donation.donorName || "Anonymous"}
//           </span>
//           {donation.isDeleted && (
//             <Badge variant="destructive" className="text-[9px] uppercase font-mono px-1.5 py-0 bg-destructive/15 text-destructive border-destructive/30 shrink-0">
//               Deleted
//             </Badge>
//           )}
//         </div>
//       )}

//       {columns.includes("amount") && (
//         <div className="font-bold text-foreground">
//           {donation.donationType === "monetary" ? formatCurrency(Number(donation.amount || 0)) : "—"}
//         </div>
//       )}

//       {columns.includes("type") && (
//         <div className="flex flex-col items-start gap-1">
//           {getTypeBadge(donation.donationType)}
//           {getStatusBadge(donation.status)}
//         </div>
//       )}

//       {columns.includes("date") && (
//         <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
//           <Calendar className="h-3.5 w-3.5 opacity-50" />
//           {new Date(donation.receivedAt).toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric" })}
//         </div>
//       )}

//       {columns.includes("classification") && (
//         <div className="flex flex-wrap gap-1">
//           {donation.familyClassification ? (
//             <FamilyClassificationBadge classification={donation.familyClassification} t={t} short />
//           ) : (
//             <span className="text-xs italic text-muted-foreground opacity-70">None</span>
//           )}
//         </div>
//       )}

//       {columns.includes("allocated") && (
//         <div className="truncate text-xs text-muted-foreground pr-2">
//           {donation.family ? <span className="font-medium text-foreground">{donation.family.familyName} (Family)</span> :
//            donation.event ? <span className="font-medium text-foreground">{donation.event.title} (Campaign)</span> :
//            donation.beneficiary ? <span className="font-medium text-foreground">{donation.beneficiary.fullName} (Beneficiary)</span> :
//            <span className="italic opacity-70">General Fund</span>}
//         </div>
//       )}

//       <div className="flex justify-end" onClick={(e) => e.stopPropagation()}>
//         {rowActionMenu}
//       </div>
//     </div>
//   );
// }, (prev, next) => {
//   return (
//     prev.donation._id === next.donation._id &&
//     // second card order fix DIFF 2
//     prev.donation.receivedAt === next.donation.receivedAt &&
//     prev.donation.status === next.donation.status &&
//     prev.donation.amount === next.donation.amount &&

//     prev.isCardView === next.isCardView &&
//     prev.isSelected === next.isSelected &&
//     prev.isContextTarget === next.isContextTarget &&
//     prev.selectionMode === next.selectionMode &&
//     prev.gridTemplate === next.gridTemplate &&
//     prev.columnTier === next.columnTier &&
//     prev.hasHover === next.hasHover &&
//     prev.actions === next.actions
//   );
// });

// // Inline Sparkline Component
// const DonationSparkline = ({ data = [10, 25, 15, 40, 30, 60, 45, 80, 70, 95] }) => {
//   const max = Math.max(...data, 1);
//   const min = Math.min(...data, 0);
//   const range = max - min;
//   const width = 120;
//   const height = 30;

//   const points = data.map((d, i) => {
//     const x = (i / (data.length - 1)) * width;
//     const y = height - ((d - min) / range) * height;
//     return `${x},${y}`;
//   }).join(" ");

//   const areaPoints = `0,${height} ${points} ${width},${height}`;

//   return (
//     <div className="relative w-[96px] sm:w-[110px] h-[30px] flex items-center justify-center opacity-80 group-hover/segment:opacity-100 transition-opacity">
//       <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full overflow-visible">
//         <defs>
//           <linearGradient id="spark-gradient" x1="0" y1="0" x2="0" y2="1">
//             <stop offset="0%" stopColor="#10b981" stopOpacity="0.4" />
//             <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
//           </linearGradient>
//           <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
//             <feGaussianBlur stdDeviation="2" result="blur" />
//             <feComposite in="SourceGraphic" in2="blur" operator="over" />
//           </filter>
//         </defs>
//         <polygon points={areaPoints} fill="url(#spark-gradient)" />
//         <polyline
//           points={points}
//           fill="none"
//           stroke="#10b981"
//           strokeWidth="2"
//           strokeLinecap="round"
//           strokeLinejoin="round"
//           filter="url(#glow)"
//         />
//         <circle cx={width} cy={height - ((data[data.length - 1] - min) / range) * height} r="3" fill="#ffffff" stroke="#10b981" strokeWidth="1.5" />
//       </svg>
//     </div>
//   );
// };

// const Donations2 = () => {
//   const { t } = useTranslation();
//   const navigate = useNavigate();
//   const { toast } = useToast();
//   const queryClient = useQueryClient();
//   const tableBodyRef = useRef<HTMLDivElement>(null);
//   const emptyStateRef = useRef<HTMLDivElement>(null);
//   const ribbonRef = useRef<HTMLDivElement>(null);

//   const [showInsights, setShowInsights] = useState(true);
//   const [isAccordionOpen, setIsAccordionOpen] = useState(true);
//   const [isInsightsMounted, setIsInsightsMounted] = useState(true);

//   // GSAP Flip State
//   const [isChartExpanded, setIsChartExpanded] = useState(false);
//   const triggerContentRef = useRef<HTMLDivElement>(null);
//   const expandedOverlayRef = useRef<HTMLDivElement>(null);
//   const chartContentRef = useRef<HTMLDivElement>(null);
//   const periodSumRef = useRef<HTMLDivElement>(null);
//   const [timeRange, setTimeRange] = useState<ChartTimeRange>('1M');
//   const [stickySlot, setStickySlot] = useState<number | null>(null);
//   const [sortField, setSortField] = useState("date");

//   const toggleChartExpansion = () => {
//     if (!isChartExpanded) {
//       if (triggerContentRef.current) {
//         gsap.to(triggerContentRef.current, {
//           y: 20,
//           opacity: 0,
//           duration: 0.25,
//           ease: "power2.in",
//           onComplete: () => {
//             const state = Flip.getState('[data-flip-id="total-raised-flip"]');
//             setIsChartExpanded(true);
            
//             requestAnimationFrame(() => {
//               Flip.from(state, {
//                 targets: '[data-flip-id="total-raised-flip"]',
//                 duration: 0.5,
//                 ease: "power3.inOut",
//                 absolute: true,
//                 zIndex: 200,
//                 clearProps: "transform",
//                 onStart: () => {
//                   gsap.to(expandedOverlayRef.current, { autoAlpha: 1, duration: 0.4 });
//                   gsap.fromTo(chartContentRef.current, 
//                     { autoAlpha: 0, y: 15 }, 
//                     { 
//                       autoAlpha: 1, 
//                       y: 0, 
//                       duration: 0.35, 
//                       delay: 0.2, 
//                       ease: "power2.out",
//                       onComplete: () => {
//                         window.dispatchEvent(new Event('resize'));
//                       }
//                     }
//                   );
//                   gsap.fromTo(periodSumRef.current,
//                     { autoAlpha: 0, y: 6 },
//                     { autoAlpha: 1, y: 0, duration: 0.3, delay: 0.45, ease: "power2.out" }
//                   );
//                 }
//               });
//             });
//           }
//         });
//       } else {
//         setIsChartExpanded(true);
//       }
//     } else {
//       gsap.to(chartContentRef.current, {
//         autoAlpha: 0,
//         duration: 0.15,
//         ease: "power2.in",
//         onComplete: () => {
//           gsap.to(expandedOverlayRef.current, { autoAlpha: 0, duration: 0.4 });
          
//           const modalNode = document.querySelector('.expanded-modal-flip');
//           const placeholderNode = document.querySelector('.ribbon-placeholder-flip');
          
//           if (modalNode && placeholderNode) {
//             Flip.fit(modalNode, placeholderNode, {
//               duration: 0.5,
//               ease: "power3.inOut",
//               absolute: true,
//               onComplete: () => {
//                 setIsChartExpanded(false);
                
//                 requestAnimationFrame(() => {
//                   if (triggerContentRef.current) {
//                     gsap.fromTo(triggerContentRef.current,
//                       { y: -15, opacity: 0 },
//                       { y: 0, opacity: 1, duration: 0.35, ease: "power2.out", clearProps: "all" }
//                     );
//                   }
//                 });
//               }
//             });
//           } else {
//             setIsChartExpanded(false);
//           }
//         }
//       });
//     }
//   };

//   // Mobile / Viewport State
//   const is2Xl = useMediaQuery("(min-width: 1536px)");
//   const isXl = useMediaQuery("(min-width: 1280px) and (max-width: 1535px)");
//   const isLg = useMediaQuery("(min-width: 1024px) and (max-width: 1279px)");
//   const isMd = useMediaQuery("(min-width: 640px) and (max-width: 1023px)");
//   const isSm = useMediaQuery("(min-width: 480px) and (max-width: 639px)");
//   const isXs = useMediaQuery("(max-width: 479px)");

//   const hasHover = useMediaQuery("(hover: hover) and (pointer: fine)");
//   const reducedMotion = usePrefersReducedMotion();

//   const isCardView = isXs || isSm || isMd;
//   const isSidebarCollapsed = useSyncExternalStore(sidebarCollapsedStore.subscribe, sidebarCollapsedStore.getSnapshot);

//   let columnTier = 1;
//   if (is2Xl) {
//     columnTier = 3;
//   } else if (isXl) {
//     columnTier = 2;
//   }

//   const columns = useMemo(() => columnsForTier(columnTier, isSidebarCollapsed), [columnTier, isSidebarCollapsed]);
//   const gridTemplate = useMemo(() => columns.map((c) => COLUMN_WIDTH[c]).join(" "), [columns]);

//   // Filters State
//   const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);
//   const [rangeOpen, setRangeOpen] = useState(false);
//   const [filters, setFilters] = useState<DonationFilters>({
//     page: 1, limit: 20, search: "",
//   });
//   const prevDataKey = useRef<string>("");

//   const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
//   const [selectionMode, setSelectionMode] = useState(false);
//   const [contextMenuDonation, setContextMenuDonation] = useState<any | null>(null);
//   const [isScrolled, setIsScrolled] = useState(false);
//   const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

//   // Modals & Sheets
//   const [showFilterSheet, setShowFilterSheet] = useState(false);
//   const [exportStudioOpen, setExportStudioOpen] = useState(false);
//   const [exportStudioMode, setExportStudioMode] = useState<DocumentType>("executive-ledger");
//   const [selectedExportDonations, setSelectedExportDonations] = useState<any[]>([]);

//   // Floating Docks
//   const bulkDockRef = useRef<HTMLDivElement>(null);
//   const bulkPillRef = useRef<HTMLDivElement>(null);
//   const contextDockRef = useRef<HTMLDivElement>(null);
//   const contextPillRef = useRef<HTMLDivElement>(null);

//   const showBulkDock = selectedIds.size > 0 && !contextMenuDonation;
//   const showContextDock = Boolean(contextMenuDonation) && hasHover;
//   const [isBulkDockMounted, setIsBulkDockMounted] = useState(false);
//   const [isContextDockMounted, setIsContextDockMounted] = useState(false);
//   const showContextSheet = !hasHover && Boolean(contextMenuDonation);

//   const lastContextDonationRef = useRef<any | null>(null);
//   if (contextMenuDonation) lastContextDonationRef.current = contextMenuDonation;
//   const displayContextDonation = contextMenuDonation || lastContextDonationRef.current;

//   // Presets for filters
//   const today = new Date();
//   const presets = [
//     { label: "Today", key: "today", from: today, to: today },
//     { label: "Yesterday", key: "yesterday", from: subMonths(today, 0), to: subMonths(today, 0) },
//     { label: "This Year", key: "this_year", from: startOfYear(today), to: today },
//   ];
//   const applyPreset = (from: Date, to: Date) => {
//     setDateRange({ from, to });
//     setFilters((prev) => ({
//       ...prev,
//       startDate: format(from, "yyyy-MM-dd"),
//       endDate: format(to, "yyyy-MM-dd"),
//       page: 1,
//     }));
//     setRangeOpen(false);
//   };
//   const isPresetActive = (from: Date, to: Date) => {
//     return dateRange?.from && dateRange?.to && isSameDay(dateRange.from, from) && isSameDay(dateRange.to, to);
//   };

//   useEffect(() => {
//     const handleClickOutside = (e: MouseEvent) => {
//       const target = e.target as HTMLElement;
//       if (
//         (bulkDockRef.current && bulkDockRef.current.contains(target)) ||
//         (contextDockRef.current && contextDockRef.current.contains(target)) ||
//         target.closest("[role='dialog']")
//       ) {
//         return;
//       }
//       setContextMenuDonation(null);
//     };

//     const handleGlobalContextMenu = (e: MouseEvent) => {
//       const target = e.target as HTMLElement;
//       if (!target.closest(".donation-row") && !target.closest("[role='button']")) {
//         setContextMenuDonation(null);
//       }
//     };

//     window.addEventListener("mousedown", handleClickOutside);
//     window.addEventListener("contextmenu", handleGlobalContextMenu);
//     return () => {
//       window.removeEventListener("mousedown", handleClickOutside);
//       window.removeEventListener("contextmenu", handleGlobalContextMenu);
//     };
//   }, []);

//   const handleDockItemHover = (e: React.MouseEvent<HTMLElement>, containerRef: React.RefObject<HTMLDivElement>, pillRef: React.RefObject<HTMLDivElement>) => {
//     if (!containerRef.current || !pillRef.current) return;
//     const targetRect = e.currentTarget.getBoundingClientRect();
//     const parentRect = containerRef.current.getBoundingClientRect();
//     const left = targetRect.left - parentRect.left;
//     const top = targetRect.top - parentRect.top;
//     gsap.to(pillRef.current, {
//       left, top, width: targetRect.width, height: targetRect.height,
//       opacity: 1, scale: 1, duration: 0.22, ease: "power2.out", overwrite: "auto",
//     });
//   };

//   const handleDockMouseLeave = (pillRef: React.RefObject<HTMLDivElement>) => {
//     if (!pillRef.current) return;
//     gsap.to(pillRef.current, { opacity: 0, scale: 0.95, duration: 0.18, ease: "power2.out", overwrite: "auto" });
//   };

//   // Data Fetching
//   const { data: donationsData, isLoading, isFetching } = useQuery({
//     queryKey: ["donations", filters],
//     queryFn: async () => {
//       const res = await donationApi.getAll(filters);
//       return res?.data[0];
//     },
//     staleTime: 5 * 60 * 1000,
//   });

//   const { data: overview, isLoading: isOverviewLoading } = useQuery({
//     queryKey: ['dashboard', 'overview'],
//     queryFn: async () => {
//       const res = await dashboardApi.getOverview();
//       return res.data;
//     },
//     staleTime: 5 * 60 * 1000,
//   });

//   const { data: trendData, isLoading: isTrendsLoading } = useQuery({
//     queryKey: ['dashboard', 'trends', timeRange],
//     queryFn: async () => {
//       const res = await dashboardApi.getTrends({ range: timeRange });
//       return res.data || [];
//     },
//     staleTime: 5 * 60 * 1000,
//   });

//   const activeChartData = useMemo(() => {
//     if (trendData && trendData.length > 0) {
//       return trendData;
//     }
//     return chartDataSets[timeRange] || [];
//   }, [trendData, timeRange]);

//   const computedPeriodTotal = useMemo(() => {
//     return activeChartData.reduce((sum: number, d: any) => sum + (d.amount || 0) + (d.inKind || 0), 0);
//   }, [activeChartData]);

//   const sparklineData = useMemo(() => {
//     if (trendData && trendData.length > 0) {
//       return trendData.map((d: any) => (d.amount || 0) + (d.inKind || 0));
//     }
//     return [10, 25, 15, 40, 30, 60, 45, 80, 70, 95];
//   }, [trendData]);

//   const totalCount = donationsData?.pagination?.total || 0;
//   const limit = filters.limit || 20;

//   /* ── Hybrid Pagination Engine (Stream ⇄ Paged) ────────────────────────── */
//   // const {
//   //   mode: paginationMode,
//   //   setMode: setPaginationMode,
//   //   activePage,
//   //   totalPages,
//   //   jumpToPage,
//   // } = useHybridPaginationState({
//   //   totalCount,
//   //   limit,
//   //   syncUrl: true,
//   //   onPageChange: (newPage) => {
//   //     setFilters((prev) => ({ ...prev, page: newPage }));
//   //   },
//   // });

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
//     limit,
//     syncUrl: true,
//     onPageChange: (newPage) => {
//       setFilters((prev) => ({ ...prev, page: newPage }));
//     },
//   });

// //     const currentPage = activePage;

// //   const [streamPages, setStreamPages] = useState<Record<number, any[]>>({});
// //   const [isLoadingMore, setIsLoadingMore] = useState(false);
// //   const bottomSentinelRef = useRef<HTMLDivElement>(null);


// // // Scroll container back to top and reset stream telemetry to page 1
// //   const handleScrollToTop = useCallback(() => {
// //     tableBodyRef.current?.scrollTo({
// //       top: 0,
// //       behavior: reducedMotion ? "auto" : "smooth",
// //     });
// //     if (paginationMode === "stream") {
// //       setActivePage(1);
// //     }
// //   }, [paginationMode, reducedMotion, setActivePage]);

// //   // When jumping via the dial in stream mode: if the batch is already in DOM, scroll to its waymarker
// //   const handleDialPageJump = useCallback(
// //     (targetPage: number) => {
// //       if (paginationMode === "stream" && streamPages[targetPage]) {
// //         setActivePage(targetPage);
// //         if (targetPage === 1) {
// //           tableBodyRef.current?.scrollTo({
// //             top: 0,
// //             behavior: reducedMotion ? "auto" : "smooth",
// //           });
// //           return;
// //         }
// //         const sentinel = tableBodyRef.current?.querySelector<HTMLElement>(
// //           `[data-page-index="${targetPage}"]`
// //         );
// //         if (sentinel) {
// //           sentinel.scrollIntoView({
// //             behavior: reducedMotion ? "auto" : "smooth",
// //             block: "start",
// //           });
// //           return;
// //         }
// //       }
// //       jumpToPage(targetPage);
// //       if (paginationMode === "paged") {
// //         tableBodyRef.current?.scrollTo({ top: 0, behavior: "auto" });
// //       }
// //     },
// //     [paginationMode, streamPages, setActivePage, reducedMotion, jumpToPage]
// //   );



// //   // Accumulate pages when in continuous stream mode
// //   useEffect(() => {
// //     if (donationsData?.data && paginationMode === "stream") {
// //       setStreamPages((prev) => ({
// //         ...prev,
// //         [filters.page || 1]: donationsData.data,
// //       }));
// //       setIsLoadingMore(false);
// //     }
// //   }, [donationsData?.data, filters.page, paginationMode]);

// //   // Reset stream accumulated pages when query filters change
// //   const filterKey = `${filters.search}-${filters.donationType}-${filters.status}-${filters.donorType}-${filters.startDate}-${filters.endDate}`;
// //   useEffect(() => {
// //     setStreamPages({});
// //     setIsLoadingMore(false);
// //   }, [filterKey]);

// //   const handleLoadMore = useCallback(() => {
// //     if (isLoadingMore || isFetching || activePage >= totalPages) return;
// //     setIsLoadingMore(true);
// //     jumpToPage(activePage + 1);
// //   }, [isLoadingMore, isFetching, activePage, totalPages, jumpToPage]);

// //   // const handleTableScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
// //   //   setIsScrolled(e.currentTarget.scrollTop > 5);
// //   // }, []);
// //   const handleTableScroll = useCallback(
// //     (e: React.UIEvent<HTMLDivElement>) => {
// //       const container = e.currentTarget;
// //       setIsScrolled(container.scrollTop > 5);

// //       if (paginationMode !== "stream") return;
// //       if (container.scrollTop < 40) {
// //         if (activePage !== 1) setActivePage(1);
// //         return;
// //       }

// //       const sentinels = container.querySelectorAll<HTMLElement>(".stream-page-sentinel");
// //       if (sentinels.length === 0) return;

// //       const threshold = container.getBoundingClientRect().top + container.clientHeight * 0.38;
// //       let currentStreamPage = 1;

// //       sentinels.forEach((el) => {
// //         if (el.getBoundingClientRect().top <= threshold) {
// //           const p = Number(el.dataset.pageIndex);
// //           if (!Number.isNaN(p)) currentStreamPage = p;
// //         }
// //       });

// //       if (currentStreamPage !== activePage) {
// //         setActivePage(currentStreamPage);
// //       }
// //     },
// //     [paginationMode, activePage, setActivePage]
// //   );

// const currentPage = activePage;

//   const [streamPages, setStreamPages] = useState<Record<number, any[]>>({});
//   const [isLoadingMore, setIsLoadingMore] = useState(false);
//   const bottomSentinelRef = useRef<HTMLDivElement>(null);

//   // Highest batch index accumulated in stream mode
//   const maxLoadedPage = useMemo(() => {
//     if (paginationMode !== "stream") return activePage;
//     const loadedPages = Object.keys(streamPages).map(Number);
//     return loadedPages.length > 0 ? Math.max(...loadedPages) : activePage;
//   }, [paginationMode, streamPages, activePage]);

//     // ── Hold-to-load hand-off: capsule fades out in place, delimiter  rows fade in there ──
//   const pendingRevealPageRef = useRef<number | null>(null);
//   const sentinelSlotRef = useRef<HTMLDivElement>(null);
//   const ghostRef = useRef<HTMLDivElement>(null);
//   const sentinelTopRef = useRef<number | null>(null);
//   const prevMaxLoadedRef = useRef(1);
//   const [exitingSentinel, setExitingSentinel] = useState<{ page: number; top: number } | null>(null);

//   // A new batch landed: leave a ghost of the capsule exactly where it was.
//   // Layout effect  setState re-renders before paint, so no frame shows a gap.
//   useLayoutEffect(() => {
//     const prev = prevMaxLoadedRef.current;
//     prevMaxLoadedRef.current = maxLoadedPage;
//     if (paginationMode !== "stream" || maxLoadedPage <= prev) return;
//     const top = sentinelTopRef.current;
//     sentinelTopRef.current = null;
//     if (top === null || reducedMotion) return;
//     setExitingSentinel({ page: prev, top });
//   }, [maxLoadedPage, paginationMode, reducedMotion]);

//   // Ghost exit: opacity only, 140ms, ease-out. WAAPI, so it stays smooth while React renders the batch.
//   useLayoutEffect(() => {
//     const el = ghostRef.current;
//     if (!exitingSentinel || !el) return;
//     const anim = el.animate([{ opacity: 1 }, { opacity: 0 }], {
//       duration: 140,
//       easing: "cubic-bezier(0.23, 1, 0.32, 1)",
//       fill: "forwards",
//     });
//     anim.onfinish = () => setExitingSentinel(null);
//     return () => anim.cancel();
//   }, [exitingSentinel]);


//   // Scroll container back to top and reset stream telemetry to page 1
//   const handleScrollToTop = useCallback(() => {
//     tableBodyRef.current?.scrollTo({
//       top: 0,
//       behavior: reducedMotion ? "auto" : "smooth",
//     });
//     if (paginationMode === "stream") {
//       setActivePage(1);
//     }
//   }, [paginationMode, reducedMotion, setActivePage]);

//   // When jumping via the dial in stream mode: if the batch is already in DOM, scroll to its waymarker
//   // const handleDialPageJump = useCallback(
//   //   (targetPage: number) => {
//   //     if (paginationMode === "stream" && streamPages[targetPage]) {
//   //       setActivePage(targetPage);
//   //       if (targetPage === 1) {
//   //         tableBodyRef.current?.scrollTo({
//   //           top: 0,
//   //           behavior: reducedMotion ? "auto" : "smooth",
//   //         });
//   //         return;
//   //       }
//   //       const sentinel = tableBodyRef.current?.querySelector<HTMLElement>(
//   //         `[data-page-index="${targetPage}"]`
//   //       );
//   //       if (sentinel) {
//   //         sentinel.scrollIntoView({
//   //           behavior: reducedMotion ? "auto" : "smooth",
//   //           block: "start",
//   //         });
//   //         return;
//   //       }
//   //     }
//   //     jumpToPage(targetPage);
//   //     if (paginationMode === "paged") {
//   //       tableBodyRef.current?.scrollTo({ top: 0, behavior: "auto" });
//   //     }
//   //   },
//   //   [paginationMode, streamPages, setActivePage, reducedMotion, jumpToPage]
//   // );

//   // // Accumulate pages when in continuous stream mode
//   // useEffect(() => {
//   //   if (donationsData?.data && paginationMode === "stream") {
//   //     setStreamPages((prev) => ({
//   //       ...prev,
//   //       [filters.page || 1]: donationsData.data,
//   //     }));
//   //     setIsLoadingMore(false);
//   //   }
//   // }, [donationsData?.data, filters.page, paginationMode]);

//   // // Reset stream accumulated pages AND activePage when query filters change
//   // const filterKey = `${filters.search}-${filters.donationType}-${filters.status}-${filters.donorType}-${filters.startDate}-${filters.endDate}`;
//   // useEffect(() => {
//   //   setStreamPages({});
//   //   setIsLoadingMore(false);
//   //   setActivePage(1);
//   // }, [filterKey, setActivePage]);

//   // const handleLoadMore = useCallback(() => {
//   //   if (isLoadingMore || isFetching || maxLoadedPage >= totalPages) return;
//   //   setIsLoadingMore(true);
//   //   jumpToPage(maxLoadedPage + 1);
//   // }, [isLoadingMore, isFetching, maxLoadedPage, totalPages, jumpToPage]);

//     // Everything except `page`: a change here means a genuinely different list
//   const queryScopeKey = useMemo(() => {
//     const { page: _page, ...rest } = filters;
//     return JSON.stringify(rest);
//   }, [filters]);

//   const handleDialPageJump = useCallback(
//     async (targetPage: number) => {
//       const behavior = reducedMotion ? "auto" : "smooth";
//       const scrollToPage = (p: number) => {
//         if (p === 1) {
//           tableBodyRef.current?.scrollTo({ top: 0, behavior });
//           return;
//         }
//         tableBodyRef.current
//           ?.querySelector<HTMLElement>(`[data-page-index="${p}"]`)
//           ?.scrollIntoView({ behavior, block: "start" });
//       };

//       if (paginationMode === "paged") {
//         jumpToPage(targetPage);
//         tableBodyRef.current?.scrollTo({ top: 0, behavior: "auto" });
//         return;
//       }

//       // Stream, already in the DOM: just scroll there
//       if (streamPages[targetPage]) {
//         setActivePage(targetPage);
//         scrollToPage(targetPage);
//         return;
//       }

//       // Stream, not loaded: fill every page up to the target so the stream never has holes
//       if (isLoadingMore) return;
//       const missing = Array.from(
//         { length: targetPage - maxLoadedPage },
//         (_, i) => maxLoadedPage + 1 + i
//       );
//       if (missing.length === 0) return;

//       setIsLoadingMore(true);
//       try {
//         const results = await Promise.all(
//           missing.map((p) =>
//             queryClient.fetchQuery({
//               queryKey: ["donations", { ...filters, page: p }],
//               queryFn: async () => (await donationApi.getAll({ ...filters, page: p }))?.data[0],
//               staleTime: 5 * 60 * 1000,
//             })
//           )
//         );
//         setStreamPages((prev) => {
//           const next = { ...prev };
//           missing.forEach((p, i) => {
//             if (results[i]?.data) next[p] = results[i].data;
//           });
//           return next;
//         });
//         setFilters((prev) => ({ ...prev, page: targetPage }));
//         setActivePage(targetPage);
//         requestAnimationFrame(() => requestAnimationFrame(() => scrollToPage(targetPage)));
//       } catch {
//         toast({ title: "Error", description: "Could not load that page", variant: "destructive" });
//       } finally {
//         setIsLoadingMore(false);
//       }
//     },
//     [
//       paginationMode, streamPages, maxLoadedPage, isLoadingMore, filters, queryClient,
//       setActivePage, reducedMotion, jumpToPage, toast,
//     ]
//   );

//   // ORDER MATTERS: declared before the accumulate effect. On a cache hit both fire in the
//   // same commit, and reset-after-accumulate wipes the page that was just added.
//   useEffect(() => {
//     setStreamPages({});
//     setIsLoadingMore(false);
//     setActivePage(1);
//     tableBodyRef.current?.scrollTo({ top: 0, behavior: "auto" });
//   }, [queryScopeKey, paginationMode, setActivePage]);

//   useEffect(() => {
//     if (paginationMode !== "stream" || !donationsData?.data) return;
//     setStreamPages((prev) => ({ ...prev, [filters.page || 1]: donationsData.data }));
//     setIsLoadingMore(false);
//   }, [donationsData?.data, filters.page, paginationMode]);

//   const handleLoadMore = useCallback(() => {
//     if (isLoadingMore || isFetching || maxLoadedPage >= totalPages) return;
//     setIsLoadingMore(true);
//     sentinelTopRef.current = sentinelSlotRef.current?.offsetTop ?? null; // where the capsule sits now
//     pendingRevealPageRef.current = maxLoadedPage + 1; // the batch that is about to land
//     // Fetch the next batch WITHOUT touching activePage: in stream mode the scroll position owns it
//     setFilters((prev) => ({ ...prev, page: maxLoadedPage + 1 }));
//   }, [isLoadingMore, isFetching, maxLoadedPage, totalPages]);

//   const handleTableScroll = useCallback(
//     (e: React.UIEvent<HTMLDivElement>) => {
//       const container = e.currentTarget;
//       setIsScrolled(container.scrollTop > 5);

//       if (paginationMode !== "stream") return;
//       if (container.scrollTop < 40) {
//         if (activePage !== 1) setActivePage(1);
//         return;
//       }

//       // If scrolled to the bottom, snap to maxLoadedPage so short final batches register
//       if (container.scrollTop + container.clientHeight >= container.scrollHeight - 24) {
//         if (activePage !== maxLoadedPage) setActivePage(maxLoadedPage);
//         return;
//       }

//       const sentinels = container.querySelectorAll<HTMLElement>(".stream-page-sentinel");
//       if (sentinels.length === 0) return;

//       const threshold = container.getBoundingClientRect().top + container.clientHeight * 0.38;
//       let currentStreamPage = 1;

//       sentinels.forEach((el) => {
//         if (el.getBoundingClientRect().top <= threshold) {
//           const p = Number(el.dataset.pageIndex);
//           if (!Number.isNaN(p)) currentStreamPage = p;
//         }
//       });

//       if (currentStreamPage !== activePage) {
//         setActivePage(currentStreamPage);
//       }
//     },
//     [paginationMode, activePage, maxLoadedPage, setActivePage]
//   );

//   // const donations = useMemo(() => {
//   //   if (paginationMode === "paged") {
//   //     return donationsData?.data || [];
//   //   }
//   //   const pageKeys = Object.keys(streamPages)
//   //     .map(Number)
//   //     .sort((a, b) => a - b);
//   //   if (pageKeys.length === 0) {
//   //     return donationsData?.data || [];
//   //   }
//   //   return pageKeys.flatMap((p) => streamPages[p] || []);
//   // }, [paginationMode, donationsData?.data, streamPages]);

//     // Ordered batches: paged = the current page; stream = one entry per loaded page
  
//     const batches = useMemo(() => {
//     if (paginationMode === "paged") {
//       return [{ page: filters.page || 1, rows: donationsData?.data || [] }];
//     }
//     const keys = Object.keys(streamPages).map(Number).sort((a, b) => a - b);
//     if (keys.length === 0) return [{ page: filters.page || 1, rows: donationsData?.data || [] }];
//     return keys.map((p) => ({ page: p, rows: streamPages[p] || [] }));
//   }, [paginationMode, filters.page, donationsData?.data, streamPages]);

//   // Raw rows for exports/selection. First occurrence wins, so an offset overlap
//   // between two fetches can never put one _id in the list twice.
//   const donations = useMemo(() => {
//     const seen = new Set<string>();
//     const out: any[] = [];
//     for (const b of batches) {
//       for (const d of b.rows) {
//         if (seen.has(d._id)) continue;
//         seen.add(d._id);
//         out.push(d);
//       }
//     }
//     return out;
//   }, [batches]);
//   const isInitialLoading = (isLoading || !donationsData) && donations.length === 0;

//   const stats = useMemo(() => {
//     return {
//       totalAmount: overview?.donations?.totalAmount ?? null,
//       monthlyAmount: overview?.donations?.monthlyAmount ?? null,
//       totalCount: overview?.donations?.totalCount ?? totalCount ?? 0,
//       recurringCount: overview?.donations?.recurringCount ?? 0,
//       raisedChange: overview?.kpis?.raisedChange ?? 0,
//     };
//   }, [overview, totalCount]);

//   // ── Industry-standard filter-then-paginate ───────────────────────────────
//   // When extended (client-side) filters are active the backend's
//   // `pagination.total` reflects the unfiltered count and cannot be used as the
//   // pagination denominator.  We must:
//   //   1. Apply the filter to ALL loaded rows first (across every loaded batch).
//   //   2. Sort the filtered pool.
//   //   3. Slice it for the current client-side page.
//   //   4. Derive effectiveTotalCount / effectiveTotalPages from the filtered pool
//   //      so the KineticDialBead shows the correct number of pages.
//   //
//   // This prevents the classic bug where backend page N has 0 matching records
//   // after client-side filtering while the dial still shows those pages as
//   // navigable — producing an empty first page when records only exist on page 2+.
//   const { sortedDonations, pageStartAt, filteredTotalCount } = useMemo(() => {
//     const dir = sortOrder === "desc" ? -1 : 1;
//     const time = (v: any) => {
//       const t = new Date(v || 0).getTime();
//       return Number.isFinite(t) ? t : 0;
//     };
//     const compare = (a: any, b: any) => {
//       let c = 0;
//       if (sortField === "date") c = time(a.receivedAt) - time(b.receivedAt);
//       else if (sortField === "donor")
//         c = (a.donorName || "").toLowerCase().localeCompare((b.donorName || "").toLowerCase());
//       else c = a[sortField] > b[sortField] ? 1 : a[sortField] < b[sortField] ? -1 : 0;
//       if (c === 0) c = String(a._id).localeCompare(String(b._id));
//       return c * dir;
//     };

//     const extendedFiltersActive = hasActiveExtendedFilters(filters);

//     if (extendedFiltersActive && paginationMode === "paged") {
//       // ── Filter-then-paginate (paged mode only) ──
//       // Collect all loaded rows, deduped, then filter the entire pool.
//       // Slices to virtual pages to eliminate empty page gaps.
//       const seen = new Set<string>();
//       const pool: any[] = [];
//       for (const { rows: batch } of batches) {
//         for (const d of batch) {
//           if (seen.has(d._id)) continue;
//           seen.add(d._id);
//           if (matchDonationFilters(d, filters)) pool.push(d);
//         }
//       }
//       pool.sort(compare);

//       // Slice for the current virtual page
//       const pageSize = filters.limit || limit;
//       const clientPage = filters.page || 1;
//       const start = (clientPage - 1) * pageSize;
//       const pageRows = pool.slice(start, start + pageSize);

//       return {
//         sortedDonations: pageRows,
//         pageStartAt: new Map<number, number>(),
//         filteredTotalCount: pool.length,
//       };
//     }

//     // ── Stream Mode (and Paged Mode without extended filters) ──
//     // In stream mode, rows accumulate across loaded batches. Sort WITHIN each batch
//     // so rows can't jump boundaries, and waymarkers land on real page starts (data-page-index="${page}").
//     // The hold-to-load hand-off effect queries data-page-index to animate the waymarker delimiter.
//     const seen = new Set<string>();
//     const rows: any[] = [];
//     const starts = new Map<number, number>();
//     for (const { page, rows: batch } of batches) {
//       const part = batch
//         .filter((d: any) => {
//           if (seen.has(d._id)) return false;
//           seen.add(d._id);
//           return matchDonationFilters(d, filters);
//         })
//         .sort(compare);
//       if (part.length > 0 && rows.length > 0) starts.set(rows.length, page);
//       rows.push(...part);
//     }
//     return {
//       sortedDonations: rows,
//       pageStartAt: starts,
//       filteredTotalCount: extendedFiltersActive ? rows.length : null,
//     };
//   }, [batches, donations, filters, sortField, sortOrder, limit, paginationMode]);

//   // Effective total count & pages for the pagination dial.
//   // When extended filters are active the backend total is unreliable, so we use
//   // the count of records that actually survived the client-side filter pass.
//   // For the stream load-more guard we continue to use the backend total so the
//   // engine knows when to stop fetching new batches from the API.
//   const effectiveTotalCount = useMemo(() => {
//     if (filteredTotalCount !== null) return filteredTotalCount;
//     return totalCount;
//   }, [filteredTotalCount, totalCount]);

//   const effectiveTotalPages = useMemo(() => {
//     const lim = filters.limit || limit;
//     if (lim <= 0) return 1;
//     return Math.max(1, Math.ceil(effectiveTotalCount / lim));
//   }, [effectiveTotalCount, filters.limit, limit]);


//   // useLayoutEffect(() => {
//   //   if (!tableBodyRef.current || isLoading) return;

//   //   const currentIds = sortedDonations.map((d: any) => d._id).join(",");
//   //   const dataKey = `${currentPage}_${limit}_${filters.status || "all"}_${filters.classification || "all"}_${filters.paymentMethod || "all"}_${filters.amountPreset || "all"}_${filters.minAmount || ""}_${filters.maxAmount || ""}_${sortField}_${sortOrder}_${currentIds}`;

//   //   if (dataKey === prevDataKey.current && prevDataKey.current !== "") return;
//   //   prevDataKey.current = dataKey;

//   //   if (sortedDonations.length === 0) {
//   //     if (emptyStateRef.current) {
//   //       const icon = emptyStateRef.current.querySelector(".empty-icon");
//   //       const text = emptyStateRef.current.querySelectorAll("p");
//   //       gsap.fromTo(icon, { scale: 0.8, opacity: 0, y: 10 }, { scale: 1, opacity: 1, y: 0, duration: 0.5, ease: "back.out(1.5)", overwrite: "auto" });
//   //       gsap.fromTo(text, { opacity: 0, y: 5 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.1, delay: 0.1, ease: "power2.out", overwrite: "auto" });
//   //     }
//   //     return;
//   //   }

//   //   // Target solely the .donation-row containers — preventing broken child button animations
//   //   const rows = tableBodyRef.current.querySelectorAll(".donation-row");
//   //   if (rows.length === 0) return;

//   //   if (reducedMotion) {
//   //     gsap.set(rows, { opacity: 1, y: 0, scale: 1, clearProps: "all" });
//   //     return;
//   //   }

//   //   // In stream mode, only animate newly appended rows so existing rows never flicker or restart
//   //   let targetRows: HTMLElement[] = Array.from(rows) as HTMLElement[];
//   //   if (paginationMode === "stream" && activePage > 1) {
//   //     const startIndex = (activePage - 1) * limit;
//   //     targetRows = (Array.from(rows) as HTMLElement[]).slice(startIndex);
//   //   }
//   //   if (targetRows.length === 0) return;

//   //   gsap.killTweensOf(targetRows);

//   //   if (isCardView) {
//   //     // High-end card stagger with scale and soft elevation on new rows
//   //     gsap.fromTo(
//   //       targetRows,
//   //       {
//   //         opacity: 0,
//   //         y: 22,
//   //         scale: 0.95,
//   //       },
//   //       {
//   //         opacity: 1,
//   //         y: 0,
//   //         scale: 1,
//   //         duration: 0.45,
//   //         stagger: {
//   //           each: 0.04,
//   //           from: "start",
//   //           grid: "auto",
//   //         },
//   //         ease: "power3.out",
//   //         overwrite: "auto",
//   //       }
//   //     );
//   //   } else {
//   //     // Silky cascading table row reveal on new rows
//   //     gsap.fromTo(
//   //       targetRows,
//   //       {
//   //         opacity: 0,
//   //         y: 14,
//   //       },
//   //       {
//   //         opacity: 1,
//   //         y: 0,
//   //         duration: 0.38,
//   //         stagger: {
//   //           each: 0.02,
//   //           from: "start",
//   //         },
//   //         ease: "power2.out",
//   //         overwrite: "auto",
//   //       }
//   //     );
//   //   }
//   // }, [sortedDonations, isLoading, isCardView, currentPage, limit, filters.status, filters.classification, sortField, sortOrder, reducedMotion]);

//   const seenRowIdsRef = useRef<Set<string>>(new Set());
//   const revealScopeRef = useRef("");

//   useLayoutEffect(() => {
//     if (!tableBodyRef.current || isLoading) return;

//     // New scope = a genuinely different list, so everything may reveal.
//     // Stream mode ignores the page: scrolling between loaded pages never replays the entrance.
//     const scope = [
//       paginationMode === "paged" ? filters.page || 1 : "stream",
//       queryScopeKey, sortField, sortOrder, isCardView,
//     ].join("|");
//     if (scope !== revealScopeRef.current) {
//       revealScopeRef.current = scope;
//       seenRowIdsRef.current.clear();
//       pendingRevealPageRef.current = null;
//     }

//     if (sortedDonations.length === 0) {
//       if (emptyStateRef.current) {
//         const icon = emptyStateRef.current.querySelector(".empty-icon");
//         const text = emptyStateRef.current.querySelectorAll("p");
//         gsap.fromTo(icon, { scale: 0.8, opacity: 0, y: 10 }, { scale: 1, opacity: 1, y: 0, duration: 0.5, ease: "back.out(1.5)", overwrite: "auto" });
//         gsap.fromTo(text, { opacity: 0, y: 5 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.1, delay: 0.1, ease: "power2.out", overwrite: "auto" });
//       }
//       return;
//     }

//         // Hold-to-load batch just landed: the viewport does NOT move. The delimiter leads,
//     // then the rows, once the departing capsule has mostly cleared.
//     let revealDelay = 0;
//     const pending = pendingRevealPageRef.current;
//     if (pending !== null && paginationMode === "stream") {
//       const marker = tableBodyRef.current.querySelector<HTMLElement>(`[data-page-index="${pending}"]`);
//       if (marker) {
//         pendingRevealPageRef.current = null;
//         if (!reducedMotion) {
//           revealDelay = 0.12;
//           gsap.fromTo(
//             marker,
//             { opacity: 0, y: 8 },
//             { opacity: 1, y: 0, duration: 0.35, delay: revealDelay, ease: "power2.out", clearProps: "opacity,transform" }
//           );
//         }
//       }
//     }


//     // Rows render in sortedDonations order, so index i maps to row i
//     const rows = Array.from(tableBodyRef.current.querySelectorAll<HTMLElement>(".donation-row"));
//     const seen = seenRowIdsRef.current;
//     const fresh = rows.filter((_, i) => sortedDonations[i] && !seen.has(sortedDonations[i]._id));
//     sortedDonations.forEach((d: any) => seen.add(d._id));
//     if (fresh.length === 0 || reducedMotion) return;

//     gsap.killTweensOf(fresh);
//     gsap.fromTo(
//       fresh,
//       isCardView ? { opacity: 0, y: 22, scale: 0.95 } : { opacity: 0, y: 14 },
//       {
//         opacity: 1,
//         y: 0,
//         scale: 1,
//         duration: isCardView ? 0.45 : 0.38,
//         stagger: { each: isCardView ? 0.04 : 0.02, from: "start" },
//         ease: isCardView ? "power3.out" : "power2.out",
//         overwrite: "auto",
//         delay: revealDelay > 0 ? revealDelay + 0.05 : 0,
//         // Don't leave inline transforms on every row. They override the hover lift
//         // class and pin each row to its own layer.
//         clearProps: "opacity,transform",
//       }
//     );
//   }, [sortedDonations, isLoading, isCardView, paginationMode, filters.page, queryScopeKey, sortField, sortOrder, reducedMotion]);


//   useLayoutEffect(() => {
//     if (!ribbonRef.current) return;
//     const container = ribbonRef.current;
//     const segments = container.querySelectorAll(".ribbon-segment");
//     if (showInsights) {
//       if (segments.length > 0) gsap.set(segments, { opacity: 0, y: 16, filter: "blur(6px)" });
//       const tl = gsap.timeline({ overwrite: "auto", delay: 0.38 });
//       if (segments.length > 0) {
//         tl.to(segments, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.45, stagger: 0.07, ease: "back.out(1.2)" });
//       }
//     } else {
//       const reversedSegments = Array.from(segments).reverse();
//       const tl = gsap.timeline({
//         overwrite: "auto",
//         onComplete: () => {
//           setIsAccordionOpen(false);
//           setTimeout(() => {
//             setIsInsightsMounted(false);
//           }, 500);
//         },
//       });
//       if (reversedSegments.length > 0) {
//         tl.to(reversedSegments, { opacity: 0, y: 16, filter: "blur(6px)", duration: 0.22, stagger: 0.07, ease: "power2.in" });
//       } else {
//         setIsAccordionOpen(false);
//         setIsInsightsMounted(false);
//       }
//     }
//   }, [showInsights]);

//   /* ── Bulk dock entrance & reverse exit ──────────────────────────────────── */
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
//     if (showBulkDock) {
//       setIsBulkDockMounted(true);
//     } else if (bulkDockRef.current) {
//       if (reducedMotion) {
//         setIsBulkDockMounted(false);
//         return;
//       }
//       gsap.to(bulkDockRef.current, {
//         ...dockExitTo,
//         duration: 0.25,
//         ease: "power2.in",
//         overwrite: "auto",
//         onComplete: () => setIsBulkDockMounted(false),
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
//         { ...dockEnterTo, duration: 0.35, ease: "back.out(1.4)", overwrite: "auto" }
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

//   const toggleInsights = () => {
//     if (!showInsights) {
//       setIsInsightsMounted(true);
//       setIsAccordionOpen(true);
//       setShowInsights(true);
//     } else {
//       setShowInsights(false);
//     }
//   };

//   const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
//     setFilters((prev) => ({ ...prev, search: e.target.value, page: 1 }));
//   };

//   const handleFilterChange = (key: keyof DonationFilters, value: any) => {
//     setFilters((prev) => ({ ...prev, [key]: value === "all" ? undefined : value, page: 1 }));
//   };

//   const toggleSelect = useCallback((id: string) => {
//     setSelectedIds((prev) => {
//       const next = new Set(prev);
//       if (next.has(id)) next.delete(id); else next.add(id);
//       return next;
//     });
//   }, []);

//   const toggleSelectAll = () => {
//     if (selectedIds.size === sortedDonations.length && sortedDonations.length > 0) {
//       setSelectedIds(new Set());
//     } else {
//       setSelectedIds(new Set(sortedDonations.map((d: any) => d._id)));
//     }
//   };

//   const handleDelete = useCallback(async (id: string) => {
//     try {
//       await donationApi.delete(id);
//       toast({ title: "Success", description: "Donation record deleted." });
//       queryClient.invalidateQueries({ queryKey: ["donations"] });
//       queryClient.invalidateQueries({ queryKey: ["dashboard"] });
//       setContextMenuDonation(null);
//     } catch (error) {
//       toast({ title: "Error", description: "Could not delete donation", variant: "destructive" });
//     }
//   }, [toast, queryClient]);

//   const extendedFilterCount = useMemo(() => {
//     return countActiveDonationExtendedFilters(filters);
//   }, [filters]);

//   const handleResetFilters = useCallback(() => {
//     setFilters({
//       page: 1,
//       limit: 20,
//       search: "",
//     });
//     setDateRange(undefined);
//   }, []);

//   const activeFilterCount = useMemo(() => {
//     let count = extendedFilterCount;
//     if (filters.status && filters.status !== "all") count++;
//     if (!filters.startDate && !filters.endDate && (dateRange?.from || dateRange?.to)) count++;
//     return count;
//   }, [extendedFilterCount, filters.status, dateRange, filters.startDate, filters.endDate]);
//   const allSelected = sortedDonations.length > 0 && selectedIds.size === sortedDonations.length;

//   const handleOpenExportStudio = useCallback((targetDonations?: any[], mode: DocumentType = "executive-ledger") => {
//     const list = targetDonations && targetDonations.length > 0 ? targetDonations : (sortedDonations.length > 0 ? sortedDonations : donations);
//     setSelectedExportDonations(list);
//     setExportStudioMode(mode);
//     setExportStudioOpen(true);
//   }, [sortedDonations, donations]);

//   const buildActions = useCallback((d: any): DonationAction[] => {
//     if (!d) return [];
//     if (d.isDeleted) {
//       return [
//         { key: "view", label: "View Receipt", icon: Eye, run: () => navigate(`/dashboard/donations/${d._id}`) },
//         { key: "exportProof", label: "Certified Legal Proof", icon: Download, run: () => handleOpenExportStudio([d], "single-receipt") },
//       ];
//     }
//     return [
//       { key: "view", label: "View Receipt", icon: Eye, run: () => navigate(`/dashboard/donations/${d._id}`) },
//       { key: "exportProof", label: "Certified Legal Proof", icon: Download, run: () => handleOpenExportStudio([d], "single-receipt") },
//       { key: "edit", label: "Edit Record", icon: Edit2, run: () => navigate(`/dashboard/donations/edit/${d._id}`) },
//       { key: "delete", label: "Delete", icon: Trash2, tone: "destructive", run: () => handleDelete(d._id) },
//     ];
//   }, [navigate, handleDelete, handleOpenExportStudio]);

//   const handleContextRequest = useCallback((d: any) => {
//     setSelectedIds(new Set());
//     setContextMenuDonation(d);
//   }, []);

//   const handleOpenDonation = useCallback((d: any) => {
//     setContextMenuDonation(null);
//     navigate(`/dashboard/donations/${d._id}`);
//   }, [navigate]);

//   const actionsByDonation = useMemo(() => {
//     const map = new Map<string, DonationAction[]>();
//     sortedDonations.forEach((d: any) => map.set(d._id, buildActions(d)));
//     return map;
//   }, [sortedDonations, buildActions]);

//     const exitingSentinelEl = exitingSentinel && (
//     <div
//       ref={ghostRef}
//       aria-hidden="true"
//       className="pointer-events-none absolute inset-x-0 z-20"
//       style={{ top: exitingSentinel.top }}
//     >
//       <HoldToLoadSentinel
//         activePage={exitingSentinel.page}
//         totalPages={totalPages}
//         totalCount={totalCount}
//         resourceName="donations"
//         isLoadingMore
//         onLoadMore={() => {}}
//         scrollContainerRef={tableBodyRef}
//       />
//     </div>
//   );

//   return (
//     <div className="flex flex-col w-full min-w-0 h-[calc(100vh-3.5rem)] sm:h-[calc(100vh-4rem)] lg:h-[calc(100vh-5rem)] max-w-[1600px] mx-auto bg-transparent selection:bg-emerald-500/20 relative overflow-hidden">
      
//       {/* ── Background Luminescence ── */}
//       <div className="pointer-events-none fixed top-0 left-0 w-full h-full z-0 overflow-hidden">
//         <div className="absolute top-[-8%] right-[-8%] w-[48%] h-[48%] bg-amber-500/10 blur-[110px] rounded-full" />
//         <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-teal-500/10 blur-[120px] rounded-full" />
//         <div className="absolute top-[30%] left-[-10%] w-[120%] h-[1.5px] bg-gradient-to-r from-transparent via-amber-400/15 to-transparent rotate-[-20deg]" />
//         <div className="absolute top-[75%] left-[-30%] w-[150%] h-[2px] bg-gradient-to-r from-transparent via-teal-400/20 to-transparent rotate-[10deg]" />
//         <div className="absolute top-[50%] right-[-10%] w-[90%] h-[1.5px] bg-gradient-to-l from-transparent via-emerald-500/15 to-transparent rotate-[-35deg]" />
//       </div>

//       {/* ── HEADER ── */}
//       <div className="flex-none min-w-0 w-full px-4 sm:px-6 lg:px-8 pt-3.5 sm:pt-5 lg:pt-6 pb-3 space-y-4 lg:space-y-5 relative z-10">
//         <div className="flex items-start justify-between gap-3">
//           <div className="min-w-0">
//             <h1 className="text-2xl lg:text-3xl font-bold tracking-tight text-foreground flex flex-wrap items-center gap-x-3 gap-y-1">
//               Donations
//               <Badge variant="secondary" className="font-mono text-xs font-medium bg-muted text-muted-foreground px-2 py-0.5 rounded-md">
//                 {totalCount} total
//               </Badge>
//             </h1>
//             <p className="text-muted-foreground mt-1 text-xs sm:text-sm">
//               Manage incoming donations, review allocations, and process receipts.
//             </p>
//           </div>

//           <div className="flex items-center gap-2 shrink-0">
//             <Button
//               onClick={() => navigate("/dashboard/donations/new")}
//               className="h-11 lg:h-9 px-3.5 lg:px-4 rounded-xl lg:rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 hover:opacity-90 active:opacity-80 text-xs font-medium shadow-sm"
//             >
//               <Plus className="w-4 h-4 lg:w-3.5 lg:h-3.5 lg:mr-1.5" />
//               <span className="hidden sm:inline">New Donation</span>
//               <span className="sr-only sm:hidden">New Donation</span>
//             </Button>

//             <div className="hidden xl:flex items-center gap-2">
//               <Button variant="ghost" size="sm" onClick={toggleInsights} className="h-9 px-3 text-xs text-muted-foreground hover:text-foreground">
//                 {showInsights ? <ChevronUp className="w-4 h-4 mr-1.5" /> : <ChevronDown className="w-4 h-4 mr-1.5" />}
//                 {showInsights ? "Hide Metrics" : "Show Metrics"}
//               </Button>
//               <Button variant="outline" size="sm" onClick={() => handleOpenExportStudio(sortedDonations, "executive-ledger")} className="h-9 px-3 rounded-lg border-border hover:bg-muted/50 text-xs font-medium">
//                 <Download className="w-3.5 h-3.5 mr-1.5 text-[#0D9488]" />
//                 Export Ledger & Proofs
//               </Button>
//             </div>

//             <DropdownMenu>
//               <DropdownMenuTrigger asChild className="xl:hidden">
//                 <Button variant="outline" aria-label="More actions" className="h-11 w-11 p-0 rounded-xl border-border hover:bg-muted/50 active:bg-muted">
//                   <MoreHorizontal className="w-4 h-4 text-muted-foreground" />
//                 </Button>
//               </DropdownMenuTrigger>
//               <DropdownMenuContent align="end" className="w-56 rounded-xl shadow-xl border-border/40 p-1">
//                 <DropdownMenuLabel className="text-[11px] uppercase tracking-wider text-muted-foreground">Donations</DropdownMenuLabel>
//                 <DropdownMenuItem onClick={() => handleOpenExportStudio(sortedDonations, "executive-ledger")} className="rounded-lg cursor-pointer min-h-[44px]">
//                   <Download className="mr-2 h-4 w-4 text-[#0D9488]" /> Export Ledger & Proofs
//                 </DropdownMenuItem>
//                 <DropdownMenuSeparator className="bg-border/40 my-1" />
//                 <DropdownMenuItem onClick={() => { setSelectionMode((v) => !v); if (selectionMode) setSelectedIds(new Set()); }} className="rounded-lg cursor-pointer min-h-[44px] lg:hidden">
//                   <ListChecks className="mr-2 h-4 w-4 opacity-70" /> {selectionMode ? "Exit selection" : "Select donations"}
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
//           <div className="overflow-hidden min-h-0 rounded-2xl">
//             {isInsightsMounted && (
//               <div className="relative pt-1 lg:pt-2 min-w-0 w-full rounded-2xl">
//                 <div className="pointer-events-none absolute right-0 top-1 lg:top-2 bottom-0 w-12 sm:w-16 bg-gradient-to-l from-background via-background/60 to-transparent z-10 rounded-r-2xl lg:hidden" />
//                 <div
//                   ref={ribbonRef}
//                   role="group"
//                   aria-label="Donation metrics"
//                   className="flex overflow-x-auto items-stretch snap-x snap-mandatory rounded-2xl border border-border/80 dark:border-white/10 bg-card/90 dark:bg-[#090d16]/95 backdrop-blur-xl shadow-sm dark:shadow-[0_15px_40px_-10px_rgba(0,0,0,0.5)] w-full [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
//                 >
//                   {/* 1. Total Raised (Clickable GSAP Flip Trigger) */}
//                   <div className="ribbon-placeholder-flip ribbon-segment group/segment relative flex snap-start items-center justify-between px-6 py-4 min-w-[300px] sm:min-w-[320px] shrink-0 xl:shrink xl:flex-1 rounded-l-2xl exclude-stagger">
//                     {!isChartExpanded && (
//                       <div
//                         data-flip-id="total-raised-flip"
//                         onClick={toggleChartExpansion}
//                         className="absolute inset-0 z-10 flex items-center justify-between px-6 py-4 cursor-pointer hover:bg-muted/50 dark:hover:bg-white/5 transition-colors rounded-l-2xl overflow-hidden"
//                       >
//                         <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/10 via-transparent to-transparent opacity-0 group-hover/segment:opacity-100 transition-opacity duration-700 pointer-events-none" />
//                         <div ref={triggerContentRef} className="relative z-10 w-full flex items-center justify-between min-w-0">
//                           <div className="transition-transform duration-500 ease-out group-hover/segment:translate-x-1 min-w-0">
//                             <div className="text-[10px] uppercase tracking-widest text-emerald-600 dark:text-emerald-400 font-bold mb-1.5 flex items-center gap-1.5 whitespace-nowrap">
//                               <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse group-hover/segment:shadow-[0_0_8px_2px_rgba(16,185,129,0.5)] transition-shadow" />
//                               Total Raised
//                             </div>
//                             <div className="flex items-baseline gap-1.5 whitespace-nowrap">
//                               {isOverviewLoading || stats.totalAmount === null ? (
//                                 <Skeleton className="h-7 w-28 rounded-lg bg-muted-foreground/20" />
//                               ) : (
//                                 <span className="font-extrabold tabular-nums text-foreground leading-none tracking-tight transition-all duration-500 ease-out group-hover/segment:drop-shadow-[0_0_12px_rgba(16,185,129,0.25)] text-xl sm:text-2xl whitespace-nowrap inline-flex items-baseline gap-1">
//                                   <span className="text-xs sm:text-sm font-bold text-emerald-600 dark:text-emerald-400 tracking-wider uppercase shrink-0">
//                                     ETB
//                                   </span>
//                                   <span className="tabular-nums">
//                                     {formatCompactCurrency(stats.totalAmount, "").trim()}
//                                   </span>
//                                 </span>
//                               )}
//                             </div>
//                           </div>
//                           <div className="relative z-10 shrink-0 ml-3 sm:ml-4">
//                             <DonationSparkline data={sparklineData} />
//                           </div>
//                         </div>
//                       </div>
//                     )}
//                   </div>

//                   <div className="w-px bg-border/60 dark:bg-white/10 my-3 shrink-0" />

//                   {/* 2. Monthly Velocity */}
//                   <div className="ribbon-segment group/segment relative flex snap-start flex-col justify-center px-6 py-4 min-w-[220px] shrink-0 xl:shrink xl:flex-1 transition-colors hover:bg-muted/50 dark:hover:bg-white/5">
//                     <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold mb-1.5 whitespace-nowrap">Monthly Velocity</div>
//                     <div className="flex items-end gap-2.5 whitespace-nowrap">
//                       {isOverviewLoading || stats.monthlyAmount === null ? (
//                         <Skeleton className="h-6 w-24 rounded-lg bg-muted-foreground/20" />
//                       ) : (
//                         <>
//                           <span className="text-xl font-bold tabular-nums text-foreground leading-none whitespace-nowrap">
//                             {formatCompactCurrency(stats.monthlyAmount, "ETB")}
//                           </span>
//                           <span className={cn(
//                             "text-xs font-medium px-1.5 py-0.5 rounded flex items-center mb-0.5 border whitespace-nowrap shrink-0",
//                             stats.raisedChange >= 0
//                               ? "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20"
//                               : "text-rose-600 dark:text-rose-400 bg-rose-500/10 border-rose-500/20"
//                           )}>
//                             {stats.raisedChange >= 0 ? <ChevronUp className="w-3 h-3 mr-0.5" /> : <ChevronDown className="w-3 h-3 mr-0.5" />}
//                             {Math.abs(stats.raisedChange)}%
//                           </span>
//                         </>
//                       )}
//                     </div>
//                   </div>

//                   <div className="w-px bg-border/60 dark:bg-white/10 my-3 shrink-0" />

//                   {/* 3. Transactions */}
//                   <div className="ribbon-segment group/segment relative flex snap-start items-center gap-4 px-6 py-4 min-w-[200px] shrink-0 xl:shrink xl:flex-1 transition-colors hover:bg-muted/50 dark:hover:bg-white/5">
//                     <div className="w-10 h-10 rounded-xl bg-muted/60 dark:bg-white/5 border border-border/60 dark:border-white/10 flex items-center justify-center text-foreground/70 group-hover/segment:text-foreground transition-colors shadow-sm">
//                       <Activity className="w-5 h-5" />
//                     </div>
//                     <div>
//                       <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold mb-1">Transactions</div>
//                       {isOverviewLoading ? (
//                         <Skeleton className="h-5 w-12 rounded bg-muted-foreground/20 mt-1" />
//                       ) : (
//                         <div className="text-lg font-bold tabular-nums text-foreground leading-none">{stats.totalCount}</div>
//                       )}
//                     </div>
//                   </div>

//                   <div className="w-px bg-border/60 dark:bg-white/10 my-3 shrink-0" />

//                   {/* 4. Recurring Active */}
//                   <div className="ribbon-segment group/segment relative flex snap-start items-center gap-4 px-6 py-4 min-w-[200px] shrink-0 xl:shrink xl:flex-1 transition-colors hover:bg-muted/50 dark:hover:bg-white/5 rounded-r-2xl">
//                     <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-600 dark:text-purple-400 group-hover/segment:scale-110 transition-transform duration-500 shadow-sm">
//                       <RotateCcw className="w-5 h-5" />
//                     </div>
//                     <div>
//                       <div className="text-[10px] uppercase tracking-widest text-purple-600/80 dark:text-purple-400/70 font-semibold mb-1">Recurring Active</div>
//                       {isOverviewLoading ? (
//                         <Skeleton className="h-5 w-12 rounded bg-muted-foreground/20 mt-1" />
//                       ) : (
//                         <div className="text-lg font-bold tabular-nums text-foreground leading-none">{stats.recurringCount}</div>
//                       )}
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             )}
//           </div>
//         </div>

//         {/* ── TOOLBAR ── */}
//         <div className="flex items-center gap-2 lg:gap-3 pt-1 pb-3 border-b border-border/40">
//           <div className="relative group flex-1 lg:max-w-xs">
//             <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-emerald-500 transition-colors pointer-events-none" />
//             <Input
//               placeholder="Search by reference, name..."
//               value={filters.search}
//               onChange={handleSearch}
//               className="pl-9 h-11 lg:h-9 bg-muted/30 lg:bg-transparent border-transparent hover:bg-muted/40 focus:bg-background focus:border-emerald-500/30 focus:ring-4 focus:ring-emerald-500/10 shadow-none rounded-xl lg:rounded-lg text-sm transition-all"
//             />
//           </div>

//           <Button variant="outline" onClick={() => setShowFilterSheet(true)} className="lg:hidden relative h-11 shrink-0 gap-2 rounded-xl border-border px-3.5 text-xs font-medium active:bg-muted">
//             <SlidersHorizontal className="w-4 h-4 text-muted-foreground" /> Filters
//             {activeFilterCount > 0 && <span className="ml-0.5 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-emerald-500 px-1.5 text-[10px] font-bold tabular-nums text-white">{activeFilterCount}</span>}
//           </Button>
//           <Button variant={selectionMode ? "default" : "outline"} onClick={() => { setSelectionMode((v) => !v); if (selectionMode) setSelectedIds(new Set()); }} className={cn("lg:hidden h-11 w-11 shrink-0 p-0 rounded-xl active:bg-muted", !selectionMode && "border-border")}>
//             <ListChecks className="w-4 h-4" />
//           </Button>

//           <div className="hidden lg:flex flex-1 items-center gap-3">
//             <div className="h-4 w-px bg-border mx-1" />
            
//             <Select value={filters.status || "all"} onValueChange={(val) => handleFilterChange("status", val)}>
//               <SelectTrigger className="h-9 w-auto gap-2 border-transparent hover:bg-muted/40 bg-transparent shadow-none px-3 focus:ring-0 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
//                 <CheckCircle2 className="w-3.5 h-3.5 opacity-70" /> <span>Status</span>
//               </SelectTrigger>
//               <SelectContent className="rounded-xl shadow-lg border-border/40">
//                 <SelectItem value="all">All Statuses</SelectItem>
//                 <SelectItem value="completed">Completed</SelectItem>
//                 <SelectItem value="pending">Pending</SelectItem>
//                 <SelectItem value="failed">Failed</SelectItem>
//                 <SelectItem value="deleted">Deleted Only</SelectItem>
//               </SelectContent>
//             </Select>

//             <Popover open={rangeOpen} onOpenChange={setRangeOpen}>
//               <PopoverTrigger asChild>
//                 <Button variant="ghost" size="sm" className="h-9 px-3 text-muted-foreground hover:text-foreground hover:bg-muted/40 rounded-lg text-sm font-medium">
//                   <Calendar className="w-3.5 h-3.5 mr-2" />
//                   {dateRange?.from ? (
//                     dateRange.to ? `${format(dateRange.from, "LLL dd, y")} - ${format(dateRange.to, "LLL dd, y")}` : format(dateRange.from, "LLL dd, y")
//                   ) : <span>Pick a date range</span>}
//                 </Button>
//               </PopoverTrigger>
//               <PopoverContent align="start" className="w-auto p-3.5 rounded-2xl shadow-2xl border border-border/60 z-50">
//                 <div className="mb-3 flex flex-wrap gap-1.5 pb-3 border-b border-border/40">
//                   {presets.map((preset) => (
//                     <button
//                       key={preset.key}
//                       onClick={() => applyPreset(preset.from, preset.to)}
//                       className={cn("inline-flex h-7 items-center rounded-full px-3 text-xs font-medium", isPresetActive(preset.from, preset.to) ? "bg-emerald-500 text-white" : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground")}
//                     >
//                       {preset.label}
//                     </button>
//                   ))}
//                 </div>
//                 <CalendarPicker mode="range" selected={dateRange} onSelect={(range) => {
//                   setDateRange(range);
//                   setFilters(prev => ({ ...prev, startDate: range?.from ? format(range.from, "yyyy-MM-dd") : undefined, endDate: range?.to ? format(range.to, "yyyy-MM-dd") : undefined, page: 1 }));
//                   if (range?.from && range?.to) setRangeOpen(false);
//                 }} numberOfMonths={2} className="rounded-xl border border-border/30 bg-card/40 p-2" />
//               </PopoverContent>
//             </Popover>

//             <Popover>
//               <PopoverTrigger asChild>
//                 <Button variant="ghost" size="sm" className="h-9 px-3 text-muted-foreground hover:text-foreground hover:bg-muted/40 rounded-lg ml-auto text-sm font-medium transition-all active:scale-[0.97]">
//                   <SlidersHorizontal className="w-3.5 h-3.5 mr-2" /> More Filters
//                   {extendedFilterCount > 0 && (
//                     <span className="ml-2 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-emerald-500 px-1 text-[10px] font-bold text-white tabular-nums">
//                       {extendedFilterCount}
//                     </span>
//                   )}
//                 </Button>
//               </PopoverTrigger>
//               <PopoverContent
//                 align="end"
//                 side="bottom"
//                 sideOffset={8}
//                 className="w-96 p-4 rounded-2xl shadow-2xl border-border/60 bg-popover/95 backdrop-blur-md max-h-[450px] overflow-y-auto overscroll-contain z-50 [scrollbar-width:thin]"
//               >
//                 <DonationMoreFiltersContent
//                   filters={filters}
//                   onFilterChange={handleFilterChange}
//                   onReset={handleResetFilters}
//                 />
//               </PopoverContent>
//             </Popover>
//           </div>
//         </div>
//       </div>

//       {/* ── RECORD LIST ── */}
//       <div
//         className={cn(
//           "flex-1 min-h-0 flex flex-col px-4 sm:px-6 lg:px-8 pb-4 w-full min-w-0",
//           selectedIds.size > 0 && isCardView && "pb-[calc(6.5rem+env(safe-area-inset-bottom))]"
//         )}
//         onClick={() => setContextMenuDonation(null)}
//       >
//         {/* {isCardView ? (
//           <div className="relative flex-1 min-h-0 flex flex-col w-full min-w-0">
//             <div
//               data-lenis-prevent
//               onScroll={(e) => {
//                 setIsScrolled(e.currentTarget.scrollTop > 10);
//                 checkScrollNearBottom(e.currentTarget);
//               }}
//               className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden rounded-t-2xl flex flex-col gap-3.5 pb-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden w-full min-w-0"
//             > */}
//             {isCardView ? (
//           <div className="relative flex-1 min-h-0 flex flex-col w-full min-w-0">
//             <div
//               ref={tableBodyRef}
//               data-lenis-prevent
//               onScroll={handleTableScroll}
//               className="relative [overflow-anchor:none] flex-1 min-h-0 overflow-y-auto overflow-x-hidden rounded-t-2xl flex flex-col gap-3.5 pb-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden w-full min-w-0"
//             >
//               {selectionMode && (
//                 <div
//                   className={cn(
//                     "sticky top-0 z-30 isolate [transform:translateZ(0)] flex items-center justify-between gap-3 px-3.5 py-2 mb-1 transition-all duration-300",
//                     isScrolled
//                       ? "bg-background/60 dark:bg-background/60 backdrop-blur-xl border border-white/20 dark:border-white/10 shadow-lg rounded-2xl"
//                       : "bg-muted/30 border border-border/40 rounded-2xl"
//                   )}
//                 >
//                   <label className="flex flex-1 items-center gap-3 text-xs font-medium text-foreground cursor-pointer select-none">
//                     <Checkbox
//                       checked={allSelected}
//                       onCheckedChange={toggleSelectAll}
//                       className="h-5 w-5 border-muted-foreground/40 data-[state=checked]:bg-primary data-[state=checked]:border-primary"
//                     />
//                     <span>{allSelected ? "Deselect all" : "Select all"}</span>
//                     <span className="text-muted-foreground tabular-nums font-semibold">({sortedDonations.length})</span>
//                   </label>
//                   <Button
//                     variant="ghost"
//                     onClick={() => setSortOrder(p => p === "asc" ? "desc" : "asc")}
//                     className="h-10 gap-1.5 rounded-xl px-3 text-xs font-medium text-muted-foreground hover:text-foreground active:bg-muted"
//                   >
//                     {sortOrder === "desc" ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
//                     {sortOrder === "desc" ? "Newest" : "Oldest"}
//                   </Button>
//                 </div>
//               )}

//               {!selectionMode && sortedDonations.length > 0 && (
//                 <div
//                   className={cn(
//                     "sticky top-0 z-30 isolate [transform:translateZ(0)] flex items-center justify-between gap-2 px-2.5 py-1 mb-1 transition-all duration-300",
//                     isScrolled
//                       ? "bg-background/60 dark:bg-background/60 backdrop-blur-xl border border-white/20 dark:border-white/10 shadow-lg px-3.5 py-2 rounded-2xl"
//                       : "bg-transparent border border-transparent py-1 px-2.5 rounded-2xl"
//                   )}
//                 >
//                   <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
//                     {sortedDonations.length} shown
//                   </span>
//                   <Button
//                     variant="ghost"
//                     onClick={() => setSortOrder(p => p === "asc" ? "desc" : "asc")}
//                     className="h-10 gap-1.5 rounded-xl px-3 text-xs font-medium text-muted-foreground hover:text-foreground active:bg-muted"
//                   >
//                     {sortOrder === "desc" ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
//                     {sortOrder === "desc" ? "Newest" : "Oldest"}
//                   </Button>
//                 </div>
//               )}

//               <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4 w-full min-w-0">
//                 {isInitialLoading ? (
//                   Array.from({ length: 6 }).map((_, i) => (
//                     <div key={i} className="rounded-2xl border border-border/40 bg-card/40 p-4 sm:p-5 space-y-3">
//                       <div className="flex items-start gap-3">
//                         <Skeleton className="h-9 w-9 rounded-xl" />
//                         <div className="flex-1 space-y-2">
//                           <Skeleton className="h-4 w-2/3" />
//                           <Skeleton className="h-3 w-1/2" />
//                         </div>
//                       </div>
//                       <div className="flex gap-1.5">
//                         <Skeleton className="h-6 w-20 rounded-full" />
//                         <Skeleton className="h-6 w-16 rounded-full" />
//                       </div>
//                     </div>
//                   ))
//                 ) : sortedDonations.length === 0 ? (
//                   <div className="py-16 text-center col-span-full" ref={emptyStateRef}>
//                     <div className="empty-icon mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-muted/50 border border-border/40 shadow-sm">
//                       <Search className="h-6 w-6 text-muted-foreground/60" />
//                     </div>
//                     <p className="text-sm font-semibold">No donations found</p>
//                   </div>
//                 ) : (
//                   <>
//                     {sortedDonations.map((d: any, idx: number) => (
//                       <React.Fragment key={d._id}>
//                         {/* {paginationMode === "stream" && idx > 0 && idx % limit === 0 && (
//                           <div className="col-span-full">
//                             <StreamPageWaymarker
//                               page={Math.floor(idx / limit) + 1}
//                               limit={limit}
//                               total={totalCount}
//                               resourceName="Donations"
//                             />
//                           </div>
//                         )} */}
//                         {paginationMode === "stream" && pageStartAt.has(idx) && (
//                           <StreamPageWaymarker
//                             page={pageStartAt.get(idx)!}
//                             limit={limit}
//                             total={totalCount}
//                             resourceName="Donations"
//                           />
//                         )}
//                         <DonationRecord
//                           donation={d}
//                           t={t}
//                           isCardView
//                           columns={columns}
//                           gridTemplate={gridTemplate}
//                           columnTier={columnTier}
//                           hasHover={hasHover}
//                           selectionMode={selectionMode}
//                           isSelected={selectedIds.has(d._id)}
//                           isContextTarget={contextMenuDonation?._id === d._id}
//                           actions={actionsByDonation.get(d._id) || []}
//                           onOpen={handleOpenDonation}
//                           onToggleSelect={toggleSelect}
//                           onContextRequest={handleContextRequest}
//                         />
//                       </React.Fragment>
//                     ))}
//                   </>
//                 )}
//               </div>

//               {/* Hold-to-Load Circular Sentinel for Stream Pagination */}
//               {/* {paginationMode === "stream" && totalPages > 1 && (
//                 <HoldToLoadSentinel
//                   // activePage={activePage}
//                   activePage={maxLoadedPage}
//                   totalPages={totalPages}
//                   totalCount={totalCount}
//                   resourceName="donations"
//                   isLoadingMore={isLoadingMore || (isFetching && donations.length > 0)}
//                   onLoadMore={handleLoadMore}
//                   scrollContainerRef={tableBodyRef}
//                 />
//               )} */}
//               {paginationMode === "stream" && totalPages > 1 && (
//                 <div key={maxLoadedPage} ref={sentinelSlotRef}>
//                   <HoldToLoadSentinel
//                     activePage={maxLoadedPage}
//                     totalPages={totalPages}
//                     totalCount={totalCount}
//                     resourceName="donations"
//                     isLoadingMore={isLoadingMore || (isFetching && donations.length > 0)}
//                     onLoadMore={handleLoadMore}
//                     scrollContainerRef={tableBodyRef}
//                   />
//                 </div>
//               )}
//               {exitingSentinelEl}

//             </div>
//           </div>
//         ) : (
//           <div className={cn("w-full flex flex-col border border-border/40 rounded-2xl bg-card/30 shadow-sm overflow-hidden relative transition-[height,min-height] duration-500 ease-in-out mb-2", isAccordionOpen ? "h-[calc(100vh-23.5rem)] min-h-[360px]" : "h-[calc(100vh-17.5rem)] min-h-[480px]")}>
//             <div
//               style={{ gridTemplateColumns: gridTemplate, clipPath: "inset(0 round 1rem 1rem 0 0)" }}
//               className={cn(
//                 "absolute top-0 left-0 right-0 grid items-center gap-4 py-3.5 px-5 text-[13px] font-semibold text-muted-foreground uppercase tracking-wider select-none z-20 transition-all duration-300 rounded-t-2xl",
//                 isScrolled
//                   ? "bg-background/60 backdrop-blur-xl border-b border-border/60 shadow-sm"
//                   : "bg-card/25 backdrop-blur-md border-b border-transparent shadow-none"
//               )}
//             >
//               <div className="flex items-center justify-center">
//                 <Checkbox
//                   checked={allSelected}
//                   onCheckedChange={toggleSelectAll}
//                   aria-label="Select all donations"
//                   className="border-muted-foreground/30 data-[state=checked]:bg-primary data-[state=checked]:border-primary"
//                 />
//               </div>
//               {columns.includes("reference") && <div>Reference</div>}
//               {columns.includes("donor") && (
//                 <div
//                   onClick={() => { setSortField("donor"); setSortOrder(p => sortField === "donor" && p === "asc" ? "desc" : "asc"); }}
//                   className="flex items-center gap-1.5 cursor-pointer hover:text-foreground transition-colors"
//                 >
//                   <span>Donor</span>
//                   <div className="flex flex-col ml-0.5">
//                     <ChevronUp className={cn("w-3 h-3 -mb-1", sortField === "donor" && sortOrder === "asc" ? "opacity-100 text-primary font-bold" : "opacity-30")} />
//                     <ChevronDown className={cn("w-3 h-3", sortField === "donor" && sortOrder === "desc" ? "opacity-100 text-primary font-bold" : "opacity-30")} />
//                   </div>
//                 </div>
//               )}
//               {columns.includes("amount") && <div>Amount</div>}
//               {columns.includes("type") && <div>Type & Status</div>}
//               {columns.includes("date") && (
//                 <div
//                   onClick={() => { setSortField("date"); setSortOrder(p => sortField === "date" && p === "asc" ? "desc" : "asc"); }}
//                   className="flex items-center gap-1.5 cursor-pointer hover:text-foreground transition-colors"
//                 >
//                   <span>Date</span>
//                   <div className="flex flex-col ml-0.5">
//                     <ChevronUp className={cn("w-3 h-3 -mb-1", sortField === "date" && sortOrder === "asc" ? "opacity-100 text-primary font-bold" : "opacity-30")} />
//                     <ChevronDown className={cn("w-3 h-3", sortField === "date" && sortOrder === "desc" ? "opacity-100 text-primary font-bold" : "opacity-30")} />
//                   </div>
//                 </div>
//               )}
//               {columns.includes("classification") && <div>Classification</div>}
//               {columns.includes("allocated") && <div>Allocated</div>}
//               <div className="text-right">Actions</div>
//             </div>

//             <div
//               className="flex-1 h-full overflow-y-auto overflow-x-hidden [overflow-anchor:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden pt-[48px] relative z-0 [mask-image:linear-gradient(to_bottom,transparent_0px,transparent_6px,black_42px)]"
//               data-lenis-prevent
//               ref={tableBodyRef}
//               onScroll={handleTableScroll}
//               style={{ scrollPaddingTop: 48 }}
//             >
//               <div className="flex flex-col relative z-0">
//                 {isInitialLoading ? (
//                   Array.from({ length: 10 }).map((_, i) => (
//                     <div key={i} style={{ gridTemplateColumns: gridTemplate }} className="grid items-center gap-4 py-3.5 px-5 border-b border-border/10">
//                       <div className="flex justify-center"><Skeleton className="h-4 w-4 rounded" /></div>
//                       {columns.includes("reference") && <Skeleton className="h-5 w-20 rounded" />}
//                       {columns.includes("donor") && <div className="flex items-center gap-2.5"><Skeleton className="h-7 w-7 rounded-full" /><Skeleton className="h-4 w-28 rounded" /></div>}
//                       {columns.includes("amount") && <Skeleton className="h-4 w-16 rounded" />}
//                       {columns.includes("type") && <div className="space-y-1"><Skeleton className="h-4 w-16 rounded-full" /><Skeleton className="h-3 w-14 rounded-full" /></div>}
//                       {columns.includes("date") && <Skeleton className="h-4 w-20 rounded" />}
//                       {columns.includes("classification") && <Skeleton className="h-4 w-20 rounded-full" />}
//                       {columns.includes("allocated") && <Skeleton className="h-4 w-24 rounded" />}
//                       <div className="flex justify-end"><Skeleton className="h-7 w-7 rounded-md" /></div>
//                     </div>
//                   ))
//                 ) : sortedDonations.length === 0 ? (
//                   <div className="py-20 text-center" ref={emptyStateRef}>
//                     <div className="empty-icon w-14 h-14 bg-muted/50 flex items-center justify-center mx-auto mb-5 rounded-2xl"><Search className="w-6 h-6 opacity-60" /></div>
//                     <p className="text-sm font-semibold">No donations found</p>
//                   </div>
//                 ) : (
//                   <>
//                     {sortedDonations.map((d: any, idx: number) => (
//                       <React.Fragment key={d._id}>
//                         {/* {paginationMode === "stream" && idx > 0 && idx % limit === 0 && (
//                           <StreamPageWaymarker
//                             page={Math.floor(idx / limit) + 1}
//                             limit={limit}
//                             total={totalCount}
//                             resourceName="Donations"
//                           />
//                         )} */}
//                         {paginationMode === "stream" && pageStartAt.has(idx) && (
//                           <StreamPageWaymarker
//                             page={pageStartAt.get(idx)!}
//                             limit={limit}
//                             total={totalCount}
//                             resourceName="Donations"
//                           />
//                         )}
//                         <DonationRecord
//                           donation={d}
//                           t={t}
//                           isCardView={false}
//                           columns={columns}
//                           gridTemplate={gridTemplate}
//                           columnTier={columnTier}
//                           hasHover={hasHover}
//                           selectionMode={false}
//                           isSelected={selectedIds.has(d._id)}
//                           isContextTarget={contextMenuDonation?._id === d._id}
//                           actions={actionsByDonation.get(d._id) || []}
//                           onOpen={handleOpenDonation}
//                           onToggleSelect={toggleSelect}
//                           onContextRequest={handleContextRequest}
//                         />
//                       </React.Fragment>
//                     ))}
//                   </>
//                 )}
//               </div>

//               {/* Hold-to-Load Circular Sentinel for Stream Pagination */}
//               {/* {paginationMode === "stream" && totalPages > 1 && (
//                 <HoldToLoadSentinel
//                   // activePage={activePage}
//                   activePage={maxLoadedPage}
//                   totalPages={totalPages}
//                   totalCount={totalCount}
//                   resourceName="donations"
//                   isLoadingMore={isLoadingMore || (isFetching && donations.length > 0)}
//                   onLoadMore={handleLoadMore}
//                   scrollContainerRef={tableBodyRef}
//                 />
//               )} */}
//               {paginationMode === "stream" && totalPages > 1 && (
//                 <div key={maxLoadedPage} ref={sentinelSlotRef}>
//                   <HoldToLoadSentinel
//                     activePage={maxLoadedPage}
//                     totalPages={totalPages}
//                     totalCount={totalCount}
//                     resourceName="donations"
//                     isLoadingMore={isLoadingMore || (isFetching && donations.length > 0)}
//                     onLoadMore={handleLoadMore}
//                     scrollContainerRef={tableBodyRef}
//                   />
//                 </div>
//               )}
//               {exitingSentinelEl}
//             </div>
//           </div>
//         )}
//       </div>

//       {/* ── Kinetic Dial Bead Pagination Controller ── */}
//       {/* {totalPages > 1 && (
//         <KineticDialBead
//           activePage={activePage}
//           totalPages={totalPages}
//           mode={paginationMode}
//           onPageJump={jumpToPage}
//           onModeToggle={() => setPaginationMode(paginationMode === "stream" ? "paged" : "stream")}
//           className={selectedIds.size > 0 ? "mb-16" : ""}
//         />
//       )} */}
//       {/* ── Kinetic Dial Bead Pagination Controller ── */}
//       {(paginationMode === "stream" ? totalPages : effectiveTotalPages) > 1 && (
//         <KineticDialBead
//           activePage={activePage}
//           totalPages={paginationMode === "stream" ? totalPages : effectiveTotalPages}
//           mode={paginationMode}
//           onPageJump={handleDialPageJump}
//           onModeToggle={() => setPaginationMode(paginationMode === "stream" ? "paged" : "stream")}
//           onScrollToTop={handleScrollToTop}
//           className={selectedIds.size > 0 ? "mb-16" : ""}
//         />
//       )}

//       {/* ── BULK ACTION DOCK ── */}
//       {isBulkDockMounted && (
//         <div ref={bulkDockRef} onMouseLeave={hasHover ? () => handleDockMouseLeave(bulkPillRef) : undefined} className={cn("fixed z-[100] bg-background/90 lg:bg-background/75 text-foreground border-border/60 backdrop-blur-xl ring-1 ring-white/10", "shadow-[0_-8px_30px_rgba(0,0,0,0.18)] lg:shadow-[0_20px_50px_rgba(0,0,0,0.25)]", isCardView ? "bottom-0 left-0 right-0 border-t px-3 pt-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] flex flex-col gap-2" : "bottom-6 left-1/2 w-max max-w-[92vw] rounded-full border px-4 py-2 flex items-center gap-2.5")}>
//           {hasHover && !isCardView && <div ref={bulkPillRef} className="absolute bg-muted/80 backdrop-blur-md rounded-full pointer-events-none opacity-0 z-0 shadow-sm border border-border/40" />}
//           {isCardView ? (
//             <>
//               <div className="flex items-center justify-between gap-2">
//                 <span className="rounded-full border border-primary/25 bg-primary/15 px-2.5 py-1 text-xs font-semibold text-primary">{selectedIds.size} selected</span>
//                 <Button variant="ghost" onClick={() => { setSelectedIds(new Set()); setSelectionMode(false); }} className="h-11 w-11 rounded-xl p-0"><X className="h-5 w-5" /></Button>
//               </div>
//               <div className="grid grid-cols-2 gap-2">
//                 <Button onClick={() => {
//                   const selectedList = donations.filter((d: any) => selectedIds.has(d._id));
//                   handleOpenExportStudio(selectedList.length > 0 ? selectedList : sortedDonations, "executive-ledger");
//                 }} className="h-12 flex-col gap-0.5 rounded-xl bg-primary/10 text-primary hover:bg-primary/20 text-[11px]"><Download className="h-4 w-4 text-[#0D9488]" /> Export Proofs</Button>
//                 <Button variant="outline" className="h-12 flex-col gap-0.5 rounded-xl text-[11px]"><Trash2 className="h-4 w-4 text-destructive" /> Delete</Button>
//               </div>
//             </>
//           ) : (
//             <>
//               <span onMouseEnter={() => handleDockMouseLeave(bulkPillRef)} className="relative z-10 text-xs font-semibold px-2.5 py-1 rounded-full bg-primary/15 text-primary border border-primary/25 tabular-nums">{selectedIds.size} selected</span>
//               <div className="h-4 w-px bg-border/60 relative z-10" />
//               <Button size="sm" variant="ghost" onClick={() => {
//                 const selectedList = donations.filter((d: any) => selectedIds.has(d._id));
//                 handleOpenExportStudio(selectedList.length > 0 ? selectedList : sortedDonations, "executive-ledger");
//               }} onMouseEnter={(e) => handleDockItemHover(e, bulkDockRef, bulkPillRef)} className="relative z-10 h-8 text-xs hover:bg-transparent rounded-full font-medium"><Download className="w-3.5 h-3.5 mr-1.5 text-[#0D9488]" /> Export Proofs</Button>
//               <Button size="sm" variant="ghost" onMouseEnter={(e) => handleDockItemHover(e, bulkDockRef, bulkPillRef)} className="relative z-10 h-8 text-xs text-destructive hover:bg-transparent hover:text-destructive rounded-full font-medium"><Trash2 className="w-3.5 h-3.5 mr-1.5" /> Delete</Button>
//               <div className="h-4 w-px bg-border/60 relative z-10" />
//               <Button size="sm" variant="ghost" onClick={() => setSelectedIds(new Set())} onMouseEnter={(e) => handleDockItemHover(e, bulkDockRef, bulkPillRef)} className="relative z-10 h-8 w-8 p-0 rounded-full"><X className="w-4 h-4" /></Button>
//             </>
//           )}
//         </div>
//       )}

//       {/* ── CONTEXT DOCK (DESKTOP) ── */}
//       {isContextDockMounted && displayContextDonation && (
//         <div ref={contextDockRef} onMouseLeave={() => handleDockMouseLeave(contextPillRef)} className="fixed bottom-6 left-1/2 z-[100] bg-background/75 text-foreground px-4 py-2 rounded-full shadow-[0_20px_50px_rgba(0,0,0,0.25)] flex items-center gap-2.5 border border-border/60 backdrop-blur-xl ring-1 ring-white/10 w-max max-w-[92vw]">
//           <div ref={contextPillRef} className="absolute bg-muted/80 backdrop-blur-md rounded-full pointer-events-none opacity-0 z-0 shadow-sm border border-border/40" />
//           <span onMouseEnter={() => handleDockMouseLeave(contextPillRef)} className="relative z-10 text-xs font-semibold px-2.5 py-1 rounded-full bg-primary/15 text-primary border border-primary/25 max-w-[160px] truncate">{getReferenceLabel(displayContextDonation)}</span>
//           <div className="h-4 w-px bg-border/60 relative z-10" />
//           <Button size="sm" variant="ghost" onClick={() => navigate(`/dashboard/donations/${displayContextDonation._id}`)} onMouseEnter={(e) => handleDockItemHover(e, contextDockRef, contextPillRef)} className="relative z-10 h-8 text-xs hover:bg-transparent rounded-full font-medium"><Eye className="w-3.5 h-3.5 mr-1.5 text-blue-500" /> View</Button>
//           <Button size="sm" variant="ghost" onClick={() => navigate(`/dashboard/donations/edit/${displayContextDonation._id}`)} onMouseEnter={(e) => handleDockItemHover(e, contextDockRef, contextPillRef)} className="relative z-10 h-8 text-xs hover:bg-transparent rounded-full font-medium"><Edit2 className="w-3.5 h-3.5 mr-1.5 text-amber-500" /> Edit</Button>
//           <Button size="sm" variant="ghost" onClick={() => handleDelete(displayContextDonation._id)} onMouseEnter={(e) => handleDockItemHover(e, contextDockRef, contextPillRef)} className="relative z-10 h-8 text-xs text-destructive hover:bg-transparent hover:text-destructive rounded-full font-medium"><Trash2 className="w-3.5 h-3.5 mr-1.5" /> Delete</Button>
//           <div className="h-4 w-px bg-border/60 relative z-10" />
//           <Button size="sm" variant="ghost" onClick={() => setContextMenuDonation(null)} onMouseEnter={(e) => handleDockItemHover(e, contextDockRef, contextPillRef)} className="relative z-10 h-8 w-8 p-0 rounded-full"><X className="w-4 h-4" /></Button>
//         </div>
//       )}

//       {/* ── MOBILE CONTEXT SHEET ── */}
//       <Sheet open={showContextSheet} onOpenChange={(open) => { if (!open) setContextMenuDonation(null); }}>
//         <SheetContent side="bottom" className="rounded-t-3xl border-t border-border/60 p-0 pb-[env(safe-area-inset-bottom)] [&>button]:hidden">
//           <SheetHandle onClose={() => setContextMenuDonation(null)} />
//           <SheetHeader className="px-5 pt-5 pb-3 text-left">
//             <SheetTitle className="truncate">{displayContextDonation?.donorName || "Anonymous"}</SheetTitle>
//             <SheetDescription className="text-xs">{getReferenceLabel(displayContextDonation)}</SheetDescription>
//           </SheetHeader>
//           <div className="flex flex-col gap-1 border-t border-border/40 px-3 py-3">
//             {displayContextDonation && (actionsByDonation.get(displayContextDonation._id) || buildActions(displayContextDonation)).map((a) => (
//               <button key={a.key} onClick={() => { a.run(); setContextMenuDonation(null); }} className={cn("flex min-h-[52px] items-center gap-3.5 rounded-xl px-3 text-left text-sm font-medium", a.tone === "destructive" ? "text-destructive active:bg-destructive/10" : "text-foreground active:bg-muted")}>
//                 <span className={cn("flex h-9 w-9 items-center justify-center rounded-xl bg-muted/40", a.tone === "destructive" && "bg-destructive/10 text-destructive")}><a.icon className="h-4 w-4" /></span>
//                 {a.label}
//               </button>
//             ))}
//           </div>
//           <div className="border-t border-border/40 p-3"><Button variant="outline" onClick={() => setContextMenuDonation(null)} className="h-12 w-full rounded-xl">Cancel</Button></div>
//         </SheetContent>
//       </Sheet>

//       {/* ── MOBILE FILTER SHEET ── */}
//       <Sheet open={showFilterSheet} onOpenChange={setShowFilterSheet}>
//         <SheetContent side="bottom" className="rounded-t-3xl border-t border-border/60 p-0 flex flex-col [&>button]:hidden max-h-[88svh]">
//           <SheetHandle onClose={() => setShowFilterSheet(false)} />
//           <SheetHeader className="px-5 pt-5 pb-3 text-left shrink-0">
//             <SheetTitle className="text-base font-bold tracking-tight">Filters</SheetTitle>
//             <SheetDescription className="text-xs">
//               {activeFilterCount > 0 ? `${activeFilterCount} active` : "No filters applied"}
//             </SheetDescription>
//           </SheetHeader>
//           <div className="flex-1 overflow-y-auto px-5 py-3 border-t border-border/40">
//             {/* Status Select */}
//             <div className="space-y-1.5 mb-4">
//               <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
//                 <CheckCircle2 className="w-3.5 h-3.5 text-primary" /> Status
//               </label>
//               <Select value={filters.status || "all"} onValueChange={(val) => handleFilterChange("status", val)}>
//                 <SelectTrigger className="h-10 rounded-xl bg-muted/20 border-border/60 text-xs"><SelectValue placeholder="All Statuses" /></SelectTrigger>
//                 <SelectContent className="rounded-xl">
//                   <SelectItem value="all">All Statuses</SelectItem>
//                   <SelectItem value="completed">Completed</SelectItem>
//                   <SelectItem value="pending">Pending</SelectItem>
//                   <SelectItem value="failed">Failed</SelectItem>
//                   <SelectItem value="deleted">Deleted Only</SelectItem>
//                 </SelectContent>
//               </Select>
//             </div>

//             {/* Extended Filters Content */}
//             <DonationMoreFiltersContent
//               filters={filters}
//               onFilterChange={handleFilterChange}
//               onReset={handleResetFilters}
//               onClose={() => setShowFilterSheet(false)}
//             />
//           </div>
//         </SheetContent>
//       </Sheet>

//       {/* ── EXPANDED OVERLAY BACKDROP & MODAL ── */}
//       <div 
//         ref={expandedOverlayRef}
//         className={`fixed inset-0 bg-background/80 dark:bg-black/80 backdrop-blur-md z-[150] opacity-0 invisible ${isChartExpanded ? '!visible pointer-events-auto' : 'pointer-events-none'}`}
//         onClick={toggleChartExpansion}
//       />

//       {/* ── EXPANDED MODAL (Root Level with True Viewport Centering) ── */}
//       {isChartExpanded && (
//         <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-6 md:p-8 pointer-events-none">
//           <div 
//             data-flip-id="total-raised-flip"
//             className="expanded-modal-flip relative w-full max-w-5xl h-[80vh] sm:h-[70vh] bg-card text-card-foreground border border-border/80 rounded-3xl shadow-2xl flex flex-col pointer-events-auto overflow-hidden"
//           >
//             <div ref={chartContentRef} className="flex flex-col w-full h-full opacity-0 overflow-y-auto sm:overflow-hidden">
//               <div className="relative z-10 p-5 sm:p-8 pb-4 flex flex-col sm:flex-row justify-between items-start gap-4 border-b border-border/40 shrink-0 bg-card">
//                 <div className="pr-10 sm:pr-0">
//                   <div className="text-[10px] uppercase tracking-widest text-emerald-600 dark:text-emerald-400 font-bold mb-1.5 flex items-center gap-1.5">
//                     <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
//                     Total Raised
//                   </div>
//                   <div className="flex items-baseline gap-1 flex-wrap">
//                     <span className="font-extrabold tabular-nums text-foreground leading-none tracking-tight text-3xl sm:text-4xl">
//                       {isOverviewLoading || stats.totalAmount === null ? (
//                         <Skeleton className="h-9 w-44 rounded-lg bg-muted-foreground/20" />
//                       ) : (
//                         formatCurrency(stats.totalAmount)
//                       )}
//                     </span>
//                     <span className="text-sm text-muted-foreground font-semibold ml-2">all time</span>
//                   </div>
//                   <div ref={periodSumRef} className="text-xs text-muted-foreground font-medium mt-2 opacity-0">
//                     <span className="text-foreground font-bold">{formatCurrency(computedPeriodTotal)}</span> raised in {timeRange === 'Total' ? 'all recorded periods' : `the last ${timeRange}`}
//                   </div>
//                 </div>
                
//                 <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
//                   <div className="flex flex-wrap bg-muted/60 dark:bg-muted/40 p-1 rounded-xl border border-border/50 max-w-full">
//                     {(['1M', '3M', '6M', '1Y', 'Total'] as const).map((range) => (
//                       <button
//                         key={range}
//                         onClick={(e) => { e.stopPropagation(); setTimeRange(range); }}
//                         className={cn(
//                           "px-3 sm:px-4 py-1.5 text-xs font-bold rounded-lg transition-all duration-300 shrink-0",
//                           timeRange === range
//                             ? "bg-background text-foreground shadow-sm ring-1 ring-border/50"
//                             : "text-muted-foreground hover:text-foreground"
//                         )}
//                       >
//                         {range}
//                       </button>
//                     ))}
//                   </div>
//                   <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); toggleChartExpansion(); }} className="absolute top-4 right-4 sm:relative sm:top-0 sm:right-0 shrink-0 rounded-full hover:bg-muted text-muted-foreground bg-background/50 border border-border/30">
//                     <X className="w-5 h-5" />
//                   </Button>
//                 </div>
//               </div>

//               <div className="flex-1 w-full relative p-4 sm:p-8 bg-card flex flex-col justify-center min-h-[300px] sm:min-h-[380px]">
//                 <div className="absolute inset-0 bg-gradient-to-b from-transparent to-background/50 pointer-events-none" />
//                 {isTrendsLoading ? (
//                   <div className="w-full h-[300px] sm:h-[360px] flex items-center justify-center">
//                     <div className="flex flex-col items-center gap-3 text-muted-foreground">
//                       <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
//                       <p className="text-xs font-medium">Loading trend data...</p>
//                     </div>
//                   </div>
//                 ) : (
//                   <div className="w-full h-[300px] sm:h-[360px] min-h-[280px]">
//                     <ResponsiveContainer width="100%" height="100%">
//                       <AreaChart data={activeChartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
//                         <defs>
//                           <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
//                             <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
//                             <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
//                           </linearGradient>
//                           <linearGradient id="colorInKind" x1="0" y1="0" x2="0" y2="1">
//                             <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
//                             <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
//                           </linearGradient>
//                         </defs>
//                         <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" className="opacity-10" />
//                         <XAxis 
//                           dataKey="name" 
//                           axisLine={false} 
//                           tickLine={false} 
//                           tick={{ fill: 'currentColor', opacity: 0.6, fontSize: 12 }} 
//                           dy={10}
//                         />
//                         <YAxis 
//                           width={75}
//                           axisLine={false} 
//                           tickLine={false} 
//                           tick={{ fill: 'currentColor', opacity: 0.6, fontSize: 12 }}
//                           tickFormatter={(value) => formatCompactCurrency(value, "ETB")}
//                         />
//                         <Tooltip 
//                           content={<CustomTooltip />}
//                           cursor={{ stroke: 'currentColor', strokeWidth: 1, strokeDasharray: '4 4', opacity: 0.2 }}
//                         />
//                         <Area type="monotone" dataKey="amount" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorAmount)" isAnimationActive={true} animationDuration={800} animationEasing="ease-in-out" />
//                         <Area type="monotone" dataKey="inKind" stroke="#8b5cf6" strokeWidth={2} fillOpacity={1} fill="url(#colorInKind)" isAnimationActive={true} animationDuration={800} animationEasing="ease-in-out" />
//                       </AreaChart>
//                     </ResponsiveContainer>
//                   </div>
//                 )}
//               </div>

//               {/* Hold-to-Load Circular Sentinel for Stream Pagination */}
//               {/* {paginationMode === "stream" && totalPages > 1 && (
//                 <HoldToLoadSentinel
//                   activePage={activePage}
//                   totalPages={totalPages}
//                   totalCount={totalCount}
//                   resourceName="donations"
//                   isLoadingMore={isLoadingMore || (isFetching && donations.length > 0)}
//                   onLoadMore={handleLoadMore}
//                   scrollContainerRef={tableBodyRef}
//                 />
//               )} */}
//             </div>
//           </div>
//         </div>
//       )}

//       {/* Legal Proof & Export Studio */}
//       <DonationExportStudio
//         open={exportStudioOpen}
//         onOpenChange={setExportStudioOpen}
//         donations={selectedExportDonations.length > 0 ? selectedExportDonations : (sortedDonations.length > 0 ? sortedDonations : donations)}
//         initialDocumentType={exportStudioMode}
//         contextTitle={
//           exportStudioMode === "single-receipt"
//             ? "Single Donation Tax Proof"
//             : `Certified Audit Ledger (${selectedExportDonations.length > 0 ? selectedExportDonations.length : (sortedDonations.length || donations.length)} records)`
//         }
//       />
//     </div>
//   );
// };

// export default Donations2;

// import React, { useState, useMemo, useRef, useLayoutEffect, useEffect, useCallback, useSyncExternalStore } from "react";
// import { useNavigate } from "react-router-dom";
// import { useTranslation } from "react-i18next";
// import { useQuery, useQueryClient } from "@tanstack/react-query";
// import gsap from "gsap";
// import { Flip } from "gsap/Flip";

// gsap.registerPlugin(Flip);
// import {
//   Search, Plus, Filter, MoreHorizontal, ChevronDown, ChevronUp, ChevronLeft, ChevronRight, ArrowUpDown,
//   Download, DollarSign, User, Clock, Trash2, Eye, Edit2, Calendar, CheckCircle2,
//   AlertCircle, ShieldCheck, X, SlidersHorizontal, RotateCcw, Heart, Tag, Baby, Accessibility, Home, Layers, Globe, Activity, RotateCcw as RotateCcwIcon, Zap, CheckCircle, ListChecks, CalendarDays, Loader2
// } from "lucide-react";
// import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

// import { donationApi, dashboardApi } from "@/services/api.service";
// import { DonationFilters, Donation } from "@/types/api";
// import { formatCompactCurrency } from "@/utils/currencyFormat";
// import { useHybridPaginationState } from "@/hooks/useHybridPagination";
// import { StreamPageWaymarker } from "@/components/dashboard/pagination/StreamPageWaymarker";
// import { KineticDialBead } from "@/components/dashboard/pagination/KineticDialBead";
// import { HoldToLoadSentinel } from "@/components/dashboard/pagination/HoldToLoadSentinel";

// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Badge } from "@/components/ui/badge";
// import { Skeleton } from "@/components/ui/skeleton";
// import {
//   DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger, DropdownMenuLabel
// } from "@/components/ui/dropdown-menu";
// import {
//   Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
// } from "@/components/ui/select";
// import {
//   Popover, PopoverContent, PopoverTrigger,
// } from "@/components/ui/popover";
// import {
//   Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle,
// } from "@/components/ui/sheet";
// import { Checkbox } from "@/components/ui/checkbox";
// import { Calendar as CalendarPicker } from "@/components/ui/calendar";
// import type { DateRange } from "react-day-picker";
// import { format, isSameDay, startOfYear, subDays, subMonths } from "date-fns";
// import { DonationExportStudio } from "@/components/dashboard/export/DonationExportStudio";
// import type { DocumentType } from "@/types/export";
// import { useToast } from "@/hooks/use-toast";
// import FamilyClassificationBadge from "@/components/FamilyClassificationBadge";
// import { sidebarCollapsedStore } from "@/lib/sidebarStore";
// import { cn } from "@/lib/utils";
// import { DonationMoreFiltersContent } from "./components/DonationMoreFiltersContent";
// import { countActiveDonationExtendedFilters, matchDonationFilters } from "@/utils/donationFilters";

// type ChartTimeRange = '1M' | '3M' | '6M' | '1Y' | 'Total';

// const chartDataSets: Record<ChartTimeRange, { name: string; amount: number; inKind: number }[]> = {
//   '1M': [
//     { name: 'Week 1', amount: 12000, inKind: 4500 },
//     { name: 'Week 2', amount: 18000, inKind: 5200 },
//     { name: 'Week 3', amount: 15500, inKind: 3800 },
//     { name: 'Week 4', amount: 22400, inKind: 6100 },
//   ],
//   '3M': [
//     { name: 'Month 1', amount: 48000, inKind: 18000 },
//     { name: 'Month 2', amount: 62000, inKind: 21000 },
//     { name: 'Month 3', amount: 75000, inKind: 24500 },
//   ],
//   '6M': [
//     { name: 'M1', amount: 45000, inKind: 16000 },
//     { name: 'M2', amount: 48000, inKind: 18000 },
//     { name: 'M3', amount: 52000, inKind: 19500 },
//     { name: 'M4', amount: 62000, inKind: 21000 },
//     { name: 'M5', amount: 68000, inKind: 22000 },
//     { name: 'M6', amount: 75000, inKind: 24500 },
//   ],
//   '1Y': [
//     { name: 'Jan', amount: 42000, inKind: 15000 },
//     { name: 'Feb', amount: 45000, inKind: 16000 },
//     { name: 'Mar', amount: 48000, inKind: 18000 },
//     { name: 'Apr', amount: 52000, inKind: 19500 },
//     { name: 'May', amount: 58000, inKind: 20000 },
//     { name: 'Jun', amount: 62000, inKind: 21000 },
//     { name: 'Jul', amount: 68000, inKind: 22000 },
//     { name: 'Aug', amount: 75000, inKind: 24500 },
//     { name: 'Sep', amount: 82000, inKind: 26000 },
//     { name: 'Oct', amount: 88000, inKind: 28000 },
//     { name: 'Nov', amount: 95000, inKind: 31000 },
//     { name: 'Dec', amount: 105000, inKind: 35000 },
//   ],
//   'Total': [
//     { name: '2023 Q1', amount: 120000, inKind: 40000 },
//     { name: '2023 Q2', amount: 155000, inKind: 48000 },
//     { name: '2023 Q3', amount: 180000, inKind: 55000 },
//     { name: '2023 Q4', amount: 210000, inKind: 62000 },
//     { name: '2024 Q1', amount: 240000, inKind: 70000 },
//     { name: '2024 Q2', amount: 290000, inKind: 85000 },
//     { name: '2024 Q3', amount: 350000, inKind: 98000 },
//     { name: '2024 Q4', amount: 420000, inKind: 110000 },
//   ]
// };

// /** Extended filters are client-side only, so while any is active we fetch the whole matching set (same ceiling as your exports). */
// const CLIENT_SET_LIMIT = 10000;

// const STATUS_LABELS: Record<string, string> = {
//   completed: "Completed",
//   pending: "Pending",
//   failed: "Failed",
//   deleted: "Deleted Only",
// };

// const CustomTooltip = ({ active, payload, label }: any) => {
//   if (active && payload && payload.length) {
//     return (
//       <div className="bg-background/80 backdrop-blur-xl border border-border/60 p-4 rounded-2xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.5)]">
//         <p className="text-[11px] uppercase tracking-widest text-muted-foreground font-semibold mb-3">{label}</p>
//         <div className="space-y-2">
//           {payload.map((entry: any, index: number) => (
//             <div key={index} className="flex items-center gap-4">
//               <div className="flex items-center gap-2">
//                 <div className="w-2.5 h-2.5 rounded-full shadow-sm" style={{ backgroundColor: entry.color }} />
//                 <span className="text-sm font-medium text-foreground">{entry.name === 'amount' ? 'Monetary' : 'In-Kind'}</span>
//               </div>
//               <span className="text-sm font-bold tabular-nums text-foreground ml-auto">
//                 {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'ETB', maximumFractionDigits: 0 }).format(entry.value)}
//               </span>
//             </div>
//           ))}
//         </div>
//         <div className="h-px bg-border/40 w-full my-3" />
//         <div className="flex items-center justify-between">
//           <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-widest">Total</span>
//           <span className="text-sm font-extrabold tabular-nums text-foreground">
//             {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'ETB', maximumFractionDigits: 0 }).format(payload[0].value + (payload[1]?.value || 0))}
//           </span>
//         </div>
//       </div>
//     );
//   }
//   return null;
// };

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

// function usePrefersReducedMotion(): boolean {
//   return useMediaQuery("(prefers-reduced-motion: reduce)");
// }

// function useDebouncedValue<T>(value: T, delay = 250): T {
//   const [debounced, setDebounced] = useState(value);
//   useEffect(() => {
//     const id = window.setTimeout(() => setDebounced(value), delay);
//     return () => window.clearTimeout(id);
//   }, [value, delay]);
//   return debounced;
// }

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
//         document.removeEventListener("mousemove", onMM);
//         document.removeEventListener("mouseup", onMU);
//       };
//       document.addEventListener("mousemove", onMM);
//       document.addEventListener("mouseup", onMU);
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
//     <div
//       ref={handleRef}
//       className="absolute left-0 top-0 right-0 z-50 flex h-10 w-full cursor-grab items-center justify-center active:cursor-grabbing lg:hidden"
//       aria-hidden="true"
//     >
//       <div className="h-1.5 w-12 rounded-full bg-muted-foreground/20 transition-colors active:bg-muted-foreground/40" />
//     </div>
//   );
// };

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

// // Types & Column Model
// type ColumnKey =
//   | "select"
//   | "reference"
//   | "donor"
//   | "amount"
//   | "type"
//   | "date"
//   | "classification"
//   | "allocated"
//   | "actions";

// const COLUMN_WIDTH: Record<ColumnKey, string> = {
//   select: "44px",
//   reference: "minmax(0, 0.9fr)",
//   donor: "minmax(0, 1.5fr)",
//   amount: "minmax(0, 1fr)",
//   type: "minmax(0, 1.1fr)",
//   date: "minmax(0, 1fr)",
//   classification: "minmax(0, 1.1fr)",
//   allocated: "minmax(0, 1.2fr)",
//   actions: "88px",
// };

// /** tier 1 = lg, tier 2 = xl, tier 3 = 2xl */
// function columnsForTier(tier: number, isSidebarCollapsed: boolean): ColumnKey[] {
//   const cols: ColumnKey[] = ["select"];
//   if (tier >= 3 || (tier === 2 && isSidebarCollapsed)) {
//     cols.push("reference");
//   }
//   cols.push("donor", "amount", "type", "date");
//   if (tier >= 2 || isSidebarCollapsed) {
//     cols.push("classification");
//   }
//   if (tier >= 3) {
//     cols.push("allocated");
//   }
//   cols.push("actions");
//   return cols;
// }

// // Utils
// const formatCurrency = (amount: number) => {
//   return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'ETB', maximumFractionDigits: 0 }).format(amount);
// };

// const getTypeBadge = (type: string) => {
//   const types: Record<string, { label: string; color: string; bg: string }> = {
//     monetary: { label: "Monetary", color: "text-emerald-500", bg: "bg-emerald-500/10 border-emerald-500/20" },
//     in_kind: { label: "In-Kind", color: "text-purple-500", bg: "bg-purple-500/10 border-purple-500/20" },
//     service: { label: "Service", color: "text-blue-500", bg: "bg-blue-500/10 border-blue-500/20" },
//   };
//   const config = types[type] || { label: type, color: "text-slate-500", bg: "bg-slate-500/10 border-slate-500/20" };
//   return (
//     <Badge variant="outline" className={cn("text-[10px] uppercase font-mono px-1.5 py-0", config.color, config.bg)}>
//       {config.label}
//     </Badge>
//   );
// };

// const getStatusBadge = (status: string) => {
//   const statuses: Record<string, { label: string; color: string; bg: string }> = {
//     completed: { label: "Completed", color: "text-emerald-500", bg: "bg-emerald-500/10 border-emerald-500/20" },
//     pending: { label: "Pending", color: "text-amber-500", bg: "bg-amber-500/10 border-amber-500/20" },
//     failed: { label: "Failed", color: "text-destructive", bg: "bg-destructive/10 border-destructive/20" },
//   };
//   const config = statuses[status] || { label: status, color: "text-slate-500", bg: "bg-slate-500/10 border-slate-500/20" };
//   return (
//     <Badge variant="outline" className={cn("text-[10px] uppercase font-mono px-1.5 py-0", config.color, config.bg)}>
//       {config.label}
//     </Badge>
//   );
// };

// const getReferenceLabel = (donation: any) => {
//   if (!donation) return "N/A";
//   if (donation.reference) return donation.reference.substring(0, 8).toUpperCase();
//   return donation._id?.substring(0, 8).toUpperCase() || "N/A";
// };

// type DonationAction = {
//   key: string;
//   label: string;
//   icon: React.ComponentType<{ className?: string }>;
//   tone?: "default" | "primary" | "success" | "destructive";
//   run: () => void;
// };

// const TONE_TEXT: Record<string, string> = {
//   default: "text-foreground",
//   primary: "text-primary",
//   success: "text-emerald-500",
//   destructive: "text-destructive",
// };

// const TONE_ICON: Record<string, string> = {
//   default: "text-muted-foreground",
//   primary: "text-primary",
//   success: "text-emerald-500",
//   destructive: "text-destructive",
// };

// // ─── DONATION RECORD COMPONENT ───
// type DonationRecordProps = {
//   donation: any;
//   t: (key: string) => string;
//   isCardView: boolean;
//   columns: ColumnKey[];
//   gridTemplate: string;
//   columnTier: number;
//   hasHover: boolean;
//   selectionMode: boolean;
//   isSelected: boolean;
//   isContextTarget: boolean;
//   actions: DonationAction[];
//   onOpen: (d: any) => void;
//   onToggleSelect: (id: string) => void;
//   onContextRequest: (d: any) => void;
// };

// const DonationRecord = React.memo(function DonationRecord({
//   donation,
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
// }: DonationRecordProps) {
//   const { handlers: longPressHandlers, consumeLongPress } = useLongPress(
//     () => onContextRequest(donation),
//     { enabled: !hasHover }
//   );

//   const activate = () => {
//     if (consumeLongPress()) return;
//     if (selectionMode) {
//       onToggleSelect(donation._id);
//       return;
//     }
//     onOpen(donation);
//   };

//   const rowActionMenu = (
//     <DropdownMenu modal={false}>
//       <DropdownMenuTrigger asChild>
//         <Button
//           variant="ghost"
//           aria-label={`Actions for donation ${getReferenceLabel(donation)}`}
//           className={cn(
//             "group h-11 w-11 lg:h-8 lg:w-8 p-0 rounded-xl lg:rounded-md border border-transparent",
//             "hover:bg-muted hover:border-border/60 active:bg-muted/90 text-foreground transition-colors shadow-sm",
//             "focus:outline-none focus-visible:outline-none focus:ring-0 focus-visible:ring-0 touch-manipulation select-none active:scale-100",
//             hasHover && "opacity-0 group-hover:opacity-100 focus-visible:opacity-100 data-[state=open]:opacity-100"
//           )}
//         >
//           <MoreHorizontal className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition-colors" />
//         </Button>
//       </DropdownMenuTrigger>
//       <DropdownMenuContent align="end" data-lenis-prevent className="w-56 rounded-xl shadow-xl border-border/40 p-1">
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

//   if (isCardView) {
//     return (
//       <div
//         {...longPressHandlers}
//         onClick={activate}
//         role="button"
//         tabIndex={0}
//         aria-label={`Donation ${getReferenceLabel(donation)} by ${donation.donorName || "Anonymous"}`}
//         aria-pressed={selectionMode ? isSelected : undefined}
//         onKeyDown={(e) => {
//           if (e.key === "Enter" || e.key === " ") { e.preventDefault(); activate(); }
//         }}
//         className={cn(
//           "donation-row group relative isolate [transform:translateZ(0)] flex flex-col gap-3.5 rounded-2xl border p-4 sm:p-5 text-sm z-10 overflow-hidden w-full min-w-0",
//           "bg-background/40 backdrop-blur-xl backdrop-saturate-150 border-white/10 dark:border-white/5 shadow-[0_8px_32px_0_rgba(0,0,0,0.05)] transition-all duration-300",
//           "hover:border-primary/30 hover:shadow-[0_12px_36px_rgba(0,0,0,0.08)]",
//           "active:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
//           "[touch-action:pan-y] [-webkit-touch-callout:none] select-none",
//           (isSelected || isContextTarget) && "bg-primary/10 border-primary/40 ring-1 ring-primary/20",
//           donation.isDeleted && "opacity-75 bg-destructive/5 border-destructive/20"
//         )}
//       >
//         <div className="flex items-start justify-between gap-3 min-w-0 w-full">
//           <div className="flex items-start gap-3 min-w-0 flex-1">
//             {selectionMode ? (
//               <div
//                 className="flex h-11 w-11 -m-1.5 shrink-0 items-center justify-center cursor-pointer"
//                 onClick={(e) => { e.stopPropagation(); onToggleSelect(donation._id); }}
//               >
//                 <Checkbox
//                   checked={isSelected}
//                   aria-label={`Select donation ${getReferenceLabel(donation)}`}
//                   onCheckedChange={() => onToggleSelect(donation._id)}
//                   className="h-5 w-5 border-muted-foreground/40 data-[state=checked]:bg-primary data-[state=checked]:border-primary"
//                 />
//               </div>
//             ) : (
//               <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border/40 bg-muted/30">
//                 <User className="h-4 w-4 text-muted-foreground" />
//               </div>
//             )}
//             <div className="min-w-0 flex-1">
//               <div className="flex items-center gap-2 flex-wrap">
//                 <span className={cn(
//                   "font-semibold truncate max-w-[140px] sm:max-w-[200px]",
//                   donation.isDeleted ? "text-muted-foreground line-through" : "text-foreground"
//                 )}>
//                   {donation.donorName || "Anonymous"}
//                 </span>
//                 {donation.isDeleted && (
//                   <Badge variant="destructive" className="text-[10px] uppercase font-mono px-1.5 py-0 bg-destructive/15 text-destructive border-destructive/30">
//                     Deleted
//                   </Badge>
//                 )}
//                 <span className="shrink-0 font-mono text-[10px] text-muted-foreground bg-muted/60 px-1.5 py-0.5 rounded border border-border/40">
//                   {getReferenceLabel(donation)}
//                 </span>
//               </div>
//               <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
//                 <span className="font-bold text-foreground shrink-0">
//                   {donation.donationType === "monetary" ? formatCurrency(Number(donation.amount || 0)) : "In-Kind"}
//                 </span>
//                 <span aria-hidden="true" className="shrink-0">•</span>
//                 <span className="flex items-center gap-1 shrink-0 tabular-nums">
//                   <Calendar className="h-3 w-3 opacity-70" aria-hidden="true" />
//                   {new Date(donation.receivedAt).toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric" })}
//                 </span>
//               </div>
//             </div>
//           </div>

//           <div className="shrink-0" onClick={(e) => e.stopPropagation()}>
//             {rowActionMenu}
//           </div>
//         </div>

//         <div className="flex flex-wrap items-center gap-1.5 mt-1 pt-3 border-t border-white/10 dark:border-white/5">
//           {getTypeBadge(donation.donationType)}
//           {getStatusBadge(donation.status)}
//           {donation.familyClassification && (
//             <FamilyClassificationBadge classification={donation.familyClassification} t={t} short />
//           )}
//         </div>
//       </div>
//     );
//   }

//   // Desktop Table Row
//   return (
//     <div
//       onClick={activate}
//       onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); onContextRequest(donation); }}
//       style={{ gridTemplateColumns: gridTemplate }}
//       role="row"
//       tabIndex={0}
//       aria-selected={isSelected}
//       className={cn(
//         "donation-row group grid items-center gap-4 py-3.5 px-5 border-b border-border/20 relative z-0 text-sm cursor-pointer",
//         "hover:bg-card hover:-translate-y-[2px] hover:shadow-[0_6px_16px_rgba(0,0,0,0.06)] hover:border-primary/20 hover:z-10 transition-all duration-300 ease-out",
//         (isSelected || isContextTarget) && "bg-primary/5 hover:bg-primary/10 border-primary/30",
//         donation.isDeleted && "opacity-75 bg-destructive/5"
//       )}
//     >
//       <div className="flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
//         <Checkbox
//           checked={isSelected}
//           onCheckedChange={() => onToggleSelect(donation._id)}
//           className={cn(
//             "border-muted-foreground/30 transition-opacity data-[state=checked]:border-primary data-[state=checked]:bg-primary",
//             hasHover && "opacity-0 group-hover:opacity-100 data-[state=checked]:opacity-100 focus-visible:opacity-100"
//           )}
//         />
//       </div>

//       {columns.includes("reference") && (
//         <div>
//           <span className="font-mono text-xs font-semibold text-muted-foreground bg-muted/50 px-2 py-0.5 rounded inline-block border border-border/40">
//             {getReferenceLabel(donation)}
//           </span>
//         </div>
//       )}

//       {columns.includes("donor") && (
//         <div className="flex min-w-0 items-center gap-2.5 pr-2">
//           <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border/40 bg-muted">
//             <User className="h-3.5 w-3.5 text-muted-foreground" />
//           </div>
//           <span className={cn(
//             "block truncate font-medium",
//             donation.isDeleted ? "text-muted-foreground line-through" : "text-foreground"
//           )}>
//             {donation.donorName || "Anonymous"}
//           </span>
//           {donation.isDeleted && (
//             <Badge variant="destructive" className="text-[9px] uppercase font-mono px-1.5 py-0 bg-destructive/15 text-destructive border-destructive/30 shrink-0">
//               Deleted
//             </Badge>
//           )}
//         </div>
//       )}

//       {columns.includes("amount") && (
//         <div className="font-bold text-foreground">
//           {donation.donationType === "monetary" ? formatCurrency(Number(donation.amount || 0)) : "—"}
//         </div>
//       )}

//       {columns.includes("type") && (
//         <div className="flex flex-col items-start gap-1">
//           {getTypeBadge(donation.donationType)}
//           {getStatusBadge(donation.status)}
//         </div>
//       )}

//       {columns.includes("date") && (
//         <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
//           <Calendar className="h-3.5 w-3.5 opacity-50" />
//           {new Date(donation.receivedAt).toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric" })}
//         </div>
//       )}

//       {columns.includes("classification") && (
//         <div className="flex flex-wrap gap-1">
//           {donation.familyClassification ? (
//             <FamilyClassificationBadge classification={donation.familyClassification} t={t} short />
//           ) : (
//             <span className="text-xs italic text-muted-foreground opacity-70">None</span>
//           )}
//         </div>
//       )}

//       {columns.includes("allocated") && (
//         <div className="truncate text-xs text-muted-foreground pr-2">
//           {donation.family ? <span className="font-medium text-foreground">{donation.family.familyName} (Family)</span> :
//            donation.event ? <span className="font-medium text-foreground">{donation.event.title} (Campaign)</span> :
//            donation.beneficiary ? <span className="font-medium text-foreground">{donation.beneficiary.fullName} (Beneficiary)</span> :
//            <span className="italic opacity-70">General Fund</span>}
//         </div>
//       )}

//       <div className="flex justify-end" onClick={(e) => e.stopPropagation()}>
//         {rowActionMenu}
//       </div>
//     </div>
//   );
// }, (prev, next) => {
//   return (
//     prev.donation._id === next.donation._id &&
//     prev.donation.receivedAt === next.donation.receivedAt &&
//     prev.donation.status === next.donation.status &&
//     prev.donation.amount === next.donation.amount &&

//     prev.isCardView === next.isCardView &&
//     prev.isSelected === next.isSelected &&
//     prev.isContextTarget === next.isContextTarget &&
//     prev.selectionMode === next.selectionMode &&
//     prev.gridTemplate === next.gridTemplate &&
//     prev.columnTier === next.columnTier &&
//     prev.hasHover === next.hasHover &&
//     prev.actions === next.actions
//   );
// });

// // Inline Sparkline Component
// const DonationSparkline = ({ data = [10, 25, 15, 40, 30, 60, 45, 80, 70, 95] }) => {
//   const max = Math.max(...data, 1);
//   const min = Math.min(...data, 0);
//   const range = max - min;
//   const width = 120;
//   const height = 30;

//   const points = data.map((d, i) => {
//     const x = (i / (data.length - 1)) * width;
//     const y = height - ((d - min) / range) * height;
//     return `${x},${y}`;
//   }).join(" ");

//   const areaPoints = `0,${height} ${points} ${width},${height}`;

//   return (
//     <div className="relative w-[96px] sm:w-[110px] h-[30px] flex items-center justify-center opacity-80 group-hover/segment:opacity-100 transition-opacity">
//       <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full overflow-visible">
//         <defs>
//           <linearGradient id="spark-gradient" x1="0" y1="0" x2="0" y2="1">
//             <stop offset="0%" stopColor="#10b981" stopOpacity="0.4" />
//             <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
//           </linearGradient>
//           <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
//             <feGaussianBlur stdDeviation="2" result="blur" />
//             <feComposite in="SourceGraphic" in2="blur" operator="over" />
//           </filter>
//         </defs>
//         <polygon points={areaPoints} fill="url(#spark-gradient)" />
//         <polyline
//           points={points}
//           fill="none"
//           stroke="#10b981"
//           strokeWidth="2"
//           strokeLinecap="round"
//           strokeLinejoin="round"
//           filter="url(#glow)"
//         />
//         <circle cx={width} cy={height - ((data[data.length - 1] - min) / range) * height} r="3" fill="#ffffff" stroke="#10b981" strokeWidth="1.5" />
//       </svg>
//     </div>
//   );
// };

// const Donations2 = () => {
//   const { t } = useTranslation();
//   const navigate = useNavigate();
//   const { toast } = useToast();
//   const queryClient = useQueryClient();
//   const tableBodyRef = useRef<HTMLDivElement>(null);
//   const emptyStateRef = useRef<HTMLDivElement>(null);
//   const ribbonRef = useRef<HTMLDivElement>(null);

//   const [showInsights, setShowInsights] = useState(true);
//   const [isAccordionOpen, setIsAccordionOpen] = useState(true);
//   const [isInsightsMounted, setIsInsightsMounted] = useState(true);

//   // GSAP Flip State
//   const [isChartExpanded, setIsChartExpanded] = useState(false);
//   const triggerContentRef = useRef<HTMLDivElement>(null);
//   const expandedOverlayRef = useRef<HTMLDivElement>(null);
//   const chartContentRef = useRef<HTMLDivElement>(null);
//   const periodSumRef = useRef<HTMLDivElement>(null);
//   const [timeRange, setTimeRange] = useState<ChartTimeRange>('1M');
//   const [sortField, setSortField] = useState("date");

//   const toggleChartExpansion = () => {
//     if (!isChartExpanded) {
//       if (triggerContentRef.current) {
//         gsap.to(triggerContentRef.current, {
//           y: 20,
//           opacity: 0,
//           duration: 0.25,
//           ease: "power2.in",
//           onComplete: () => {
//             const state = Flip.getState('[data-flip-id="total-raised-flip"]');
//             setIsChartExpanded(true);

//             requestAnimationFrame(() => {
//               Flip.from(state, {
//                 targets: '[data-flip-id="total-raised-flip"]',
//                 duration: 0.5,
//                 ease: "power3.inOut",
//                 absolute: true,
//                 zIndex: 200,
//                 clearProps: "transform",
//                 onStart: () => {
//                   gsap.to(expandedOverlayRef.current, { autoAlpha: 1, duration: 0.4 });
//                   gsap.fromTo(chartContentRef.current,
//                     { autoAlpha: 0, y: 15 },
//                     {
//                       autoAlpha: 1,
//                       y: 0,
//                       duration: 0.35,
//                       delay: 0.2,
//                       ease: "power2.out",
//                       onComplete: () => {
//                         window.dispatchEvent(new Event('resize'));
//                       }
//                     }
//                   );
//                   gsap.fromTo(periodSumRef.current,
//                     { autoAlpha: 0, y: 6 },
//                     { autoAlpha: 1, y: 0, duration: 0.3, delay: 0.45, ease: "power2.out" }
//                   );
//                 }
//               });
//             });
//           }
//         });
//       } else {
//         setIsChartExpanded(true);
//       }
//     } else {
//       gsap.to(chartContentRef.current, {
//         autoAlpha: 0,
//         duration: 0.15,
//         ease: "power2.in",
//         onComplete: () => {
//           gsap.to(expandedOverlayRef.current, { autoAlpha: 0, duration: 0.4 });

//           const modalNode = document.querySelector('.expanded-modal-flip');
//           const placeholderNode = document.querySelector('.ribbon-placeholder-flip');

//           if (modalNode && placeholderNode) {
//             Flip.fit(modalNode, placeholderNode, {
//               duration: 0.5,
//               ease: "power3.inOut",
//               absolute: true,
//               onComplete: () => {
//                 setIsChartExpanded(false);

//                 requestAnimationFrame(() => {
//                   if (triggerContentRef.current) {
//                     gsap.fromTo(triggerContentRef.current,
//                       { y: -15, opacity: 0 },
//                       { y: 0, opacity: 1, duration: 0.35, ease: "power2.out", clearProps: "all" }
//                     );
//                   }
//                 });
//               }
//             });
//           } else {
//             setIsChartExpanded(false);
//           }
//         }
//       });
//     }
//   };

//   // Mobile / Viewport State
//   const is2Xl = useMediaQuery("(min-width: 1536px)");
//   const isXl = useMediaQuery("(min-width: 1280px) and (max-width: 1535px)");
//   const isMd = useMediaQuery("(min-width: 640px) and (max-width: 1023px)");
//   const isSm = useMediaQuery("(min-width: 480px) and (max-width: 639px)");
//   const isXs = useMediaQuery("(max-width: 479px)");

//   const hasHover = useMediaQuery("(hover: hover) and (pointer: fine)");
//   const reducedMotion = usePrefersReducedMotion();

//   const isCardView = isXs || isSm || isMd;
//   const isSidebarCollapsed = useSyncExternalStore(sidebarCollapsedStore.subscribe, sidebarCollapsedStore.getSnapshot);

//   let columnTier = 1;
//   if (is2Xl) {
//     columnTier = 3;
//   } else if (isXl) {
//     columnTier = 2;
//   }

//   const columns = useMemo(() => columnsForTier(columnTier, isSidebarCollapsed), [columnTier, isSidebarCollapsed]);
//   const gridTemplate = useMemo(() => columns.map((c) => COLUMN_WIDTH[c]).join(" "), [columns]);

//   // Filters State
//   const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);
//   const [rangeOpen, setRangeOpen] = useState(false);
//   const [filters, setFilters] = useState<DonationFilters>({
//     page: 1, limit: 20, search: "",
//   });

//   const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
//   const [selectionMode, setSelectionMode] = useState(false);
//   const [contextMenuDonation, setContextMenuDonation] = useState<any | null>(null);
//   const [isScrolled, setIsScrolled] = useState(false);
//   const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

//   // Modals & Sheets
//   const [showFilterSheet, setShowFilterSheet] = useState(false);
//   const [exportStudioOpen, setExportStudioOpen] = useState(false);
//   const [exportStudioMode, setExportStudioMode] = useState<DocumentType>("executive-ledger");
//   const [selectedExportDonations, setSelectedExportDonations] = useState<any[]>([]);

//   // Floating Docks
//   const bulkDockRef = useRef<HTMLDivElement>(null);
//   const bulkPillRef = useRef<HTMLDivElement>(null);
//   const contextDockRef = useRef<HTMLDivElement>(null);
//   const contextPillRef = useRef<HTMLDivElement>(null);

//   const showBulkDock = selectedIds.size > 0 && !contextMenuDonation;
//   const showContextDock = Boolean(contextMenuDonation) && hasHover;
//   const [isBulkDockMounted, setIsBulkDockMounted] = useState(false);
//   const [isContextDockMounted, setIsContextDockMounted] = useState(false);
//   const showContextSheet = !hasHover && Boolean(contextMenuDonation);

//   const lastContextDonationRef = useRef<any | null>(null);
//   if (contextMenuDonation) lastContextDonationRef.current = contextMenuDonation;
//   const displayContextDonation = contextMenuDonation || lastContextDonationRef.current;

//   // Presets for filters
//   const today = new Date();
//   const yesterday = subDays(today, 1);
//   const presets = [
//     { label: "Today", key: "today", from: today, to: today },
//     { label: "Yesterday", key: "yesterday", from: yesterday, to: yesterday },
//     { label: "This Year", key: "this_year", from: startOfYear(today), to: today },
//   ];
//   const applyPreset = (from: Date, to: Date) => {
//     setDateRange({ from, to });
//     setFilters((prev) => ({
//       ...prev,
//       startDate: format(from, "yyyy-MM-dd"),
//       endDate: format(to, "yyyy-MM-dd"),
//       page: 1,
//     }));
//     setRangeOpen(false);
//   };
//   const isPresetActive = (from: Date, to: Date) => {
//     return dateRange?.from && dateRange?.to && isSameDay(dateRange.from, from) && isSameDay(dateRange.to, to);
//   };

//   useEffect(() => {
//     const handleClickOutside = (e: MouseEvent) => {
//       const target = e.target as HTMLElement;
//       if (
//         (bulkDockRef.current && bulkDockRef.current.contains(target)) ||
//         (contextDockRef.current && contextDockRef.current.contains(target)) ||
//         target.closest("[role='dialog']")
//       ) {
//         return;
//       }
//       setContextMenuDonation(null);
//     };

//     const handleGlobalContextMenu = (e: MouseEvent) => {
//       const target = e.target as HTMLElement;
//       if (!target.closest(".donation-row") && !target.closest("[role='button']")) {
//         setContextMenuDonation(null);
//       }
//     };

//     window.addEventListener("mousedown", handleClickOutside);
//     window.addEventListener("contextmenu", handleGlobalContextMenu);
//     return () => {
//       window.removeEventListener("mousedown", handleClickOutside);
//       window.removeEventListener("contextmenu", handleGlobalContextMenu);
//     };
//   }, []);

//   const handleDockItemHover = (e: React.MouseEvent<HTMLElement>, containerRef: React.RefObject<HTMLDivElement>, pillRef: React.RefObject<HTMLDivElement>) => {
//     if (!containerRef.current || !pillRef.current) return;
//     const targetRect = e.currentTarget.getBoundingClientRect();
//     const parentRect = containerRef.current.getBoundingClientRect();
//     const left = targetRect.left - parentRect.left;
//     const top = targetRect.top - parentRect.top;
//     gsap.to(pillRef.current, {
//       left, top, width: targetRect.width, height: targetRect.height,
//       opacity: 1, scale: 1, duration: 0.22, ease: "power2.out", overwrite: "auto",
//     });
//   };

//   const handleDockMouseLeave = (pillRef: React.RefObject<HTMLDivElement>) => {
//     if (!pillRef.current) return;
//     gsap.to(pillRef.current, { opacity: 0, scale: 0.95, duration: 0.18, ease: "power2.out", overwrite: "auto" });
//   };

//   /* ══════════════════════════════════════════════════════════════════════════
//      DATA LAYER
//      Two sources, one pipeline:
//        • Server mode  — no extended filters: server pages (stream accumulates, paged shows one).
//        • Client mode  — any extended filter active: those filters only exist client-side, so we
//          fetch the whole matching set once, filter + sort it globally, and page it locally.
//          Counts, page numbers and the dial are then exact.
//      ══════════════════════════════════════════════════════════════════════════ */

//   // Search is debounced for the queries; the input itself stays instant.
//   const debouncedSearch = useDebouncedValue(filters.search ?? "", 250);
//   const queryFilters = useMemo(() => ({ ...filters, search: debouncedSearch }), [filters, debouncedSearch]);

//   const extendedFilterCount = useMemo(() => countActiveDonationExtendedFilters(filters), [filters]);
//   const clientSetMode = extendedFilterCount > 0;
//   const limit = filters.limit || 20;

//   // Everything except `page`: a change here means a genuinely different list
//   const queryScopeKey = useMemo(() => {
//     const { page: _page, ...rest } = queryFilters;
//     return JSON.stringify(rest);
//   }, [queryFilters]);

//   const {
//     data: donationsData,
//     isLoading: isPageLoading,
//     isFetching: isPageFetching,
//     isError: isPageError,
//     fetchStatus: pageFetchStatus,
//     refetch: refetchPage,
//   } = useQuery({
//     queryKey: ["donations", queryFilters],
//     queryFn: async () => {
//       const res = await donationApi.getAll(queryFilters);
//       return res?.data[0];
//     },
//     staleTime: 5 * 60 * 1000,
//     networkMode: "always",
//     retry: 1,
//     enabled: !clientSetMode,
//   });

//   const { data: allSetData, isLoading: isAllLoading, isFetching: isAllFetching } = useQuery({
//     queryKey: ["donations", "all", queryScopeKey],
//     queryFn: async () => {
//       const res = await donationApi.getAll({ ...queryFilters, page: 1, limit: CLIENT_SET_LIMIT });
//       return res?.data[0];
//     },
//     staleTime: 5 * 60 * 1000,
//     enabled: clientSetMode,
//   });

//   const { data: overview, isLoading: isOverviewLoading } = useQuery({
//     queryKey: ['dashboard', 'overview'],
//     queryFn: async () => {
//       const res = await dashboardApi.getOverview();
//       return res.data;
//     },
//     staleTime: 5 * 60 * 1000,
//   });

//   const { data: trendData, isLoading: isTrendsLoading } = useQuery({
//     queryKey: ['dashboard', 'trends', timeRange],
//     queryFn: async () => {
//       const res = await dashboardApi.getTrends({ range: timeRange });
//       return res.data || [];
//     },
//     staleTime: 5 * 60 * 1000,
//   });

//   const activeChartData = useMemo(() => {
//     if (trendData && trendData.length > 0) {
//       return trendData;
//     }
//     return chartDataSets[timeRange] || [];
//   }, [trendData, timeRange]);

//   const computedPeriodTotal = useMemo(() => {
//     return activeChartData.reduce((sum: number, d: any) => sum + (d.amount || 0) + (d.inKind || 0), 0);
//   }, [activeChartData]);

//   const sparklineData = useMemo(() => {
//     if (trendData && trendData.length > 0) {
//       return trendData.map((d: any) => (d.amount || 0) + (d.inKind || 0));
//     }
//     return [10, 25, 15, 40, 30, 60, 45, 80, 70, 95];
//   }, [trendData]);

//   // One comparator for everything. Direction applies to ties too, so the toggle is an exact mirror.
//   const compare = useMemo(() => {
//     const dir = sortOrder === "desc" ? -1 : 1;
//     const ms = (v: any) => {
//       const n = new Date(v || 0).getTime();
//       return Number.isFinite(n) ? n : 0; // NaN would make the comparator inconsistent
//     };
//     return (a: any, b: any) => {
//       let c = 0;
//       if (sortField === "date") c = ms(a.receivedAt) - ms(b.receivedAt);
//       else if (sortField === "donor")
//         c = (a.donorName || "").toLowerCase().localeCompare((b.donorName || "").toLowerCase());
//       else c = a[sortField] > b[sortField] ? 1 : a[sortField] < b[sortField] ? -1 : 0;
//       if (c === 0) c = String(a._id).localeCompare(String(b._id));
//       return c * dir;
//     };
//   }, [sortField, sortOrder]);

//   // Client mode: the complete matching set, de-duped, filtered, globally sorted
//   const clientRows = useMemo(() => {
//     if (!clientSetMode) return [] as any[];
//     const seen = new Set<string>();
//     const pool: any[] = [];
//     for (const d of allSetData?.data || []) {
//       if (seen.has(d._id)) continue;
//       seen.add(d._id);
//       if (matchDonationFilters(d, queryFilters)) pool.push(d);
//     }
//     return pool.sort(compare);
//   }, [clientSetMode, allSetData?.data, queryFilters, compare]);

//   // Effective total: exact matches in client mode, the server's total otherwise
//   // const totalCount = clientSetMode ? clientRows.length : donationsData?.pagination?.total || 0;
//     // The server total only exists while a page's data does. Between pages (a slow fetch) it reads 0,
//   // which collapses totalPages to 1 and unmounts the capsule and the dial mid-load.
//   // Keep the last known total for as long as the list scope (filters/search) is unchanged.
//   const lastTotalRef = useRef({ scope: "", total: 0 });
//   const liveTotal = donationsData?.pagination?.total;
//   if (typeof liveTotal === "number") lastTotalRef.current = { scope: queryScopeKey, total: liveTotal };
//   const serverTotal = lastTotalRef.current.scope === queryScopeKey ? lastTotalRef.current.total : 0;

//   // Effective total: exact matches in client mode, the server's total otherwise
//   const totalCount = clientSetMode ? clientRows.length : serverTotal;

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
//     limit,
//     syncUrl: true,
//     onPageChange: (newPage) => {
//       setFilters((prev) => ({ ...prev, page: newPage }));
//     },
//   });

//   const [streamPages, setStreamPages] = useState<Record<number, any[]>>({});
//   const [clientLoadedPages, setClientLoadedPages] = useState(1);
//   const [isLoadingMore, setIsLoadingMore] = useState(false);

//   // Highest batch revealed in stream mode
//   const maxLoadedPage = useMemo(() => {
//     if (paginationMode !== "stream") return activePage;
//     if (clientSetMode) return Math.max(1, Math.min(clientLoadedPages, totalPages));
//     const keys = Object.keys(streamPages).map(Number);
//     return keys.length > 0 ? Math.max(...keys) : filters.page || 1;
//   }, [paginationMode, activePage, clientSetMode, clientLoadedPages, totalPages, streamPages, filters.page]);

//   // ── Hold-to-load hand-off: capsule fades out in place, delimiter + rows fade in there ──
//   const pendingRevealPageRef = useRef<number | null>(null);
//   const sentinelSlotRef = useRef<HTMLDivElement>(null);
//   const ghostRef = useRef<HTMLDivElement>(null);
//   const sentinelTopRef = useRef<number | null>(null);
//   const prevMaxLoadedRef = useRef(1);
//   // const [exitingSentinel, setExitingSentinel] = useState<{ page: number; top: number } | null>(null);
//   const loadStartRef = useRef<number | null>(null); // when the in-flight batch was requested
//   const [exitingSentinel, setExitingSentinel] = useState<{ page: number; top: number; since: number | null } | null>(null);

//   // A new batch landed: leave a ghost of the capsule exactly where it was.
//   // Layout effect + setState re-renders before paint, so no frame shows a gap.
//   useLayoutEffect(() => {
//     const prev = prevMaxLoadedRef.current;
//     prevMaxLoadedRef.current = maxLoadedPage;
//     if (paginationMode !== "stream" || maxLoadedPage <= prev) return;
//     const top = sentinelTopRef.current;
//     sentinelTopRef.current = null;
//     if (top === null || reducedMotion) return;
//     // setExitingSentinel({ page: prev, top });
//     setExitingSentinel({ page: prev, top, since: loadStartRef.current });
//   }, [maxLoadedPage, paginationMode, reducedMotion]);

//   // Ghost exit: opacity only, 140ms, ease-out. WAAPI, so it stays smooth while React renders the batch.
//   useLayoutEffect(() => {
//     const el = ghostRef.current;
//     if (!exitingSentinel || !el) return;
//     const anim = el.animate([{ opacity: 1 }, { opacity: 0 }], {
//       duration: 140,
//       easing: "cubic-bezier(0.23, 1, 0.32, 1)",
//       fill: "forwards",
//     });
//     anim.onfinish = () => setExitingSentinel(null);
//     return () => anim.cancel();
//   }, [exitingSentinel]);

//   // Scroll container back to top and reset stream telemetry to page 1
//   const handleScrollToTop = useCallback(() => {
//     tableBodyRef.current?.scrollTo({
//       top: 0,
//       behavior: reducedMotion ? "auto" : "smooth",
//     });
//     if (paginationMode === "stream") {
//       setActivePage(1);
//     }
//   }, [paginationMode, reducedMotion, setActivePage]);

//   const programmaticJumpTargetRef = useRef<number | null>(null);
//   const scrollSettleTimerRef = useRef<number | null>(null);

//   const handleDialPageJump = useCallback(
//     async (targetPage: number) => {
//       const behavior = reducedMotion ? "auto" : "smooth";
//       const scrollToPage = (p: number) => {
//         if (p === 1) {
//           tableBodyRef.current?.scrollTo({ top: 0, behavior });
//           return;
//         }
//         tableBodyRef.current
//           ?.querySelector<HTMLElement>(`[data-page-index="${p}"]`)
//           ?.scrollIntoView({ behavior, block: "start" });
//       };

//       if (paginationMode === "paged") {
//         jumpToPage(targetPage);
//         tableBodyRef.current?.scrollTo({ top: 0, behavior: "auto" });
//         return;
//       }

//       // Stream, already in the DOM: just scroll there
//       if (targetPage <= maxLoadedPage) {
//         programmaticJumpTargetRef.current = targetPage;
//         setActivePage(targetPage);
//         scrollToPage(targetPage);
//         return;
//       }

//       // Stream, client set: everything is in memory, so reveal up to the target at once
//       if (clientSetMode) {
//         programmaticJumpTargetRef.current = targetPage;
//         setClientLoadedPages(targetPage);
//         setActivePage(targetPage);
//         requestAnimationFrame(() => requestAnimationFrame(() => scrollToPage(targetPage)));
//         return;
//       }

//       // Stream, server mode: fill every page up to the target so the stream never has holes
//       if (isLoadingMore) return;
//       const missing = Array.from(
//         { length: targetPage - maxLoadedPage },
//         (_, i) => maxLoadedPage + 1 + i
//       );
//       if (missing.length === 0) return;

//       setIsLoadingMore(true);
//       try {
//         const results = await Promise.all(
//           missing.map((p) =>
//             queryClient.fetchQuery({
//               queryKey: ["donations", { ...queryFilters, page: p }],
//               queryFn: async () => (await donationApi.getAll({ ...queryFilters, page: p }))?.data[0],
//               staleTime: 5 * 60 * 1000,
//             })
//           )
//         );
//         setStreamPages((prev) => {
//           const next = { ...prev };
//           missing.forEach((p, i) => {
//             if (results[i]?.data) next[p] = results[i].data;
//           });
//           return next;
//         });
//         programmaticJumpTargetRef.current = targetPage;
//         setFilters((prev) => ({ ...prev, page: targetPage }));
//         setActivePage(targetPage);
//         requestAnimationFrame(() => requestAnimationFrame(() => scrollToPage(targetPage)));
//       } catch {
//         toast({ title: "Error", description: "Could not load that page", variant: "destructive" });
//       } finally {
//         setIsLoadingMore(false);
//       }
//     },
//     [
//       paginationMode, maxLoadedPage, clientSetMode, isLoadingMore, queryFilters, queryClient,
//       setActivePage, reducedMotion, jumpToPage, toast,
//     ]
//   );

//   // ORDER MATTERS: declared before the accumulate effect. On a cache hit both fire in the
//   // same commit, and reset-after-accumulate wipes the page that was just added.
//   useEffect(() => {
//     setStreamPages({});
//     setClientLoadedPages(1);
//     setIsLoadingMore(false);
//     sentinelTopRef.current = null;
//     pendingRevealPageRef.current = null;
//     loadStartRef.current = null;
//     setActivePage(1);
//     tableBodyRef.current?.scrollTo({ top: 0, behavior: "auto" });
//   }, [queryScopeKey, paginationMode, setActivePage]);

//   useEffect(() => {
//     if (clientSetMode || paginationMode !== "stream" || !donationsData?.data) return;
//     setStreamPages((prev) => ({ ...prev, [filters.page || 1]: donationsData.data }));
//     setIsLoadingMore(false);
//   }, [clientSetMode, donationsData?.data, filters.page, paginationMode]);

//   const handleLoadMore = useCallback(() => {
//     if (isLoadingMore || (!clientSetMode && isPageFetching) || maxLoadedPage >= totalPages) return;
//     sentinelTopRef.current = sentinelSlotRef.current?.offsetTop ?? null; // where the capsule sits now
//     pendingRevealPageRef.current = maxLoadedPage + 1; // the batch that is about to land
//     loadStartRef.current = Date.now(); // drives the capsule's "slow network" state

//     if (clientSetMode) {
//       // Already in memory: reveal the next slice, no fetch
//       setClientLoadedPages(maxLoadedPage + 1);
//       return;
//     }
//     setIsLoadingMore(true);
//     // Fetch the next batch WITHOUT touching activePage: in stream mode the scroll position owns it
//     setFilters((prev) => ({ ...prev, page: maxLoadedPage + 1 }));
//   }, [isLoadingMore, clientSetMode, isPageFetching, maxLoadedPage, totalPages]);
//   // The batch never arrived (offline, query failed, or fetch paused): the capsule becomes a retry control
//   const isOffline = typeof navigator !== "undefined" && !navigator.onLine;
//   const loadFailed =
//     isLoadingMore && (isPageError || isOffline || pageFetchStatus === "paused") && !clientSetMode;

//   useEffect(() => {
//     const el = tableBodyRef.current;
//     if (!el) return;
//     const onUserGesture = () => {
//       if (programmaticJumpTargetRef.current !== null) {
//         programmaticJumpTargetRef.current = null;
//         if (scrollSettleTimerRef.current) {
//           window.clearTimeout(scrollSettleTimerRef.current);
//           scrollSettleTimerRef.current = null;
//         }
//       }
//     };
//     el.addEventListener("wheel", onUserGesture, { passive: true });
//     el.addEventListener("touchstart", onUserGesture, { passive: true });
//     el.addEventListener("scrollend", onUserGesture, { passive: true });
//     return () => {
//       el.removeEventListener("wheel", onUserGesture);
//       el.removeEventListener("touchstart", onUserGesture);
//       el.removeEventListener("scrollend", onUserGesture);
//       if (scrollSettleTimerRef.current) {
//         window.clearTimeout(scrollSettleTimerRef.current);
//       }
//     };
//   }, []);

//   const handleRetryLoad = useCallback(() => {
//     setIsLoadingMore(true);
//     refetchPage();
//   }, [refetchPage]);

//   const handleTableScroll = useCallback(
//     (e: React.UIEvent<HTMLDivElement>) => {
//       const container = e.currentTarget;
//       setIsScrolled(container.scrollTop > 5);

//       if (paginationMode !== "stream") return;

//       // While a programmatic dial jump is in flight, suppress intermediate activePage changes
//       if (programmaticJumpTargetRef.current !== null) {
//         if (scrollSettleTimerRef.current) {
//           window.clearTimeout(scrollSettleTimerRef.current);
//         }
//         scrollSettleTimerRef.current = window.setTimeout(() => {
//           programmaticJumpTargetRef.current = null;
//           scrollSettleTimerRef.current = null;
//         }, 150);
//         return;
//       }

//       if (container.scrollTop < 40) {
//         if (activePage !== 1) setActivePage(1);
//         return;
//       }

//       // If scrolled to the bottom, snap to maxLoadedPage so short final batches register
//       if (container.scrollTop + container.clientHeight >= container.scrollHeight - 24) {
//         if (activePage !== maxLoadedPage) setActivePage(maxLoadedPage);
//         return;
//       }

//       const sentinels = container.querySelectorAll<HTMLElement>(".stream-page-sentinel");
//       if (sentinels.length === 0) return;

//       const threshold = container.getBoundingClientRect().top + container.clientHeight * 0.38;
//       let currentStreamPage = 1;

//       sentinels.forEach((el) => {
//         if (el.getBoundingClientRect().top <= threshold) {
//           const p = Number(el.dataset.pageIndex);
//           if (!Number.isNaN(p)) currentStreamPage = p;
//         }
//       });

//       if (currentStreamPage !== activePage) {
//         setActivePage(currentStreamPage);
//       }
//     },
//     [paginationMode, activePage, maxLoadedPage, setActivePage]
//   );

//   // Ordered batches: what is currently on screen, one entry per page
//   const batches = useMemo<{ page: number; rows: any[] }[]>(() => {
//     if (clientSetMode) {
//       if (paginationMode === "paged") {
//         const start = (activePage - 1) * limit;
//         return [{ page: activePage, rows: clientRows.slice(start, start + limit) }];
//       }
//       return Array.from({ length: maxLoadedPage }, (_, i) => ({
//         page: i + 1,
//         rows: clientRows.slice(i * limit, (i + 1) * limit),
//       }));
//     }
//     if (paginationMode === "paged") {
//       return [{ page: filters.page || 1, rows: donationsData?.data || [] }];
//     }
//     const keys = Object.keys(streamPages).map(Number).sort((a, b) => a - b);
//     if (keys.length === 0) return [{ page: filters.page || 1, rows: donationsData?.data || [] }];
//     return keys.map((p) => ({ page: p, rows: streamPages[p] || [] }));
//   }, [
//     clientSetMode, clientRows, paginationMode, activePage, limit, maxLoadedPage,
//     filters.page, donationsData?.data, streamPages,
//   ]);

//   // Raw rows currently loaded. First occurrence wins, so an offset overlap
//   // between two fetches can never put one _id in the list twice.
//   const donations = useMemo(() => {
//     const seen = new Set<string>();
//     const out: any[] = [];
//     for (const b of batches) {
//       for (const d of b.rows) {
//         if (seen.has(d._id)) continue;
//         seen.add(d._id);
//         out.push(d);
//       }
//     }
//     return out;
//   }, [batches]);

//   // Sort WITHIN each page, never across pages (server mode): rows can't cross page boundaries
//   // and waymarkers land on real page starts. In client mode the pool is already globally sorted.
//   const { sortedDonations, pageStartAt } = useMemo(() => {
//     const seen = new Set<string>();
//     const rows: any[] = [];
//     const starts = new Map<number, number>();
//     for (const { page, rows: batch } of batches) {
//       const part = batch
//         .filter((d: any) => {
//           if (seen.has(d._id)) return false;
//           seen.add(d._id);
//           return matchDonationFilters(d, queryFilters);
//         })
//         .sort(compare);
//       if (part.length > 0 && rows.length > 0) starts.set(rows.length, page);
//       rows.push(...part);
//     }
//     return { sortedDonations: rows, pageStartAt: starts };
//   }, [batches, queryFilters, compare]);

//   const isListLoading = clientSetMode ? isAllLoading : isPageLoading;
//   const isListFetching = clientSetMode ? isAllFetching : isPageFetching;
//   const isInitialLoading = clientSetMode
//     ? isAllLoading
//     : (isPageLoading || !donationsData) && donations.length === 0;

//   // Exports and bulk selection act on the whole filtered set, not just what is on screen
//   const exportPool = clientSetMode ? clientRows : sortedDonations;
//   const selectablePool = clientSetMode ? clientRows : donations;

//   const stats = useMemo(() => {
//     return {
//       totalAmount: overview?.donations?.totalAmount ?? null,
//       monthlyAmount: overview?.donations?.monthlyAmount ?? null,
//       totalCount: overview?.donations?.totalCount ?? totalCount ?? 0,
//       recurringCount: overview?.donations?.recurringCount ?? 0,
//       raisedChange: overview?.kpis?.raisedChange ?? 0,
//     };
//   }, [overview, totalCount]);

//   /* ── Row reveal: only rows that haven't revealed yet animate ──────────── */
//   const seenRowIdsRef = useRef<Set<string>>(new Set());
//   const revealScopeRef = useRef("");

//   useLayoutEffect(() => {
//     if (!tableBodyRef.current || isListLoading) return;

//     // New scope = a genuinely different list, so everything may reveal.
//     // Stream mode ignores the page: scrolling between loaded pages never replays the entrance.
//     const scope = [
//       paginationMode === "paged" ? activePage : "stream",
//       queryScopeKey, sortField, sortOrder, isCardView, clientSetMode,
//     ].join("|");
//     if (scope !== revealScopeRef.current) {
//       revealScopeRef.current = scope;
//       seenRowIdsRef.current.clear();
//       pendingRevealPageRef.current = null;
//     }

//     if (sortedDonations.length === 0) {
//       if (emptyStateRef.current) {
//         const icon = emptyStateRef.current.querySelector(".empty-icon");
//         const text = emptyStateRef.current.querySelectorAll("p");
//         gsap.fromTo(icon, { scale: 0.8, opacity: 0, y: 10 }, { scale: 1, opacity: 1, y: 0, duration: 0.5, ease: "back.out(1.5)", overwrite: "auto" });
//         gsap.fromTo(text, { opacity: 0, y: 5 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.1, delay: 0.1, ease: "power2.out", overwrite: "auto" });
//       }
//       return;
//     }

//     // Hold-to-load batch just landed: the viewport does NOT move. The delimiter leads,
//     // then the rows, once the departing capsule has mostly cleared.
//     let revealDelay = 0;
//     const pending = pendingRevealPageRef.current;
//     if (pending !== null && paginationMode === "stream") {
//       const marker = tableBodyRef.current.querySelector<HTMLElement>(`[data-page-index="${pending}"]`);
//       if (marker) {
//         pendingRevealPageRef.current = null;
//         if (!reducedMotion) {
//           revealDelay = 0.12;
//           gsap.fromTo(
//             marker,
//             { opacity: 0, y: 8 },
//             { opacity: 1, y: 0, duration: 0.35, delay: revealDelay, ease: "power2.out", clearProps: "opacity,transform" }
//           );
//         }
//       }
//     }

//     // Rows render in sortedDonations order, so index i maps to row i
//     const rows = Array.from(tableBodyRef.current.querySelectorAll<HTMLElement>(".donation-row"));
//     const seen = seenRowIdsRef.current;
//     const fresh = rows.filter((_, i) => sortedDonations[i] && !seen.has(sortedDonations[i]._id));
//     sortedDonations.forEach((d: any) => seen.add(d._id));
//     if (fresh.length === 0 || reducedMotion) return;

//     gsap.killTweensOf(fresh);
//     gsap.fromTo(
//       fresh,
//       isCardView ? { opacity: 0, y: 22, scale: 0.95 } : { opacity: 0, y: 14 },
//       {
//         opacity: 1,
//         y: 0,
//         scale: 1,
//         duration: isCardView ? 0.45 : 0.38,
//         stagger: { each: isCardView ? 0.04 : 0.02, from: "start" },
//         ease: isCardView ? "power3.out" : "power2.out",
//         overwrite: "auto",
//         delay: revealDelay > 0 ? revealDelay + 0.05 : 0,
//         // Don't leave inline transforms on every row. They override the hover lift
//         // class and pin each row to its own layer.
//         clearProps: "opacity,transform",
//       }
//     );
//   }, [sortedDonations, isListLoading, isCardView, paginationMode, activePage, queryScopeKey, clientSetMode, sortField, sortOrder, reducedMotion]);

//   useLayoutEffect(() => {
//     if (!ribbonRef.current) return;
//     const container = ribbonRef.current;
//     const segments = container.querySelectorAll(".ribbon-segment");
//     if (showInsights) {
//       if (segments.length > 0) gsap.set(segments, { opacity: 0, y: 16, filter: "blur(6px)" });
//       const tl = gsap.timeline({ overwrite: "auto", delay: 0.38 });
//       if (segments.length > 0) {
//         tl.to(segments, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.45, stagger: 0.07, ease: "back.out(1.2)" });
//       }
//     } else {
//       const reversedSegments = Array.from(segments).reverse();
//       const tl = gsap.timeline({
//         overwrite: "auto",
//         onComplete: () => {
//           setIsAccordionOpen(false);
//           setTimeout(() => {
//             setIsInsightsMounted(false);
//           }, 500);
//         },
//       });
//       if (reversedSegments.length > 0) {
//         tl.to(reversedSegments, { opacity: 0, y: 16, filter: "blur(6px)", duration: 0.22, stagger: 0.07, ease: "power2.in" });
//       } else {
//         setIsAccordionOpen(false);
//         setIsInsightsMounted(false);
//       }
//     }
//   }, [showInsights]);

//   /* ── Bulk dock entrance & reverse exit ──────────────────────────────────── */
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
//     if (showBulkDock) {
//       setIsBulkDockMounted(true);
//     } else if (bulkDockRef.current) {
//       if (reducedMotion) {
//         setIsBulkDockMounted(false);
//         return;
//       }
//       gsap.to(bulkDockRef.current, {
//         ...dockExitTo,
//         duration: 0.25,
//         ease: "power2.in",
//         overwrite: "auto",
//         onComplete: () => setIsBulkDockMounted(false),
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
//         { ...dockEnterTo, duration: 0.35, ease: "back.out(1.4)", overwrite: "auto" }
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

//   const toggleInsights = () => {
//     if (!showInsights) {
//       setIsInsightsMounted(true);
//       setIsAccordionOpen(true);
//       setShowInsights(true);
//     } else {
//       setShowInsights(false);
//     }
//   };

//   /* ── Filter handlers ──────────────────────────────────────────────────── */
//   const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
//     setFilters((prev) => ({ ...prev, search: e.target.value, page: 1 }));
//   };

//   const handleFilterChange = (key: keyof DonationFilters, value: any) => {
//     setFilters((prev) => ({ ...prev, [key]: value === "all" ? undefined : value, page: 1 }));
//   };

//   const toggleSelect = useCallback((id: string) => {
//     setSelectedIds((prev) => {
//       const next = new Set(prev);
//       if (next.has(id)) next.delete(id); else next.add(id);
//       return next;
//     });
//   }, []);

//   const toggleSelectAll = () => {
//     if (selectedIds.size === sortedDonations.length && sortedDonations.length > 0) {
//       setSelectedIds(new Set());
//     } else {
//       setSelectedIds(new Set(sortedDonations.map((d: any) => d._id)));
//     }
//   };

//   const handleDelete = useCallback(async (id: string) => {
//     try {
//       await donationApi.delete(id);
//       toast({ title: "Success", description: "Donation record deleted." });
//       queryClient.invalidateQueries({ queryKey: ["donations"] });
//       queryClient.invalidateQueries({ queryKey: ["dashboard"] });
//       setContextMenuDonation(null);
//     } catch (error) {
//       toast({ title: "Error", description: "Could not delete donation", variant: "destructive" });
//     }
//   }, [toast, queryClient]);

//   // "Reset All" inside the extended panel clears ONLY the extended filters
//   // (it used to also wipe search, status and the date range)
//   const handleResetExtendedFilters = useCallback(() => {
//     setFilters((prev) => ({
//       ...prev,
//       donationType: undefined,
//       paymentMethod: undefined,
//       amountPreset: undefined,
//       minAmount: undefined,
//       maxAmount: undefined,
//       allocationTarget: undefined,
//       classification: undefined,
//       verificationStatus: undefined,
//       hasReceipt: undefined,
//       deletedFilter: undefined,
//       page: 1,
//     }));
//   }, []);

//   // Clears everything (empty-state button)
//   const handleResetFilters = useCallback(() => {
//     setFilters({
//       page: 1,
//       limit: 20,
//       search: "",
//     });
//     setDateRange(undefined);
//   }, []);

//   const activeFilterCount = useMemo(() => {
//     let count = extendedFilterCount;
//     if (filters.status && filters.status !== "all") count++;
//     // Count the date range unless the extended counter already does
//     const datesCountedAlready =
//       countActiveDonationExtendedFilters(filters) !==
//       countActiveDonationExtendedFilters({ ...filters, startDate: undefined, endDate: undefined });
//     if ((filters.startDate || filters.endDate) && !datesCountedAlready) count++;
//     return count;
//   }, [extendedFilterCount, filters]);

//   const allSelected = sortedDonations.length > 0 && selectedIds.size === sortedDonations.length;

//   const handleOpenExportStudio = useCallback((targetDonations?: any[], mode: DocumentType = "executive-ledger") => {
//     const list = targetDonations && targetDonations.length > 0 ? targetDonations : (exportPool.length > 0 ? exportPool : donations);
//     setSelectedExportDonations(list);
//     setExportStudioMode(mode);
//     setExportStudioOpen(true);
//   }, [exportPool, donations]);

//   const buildActions = useCallback((d: any): DonationAction[] => {
//     if (!d) return [];
//     if (d.isDeleted) {
//       return [
//         { key: "view", label: "View Receipt", icon: Eye, run: () => navigate(`/dashboard/donations/${d._id}`) },
//         { key: "exportProof", label: "Certified Legal Proof", icon: Download, run: () => handleOpenExportStudio([d], "single-receipt") },
//       ];
//     }
//     return [
//       { key: "view", label: "View Receipt", icon: Eye, run: () => navigate(`/dashboard/donations/${d._id}`) },
//       { key: "exportProof", label: "Certified Legal Proof", icon: Download, run: () => handleOpenExportStudio([d], "single-receipt") },
//       { key: "edit", label: "Edit Record", icon: Edit2, run: () => navigate(`/dashboard/donations/edit/${d._id}`) },
//       { key: "delete", label: "Delete", icon: Trash2, tone: "destructive", run: () => handleDelete(d._id) },
//     ];
//   }, [navigate, handleDelete, handleOpenExportStudio]);

//   const handleContextRequest = useCallback((d: any) => {
//     setSelectedIds(new Set());
//     setContextMenuDonation(d);
//   }, []);

//   const handleOpenDonation = useCallback((d: any) => {
//     setContextMenuDonation(null);
//     navigate(`/dashboard/donations/${d._id}`);
//   }, [navigate]);

//   const actionsByDonation = useMemo(() => {
//     const map = new Map<string, DonationAction[]>();
//     sortedDonations.forEach((d: any) => map.set(d._id, buildActions(d)));
//     return map;
//   }, [sortedDonations, buildActions]);

//   const exitingSentinelEl = exitingSentinel && (
//     <div
//       ref={ghostRef}
//       aria-hidden="true"
//       className="pointer-events-none absolute inset-x-0 z-20"
//       style={{ top: exitingSentinel.top }}
//     >
//       <HoldToLoadSentinel
//         activePage={exitingSentinel.page}
//         totalPages={totalPages}
//         totalCount={totalCount}
//         resourceName="donations"
//         isLoadingMore
//         onLoadMore={() => {}}
//         loadingSince={exitingSentinel.since}
//         scrollContainerRef={tableBodyRef}
//       />
//     </div>
//   );

//   const emptyStateClearButton = activeFilterCount > 0 && (
//     <Button
//       variant="outline"
//       onClick={handleResetFilters}
//       className="mt-4 h-10 rounded-xl px-4 text-xs font-medium"
//     >
//       <RotateCcw className="mr-1.5 h-3.5 w-3.5" /> Clear filters
//     </Button>
//   );

//   return (
//     <div className="flex flex-col w-full min-w-0 h-[calc(100vh-3.5rem)] sm:h-[calc(100vh-4rem)] lg:h-[calc(100vh-5rem)] max-w-[1600px] mx-auto bg-transparent selection:bg-emerald-500/20 relative overflow-hidden">

//       {/* ── Background Luminescence ── */}
//       <div className="pointer-events-none fixed top-0 left-0 w-full h-full z-0 overflow-hidden">
//         <div className="absolute top-[-8%] right-[-8%] w-[48%] h-[48%] bg-amber-500/10 blur-[110px] rounded-full" />
//         <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-teal-500/10 blur-[120px] rounded-full" />
//         <div className="absolute top-[30%] left-[-10%] w-[120%] h-[1.5px] bg-gradient-to-r from-transparent via-amber-400/15 to-transparent rotate-[-20deg]" />
//         <div className="absolute top-[75%] left-[-30%] w-[150%] h-[2px] bg-gradient-to-r from-transparent via-teal-400/20 to-transparent rotate-[10deg]" />
//         <div className="absolute top-[50%] right-[-10%] w-[90%] h-[1.5px] bg-gradient-to-l from-transparent via-emerald-500/15 to-transparent rotate-[-35deg]" />
//       </div>

//       {/* ── HEADER ── */}
//       <div className="flex-none min-w-0 w-full px-4 sm:px-6 lg:px-8 pt-3.5 sm:pt-5 lg:pt-6 pb-3 space-y-4 lg:space-y-5 relative z-10">
//         <div className="flex items-start justify-between gap-3">
//           <div className="min-w-0">
//             <h1 className="text-2xl lg:text-3xl font-bold tracking-tight text-foreground flex flex-wrap items-center gap-x-3 gap-y-1">
//               Donations
//               <Badge variant="secondary" className="font-mono text-xs font-medium bg-muted text-muted-foreground px-2 py-0.5 rounded-md">
//                 {totalCount} {activeFilterCount > 0 ? "matching" : "total"}
//               </Badge>
//             </h1>
//             <p className="text-muted-foreground mt-1 text-xs sm:text-sm">
//               Manage incoming donations, review allocations, and process receipts.
//             </p>
//           </div>

//           <div className="flex items-center gap-2 shrink-0">
//             <Button
//               onClick={() => navigate("/dashboard/donations/new")}
//               className="h-11 lg:h-9 px-3.5 lg:px-4 rounded-xl lg:rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 hover:opacity-90 active:opacity-80 text-xs font-medium shadow-sm"
//             >
//               <Plus className="w-4 h-4 lg:w-3.5 lg:h-3.5 lg:mr-1.5" />
//               <span className="hidden sm:inline">New Donation</span>
//               <span className="sr-only sm:hidden">New Donation</span>
//             </Button>

//             <div className="hidden xl:flex items-center gap-2">
//               <Button variant="ghost" size="sm" onClick={toggleInsights} className="h-9 px-3 text-xs text-muted-foreground hover:text-foreground">
//                 {showInsights ? <ChevronUp className="w-4 h-4 mr-1.5" /> : <ChevronDown className="w-4 h-4 mr-1.5" />}
//                 {showInsights ? "Hide Metrics" : "Show Metrics"}
//               </Button>
//               <Button variant="outline" size="sm" onClick={() => handleOpenExportStudio(exportPool, "executive-ledger")} className="h-9 px-3 rounded-lg border-border hover:bg-muted/50 text-xs font-medium">
//                 <Download className="w-3.5 h-3.5 mr-1.5 text-[#0D9488]" />
//                 Export Ledger & Proofs
//               </Button>
//             </div>

//             <DropdownMenu modal={false}>
//               <DropdownMenuTrigger asChild>
//                 <Button
//                   variant="ghost"
//                   aria-label="More actions"
//                   className={cn(
//                     "xl:hidden group relative h-11 w-11 p-0 rounded-xl",
//                     "border border-border/70 bg-background/60 text-foreground",
//                     "hover:bg-muted hover:border-border hover:text-foreground",
//                     "active:bg-muted/90 active:scale-100",
//                     "data-[state=open]:bg-muted data-[state=open]:border-border data-[state=open]:text-foreground",
//                     "focus:outline-none focus-visible:outline-none focus:ring-0 focus-visible:ring-0",
//                     "touch-manipulation select-none",
//                     "transition-colors duration-150"
//                   )}
//                 >
//                   <MoreHorizontal className="w-5 h-5 text-foreground/85 group-hover:text-foreground transition-colors shrink-0" />
//                 </Button>
//               </DropdownMenuTrigger>
//               <DropdownMenuContent
//                 align="end"
//                 data-lenis-prevent
//                 className="w-56 rounded-xl shadow-xl border border-border/60 bg-popover text-popover-foreground p-1 z-50"
//               >
//                 <DropdownMenuLabel className="text-[11px] uppercase tracking-wider text-muted-foreground">Donations</DropdownMenuLabel>
//                 <DropdownMenuItem onClick={() => handleOpenExportStudio(exportPool, "executive-ledger")} className="rounded-lg cursor-pointer min-h-[44px]">
//                   <Download className="mr-2 h-4 w-4 text-[#0D9488]" /> Export Ledger & Proofs
//                 </DropdownMenuItem>
//                 <DropdownMenuSeparator className="bg-border/40 my-1" />
//                 <DropdownMenuItem onClick={() => { setSelectionMode((v) => !v); if (selectionMode) setSelectedIds(new Set()); }} className="rounded-lg cursor-pointer min-h-[44px] lg:hidden">
//                   <ListChecks className="mr-2 h-4 w-4 opacity-70" /> {selectionMode ? "Exit selection" : "Select donations"}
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
//           <div className="overflow-hidden min-h-0 rounded-2xl">
//             {isInsightsMounted && (
//               <div className="relative pt-1 lg:pt-2 min-w-0 w-full rounded-2xl">
//                 <div className="pointer-events-none absolute right-0 top-1 lg:top-2 bottom-0 w-12 sm:w-16 bg-gradient-to-l from-background via-background/60 to-transparent z-10 rounded-r-2xl lg:hidden" />
//                 <div
//                   ref={ribbonRef}
//                   role="group"
//                   aria-label="Donation metrics"
//                   className="flex overflow-x-auto items-stretch snap-x snap-mandatory rounded-2xl border border-border/80 dark:border-white/10 bg-card/90 dark:bg-[#090d16]/95 backdrop-blur-xl shadow-sm dark:shadow-[0_15px_40px_-10px_rgba(0,0,0,0.5)] w-full [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
//                 >
//                   {/* 1. Total Raised (Clickable GSAP Flip Trigger) */}
//                   <div className="ribbon-placeholder-flip ribbon-segment group/segment relative flex snap-start items-center justify-between px-6 py-4 min-w-[300px] sm:min-w-[320px] shrink-0 xl:shrink xl:flex-1 rounded-l-2xl exclude-stagger">
//                     {!isChartExpanded && (
//                       <div
//                         data-flip-id="total-raised-flip"
//                         onClick={toggleChartExpansion}
//                         className="absolute inset-0 z-10 flex items-center justify-between px-6 py-4 cursor-pointer hover:bg-muted/50 dark:hover:bg-white/5 transition-colors rounded-l-2xl overflow-hidden"
//                       >
//                         <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/10 via-transparent to-transparent opacity-0 group-hover/segment:opacity-100 transition-opacity duration-700 pointer-events-none" />
//                         <div ref={triggerContentRef} className="relative z-10 w-full flex items-center justify-between min-w-0">
//                           <div className="transition-transform duration-500 ease-out group-hover/segment:translate-x-1 min-w-0">
//                             <div className="text-[10px] uppercase tracking-widest text-emerald-600 dark:text-emerald-400 font-bold mb-1.5 flex items-center gap-1.5 whitespace-nowrap">
//                               <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse group-hover/segment:shadow-[0_0_8px_2px_rgba(16,185,129,0.5)] transition-shadow" />
//                               Total Raised
//                             </div>
//                             <div className="flex items-baseline gap-1.5 whitespace-nowrap">
//                               {isOverviewLoading || stats.totalAmount === null ? (
//                                 <Skeleton className="h-7 w-28 rounded-lg bg-muted-foreground/20" />
//                               ) : (
//                                 <span className="font-extrabold tabular-nums text-foreground leading-none tracking-tight transition-all duration-500 ease-out group-hover/segment:drop-shadow-[0_0_12px_rgba(16,185,129,0.25)] text-xl sm:text-2xl whitespace-nowrap inline-flex items-baseline gap-1">
//                                   <span className="text-xs sm:text-sm font-bold text-emerald-600 dark:text-emerald-400 tracking-wider uppercase shrink-0">
//                                     ETB
//                                   </span>
//                                   <span className="tabular-nums">
//                                     {formatCompactCurrency(stats.totalAmount, "").trim()}
//                                   </span>
//                                 </span>
//                               )}
//                             </div>
//                           </div>
//                           <div className="relative z-10 shrink-0 ml-3 sm:ml-4">
//                             <DonationSparkline data={sparklineData} />
//                           </div>
//                         </div>
//                       </div>
//                     )}
//                   </div>

//                   <div className="w-px bg-border/60 dark:bg-white/10 my-3 shrink-0" />

//                   {/* 2. Monthly Velocity */}
//                   <div className="ribbon-segment group/segment relative flex snap-start flex-col justify-center px-6 py-4 min-w-[220px] shrink-0 xl:shrink xl:flex-1 transition-colors hover:bg-muted/50 dark:hover:bg-white/5">
//                     <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold mb-1.5 whitespace-nowrap">Monthly Velocity</div>
//                     <div className="flex items-end gap-2.5 whitespace-nowrap">
//                       {isOverviewLoading || stats.monthlyAmount === null ? (
//                         <Skeleton className="h-6 w-24 rounded-lg bg-muted-foreground/20" />
//                       ) : (
//                         <>
//                           <span className="text-xl font-bold tabular-nums text-foreground leading-none whitespace-nowrap">
//                             {formatCompactCurrency(stats.monthlyAmount, "ETB")}
//                           </span>
//                           <span className={cn(
//                             "text-xs font-medium px-1.5 py-0.5 rounded flex items-center mb-0.5 border whitespace-nowrap shrink-0",
//                             stats.raisedChange >= 0
//                               ? "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20"
//                               : "text-rose-600 dark:text-rose-400 bg-rose-500/10 border-rose-500/20"
//                           )}>
//                             {stats.raisedChange >= 0 ? <ChevronUp className="w-3 h-3 mr-0.5" /> : <ChevronDown className="w-3 h-3 mr-0.5" />}
//                             {Math.abs(stats.raisedChange)}%
//                           </span>
//                         </>
//                       )}
//                     </div>
//                   </div>

//                   <div className="w-px bg-border/60 dark:bg-white/10 my-3 shrink-0" />

//                   {/* 3. Transactions */}
//                   <div className="ribbon-segment group/segment relative flex snap-start items-center gap-4 px-6 py-4 min-w-[200px] shrink-0 xl:shrink xl:flex-1 transition-colors hover:bg-muted/50 dark:hover:bg-white/5">
//                     <div className="w-10 h-10 rounded-xl bg-muted/60 dark:bg-white/5 border border-border/60 dark:border-white/10 flex items-center justify-center text-foreground/70 group-hover/segment:text-foreground transition-colors shadow-sm">
//                       <Activity className="w-5 h-5" />
//                     </div>
//                     <div>
//                       <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold mb-1">Transactions</div>
//                       {isOverviewLoading ? (
//                         <Skeleton className="h-5 w-12 rounded bg-muted-foreground/20 mt-1" />
//                       ) : (
//                         <div className="text-lg font-bold tabular-nums text-foreground leading-none">{stats.totalCount}</div>
//                       )}
//                     </div>
//                   </div>

//                   <div className="w-px bg-border/60 dark:bg-white/10 my-3 shrink-0" />

//                   {/* 4. Recurring Active */}
//                   <div className="ribbon-segment group/segment relative flex snap-start items-center gap-4 px-6 py-4 min-w-[200px] shrink-0 xl:shrink xl:flex-1 transition-colors hover:bg-muted/50 dark:hover:bg-white/5 rounded-r-2xl">
//                     <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-600 dark:text-purple-400 group-hover/segment:scale-110 transition-transform duration-500 shadow-sm">
//                       <RotateCcw className="w-5 h-5" />
//                     </div>
//                     <div>
//                       <div className="text-[10px] uppercase tracking-widest text-purple-600/80 dark:text-purple-400/70 font-semibold mb-1">Recurring Active</div>
//                       {isOverviewLoading ? (
//                         <Skeleton className="h-5 w-12 rounded bg-muted-foreground/20 mt-1" />
//                       ) : (
//                         <div className="text-lg font-bold tabular-nums text-foreground leading-none">{stats.recurringCount}</div>
//                       )}
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             )}
//           </div>
//         </div>

//         {/* ── TOOLBAR ── */}
//         <div className="flex items-center gap-2 lg:gap-3 pt-1 pb-3 border-b border-border/40">
//           <div className="relative group flex-1 lg:max-w-xs">
//             <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-emerald-500 transition-colors pointer-events-none" />
//             <Input
//               placeholder="Search by reference, name..."
//               value={filters.search}
//               onChange={handleSearch}
//               className="pl-9 h-11 lg:h-9 bg-muted/30 lg:bg-transparent border-transparent hover:bg-muted/40 focus:bg-background focus:border-emerald-500/30 focus:ring-4 focus:ring-emerald-500/10 shadow-none rounded-xl lg:rounded-lg text-sm transition-all"
//             />
//           </div>

//           <Button
//             variant="outline"
//             onClick={() => setShowFilterSheet(true)}
//             className={cn(
//               "group lg:hidden relative h-11 shrink-0 gap-2 rounded-xl text-xs font-medium transition-all active:scale-[0.97]",
//               activeFilterCount > 0
//                 ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 hover:text-emerald-500 hover:border-emerald-500/70"
//                 : "border-border/60 bg-background/50 hover:bg-muted/80 text-foreground hover:text-foreground hover:border-border px-3.5"
//             )}
//           >
//             <SlidersHorizontal className={cn(
//               "w-4 h-4 shrink-0 transition-colors",
//               activeFilterCount > 0 ? "text-emerald-500" : "text-muted-foreground group-hover:text-foreground"
//             )} />
//             <span>Filters</span>
//             {activeFilterCount > 0 && (
//               <span className="ml-0.5 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-emerald-500 px-1.5 text-[10px] font-bold tabular-nums text-white">
//                 {activeFilterCount}
//               </span>
//             )}
//           </Button>

//           <Button
//             variant={selectionMode ? "default" : "outline"}
//             onClick={() => {
//               setSelectionMode((v) => !v);
//               if (selectionMode) setSelectedIds(new Set());
//             }}
//             aria-label={selectionMode ? "Exit selection mode" : "Enter selection mode"}
//             className={cn(
//               "group lg:hidden h-11 w-11 shrink-0 p-0 rounded-xl transition-all active:scale-[0.97]",
//               selectionMode
//                 ? "bg-primary text-primary-foreground border-primary hover:bg-primary/90 hover:brightness-110 shadow-sm"
//                 : "border-border/60 bg-background/50 hover:bg-muted/80 text-foreground hover:text-foreground hover:border-border"
//             )}
//           >
//             <ListChecks className={cn(
//               "w-4 h-4 shrink-0 transition-colors",
//               selectionMode ? "text-primary-foreground" : "text-muted-foreground group-hover:text-foreground"
//             )} />
//           </Button>

//           <div className="hidden lg:flex flex-1 items-center gap-3">
//             <div className="h-4 w-px bg-border mx-1" />

//             <Select value={filters.status || "all"} onValueChange={(val) => handleFilterChange("status", val)}>
//               <SelectTrigger
//                 className={cn(
//                   "h-9 w-auto gap-2 border-transparent shadow-none px-3 focus:ring-0 rounded-lg text-sm font-medium transition-colors",
//                   filters.status
//                     ? "bg-emerald-500/10 hover:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
//                     : "bg-transparent hover:bg-muted/40 text-muted-foreground hover:text-foreground"
//                 )}
//               >
//                 <CheckCircle2 className="w-3.5 h-3.5 opacity-70" />
//                 <span>{filters.status ? STATUS_LABELS[filters.status] || filters.status : "Status"}</span>
//               </SelectTrigger>
//               <SelectContent className="rounded-xl shadow-lg border-border/40">
//                 <SelectItem value="all">All Statuses</SelectItem>
//                 <SelectItem value="completed">Completed</SelectItem>
//                 <SelectItem value="pending">Pending</SelectItem>
//                 <SelectItem value="failed">Failed</SelectItem>
//                 <SelectItem value="deleted">Deleted Only</SelectItem>
//               </SelectContent>
//             </Select>

//             <Popover open={rangeOpen} onOpenChange={setRangeOpen}>
//               <PopoverTrigger asChild>
//                 <Button variant="ghost" size="sm" className="h-9 px-3 text-muted-foreground hover:text-foreground hover:bg-muted/40 rounded-lg text-sm font-medium">
//                   <Calendar className="w-3.5 h-3.5 mr-2" />
//                   {dateRange?.from ? (
//                     dateRange.to ? `${format(dateRange.from, "LLL dd, y")} - ${format(dateRange.to, "LLL dd, y")}` : format(dateRange.from, "LLL dd, y")
//                   ) : <span>Pick a date range</span>}
//                 </Button>
//               </PopoverTrigger>
//               <PopoverContent align="start" className="w-auto p-3.5 rounded-2xl shadow-2xl border border-border/60 z-50">
//                 <div className="mb-3 flex flex-wrap gap-1.5 pb-3 border-b border-border/40">
//                   {presets.map((preset) => (
//                     <button
//                       key={preset.key}
//                       onClick={() => applyPreset(preset.from, preset.to)}
//                       className={cn("inline-flex h-7 items-center rounded-full px-3 text-xs font-medium", isPresetActive(preset.from, preset.to) ? "bg-emerald-500 text-white" : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground")}
//                     >
//                       {preset.label}
//                     </button>
//                   ))}
//                 </div>
//                 <CalendarPicker mode="range" selected={dateRange} onSelect={(range) => {
//                   setDateRange(range);
//                   setFilters(prev => ({ ...prev, startDate: range?.from ? format(range.from, "yyyy-MM-dd") : undefined, endDate: range?.to ? format(range.to, "yyyy-MM-dd") : undefined, page: 1 }));
//                   if (range?.from && range?.to) setRangeOpen(false);
//                 }} numberOfMonths={2} className="rounded-xl border border-border/30 bg-card/40 p-2" />
//               </PopoverContent>
//             </Popover>

//             <Popover>
//               <PopoverTrigger asChild>
//                 <Button variant="ghost" size="sm" className="h-9 px-3 text-muted-foreground hover:text-foreground hover:bg-muted/40 rounded-lg ml-auto text-sm font-medium transition-all active:scale-[0.97]">
//                   <SlidersHorizontal className="w-3.5 h-3.5 mr-2" /> More Filters
//                   {extendedFilterCount > 0 && (
//                     <span className="ml-2 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-emerald-500 px-1 text-[10px] font-bold text-white tabular-nums">
//                       {extendedFilterCount}
//                     </span>
//                   )}
//                 </Button>
//               </PopoverTrigger>
//               <PopoverContent
//                 align="end"
//                 side="bottom"
//                 sideOffset={8}
//                 className="w-96 p-4 rounded-2xl shadow-2xl border-border/60 bg-popover/95 backdrop-blur-md max-h-[450px] overflow-y-auto overscroll-contain z-50 [scrollbar-width:thin]"
//               >
//                 <DonationMoreFiltersContent
//                   filters={filters}
//                   onFilterChange={handleFilterChange}
//                   onReset={handleResetExtendedFilters}
//                 />
//               </PopoverContent>
//             </Popover>
//           </div>
//         </div>
//       </div>

//       {/* ── RECORD LIST ── */}
//       <div
//         className={cn(
//           "flex-1 min-h-0 flex flex-col px-4 sm:px-6 lg:px-8 pb-4 w-full min-w-0",
//           selectedIds.size > 0 && isCardView && "pb-[calc(6.5rem+env(safe-area-inset-bottom))]"
//         )}
//         onClick={() => setContextMenuDonation(null)}
//       >
//         {isCardView ? (
//           <div className="relative flex-1 min-h-0 flex flex-col w-full min-w-0">
//             <div
//               ref={tableBodyRef}
//               data-lenis-prevent
//               onScroll={handleTableScroll}
//               className="relative [overflow-anchor:none] flex-1 min-h-0 overflow-y-auto overflow-x-hidden rounded-t-2xl flex flex-col gap-3.5 pb-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden w-full min-w-0"
//             >
//               {selectionMode && (
//                 <div
//                   className={cn(
//                     "sticky top-0 z-30 isolate [transform:translateZ(0)] flex items-center justify-between gap-3 px-3.5 py-2 mb-1 transition-all duration-300",
//                     isScrolled
//                       ? "bg-background/60 dark:bg-background/60 backdrop-blur-xl border border-white/20 dark:border-white/10 shadow-lg rounded-2xl"
//                       : "bg-muted/30 border border-border/40 rounded-2xl"
//                   )}
//                 >
//                   <label className="flex flex-1 items-center gap-3 text-xs font-medium text-foreground cursor-pointer select-none">
//                     <Checkbox
//                       checked={allSelected}
//                       onCheckedChange={toggleSelectAll}
//                       className="h-5 w-5 border-muted-foreground/40 data-[state=checked]:bg-primary data-[state=checked]:border-primary"
//                     />
//                     <span>{allSelected ? "Deselect all" : "Select all"}</span>
//                     <span className="text-muted-foreground tabular-nums font-semibold">({sortedDonations.length})</span>
//                   </label>
//                   <Button
//                     variant="ghost"
//                     onClick={() => setSortOrder(p => p === "asc" ? "desc" : "asc")}
//                     className="h-10 gap-1.5 rounded-xl px-3 text-xs font-medium text-muted-foreground hover:text-foreground active:bg-muted"
//                   >
//                     {sortOrder === "desc" ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
//                     {sortOrder === "desc" ? "Newest" : "Oldest"}
//                   </Button>
//                 </div>
//               )}

//               {!selectionMode && sortedDonations.length > 0 && (
//                 <div
//                   className={cn(
//                     "sticky top-0 z-30 isolate [transform:translateZ(0)] flex items-center justify-between gap-2 px-2.5 py-1 mb-1 transition-all duration-300",
//                     isScrolled
//                       ? "bg-background/60 dark:bg-background/60 backdrop-blur-xl border border-white/20 dark:border-white/10 shadow-lg px-3.5 py-2 rounded-2xl"
//                       : "bg-transparent border border-transparent py-1 px-2.5 rounded-2xl"
//                   )}
//                 >
//                   <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
//                     {sortedDonations.length} shown
//                   </span>
//                   <Button
//                     variant="ghost"
//                     onClick={() => setSortOrder(p => p === "asc" ? "desc" : "asc")}
//                     className="h-10 gap-1.5 rounded-xl px-3 text-xs font-medium text-muted-foreground hover:text-foreground active:bg-muted"
//                   >
//                     {sortOrder === "desc" ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
//                     {sortOrder === "desc" ? "Newest" : "Oldest"}
//                   </Button>
//                 </div>
//               )}

//               <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4 w-full min-w-0">
//                 {isInitialLoading ? (
//                   Array.from({ length: 6 }).map((_, i) => (
//                     <div key={i} className="rounded-2xl border border-border/40 bg-card/40 p-4 sm:p-5 space-y-3">
//                       <div className="flex items-start gap-3">
//                         <Skeleton className="h-9 w-9 rounded-xl" />
//                         <div className="flex-1 space-y-2">
//                           <Skeleton className="h-4 w-2/3" />
//                           <Skeleton className="h-3 w-1/2" />
//                         </div>
//                       </div>
//                       <div className="flex gap-1.5">
//                         <Skeleton className="h-6 w-20 rounded-full" />
//                         <Skeleton className="h-6 w-16 rounded-full" />
//                       </div>
//                     </div>
//                   ))
//                 ) : sortedDonations.length === 0 ? (
//                   <div className="py-16 text-center col-span-full" ref={emptyStateRef}>
//                     <div className="empty-icon mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-muted/50 border border-border/40 shadow-sm">
//                       <Search className="h-6 w-6 text-muted-foreground/60" />
//                     </div>
//                     <p className="text-sm font-semibold">No donations found</p>
//                     {emptyStateClearButton}
//                   </div>
//                 ) : (
//                   <>
//                     {sortedDonations.map((d: any, idx: number) => (
//                       <React.Fragment key={d._id}>
//                         {paginationMode === "stream" && pageStartAt.has(idx) && (
//                           <StreamPageWaymarker
//                             className="col-span-full my-2 rounded-[16px] border border-white/[0.08]"
//                             page={pageStartAt.get(idx)!}
//                             limit={limit}
//                             total={totalCount}
//                             resourceName="Donations"
//                           />
//                         )}
//                         <DonationRecord
//                           donation={d}
//                           t={t}
//                           isCardView
//                           columns={columns}
//                           gridTemplate={gridTemplate}
//                           columnTier={columnTier}
//                           hasHover={hasHover}
//                           selectionMode={selectionMode}
//                           isSelected={selectedIds.has(d._id)}
//                           isContextTarget={contextMenuDonation?._id === d._id}
//                           actions={actionsByDonation.get(d._id) || []}
//                           onOpen={handleOpenDonation}
//                           onToggleSelect={toggleSelect}
//                           onContextRequest={handleContextRequest}
//                         />
//                       </React.Fragment>
//                     ))}
//                   </>
//                 )}
//               </div>

//               {/* Hold-to-Load Circular Sentinel for Stream Pagination */}
//               {paginationMode === "stream" && totalPages > 1 && (
//                 <div key={maxLoadedPage} ref={sentinelSlotRef}>
//                   <HoldToLoadSentinel
//                     activePage={maxLoadedPage}
//                     totalPages={totalPages}
//                     totalCount={totalCount}
//                     resourceName="donations"
//                     isLoadingMore={isLoadingMore || (isListFetching && donations.length > 0)}
//                     onLoadMore={handleLoadMore}
//                     loadError={loadFailed}
//                     onRetry={handleRetryLoad}
//                     loadingSince={loadStartRef.current}
//                     scrollContainerRef={tableBodyRef}
//                   />
//                 </div>
//               )}
//               {exitingSentinelEl}
//             </div>
//           </div>
//         ) : (
//           <div className={cn("w-full flex flex-col border border-border/40 rounded-2xl bg-card/30 shadow-sm overflow-hidden relative transition-[height,min-height] duration-500 ease-in-out mb-2", isAccordionOpen ? "h-[calc(100vh-23.5rem)] min-h-[360px]" : "h-[calc(100vh-17.5rem)] min-h-[480px]")}>
//             <div
//               style={{ gridTemplateColumns: gridTemplate, clipPath: "inset(0 round 1rem 1rem 0 0)" }}
//               className={cn(
//                 "absolute top-0 left-0 right-0 grid items-center gap-4 py-3.5 px-5 text-[13px] font-semibold text-muted-foreground uppercase tracking-wider select-none z-20 transition-all duration-300 rounded-t-2xl",
//                 isScrolled
//                   ? "bg-background/60 backdrop-blur-xl border-b border-border/60 shadow-sm"
//                   : "bg-card/25 backdrop-blur-md border-b border-transparent shadow-none"
//               )}
//             >
//               <div className="flex items-center justify-center">
//                 <Checkbox
//                   checked={allSelected}
//                   onCheckedChange={toggleSelectAll}
//                   aria-label="Select all donations"
//                   className="border-muted-foreground/30 data-[state=checked]:bg-primary data-[state=checked]:border-primary"
//                 />
//               </div>
//               {columns.includes("reference") && <div>Reference</div>}
//               {columns.includes("donor") && (
//                 <div
//                   onClick={() => { setSortField("donor"); setSortOrder(p => sortField === "donor" && p === "asc" ? "desc" : "asc"); }}
//                   className="flex items-center gap-1.5 cursor-pointer hover:text-foreground transition-colors"
//                 >
//                   <span>Donor</span>
//                   <div className="flex flex-col ml-0.5">
//                     <ChevronUp className={cn("w-3 h-3 -mb-1", sortField === "donor" && sortOrder === "asc" ? "opacity-100 text-primary font-bold" : "opacity-30")} />
//                     <ChevronDown className={cn("w-3 h-3", sortField === "donor" && sortOrder === "desc" ? "opacity-100 text-primary font-bold" : "opacity-30")} />
//                   </div>
//                 </div>
//               )}
//               {columns.includes("amount") && <div>Amount</div>}
//               {columns.includes("type") && <div>Type & Status</div>}
//               {columns.includes("date") && (
//                 <div
//                   onClick={() => { setSortField("date"); setSortOrder(p => sortField === "date" && p === "asc" ? "desc" : "asc"); }}
//                   className="flex items-center gap-1.5 cursor-pointer hover:text-foreground transition-colors"
//                 >
//                   <span>Date</span>
//                   <div className="flex flex-col ml-0.5">
//                     <ChevronUp className={cn("w-3 h-3 -mb-1", sortField === "date" && sortOrder === "asc" ? "opacity-100 text-primary font-bold" : "opacity-30")} />
//                     <ChevronDown className={cn("w-3 h-3", sortField === "date" && sortOrder === "desc" ? "opacity-100 text-primary font-bold" : "opacity-30")} />
//                   </div>
//                 </div>
//               )}
//               {columns.includes("classification") && <div>Classification</div>}
//               {columns.includes("allocated") && <div>Allocated</div>}
//               <div className="text-right">Actions</div>
//             </div>

//             <div
//               className="flex-1 h-full overflow-y-auto overflow-x-hidden [overflow-anchor:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden pt-[48px] relative z-0"
//               data-lenis-prevent
//               ref={tableBodyRef}
//               onScroll={handleTableScroll}
//               style={{ scrollPaddingTop: 48 }}
//             >
//               <div className="flex flex-col relative z-0">
//                 {isInitialLoading ? (
//                   Array.from({ length: 10 }).map((_, i) => (
//                     <div key={i} style={{ gridTemplateColumns: gridTemplate }} className="grid items-center gap-4 py-3.5 px-5 border-b border-border/10">
//                       <div className="flex justify-center"><Skeleton className="h-4 w-4 rounded" /></div>
//                       {columns.includes("reference") && <Skeleton className="h-5 w-20 rounded" />}
//                       {columns.includes("donor") && <div className="flex items-center gap-2.5"><Skeleton className="h-7 w-7 rounded-full" /><Skeleton className="h-4 w-28 rounded" /></div>}
//                       {columns.includes("amount") && <Skeleton className="h-4 w-16 rounded" />}
//                       {columns.includes("type") && <div className="space-y-1"><Skeleton className="h-4 w-16 rounded-full" /><Skeleton className="h-3 w-14 rounded-full" /></div>}
//                       {columns.includes("date") && <Skeleton className="h-4 w-20 rounded" />}
//                       {columns.includes("classification") && <Skeleton className="h-4 w-20 rounded-full" />}
//                       {columns.includes("allocated") && <Skeleton className="h-4 w-24 rounded" />}
//                       <div className="flex justify-end"><Skeleton className="h-7 w-7 rounded-md" /></div>
//                     </div>
//                   ))
//                 ) : sortedDonations.length === 0 ? (
//                   <div className="py-20 text-center" ref={emptyStateRef}>
//                     <div className="empty-icon w-14 h-14 bg-muted/50 flex items-center justify-center mx-auto mb-5 rounded-2xl"><Search className="w-6 h-6 opacity-60" /></div>
//                     <p className="text-sm font-semibold">No donations found</p>
//                     {emptyStateClearButton}
//                   </div>
//                 ) : (
//                   <>
//                     {sortedDonations.map((d: any, idx: number) => (
//                       <React.Fragment key={d._id}>
//                         {paginationMode === "stream" && pageStartAt.has(idx) && (
//                           <StreamPageWaymarker
//                             page={pageStartAt.get(idx)!}
//                             limit={limit}
//                             total={totalCount}
//                             resourceName="Donations"
//                           />
//                         )}
//                         <DonationRecord
//                           donation={d}
//                           t={t}
//                           isCardView={false}
//                           columns={columns}
//                           gridTemplate={gridTemplate}
//                           columnTier={columnTier}
//                           hasHover={hasHover}
//                           selectionMode={false}
//                           isSelected={selectedIds.has(d._id)}
//                           isContextTarget={contextMenuDonation?._id === d._id}
//                           actions={actionsByDonation.get(d._id) || []}
//                           onOpen={handleOpenDonation}
//                           onToggleSelect={toggleSelect}
//                           onContextRequest={handleContextRequest}
//                         />
//                       </React.Fragment>
//                     ))}
//                   </>
//                 )}
//               </div>

//               {/* Hold-to-Load Circular Sentinel for Stream Pagination */}
//               {paginationMode === "stream" && totalPages > 1 && (
//                 <div key={maxLoadedPage} ref={sentinelSlotRef}>
//                   <HoldToLoadSentinel
//                     activePage={maxLoadedPage}
//                     totalPages={totalPages}
//                     totalCount={totalCount}
//                     resourceName="donations"
//                     isLoadingMore={isLoadingMore || (isListFetching && donations.length > 0)}
//                     onLoadMore={handleLoadMore}
//                     loadError={loadFailed}
//                     onRetry={handleRetryLoad}
//                     loadingSince={loadStartRef.current}
//                     scrollContainerRef={tableBodyRef}
//                   />
//                 </div>
//               )}
//               {exitingSentinelEl}
//             </div>
//           </div>
//         )}
//       </div>

//       {/* ── Kinetic Dial Bead Pagination Controller ── */}
//       {totalPages > 1 && (
//         <KineticDialBead
//           activePage={activePage}
//           totalPages={totalPages}
//           mode={paginationMode}
//           onPageJump={handleDialPageJump}
//           onModeToggle={() => setPaginationMode(paginationMode === "stream" ? "paged" : "stream")}
//           onScrollToTop={handleScrollToTop}
//           className={selectedIds.size > 0 ? "mb-16" : ""}
//         />
//       )}

//       {/* ── BULK ACTION DOCK ── */}
//       {isBulkDockMounted && (
//         <div ref={bulkDockRef} onMouseLeave={hasHover ? () => handleDockMouseLeave(bulkPillRef) : undefined} className={cn("fixed z-[100] bg-background/90 lg:bg-background/75 text-foreground border-border/60 backdrop-blur-xl ring-1 ring-white/10", "shadow-[0_-8px_30px_rgba(0,0,0,0.18)] lg:shadow-[0_20px_50px_rgba(0,0,0,0.25)]", isCardView ? "bottom-0 left-0 right-0 border-t px-3 pt-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] flex flex-col gap-2" : "bottom-6 left-1/2 w-max max-w-[92vw] rounded-full border px-4 py-2 flex items-center gap-2.5")}>
//           {hasHover && !isCardView && <div ref={bulkPillRef} className="absolute bg-muted/80 backdrop-blur-md rounded-full pointer-events-none opacity-0 z-0 shadow-sm border border-border/40" />}
//           {isCardView ? (
//             <>
//               <div className="flex items-center justify-between gap-2">
//                 <span className="rounded-full border border-primary/25 bg-primary/15 px-2.5 py-1 text-xs font-semibold text-primary">{selectedIds.size} selected</span>
//                 <Button variant="ghost" onClick={() => { setSelectedIds(new Set()); setSelectionMode(false); }} className="h-11 w-11 rounded-xl p-0"><X className="h-5 w-5" /></Button>
//               </div>
//               <div className="grid grid-cols-2 gap-2">
//                 <Button onClick={() => {
//                   const selectedList = selectablePool.filter((d: any) => selectedIds.has(d._id));
//                   handleOpenExportStudio(selectedList.length > 0 ? selectedList : exportPool, "executive-ledger");
//                 }} className="h-12 flex-col gap-0.5 rounded-xl bg-primary/10 text-primary hover:bg-primary/20 text-[11px]"><Download className="h-4 w-4 text-[#0D9488]" /> Export Proofs</Button>
//                 <Button variant="outline" className="h-12 flex-col gap-0.5 rounded-xl text-[11px]"><Trash2 className="h-4 w-4 text-destructive" /> Delete</Button>
//               </div>
//             </>
//           ) : (
//             <>
//               <span onMouseEnter={() => handleDockMouseLeave(bulkPillRef)} className="relative z-10 text-xs font-semibold px-2.5 py-1 rounded-full bg-primary/15 text-primary border border-primary/25 tabular-nums">{selectedIds.size} selected</span>
//               <div className="h-4 w-px bg-border/60 relative z-10" />
//               <Button size="sm" variant="ghost" onClick={() => {
//                 const selectedList = selectablePool.filter((d: any) => selectedIds.has(d._id));
//                 handleOpenExportStudio(selectedList.length > 0 ? selectedList : exportPool, "executive-ledger");
//               }} onMouseEnter={(e) => handleDockItemHover(e, bulkDockRef, bulkPillRef)} className="relative z-10 h-8 text-xs hover:bg-transparent rounded-full font-medium"><Download className="w-3.5 h-3.5 mr-1.5 text-[#0D9488]" /> Export Proofs</Button>
//               <Button size="sm" variant="ghost" onMouseEnter={(e) => handleDockItemHover(e, bulkDockRef, bulkPillRef)} className="relative z-10 h-8 text-xs text-destructive hover:bg-transparent hover:text-destructive rounded-full font-medium"><Trash2 className="w-3.5 h-3.5 mr-1.5" /> Delete</Button>
//               <div className="h-4 w-px bg-border/60 relative z-10" />
//               <Button size="sm" variant="ghost" onClick={() => setSelectedIds(new Set())} onMouseEnter={(e) => handleDockItemHover(e, bulkDockRef, bulkPillRef)} className="relative z-10 h-8 w-8 p-0 rounded-full"><X className="w-4 h-4" /></Button>
//             </>
//           )}
//         </div>
//       )}

//       {/* ── CONTEXT DOCK (DESKTOP) ── */}
//       {isContextDockMounted && displayContextDonation && (
//         <div ref={contextDockRef} onMouseLeave={() => handleDockMouseLeave(contextPillRef)} className="fixed bottom-6 left-1/2 z-[100] bg-background/75 text-foreground px-4 py-2 rounded-full shadow-[0_20px_50px_rgba(0,0,0,0.25)] flex items-center gap-2.5 border border-border/60 backdrop-blur-xl ring-1 ring-white/10 w-max max-w-[92vw]">
//           <div ref={contextPillRef} className="absolute bg-muted/80 backdrop-blur-md rounded-full pointer-events-none opacity-0 z-0 shadow-sm border border-border/40" />
//           <span onMouseEnter={() => handleDockMouseLeave(contextPillRef)} className="relative z-10 text-xs font-semibold px-2.5 py-1 rounded-full bg-primary/15 text-primary border border-primary/25 max-w-[160px] truncate">{getReferenceLabel(displayContextDonation)}</span>
//           <div className="h-4 w-px bg-border/60 relative z-10" />
//           <Button size="sm" variant="ghost" onClick={() => navigate(`/dashboard/donations/${displayContextDonation._id}`)} onMouseEnter={(e) => handleDockItemHover(e, contextDockRef, contextPillRef)} className="relative z-10 h-8 text-xs hover:bg-transparent rounded-full font-medium"><Eye className="w-3.5 h-3.5 mr-1.5 text-blue-500" /> View</Button>
//           <Button size="sm" variant="ghost" onClick={() => navigate(`/dashboard/donations/edit/${displayContextDonation._id}`)} onMouseEnter={(e) => handleDockItemHover(e, contextDockRef, contextPillRef)} className="relative z-10 h-8 text-xs hover:bg-transparent rounded-full font-medium"><Edit2 className="w-3.5 h-3.5 mr-1.5 text-amber-500" /> Edit</Button>
//           <Button size="sm" variant="ghost" onClick={() => handleDelete(displayContextDonation._id)} onMouseEnter={(e) => handleDockItemHover(e, contextDockRef, contextPillRef)} className="relative z-10 h-8 text-xs text-destructive hover:bg-transparent hover:text-destructive rounded-full font-medium"><Trash2 className="w-3.5 h-3.5 mr-1.5" /> Delete</Button>
//           <div className="h-4 w-px bg-border/60 relative z-10" />
//           <Button size="sm" variant="ghost" onClick={() => setContextMenuDonation(null)} onMouseEnter={(e) => handleDockItemHover(e, contextDockRef, contextPillRef)} className="relative z-10 h-8 w-8 p-0 rounded-full"><X className="w-4 h-4" /></Button>
//         </div>
//       )}

//       {/* ── MOBILE CONTEXT SHEET ── */}
//       <Sheet open={showContextSheet} onOpenChange={(open) => { if (!open) setContextMenuDonation(null); }}>
//         <SheetContent side="bottom" className="rounded-t-3xl border-t border-border/60 p-0 pb-[env(safe-area-inset-bottom)] [&>button]:hidden">
//           <SheetHandle onClose={() => setContextMenuDonation(null)} />
//           <SheetHeader className="px-5 pt-5 pb-3 text-left">
//             <SheetTitle className="truncate">{displayContextDonation?.donorName || "Anonymous"}</SheetTitle>
//             <SheetDescription className="text-xs">{getReferenceLabel(displayContextDonation)}</SheetDescription>
//           </SheetHeader>
//           <div className="flex flex-col gap-1 border-t border-border/40 px-3 py-3">
//             {displayContextDonation && (actionsByDonation.get(displayContextDonation._id) || buildActions(displayContextDonation)).map((a) => (
//               <button key={a.key} onClick={() => { a.run(); setContextMenuDonation(null); }} className={cn("flex min-h-[52px] items-center gap-3.5 rounded-xl px-3 text-left text-sm font-medium", a.tone === "destructive" ? "text-destructive active:bg-destructive/10" : "text-foreground active:bg-muted")}>
//                 <span className={cn("flex h-9 w-9 items-center justify-center rounded-xl bg-muted/40", a.tone === "destructive" && "bg-destructive/10 text-destructive")}><a.icon className="h-4 w-4" /></span>
//                 {a.label}
//               </button>
//             ))}
//           </div>
//           <div className="border-t border-border/40 p-3"><Button variant="outline" onClick={() => setContextMenuDonation(null)} className="h-12 w-full rounded-xl">Cancel</Button></div>
//         </SheetContent>
//       </Sheet>

//       {/* ── MOBILE FILTER SHEET ── */}
//       <Sheet open={showFilterSheet} onOpenChange={setShowFilterSheet}>
//         <SheetContent side="bottom" data-lenis-prevent className="rounded-t-3xl border-t border-border/60 p-0 flex flex-col [&>button]:hidden max-h-[88svh]">
//           <SheetHandle onClose={() => setShowFilterSheet(false)} />
//           <SheetHeader className="px-5 pt-5 pb-3 text-left shrink-0">
//             <SheetTitle className="text-base font-bold tracking-tight">Filters</SheetTitle>
//             <SheetDescription className="text-xs">
//               {activeFilterCount > 0 ? `${activeFilterCount} active` : "No filters applied"}
//             </SheetDescription>
//           </SheetHeader>
//           <div className="flex-1 overflow-y-auto px-5 py-3 border-t border-border/40" data-lenis-prevent>
//             {/* Status Select */}
//             <div className="space-y-1.5 mb-4">
//               <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
//                 <CheckCircle2 className="w-3.5 h-3.5 text-primary" /> Status
//               </label>
//               <Select value={filters.status || "all"} onValueChange={(val) => handleFilterChange("status", val)}>
//                 <SelectTrigger className="h-10 rounded-xl bg-muted/20 border-border/60 text-xs"><SelectValue placeholder="All Statuses" /></SelectTrigger>
//                 <SelectContent className="rounded-xl">
//                   <SelectItem value="all">All Statuses</SelectItem>
//                   <SelectItem value="completed">Completed</SelectItem>
//                   <SelectItem value="pending">Pending</SelectItem>
//                   <SelectItem value="failed">Failed</SelectItem>
//                   <SelectItem value="deleted">Deleted Only</SelectItem>
//                 </SelectContent>
//               </Select>
//             </div>

//             {/* Extended Filters Content */}
//             <DonationMoreFiltersContent
//               filters={filters}
//               onFilterChange={handleFilterChange}
//               onReset={handleResetExtendedFilters}
//               onClose={() => setShowFilterSheet(false)}
//             />
//           </div>
//         </SheetContent>
//       </Sheet>

//       {/* ── EXPANDED OVERLAY BACKDROP & MODAL ── */}
//       <div
//         ref={expandedOverlayRef}
//         className={`fixed inset-0 bg-background/80 dark:bg-black/80 backdrop-blur-md z-[150] opacity-0 invisible ${isChartExpanded ? '!visible pointer-events-auto' : 'pointer-events-none'}`}
//         onClick={toggleChartExpansion}
//       />

//       {/* ── EXPANDED MODAL (Root Level with True Viewport Centering) ── */}
//       {isChartExpanded && (
//         <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-6 md:p-8 pointer-events-none">
//           <div
//             data-flip-id="total-raised-flip"
//             className="expanded-modal-flip relative w-full max-w-5xl h-[80vh] sm:h-[70vh] bg-card text-card-foreground border border-border/80 rounded-3xl shadow-2xl flex flex-col pointer-events-auto overflow-hidden"
//           >
//             <div ref={chartContentRef} className="flex flex-col w-full h-full opacity-0 overflow-y-auto sm:overflow-hidden">
//               <div className="relative z-10 p-5 sm:p-8 pb-4 flex flex-col sm:flex-row justify-between items-start gap-4 border-b border-border/40 shrink-0 bg-card">
//                 <div className="pr-10 sm:pr-0">
//                   <div className="text-[10px] uppercase tracking-widest text-emerald-600 dark:text-emerald-400 font-bold mb-1.5 flex items-center gap-1.5">
//                     <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
//                     Total Raised
//                   </div>
//                   <div className="flex items-baseline gap-1 flex-wrap">
//                     <span className="font-extrabold tabular-nums text-foreground leading-none tracking-tight text-3xl sm:text-4xl">
//                       {isOverviewLoading || stats.totalAmount === null ? (
//                         <Skeleton className="h-9 w-44 rounded-lg bg-muted-foreground/20" />
//                       ) : (
//                         formatCurrency(stats.totalAmount)
//                       )}
//                     </span>
//                     <span className="text-sm text-muted-foreground font-semibold ml-2">all time</span>
//                   </div>
//                   <div ref={periodSumRef} className="text-xs text-muted-foreground font-medium mt-2 opacity-0">
//                     <span className="text-foreground font-bold">{formatCurrency(computedPeriodTotal)}</span> raised in {timeRange === 'Total' ? 'all recorded periods' : `the last ${timeRange}`}
//                   </div>
//                 </div>

//                 <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
//                   <div className="flex flex-wrap bg-muted/60 dark:bg-muted/40 p-1 rounded-xl border border-border/50 max-w-full">
//                     {(['1M', '3M', '6M', '1Y', 'Total'] as const).map((range) => (
//                       <button
//                         key={range}
//                         onClick={(e) => { e.stopPropagation(); setTimeRange(range); }}
//                         className={cn(
//                           "px-3 sm:px-4 py-1.5 text-xs font-bold rounded-lg transition-all duration-300 shrink-0",
//                           timeRange === range
//                             ? "bg-background text-foreground shadow-sm ring-1 ring-border/50"
//                             : "text-muted-foreground hover:text-foreground"
//                         )}
//                       >
//                         {range}
//                       </button>
//                     ))}
//                   </div>
//                   <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); toggleChartExpansion(); }} className="absolute top-4 right-4 sm:relative sm:top-0 sm:right-0 shrink-0 rounded-full hover:bg-muted text-muted-foreground bg-background/50 border border-border/30">
//                     <X className="w-5 h-5" />
//                   </Button>
//                 </div>
//               </div>

//               <div className="flex-1 w-full relative p-4 sm:p-8 bg-card flex flex-col justify-center min-h-[300px] sm:min-h-[380px]">
//                 <div className="absolute inset-0 bg-gradient-to-b from-transparent to-background/50 pointer-events-none" />
//                 {isTrendsLoading ? (
//                   <div className="w-full h-[300px] sm:h-[360px] flex items-center justify-center">
//                     <div className="flex flex-col items-center gap-3 text-muted-foreground">
//                       <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
//                       <p className="text-xs font-medium">Loading trend data...</p>
//                     </div>
//                   </div>
//                 ) : (
//                   <div className="w-full h-[300px] sm:h-[360px] min-h-[280px]">
//                     <ResponsiveContainer width="100%" height="100%">
//                       <AreaChart data={activeChartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
//                         <defs>
//                           <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
//                             <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
//                             <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
//                           </linearGradient>
//                           <linearGradient id="colorInKind" x1="0" y1="0" x2="0" y2="1">
//                             <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
//                             <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
//                           </linearGradient>
//                         </defs>
//                         <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" className="opacity-10" />
//                         <XAxis
//                           dataKey="name"
//                           axisLine={false}
//                           tickLine={false}
//                           tick={{ fill: 'currentColor', opacity: 0.6, fontSize: 12 }}
//                           dy={10}
//                         />
//                         <YAxis
//                           width={75}
//                           axisLine={false}
//                           tickLine={false}
//                           tick={{ fill: 'currentColor', opacity: 0.6, fontSize: 12 }}
//                           tickFormatter={(value) => formatCompactCurrency(value, "ETB")}
//                         />
//                         <Tooltip
//                           content={<CustomTooltip />}
//                           cursor={{ stroke: 'currentColor', strokeWidth: 1, strokeDasharray: '4 4', opacity: 0.2 }}
//                         />
//                         <Area type="monotone" dataKey="amount" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorAmount)" isAnimationActive={true} animationDuration={800} animationEasing="ease-in-out" />
//                         <Area type="monotone" dataKey="inKind" stroke="#8b5cf6" strokeWidth={2} fillOpacity={1} fill="url(#colorInKind)" isAnimationActive={true} animationDuration={800} animationEasing="ease-in-out" />
//                       </AreaChart>
//                     </ResponsiveContainer>
//                   </div>
//                 )}
//               </div>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* Legal Proof & Export Studio */}
//       <DonationExportStudio
//         open={exportStudioOpen}
//         onOpenChange={setExportStudioOpen}
//         donations={selectedExportDonations.length > 0 ? selectedExportDonations : (exportPool.length > 0 ? exportPool : donations)}
//         initialDocumentType={exportStudioMode}
//         contextTitle={
//           exportStudioMode === "single-receipt"
//             ? "Single Donation Tax Proof"
//             : `Certified Audit Ledger (${selectedExportDonations.length > 0 ? selectedExportDonations.length : (exportPool.length || donations.length)} records)`
//         }
//       />
//     </div>
//   );
// };

// export default Donations2;

import React, { useState, useMemo, useRef, useLayoutEffect, useEffect, useCallback, useSyncExternalStore } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import gsap from "gsap";
import { Flip } from "gsap/Flip";

gsap.registerPlugin(Flip);
import {
  Search, Plus, Filter, MoreHorizontal, ChevronDown, ChevronUp, ChevronLeft, ChevronRight, ArrowUpDown,
  Download, DollarSign, User, Clock, Trash2, Eye, Edit2, Calendar, CheckCircle2,
  AlertCircle, ShieldCheck, X, SlidersHorizontal, RotateCcw, Heart, Tag, Baby, Accessibility, Home, Layers, Globe, Activity, RotateCcw as RotateCcwIcon, Zap, Check, CheckCircle, ListChecks, CalendarDays, Loader2
} from "lucide-react";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

import { donationApi, dashboardApi } from "@/services/api.service";
import { DonationFilters, Donation } from "@/types/api";
import { formatCompactCurrency } from "@/utils/currencyFormat";
import { useHybridPaginationState } from "@/hooks/useHybridPagination";
import { StreamPageWaymarker } from "@/components/dashboard/pagination/StreamPageWaymarker";
import { KineticDialBead } from "@/components/dashboard/pagination/KineticDialBead";
import { HoldToLoadSentinel } from "@/components/dashboard/pagination/HoldToLoadSentinel";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger, DropdownMenuLabel
} from "@/components/ui/dropdown-menu";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Popover, PopoverContent, PopoverTrigger,
} from "@/components/ui/popover";
import {
  Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle,
} from "@/components/ui/sheet";
import { Checkbox } from "@/components/ui/checkbox";
import { Calendar as CalendarPicker } from "@/components/ui/calendar";
import type { DateRange } from "react-day-picker";
import { format, isSameDay, startOfYear, subDays, subMonths } from "date-fns";
import { DonationExportStudio } from "@/components/dashboard/export/DonationExportStudio";
import type { DocumentType } from "@/types/export";
import { useToast } from "@/hooks/use-toast";
import FamilyClassificationBadge from "@/components/FamilyClassificationBadge";
import { sidebarCollapsedStore } from "@/lib/sidebarStore";
import { cn } from "@/lib/utils";
import { DonationMoreFiltersContent } from "./components/DonationMoreFiltersContent";
import { countActiveDonationExtendedFilters, matchDonationFilters } from "@/utils/donationFilters";

type ChartTimeRange = '1M' | '3M' | '6M' | '1Y' | 'Total';

const chartDataSets: Record<ChartTimeRange, { name: string; amount: number; inKind: number }[]> = {
  '1M': [
    { name: 'Week 1', amount: 12000, inKind: 4500 },
    { name: 'Week 2', amount: 18000, inKind: 5200 },
    { name: 'Week 3', amount: 15500, inKind: 3800 },
    { name: 'Week 4', amount: 22400, inKind: 6100 },
  ],
  '3M': [
    { name: 'Month 1', amount: 48000, inKind: 18000 },
    { name: 'Month 2', amount: 62000, inKind: 21000 },
    { name: 'Month 3', amount: 75000, inKind: 24500 },
  ],
  '6M': [
    { name: 'M1', amount: 45000, inKind: 16000 },
    { name: 'M2', amount: 48000, inKind: 18000 },
    { name: 'M3', amount: 52000, inKind: 19500 },
    { name: 'M4', amount: 62000, inKind: 21000 },
    { name: 'M5', amount: 68000, inKind: 22000 },
    { name: 'M6', amount: 75000, inKind: 24500 },
  ],
  '1Y': [
    { name: 'Jan', amount: 42000, inKind: 15000 },
    { name: 'Feb', amount: 45000, inKind: 16000 },
    { name: 'Mar', amount: 48000, inKind: 18000 },
    { name: 'Apr', amount: 52000, inKind: 19500 },
    { name: 'May', amount: 58000, inKind: 20000 },
    { name: 'Jun', amount: 62000, inKind: 21000 },
    { name: 'Jul', amount: 68000, inKind: 22000 },
    { name: 'Aug', amount: 75000, inKind: 24500 },
    { name: 'Sep', amount: 82000, inKind: 26000 },
    { name: 'Oct', amount: 88000, inKind: 28000 },
    { name: 'Nov', amount: 95000, inKind: 31000 },
    { name: 'Dec', amount: 105000, inKind: 35000 },
  ],
  'Total': [
    { name: '2023 Q1', amount: 120000, inKind: 40000 },
    { name: '2023 Q2', amount: 155000, inKind: 48000 },
    { name: '2023 Q3', amount: 180000, inKind: 55000 },
    { name: '2023 Q4', amount: 210000, inKind: 62000 },
    { name: '2024 Q1', amount: 240000, inKind: 70000 },
    { name: '2024 Q2', amount: 290000, inKind: 85000 },
    { name: '2024 Q3', amount: 350000, inKind: 98000 },
    { name: '2024 Q4', amount: 420000, inKind: 110000 },
  ]
};

/** Extended filters are client-side only, so while any is active we fetch the whole matching set (same ceiling as your exports). */
const CLIENT_SET_LIMIT = 10000;

const STATUS_LABELS: Record<string, string> = {
  received: "Received",
  pledged: "Pledged",
  completed: "Completed",
  pending: "Pending",
  failed: "Failed",
  deleted: "Deleted Only",
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-background/80 backdrop-blur-xl border border-border/60 p-4 rounded-2xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.5)]">
        <p className="text-[11px] uppercase tracking-widest text-muted-foreground font-semibold mb-3">{label}</p>
        <div className="space-y-2">
          {payload.map((entry: any, index: number) => (
            <div key={index} className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full shadow-sm" style={{ backgroundColor: entry.color }} />
                <span className="text-sm font-medium text-foreground">{entry.name === 'amount' ? 'Monetary' : 'In-Kind'}</span>
              </div>
              <span className="text-sm font-bold tabular-nums text-foreground ml-auto">
                {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'ETB', maximumFractionDigits: 0 }).format(entry.value)}
              </span>
            </div>
          ))}
        </div>
        <div className="h-px bg-border/40 w-full my-3" />
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-widest">Total</span>
          <span className="text-sm font-extrabold tabular-nums text-foreground">
            {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'ETB', maximumFractionDigits: 0 }).format(payload[0].value + (payload[1]?.value || 0))}
          </span>
        </div>
      </div>
    );
  }
  return null;
};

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

function usePrefersReducedMotion(): boolean {
  return useMediaQuery("(prefers-reduced-motion: reduce)");
}

function useDebouncedValue<T>(value: T, delay = 250): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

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
        document.removeEventListener("mousemove", onMM);
        document.removeEventListener("mouseup", onMU);
      };
      document.addEventListener("mousemove", onMM);
      document.addEventListener("mouseup", onMU);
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
    <div
      ref={handleRef}
      className="absolute left-0 top-0 right-0 z-50 flex h-10 w-full cursor-grab items-center justify-center active:cursor-grabbing lg:hidden"
      aria-hidden="true"
    >
      <div className="h-1.5 w-12 rounded-full bg-muted-foreground/20 transition-colors active:bg-muted-foreground/40" />
    </div>
  );
};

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

// Types & Column Model
type ColumnKey =
  | "select"
  | "reference"
  | "donor"
  | "amount"
  | "type"
  | "date"
  | "classification"
  | "allocated"
  | "actions";

const COLUMN_WIDTH: Record<ColumnKey, string> = {
  select: "44px",
  reference: "minmax(0, 0.9fr)",
  donor: "minmax(0, 1.5fr)",
  amount: "minmax(0, 1fr)",
  type: "minmax(0, 1.1fr)",
  date: "minmax(0, 1fr)",
  classification: "minmax(0, 1.1fr)",
  allocated: "minmax(0, 1.2fr)",
  actions: "88px",
};

/** tier 1 = lg, tier 2 = xl, tier 3 = 2xl */
function columnsForTier(tier: number, isSidebarCollapsed: boolean): ColumnKey[] {
  const cols: ColumnKey[] = ["select"];
  if (tier >= 3 || (tier === 2 && isSidebarCollapsed)) {
    cols.push("reference");
  }
  cols.push("donor", "amount", "type", "date");
  if (tier >= 2 || isSidebarCollapsed) {
    cols.push("classification");
  }
  if (tier >= 3) {
    cols.push("allocated");
  }
  cols.push("actions");
  return cols;
}

// Utils
const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'ETB', maximumFractionDigits: 0 }).format(amount);
};

const getTypeBadge = (type: string) => {
  const types: Record<string, { label: string; color: string; bg: string }> = {
    monetary: { label: "Monetary", color: "text-emerald-500", bg: "bg-emerald-500/10 border-emerald-500/20" },
    in_kind: { label: "In-Kind", color: "text-purple-500", bg: "bg-purple-500/10 border-purple-500/20" },
    service: { label: "Service", color: "text-blue-500", bg: "bg-blue-500/10 border-blue-500/20" },
  };
  const config = types[type] || { label: type, color: "text-slate-500", bg: "bg-slate-500/10 border-slate-500/20" };
  return (
    <Badge variant="outline" className={cn("text-[10px] uppercase font-mono px-1.5 py-0", config.color, config.bg)}>
      {config.label}
    </Badge>
  );
};

const getStatusBadge = (status: string) => {
  const statuses: Record<string, { label: string; color: string; bg: string }> = {
    completed: { label: "Completed", color: "text-emerald-500", bg: "bg-emerald-500/10 border-emerald-500/20" },
    pending: { label: "Pending", color: "text-amber-500", bg: "bg-amber-500/10 border-amber-500/20" },
    failed: { label: "Failed", color: "text-destructive", bg: "bg-destructive/10 border-destructive/20" },
  };
  const config = statuses[status] || { label: status, color: "text-slate-500", bg: "bg-slate-500/10 border-slate-500/20" };
  return (
    <Badge variant="outline" className={cn("text-[10px] uppercase font-mono px-1.5 py-0", config.color, config.bg)}>
      {config.label}
    </Badge>
  );
};

const getReferenceLabel = (donation: any) => {
  if (!donation) return "N/A";
  if (donation.reference) return donation.reference.substring(0, 8).toUpperCase();
  return donation._id?.substring(0, 8).toUpperCase() || "N/A";
};

type DonationAction = {
  key: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  tone?: "default" | "primary" | "success" | "destructive";
  run: () => void;
};

const TONE_TEXT: Record<string, string> = {
  default: "text-foreground",
  primary: "text-primary",
  success: "text-emerald-500",
  destructive: "text-destructive",
};

const TONE_ICON: Record<string, string> = {
  default: "text-muted-foreground",
  primary: "text-primary",
  success: "text-emerald-500",
  destructive: "text-destructive",
};

// ─── DONATION RECORD COMPONENT ───
type DonationRecordProps = {
  donation: any;
  t: (key: string) => string;
  isCardView: boolean;
  columns: ColumnKey[];
  gridTemplate: string;
  columnTier: number;
  hasHover: boolean;
  selectionMode: boolean;
  isSelected: boolean;
  isContextTarget: boolean;
  actions: DonationAction[];
  onOpen: (d: any) => void;
  onToggleSelect: (id: string) => void;
  onContextRequest: (d: any) => void;
};

const DonationRecord = React.memo(function DonationRecord({
  donation,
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
}: DonationRecordProps) {
  const { handlers: longPressHandlers, consumeLongPress } = useLongPress(
    () => onContextRequest(donation),
    { enabled: !hasHover }
  );

  const activate = () => {
    if (consumeLongPress()) return;
    if (selectionMode) {
      onToggleSelect(donation._id);
      return;
    }
    onOpen(donation);
  };

  const rowActionMenu = (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          aria-label={`Actions for donation ${getReferenceLabel(donation)}`}
          className={cn(
            "group h-11 w-11 lg:h-8 lg:w-8 p-0 rounded-xl lg:rounded-md border border-transparent",
            "hover:bg-muted hover:border-border/60 active:bg-muted/90 text-foreground transition-colors shadow-sm",
            "focus:outline-none focus-visible:outline-none focus:ring-0 focus-visible:ring-0 touch-manipulation select-none active:scale-100",
            hasHover && "opacity-0 group-hover:opacity-100 focus-visible:opacity-100 data-[state=open]:opacity-100"
          )}
        >
          <MoreHorizontal className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition-colors" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" data-lenis-prevent className="w-56 rounded-xl shadow-xl border-border/40 p-1">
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

  if (isCardView) {
    return (
      <div
        {...longPressHandlers}
        onClick={activate}
        // FIX 6: Android fires a native contextmenu during the hold; swallow it.
        onContextMenu={(e) => e.preventDefault()}
        role="button"
        tabIndex={0}
        aria-label={`Donation ${getReferenceLabel(donation)} by ${donation.donorName || "Anonymous"}`}
        aria-pressed={selectionMode ? isSelected : undefined}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") { e.preventDefault(); activate(); }
        }}
        className={cn(
          "donation-row group relative isolate [transform:translateZ(0)] flex flex-col gap-3.5 rounded-2xl border p-4 sm:p-5 text-sm z-10 overflow-hidden w-full min-w-0",
          "bg-background/40 backdrop-blur-xl backdrop-saturate-150 border-white/10 dark:border-white/5 shadow-[0_8px_32px_0_rgba(0,0,0,0.05)] transition-all duration-300",
          "hover:border-primary/30 hover:shadow-[0_12px_36px_rgba(0,0,0,0.08)]",
          "active:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          "[touch-action:pan-y] [-webkit-touch-callout:none] select-none",
          (isSelected || isContextTarget) && "bg-primary/10 border-primary/40 ring-1 ring-primary/20",
          donation.isDeleted && "opacity-75 bg-destructive/5 border-destructive/20"
        )}
      >
        <div className="flex items-start justify-between gap-3 min-w-0 w-full">
          <div className="flex items-start gap-3 min-w-0 flex-1">
            {selectionMode ? (
              <div
                className="flex h-11 w-11 -m-1.5 shrink-0 items-center justify-center cursor-pointer"
                onClick={(e) => { e.stopPropagation(); onToggleSelect(donation._id); }}
              >
                <Checkbox
                  checked={isSelected}
                  aria-label={`Select donation ${getReferenceLabel(donation)}`}
                  onCheckedChange={() => onToggleSelect(donation._id)}
                  className="h-5 w-5 border-muted-foreground/40 data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                />
              </div>
            ) : (
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border/40 bg-muted/30">
                <User className="h-4 w-4 text-muted-foreground" />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className={cn(
                  "font-semibold truncate max-w-[140px] sm:max-w-[200px]",
                  donation.isDeleted ? "text-muted-foreground line-through" : "text-foreground"
                )}>
                  {donation.donorName || "Anonymous"}
                </span>
                {donation.isDeleted && (
                  <Badge variant="destructive" className="text-[10px] uppercase font-mono px-1.5 py-0 bg-destructive/15 text-destructive border-destructive/30">
                    Deleted
                  </Badge>
                )}
                <span className="shrink-0 font-mono text-[10px] text-muted-foreground bg-muted/60 px-1.5 py-0.5 rounded border border-border/40">
                  {getReferenceLabel(donation)}
                </span>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                <span className="font-bold text-foreground shrink-0">
                  {donation.donationType === "monetary" ? formatCurrency(Number(donation.amount || 0)) : "In-Kind"}
                </span>
                <span aria-hidden="true" className="shrink-0">•</span>
                <span className="flex items-center gap-1 shrink-0 tabular-nums">
                  <Calendar className="h-3 w-3 opacity-70" aria-hidden="true" />
                  {new Date(donation.receivedAt).toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric" })}
                </span>
              </div>
            </div>
          </div>

          {/* <div className="shrink-0" onClick={(e) => e.stopPropagation()}>
            {rowActionMenu}
          </div> */}
          {hasHover && (
            <div className="shrink-0" onClick={(e) => e.stopPropagation()}>
              {rowActionMenu}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 mt-1 pt-3 border-t border-white/10 dark:border-white/5">
          {getTypeBadge(donation.donationType)}
          {getStatusBadge(donation.status)}
          {donation.familyClassification && (
            <FamilyClassificationBadge classification={donation.familyClassification} t={t} short />
          )}
        </div>
      </div>
    );
  }

  // Desktop Table Row
  return (
    <div
      onClick={activate}
      onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); onContextRequest(donation); }}
      style={{ gridTemplateColumns: gridTemplate }}
      role="row"
      tabIndex={0}
      aria-selected={isSelected}
      className={cn(
        "donation-row group grid items-center gap-4 py-3.5 px-5 border-b border-border/20 relative z-0 text-sm cursor-pointer",
        "hover:bg-card hover:-translate-y-[2px] hover:shadow-[0_6px_16px_rgba(0,0,0,0.06)] hover:border-primary/20 hover:z-10 transition-all duration-300 ease-out",
        (isSelected || isContextTarget) && "bg-primary/5 hover:bg-primary/10 border-primary/30",
        donation.isDeleted && "opacity-75 bg-destructive/5"
      )}
    >
      <div className="flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
        <Checkbox
          checked={isSelected}
          onCheckedChange={() => onToggleSelect(donation._id)}
          className={cn(
            "border-muted-foreground/30 transition-opacity data-[state=checked]:border-primary data-[state=checked]:bg-primary",
            hasHover && "opacity-0 group-hover:opacity-100 data-[state=checked]:opacity-100 focus-visible:opacity-100"
          )}
        />
      </div>

      {columns.includes("reference") && (
        <div>
          <span className="font-mono text-xs font-semibold text-muted-foreground bg-muted/50 px-2 py-0.5 rounded inline-block border border-border/40">
            {getReferenceLabel(donation)}
          </span>
        </div>
      )}

      {columns.includes("donor") && (
        <div className="flex min-w-0 items-center gap-2.5 pr-2">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border/40 bg-muted">
            <User className="h-3.5 w-3.5 text-muted-foreground" />
          </div>
          <span className={cn(
            "block truncate font-medium",
            donation.isDeleted ? "text-muted-foreground line-through" : "text-foreground"
          )}>
            {donation.donorName || "Anonymous"}
          </span>
          {donation.isDeleted && (
            <Badge variant="destructive" className="text-[9px] uppercase font-mono px-1.5 py-0 bg-destructive/15 text-destructive border-destructive/30 shrink-0">
              Deleted
            </Badge>
          )}
        </div>
      )}

      {columns.includes("amount") && (
        <div className="font-bold text-foreground">
          {donation.donationType === "monetary" ? formatCurrency(Number(donation.amount || 0)) : "—"}
        </div>
      )}

      {columns.includes("type") && (
        <div className="flex flex-col items-start gap-1">
          {getTypeBadge(donation.donationType)}
          {getStatusBadge(donation.status)}
        </div>
      )}

      {columns.includes("date") && (
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Calendar className="h-3.5 w-3.5 opacity-50" />
          {new Date(donation.receivedAt).toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric" })}
        </div>
      )}

      {columns.includes("classification") && (
        <div className="flex flex-wrap gap-1">
          {donation.familyClassification ? (
            <FamilyClassificationBadge classification={donation.familyClassification} t={t} short />
          ) : (
            <span className="text-xs italic text-muted-foreground opacity-70">None</span>
          )}
        </div>
      )}

      {columns.includes("allocated") && (
        <div className="truncate text-xs text-muted-foreground pr-2">
          {donation.family ? <span className="font-medium text-foreground">{donation.family.familyName} (Family)</span> :
           donation.event ? <span className="font-medium text-foreground">{donation.event.title} (Campaign)</span> :
           donation.beneficiary ? <span className="font-medium text-foreground">{donation.beneficiary.fullName} (Beneficiary)</span> :
           <span className="italic opacity-70">General Fund</span>}
        </div>
      )}

      <div className="flex justify-end" onClick={(e) => e.stopPropagation()}>
        {rowActionMenu}
      </div>
    </div>
  );
}, (prev, next) => {
  return (
    prev.donation._id === next.donation._id &&
    prev.donation.receivedAt === next.donation.receivedAt &&
    prev.donation.status === next.donation.status &&
    prev.donation.amount === next.donation.amount &&

    prev.isCardView === next.isCardView &&
    prev.isSelected === next.isSelected &&
    prev.isContextTarget === next.isContextTarget &&
    prev.selectionMode === next.selectionMode &&
    prev.gridTemplate === next.gridTemplate &&
    prev.columnTier === next.columnTier &&
    prev.hasHover === next.hasHover &&
    prev.actions === next.actions
  );
});

// Inline Sparkline Component
const DonationSparkline = ({ data = [10, 25, 15, 40, 30, 60, 45, 80, 70, 95] }) => {
  const max = Math.max(...data, 1);
  const min = Math.min(...data, 0);
  const range = max - min;
  const width = 120;
  const height = 30;

  const points = data.map((d, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - ((d - min) / range) * height;
    return `${x},${y}`;
  }).join(" ");

  const areaPoints = `0,${height} ${points} ${width},${height}`;

  return (
    <div className="relative w-[96px] sm:w-[110px] h-[30px] flex items-center justify-center opacity-80 group-hover/segment:opacity-100 transition-opacity">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full overflow-visible">
        <defs>
          <linearGradient id="spark-gradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10b981" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
          </linearGradient>
          <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>
        <polygon points={areaPoints} fill="url(#spark-gradient)" />
        <polyline
          points={points}
          fill="none"
          stroke="#10b981"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          filter="url(#glow)"
        />
        <circle cx={width} cy={height - ((data[data.length - 1] - min) / range) * height} r="3" fill="#ffffff" stroke="#10b981" strokeWidth="1.5" />
      </svg>
    </div>
  );
};
// Sticky frosted bar. Only `opacity` and `transform` ever animate: the glass
// (blur, border, shadow) is a static layer that fades in, never a transitioned
// property, and the bar's own box never changes size (no list reflow).
// const BAR_EASE =
//   "transition-[opacity,transform] duration-[250ms] ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none";

// const StickyListBar = ({
//   isScrolled,
//   variant,
//   children,
// }: {
//   isScrolled: boolean;
//   variant: "plain" | "selection";
//   children: React.ReactNode;
// }) => (
//   <div className="sticky top-0 z-30 isolate [transform:translateZ(0)] mb-1">
//     {variant === "selection" && (
//       <span
//         aria-hidden
//         className={cn(
//           "pointer-events-none absolute inset-0 rounded-2xl border border-border/40 bg-muted/30",
//           BAR_EASE,
//           isScrolled ? "opacity-0" : "opacity-100"
//         )}
//       />
//     )}
//     <span
//       aria-hidden
//       className={cn(
//         "pointer-events-none absolute inset-x-0 top-0 rounded-2xl border border-white/20 dark:border-white/10 bg-background/60 backdrop-blur-xl shadow-lg",
//         variant === "plain" ? "-bottom-2" : "bottom-0",
//         BAR_EASE,
//         isScrolled ? "opacity-100" : "opacity-0"
//       )}
//     />
//     <div
//       className={cn(
//         "relative flex items-center justify-between",
//         variant === "plain" ? "gap-2 px-2.5 py-1" : "gap-3 px-3.5 py-2",
//         BAR_EASE,
//         variant === "plain" && isScrolled && "translate-x-1 translate-y-1"
//       )}
//     >
//       {children}
//     </div>
//   </div>
// );
// Sticky frosted bar. Only the glass layers' `opacity` animates. The text never moves
// and the bar's box never changes size, so there is no reflow and no text re-raster.
const BAR_EASE =
  "transition-opacity duration-[250ms] ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none";

const StickyListBar = ({
  isScrolled,
  variant,
  children,
}: {
  isScrolled: boolean;
  variant: "plain" | "selection";
  children: React.ReactNode;
}) => (
  <div className="sticky top-0 z-30 isolate [transform:translateZ(0)] mb-1">
    {variant === "selection" && (
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-0 rounded-2xl border border-border/40 bg-muted/30",
          BAR_EASE,
          isScrolled ? "opacity-0" : "opacity-100"
        )}
      />
    )}
    <span
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0 rounded-2xl border border-white/20 dark:border-white/10 bg-background/60 backdrop-blur-xl shadow-lg",
        BAR_EASE,
        isScrolled ? "opacity-100" : "opacity-0"
      )}
    />
    <div
      className={cn(
        "relative flex items-center justify-between",
        variant === "plain" ? "gap-2 px-3 py-1" : "gap-3 px-3.5 py-2"
      )}
    >
      {children}
    </div>
  </div>
);

 const Donations2 = () => {

// const Donations2 = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const tableBodyRef = useRef<HTMLDivElement>(null);
  const emptyStateRef = useRef<HTMLDivElement>(null);
  const ribbonRef = useRef<HTMLDivElement>(null);

  const [showInsights, setShowInsights] = useState(true);
  const [isAccordionOpen, setIsAccordionOpen] = useState(true);
  const [isInsightsMounted, setIsInsightsMounted] = useState(true);

  // GSAP Flip State
  const [isChartExpanded, setIsChartExpanded] = useState(false);
  const triggerContentRef = useRef<HTMLDivElement>(null);
  const expandedOverlayRef = useRef<HTMLDivElement>(null);
  const chartContentRef = useRef<HTMLDivElement>(null);
  const periodSumRef = useRef<HTMLDivElement>(null);
  const [timeRange, setTimeRange] = useState<ChartTimeRange>('1M');
  const [sortField, setSortField] = useState("date");

  const toggleChartExpansion = () => {
    if (!isChartExpanded) {
      if (triggerContentRef.current) {
        gsap.to(triggerContentRef.current, {
          y: 20,
          opacity: 0,
          duration: 0.25,
          ease: "power2.in",
          onComplete: () => {
            const state = Flip.getState('[data-flip-id="total-raised-flip"]');
            setIsChartExpanded(true);

            requestAnimationFrame(() => {
              Flip.from(state, {
                targets: '[data-flip-id="total-raised-flip"]',
                duration: 0.5,
                ease: "power3.inOut",
                absolute: true,
                zIndex: 200,
                clearProps: "transform",
                onStart: () => {
                  gsap.to(expandedOverlayRef.current, { autoAlpha: 1, duration: 0.4 });
                  gsap.fromTo(chartContentRef.current,
                    { autoAlpha: 0, y: 15 },
                    {
                      autoAlpha: 1,
                      y: 0,
                      duration: 0.35,
                      delay: 0.2,
                      ease: "power2.out",
                      onComplete: () => {
                        window.dispatchEvent(new Event('resize'));
                      }
                    }
                  );
                  gsap.fromTo(periodSumRef.current,
                    { autoAlpha: 0, y: 6 },
                    { autoAlpha: 1, y: 0, duration: 0.3, delay: 0.45, ease: "power2.out" }
                  );
                }
              });
            });
          }
        });
      } else {
        setIsChartExpanded(true);
      }
    } else {
      gsap.to(chartContentRef.current, {
        autoAlpha: 0,
        duration: 0.15,
        ease: "power2.in",
        onComplete: () => {
          gsap.to(expandedOverlayRef.current, { autoAlpha: 0, duration: 0.4 });

          const modalNode = document.querySelector('.expanded-modal-flip');
          const placeholderNode = document.querySelector('.ribbon-placeholder-flip');

          if (modalNode && placeholderNode) {
            Flip.fit(modalNode, placeholderNode, {
              duration: 0.5,
              ease: "power3.inOut",
              absolute: true,
              onComplete: () => {
                setIsChartExpanded(false);

                requestAnimationFrame(() => {
                  if (triggerContentRef.current) {
                    gsap.fromTo(triggerContentRef.current,
                      { y: -15, opacity: 0 },
                      { y: 0, opacity: 1, duration: 0.35, ease: "power2.out", clearProps: "all" }
                    );
                  }
                });
              }
            });
          } else {
            setIsChartExpanded(false);
          }
        }
      });
    }
  };

  // Mobile / Viewport State
  const is2Xl = useMediaQuery("(min-width: 1536px)");
  const isXl = useMediaQuery("(min-width: 1280px) and (max-width: 1535px)");
  const isMd = useMediaQuery("(min-width: 640px) and (max-width: 1023px)");
  const isSm = useMediaQuery("(min-width: 480px) and (max-width: 639px)");
  const isXs = useMediaQuery("(max-width: 479px)");

  const hasHover = useMediaQuery("(hover: hover) and (pointer: fine)");
  const reducedMotion = usePrefersReducedMotion();

  // FIX 1: live ref so global listeners always read the current pointer mode,
  // plus a timestamp of the last long-press open for the sheet's safety net.
  const hasHoverRef = useRef(hasHover);
  hasHoverRef.current = hasHover;
  const contextOpenedAtRef = useRef(0);

  const isCardView = isXs || isSm || isMd;
  const isSidebarCollapsed = useSyncExternalStore(sidebarCollapsedStore.subscribe, sidebarCollapsedStore.getSnapshot);

  let columnTier = 1;
  if (is2Xl) {
    columnTier = 3;
  } else if (isXl) {
    columnTier = 2;
  }

  const columns = useMemo(() => columnsForTier(columnTier, isSidebarCollapsed), [columnTier, isSidebarCollapsed]);
  const gridTemplate = useMemo(() => columns.map((c) => COLUMN_WIDTH[c]).join(" "), [columns]);

  // Filters State
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);
  const [rangeOpen, setRangeOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [mobileRangeOpen, setMobileRangeOpen] = useState(false);
  const [filters, setFilters] = useState<DonationFilters>({
    page: 1, limit: 20, search: "",
  });

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [selectionMode, setSelectionMode] = useState(false);
  const [contextMenuDonation, setContextMenuDonation] = useState<any | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  // Modals & Sheets
  const [showFilterSheet, setShowFilterSheet] = useState(false);
  const [exportStudioOpen, setExportStudioOpen] = useState(false);
  const [exportStudioMode, setExportStudioMode] = useState<DocumentType>("executive-ledger");
  const [exportHasExplicitSelection, setExportHasExplicitSelection] = useState(false);
  const [selectedExportDonations, setSelectedExportDonations] = useState<any[]>([]);

  // Floating Docks
  const bulkDockRef = useRef<HTMLDivElement>(null);
  const bulkPillRef = useRef<HTMLDivElement>(null);
  const contextDockRef = useRef<HTMLDivElement>(null);
  const contextPillRef = useRef<HTMLDivElement>(null);

  const showBulkDock = selectedIds.size > 0 && !contextMenuDonation;
  const showContextDock = Boolean(contextMenuDonation) && hasHover;
  const [isBulkDockMounted, setIsBulkDockMounted] = useState(false);
  const [isContextDockMounted, setIsContextDockMounted] = useState(false);
  const showContextSheet = !hasHover && Boolean(contextMenuDonation);

  const lastContextDonationRef = useRef<any | null>(null);
  if (contextMenuDonation) lastContextDonationRef.current = contextMenuDonation;
  const displayContextDonation = contextMenuDonation || lastContextDonationRef.current;

  // Presets for filters
  const today = new Date();
  const yesterday = subDays(today, 1);
  const presets: { label: string; key: string; from?: Date; to?: Date }[] = [
    { label: "All Time", key: "all", from: undefined, to: undefined },
    { label: "Today", key: "today", from: today, to: today },
    { label: "Yesterday", key: "yesterday", from: yesterday, to: yesterday },
    { label: "Last 3 Months", key: "3m", from: subMonths(today, 3), to: today },
    { label: "This Year", key: "this_year", from: startOfYear(today), to: today },
    { label: "Last 12 Months", key: "12m", from: subMonths(today, 12), to: today },
  ];
  const applyPreset = (from?: Date, to?: Date) => {
    if (from && to) {
      setDateRange({ from, to });
      setFilters((prev) => ({
        ...prev,
        startDate: format(from, "yyyy-MM-dd"),
        endDate: format(to, "yyyy-MM-dd"),
        page: 1,
      }));
    } else {
      setDateRange(undefined);
      setFilters((prev) => ({
        ...prev,
        startDate: undefined,
        endDate: undefined,
        page: 1,
      }));
    }
    setRangeOpen(false);
  };
  const isPresetActive = (from?: Date, to?: Date) => {
    if (from && to) {
      return Boolean(dateRange?.from && dateRange?.to && isSameDay(dateRange.from, from) && isSameDay(dateRange.to, to));
    }
    return !dateRange?.from && !dateRange?.to;
  };

  // FIX 2: these global listeners are pointer-device only. On touch, browsers
  // synthesize mouse events after a tap/hold, which used to close the sheet.
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (!hasHoverRef.current) return;
      const target = e.target as HTMLElement;
      if (
        (bulkDockRef.current && bulkDockRef.current.contains(target)) ||
        (contextDockRef.current && contextDockRef.current.contains(target)) ||
        target.closest("[role='dialog']")
      ) {
        return;
      }
      setContextMenuDonation(null);
    };

    const handleGlobalContextMenu = (e: MouseEvent) => {
      if (!hasHoverRef.current) return;
      const target = e.target as HTMLElement;
      if (!target.closest(".donation-row") && !target.closest("[role='button']")) {
        setContextMenuDonation(null);
      }
    };

    window.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("contextmenu", handleGlobalContextMenu);
    return () => {
      window.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("contextmenu", handleGlobalContextMenu);
    };
  }, []);

  const handleDockItemHover = (e: React.MouseEvent<HTMLElement>, containerRef: React.RefObject<HTMLDivElement>, pillRef: React.RefObject<HTMLDivElement>) => {
    if (!containerRef.current || !pillRef.current) return;
    const targetRect = e.currentTarget.getBoundingClientRect();
    const parentRect = containerRef.current.getBoundingClientRect();
    const left = targetRect.left - parentRect.left;
    const top = targetRect.top - parentRect.top;
    gsap.to(pillRef.current, {
      left, top, width: targetRect.width, height: targetRect.height,
      opacity: 1, scale: 1, duration: 0.22, ease: "power2.out", overwrite: "auto",
    });
  };

  const handleDockMouseLeave = (pillRef: React.RefObject<HTMLDivElement>) => {
    if (!pillRef.current) return;
    gsap.to(pillRef.current, { opacity: 0, scale: 0.95, duration: 0.18, ease: "power2.out", overwrite: "auto" });
  };

  /* ══════════════════════════════════════════════════════════════════════════
     DATA LAYER
     Two sources, one pipeline:
       • Server mode  — no extended filters: server pages (stream accumulates, paged shows one).
       • Client mode  — any extended filter active: those filters only exist client-side, so we
         fetch the whole matching set once, filter + sort it globally, and page it locally.
         Counts, page numbers and the dial are then exact.
     ══════════════════════════════════════════════════════════════════════════ */

  // Search is debounced for the queries; the input itself stays instant.
  const debouncedSearch = useDebouncedValue(filters.search ?? "", 250);
  const queryFilters = useMemo(() => ({ ...filters, search: debouncedSearch }), [filters, debouncedSearch]);

  const extendedFilterCount = useMemo(() => countActiveDonationExtendedFilters(filters), [filters]);
  const clientSetMode = extendedFilterCount > 0;
  const limit = filters.limit || 20;

  // Everything except `page`: a change here means a genuinely different list
  const queryScopeKey = useMemo(() => {
    const { page: _page, ...rest } = queryFilters;
    return JSON.stringify(rest);
  }, [queryFilters]);

  const {
    data: donationsData,
    isLoading: isPageLoading,
    isFetching: isPageFetching,
    isError: isPageError,
    fetchStatus: pageFetchStatus,
    refetch: refetchPage,
  } = useQuery({
    queryKey: ["donations", queryFilters],
    queryFn: async () => {
      const res = await donationApi.getAll(queryFilters);
      return res?.data[0];
    },
    staleTime: 5 * 60 * 1000,
    networkMode: "always",
    retry: 1,
    enabled: !clientSetMode,
  });

  const { data: allSetData, isLoading: isAllLoading, isFetching: isAllFetching } = useQuery({
    queryKey: ["donations", "all", queryScopeKey],
    queryFn: async () => {
      const res = await donationApi.getAll({ ...queryFilters, page: 1, limit: CLIENT_SET_LIMIT });
      return res?.data[0];
    },
    staleTime: 5 * 60 * 1000,
    enabled: clientSetMode,
  });

  const { data: overview, isLoading: isOverviewLoading } = useQuery({
    queryKey: ['dashboard', 'overview'],
    queryFn: async () => {
      const res = await dashboardApi.getOverview();
      return res.data;
    },
    staleTime: 5 * 60 * 1000,
  });

  const { data: trendData, isLoading: isTrendsLoading } = useQuery({
    queryKey: ['dashboard', 'trends', timeRange],
    queryFn: async () => {
      const res = await dashboardApi.getTrends({ range: timeRange });
      return res.data || [];
    },
    staleTime: 5 * 60 * 1000,
  });

  const activeChartData = useMemo(() => {
    if (trendData && trendData.length > 0) {
      return trendData;
    }
    return isTrendsLoading ? [] : (chartDataSets[timeRange] || []);
  }, [trendData, isTrendsLoading, timeRange]);

  const computedPeriodTotal = useMemo(() => {
    return activeChartData.reduce((sum: number, d: any) => sum + (d.amount || 0) + (d.inKind || 0), 0);
  }, [activeChartData]);

  const sparklineData = useMemo(() => {
    if (trendData && trendData.length > 0) {
      return trendData.map((d: any) => (d.amount || 0) + (d.inKind || 0));
    }
    return [10, 25, 15, 40, 30, 60, 45, 80, 70, 95];
  }, [trendData]);

  // One comparator for everything. Direction applies to ties too, so the toggle is an exact mirror.
  const compare = useMemo(() => {
    const dir = sortOrder === "desc" ? -1 : 1;
    const ms = (v: any) => {
      const n = new Date(v || 0).getTime();
      return Number.isFinite(n) ? n : 0; // NaN would make the comparator inconsistent
    };
    return (a: any, b: any) => {
      let c = 0;
      if (sortField === "date") c = ms(a.receivedAt) - ms(b.receivedAt);
      else if (sortField === "donor")
        c = (a.donorName || "").toLowerCase().localeCompare((b.donorName || "").toLowerCase());
      else c = a[sortField] > b[sortField] ? 1 : a[sortField] < b[sortField] ? -1 : 0;
      if (c === 0) c = String(a._id).localeCompare(String(b._id));
      return c * dir;
    };
  }, [sortField, sortOrder]);

  // Client mode: the complete matching set, de-duped, filtered, globally sorted
  const clientRows = useMemo(() => {
    if (!clientSetMode) return [] as any[];
    const seen = new Set<string>();
    const pool: any[] = [];
    for (const d of allSetData?.data || []) {
      if (seen.has(d._id)) continue;
      seen.add(d._id);
      if (matchDonationFilters(d, queryFilters)) pool.push(d);
    }
    return pool.sort(compare);
  }, [clientSetMode, allSetData?.data, queryFilters, compare]);

  // The server total only exists while a page's data does. Between pages (a slow fetch) it reads 0,
  // which collapses totalPages to 1 and unmounts the capsule and the dial mid-load.
  // Keep the last known total for as long as the list scope (filters/search) is unchanged.
  const lastTotalRef = useRef({ scope: "", total: 0 });
  const liveTotal = donationsData?.pagination?.total;
  if (typeof liveTotal === "number") lastTotalRef.current = { scope: queryScopeKey, total: liveTotal };
  const serverTotal = lastTotalRef.current.scope === queryScopeKey ? lastTotalRef.current.total : 0;

  // Effective total: exact matches in client mode, the server's total otherwise
  const totalCount = clientSetMode ? clientRows.length : serverTotal;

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

  const [streamPages, setStreamPages] = useState<Record<number, any[]>>({});
  const [clientLoadedPages, setClientLoadedPages] = useState(1);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  // Highest batch revealed in stream mode
  const maxLoadedPage = useMemo(() => {
    if (paginationMode !== "stream") return activePage;
    if (clientSetMode) return Math.max(1, Math.min(clientLoadedPages, totalPages));
    const keys = Object.keys(streamPages).map(Number);
    return keys.length > 0 ? Math.max(...keys) : filters.page || 1;
  }, [paginationMode, activePage, clientSetMode, clientLoadedPages, totalPages, streamPages, filters.page]);

  // ── Hold-to-load hand-off: capsule fades out in place, delimiter + rows fade in there ──
  const pendingRevealPageRef = useRef<number | null>(null);
  const sentinelSlotRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLDivElement>(null);
  const sentinelTopRef = useRef<number | null>(null);
  const prevMaxLoadedRef = useRef(1);
  const loadStartRef = useRef<number | null>(null); // when the in-flight batch was requested
  const [exitingSentinel, setExitingSentinel] = useState<{ page: number; top: number; since: number | null } | null>(null);

  // A new batch landed: leave a ghost of the capsule exactly where it was.
  // Layout effect + setState re-renders before paint, so no frame shows a gap.
  useLayoutEffect(() => {
    const prev = prevMaxLoadedRef.current;
    prevMaxLoadedRef.current = maxLoadedPage;
    if (paginationMode !== "stream" || maxLoadedPage <= prev) return;
    const top = sentinelTopRef.current;
    sentinelTopRef.current = null;
    if (top === null || reducedMotion) return;
    setExitingSentinel({ page: prev, top, since: loadStartRef.current });
  }, [maxLoadedPage, paginationMode, reducedMotion]);

  // Ghost exit: opacity only, 140ms, ease-out. WAAPI, so it stays smooth while React renders the batch.
  useLayoutEffect(() => {
    const el = ghostRef.current;
    if (!exitingSentinel || !el) return;
    const anim = el.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 140,
      easing: "cubic-bezier(0.23, 1, 0.32, 1)",
      fill: "forwards",
    });
    anim.onfinish = () => setExitingSentinel(null);
    return () => anim.cancel();
  }, [exitingSentinel]);

  // Scroll container back to top and reset stream telemetry to page 1
  const handleScrollToTop = useCallback(() => {
    tableBodyRef.current?.scrollTo({
      top: 0,
      behavior: reducedMotion ? "auto" : "smooth",
    });
    if (paginationMode === "stream") {
      setActivePage(1);
    }
  }, [paginationMode, reducedMotion, setActivePage]);

  const programmaticJumpTargetRef = useRef<number | null>(null);
  const scrollSettleTimerRef = useRef<number | null>(null);

  const handleDialPageJump = useCallback(
    async (targetPage: number) => {
      const behavior = reducedMotion ? "auto" : "smooth";
      const scrollToPage = (p: number) => {
        if (p === 1) {
          tableBodyRef.current?.scrollTo({ top: 0, behavior });
          return;
        }
        tableBodyRef.current
          ?.querySelector<HTMLElement>(`[data-page-index="${p}"]`)
          ?.scrollIntoView({ behavior, block: "start" });
      };

      if (paginationMode === "paged") {
        jumpToPage(targetPage);
        tableBodyRef.current?.scrollTo({ top: 0, behavior: "auto" });
        return;
      }

      // Stream, already in the DOM: just scroll there
      if (targetPage <= maxLoadedPage) {
        programmaticJumpTargetRef.current = targetPage;
        setActivePage(targetPage);
        scrollToPage(targetPage);
        return;
      }

      // Stream, client set: everything is in memory, so reveal up to the target at once
      if (clientSetMode) {
        programmaticJumpTargetRef.current = targetPage;
        setClientLoadedPages(targetPage);
        setActivePage(targetPage);
        requestAnimationFrame(() => requestAnimationFrame(() => scrollToPage(targetPage)));
        return;
      }

      // Stream, server mode: fill every page up to the target so the stream never has holes
      if (isLoadingMore) return;
      const missing = Array.from(
        { length: targetPage - maxLoadedPage },
        (_, i) => maxLoadedPage + 1 + i
      );
      if (missing.length === 0) return;

      setIsLoadingMore(true);
      try {
        const results = await Promise.all(
          missing.map((p) =>
            queryClient.fetchQuery({
              queryKey: ["donations", { ...queryFilters, page: p }],
              queryFn: async () => (await donationApi.getAll({ ...queryFilters, page: p }))?.data[0],
              staleTime: 5 * 60 * 1000,
            })
          )
        );
        setStreamPages((prev) => {
          const next = { ...prev };
          missing.forEach((p, i) => {
            if (results[i]?.data) next[p] = results[i].data;
          });
          return next;
        });
        programmaticJumpTargetRef.current = targetPage;
        setFilters((prev) => ({ ...prev, page: targetPage }));
        setActivePage(targetPage);
        requestAnimationFrame(() => requestAnimationFrame(() => scrollToPage(targetPage)));
      } catch {
        toast({ title: "Error", description: "Could not load that page", variant: "destructive" });
      } finally {
        setIsLoadingMore(false);
      }
    },
    [
      paginationMode, maxLoadedPage, clientSetMode, isLoadingMore, queryFilters, queryClient,
      setActivePage, reducedMotion, jumpToPage, toast,
    ]
  );

  // ORDER MATTERS: declared before the accumulate effect. On a cache hit both fire in the
  // same commit, and reset-after-accumulate wipes the page that was just added.
  useEffect(() => {
    setStreamPages({});
    setClientLoadedPages(1);
    setIsLoadingMore(false);
    sentinelTopRef.current = null;
    pendingRevealPageRef.current = null;
    loadStartRef.current = null;
    setActivePage(1);
    tableBodyRef.current?.scrollTo({ top: 0, behavior: "auto" });
  }, [queryScopeKey, paginationMode, setActivePage]);

  useEffect(() => {
    if (clientSetMode || paginationMode !== "stream" || !donationsData?.data) return;
    setStreamPages((prev) => ({ ...prev, [filters.page || 1]: donationsData.data }));
    setIsLoadingMore(false);
  }, [clientSetMode, donationsData?.data, filters.page, paginationMode]);

  const handleLoadMore = useCallback(() => {
    if (isLoadingMore || (!clientSetMode && isPageFetching) || maxLoadedPage >= totalPages) return;
    sentinelTopRef.current = sentinelSlotRef.current?.offsetTop ?? null; // where the capsule sits now
    pendingRevealPageRef.current = maxLoadedPage + 1; // the batch that is about to land
    loadStartRef.current = Date.now(); // drives the capsule's "slow network" state

    if (clientSetMode) {
      // Already in memory: reveal the next slice, no fetch
      setClientLoadedPages(maxLoadedPage + 1);
      return;
    }
    setIsLoadingMore(true);
    // Fetch the next batch WITHOUT touching activePage: in stream mode the scroll position owns it
    setFilters((prev) => ({ ...prev, page: maxLoadedPage + 1 }));
  }, [isLoadingMore, clientSetMode, isPageFetching, maxLoadedPage, totalPages]);
  // The batch never arrived (offline, query failed, or fetch paused): the capsule becomes a retry control
  const isOffline = typeof navigator !== "undefined" && !navigator.onLine;
  const loadFailed =
    isLoadingMore && (isPageError || isOffline || pageFetchStatus === "paused") && !clientSetMode;

  useEffect(() => {
    const el = tableBodyRef.current;
    if (!el) return;
    const onUserGesture = () => {
      if (programmaticJumpTargetRef.current !== null) {
        programmaticJumpTargetRef.current = null;
        if (scrollSettleTimerRef.current) {
          window.clearTimeout(scrollSettleTimerRef.current);
          scrollSettleTimerRef.current = null;
        }
      }
    };
    el.addEventListener("wheel", onUserGesture, { passive: true });
    el.addEventListener("touchstart", onUserGesture, { passive: true });
    el.addEventListener("scrollend", onUserGesture, { passive: true });
    return () => {
      el.removeEventListener("wheel", onUserGesture);
      el.removeEventListener("touchstart", onUserGesture);
      el.removeEventListener("scrollend", onUserGesture);
      if (scrollSettleTimerRef.current) {
        window.clearTimeout(scrollSettleTimerRef.current);
      }
    };
  }, []);

  const handleRetryLoad = useCallback(() => {
    setIsLoadingMore(true);
    refetchPage();
  }, [refetchPage]);

  const handleTableScroll = useCallback(
    (e: React.UIEvent<HTMLDivElement>) => {
      const container = e.currentTarget;
      setIsScrolled(container.scrollTop > 5);

      if (paginationMode !== "stream") return;

      // While a programmatic dial jump is in flight, suppress intermediate activePage changes
      if (programmaticJumpTargetRef.current !== null) {
        if (scrollSettleTimerRef.current) {
          window.clearTimeout(scrollSettleTimerRef.current);
        }
        scrollSettleTimerRef.current = window.setTimeout(() => {
          programmaticJumpTargetRef.current = null;
          scrollSettleTimerRef.current = null;
        }, 150);
        return;
      }

      if (container.scrollTop < 40) {
        if (activePage !== 1) setActivePage(1);
        return;
      }

      // If scrolled to the bottom, snap to maxLoadedPage so short final batches register
      if (container.scrollTop + container.clientHeight >= container.scrollHeight - 24) {
        if (activePage !== maxLoadedPage) setActivePage(maxLoadedPage);
        return;
      }

      const sentinels = container.querySelectorAll<HTMLElement>(".stream-page-sentinel");
      if (sentinels.length === 0) return;

      const threshold = container.getBoundingClientRect().top + container.clientHeight * 0.38;
      let currentStreamPage = 1;

      sentinels.forEach((el) => {
        if (el.getBoundingClientRect().top <= threshold) {
          const p = Number(el.dataset.pageIndex);
          if (!Number.isNaN(p)) currentStreamPage = p;
        }
      });

      if (currentStreamPage !== activePage) {
        setActivePage(currentStreamPage);
      }
    },
    [paginationMode, activePage, maxLoadedPage, setActivePage]
  );

  // Ordered batches: what is currently on screen, one entry per page
  const batches = useMemo<{ page: number; rows: any[] }[]>(() => {
    if (clientSetMode) {
      if (paginationMode === "paged") {
        const start = (activePage - 1) * limit;
        return [{ page: activePage, rows: clientRows.slice(start, start + limit) }];
      }
      return Array.from({ length: maxLoadedPage }, (_, i) => ({
        page: i + 1,
        rows: clientRows.slice(i * limit, (i + 1) * limit),
      }));
    }
    if (paginationMode === "paged") {
      return [{ page: filters.page || 1, rows: donationsData?.data || [] }];
    }
    const keys = Object.keys(streamPages).map(Number).sort((a, b) => a - b);
    if (keys.length === 0) return [{ page: filters.page || 1, rows: donationsData?.data || [] }];
    return keys.map((p) => ({ page: p, rows: streamPages[p] || [] }));
  }, [
    clientSetMode, clientRows, paginationMode, activePage, limit, maxLoadedPage,
    filters.page, donationsData?.data, streamPages,
  ]);

  // Raw rows currently loaded. First occurrence wins, so an offset overlap
  // between two fetches can never put one _id in the list twice.
  const donations = useMemo(() => {
    const seen = new Set<string>();
    const out: any[] = [];
    for (const b of batches) {
      for (const d of b.rows) {
        if (seen.has(d._id)) continue;
        seen.add(d._id);
        out.push(d);
      }
    }
    return out;
  }, [batches]);

  // Sort WITHIN each page, never across pages (server mode): rows can't cross page boundaries
  // and waymarkers land on real page starts. In client mode the pool is already globally sorted.
  const { sortedDonations, pageStartAt } = useMemo(() => {
    const seen = new Set<string>();
    const rows: any[] = [];
    const starts = new Map<number, number>();
    for (const { page, rows: batch } of batches) {
      const part = batch
        .filter((d: any) => {
          if (seen.has(d._id)) return false;
          seen.add(d._id);
          return matchDonationFilters(d, queryFilters);
        })
        .sort(compare);
      if (part.length > 0 && rows.length > 0) starts.set(rows.length, page);
      rows.push(...part);
    }
    return { sortedDonations: rows, pageStartAt: starts };
  }, [batches, queryFilters, compare]);

  const isListLoading = clientSetMode ? isAllLoading : isPageLoading;
  const isListFetching = clientSetMode ? isAllFetching : isPageFetching;
  const isInitialLoading = clientSetMode
    ? isAllLoading
    : (isPageLoading || !donationsData) && donations.length === 0;

  // Exports and bulk selection act on the whole filtered set, not just what is on screen
  const exportPool = clientSetMode ? clientRows : sortedDonations;
  const selectablePool = clientSetMode ? clientRows : donations;

  const stats = useMemo(() => {
    return {
      totalAmount: overview?.donations?.totalAmount ?? null,
      monthlyAmount: overview?.donations?.monthlyAmount ?? null,
      totalCount: overview?.donations?.totalCount ?? totalCount ?? 0,
      recurringCount: overview?.donations?.recurringCount ?? 0,
      raisedChange: overview?.kpis?.raisedChange ?? 0,
    };
  }, [overview, totalCount]);

  /* ── Row reveal: only rows that haven't revealed yet animate ──────────── */
  const seenRowIdsRef = useRef<Set<string>>(new Set());
  const revealScopeRef = useRef("");

  useLayoutEffect(() => {
    if (!tableBodyRef.current || isListLoading) return;

    // New scope = a genuinely different list, so everything may reveal.
    // Stream mode ignores the page: scrolling between loaded pages never replays the entrance.
    const scope = [
      paginationMode === "paged" ? activePage : "stream",
      queryScopeKey, sortField, sortOrder, isCardView, clientSetMode,
    ].join("|");
    if (scope !== revealScopeRef.current) {
      revealScopeRef.current = scope;
      seenRowIdsRef.current.clear();
      pendingRevealPageRef.current = null;
    }

    if (sortedDonations.length === 0) {
      if (emptyStateRef.current) {
        const icon = emptyStateRef.current.querySelector(".empty-icon");
        const text = emptyStateRef.current.querySelectorAll("p");
        gsap.fromTo(icon, { scale: 0.8, opacity: 0, y: 10 }, { scale: 1, opacity: 1, y: 0, duration: 0.5, ease: "back.out(1.5)", overwrite: "auto" });
        gsap.fromTo(text, { opacity: 0, y: 5 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.1, delay: 0.1, ease: "power2.out", overwrite: "auto" });
      }
      return;
    }

    // Hold-to-load batch just landed: the viewport does NOT move. The delimiter leads,
    // then the rows, once the departing capsule has mostly cleared.
    let revealDelay = 0;
    const pending = pendingRevealPageRef.current;
    if (pending !== null && paginationMode === "stream") {
      const marker = tableBodyRef.current.querySelector<HTMLElement>(`[data-page-index="${pending}"]`);
      if (marker) {
        pendingRevealPageRef.current = null;
        if (!reducedMotion) {
          revealDelay = 0.12;
          gsap.fromTo(
            marker,
            { opacity: 0, y: 8 },
            { opacity: 1, y: 0, duration: 0.35, delay: revealDelay, ease: "power2.out", clearProps: "opacity,transform" }
          );
        }
      }
    }

    // Rows render in sortedDonations order, so index i maps to row i
    const rows = Array.from(tableBodyRef.current.querySelectorAll<HTMLElement>(".donation-row"));
    const seen = seenRowIdsRef.current;
    const fresh = rows.filter((_, i) => sortedDonations[i] && !seen.has(sortedDonations[i]._id));
    sortedDonations.forEach((d: any) => seen.add(d._id));
    if (fresh.length === 0 || reducedMotion) return;

    gsap.killTweensOf(fresh);
    gsap.fromTo(
      fresh,
      isCardView ? { opacity: 0, y: 22, scale: 0.95 } : { opacity: 0, y: 14 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: isCardView ? 0.45 : 0.38,
        stagger: { each: isCardView ? 0.04 : 0.02, from: "start" },
        ease: isCardView ? "power3.out" : "power2.out",
        overwrite: "auto",
        delay: revealDelay > 0 ? revealDelay + 0.05 : 0,
        // Don't leave inline transforms on every row. They override the hover lift
        // class and pin each row to its own layer.
        clearProps: "opacity,transform",
      }
    );
  }, [sortedDonations, isListLoading, isCardView, paginationMode, activePage, queryScopeKey, clientSetMode, sortField, sortOrder, reducedMotion]);

  useLayoutEffect(() => {
    if (!ribbonRef.current) return;
    const container = ribbonRef.current;
    const segments = container.querySelectorAll(".ribbon-segment");
    if (showInsights) {
      if (segments.length > 0) gsap.set(segments, { opacity: 0, y: 16, filter: "blur(6px)" });
      const tl = gsap.timeline({ overwrite: "auto", delay: 0.38 });
      if (segments.length > 0) {
        tl.to(segments, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.45, stagger: 0.07, ease: "back.out(1.2)" });
      }
    } else {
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
        tl.to(reversedSegments, { opacity: 0, y: 16, filter: "blur(6px)", duration: 0.22, stagger: 0.07, ease: "power2.in" });
      } else {
        setIsAccordionOpen(false);
        setIsInsightsMounted(false);
      }
    }
  }, [showInsights]);

  /* ── Bulk dock entrance & reverse exit ──────────────────────────────────── */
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
    if (showBulkDock) {
      setIsBulkDockMounted(true);
    } else if (bulkDockRef.current) {
      if (reducedMotion) {
        setIsBulkDockMounted(false);
        return;
      }
      gsap.to(bulkDockRef.current, {
        ...dockExitTo,
        duration: 0.25,
        ease: "power2.in",
        overwrite: "auto",
        onComplete: () => setIsBulkDockMounted(false),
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
        { ...dockEnterTo, duration: 0.35, ease: "back.out(1.4)", overwrite: "auto" }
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

  const toggleInsights = () => {
    if (!showInsights) {
      setIsInsightsMounted(true);
      setIsAccordionOpen(true);
      setShowInsights(true);
    } else {
      setShowInsights(false);
    }
  };

  /* ── Filter handlers ──────────────────────────────────────────────────── */
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilters((prev) => ({ ...prev, search: e.target.value, page: 1 }));
  };

  const handleFilterChange = (key: keyof DonationFilters, value: any) => {
    setFilters((prev) => ({ ...prev, [key]: value === "all" ? undefined : value, page: 1 }));
  };

  const toggleSelect = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }, []);

  const toggleSelectAll = () => {
    if (selectedIds.size === sortedDonations.length && sortedDonations.length > 0) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(sortedDonations.map((d: any) => d._id)));
    }
  };

  const handleDelete = useCallback(async (id: string) => {
    try {
      await donationApi.delete(id);
      toast({ title: "Success", description: "Donation record deleted." });
      queryClient.invalidateQueries({ queryKey: ["donations"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      setContextMenuDonation(null);
    } catch (error) {
      toast({ title: "Error", description: "Could not delete donation", variant: "destructive" });
    }
  }, [toast, queryClient]);

  // "Reset All" inside the extended panel clears ONLY the extended filters
  // (it used to also wipe search, status and the date range)
  const handleResetExtendedFilters = useCallback(() => {
    setFilters((prev) => ({
      ...prev,
      donationType: undefined,
      paymentMethod: undefined,
      amountPreset: undefined,
      minAmount: undefined,
      maxAmount: undefined,
      allocationTarget: undefined,
      classification: undefined,
      verificationStatus: undefined,
      hasReceipt: undefined,
      deletedFilter: undefined,
      page: 1,
    }));
  }, []);

  // Clears everything (empty-state button)
  const handleResetFilters = useCallback(() => {
    setFilters({
      page: 1,
      limit: 20,
      search: "",
    });
    setDateRange(undefined);
  }, []);

  const activeFilterCount = useMemo(() => {
    let count = extendedFilterCount;
    if (filters.status && filters.status !== "all") count++;
    // Count the date range unless the extended counter already does
    const datesCountedAlready =
      countActiveDonationExtendedFilters(filters) !==
      countActiveDonationExtendedFilters({ ...filters, startDate: undefined, endDate: undefined });
    if ((filters.startDate || filters.endDate) && !datesCountedAlready) count++;
    return count;
  }, [extendedFilterCount, filters]);

  const allSelected = sortedDonations.length > 0 && selectedIds.size === sortedDonations.length;

  const handleOpenExportStudio = useCallback((targetDonations?: any[], mode: DocumentType = "executive-ledger", explicitSelection = false) => {
    const list = targetDonations && targetDonations.length > 0 ? targetDonations : (exportPool.length > 0 ? exportPool : donations);
    setSelectedExportDonations(list);
    setExportStudioMode(mode);
    setExportHasExplicitSelection(explicitSelection);
    setExportStudioOpen(true);
  }, [exportPool, donations]);

  const buildActions = useCallback((d: any): DonationAction[] => {
    if (!d) return [];
    if (d.isDeleted) {
      return [
        { key: "view", label: "View Receipt", icon: Eye, run: () => navigate(`/dashboard/donations/${d._id}`) },
        { key: "exportProof", label: "Certified Legal Proof", icon: Download, run: () => handleOpenExportStudio([d], "single-receipt", true) },
      ];
    }
    return [
      { key: "view", label: "View Receipt", icon: Eye, run: () => navigate(`/dashboard/donations/${d._id}`) },
      { key: "exportProof", label: "Certified Legal Proof", icon: Download, run: () => handleOpenExportStudio([d], "single-receipt", true) },
      { key: "edit", label: "Edit Record", icon: Edit2, run: () => navigate(`/dashboard/donations/edit/${d._id}`) },
      { key: "delete", label: "Delete", icon: Trash2, tone: "destructive", run: () => handleDelete(d._id) },
    ];
  }, [navigate, handleDelete, handleOpenExportStudio]);

  // FIX 3: stamp the open time so the sheet can ignore the release gesture.
  const handleContextRequest = useCallback((d: any) => {
    contextOpenedAtRef.current = Date.now();
    setSelectedIds(new Set());
    setContextMenuDonation(d);
  }, []);

  const handleOpenDonation = useCallback((d: any) => {
    setContextMenuDonation(null);
    navigate(`/dashboard/donations/${d._id}`);
  }, [navigate]);

  const actionsByDonation = useMemo(() => {
    const map = new Map<string, DonationAction[]>();
    sortedDonations.forEach((d: any) => map.set(d._id, buildActions(d)));
    return map;
  }, [sortedDonations, buildActions]);

  const exitingSentinelEl = exitingSentinel && (
    <div
      ref={ghostRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 z-20"
      style={{ top: exitingSentinel.top }}
    >
      <HoldToLoadSentinel
        activePage={exitingSentinel.page}
        totalPages={totalPages}
        totalCount={totalCount}
        resourceName="donations"
        isLoadingMore
        onLoadMore={() => {}}
        loadingSince={exitingSentinel.since}
        scrollContainerRef={tableBodyRef}
      />
    </div>
  );

  const emptyStateClearButton = activeFilterCount > 0 && (
    <Button
      variant="outline"
      onClick={handleResetFilters}
      className="mt-4 h-10 rounded-xl px-4 text-xs font-medium"
    >
      <RotateCcw className="mr-1.5 h-3.5 w-3.5" /> Clear filters
    </Button>
  );

  return (
    <div className="flex flex-col w-full min-w-0 h-[calc(100vh-3.5rem)] sm:h-[calc(100vh-4rem)] lg:h-[calc(100vh-5rem)] max-w-[1600px] mx-auto bg-transparent selection:bg-emerald-500/20 relative overflow-hidden">

      {/* ── Background Luminescence ── */}
      <div className="pointer-events-none fixed top-0 left-0 w-full h-full z-0 overflow-hidden">
        <div className="absolute top-[-8%] right-[-8%] w-[48%] h-[48%] bg-amber-500/10 blur-[110px] rounded-full" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-teal-500/10 blur-[120px] rounded-full" />
        <div className="absolute top-[30%] left-[-10%] w-[120%] h-[1.5px] bg-gradient-to-r from-transparent via-amber-400/15 to-transparent rotate-[-20deg]" />
        <div className="absolute top-[75%] left-[-30%] w-[150%] h-[2px] bg-gradient-to-r from-transparent via-teal-400/20 to-transparent rotate-[10deg]" />
        <div className="absolute top-[50%] right-[-10%] w-[90%] h-[1.5px] bg-gradient-to-l from-transparent via-emerald-500/15 to-transparent rotate-[-35deg]" />
      </div>

      {/* ── HEADER ── */}
      <div className="flex-none min-w-0 w-full px-4 sm:px-6 lg:px-8 pt-3.5 sm:pt-5 lg:pt-6 pb-3 space-y-4 lg:space-y-5 relative z-10">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-2xl lg:text-3xl font-bold tracking-tight text-foreground flex flex-wrap items-center gap-x-3 gap-y-1">
              Donations
              <Badge variant="secondary" className="font-mono text-xs font-medium bg-muted text-muted-foreground px-2 py-0.5 rounded-md">
                {totalCount} {activeFilterCount > 0 ? "matching" : "total"}
              </Badge>
            </h1>
            <p className="text-muted-foreground mt-1 text-xs sm:text-sm">
              Manage incoming donations, review allocations, and process receipts.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button
              onClick={() => navigate("/dashboard/donations/new")}
              className="h-11 lg:h-9 px-3.5 lg:px-4 rounded-xl lg:rounded-lg bg-[#0D9488] text-white [@media(hover:hover)]:hover:bg-[#0F766E] text-xs font-medium shadow-[0_1px_2px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.16)] touch-manipulation transition-[background-color,box-shadow,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] motion-reduce:transition-none"
            >
              <Plus className="w-4 h-4 lg:w-3.5 lg:h-3.5 lg:mr-1.5" />
              <span className="hidden sm:inline">New Donation</span>
              <span className="sr-only sm:hidden">New Donation</span>
            </Button>

            <div className="hidden xl:flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleInsights}
                aria-expanded={showInsights}
                className="h-9 px-3 rounded-lg text-xs font-medium text-muted-foreground [@media(hover:hover)]:hover:bg-muted/50 [@media(hover:hover)]:hover:text-foreground transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] motion-reduce:transition-none"
              >
                <ChevronDown
                  className={cn(
                    "w-3.5 h-3.5 mr-1.5 transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none",
                    showInsights && "rotate-180"
                  )}
                />
                {showInsights ? "Hide Metrics" : "Show Metrics"}
              </Button>
              <Button
                variant="plain"
                size="sm"
                onClick={() => handleOpenExportStudio(exportPool, "executive-ledger")}
                className="h-9 px-3 rounded-lg border border-border/60 bg-background/70 text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)] [@media(hover:hover)]:hover:bg-muted/60 [@media(hover:hover)]:hover:text-foreground [@media(hover:hover)]:hover:border-border text-xs font-medium transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] motion-reduce:transition-none"
              >
                <Download className="w-3.5 h-3.5 mr-1.5 text-[#0D9488]" />
                Export Ledger & Proofs
              </Button>
            </div>

            <DropdownMenu modal={false}>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  aria-label="More actions"
                  className={cn(
                    "xl:hidden group relative h-11 w-11 p-0 rounded-xl",
                    "border border-border/70 bg-background/60 text-foreground",
                    "[@media(hover:hover)]:hover:bg-muted [@media(hover:hover)]:hover:border-border [@media(hover:hover)]:hover:text-foreground",
                    "active:bg-muted/90 active:scale-[0.96]",
                    "data-[state=open]:bg-muted data-[state=open]:border-border data-[state=open]:text-foreground",
                    "focus:outline-none focus-visible:outline-none focus:ring-0 focus-visible:ring-0",
                    "touch-manipulation select-none",
                    "transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
                  )}
                >
                  <MoreHorizontal className="w-5 h-5 text-foreground/85 group-hover:text-foreground transition-colors shrink-0" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                data-lenis-prevent
                className="w-56 origin-[var(--radix-dropdown-menu-content-transform-origin)] rounded-xl shadow-xl border border-border/50 bg-popover/95 backdrop-blur-xl text-popover-foreground p-1 z-50 duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]"
              >
                <DropdownMenuLabel className="text-[11px] uppercase tracking-wider text-muted-foreground">Donations</DropdownMenuLabel>
                <DropdownMenuItem onClick={() => handleOpenExportStudio(exportPool, "executive-ledger")} className="rounded-lg cursor-pointer min-h-[44px]">
                  <Download className="mr-2 h-4 w-4 text-[#0D9488]" /> Export Ledger & Proofs
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-border/40 my-1" />
                <DropdownMenuItem onClick={() => { setSelectionMode((v) => !v); if (selectionMode) setSelectedIds(new Set()); }} className="rounded-lg cursor-pointer min-h-[44px] lg:hidden">
                  <ListChecks className="mr-2 h-4 w-4 opacity-70" /> {selectionMode ? "Exit selection" : "Select donations"}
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
          <div className="overflow-hidden min-h-0 rounded-2xl">
            {isInsightsMounted && (
              <div className="relative pt-1 lg:pt-2 min-w-0 w-full rounded-2xl">
                <div className="pointer-events-none absolute right-0 top-1 lg:top-2 bottom-0 w-12 sm:w-16 bg-gradient-to-l from-background via-background/60 to-transparent z-10 rounded-r-2xl lg:hidden" />
                <div
                  ref={ribbonRef}
                  role="group"
                  aria-label="Donation metrics"
                  className="flex overflow-x-auto items-stretch snap-x snap-mandatory rounded-2xl border border-border/80 dark:border-white/10 bg-card/90 dark:bg-[#090d16]/95 backdrop-blur-xl shadow-sm dark:shadow-[0_15px_40px_-10px_rgba(0,0,0,0.5)] w-full [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
                >
                  {/* 1. Total Raised (Clickable GSAP Flip Trigger) */}
                  <div className="ribbon-placeholder-flip ribbon-segment group/segment relative flex snap-start items-center justify-between px-6 py-4 min-w-[300px] sm:min-w-[320px] shrink-0 xl:shrink xl:flex-1 rounded-l-2xl exclude-stagger">
                    {!isChartExpanded && (
                      <div
                        data-flip-id="total-raised-flip"
                        onClick={toggleChartExpansion}
                        className="absolute inset-0 z-10 flex items-center justify-between px-6 py-4 cursor-pointer hover:bg-muted/50 dark:hover:bg-white/5 transition-colors rounded-l-2xl overflow-hidden"
                      >
                        <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/10 via-transparent to-transparent opacity-0 group-hover/segment:opacity-100 transition-opacity duration-700 pointer-events-none" />
                        <div ref={triggerContentRef} className="relative z-10 w-full flex items-center justify-between min-w-0">
                          <div className="transition-transform duration-500 ease-out group-hover/segment:translate-x-1 min-w-0">
                            <div className="text-[10px] uppercase tracking-widest text-emerald-600 dark:text-emerald-400 font-bold mb-1.5 flex items-center gap-1.5 whitespace-nowrap">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse group-hover/segment:shadow-[0_0_8px_2px_rgba(16,185,129,0.5)] transition-shadow" />
                              Total Raised
                            </div>
                            <div className="flex items-baseline gap-1.5 whitespace-nowrap">
                              {isOverviewLoading || stats.totalAmount === null ? (
                                <Skeleton className="h-7 w-28 rounded-lg bg-muted-foreground/20" />
                              ) : (
                                <span className="font-extrabold tabular-nums text-foreground leading-none tracking-tight transition-all duration-500 ease-out group-hover/segment:drop-shadow-[0_0_12px_rgba(16,185,129,0.25)] text-xl sm:text-2xl whitespace-nowrap inline-flex items-baseline gap-1">
                                  <span className="text-xs sm:text-sm font-bold text-emerald-600 dark:text-emerald-400 tracking-wider uppercase shrink-0">
                                    ETB
                                  </span>
                                  <span className="tabular-nums">
                                    {formatCompactCurrency(stats.totalAmount, "").trim()}
                                  </span>
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="relative z-10 shrink-0 ml-3 sm:ml-4">
                            <DonationSparkline data={sparklineData} />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="w-px bg-border/60 dark:bg-white/10 my-3 shrink-0" />

                  {/* 2. Monthly Velocity */}
                  <div className="ribbon-segment group/segment relative flex snap-start flex-col justify-center px-6 py-4 min-w-[220px] shrink-0 xl:shrink xl:flex-1 transition-colors hover:bg-muted/50 dark:hover:bg-white/5">
                    <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold mb-1.5 whitespace-nowrap">Monthly Velocity</div>
                    <div className="flex items-end gap-2.5 whitespace-nowrap">
                      {isOverviewLoading || stats.monthlyAmount === null ? (
                        <Skeleton className="h-6 w-24 rounded-lg bg-muted-foreground/20" />
                      ) : (
                        <>
                          <span className="text-xl font-bold tabular-nums text-foreground leading-none whitespace-nowrap">
                            {formatCompactCurrency(stats.monthlyAmount, "ETB")}
                          </span>
                          <span className={cn(
                            "text-xs font-medium px-1.5 py-0.5 rounded flex items-center mb-0.5 border whitespace-nowrap shrink-0",
                            stats.raisedChange >= 0
                              ? "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20"
                              : "text-rose-600 dark:text-rose-400 bg-rose-500/10 border-rose-500/20"
                          )}>
                            {stats.raisedChange >= 0 ? <ChevronUp className="w-3 h-3 mr-0.5" /> : <ChevronDown className="w-3 h-3 mr-0.5" />}
                            {Math.abs(stats.raisedChange)}%
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="w-px bg-border/60 dark:bg-white/10 my-3 shrink-0" />

                  {/* 3. Transactions */}
                  <div className="ribbon-segment group/segment relative flex snap-start items-center gap-4 px-6 py-4 min-w-[200px] shrink-0 xl:shrink xl:flex-1 transition-colors hover:bg-muted/50 dark:hover:bg-white/5">
                    <div className="w-10 h-10 rounded-xl bg-muted/60 dark:bg-white/5 border border-border/60 dark:border-white/10 flex items-center justify-center text-foreground/70 group-hover/segment:text-foreground transition-colors shadow-sm">
                      <Activity className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold mb-1">Transactions</div>
                      {isOverviewLoading ? (
                        <Skeleton className="h-5 w-12 rounded bg-muted-foreground/20 mt-1" />
                      ) : (
                        <div className="text-lg font-bold tabular-nums text-foreground leading-none">{stats.totalCount}</div>
                      )}
                    </div>
                  </div>

                  <div className="w-px bg-border/60 dark:bg-white/10 my-3 shrink-0" />

                  {/* 4. Recurring Active */}
                  <div className="ribbon-segment group/segment relative flex snap-start items-center gap-4 px-6 py-4 min-w-[200px] shrink-0 xl:shrink xl:flex-1 transition-colors hover:bg-muted/50 dark:hover:bg-white/5 rounded-r-2xl">
                    <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-600 dark:text-purple-400 group-hover/segment:scale-110 transition-transform duration-500 shadow-sm">
                      <RotateCcw className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-[10px] uppercase tracking-widest text-purple-600/80 dark:text-purple-400/70 font-semibold mb-1">Recurring Active</div>
                      {isOverviewLoading ? (
                        <Skeleton className="h-5 w-12 rounded bg-muted-foreground/20 mt-1" />
                      ) : (
                        <div className="text-lg font-bold tabular-nums text-foreground leading-none">{stats.recurringCount}</div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ── TOOLBAR ── */}
        <div className="flex items-center gap-2 lg:gap-3 pt-1 pb-3 border-b border-border/40">
          <div className="relative group flex-1 lg:max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-[#0D9488] transition-colors duration-150 pointer-events-none" />
            <Input
              placeholder="Search by reference, name..."
              value={filters.search}
              onChange={handleSearch}
              className="pl-9 pr-8 h-11 lg:h-9 bg-muted/35 lg:bg-muted/25 border-border/30 lg:border-transparent [@media(hover:hover)]:hover:bg-muted/50 focus:bg-background focus:border-[#0D9488]/40 focus:ring-2 focus:ring-[#0D9488]/15 shadow-none rounded-xl lg:rounded-lg text-sm transition-[background-color,border-color,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
            />
            {filters.search && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setFilters((prev) => ({ ...prev, search: "", page: 1 }))}
                className="absolute right-2 top-1/2 -translate-y-1/2 flex size-6 items-center justify-center rounded-md text-muted-foreground [@media(hover:hover)]:hover:bg-muted [@media(hover:hover)]:hover:text-foreground touch-manipulation transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.9] motion-reduce:transition-none"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <Button
            variant="outline"
            onClick={() => setShowFilterSheet(true)}
            className={cn(
              "group lg:hidden relative h-11 shrink-0 gap-2 rounded-xl text-xs font-medium touch-manipulation transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] motion-reduce:transition-none",
              activeFilterCount > 0
                ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 [@media(hover:hover)]:hover:bg-emerald-500/20 [@media(hover:hover)]:hover:text-emerald-500 [@media(hover:hover)]:hover:border-emerald-500/70"
                : "border-border/60 bg-background/50 [@media(hover:hover)]:hover:bg-muted/80 text-foreground [@media(hover:hover)]:hover:text-foreground [@media(hover:hover)]:hover:border-border px-3.5"
            )}
          >
            <SlidersHorizontal className={cn(
              "w-4 h-4 shrink-0 transition-colors",
              activeFilterCount > 0 ? "text-emerald-500" : "text-muted-foreground group-hover:text-foreground"
            )} />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="ml-0.5 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-emerald-500 px-1.5 text-[10px] font-bold tabular-nums text-white">
                {activeFilterCount}
              </span>
            )}
          </Button>

          <Button
            variant={selectionMode ? "default" : "outline"}
            onClick={() => {
              setSelectionMode((v) => !v);
              if (selectionMode) setSelectedIds(new Set());
            }}
            aria-label={selectionMode ? "Exit selection mode" : "Enter selection mode"}
            className={cn(
              "group lg:hidden h-11 w-11 shrink-0 p-0 rounded-xl touch-manipulation transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] motion-reduce:transition-none",
              selectionMode
                ? "bg-primary text-primary-foreground border-primary [@media(hover:hover)]:hover:bg-primary/90 shadow-sm"
                : "border-border/60 bg-background/50 [@media(hover:hover)]:hover:bg-muted/80 text-foreground [@media(hover:hover)]:hover:text-foreground [@media(hover:hover)]:hover:border-border"
            )}
          >
            <ListChecks className={cn(
              "w-4 h-4 shrink-0 transition-colors",
              selectionMode ? "text-primary-foreground" : "text-muted-foreground group-hover:text-foreground"
            )} />
          </Button>

          <div className="hidden lg:flex flex-1 items-center gap-3">
            <div className="h-4 w-px bg-border mx-1" />

            <Popover open={statusOpen} onOpenChange={setStatusOpen}>
              <PopoverTrigger asChild>
                <button
                  type="button"
                  aria-expanded={statusOpen}
                  className={cn(
                    "inline-flex h-9 w-auto items-center gap-2 border shadow-none px-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 rounded-lg text-sm font-medium touch-manipulation transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] motion-reduce:transition-none",
                    filters.status === "deleted"
                      ? "border-rose-500/25 bg-rose-500/10 [@media(hover:hover)]:hover:bg-rose-500/15 text-rose-500 dark:text-rose-400"
                      : filters.status === "pledged"
                      ? "border-amber-500/25 bg-amber-500/10 [@media(hover:hover)]:hover:bg-amber-500/15 text-amber-600 dark:text-amber-400"
                      : filters.status
                      ? "border-[#0D9488]/25 bg-[#0D9488]/10 [@media(hover:hover)]:hover:bg-[#0D9488]/15 text-[#0D9488]"
                      : "border-transparent bg-transparent [@media(hover:hover)]:hover:bg-muted/50 text-muted-foreground [@media(hover:hover)]:hover:text-foreground"
                  )}
                >
                  {filters.status ? (
                    <span
                      aria-hidden="true"
                      className={cn(
                        "size-2 shrink-0 rounded-full",
                        filters.status === "received" && "bg-[#0D9488]",
                        filters.status === "pledged" && "bg-amber-500",
                        filters.status === "deleted" && "bg-rose-400"
                      )}
                    />
                  ) : (
                    <CheckCircle2 className="w-3.5 h-3.5 opacity-80" />
                  )}
                  <span>{filters.status ? STATUS_LABELS[filters.status] || filters.status : "Status"}</span>
                  <ChevronDown
                    className={cn(
                      "w-3.5 h-3.5 opacity-60 transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none",
                      statusOpen && "rotate-180"
                    )}
                  />
                </button>
              </PopoverTrigger>
              <PopoverContent
                align="start"
                sideOffset={6}
                className="w-44 origin-[var(--radix-popover-content-transform-origin)] p-1.5 rounded-xl shadow-xl border-border/50 bg-popover/95 backdrop-blur-xl data-[side=bottom]:slide-in-from-top-0 data-[side=top]:slide-in-from-bottom-0 duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:animate-none"
              >
                <div role="listbox" aria-label="Filter by status" className="flex flex-col gap-0.5">
                  {[
                    { value: "all", label: "All Statuses", dot: "bg-muted-foreground/50" },
                    { value: "received", label: "Received", dot: "bg-[#0D9488]" },
                    { value: "pledged", label: "Pledged", dot: "bg-amber-500" },
                    { value: "deleted", label: "Deleted Only", dot: "bg-rose-400" },
                  ].map((opt) => {
                    const active = (filters.status || "all") === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        role="option"
                        aria-selected={active}
                        onClick={() => {
                          handleFilterChange("status", opt.value);
                          setStatusOpen(false);
                        }}
                        className={cn(
                          "flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium transition-colors duration-100",
                          active
                            ? "bg-muted/80 text-foreground"
                            : "text-muted-foreground [@media(hover:hover)]:hover:bg-muted/60 [@media(hover:hover)]:hover:text-foreground"
                        )}
                      >
                        <span className="flex items-center gap-2">
                          <span className={cn("size-1.5 shrink-0 rounded-full", opt.dot)} />
                          {opt.label}
                        </span>
                        {active && <Check className="size-3.5 text-[#0D9488]" />}
                      </button>
                    );
                  })}
                </div>
              </PopoverContent>
            </Popover>

            <Popover open={rangeOpen} onOpenChange={setRangeOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className={cn(
                    "h-9 px-3 rounded-lg border text-sm font-medium transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] motion-reduce:transition-none",
                    dateRange?.from
                      ? "border-[#0D9488]/25 bg-[#0D9488]/10 [@media(hover:hover)]:hover:bg-[#0D9488]/15 text-[#0D9488]"
                      : "border-transparent text-muted-foreground [@media(hover:hover)]:hover:text-foreground [@media(hover:hover)]:hover:bg-muted/50"
                  )}
                >
                  <Calendar className="w-3.5 h-3.5 mr-2 opacity-80" />
                  <span className="tabular-nums">
                    {dateRange?.from
                      ? dateRange.to
                        ? `${format(dateRange.from, "LLL dd, y")} - ${format(dateRange.to, "LLL dd, y")}`
                        : format(dateRange.from, "LLL dd, y")
                      : "Pick a date range"}
                  </span>
                  <ChevronDown
                    className={cn(
                      "w-3.5 h-3.5 ml-1.5 opacity-60 transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none",
                      rangeOpen && "rotate-180"
                    )}
                  />
                </Button>
              </PopoverTrigger>
              <PopoverContent
                align="start"
                sideOffset={8}
                className="w-auto origin-[var(--radix-popover-content-transform-origin)] p-3.5 rounded-2xl shadow-2xl border border-border/50 bg-popover/95 backdrop-blur-xl z-50 duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]"
              >
                <div className="mb-3 flex flex-wrap gap-1.5 pb-3 border-b border-border/40">
                  {presets.map((preset) => (
                    <button
                      key={preset.key}
                      type="button"
                      onClick={() => applyPreset(preset.from, preset.to)}
                      className={cn(
                        "inline-flex h-7 items-center rounded-full px-3 text-xs font-medium transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.96] motion-reduce:transition-none",
                        isPresetActive(preset.from, preset.to)
                          ? "bg-[#0D9488] text-white shadow-sm"
                          : "bg-muted/60 text-muted-foreground [@media(hover:hover)]:hover:bg-muted [@media(hover:hover)]:hover:text-foreground"
                      )}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
                <CalendarPicker
                  mode="range"
                  fromYear={2020}
                  toYear={new Date().getFullYear()}
                  defaultMonth={dateRange?.from ?? subMonths(new Date(), 1)}
                  selected={dateRange}
                  onSelect={(range) => {
                    setDateRange(range);
                    setFilters(prev => ({ ...prev, startDate: range?.from ? format(range.from, "yyyy-MM-dd") : undefined, endDate: range?.to ? format(range.to, "yyyy-MM-dd") : undefined, page: 1 }));
                    if (range?.from && range?.to) setRangeOpen(false);
                  }}
                  numberOfMonths={2}
                  className="rounded-xl border border-border/30 bg-card/40 p-2"
                />
                {dateRange?.from && (
                  <div className="mt-2.5 flex items-center justify-between border-t border-border/40 pt-2.5 text-xs">
                    <span className="text-muted-foreground tabular-nums">
                      {dateRange.to
                        ? `${format(dateRange.from, "LLL dd, y")} – ${format(dateRange.to, "LLL dd, y")}`
                        : `From ${format(dateRange.from, "LLL dd, y")}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => applyPreset(undefined, undefined)}
                      className="rounded-md px-2 py-1 font-medium text-muted-foreground [@media(hover:hover)]:hover:bg-muted [@media(hover:hover)]:hover:text-foreground transition-colors"
                    >
                      Clear
                    </button>
                  </div>
                )}
              </PopoverContent>
            </Popover>

            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className={cn(
                    "h-9 px-3 rounded-lg border ml-auto text-sm font-medium transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] motion-reduce:transition-none",
                    extendedFilterCount > 0
                      ? "border-[#0D9488]/25 bg-[#0D9488]/10 [@media(hover:hover)]:hover:bg-[#0D9488]/15 text-[#0D9488]"
                      : "border-transparent text-muted-foreground [@media(hover:hover)]:hover:text-foreground [@media(hover:hover)]:hover:bg-muted/50"
                  )}
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 mr-2 opacity-80" /> More Filters
                  {extendedFilterCount > 0 && (
                    <span className="ml-2 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#0D9488] px-1 text-[10px] font-bold text-white tabular-nums">
                      {extendedFilterCount}
                    </span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent
                align="end"
                side="bottom"
                sideOffset={8}
                className="w-96 origin-[var(--radix-popover-content-transform-origin)] p-4 rounded-2xl shadow-2xl border-border/50 bg-popover/95 backdrop-blur-xl max-h-[450px] overflow-y-auto overscroll-contain z-50 [scrollbar-width:thin] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]"
              >
                <DonationMoreFiltersContent
                  filters={filters}
                  onFilterChange={handleFilterChange}
                  onReset={handleResetExtendedFilters}
                />
              </PopoverContent>
            </Popover>
          </div>
        </div>
      </div>

      {/* ── RECORD LIST ── */}
      <div
        className={cn(
          "flex-1 min-h-0 flex flex-col px-4 sm:px-6 lg:px-8 pb-4 w-full min-w-0",
          selectedIds.size > 0 && isCardView && "pb-[calc(6.5rem+env(safe-area-inset-bottom))]"
        )}
        // FIX 4: on touch the Sheet overlay handles dismissal. This wrapper click
        // used to fire on finger-lift after a long-press and immediately close the sheet.
        onClick={() => { if (hasHoverRef.current) setContextMenuDonation(null); }}
      >
        {isCardView ? (
          <div className="relative flex-1 min-h-0 flex flex-col w-full min-w-0">
            <div
              ref={tableBodyRef}
              data-lenis-prevent
              onScroll={handleTableScroll}
              className="relative [overflow-anchor:none] flex-1 min-h-0 overflow-y-auto overflow-x-hidden rounded-t-2xl flex flex-col gap-3.5 pb-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden w-full min-w-0"
            >
              {selectionMode && (
                // <div
                //   className={cn(
                //     "sticky top-0 z-30 isolate [transform:translateZ(0)] flex items-center justify-between gap-3 px-3.5 py-2 mb-1 transition-all duration-300",
                //     isScrolled
                //       ? "bg-background/60 dark:bg-background/60 backdrop-blur-xl border border-white/20 dark:border-white/10 shadow-lg rounded-2xl"
                //       : "bg-muted/30 border border-border/40 rounded-2xl"
                //   )}
                // >
                <StickyListBar isScrolled={isScrolled} variant="selection">
                  <label className="flex flex-1 items-center gap-3 text-xs font-medium text-foreground cursor-pointer select-none">
                    <Checkbox
                      checked={allSelected}
                      onCheckedChange={toggleSelectAll}
                      className="h-5 w-5 border-muted-foreground/40 data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                    />
                    <span>{allSelected ? "Deselect all" : "Select all"}</span>
                    <span className="text-muted-foreground tabular-nums font-semibold">({sortedDonations.length})</span>
                  </label>
                  <Button
                    variant="ghost"
                    onClick={() => setSortOrder(p => p === "asc" ? "desc" : "asc")}
                    className="h-10 gap-1.5 rounded-xl px-3 text-xs font-medium text-muted-foreground hover:text-foreground active:bg-muted"
                  >
                    {sortOrder === "desc" ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
                    {sortOrder === "desc" ? "Newest" : "Oldest"}
                  </Button>
                {/* // </div> */}
                </StickyListBar>
              )}

              {!selectionMode && sortedDonations.length > 0 && (
                // <div
                //   className={cn(
                //     "sticky top-0 z-30 isolate [transform:translateZ(0)] flex items-center justify-between gap-2 px-2.5 py-1 mb-1 transition-all duration-300",
                //     isScrolled
                //       ? "bg-background/60 dark:bg-background/60 backdrop-blur-xl border border-white/20 dark:border-white/10 shadow-lg px-3.5 py-2 rounded-2xl"
                //       : "bg-transparent border border-transparent py-1 px-2.5 rounded-2xl"
                //   )}
                // >
                <StickyListBar isScrolled={isScrolled} variant="plain">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    {sortedDonations.length} shown
                  </span>
                  <Button
                    variant="ghost"
                    onClick={() => setSortOrder(p => p === "asc" ? "desc" : "asc")}
                    className="h-10 gap-1.5 rounded-xl px-3 text-xs font-medium text-muted-foreground hover:text-foreground active:bg-muted"
                  >
                    {sortOrder === "desc" ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
                    {sortOrder === "desc" ? "Newest" : "Oldest"}
                  </Button>
                {/* // </div> */}
                </StickyListBar>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4 w-full min-w-0">
                {isInitialLoading ? (
                  Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="rounded-2xl border border-border/40 bg-card/40 p-4 sm:p-5 space-y-3">
                      <div className="flex items-start gap-3">
                        <Skeleton className="h-9 w-9 rounded-xl" />
                        <div className="flex-1 space-y-2">
                          <Skeleton className="h-4 w-2/3" />
                          <Skeleton className="h-3 w-1/2" />
                        </div>
                      </div>
                      <div className="flex gap-1.5">
                        <Skeleton className="h-6 w-20 rounded-full" />
                        <Skeleton className="h-6 w-16 rounded-full" />
                      </div>
                    </div>
                  ))
                ) : sortedDonations.length === 0 ? (
                  <div className="py-16 text-center col-span-full" ref={emptyStateRef}>
                    <div className="empty-icon mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-muted/50 border border-border/40 shadow-sm">
                      <Search className="h-6 w-6 text-muted-foreground/60" />
                    </div>
                    <p className="text-sm font-semibold">No donations found</p>
                    {emptyStateClearButton}
                  </div>
                ) : (
                  <>
                    {sortedDonations.map((d: any, idx: number) => (
                      <React.Fragment key={d._id}>
                        {paginationMode === "stream" && pageStartAt.has(idx) && (
                          <StreamPageWaymarker
                            className="col-span-full my-2 rounded-[16px] border border-white/[0.08]"
                            page={pageStartAt.get(idx)!}
                            limit={limit}
                            total={totalCount}
                            resourceName="Donations"
                          />
                        )}
                        <DonationRecord
                          donation={d}
                          t={t}
                          isCardView
                          columns={columns}
                          gridTemplate={gridTemplate}
                          columnTier={columnTier}
                          hasHover={hasHover}
                          selectionMode={selectionMode}
                          isSelected={selectedIds.has(d._id)}
                          isContextTarget={contextMenuDonation?._id === d._id}
                          actions={actionsByDonation.get(d._id) || []}
                          onOpen={handleOpenDonation}
                          onToggleSelect={toggleSelect}
                          onContextRequest={handleContextRequest}
                        />
                      </React.Fragment>
                    ))}
                  </>
                )}
              </div>

              {/* Hold-to-Load Circular Sentinel for Stream Pagination */}
              {paginationMode === "stream" && totalPages > 1 && (
                <div key={maxLoadedPage} ref={sentinelSlotRef}>
                  <HoldToLoadSentinel
                    activePage={maxLoadedPage}
                    totalPages={totalPages}
                    totalCount={totalCount}
                    resourceName="donations"
                    isLoadingMore={isLoadingMore || (isListFetching && donations.length > 0)}
                    onLoadMore={handleLoadMore}
                    loadError={loadFailed}
                    onRetry={handleRetryLoad}
                    loadingSince={loadStartRef.current}
                    scrollContainerRef={tableBodyRef}
                  />
                </div>
              )}
              {exitingSentinelEl}
            </div>
          </div>
        ) : (
          <div className={cn("w-full flex flex-col border border-border/40 rounded-2xl bg-card/30 shadow-sm overflow-hidden relative transition-[height,min-height] duration-500 ease-in-out mb-2", isAccordionOpen ? "h-[calc(100vh-23.5rem)] min-h-[360px]" : "h-[calc(100vh-17.5rem)] min-h-[480px]")}>
            <div
              style={{ gridTemplateColumns: gridTemplate, clipPath: "inset(0 round 1rem 1rem 0 0)" }}
              className={cn(
                "absolute top-0 left-0 right-0 grid items-center gap-4 py-3.5 px-5 text-[13px] font-semibold text-muted-foreground uppercase tracking-wider select-none z-20 transition-all duration-300 rounded-t-2xl",
                isScrolled
                  ? "bg-background/60 backdrop-blur-xl border-b border-border/60 shadow-sm"
                  : "bg-card/25 backdrop-blur-md border-b border-transparent shadow-none"
              )}
            >
              <div className="flex items-center justify-center">
                <Checkbox
                  checked={allSelected}
                  onCheckedChange={toggleSelectAll}
                  aria-label="Select all donations"
                  className="border-muted-foreground/30 data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                />
              </div>
              {columns.includes("reference") && <div>Reference</div>}
              {columns.includes("donor") && (
                <div
                  onClick={() => { setSortField("donor"); setSortOrder(p => sortField === "donor" && p === "asc" ? "desc" : "asc"); }}
                  className="flex items-center gap-1.5 cursor-pointer hover:text-foreground transition-colors"
                >
                  <span>Donor</span>
                  <div className="flex flex-col ml-0.5">
                    <ChevronUp className={cn("w-3 h-3 -mb-1", sortField === "donor" && sortOrder === "asc" ? "opacity-100 text-primary font-bold" : "opacity-30")} />
                    <ChevronDown className={cn("w-3 h-3", sortField === "donor" && sortOrder === "desc" ? "opacity-100 text-primary font-bold" : "opacity-30")} />
                  </div>
                </div>
              )}
              {columns.includes("amount") && <div>Amount</div>}
              {columns.includes("type") && <div>Type & Status</div>}
              {columns.includes("date") && (
                <div
                  onClick={() => { setSortField("date"); setSortOrder(p => sortField === "date" && p === "asc" ? "desc" : "asc"); }}
                  className="flex items-center gap-1.5 cursor-pointer hover:text-foreground transition-colors"
                >
                  <span>Date</span>
                  <div className="flex flex-col ml-0.5">
                    <ChevronUp className={cn("w-3 h-3 -mb-1", sortField === "date" && sortOrder === "asc" ? "opacity-100 text-primary font-bold" : "opacity-30")} />
                    <ChevronDown className={cn("w-3 h-3", sortField === "date" && sortOrder === "desc" ? "opacity-100 text-primary font-bold" : "opacity-30")} />
                  </div>
                </div>
              )}
              {columns.includes("classification") && <div>Classification</div>}
              {columns.includes("allocated") && <div>Allocated</div>}
              <div className="text-right">Actions</div>
            </div>

            <div
              className="flex-1 h-full overflow-y-auto overflow-x-hidden [overflow-anchor:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden pt-[48px] relative z-0"
              data-lenis-prevent
              ref={tableBodyRef}
              onScroll={handleTableScroll}
              style={{ scrollPaddingTop: 48 }}
            >
              <div className="flex flex-col relative z-0">
                {isInitialLoading ? (
                  Array.from({ length: 10 }).map((_, i) => (
                    <div key={i} style={{ gridTemplateColumns: gridTemplate }} className="grid items-center gap-4 py-3.5 px-5 border-b border-border/10">
                      <div className="flex justify-center"><Skeleton className="h-4 w-4 rounded" /></div>
                      {columns.includes("reference") && <Skeleton className="h-5 w-20 rounded" />}
                      {columns.includes("donor") && <div className="flex items-center gap-2.5"><Skeleton className="h-7 w-7 rounded-full" /><Skeleton className="h-4 w-28 rounded" /></div>}
                      {columns.includes("amount") && <Skeleton className="h-4 w-16 rounded" />}
                      {columns.includes("type") && <div className="space-y-1"><Skeleton className="h-4 w-16 rounded-full" /><Skeleton className="h-3 w-14 rounded-full" /></div>}
                      {columns.includes("date") && <Skeleton className="h-4 w-20 rounded" />}
                      {columns.includes("classification") && <Skeleton className="h-4 w-20 rounded-full" />}
                      {columns.includes("allocated") && <Skeleton className="h-4 w-24 rounded" />}
                      <div className="flex justify-end"><Skeleton className="h-7 w-7 rounded-md" /></div>
                    </div>
                  ))
                ) : sortedDonations.length === 0 ? (
                  <div className="py-20 text-center" ref={emptyStateRef}>
                    <div className="empty-icon w-14 h-14 bg-muted/50 flex items-center justify-center mx-auto mb-5 rounded-2xl"><Search className="w-6 h-6 opacity-60" /></div>
                    <p className="text-sm font-semibold">No donations found</p>
                    {emptyStateClearButton}
                  </div>
                ) : (
                  <>
                    {sortedDonations.map((d: any, idx: number) => (
                      <React.Fragment key={d._id}>
                        {paginationMode === "stream" && pageStartAt.has(idx) && (
                          <StreamPageWaymarker
                            page={pageStartAt.get(idx)!}
                            limit={limit}
                            total={totalCount}
                            resourceName="Donations"
                          />
                        )}
                        <DonationRecord
                          donation={d}
                          t={t}
                          isCardView={false}
                          columns={columns}
                          gridTemplate={gridTemplate}
                          columnTier={columnTier}
                          hasHover={hasHover}
                          selectionMode={false}
                          isSelected={selectedIds.has(d._id)}
                          isContextTarget={contextMenuDonation?._id === d._id}
                          actions={actionsByDonation.get(d._id) || []}
                          onOpen={handleOpenDonation}
                          onToggleSelect={toggleSelect}
                          onContextRequest={handleContextRequest}
                        />
                      </React.Fragment>
                    ))}
                  </>
                )}
              </div>

              {/* Hold-to-Load Circular Sentinel for Stream Pagination */}
              {paginationMode === "stream" && totalPages > 1 && (
                <div key={maxLoadedPage} ref={sentinelSlotRef}>
                  <HoldToLoadSentinel
                    activePage={maxLoadedPage}
                    totalPages={totalPages}
                    totalCount={totalCount}
                    resourceName="donations"
                    isLoadingMore={isLoadingMore || (isListFetching && donations.length > 0)}
                    onLoadMore={handleLoadMore}
                    loadError={loadFailed}
                    onRetry={handleRetryLoad}
                    loadingSince={loadStartRef.current}
                    scrollContainerRef={tableBodyRef}
                  />
                </div>
              )}
              {exitingSentinelEl}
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
          onPageJump={handleDialPageJump}
          onModeToggle={() => setPaginationMode(paginationMode === "stream" ? "paged" : "stream")}
          onScrollToTop={handleScrollToTop}
          className={selectedIds.size > 0 ? "mb-16" : ""}
        />
      )}

      {/* ── BULK ACTION DOCK ── */}
      {isBulkDockMounted && (
        <div ref={bulkDockRef} onMouseLeave={hasHover ? () => handleDockMouseLeave(bulkPillRef) : undefined} className={cn("fixed z-[100] bg-background/90 lg:bg-background/75 text-foreground border-border/60 backdrop-blur-xl ring-1 ring-white/10", "shadow-[0_-8px_30px_rgba(0,0,0,0.18)] lg:shadow-[0_20px_50px_rgba(0,0,0,0.25)]", isCardView ? "bottom-0 left-0 right-0 border-t px-3 pt-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] flex flex-col gap-2" : "bottom-6 left-1/2 w-max max-w-[92vw] rounded-full border px-4 py-2 flex items-center gap-2.5")}>
          {hasHover && !isCardView && <div ref={bulkPillRef} className="absolute bg-muted/80 backdrop-blur-md rounded-full pointer-events-none opacity-0 z-0 shadow-sm border border-border/40" />}
          {isCardView ? (
            <>
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full border border-primary/25 bg-primary/15 px-2.5 py-1 text-xs font-semibold text-primary">{selectedIds.size} selected</span>
                <Button variant="ghost" onClick={() => { setSelectedIds(new Set()); setSelectionMode(false); }} className="h-11 w-11 rounded-xl p-0 touch-manipulation transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.96] motion-reduce:transition-none"><X className="h-5 w-5" /></Button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Button onClick={() => {
                  const selectedList = selectablePool.filter((d: any) => selectedIds.has(d._id));
                  handleOpenExportStudio(selectedList.length > 0 ? selectedList : exportPool, "executive-ledger", selectedList.length > 0);
                }} className="h-12 flex-col gap-0.5 rounded-xl bg-primary/10 text-primary [@media(hover:hover)]:hover:bg-primary/20 text-[11px] touch-manipulation transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] motion-reduce:transition-none"><Download className="h-4 w-4 text-[#0D9488]" /> Export Proofs</Button>
                <Button variant="outline" className="h-12 flex-col gap-0.5 rounded-xl text-[11px] touch-manipulation transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] motion-reduce:transition-none"><Trash2 className="h-4 w-4 text-destructive" /> Delete</Button>
              </div>
            </>
          ) : (
            <>
              <span onMouseEnter={() => handleDockMouseLeave(bulkPillRef)} className="relative z-10 text-xs font-semibold px-2.5 py-1 rounded-full bg-primary/15 text-primary border border-primary/25 tabular-nums">{selectedIds.size} selected</span>
              <div className="h-4 w-px bg-border/60 relative z-10" />
              <Button size="sm" variant="ghost" onClick={() => {
                const selectedList = selectablePool.filter((d: any) => selectedIds.has(d._id));
                handleOpenExportStudio(selectedList.length > 0 ? selectedList : exportPool, "executive-ledger", selectedList.length > 0);
              }} onMouseEnter={(e) => handleDockItemHover(e, bulkDockRef, bulkPillRef)} className="relative z-10 h-8 text-xs hover:bg-transparent rounded-full font-medium transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.96] motion-reduce:transition-none"><Download className="w-3.5 h-3.5 mr-1.5 text-[#0D9488]" /> Export Proofs</Button>
              <Button size="sm" variant="ghost" onMouseEnter={(e) => handleDockItemHover(e, bulkDockRef, bulkPillRef)} className="relative z-10 h-8 text-xs text-destructive hover:bg-transparent hover:text-destructive rounded-full font-medium transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.96] motion-reduce:transition-none"><Trash2 className="w-3.5 h-3.5 mr-1.5" /> Delete</Button>
              <div className="h-4 w-px bg-border/60 relative z-10" />
              <Button size="sm" variant="ghost" onClick={() => setSelectedIds(new Set())} onMouseEnter={(e) => handleDockItemHover(e, bulkDockRef, bulkPillRef)} className="relative z-10 h-8 w-8 p-0 rounded-full transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.95] motion-reduce:transition-none"><X className="w-4 h-4" /></Button>
            </>
          )}
        </div>
      )}

      {/* ── CONTEXT DOCK (DESKTOP) ── */}
      {isContextDockMounted && displayContextDonation && (
        <div ref={contextDockRef} onMouseLeave={() => handleDockMouseLeave(contextPillRef)} className="fixed bottom-6 left-1/2 z-[100] bg-background/75 text-foreground px-4 py-2 rounded-full shadow-[0_20px_50px_rgba(0,0,0,0.25)] flex items-center gap-2.5 border border-border/60 backdrop-blur-xl ring-1 ring-white/10 w-max max-w-[92vw]">
          <div ref={contextPillRef} className="absolute bg-muted/80 backdrop-blur-md rounded-full pointer-events-none opacity-0 z-0 shadow-sm border border-border/40" />
          <span onMouseEnter={() => handleDockMouseLeave(contextPillRef)} className="relative z-10 text-xs font-semibold px-2.5 py-1 rounded-full bg-primary/15 text-primary border border-primary/25 max-w-[160px] truncate">{getReferenceLabel(displayContextDonation)}</span>
          <div className="h-4 w-px bg-border/60 relative z-10" />
          <Button size="sm" variant="ghost" onClick={() => navigate(`/dashboard/donations/${displayContextDonation._id}`)} onMouseEnter={(e) => handleDockItemHover(e, contextDockRef, contextPillRef)} className="relative z-10 h-8 text-xs hover:bg-transparent rounded-full font-medium transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.96] motion-reduce:transition-none"><Eye className="w-3.5 h-3.5 mr-1.5 text-blue-500" /> View</Button>
          <Button size="sm" variant="ghost" onClick={() => navigate(`/dashboard/donations/edit/${displayContextDonation._id}`)} onMouseEnter={(e) => handleDockItemHover(e, contextDockRef, contextPillRef)} className="relative z-10 h-8 text-xs hover:bg-transparent rounded-full font-medium transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.96] motion-reduce:transition-none"><Edit2 className="w-3.5 h-3.5 mr-1.5 text-amber-500" /> Edit</Button>
          <Button size="sm" variant="ghost" onClick={() => handleDelete(displayContextDonation._id)} onMouseEnter={(e) => handleDockItemHover(e, contextDockRef, contextPillRef)} className="relative z-10 h-8 text-xs text-destructive hover:bg-transparent hover:text-destructive rounded-full font-medium transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.96] motion-reduce:transition-none"><Trash2 className="w-3.5 h-3.5 mr-1.5" /> Delete</Button>
          <div className="h-4 w-px bg-border/60 relative z-10" />
          <Button size="sm" variant="ghost" onClick={() => setContextMenuDonation(null)} onMouseEnter={(e) => handleDockItemHover(e, contextDockRef, contextPillRef)} className="relative z-10 h-8 w-8 p-0 rounded-full transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.95] motion-reduce:transition-none"><X className="w-4 h-4" /></Button>
        </div>
      )}

      {/* ── MOBILE CONTEXT SHEET ── */}
      {/* FIX 5: ignore dismissals caused by the same gesture that opened the sheet. */}
      <Sheet
        open={showContextSheet}
        onOpenChange={(open) => {
          if (open) return;
          if (Date.now() - contextOpenedAtRef.current < 400) return;
          setContextMenuDonation(null);
        }}
      >
        <SheetContent
          side="bottom"
          data-lenis-prevent
          className="rounded-t-3xl border-t border-border/60 p-0 pb-[env(safe-area-inset-bottom)] max-h-[85svh] overflow-y-auto overscroll-contain [&>button]:hidden"
        >
          <SheetHandle onClose={() => setContextMenuDonation(null)} />
          <SheetHeader className="px-5 pt-5 pb-3 text-left">
            <SheetTitle className="truncate">{displayContextDonation?.donorName || "Anonymous"}</SheetTitle>
            <SheetDescription className="text-xs">{getReferenceLabel(displayContextDonation)}</SheetDescription>
          </SheetHeader>
          <div className="flex flex-col gap-1 border-t border-border/40 px-3 py-3">
            {displayContextDonation && (actionsByDonation.get(displayContextDonation._id) || buildActions(displayContextDonation)).map((a) => (
              <button key={a.key} onClick={() => { a.run(); setContextMenuDonation(null); }} className={cn("flex min-h-[52px] items-center gap-3.5 rounded-xl px-3 text-left text-sm font-medium touch-manipulation transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.98] motion-reduce:transition-none", a.tone === "destructive" ? "text-destructive active:bg-destructive/10" : "text-foreground active:bg-muted")}>
                <span className={cn("flex h-9 w-9 items-center justify-center rounded-xl bg-muted/40", a.tone === "destructive" && "bg-destructive/10 text-destructive")}><a.icon className="h-4 w-4" /></span>
                {a.label}
              </button>
            ))}
          </div>
          <div className="border-t border-border/40 p-3"><Button variant="outline" onClick={() => setContextMenuDonation(null)} className="h-12 w-full rounded-xl touch-manipulation transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.98] motion-reduce:transition-none">Cancel</Button></div>
        </SheetContent>
      </Sheet>

      {/* ── MOBILE FILTER SHEET ── */}
      <Sheet open={showFilterSheet} onOpenChange={setShowFilterSheet}>
        <SheetContent side="bottom" data-lenis-prevent className="rounded-t-3xl border-t border-border/60 p-0 flex flex-col [&>button]:hidden max-h-[88svh]">
          <SheetHandle onClose={() => setShowFilterSheet(false)} />
          <SheetHeader className="px-5 pt-5 pb-3 text-left shrink-0">
            <SheetTitle className="text-base font-bold tracking-tight">Filters</SheetTitle>
            <SheetDescription className="text-xs">
              {activeFilterCount > 0 ? `${activeFilterCount} active` : "No filters applied"}
            </SheetDescription>
          </SheetHeader>
          <div className="flex-1 overflow-y-auto px-5 py-3 border-t border-border/40" data-lenis-prevent>
            {/* Status Select */}
            <div className="space-y-1.5 mb-4">
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-primary" /> Status
              </label>
              <Select value={filters.status || "all"} onValueChange={(val) => handleFilterChange("status", val)}>
                <SelectTrigger className="h-10 rounded-xl bg-muted/20 border-border/60 text-xs"><SelectValue placeholder="All Statuses" /></SelectTrigger>
                <SelectContent className="rounded-xl">
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="received">Received</SelectItem>
                  <SelectItem value="pledged">Pledged</SelectItem>
                  <SelectItem value="deleted">Deleted Only</SelectItem>
                </SelectContent>
              </Select>
            </div>
          {/* Date Range */}
            <div className="space-y-1.5 mb-4">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-primary" /> Date range
                </label>
                {dateRange?.from && (
                  <button
                    type="button"
                    onClick={() => {
                      setDateRange(undefined);
                      setFilters((prev) => ({ ...prev, startDate: undefined, endDate: undefined, page: 1 }));
                    }}
                    className="text-[11px] font-medium text-muted-foreground active:text-foreground touch-manipulation"
                  >
                    Clear
                  </button>
                )}
              </div>
              <Popover open={mobileRangeOpen} onOpenChange={setMobileRangeOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="h-10 w-full justify-start rounded-xl bg-muted/20 border-border/60 text-xs font-normal touch-manipulation"
                  >
                    <Calendar className="w-3.5 h-3.5 mr-2 text-muted-foreground" />
                    {dateRange?.from ? (
                      dateRange.to
                        ? `${format(dateRange.from, "LLL dd, y")} - ${format(dateRange.to, "LLL dd, y")}`
                        : format(dateRange.from, "LLL dd, y")
                    ) : (
                      <span className="text-muted-foreground">Pick a date range</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent
                  align="center"
                  collisionPadding={12}
                  data-lenis-prevent
                  className="w-auto max-w-[calc(100vw-1.5rem)] p-3 rounded-2xl shadow-2xl border border-border/60 z-[60]"
                >
                  <div className="mb-3 flex max-w-[280px] flex-wrap gap-1.5 pb-3 border-b border-border/40">
                    {presets.map((preset) => (
                      <button
                        key={preset.key}
                        type="button"
                        onClick={() => { applyPreset(preset.from, preset.to); setMobileRangeOpen(false); }}
                        className={cn(
                          "inline-flex h-7 items-center rounded-full px-2.5 text-[11px] font-medium touch-manipulation transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.96] motion-reduce:transition-none",
                          isPresetActive(preset.from, preset.to)
                            ? "bg-emerald-500 text-white"
                            : "bg-muted/60 text-muted-foreground active:bg-muted"
                        )}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                  <CalendarPicker
                    mode="range"
                    fromYear={2020}
                    toYear={new Date().getFullYear()}
                    defaultMonth={dateRange?.from ?? new Date()}
                    selected={dateRange}
                    onSelect={(range) => {
                      setDateRange(range);
                      setFilters((prev) => ({
                        ...prev,
                        startDate: range?.from ? format(range.from, "yyyy-MM-dd") : undefined,
                        endDate: range?.to ? format(range.to, "yyyy-MM-dd") : undefined,
                        page: 1,
                      }));
                      if (range?.from && range?.to) setMobileRangeOpen(false);
                    }}
                    numberOfMonths={1}
                    className="rounded-xl border border-border/30 bg-card/40 p-2"
                  />
                </PopoverContent>
              </Popover>
            </div>

             {/* Extended Filters Content */}

            {/* Extended Filters Content */}
            <DonationMoreFiltersContent
              filters={filters}
              onFilterChange={handleFilterChange}
              onReset={handleResetExtendedFilters}
              onClose={() => setShowFilterSheet(false)}
            />
          </div>
        </SheetContent>
      </Sheet>

      {/* ── EXPANDED OVERLAY BACKDROP & MODAL ── */}
      <div
        ref={expandedOverlayRef}
        className={`fixed inset-0 bg-background/80 dark:bg-black/80 backdrop-blur-md z-[150] opacity-0 invisible ${isChartExpanded ? '!visible pointer-events-auto' : 'pointer-events-none'}`}
        onClick={toggleChartExpansion}
      />

      {/* ── EXPANDED MODAL (Root Level with True Viewport Centering) ── */}
      {isChartExpanded && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-6 md:p-8 pointer-events-none">
          <div
            data-flip-id="total-raised-flip"
            className="expanded-modal-flip relative w-full max-w-5xl h-[80vh] sm:h-[70vh] bg-card text-card-foreground border border-border/80 rounded-3xl shadow-2xl flex flex-col pointer-events-auto overflow-hidden"
          >
            <div ref={chartContentRef} className="flex flex-col w-full h-full opacity-0 overflow-y-auto sm:overflow-hidden">
              <div className="relative z-10 p-5 sm:p-8 pb-4 flex flex-col sm:flex-row justify-between items-start gap-4 border-b border-border/40 shrink-0 bg-card">
                <div className="pr-10 sm:pr-0">
                  <div className="text-[10px] uppercase tracking-widest text-emerald-600 dark:text-emerald-400 font-bold mb-1.5 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    Total Raised
                  </div>
                  <div className="flex items-baseline gap-1 flex-wrap">
                    <span className="font-extrabold tabular-nums text-foreground leading-none tracking-tight text-3xl sm:text-4xl">
                      {isOverviewLoading || stats.totalAmount === null ? (
                        <Skeleton className="h-9 w-44 rounded-lg bg-muted-foreground/20" />
                      ) : (
                        formatCurrency(stats.totalAmount)
                      )}
                    </span>
                    <span className="text-sm text-muted-foreground font-semibold ml-2">all time</span>
                  </div>
                  <div ref={periodSumRef} className="text-xs text-muted-foreground font-medium mt-2 opacity-0">
                    <span className="text-foreground font-bold">{formatCurrency(computedPeriodTotal)}</span> raised in {timeRange === 'Total' ? 'all recorded periods' : `the last ${timeRange}`}
                  </div>
                </div>

                <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
                  <div className="flex flex-wrap bg-muted/60 dark:bg-muted/40 p-1 rounded-xl border border-border/50 max-w-full">
                    {(['1M', '3M', '6M', '1Y', 'Total'] as const).map((range) => (
                      <button
                        key={range}
                        type="button"
                        onClick={(e) => { e.stopPropagation(); setTimeRange(range); }}
                        className={cn(
                          "px-3 sm:px-4 py-1.5 text-xs font-bold rounded-lg shrink-0 touch-manipulation transition-[background-color,color,box-shadow,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.96] motion-reduce:transition-none",
                          timeRange === range
                            ? "bg-background text-foreground shadow-sm ring-1 ring-border/50"
                            : "text-muted-foreground [@media(hover:hover)]:hover:text-foreground"
                        )}
                      >
                        {range}
                      </button>
                    ))}
                  </div>
                  <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); toggleChartExpansion(); }} className="absolute top-4 right-4 sm:relative sm:top-0 sm:right-0 shrink-0 rounded-full [@media(hover:hover)]:hover:bg-muted text-muted-foreground bg-background/50 border border-border/30 touch-manipulation transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.95] motion-reduce:transition-none">
                    <X className="w-5 h-5" />
                  </Button>
                </div>
              </div>

              <div className="flex-1 w-full relative p-4 sm:p-8 bg-card flex flex-col justify-center min-h-[300px] sm:min-h-[380px]">
                <div className="absolute inset-0 bg-gradient-to-b from-transparent to-background/50 pointer-events-none" />
                {isTrendsLoading ? (
                  <div className="w-full h-[300px] sm:h-[360px] flex items-center justify-center">
                    <div className="flex flex-col items-center gap-3 text-muted-foreground">
                      <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
                      <p className="text-xs font-medium">Loading trend data...</p>
                    </div>
                  </div>
                ) : (
                  <div className="w-full h-[300px] sm:h-[360px] min-h-[280px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={activeChartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                        <defs>
                          <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                          </linearGradient>
                          <linearGradient id="colorInKind" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" className="opacity-10" />
                        <XAxis
                          dataKey="name"
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: 'currentColor', opacity: 0.6, fontSize: 12 }}
                          dy={10}
                        />
                        <YAxis
                          width={75}
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: 'currentColor', opacity: 0.6, fontSize: 12 }}
                          tickFormatter={(value) => formatCompactCurrency(value, "ETB")}
                        />
                        <Tooltip
                          content={<CustomTooltip />}
                          cursor={{ stroke: 'currentColor', strokeWidth: 1, strokeDasharray: '4 4', opacity: 0.2 }}
                        />
                        <Area type="monotone" dataKey="amount" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorAmount)" isAnimationActive={true} animationDuration={800} animationEasing="ease-in-out" />
                        <Area type="monotone" dataKey="inKind" stroke="#8b5cf6" strokeWidth={2} fillOpacity={1} fill="url(#colorInKind)" isAnimationActive={true} animationDuration={800} animationEasing="ease-in-out" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Legal Proof & Export Studio */}
      <DonationExportStudio
        open={exportStudioOpen}
        onOpenChange={setExportStudioOpen}
        donations={selectedExportDonations.length > 0 ? selectedExportDonations : (exportPool.length > 0 ? exportPool : donations)}
        initialDocumentType={exportStudioMode}
        scope="ledger"
        activeFilters={queryFilters}
        hasExplicitSelection={exportHasExplicitSelection}
        contextTitle={exportStudioMode === "single-receipt" ? "Single Donation Tax Proof" : undefined}
      />
    </div>
  );
};

export default Donations2;