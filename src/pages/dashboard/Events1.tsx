import { useState, useMemo, useRef, useLayoutEffect, useCallback } from "react";
// import { useQuery, useQueryClient } from "@tanstack/react-query";

import { useQuery, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
// import gsap from "gsap";
// import { format, formatDistanceToNow, isPast } from "date-fns";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { format, formatDistanceToNow, isPast } from "date-fns";

gsap.registerPlugin(ScrollTrigger);
import {
  Plus, Search, MapPin, Users, Edit2, Trash2, Eye,
  ChevronLeft, ChevronRight, MoreHorizontal, Package, Heart, Megaphone,
  Stethoscope, Briefcase, Sparkles, ArrowUpRight, CalendarDays, Zap,
  Clock, Target, ChevronDown
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuTrigger, DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { eventApi, dashboardApi } from "@/services/api.service";
import type { Event, EventFilters } from "@/types/api";
import { getEffectiveEventStatus, isEventLive } from "@/utils/eventStatus";
import EventFormModal from "./components/EventFormModal";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

/* ── Config ─────────────────────────────────────────────────────────────── */

const TYPE_ICON: Record<string, any> = {
  distribution: Package, fundraising: Heart, awareness: Megaphone,
  food_package: Package, medical_aid: Stethoscope, job_opportunity: Briefcase, other: Sparkles,
};
const TYPE_LABEL: Record<string, string> = {
  distribution: "Distribution", fundraising: "Fundraising", awareness: "Awareness",
  food_package: "Food Package", medical_aid: "Medical Aid",
  job_opportunity: "Job Opportunity", other: "Other",
};
const STATUS_CFG: Record<string, { label: string; color: string; dotColor?: string }> = {
  draft:     { label: "Draft",     color: "text-zinc-400" },
  upcoming:  { label: "Upcoming",  color: "text-sky-500" },
  ongoing:   { label: "Live Now",  color: "text-emerald-500", dotColor: "bg-emerald-500" },
  completed: { label: "Completed", color: "text-amber-600" },
  cancelled: { label: "Cancelled", color: "text-red-500" },
};
const TABS = [
  { key: "all", label: "All" },
  { key: "ongoing", label: "Live" },
  { key: "upcoming", label: "Upcoming" },
  { key: "completed", label: "Past" },
  { key: "draft", label: "Drafts" },
];

/* ── Helpers ─────────────────────────────────────────────────────────────── */

function fmtDate(ev: Event) {
  const d = ev.eventDate || ev.startDate;
  return d ? format(new Date(d), "MMM dd, yyyy") : "TBD";
}
function fmtRange(ev: Event) {
  if (ev.startDate && ev.endDate)
    return `${format(new Date(ev.startDate), "MMM dd")} — ${format(new Date(ev.endDate), "MMM dd, yyyy")}`;
  return fmtDate(ev);
}
function fmtTime(ev: Event) {
  const d = ev.eventDate || ev.startDate;
  return d ? format(new Date(d), "HH:mm") : "";
}
function timeUntil(ev: Event) {
  const d = ev.eventDate || ev.startDate;
  if (!d) return null;
  const date = new Date(d);
  if (isPast(date) && ev.status !== "upcoming") return null;
  return formatDistanceToNow(date, { addSuffix: true });
}
function progress(ev: Event) {
  if (!ev.targetAmount) return 0;
  return Math.min(100, Math.round((ev.collectedAmount / ev.targetAmount) * 100));
}
function fmtCurrency(n: number) {
  return new Intl.NumberFormat("en-ET", { style: "currency", currency: "ETB", maximumFractionDigits: 0 }).format(n);
}

/* ── Component ───────────────────────────────────────────────────────────── */

const Events1 = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const [searchValue, setSearchValue] = useState("");
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const pageSize = 12;

  const listRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const hasAnimated = useRef(false);

  /* ── Queries: Load all events once; filter client-side with 0 network latency ── */
  const { data: eventsData, isLoading } = useQuery({
    queryKey: ["events", "dashboard-all"],
    queryFn: async () => {
      const res = await eventApi.getAll({ limit: 100 });
      return res?.data[0];
    },
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
    retry: false,
  });

  const allEvents: Event[] = eventsData?.data || [];

  // Instant client-side filtering matching start/end date logic & search
  const filteredEvents = useMemo(() => {
    const q = searchValue.trim().toLowerCase();
    return allEvents.filter(e => {
      const effectiveStatus = getEffectiveEventStatus(e);
      if (activeTab === "ongoing" && !isEventLive(e)) return false;
      if (activeTab === "upcoming" && effectiveStatus !== "upcoming") return false;
      if (activeTab === "completed" && effectiveStatus !== "completed") return false;
      if (activeTab === "draft" && effectiveStatus !== "draft") return false;

      if (q) {
        const titleMatch = e.title?.toLowerCase().includes(q);
        const codeMatch = e.campaignCode?.toLowerCase().includes(q);
        const locMatch = e.location?.name?.toLowerCase().includes(q);
        if (!titleMatch && !codeMatch && !locMatch) return false;
      }
      return true;
    });
  }, [allEvents, activeTab, searchValue]);

  const totalCount = filteredEvents.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const paginatedEvents = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredEvents.slice(start, start + pageSize);
  }, [filteredEvents, page, pageSize]);

  const events: Event[] = paginatedEvents;

  const stats = useMemo(() => ({
    total: totalCount,
    active: allEvents.filter(e => isEventLive(e)).length,
  }), [totalCount, allEvents]);

  /* Featured: first ongoing, then first upcoming, or first available */
  const featured = useMemo(() =>
    filteredEvents.find(e => getEffectiveEventStatus(e) === "ongoing") ||
    filteredEvents.find(e => getEffectiveEventStatus(e) === "upcoming") ||
    filteredEvents[0] ||
    null
  , [filteredEvents]);
  const restEvents = useMemo(() =>
    featured ? events.filter(e => e._id !== featured._id) : events
  , [events, featured]);

  /* ── Handlers ── */
  const handleTabChange = useCallback((key: string) => {
    setActiveTab(key);
    setPage(1);
  }, []);
  const handleSearch = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchValue(e.target.value);
    setPage(1);
  }, []);
  const handleDelete = useCallback(async (id: string) => {
    try {
      await eventApi.delete(id);
      toast.success("Event deleted");
      queryClient.invalidateQueries({ queryKey: ["events"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    } catch { toast.error("Failed to delete event"); }
  }, [queryClient]);
  const handleEdit = useCallback((ev: Event) => { setEditingEvent(ev); setShowModal(true); }, []);
  const handleViewDetail = useCallback((id: string) => { navigate(`/dashboard/events/${id}`); }, [navigate]);
  const handleCloseModal = useCallback(() => { setShowModal(false); setEditingEvent(null); }, []);

  useLayoutEffect(() => {
    if (headerRef.current) {
      const els = headerRef.current.querySelectorAll(".h-anim");
      gsap.fromTo(els, { opacity: 0, y: -20 },
        { opacity: 1, y: 0, duration: 0.6, stagger: 0.1, ease: "expo.out" });
    }
  }, []);

  // useLayoutEffect(() => {
  //   if (!isLoading && events.length > 0 && listRef.current) {
  //     const rows = listRef.current.querySelectorAll(".ev-row");
  //     gsap.fromTo(rows,
  //       { opacity: 0, x: -30 },
  //       { opacity: 1, x: 0, duration: 0.5,
  //         stagger: { each: 0.07, from: "start" }, ease: "expo.out", overwrite: "auto" }
  //     );
  //   }
  // }, [events, isLoading, activeTab]);
  // useLayoutEffect(() => {
  //   if (!isLoading && events.length > 0 && listRef.current) {
  //     const rows = listRef.current.querySelectorAll(".ev-row");
  //     gsap.fromTo(rows,
  //       { opacity: 0, y: 40, scale: 0.98, filter: "blur(10px)" },
  //       { opacity: 1, y: 0, scale: 1, filter: "blur(0px)", duration: 0.8,
  //         stagger: { each: 0.1, from: "start", ease: "power2.out" }, ease: "power4.out", overwrite: "auto" }
  //     );
  //   }
  // }, [events, isLoading, activeTab]);
  // useLayoutEffect(() => {
  //   if (!isLoading && events.length > 0 && listRef.current) {
    // 1. Animate main featured event immediately on load

    useLayoutEffect(() => {
    if (!isLoading && events.length > 0 && listRef.current && !hasAnimated.current) {
      hasAnimated.current = true; // Lock the animation so it only happens once

      // 1. Animate main featured event immediately on load
  
      const hero = listRef.current.querySelector(".ev-hero");
      if (hero) {
        gsap.fromTo(hero,
          { opacity: 0, y: 40, scale: 0.98, filter: "blur(10px)" },
          { opacity: 1, y: 0, scale: 1, filter: "blur(0px)", duration: 0.8, ease: "power4.out", overwrite: "auto" }
        );
      }

      // 2. Animate smaller list events as they enter the viewport
      const rows = listRef.current.querySelectorAll(".ev-row");
      rows.forEach((row) => {
        gsap.fromTo(row,
          { opacity: 0, y: 40, scale: 0.98, filter: "blur(10px)" },
          {
            opacity: 1, y: 0, scale: 1, filter: "blur(0px)",
            duration: 0.8, ease: "power4.out",
            scrollTrigger: {
              trigger: row,
              scroller: listRef.current, // Tell GSAP which container is actually scrolling
              start: "top 95%", // Reveal when the top of the event hits 95% down the view
              toggleActions: "play none none none" // Play once and keep it visible
            }
          }
        );
      });
    }

    // Cleanup triggers on unmount or re-render to prevent duplicate bindings
    return () => {
      ScrollTrigger.getAll().forEach(t => t.kill());
    };
  }, [events, isLoading, activeTab]);

  /* Animate total count */
  const countObjRef = useRef({ val: 0 });
  const hasMountedCount = useRef(false);

  useLayoutEffect(() => {
    if (!countRef.current) return;
    const target = stats.total;

    // On initial mount, start DOM count at 0 for entrance count-up
    if (!hasMountedCount.current) {
      hasMountedCount.current = true;
      countRef.current.textContent = "0";
      countObjRef.current.val = 0;
    }

    const tween = gsap.to(countObjRef.current, {
      val: target,
      duration: 0.7,
      ease: "power2.out",
      overwrite: "auto",
      onUpdate: () => {
        if (countRef.current) {
          countRef.current.textContent = String(Math.round(countObjRef.current.val));
        }
      },
    });

    return () => {
      tween.kill();
    };
  }, [stats.total]);


  /* â”€â”€ Render â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  return (
    <div className="flex flex-col w-full min-w-0 h-[calc(100vh-3.5rem)] lg:h-[calc(100vh-5rem)] max-w-[1600px] mx-auto bg-transparent selection:bg-emerald-500/20 relative overflow-hidden">

      {/* ── Background ── */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute top-[-10%] right-[-5%] w-[45%] h-[45%] bg-[#FF3366]/10 blur-[120px] rounded-full mix-blend-screen" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-[#7C3AED]/15 blur-[120px] rounded-full mix-blend-screen" />
        <div className="absolute top-[40%] right-[10%] w-[30%] h-[30%] bg-[#06B6D4]/10 blur-[100px] rounded-full mix-blend-screen" />
        <div className="absolute top-[35%] left-[-10%] w-[120%] h-[1.5px] bg-gradient-to-r from-transparent via-[#FF3366]/20 to-transparent rotate-[-12deg]" />
        <div className="absolute top-[70%] right-[-20%] w-[100%] h-[1.5px] bg-gradient-to-l from-transparent via-[#06B6D4]/20 to-transparent rotate-[8deg]" />
      </div>

      {/* â”€â”€ Scrollable Content â”€â”€ */}
      {/* <div className="flex-1 overflow-y-auto overflow-x-hidden relative z-10 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]" data-lenis-prevent>
        <div className="px-6 lg:px-10 pt-6 lg:pt-10 pb-12"> */}
        {/* ── Scrollable Content ── */}
      {/* <div className="flex-1 overflow-y-auto overflow-x-hidden relative z-10 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]" data-lenis-prevent>
        <div ref={listRef} className="px-6 lg:px-10 pt-6 lg:pt-10 pb-12"> */}
        {/* ── Scrollable Content ── */}
      <div ref={listRef} className="flex-1 overflow-y-auto overflow-x-hidden relative z-10 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]" data-lenis-prevent>
        <div className="px-4 sm:px-6 lg:px-10 pt-4 sm:pt-6 lg:pt-10 pb-8 sm:pb-12">

          
          <div ref={headerRef} className="mb-8 lg:mb-12">
            {/* Top bar */}
            <div className="flex flex-col gap-3 lg:gap-0 mb-6 lg:mb-8 h-anim">
              {/* Tabs + Actions row */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] flex-nowrap shrink min-w-0">
                  {TABS.map((tab) => (
                    <button
                      key={tab.key}
                      onClick={() => handleTabChange(tab.key)}
                      className={cn(
                        "px-3 py-1.5 text-xs font-semibold uppercase tracking-wider rounded-full border transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0",
                        activeTab === tab.key
                          ? "bg-foreground text-background border-foreground"
                          : "bg-transparent text-muted-foreground border-border/60 hover:border-foreground/40 hover:text-foreground"
                      )}
                    >
                      {tab.label}
                      {tab.key === "ongoing" && stats.active > 0 && (
                        <span className="ml-1 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-emerald-500 px-1 text-[10px] font-bold text-white tabular-nums">
                          {stats.active}
                        </span>
                      )}
                    </button>
                  ))}
                </div>

                {/* Desktop: search + full button */}
                <div className="hidden lg:flex items-center gap-3 shrink-0">
                  <div className="relative group">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground group-focus-within:text-foreground transition-colors pointer-events-none" />
                    <Input
                      placeholder="Search..."
                      value={searchValue}
                      onChange={handleSearch}
                      className="pl-9 h-8 w-48 bg-transparent border-border/50 hover:border-foreground/30 focus:border-foreground focus:ring-0 shadow-none rounded-full text-xs transition-all"
                    />
                  </div>
                  <Button
                    onClick={() => { setEditingEvent(null); setShowModal(true); }}
                    className="h-8 px-4 rounded-full bg-foreground text-background hover:bg-foreground/90 text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 mr-1" /> New Event
                  </Button>
                </div>

                {/* Mobile: compact + button */}
                <Button
                  onClick={() => { setEditingEvent(null); setShowModal(true); }}
                  className="lg:hidden h-9 w-9 p-0 rounded-full bg-foreground text-background hover:bg-foreground/90 cursor-pointer shrink-0"
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>

              {/* Mobile search bar */}
              <div className="lg:hidden relative group">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground group-focus-within:text-foreground transition-colors pointer-events-none" />
                <Input
                  placeholder="Search events..."
                  value={searchValue}
                  onChange={handleSearch}
                  className="pl-9 h-9 w-full bg-muted/30 border-border/40 hover:border-foreground/30 focus:border-foreground focus:ring-0 shadow-none rounded-xl text-sm transition-all"
                />
              </div>
            </div>

            {/* Giant editorial title */}
            <div className="flex items-end justify-between border-b border-foreground/10 pb-4 sm:pb-6 h-anim">
              <div>
                <h1 className="text-3xl sm:text-4xl lg:text-7xl xl:text-8xl font-bold tracking-tighter text-foreground leading-[0.9]">
                  Events
                </h1>
              </div>
              <div className="text-right">
                <div className="text-[10px] sm:text-xs uppercase tracking-widest text-muted-foreground font-semibold mb-1">Total</div>
                <span ref={countRef} className="text-2xl sm:text-4xl lg:text-6xl font-bold tabular-nums text-foreground tracking-tighter leading-none">
                  {stats.total}
                </span>
              </div>
            </div>

            {/* Stats strip */}
            <div className="flex items-center gap-4 sm:gap-6 pt-3 sm:pt-4 h-anim">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">{stats.active} live now</span>
              </div>
              <div className="h-3 w-px bg-border hidden sm:block" />
              <span className="text-xs text-muted-foreground hidden sm:inline">Organize campaigns, track fundraising goals, manage community events</span>
            </div>
          </div>

          {/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
              LOADING
             â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */}
          {isLoading && (
            <div className="space-y-0">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex flex-col lg:flex-row gap-4 lg:gap-8 py-6 lg:py-8 border-t border-border/30">
                  <Skeleton className="w-full lg:w-[320px] aspect-[16/10] lg:h-[200px] rounded-xl shrink-0" />
                  <div className="flex-1 space-y-3 pt-1 lg:pt-2">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-7 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                    <div className="flex gap-4 pt-2">
                      <Skeleton className="h-4 w-24" />
                      <Skeleton className="h-4 w-24" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
              EMPTY STATE
             â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */}
          {!isLoading && events.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 sm:py-32 text-center border-t border-border/30">
              <div className="text-4xl sm:text-6xl font-bold tracking-tighter text-muted-foreground/20 mb-4">No Events</div>
              <p className="text-sm text-muted-foreground max-w-sm mb-8">
                {searchValue ? "No events match your search. Try different keywords." : "Create your first event to start building your campaign calendar."}
              </p>
              <Button onClick={() => { setEditingEvent(null); setShowModal(true); }} className="rounded-full bg-foreground text-background cursor-pointer">
                <Plus className="w-4 h-4 mr-1.5" /> Create Event
              </Button>
            </div>
          )}

          
          {/* {!isLoading && featured && (
            <div className="ev-row group border-t border-foreground/10 pt-2 pb-2"> */}
            {!isLoading && featured && (
            <div className="ev-hero group border-t border-foreground/10 pt-4 lg:pt-2 pb-6 lg:pb-8 mb-6 lg:mb-8">
              <div className="flex flex-col lg:flex-row gap-0">
                {/* Image */}
                <div className="relative lg:w-[45%] xl:w-[42%] shrink-0 overflow-hidden rounded-xl lg:rounded-2xl cursor-pointer">
                  {/* <div className={cn(
                    "w-full aspect-[16/10] bg-gradient-to-br from-muted/60 via-muted/30 to-transparent overflow-hidden transition-transform duration-700",
                    "group-hover:scale-[1.02]"
                  )}> */}
                  <div className={cn(
                    "w-full aspect-[16/10] rounded-xl lg:rounded-2xl bg-gradient-to-br from-muted/60 via-muted/30 to-transparent overflow-hidden transition-transform duration-700",
                    "group-hover:scale-[1.02]"
                  )}>
                    {featured.imageUrls ? (
                      <img src={featured.imageUrls} alt={featured.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <div className="w-16 h-16 rounded-2xl bg-background/60 border border-border/30 flex items-center justify-center">
                          {(() => { const Icon = TYPE_ICON[featured.eventType] || Sparkles; return <Icon className="w-7 h-7 text-muted-foreground/40" />; })()}
                        </div>
                      </div>
                    )}
                  </div>
                  {/* Floating status */}
                  {(() => {
                    const featStatus = getEffectiveEventStatus(featured);
                    const cfg = STATUS_CFG[featStatus] || STATUS_CFG.draft;
                    return (
                      <div className="absolute top-4 left-4 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-background/80 backdrop-blur-md border border-border/30 shadow-sm">
                        {cfg.dotColor && <span className={cn("w-2 h-2 rounded-full animate-pulse", cfg.dotColor)} />}
                        <span className={cn("text-[11px] font-bold uppercase tracking-wider", cfg.color)}>{cfg.label}</span>
                      </div>
                    );
                  })()}
                </div>

                {/* Vertical divider */}
                <div className="hidden lg:block w-px bg-border/40 mx-8 self-stretch" />

                {/* Content */}
                <div className="flex-1 pt-5 pb-2 lg:py-6 flex flex-col justify-between">
                  <div>
                    {/* Meta row */}
                    <div className="flex items-center gap-3 mb-4 text-xs text-muted-foreground">
                      <span className="font-semibold uppercase tracking-wider">{fmtDate(featured)}</span>
                      {fmtTime(featured) && <><span className="text-border">|</span><span>{fmtTime(featured)}</span></>}
                      {featured.location && <><span className="text-border">|</span><span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{featured.location}</span></>}
                    </div>

                    {/* Title */}
                    <h2 className="text-2xl lg:text-3xl xl:text-4xl font-bold tracking-tight text-foreground leading-tight mb-3 group-hover:text-foreground/80 transition-colors cursor-pointer">
                      {featured.title}
                    </h2>

                    {/* Description */}
                    {featured.description && (
                      <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3 mb-4 max-w-xl">{featured.description}</p>
                    )}

                    {/* Tags */}
                    <div className="flex flex-wrap gap-2 mb-5">
                      <span className="px-3 py-1 rounded-full border border-border/60 text-[11px] font-medium text-muted-foreground">
                        {TYPE_LABEL[featured.eventType] || "Other"}
                      </span>
                      {featured.campaignCode && (
                        <span className="px-3 py-1 rounded-full border border-border/60 text-[11px] font-mono text-muted-foreground">
                          {featured.campaignCode}
                        </span>
                      )}
                      {featured.participantCount > 0 && (
                        <span className="px-3 py-1 rounded-full border border-border/60 text-[11px] font-medium text-muted-foreground flex items-center gap-1">
                          <Users className="w-3 h-3" /> {featured.participantCount} participants
                        </span>
                      )}
                    </div>

                    {/* Fundraising progress */}
                    {featured.targetAmount && featured.targetAmount > 0 && (
                      <div className="max-w-sm mb-5">
                        <div className="flex justify-between text-[11px] text-muted-foreground mb-1.5">
                          <span className="font-semibold">{fmtCurrency(featured.collectedAmount)} raised</span>
                          <span>{progress(featured)}% of {fmtCurrency(featured.targetAmount)}</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-muted/40 overflow-hidden">
                          <div className="h-full rounded-full bg-gradient-to-r from-foreground/80 to-foreground transition-all duration-700" style={{ width: `${progress(featured)}%` }} />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-3">
                    <Button variant="outline" size="sm" onClick={() => handleEdit(featured)} className="rounded-full text-xs h-8 px-4 border-border/60 hover:border-foreground/40 cursor-pointer">
                      <Edit2 className="w-3 h-3 mr-1.5" /> Edit
                    </Button>
                    {/* <button className="text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors cursor-pointer flex items-center gap-1.5 uppercase tracking-wider"> */}
                      {/* View Detail <ArrowUpRight className="w-3.5 h-3.5" />
                    </button> */}
                    <button onClick={() => handleViewDetail(featured._id)} className="text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors cursor-pointer flex items-center gap-1.5 uppercase tracking-wider">
                      View Detail <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

         
          {/* {!isLoading && restEvents.length > 0 && (
            <div ref={listRef}>
              {restEvents.map((ev) => { */}
              {!isLoading && restEvents.length > 0 && (
            <div>
              {restEvents.map((ev) => {
                const Icon = TYPE_ICON[ev.eventType] || Sparkles;
                const pct = progress(ev);
                const time = timeUntil(ev);
                const isHovered = hoveredId === ev._id;

                return (
                  <div
                    key={ev._id}
                    className="ev-row group border-t border-border/30 hover:border-foreground/20 transition-colors"
                    onMouseEnter={() => setHoveredId(ev._id)}
                    onMouseLeave={() => setHoveredId(null)}
                  >
                    <div className="flex flex-col lg:flex-row lg:items-stretch gap-0 py-5 lg:py-8">
                      {/* Image */}
                      <div className="relative w-full lg:w-[280px] xl:w-[320px] shrink-0 overflow-hidden rounded-xl cursor-pointer" onClick={() => handleViewDetail(ev._id)}>
                        <div className={cn(
                          "w-full aspect-[16/10] rounded-xl bg-gradient-to-br from-muted/30 to-transparent overflow-hidden transition-all duration-500",
                          isHovered && "lg:scale-[1.03] shadow-lg shadow-black/5"
                        )}>
                          {ev.imageUrls ? (
                            <img src={ev.imageUrls} alt={ev.title} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-muted/20">
                              <Icon className="w-6 h-6 text-muted-foreground/30" />
                            </div>
                          )}
                        </div>
                        {(() => {
                          const evStatus = getEffectiveEventStatus(ev);
                          return (
                            <>
                              {evStatus === "ongoing" && (
                                <div className="absolute top-2.5 left-2.5 flex items-center gap-1 px-2 py-1 rounded-full bg-emerald-500 shadow-lg shadow-emerald-500/30">
                                  <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                                  <span className="text-[10px] font-bold text-white uppercase tracking-wider">Live</span>
                                </div>
                              )}
                              {/* Mobile: status badge for non-ongoing */}
                              {evStatus !== "ongoing" && (
                                <div className="lg:hidden absolute top-2.5 right-2.5 flex items-center gap-1 px-2 py-1 rounded-full bg-background/80 backdrop-blur-md border border-border/30">
                                  <span className={cn("text-[10px] font-bold uppercase tracking-wider", STATUS_CFG[evStatus]?.color)}>{STATUS_CFG[evStatus]?.label}</span>
                                </div>
                              )}
                            </>
                          );
                        })()}
                      </div>

                      {/* Vertical divider */}
                      <div className="hidden lg:flex flex-col items-center mx-6 xl:mx-8 shrink-0">
                        <div className="w-px flex-1 bg-border/40 group-hover:bg-foreground/20 transition-colors" />
                      </div>

                      {/* Content */}
                      <div className="flex-1 flex flex-col justify-between min-w-0 pt-3 lg:pt-0 lg:py-1">
                        <div>
                          <div className="flex items-center gap-3 mb-2 text-[11px] text-muted-foreground">
                            <span className="font-semibold">{fmtDate(ev)}</span>
                            {fmtTime(ev) && <><span className="text-border">|</span><span>{fmtTime(ev)}</span></>}
                            {ev.location && <><span className="text-border">|</span><span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{ev.location}</span></>}
                          </div>
                          <h3 className="text-base sm:text-lg lg:text-xl font-bold text-foreground tracking-tight mb-1.5 line-clamp-2 lg:line-clamp-1 group-hover:text-foreground/80 transition-colors cursor-pointer" onClick={() => handleViewDetail(ev._id)}>
                            {ev.title}
                          </h3>
                          {ev.description && (
                            <p className="text-sm text-muted-foreground line-clamp-2 max-w-lg mb-3">{ev.description}</p>
                          )}
                          <div className="flex flex-wrap gap-1.5">
                            <span className="px-2.5 py-0.5 rounded-full border border-border/50 text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
                              {TYPE_LABEL[ev.eventType] || "Event"}
                            </span>
                            {(() => {
                              const evStatus = getEffectiveEventStatus(ev);
                              return evStatus !== "ongoing" ? (
                                <span className={cn("hidden lg:inline-flex px-2.5 py-0.5 rounded-full border border-border/50 text-[10px] font-semibold uppercase tracking-wider", STATUS_CFG[evStatus]?.color)}>
                                  {STATUS_CFG[evStatus]?.label}
                                </span>
                              ) : null;
                            })()}
                            {time && (
                              <span className="px-2.5 py-0.5 rounded-full border border-border/50 text-[10px] font-medium text-muted-foreground flex items-center gap-1">
                                <Clock className="w-2.5 h-2.5" /> {time}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Progress bar for fundraising */}
                        {ev.targetAmount && ev.targetAmount > 0 && (
                          <div className="max-w-xs mt-3">
                            <div className="flex justify-between text-[10px] text-muted-foreground mb-1">
                              <span>{fmtCurrency(ev.collectedAmount)}</span>
                              <span>{pct}%</span>
                            </div>
                            <div className="h-1 rounded-full bg-muted/30 overflow-hidden">
                              <div className="h-full rounded-full bg-foreground/70 transition-all duration-500" style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Desktop action column */}
                      <div className="hidden lg:flex flex-col items-end justify-between shrink-0 ml-6">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <button className={cn(
                              "w-8 h-8 rounded-full border border-border/40 flex items-center justify-center transition-all duration-200 cursor-pointer",
                              isHovered ? "opacity-100 bg-muted/50 border-foreground/20" : "opacity-0"
                            )}>
                              <MoreHorizontal className="w-4 h-4 text-muted-foreground" />
                            </button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-44 rounded-xl shadow-xl border-border/40 p-1">
                            <DropdownMenuItem className="rounded-lg cursor-pointer text-xs" onClick={() => handleEdit(ev)}>
                              <Edit2 className="w-3.5 h-3.5 mr-2 opacity-70" /> Edit Event
                            </DropdownMenuItem>
                            <DropdownMenuItem className="rounded-lg cursor-pointer text-xs" onClick={() => handleViewDetail(ev._id)}>
                              <Eye className="w-3.5 h-3.5 mr-2 opacity-70" /> View Details
                            </DropdownMenuItem>
                            <DropdownMenuSeparator className="bg-border/40 my-1" />
                            <DropdownMenuItem className="rounded-lg cursor-pointer text-xs text-red-500 focus:text-red-500" onClick={() => handleDelete(ev._id)}>
                              <Trash2 className="w-3.5 h-3.5 mr-2 opacity-70" /> Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                        <button
                          onClick={() => handleViewDetail(ev._id)}
                          className={cn(
                            "text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground hover:text-foreground transition-all duration-300 cursor-pointer",
                            "[writing-mode:vertical-lr] rotate-180",
                            isHovered ? "opacity-100 translate-x-0" : "opacity-0 translate-x-2"
                          )}
                        >
                          View Event &rarr;
                        </button>
                      </div>

                      {/* Mobile action row */}
                      <div className="flex lg:flex-row lg:hidden items-center justify-between pt-3 mt-3 border-t border-border/20">
                        <button onClick={() => handleViewDetail(ev._id)} className="text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors cursor-pointer flex items-center gap-1.5 uppercase tracking-wider active:scale-95">
                          View Event <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <button className="w-9 h-9 rounded-full border border-border/40 flex items-center justify-center cursor-pointer active:bg-muted/50">
                              <MoreHorizontal className="w-4 h-4 text-muted-foreground" />
                            </button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-44 rounded-xl shadow-xl border-border/40 p-1">
                            <DropdownMenuItem className="rounded-lg cursor-pointer text-xs" onClick={() => handleEdit(ev)}>
                              <Edit2 className="w-3.5 h-3.5 mr-2 opacity-70" /> Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem className="rounded-lg cursor-pointer text-xs" onClick={() => handleViewDetail(ev._id)}>
                              <Eye className="w-3.5 h-3.5 mr-2 opacity-70" /> View
                            </DropdownMenuItem>
                            <DropdownMenuSeparator className="bg-border/40 my-1" />
                            <DropdownMenuItem className="rounded-lg cursor-pointer text-xs text-red-500 focus:text-red-500" onClick={() => handleDelete(ev._id)}>
                              <Trash2 className="w-3.5 h-3.5 mr-2 opacity-70" /> Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
              PAGINATION
             â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */}
          {!isLoading && totalPages > 1 && (
            <div className="flex items-center justify-center gap-4 sm:gap-3 pt-6 sm:pt-8 border-t border-border/30">
              <Button
                variant="outline" size="sm"
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="h-10 w-10 sm:h-8 sm:w-8 p-0 rounded-full cursor-pointer border-border/50"
              >
                <ChevronLeft className="w-4 h-4 sm:w-3 sm:h-3" />
              </Button>
              <span className="text-sm sm:text-xs text-muted-foreground tabular-nums font-medium px-2">
                {page} / {totalPages}
              </span>
              <Button
                variant="outline" size="sm"
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                className="h-10 w-10 sm:h-8 sm:w-8 p-0 rounded-full cursor-pointer border-border/50"
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* â”€â”€ MODAL â”€â”€ */}
      <EventFormModal open={showModal} onClose={handleCloseModal} event={editingEvent} />
    </div>
  );
};

export default Events1;

