import React, { useState, useMemo, useRef, useLayoutEffect, useEffect, useSyncExternalStore } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createPortal } from "react-dom";
import gsap from "gsap";
import {
  Search,
  Plus,
  Filter,
  MoreHorizontal,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  ArrowUpDown,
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
  UserCheck,
  X,
  Baby,
  Accessibility,
  Home,
  CheckCircle,
  SlidersHorizontal,
  RotateCcw,
  Sparkles,
  ShieldCheck,
  Check,
  Layers,
  Activity
} from "lucide-react";

import { familyApi, dashboardApi } from "@/services/api.service";
import { Family, FamilyFilters } from "@/types/api";
import { exportFamiliesToExcel } from "@/utils/familyExport";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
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

import RegistrationStatusBadge from "@/components/RegistrationStatusBadge";
import FamilyClassificationBadge from "@/components/FamilyClassificationBadge";
import QuickFamilyRegistrationModal from "./components/QuickFamilyRegistrationModal";
import ImportFamiliesModal from "./components/ImportFamiliesModal";
import { sidebarCollapsedStore } from "@/lib/sidebarStore";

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

// ─── Pro Max Expandable Classification Card Modal (GSAP FLIP) ───
const ExpandableClassificationCard = ({
  classifications,
  memberClassificationStats,
  totalVerified,
  t,
}: {
  classifications: { orphan: number; disabled_disease: number; old_age: number; single_mother: number; mixed: number };
  memberClassificationStats: { orphan: number; disabled_disease: number; old_age: number; single_mother: number; mixed: number; totalMembers: number };
  totalVerified: number;
  t: (key: string) => string;
}) => {
  const [phase, setPhase] = useState<"closed" | "opening" | "open" | "closing">("closed");
  const isAnimating = useRef(false);
  const reducedMotion = useRef(false);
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

  useEffect(() => {
    reducedMotion.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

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

  // Opening animation
  useLayoutEffect(() => {
    if (phase !== "opening") return;
    const trigger = triggerRef.current;
    const container = containerRef.current;
    const backdrop = backdropRef.current;
    const content = contentRef.current;
    if (!trigger || !container || !backdrop || !content) return;

    const rect = trigger.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const targetW = Math.min(600, vw * 0.92);
    const target = { width: targetW, left: (vw - targetW) / 2, top: Math.max(24, (vh - 585) / 2) };

    const items = classificationItems.map((_, i) => itemsRef.current[i]).filter(Boolean) as HTMLDivElement[];
    const bars = classificationItems.map((_, i) => barsRef.current[i]).filter(Boolean) as HTMLDivElement[];
    const famCounts = classificationItems.map((_, i) => countsFamilyRef.current[i]).filter(Boolean) as HTMLSpanElement[];
    const memCounts = classificationItems.map((_, i) => countsMemberRef.current[i]).filter(Boolean) as HTMLSpanElement[];
    const iconEls = classificationItems.map((_, i) => iconsRef.current[i]).filter(Boolean) as HTMLDivElement[];

    gsap.set(container, { top: rect.top, left: rect.left, width: rect.width, height: rect.height, borderRadius: 16, autoAlpha: 0 });
    gsap.set(content, { autoAlpha: 0 });
    gsap.set(backdrop, { autoAlpha: 0 });
    gsap.set(items, { autoAlpha: 0, y: 20, filter: "blur(6px)" });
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

    if (reducedMotion.current) {
      const tl = gsap.timeline({ onComplete: finish });
      tl.set(container, { autoAlpha: 1 }, 0);
      tl.set(items, { autoAlpha: 1, y: 0, filter: "blur(0px)" }, 0);
      tl.set(iconEls, { scale: 1, autoAlpha: 1 }, 0);
      tl.set(bars, { width: `${(targetCounts[0] / maxCount) * 100}%` }, 0);
      tl.set(famCounts, { textContent: targetCounts.map(String) }, 0);
      tl.to(container, { height: Math.min(585, vh * 0.88), borderRadius: 24, duration: 0.18, ease: "power2.out" }, 0);
      tl.to(container, { ...target, duration: 0.18 }, 0);
      tl.to(backdrop, { autoAlpha: 1, duration: 0.15 }, 0);
      return () => { tl.kill(); };
    }

    const tl = gsap.timeline({ onComplete: finish });
    tl.to(trigger, { scale: 0.96, duration: 0.1, ease: "power2.in" }, 0).to(trigger, { scale: 1, duration: 0.18, ease: "power2.out" }, 0.1);
    tl.to(container, { autoAlpha: 1, duration: 0.18, ease: "power1.out" }, 0.28);
    tl.to(trigger, { autoAlpha: 0, duration: 0.18, ease: "power1.out" }, 0.28);
    tl.to(container, { ...target, height: Math.min(585, vh * 0.88), borderRadius: 24, duration: 0.7, ease: "expo.inOut" }, 0.3);
    tl.to(backdrop, { autoAlpha: 1, duration: 0.4, ease: "power2.out" }, 0.35);
    tl.to(content, { autoAlpha: 1, duration: 0.3, ease: "power2.out" }, 0.7);
    tl.to(items, { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 0.45, ease: "expo.out", stagger: 0.06 }, 0.78);
    tl.to(iconEls, { scale: 1, autoAlpha: 1, duration: 0.4, ease: "back.out(1.7)", stagger: 0.06 }, 0.82);
    bars.forEach((el, i) => { tl.to(el, { width: `${(targetCounts[i] / maxCount) * 100}%`, duration: 0.6, ease: "expo.out" }, 1.05); });
    famCounts.forEach((el, i) => { const obj = { val: 0 }; tl.to(obj, { val: targetCounts[i], duration: 0.7, ease: "expo.out", onUpdate: () => { el.textContent = String(Math.round(obj.val)); } }, 1.15); });
    memCounts.forEach((el, i) => { const obj = { val: 0 }; tl.to(obj, { val: targetMemberCounts[i], duration: 0.6, ease: "expo.out", onUpdate: () => { el.textContent = String(Math.round(obj.val)); } }, 1.25); });

    return () => { tl.kill(); };
  }, [phase]);

  // Closing animation
  useLayoutEffect(() => {
    if (phase !== "closing") return;
    const trigger = triggerRef.current;
    const container = containerRef.current;
    const backdrop = backdropRef.current;
    const content = contentRef.current;
    if (!trigger || !container || !backdrop || !content) return;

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

    const tl = gsap.timeline({ onComplete: finish });
    famCounts.forEach((el, i) => { const obj = { val: targetCounts[i] }; tl.to(obj, { val: 0, duration: 0.25, ease: "power2.in", onUpdate: () => { el.textContent = String(Math.round(obj.val)); } }, 0); });
    memCounts.forEach((el, i) => { const obj = { val: targetMemberCounts[i] }; tl.to(obj, { val: 0, duration: 0.2, ease: "power2.in", onUpdate: () => { el.textContent = String(Math.round(obj.val)); } }, 0.05); });
    tl.to(bars, { width: "0%", duration: 0.25, ease: "power2.in" }, 0);
    tl.to([...items].reverse(), { autoAlpha: 0, y: 10, filter: "blur(3px)", duration: 0.2, ease: "power2.in", stagger: 0.03 }, 0.15);
    tl.to(backdrop, { autoAlpha: 0, duration: 0.3, ease: "power2.in" }, 0.25);
    tl.to(content, { autoAlpha: 0, duration: 0.15, ease: "power1.in" }, 0.25);
    tl.to(container, { ...target, borderRadius: 16, duration: 0.5, ease: "expo.inOut" }, 0.3);
    tl.to(container, { autoAlpha: 0, duration: 0.1, ease: "power1.in" }, 0.65);
    tl.set(trigger, { autoAlpha: 1 }, 0.7);

    return () => { tl.kill(); };
  }, [phase]);

  const showPortal = phase !== "closed";

  return (
    <>
      {/* Ribbon Segment Trigger (FLIP origin) */}
      <div
        ref={triggerRef}
        onClick={open}
        className="ribbon-segment group relative flex items-center gap-2.5 px-5 py-3 cursor-pointer select-none transition-colors duration-500 min-w-[220px] lg:min-w-[240px] shrink-0 xl:shrink xl:flex-1 border-l-[3px] border-primary/50 overflow-hidden bg-transparent"
        role="button"
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } }}
      >
        {/* Dynamic Hover Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-primary/15 via-primary/5 to-transparent dark:from-primary/20 dark:via-primary/10 opacity-0 group-hover:opacity-100 transition-all duration-700 ease-out -translate-x-4 group-hover:translate-x-0 pointer-events-none" />

        {/* Pulse dot */}
        <span className="absolute top-2.5 right-2.5 w-1.5 h-1.5 rounded-full bg-primary animate-pulse z-10" />
        
        <div className="relative z-10 w-8 h-8 rounded-xl bg-background/50 backdrop-blur-sm border border-white/20 dark:border-white/10 flex items-center justify-center text-primary shrink-0 group-hover:scale-110 transition-transform duration-500 ease-out shadow-sm">
          <Sparkles className="w-4 h-4" />
        </div>
        
        <div className="relative z-10 min-w-0 flex-1">
          <div className="text-[10px] uppercase tracking-wider text-primary/70 font-semibold leading-none mb-1 flex items-center gap-1 group-hover:text-primary transition-colors duration-500">
            Classifications
            <ChevronRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-all duration-500 ease-out -translate-x-2 group-hover:translate-x-0" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-lg font-extrabold tabular-nums text-foreground leading-none">{totalVerified}</span>
            <span className="text-[10px] text-muted-foreground font-medium truncate group-hover:text-foreground/70 transition-colors duration-500">
              {totalClassified} fam · {memberTotalClassified}/{memberClassificationStats.totalMembers} mem
            </span>
          </div>
        </div>
      </div>

      {/* Pro Max Portal Modal */}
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
              <div ref={contentRef} className="flex-1 overflow-hidden p-5 sm:p-6 space-y-4" data-lenis-prevent>
                
                {/* Header */}
                <div className="flex items-start justify-between gap-4 pb-3 border-b border-border/40">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shadow-inner">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 id={dialogTitleId.current} className="text-lg font-bold tracking-tight text-foreground">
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
                    className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground transition-colors border border-transparent hover:border-border"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Classification Cards Grid */}
                <div className="space-y-2.5">
                  {classificationItems.map((item, i) => (
                    <div 
                      key={item.key} 
                      ref={(el) => { itemsRef.current[i] = el; }} 
                      className="group bg-muted/20 hover:bg-muted/40 border border-border/40 hover:border-border/80 transition-all rounded-2xl p-3 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div 
                            ref={(el) => { iconsRef.current[i] = el; }}
                            className={`w-8 h-8 rounded-xl ${item.bgGlow} flex items-center justify-center border shrink-0`}
                          >
                            <item.icon className={`h-4 w-4 ${item.color}`} />
                          </div>
                          <div>
                            <span className="text-sm font-semibold text-foreground block">{item.label}</span>
                            <span className="text-[11px] text-muted-foreground">Classification Category</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <div className="bg-background/80 backdrop-blur-md px-2.5 py-0.5 rounded-xl border border-border/40 text-right">
                            <span ref={(el) => { countsFamilyRef.current[i] = el; }} className="text-sm font-bold text-foreground tabular-nums">
                              {item.count}
                            </span>
                            <span className="ml-1 text-[10px] uppercase tracking-wider text-muted-foreground font-medium">fam</span>
                          </div>
                          <div className="bg-background/80 backdrop-blur-md px-2.5 py-0.5 rounded-xl border border-border/40 text-right">
                            <span ref={(el) => { countsMemberRef.current[i] = el; }} className="text-sm font-bold text-foreground tabular-nums">
                              {item.memberCount}
                            </span>
                            <span className="ml-1 text-[10px] uppercase tracking-wider text-muted-foreground font-medium">mem</span>
                          </div>
                        </div>
                      </div>

                      {/* Vibrant Progress Bar */}
                      <div className="h-1.5 rounded-full bg-muted/60 overflow-hidden relative">
                        <div 
                          ref={(el) => { barsRef.current[i] = el; }} 
                          className={`h-full rounded-full ${item.barGradient} transition-all duration-700 shadow-sm`} 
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

// ─── Main Families1 Component ───
const Families1 = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const tableBodyRef = useRef<HTMLDivElement>(null);
  const emptyStateRef = useRef<HTMLDivElement>(null);
  const ribbonRef = useRef<HTMLDivElement>(null);

  // Modals & Floating Toolbar States
  const [showQuickAddModal, setShowQuickAddModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [showInsights, setShowInsights] = useState(true);
  const [isInsightsMounted, setIsInsightsMounted] = useState(true);

  const toggleInsights = () => {
    if (!showInsights) {
      setIsInsightsMounted(true);
      setShowInsights(true);
    } else {
      setShowInsights(false);
    }
  };

  // Filters State
  const [filters, setFilters] = useState<FamilyFilters>({
    page: 1,
    limit: 50,
    search: "",
    region: undefined,
    urgencyLevel: undefined,
    registrationStatus: undefined,
  });
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [contextMenuFamily, setContextMenuFamily] = useState<Family | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  // Sidebar collapsed (enough space) → also include the Registered column
  const isSidebarCollapsed = useSyncExternalStore(
    sidebarCollapsedStore.subscribe,
    sidebarCollapsedStore.getSnapshot
  );
  // CHANGED: grid columns now adapt to sidebar state.
  // ORIGINAL (7 cols, no Registered): "grid-cols-[40px_1.5fr_1fr_1fr_1fr_1fr_80px]"
  // COLLAPSED (8 cols, with Registered): "grid-cols-[40px_1.5fr_1fr_1fr_1fr_1fr_1fr_80px]"
  const tableCols = isSidebarCollapsed
    ? "grid-cols-[40px_1.5fr_1fr_1fr_1fr_1fr_1fr_80px]"
    : "grid-cols-[40px_1.5fr_1fr_1fr_1fr_1fr_80px]";

  const bulkDockRef = useRef<HTMLDivElement>(null);
  const bulkPillRef = useRef<HTMLDivElement>(null);
  const contextDockRef = useRef<HTMLDivElement>(null);
  const contextPillRef = useRef<HTMLDivElement>(null);

  // Floating Dock Mounted States & Derive Conditions
  const showBulkDock = selectedIds.size > 0 && !contextMenuFamily;
  const showContextDock = Boolean(contextMenuFamily);
  const [isBulkDockMounted, setIsBulkDockMounted] = useState(false);
  const [isContextDockMounted, setIsContextDockMounted] = useState(false);

  // Synchronously capture last active family for smooth exit animation
  const lastContextFamilyRef = useRef<Family | null>(null);
  if (contextMenuFamily) {
    lastContextFamilyRef.current = contextMenuFamily;
  }
  const displayContextFamily = contextMenuFamily || lastContextFamilyRef.current;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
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

  const handleTableScroll = (e: React.UIEvent<HTMLDivElement>) => {
    setIsScrolled(e.currentTarget.scrollTop > 5);
  };

  const handleDockItemHover = (
    e: React.MouseEvent<HTMLElement>,
    containerRef: React.RefObject<HTMLDivElement>,
    pillRef: React.RefObject<HTMLDivElement>
  ) => {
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

  // Verification Dialog state
  const [verifyDialogFamily, setVerifyDialogFamily] = useState<Family | null>(null);
  const [verifyDialogOpen, setVerifyDialogOpen] = useState(false);
  const [selectedClassification, setSelectedClassification] = useState<string[]>([]);
  const [classificationMemberIds, setClassificationMemberIds] = useState<Record<string, string[]>>({});

  // Data Fetching
  const { data: familiesData, isLoading } = useQuery({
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

  const families = familiesData?.data || [];
  const totalCount = familiesData?.pagination?.total || 0;

  const sortedFamilies = useMemo(() => {
    if (!families || families.length === 0) return [];
    return [...families].sort((a: Family, b: Family) => {
      const dateA = new Date(a.createdAt || 0).getTime();
      const dateB = new Date(b.createdAt || 0).getTime();
      const nameA = (a.familyName || "").toLowerCase();
      const nameB = (b.familyName || "").toLowerCase();

      if (sortOrder === "desc") {
        return dateB - dateA || nameB.localeCompare(nameA);
      } else {
        return dateA - dateB || nameA.localeCompare(nameB);
      }
    });
  }, [families, sortOrder]);

  const classificationStats = useMemo(() => {
    const counts = { orphan: 0, disabled_disease: 0, old_age: 0, single_mother: 0, mixed: 0 };
    const memberCounts = { orphan: 0, disabled_disease: 0, old_age: 0, single_mother: 0, mixed: 0, totalMembers: 0 };

    if (!families || families.length === 0) {
      const fallback = overview?.families?.classifications || { orphan: 0, disabled_disease: 0, old_age: 0, single_mother: 0 };
      return {
        counts: { ...fallback, mixed: 0 },
        memberCounts,
      };
    }

    families.forEach((family: Family) => {
      const classSet = new Set<string>();

      if (Array.isArray((family as any).classifications)) {
        (family as any).classifications.forEach((c: any) => {
          if (typeof c === "string") classSet.add(c);
          else if (c?.key) classSet.add(c.key);
        });
      }
      if ((family as any).classification) {
        classSet.add((family as any).classification);
      }

      (family.members || []).forEach((member: any) => {
        memberCounts.totalMembers++;
        const mc = member.memberClassification;
        if (mc) classSet.add(mc);
      });

      const uniqueClasses = Array.from(classSet);

      if (uniqueClasses.length > 1) {
        counts.mixed++;
        (family.members || []).forEach(() => {
          memberCounts.mixed++;
        });
      } else if (uniqueClasses.length === 1) {
        const key = uniqueClasses[0] as keyof typeof counts;
        if (key in counts) {
          counts[key]++;
          (family.members || []).forEach(() => {
            memberCounts[key]++;
          });
        }
      } else if ((family as any).registrationStatus === "verified") {
        // Fallback default for verified families without explicit array
        counts.orphan++;
      }
    });

    return { counts, memberCounts };
  }, [families, overview]);

  const stats = useMemo(
    () => ({
      total: overview?.families?.total ?? totalCount ?? 0,
      verified: overview?.families?.verified ?? 0,
      pending: overview?.families?.pending ?? 0,
      incomplete: overview?.families?.incomplete ?? 0,
      urgent: overview?.families?.urgent ?? 0,
      classifications: classificationStats.counts,
    }),
    [overview, totalCount, classificationStats]
  );

  const memberClassificationStats = useMemo(() => {
    const counts = { orphan: 0, disabled_disease: 0, old_age: 0, single_mother: 0 };
    let totalMembers = 0;
    families.forEach((family: Family) => {
      (family.members || []).forEach((member: any) => {
        totalMembers++;
        const mc = member.memberClassification;
        if (mc && mc in counts) counts[mc as keyof typeof counts]++;
      });
    });
    return { ...counts, totalMembers };
  }, [families]);

  useLayoutEffect(() => {
    if (!isLoading && families.length > 0 && tableBodyRef.current) {
      const rows = tableBodyRef.current.querySelectorAll(".family-row");
      gsap.fromTo(
        rows,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.35, stagger: 0.04, ease: "power2.out", overwrite: "auto" }
      );
    } else if (!isLoading && families.length === 0 && emptyStateRef.current) {
      const icon = emptyStateRef.current.querySelector(".empty-icon");
      const text = emptyStateRef.current.querySelectorAll("p");
      gsap.fromTo(icon, { scale: 0.8, opacity: 0, y: 10 }, { scale: 1, opacity: 1, y: 0, duration: 0.5, ease: "back.out(1.5)", overwrite: "auto" });
      gsap.fromTo(text, { opacity: 0, y: 5 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.1, delay: 0.1, ease: "power2.out", overwrite: "auto" });
    }
  }, [families, isLoading]);

  // Impact Ribbon stagger entrance & reverse exit
  useLayoutEffect(() => {
    if (!ribbonRef.current) return;

    const container = ribbonRef.current;
    const segments = container.querySelectorAll(".ribbon-segment");

    if (showInsights) {
      // ENTRANCE ANIMATION (left-to-right cascade)
      gsap.set(container, { opacity: 0, scale: 0.98 });
      if (segments.length > 0) {
        gsap.set(segments, { opacity: 0, y: 16, filter: "blur(6px)" });
      }

      const tl = gsap.timeline({ overwrite: "auto" });
      tl.to(container, {
        opacity: 1,
        scale: 1,
        duration: 0.3,
        ease: "power2.out",
      });

      if (segments.length > 0) {
        tl.to(
          segments,
          {
            opacity: 1,
            y: 0,
            filter: "blur(0px)",
            duration: 0.5,
            stagger: 0.08,
            ease: "back.out(1.2)",
          },
          "-=0.15"
        );
      }
    } else {
      // EXIT ANIMATION (Reverse: right-to-left cascade down & container scale/fade out)
      const tl = gsap.timeline({
        overwrite: "auto",
        onComplete: () => {
          setIsInsightsMounted(false);
        },
      });

      if (segments.length > 0) {
        const reversedSegments = Array.from(segments).reverse();
        tl.to(reversedSegments, {
          opacity: 0,
          y: 16,
          filter: "blur(6px)",
          duration: 0.35,
          stagger: 0.06,
          ease: "power2.in",
        });
      }

      tl.to(
        container,
        {
          opacity: 0,
          scale: 0.98,
          duration: 0.25,
          ease: "power2.in",
        },
        "-=0.15"
      );
    }
  }, [showInsights]);

  // Floating Bulk Dock entrance & reverse exit animation
  useLayoutEffect(() => {
    if (showBulkDock) {
      setIsBulkDockMounted(true);
    } else if (bulkDockRef.current) {
      gsap.to(bulkDockRef.current, {
        opacity: 0,
        y: 20,
        scale: 0.95,
        xPercent: -50,
        duration: 0.25,
        ease: "power2.in",
        overwrite: "auto",
        onComplete: () => setIsBulkDockMounted(false),
      });
    } else {
      setIsBulkDockMounted(false);
    }
  }, [showBulkDock]);

  useLayoutEffect(() => {
    if (isBulkDockMounted && bulkDockRef.current && showBulkDock) {
      gsap.fromTo(
        bulkDockRef.current,
        { opacity: 0, y: 24, scale: 0.95, xPercent: -50 },
        { opacity: 1, y: 0, scale: 1, xPercent: -50, duration: 0.35, ease: "back.out(1.4)", overwrite: "auto" }
      );
    }
  }, [isBulkDockMounted, showBulkDock]);

  // Right-Click Context Dock entrance & reverse exit animation
  useLayoutEffect(() => {
    if (showContextDock) {
      setIsContextDockMounted(true);
    } else if (contextDockRef.current) {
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
  }, [showContextDock]);

  useLayoutEffect(() => {
    if (isContextDockMounted && contextDockRef.current && showContextDock) {
      gsap.fromTo(
        contextDockRef.current,
        { opacity: 0, y: 24, scale: 0.95, xPercent: -50 },
        { opacity: 1, y: 0, scale: 1, xPercent: -50, duration: 0.35, ease: "back.out(1.4)", overwrite: "auto" }
      );
    }
  }, [isContextDockMounted, showContextDock]);

  // Handlers
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilters((prev) => ({ ...prev, search: e.target.value, page: 1 }));
  };

  const handleFilterChange = (key: keyof FamilyFilters, value: any) => {
    setFilters((prev) => ({ ...prev, [key]: value === "all" ? undefined : value, page: 1 }));
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === families.length && families.length > 0) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(families.map((f: Family) => f._id)));
    }
  };

  const toggleSelect = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const handleDelete = async (id: string) => {
    try {
      await familyApi.delete(id);
      toast({ title: t("common.deleted"), description: "Family removed successfully." });
      queryClient.invalidateQueries({ queryKey: ["families"] });
    } catch (error) {
      toast({ title: "Error", description: "Could not delete family", variant: "destructive" });
    }
  };

  const handleVerify = (family: Family) => {
    setVerifyDialogFamily(family);
    const existingClasses = (family as any).familyClassification && (family as any).familyClassification.length > 0
      ? (family as any).familyClassification
      : [];
    const initialMemberClassMap: Record<string, string[]> = {};
    (family.members || []).forEach((m: any, idx: number) => {
      const cls = m.memberClassification;
      if (cls) {
        if (!initialMemberClassMap[cls]) initialMemberClassMap[cls] = [];
        initialMemberClassMap[cls].push(m._id || m.id || `__idx_${idx}`);
      }
    });
    setSelectedClassification(existingClasses);
    setClassificationMemberIds(initialMemberClassMap);
    setVerifyDialogOpen(true);
  };

  const toggleClassificationTag = (id: string) => {
    setSelectedClassification((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  };

  const handleVerifyWithClassification = async () => {
    if (!verifyDialogFamily) return;
    try {
      const memberClassMap: Record<string, string> = {};
      Object.entries(classificationMemberIds).forEach(([cls, ids]) => {
        ids.forEach((id) => { memberClassMap[id] = cls; });
      });

      const membersPayload = (verifyDialogFamily.members || []).map((m: any, idx: number) => {
        const memberId = m._id || m.id || `__idx_${idx}`;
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

      await familyApi.update(verifyDialogFamily._id, {
        isVerified: true,
        registrationStatus: "verified",
        familyClassification: selectedClassification.length > 0 ? selectedClassification : [],
        members: membersPayload,
      });
      toast({ title: t("common.success") || "Verified", description: "Family status updated to Verified." });
      setVerifyDialogOpen(false);
      setVerifyDialogFamily(null);
      queryClient.invalidateQueries({ queryKey: ["families"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    } catch (error: any) {
      toast({ title: "Error", description: error?.response?.data?.message || "Could not verify family", variant: "destructive" });
    }
  };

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
      queryClient.invalidateQueries({ queryKey: ["families"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    } catch (error) {
      toast({ title: "Error", description: "Bulk status update failed", variant: "destructive" });
    }
  };

  /* ===== PREVIOUS CSV EXPORT (commented for easy restoration) =====
  const handleExportCSV = () => {
    const exportData = selectedIds.size > 0 ? families.filter((f: Family) => selectedIds.has(f._id)) : families;
    const csvContent = [
      ["Family Code", "Family Name", "Head", "Members", "Status", "Urgency", "Created"].join(","),
      ...exportData.map((f: Family) =>
        [
          f.familyCode,
          `"${f.familyName}"`,
          `"${f.familyHead || "N/A"}"`,
          f.members?.length || 0,
          f.registrationStatus,
          f.urgencyLevel || "low",
          new Date(f.createdAt).toLocaleDateString(),
        ].join(",")
      ),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `families-export-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
  };
  ===== END PREVIOUS CSV EXPORT ===== */

  const handleExportExcel = async () => {
    try {
      setIsExporting(true);
      let exportData: Family[] = [];

      if (selectedIds.size > 0) {
        exportData = families.filter((f: Family) => selectedIds.has(f._id));
      } else {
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

  const handleExportCSV = handleExportExcel; // Backwards compatibility alias

  const getUrgencyBadge = (level: string) => {
    switch (level) {
      case "critical": return <Badge className="bg-destructive/10 text-destructive border-none shadow-none text-xs hover:bg-destructive/20 transition-colors px-2 py-0.5 rounded-sm">Critical</Badge>;
      case "high": return <Badge className="bg-orange-500/10 text-orange-600 border-none shadow-none text-xs hover:bg-orange-500/20 transition-colors px-2 py-0.5 rounded-sm">High</Badge>;
      case "medium": return <Badge className="bg-blue-500/10 text-blue-600 border-none shadow-none text-xs hover:bg-blue-500/20 transition-colors px-2 py-0.5 rounded-sm">Medium</Badge>;
      default: return <Badge className="bg-muted text-muted-foreground border-none shadow-none text-xs hover:bg-muted/80 transition-colors px-2 py-0.5 rounded-sm">Low</Badge>;
    }
  };

  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)] max-w-[1600px] mx-auto bg-background selection:bg-primary/20 relative">
      
      {/* ── HEADER ── */}
      <div className="flex-none px-8 pt-6 pb-4 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-3">
              Families
              <Badge variant="secondary" className="font-mono text-xs font-medium bg-muted text-muted-foreground px-2 py-0.5 rounded-md">
                {totalCount} total
              </Badge>
            </h1>
            <p className="text-muted-foreground mt-1 text-sm">Manage registered families, verify statuses, and assign aid.</p>
          </div>
          
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={toggleInsights} className="h-9 px-3 text-xs text-muted-foreground hover:text-foreground">
              {showInsights ? <ChevronUp className="w-4 h-4 mr-1.5" /> : <ChevronDown className="w-4 h-4 mr-1.5" />}
              {showInsights ? "Hide Metrics" : "Show Metrics"}
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={handleExportExcel}
              disabled={isExporting}
              className="h-9 px-3 rounded-lg border-border hover:bg-muted/50 text-xs font-medium"
            >
              {isExporting ? (
                <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin text-muted-foreground" />
              ) : (
                <Download className="w-3.5 h-3.5 mr-1.5 text-muted-foreground" />
              )}
              {isExporting ? "Exporting..." : "Export"}
            </Button>
            
            <Button variant="outline" size="sm" onClick={() => setShowImportModal(true)} className="h-9 px-3 rounded-lg border-border hover:bg-muted/50 text-xs font-medium">
              <FileSpreadsheet className="w-3.5 h-3.5 mr-1.5 text-muted-foreground" />
              Import
            </Button>

            <Button variant="outline" size="sm" onClick={() => setShowQuickAddModal(true)} className="h-9 px-3 rounded-lg border-primary/30 hover:bg-primary/10 text-primary text-xs font-medium">
              <Zap className="w-3.5 h-3.5 mr-1.5" />
              Quick Add
            </Button>

            <Button onClick={() => navigate("/dashboard/families/new")} className="h-9 px-4 rounded-lg bg-primary text-primary-foreground hover:opacity-90 text-xs font-medium shadow-sm">
              <Plus className="w-3.5 h-3.5 mr-1.5" />
              New Family
            </Button>
          </div>
        </div>

        {/* ── IMPACT RIBBON (Collapsible) ── */}
        {isInsightsMounted && (
          <div className="pt-2">
            <div ref={ribbonRef} className="flex overflow-x-auto items-stretch rounded-2xl border border-white/20 dark:border-white/10 bg-white/10 dark:bg-black/20 backdrop-blur-xl shadow-[0_8px_32px_0_rgba(0,0,0,0.05)] w-full [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
              {/* Segment 1: Total Registered */}
              <div className="ribbon-segment group/segment flex items-center gap-2.5 px-5 py-3 min-w-[200px] shrink-0 xl:shrink xl:flex-1 border-l-[3px] border-foreground/20 transition-colors duration-300 hover:bg-white/10 dark:hover:bg-white/5">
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

              {/* Divider */}
              <div className="w-px bg-white/10 dark:bg-white/5 my-2 shrink-0" />

              {/* Segment 2: Pending Review */}
              <div className="ribbon-segment group/segment flex items-center gap-2.5 px-5 py-3 min-w-[200px] shrink-0 xl:shrink xl:flex-1 border-l-[3px] border-orange-500/40 transition-colors duration-300 hover:bg-white/10 dark:hover:bg-white/5">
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

              {/* Divider */}
              <div className="w-px bg-white/10 dark:bg-white/5 my-2 shrink-0" />

              {/* Segment 3: Incomplete Profiles */}
              <div className="ribbon-segment group/segment flex items-center gap-2.5 px-5 py-3 min-w-[200px] shrink-0 xl:shrink xl:flex-1 border-l-[3px] border-amber-500/40 transition-colors duration-300 hover:bg-white/10 dark:hover:bg-white/5">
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

              {/* Divider */}
              <div className="w-px bg-white/10 dark:bg-white/5 my-2 shrink-0" />

              {/* Segment 4: Critical / Urgent */}
              <div className="ribbon-segment group/segment flex items-center gap-2.5 px-5 py-3 min-w-[200px] shrink-0 xl:shrink xl:flex-1 border-l-[3px] border-destructive/50 transition-colors duration-300 hover:bg-white/10 dark:hover:bg-white/5">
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

              {/* Divider */}
              <div className="w-px bg-white/10 dark:bg-white/5 my-2 shrink-0" />

              {/* Segment 5: Classifications (GSAP FLIP Trigger) */}
              <ExpandableClassificationCard
                classifications={stats.classifications}
                memberClassificationStats={classificationStats.memberCounts}
                totalVerified={stats.verified}
                t={t}
              />
            </div>
          </div>
        )}

        {/* ── TOOLBAR (Notion Style) ── */}
        <div className="flex flex-wrap items-center gap-3 pt-2 pb-2 border-b border-border/40">
          <div className="relative group max-w-xs w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
            <Input 
              placeholder="Filter by name, code..." 
              value={filters.search}
              onChange={handleSearch}
              className="pl-9 h-9 bg-transparent border-transparent hover:bg-muted/40 focus:bg-background focus:border-primary/30 focus:ring-4 focus:ring-primary/10 shadow-none rounded-lg text-sm transition-all"
            />
          </div>

          <div className="h-4 w-px bg-border mx-1" />

          <Select value={filters.registrationStatus || "all"} onValueChange={(val) => handleFilterChange("registrationStatus", val)}>
            <SelectTrigger className="h-9 w-auto gap-2 border-transparent hover:bg-muted/40 bg-transparent shadow-none px-3 focus:ring-0 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 opacity-70" />
                <span>Status</span>
              </div>
            </SelectTrigger>
            <SelectContent align="start" className="rounded-xl shadow-lg border-border/40">
              <SelectItem value="all" className="rounded-lg cursor-pointer">All Statuses</SelectItem>
              <SelectItem value="verified" className="rounded-lg cursor-pointer">Verified</SelectItem>
              <SelectItem value="pending" className="rounded-lg cursor-pointer">Pending</SelectItem>
              <SelectItem value="rejected" className="rounded-lg cursor-pointer">Rejected</SelectItem>
            </SelectContent>
          </Select>

          <Select value={filters.urgencyLevel || "all"} onValueChange={(val) => handleFilterChange("urgencyLevel", val)}>
            <SelectTrigger className="h-9 w-auto gap-2 border-transparent hover:bg-muted/40 bg-transparent shadow-none px-3 focus:ring-0 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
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
          
          {/* Extended "More Filters" Popover */}
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="sm" className="h-9 px-3 text-muted-foreground hover:text-foreground hover:bg-muted/40 rounded-lg ml-auto text-sm font-medium">
                <SlidersHorizontal className="w-3.5 h-3.5 mr-2" />
                More Filters
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-80 p-4 rounded-2xl shadow-xl border-border/60">
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-border/40">
                  <h4 className="text-sm font-semibold">Extended Filters</h4>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => setFilters({ page: 1, limit: 50, search: "" })}
                    className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
                  >
                    <RotateCcw className="w-3 h-3 mr-1" /> Reset
                  </Button>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-medium text-muted-foreground">Region</label>
                  <Input 
                    placeholder="Search region..." 
                    value={filters.region || ""} 
                    onChange={(e) => handleFilterChange("region", e.target.value || undefined)}
                    className="h-8 text-xs rounded-lg"
                  />
                </div>
              </div>
            </PopoverContent>
          </Popover>
        </div>
      </div>

      {/* ── TABLE VIEW ── */}
      <div className="px-8 pb-8 flex flex-col" onClick={() => setContextMenuFamily(null)}>
        <div className={`min-w-[1000px] flex flex-col border border-border/40 rounded-2xl bg-card/30 shadow-sm overflow-hidden relative z-0 transition-all duration-300 ${showInsights ? "h-[360px]" : "h-[470px]"}`}>
          
          {/* Absolute Header with Dynamic Scroll Glassmorphism */}
          {/* CHANGED: grid-cols is now ${tableCols} (original: grid-cols-[40px_1.5fr_1fr_1fr_1fr_1fr_80px]) */}
          <div className={`absolute top-0 left-0 right-0 grid ${tableCols} items-center gap-4 py-3.5 px-4 text-[13px] font-semibold text-muted-foreground uppercase tracking-wider select-none z-20 transition-all duration-300 [clip-path:inset(0)] rounded-t-2xl ${
            isScrolled 
              ? "bg-background/60 backdrop-blur-xl border-b border-border/60 shadow-sm" 
              : "bg-card/25 backdrop-blur-md border-b border-transparent shadow-none"
          }`}>
            <div className="flex items-center justify-center">
              <Checkbox 
                checked={sortedFamilies.length > 0 && selectedIds.size === sortedFamilies.length} 
                onCheckedChange={toggleSelectAll}
                className="border-muted-foreground/30 data-[state=checked]:bg-primary data-[state=checked]:border-primary"
              />
            </div>
            <div 
              onClick={() => setSortOrder(prev => prev === "asc" ? "desc" : "asc")}
              className="flex items-center gap-1.5 group cursor-pointer hover:text-foreground transition-colors select-none"
            >
              <span>Family</span>
              <div className="flex flex-col ml-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                <ChevronUp className={`w-3 h-3 -mb-1 transition-opacity ${sortOrder === "asc" ? "opacity-100 text-primary font-bold" : "opacity-30"}`} />
                <ChevronDown className={`w-3 h-3 transition-opacity ${sortOrder === "desc" ? "opacity-100 text-primary font-bold" : "opacity-30"}`} />
              </div>
            </div>
            <div>Code</div>
            <div>Status</div>
            <div>Classification</div>
            <div>Urgency</div>
            {/* CHANGED: Registered column added conditionally (only when sidebar collapsed / enough space) */}
            {isSidebarCollapsed && <div>Registered</div>}
            <div className="text-right">Actions</div>
          </div>

          {/* Table Body (Scrollable Inner Container with Top Mask Gradient Fade) */}
          <div 
            className="flex-1 h-full overflow-y-auto overflow-x-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden pt-[48px] relative z-0 [mask-image:linear-gradient(to_bottom,transparent_0px,transparent_6px,black_42px)]" 
            data-lenis-prevent 
            ref={tableBodyRef} 
            onScroll={handleTableScroll}
          >
            <div className="flex flex-col relative z-0">
            {isLoading ? (
              Array.from({ length: 10 }).map((_, i) => (
                // CHANGED: grid-cols is now ${tableCols} (original: grid-cols-[40px_1.5fr_1fr_1fr_1fr_1fr_80px])
                <div key={i} className={`grid ${tableCols} gap-4 py-3 px-4 border-b border-border/10`}>
                  <Skeleton className="w-4 h-4 rounded" />
                  <div className="space-y-2"><Skeleton className="h-4 w-3/4" /><Skeleton className="h-3 w-1/2" /></div>
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-6 w-20 rounded-full" />
                  <Skeleton className="h-6 w-24 rounded-full" />
                  <Skeleton className="h-6 w-16 rounded-full" />
                  {isSidebarCollapsed && <Skeleton className="h-6 w-20 rounded-full" />}
                  <Skeleton className="h-8 w-8 rounded-md justify-self-end" />
                </div>
              ))
            ) : sortedFamilies.length === 0 ? (
              <div className="py-20 text-center" ref={emptyStateRef}>
                <div className="empty-icon w-14 h-14 rounded-2xl bg-muted/50 border border-border/40 flex items-center justify-center mx-auto mb-5 shadow-sm">
                  <Search className="w-6 h-6 text-muted-foreground/60" />
                </div>
                <p className="text-sm font-semibold text-foreground">No families found</p>
                <p className="text-xs text-muted-foreground mt-1.5 max-w-[250px] mx-auto">Try adjusting your filters, searching for a different term, or clearing existing filters.</p>
              </div>
            ) : (
              sortedFamilies.map((family: Family) => (
                <div 
                  key={family._id} 
                  onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); setContextMenuFamily(family); setSelectedIds(new Set()); }}
                  className={`family-row group grid ${tableCols} items-center gap-4 py-2.5 px-4 border-b border-border/20 hover:bg-card hover:-translate-y-[2px] hover:shadow-[0_6px_16px_rgba(0,0,0,0.06)] hover:border-primary/20 hover:z-10 relative z-0 transition-all duration-300 ease-out cursor-pointer text-sm ${(selectedIds.has(family._id) || contextMenuFamily?._id === family._id) ? "bg-primary/5 hover:bg-primary/10 border-primary/30" : ""}`}
                  onClick={() => { setContextMenuFamily(null); navigate(`/dashboard/families/${family._id}`); }}
                >
                  <div className="flex items-center justify-center" onClick={e => e.stopPropagation()}>
                    <Checkbox 
                      checked={selectedIds.has(family._id)}
                      onCheckedChange={() => toggleSelect(family._id)}
                      className="border-muted-foreground/30 data-[state=checked]:bg-primary data-[state=checked]:border-primary opacity-0 group-hover:opacity-100 data-[state=checked]:opacity-100 transition-opacity"
                    />
                  </div>
                  
                  <div className="flex flex-col min-w-0 pr-4">
                    <span className="font-semibold text-foreground truncate block">{family.familyName}</span>
                    <span className="text-xs text-muted-foreground truncate block mt-0.5 flex items-center gap-1.5">
                      {family.familyHead || "Unknown Head"} • {family?.members?.length || 0} members
                    </span>
                  </div>

                  <div className="font-mono text-xs text-muted-foreground bg-muted/50 px-2 py-1 rounded w-max">
                    {family.familyCode}
                  </div>

                  <div>
                    <RegistrationStatusBadge status={family.registrationStatus} />
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {getEffectiveClassification(family).length > 0 ? (
                      <FamilyClassificationBadge classification={getEffectiveClassification(family)} t={t} />
                    ) : (
                      <span className="text-xs text-muted-foreground italic opacity-70">None</span>
                    )}
                  </div>

                  <div>
                    {getUrgencyBadge(family.urgencyLevel || "low")}
                  </div>

                  {/* CHANGED: Registered column added conditionally (only when sidebar collapsed / enough space) */}
                  {isSidebarCollapsed && (
                    <div className="text-xs text-muted-foreground">
                      {new Date(family.createdAt).toLocaleDateString()}
                    </div>
                  )}

                  <div className="flex justify-end opacity-0 group-hover:opacity-100 transition-opacity" onClick={e => e.stopPropagation()}>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0 rounded-md hover:bg-background shadow-sm border border-transparent hover:border-border transition-all">
                          <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-52 rounded-xl shadow-xl border-border/40 p-1">
                        <DropdownMenuItem onClick={() => navigate(`/dashboard/families/${family._id}`)} className="rounded-lg cursor-pointer py-2">
                          <Eye className="mr-2 h-4 w-4 opacity-70" /> View Profile
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => navigate(`/dashboard/families/${family._id}/edit`)} className="rounded-lg cursor-pointer py-2">
                          <Edit2 className="mr-2 h-4 w-4 opacity-70" /> Edit Family
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => navigate(`/dashboard/families/${family._id}/edit?focus=members`)} className="rounded-lg cursor-pointer py-2">
                          <UserPlus className="mr-2 h-4 w-4 opacity-70" /> Add Member
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => navigate(`/dashboard/support/new?familyId=${family._id}`)} className="rounded-lg cursor-pointer py-2 text-primary font-medium">
                          <Heart className="mr-2 h-4 w-4 opacity-70" /> Add Support
                        </DropdownMenuItem>
                        {family.registrationStatus !== "verified" && (
                          <DropdownMenuItem onClick={() => handleVerify(family)} className="rounded-lg cursor-pointer py-2 text-success font-medium">
                            <CheckCircle2 className="mr-2 h-4 w-4 opacity-70" /> Verify Family
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuSeparator className="bg-border/40 my-1" />
                        <DropdownMenuItem onClick={() => handleDelete(family._id)} className="rounded-lg cursor-pointer py-2 text-destructive focus:text-destructive focus:bg-destructive/10">
                          <Trash2 className="mr-2 h-4 w-4 opacity-70" /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              ))
            )}
            </div>
          </div>
        </div>
      </div>

      {/* ── FLOATING BULK DOCK (Active when rows are selected) ── */}
      {isBulkDockMounted && (
        <div 
          ref={bulkDockRef}
          onMouseLeave={() => handleDockMouseLeave(bulkPillRef)}
          className="fixed bottom-6 left-1/2 z-[100] bg-background/75 text-foreground px-4 py-2 rounded-full shadow-[0_20px_50px_rgba(0,0,0,0.25)] flex items-center gap-2.5 border border-border/60 backdrop-blur-xl ring-1 ring-white/10 w-max max-w-[90vw]"
        >
          {/* GSAP Sliding Hover Pill */}
          <div ref={bulkPillRef} className="absolute bg-muted/80 backdrop-blur-md rounded-full pointer-events-none opacity-0 z-0 shadow-sm border border-border/40" />

          <span 
            onMouseEnter={() => handleDockMouseLeave(bulkPillRef)}
            className="relative z-10 text-xs font-semibold px-2.5 py-1 rounded-full bg-primary/15 text-primary border border-primary/25 cursor-default select-none"
          >
            {selectedIds.size} selected
          </span>
          <div className="h-4 w-px bg-border/60 relative z-10" />
          <Button 
            size="sm" 
            variant="ghost" 
            onClick={() => handleBulkStatusUpdate("verified")} 
            onMouseEnter={(e) => handleDockItemHover(e, bulkDockRef, bulkPillRef)}
            className="relative z-10 h-8 text-xs text-foreground hover:bg-transparent rounded-full font-medium"
          >
            <CheckCircle className="w-3.5 h-3.5 mr-1.5 text-success" /> Verify
          </Button>
          <Button 
            size="sm" 
            variant="ghost" 
            onClick={() => handleBulkStatusUpdate("pending")} 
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
            onClick={() => setSelectedIds(new Set())} 
            onMouseEnter={(e) => handleDockItemHover(e, bulkDockRef, bulkPillRef)}
            className="relative z-10 h-8 w-8 p-0 flex items-center justify-center rounded-full text-muted-foreground hover:text-foreground hover:bg-transparent"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      )}

      {/* ── RIGHT-CLICK CONTEXT DOCK (Single Family) ── */}
      {isContextDockMounted && displayContextFamily && (
        <div 
          ref={contextDockRef}
          onMouseLeave={() => handleDockMouseLeave(contextPillRef)}
          className="fixed bottom-6 left-1/2 z-[100] bg-background/75 text-foreground px-4 py-2 rounded-full shadow-[0_20px_50px_rgba(0,0,0,0.25)] flex items-center gap-2.5 border border-border/60 backdrop-blur-xl ring-1 ring-white/10 w-max max-w-[90vw]"
        >
          {/* GSAP Sliding Hover Pill */}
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
            onClick={() => navigate(`/dashboard/support/new?familyId=${displayContextFamily._id}`)} 
            onMouseEnter={(e) => handleDockItemHover(e, contextDockRef, contextPillRef)}
            className="relative z-10 h-8 text-xs text-foreground hover:bg-transparent rounded-full font-medium"
          >
            <Heart className="w-3.5 h-3.5 mr-1.5 text-pink-500" /> Support
          </Button>
          {displayContextFamily.registrationStatus !== "verified" && (
            <Button 
              size="sm" 
              variant="ghost" 
              onClick={() => { handleVerify(displayContextFamily); setContextMenuFamily(null); }} 
              onMouseEnter={(e) => handleDockItemHover(e, contextDockRef, contextPillRef)}
              className="relative z-10 h-8 text-xs text-foreground hover:bg-transparent rounded-full font-medium"
            >
              <CheckCircle2 className="w-3.5 h-3.5 mr-1.5 text-success" /> Verify
            </Button>
          )}
          <div className="h-4 w-px bg-border/60 relative z-10" />
          <Button 
            size="sm" 
            variant="ghost" 
            onClick={() => setContextMenuFamily(null)} 
            onMouseEnter={(e) => handleDockItemHover(e, contextDockRef, contextPillRef)}
            className="relative z-10 h-8 w-8 p-0 flex items-center justify-center rounded-full text-muted-foreground hover:text-foreground hover:bg-transparent"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      )}

      {/* Modals */}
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
          }}
        />
      )}

      {/* Pro Max Single Family Verification Modal */}
      <AlertDialog open={verifyDialogOpen} onOpenChange={setVerifyDialogOpen}>
        <AlertDialogContent className="max-w-xl rounded-3xl border border-primary/20 bg-card/95 shadow-2xl backdrop-blur-2xl p-6 sm:p-7 overflow-hidden">
          <AlertDialogHeader className="space-y-2 text-left">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-success/10 border border-success/20 flex items-center justify-center text-success shadow-inner">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <AlertDialogTitle className="text-xl font-bold tracking-tight">Verify Family Profile</AlertDialogTitle>
                <p className="text-xs text-muted-foreground">
                  Confirming <span className="font-semibold text-foreground">{verifyDialogFamily?.familyName}</span> ({verifyDialogFamily?.familyCode}) &middot; {verifyDialogFamily?.members?.length || 0} registered members
                </p>
              </div>
            </div>
            <AlertDialogDescription className="text-xs text-muted-foreground pt-1">
              Select social aid classification categories and assign individual family members:
            </AlertDialogDescription>
          </AlertDialogHeader>

          {/* Interactive Card Selection & Member Assignment List */}
          <div className="space-y-3 py-3 max-h-[60vh] overflow-y-auto pr-1" data-lenis-prevent>
            {[
              { id: "orphan", title: "Orphan Family", subtitle: "Families with orphaned children requiring aid", icon: Baby, color: "text-blue-500", bg: "bg-blue-500/10 border-blue-500/20" },
              { id: "disabled_disease", title: "Disabled / Illness", subtitle: "Family head or member living with chronic illness", icon: Heart, color: "text-pink-500", bg: "bg-pink-500/10 border-pink-500/20" },
              { id: "old_age", title: "Elderly Head", subtitle: "Senior citizen household without primary earner", icon: Accessibility, color: "text-purple-500", bg: "bg-purple-500/10 border-purple-500/20" },
              { id: "single_mother", title: "Single Mother", subtitle: "Single mother leading household needing support", icon: Home, color: "text-amber-500", bg: "bg-amber-500/10 border-amber-500/20" },
            ].map(({ id, title, subtitle, icon: Icon, color, bg }) => {
              const isSelected = selectedClassification.includes(id);
              const familyMembers = verifyDialogFamily?.members || [];
              const assignedCount = classificationMemberIds[id]?.length || 0;

              return (
                <div key={id} className={`rounded-2xl border transition-all duration-200 overflow-hidden ${isSelected ? "border-primary/40 bg-card shadow-sm ring-1 ring-primary/20" : "border-border/40 bg-muted/20 hover:border-border hover:bg-muted/30"}`}>
                  <button
                    type="button"
                    onClick={() => {
                      if (isSelected) {
                        setSelectedClassification((prev) => prev.filter((v) => v !== id));
                        setClassificationMemberIds((prev) => {
                          const { [id]: _, ...rest } = prev;
                          return rest;
                        });
                      } else {
                        setSelectedClassification((prev) => [...prev, id]);
                      }
                    }}
                    className="flex items-start gap-3 p-3.5 w-full text-left transition-colors select-none"
                  >
                    <div className={`w-9 h-9 rounded-xl ${bg} flex items-center justify-center shrink-0 mt-0.5 shadow-sm`}>
                      <Icon className={`w-4.5 h-4.5 ${color}`} />
                    </div>

                    <div className="flex-1 min-w-0 pr-2">
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-semibold text-foreground">{title}</h4>
                        {isSelected && assignedCount > 0 && (
                          <Badge variant="secondary" className="text-[10px] font-mono font-medium px-1.5 py-0 bg-primary/10 text-primary border-primary/20">
                            {assignedCount} mem
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5 leading-snug">{subtitle}</p>
                    </div>

                    <div className={`w-5 h-5 rounded-full flex items-center justify-center transition-all shrink-0 mt-0.5 ${isSelected ? "bg-primary text-primary-foreground scale-100 shadow-sm" : "border border-border/60 opacity-40 scale-90"}`}>
                      {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </div>
                  </button>

                  {/* Expandable Member Assignment Sub-panel */}
                  {isSelected && (
                    <div className="px-4 pb-3.5 pt-2 space-y-2 border-t border-border/30 bg-muted/10 animate-in fade-in slide-in-from-top-1 duration-200">
                      <p className="text-xs font-semibold text-muted-foreground">
                        {id === "orphan" ? "Select orphaned member(s):" : "Assign family member(s) to this category:"}
                      </p>
                      {familyMembers.length === 0 ? (
                        <p className="text-xs text-muted-foreground italic">No members registered in this family profile.</p>
                      ) : (
                        (() => {
                          const eligible = familyMembers.filter(
                            (member: any) =>
                              (id !== "orphan" || member.ageGroup === "child" || member.ageGroup === "teen") &&
                              (id !== "single_mother" || member.ageGroup === "adult") &&
                              (id !== "old_age" || member.ageGroup === "adult")
                          );
                          const alreadyAssignedIds = new Set(
                            Object.entries(classificationMemberIds)
                              .filter(([cls]) => cls !== id)
                              .flatMap(([, ids]) => ids)
                          );
                          const filtered = eligible.filter(
                            (member: any) => {
                              const mId = member._id || member.id || `__idx_${familyMembers.indexOf(member)}`;
                              return !alreadyAssignedIds.has(mId);
                            }
                          );

                          return filtered.length === 0 ? (
                            <p className="text-xs text-muted-foreground italic">No eligible members available for this classification.</p>
                          ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                              {filtered.map((member: any) => {
                                const memberId = member._id || member.id || `__idx_${familyMembers.indexOf(member)}`;
                                const isChecked = classificationMemberIds[id]?.includes(memberId) || false;

                                return (
                                  <label
                                    key={memberId}
                                    className={`flex items-center gap-2.5 p-2 rounded-xl border text-xs cursor-pointer transition-all ${
                                      isChecked
                                        ? "bg-primary/10 border-primary/30 text-foreground font-medium"
                                        : "bg-card border-border/40 text-muted-foreground hover:bg-muted/40 hover:text-foreground"
                                    }`}
                                  >
                                    <Checkbox
                                      checked={isChecked}
                                      onCheckedChange={(checked) => {
                                        setClassificationMemberIds((prev) => {
                                          const current = prev[id] || [];
                                          return {
                                            ...prev,
                                            [id]: checked
                                              ? [...current, memberId]
                                              : current.filter((m) => m !== memberId),
                                          };
                                        });
                                      }}
                                      className="border-muted-foreground/40 data-[state=checked]:bg-primary"
                                    />
                                    <span className="truncate flex-1">{member.fullName}</span>
                                    {member.ageGroup && (
                                      <span className="text-[10px] font-mono text-muted-foreground/70 uppercase">({member.ageGroup})</span>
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

          <AlertDialogFooter className="gap-2 sm:gap-0 pt-3 border-t border-border/40">
            <AlertDialogCancel className="rounded-xl h-9 text-xs font-medium border-border/50">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleVerifyWithClassification} className="rounded-xl h-9 bg-primary text-primary-foreground hover:opacity-90 text-xs font-medium px-5">
              {selectedClassification.length > 0 ? "Confirm & Verify Family" : "Verify Family"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

    </div>
  );
};

export default Families1;
