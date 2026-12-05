import { useMemo, useRef, useLayoutEffect, useState, useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  TrendingUp,
  Activity,
  Heart,
  ArrowRight,
  Sparkles,
  AlertCircle,
  Target,
  RefreshCw,
  PlusCircle,
  ShieldAlert,
  DollarSign,
  Users,
  LayoutGrid,
  Crown,
  UserCheck,
  Mail
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import ExpandingViewAll from "@/components/ExpandingViewAll";
import { useQuery } from "@tanstack/react-query";
import { dashboardApi, eventApi } from "@/services/api.service";
import gsap from "gsap";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import type { DashboardTrendPoint, UrgentFamily, TopDonor } from "@/types/api";

const staleConfig = { staleTime: 5 * 60 * 1000, gcTime: 30 * 60 * 1000, refetchOnWindowFocus: false, refetchOnMount: false };

const prefersReducedMotion =
  typeof window !== "undefined" && window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
    : false;

const formatBr = (n: number) => new Intl.NumberFormat("en-US").format(Math.round(n || 0));

const formatEtb = (n: number) => `ETB ${formatBr(n)}`;

const signedPercent = (n: number | undefined) => {
  if (n === undefined) return "";
  return `${n > 0 ? "+" : ""}${n}%`;
};

// Relative time ("2h ago", "Yesterday") from an ISO timestamp or null
const timeAgo = (value?: string | null) => {
  if (!value) return "Recent";
  const time = new Date(value).getTime();
  if (Number.isNaN(time)) return String(value);
  const diff = Date.now() - time;
  const mins = Math.round(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days}d ago`;
  return new Date(value).toLocaleDateString();
};

// Touch-only horizontal swipe detection for quick tab/filter switching on mobile.
// Fires only on strongly horizontal gestures so vertical scrolling is never hijacked.
function useHorizontalSwipe(
  ref: { current: HTMLElement | null },
  onChange: (dir: "left" | "right") => void,
  enabled = true,
  ignoreSelector?: string
) {
  const handlerRef = useRef(onChange);
  handlerRef.current = onChange;

  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return;
    const SLOP = 56;
    let startX = 0;
    let startY = 0;
    let tracking = false;
    let lockUntil = 0;

    const onStart = (e: TouchEvent) => {
      if (e.touches.length !== 1 || Date.now() < lockUntil) return;
      tracking = true;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
    };

    const onEnd = (e: TouchEvent) => {
      if (!tracking) return;
      tracking = false;
      if (ignoreSelector && (e.target as HTMLElement)?.closest?.(ignoreSelector)) return;
      const dx = e.changedTouches[0].clientX - startX;
      const dy = e.changedTouches[0].clientY - startY;
      if (Math.abs(dx) >= SLOP && Math.abs(dx) >= Math.abs(dy) * 1.25) {
        lockUntil = Date.now() + 300;
        handlerRef.current(dx > 0 ? "right" : "left");
      }
    };

    el.addEventListener("touchstart", onStart, { passive: true });
    el.addEventListener("touchend", onEnd, { passive: true });
    return () => {
      el.removeEventListener("touchstart", onStart);
      el.removeEventListener("touchend", onEnd);
    };
  }, [ref, enabled, ignoreSelector]);
}

// ─── Quick Glance Trend Fallbacks (used only while/if the API returns nothing) ───
const fallbackTrendThisWeek = [
  { name: "Mon", amount: 3200, monetary: 2400, inKind: 800 },
  { name: "Tue", amount: 4300, monetary: 3100, inKind: 1200 },
  { name: "Wed", amount: 2400, monetary: 1800, inKind: 600 },
  { name: "Thu", amount: 5700, monetary: 4200, inKind: 1500 },
  { name: "Fri", amount: 7700, monetary: 5600, inKind: 2100 },
  { name: "Sat", amount: 9200, monetary: 6800, inKind: 2400 },
  { name: "Sun", amount: 6700, monetary: 4900, inKind: 1800 },
];

const fallbackTrendThisMonth = [
  { name: "Week 1", amount: 23600, monetary: 18400, inKind: 5200 },
  { name: "Week 2", amount: 28900, monetary: 22100, inKind: 6800 },
  { name: "Week 3", amount: 34900, monetary: 26800, inKind: 8100 },
  { name: "Week 4", amount: 40600, monetary: 31200, inKind: 9400 },
];

// Fallback Top Donors data if API returns empty
const fallbackTopDonors = [
  { _id: "d1", name: "Dr. Almaz Bekele", totalDonated: 45000, tier: "Gold Patron", count: 18, lastDonation: "2 hours ago", avatar: "AB" },
  { _id: "d2", name: "Kebede & Family Foundation", totalDonated: 32500, tier: "Silver Guardian", count: 12, lastDonation: "Yesterday", avatar: "KF" },
  { _id: "d3", name: "Selamawit Tadesse", totalDonated: 18800, tier: "Silver Guardian", count: 9, lastDonation: "3 days ago", avatar: "ST" },
  { _id: "d4", name: "Global Hope Trust", totalDonated: 14200, tier: "Bronze Ally", count: 6, lastDonation: "5 days ago", avatar: "GH" },
] as unknown as TopDonor[];

const Dashboard3 = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const containerRef = useRef<HTMLDivElement>(null);

  // Donate always locks to the signed-in account's donor (locked Donor in the form).
  const donateUrl = user?.donorId
    ? `/dashboard/donations/new?donor=${user.donorId}`
    : "/dashboard/donations/new";

  // States
  const [selectedTimeframe, setSelectedTimeframe] = useState<"week" | "month">("week");
  const [activeTab, setActiveTab] = useState<"all" | "donors" | "analytics" | "urgent" | "feed">("all");
  const [activityFilter, setActivityFilter] = useState<"all" | "donations" | "families" | "donors">("all");
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Mobile swipe navigation — horizontal gestures cycle the section tabs,
  // except inside the Live Feed, where they cycle its All/Donations/Families/Donors filter.
  const feedScopeRef = useRef<HTMLDivElement>(null);

  const TAB_ORDER = ["all", "donors", "analytics", "urgent", "feed"] as const;
  const FILTER_ORDER = ["all", "donations", "families", "donors"] as const;

  useHorizontalSwipe(containerRef, (dir) => {
    setActiveTab((prev) => {
      const idx = TAB_ORDER.indexOf(prev);
      const next = dir === "left"
        ? (idx + 1) % TAB_ORDER.length
        : (idx - 1 + TAB_ORDER.length) % TAB_ORDER.length;
      return TAB_ORDER[next];
    });
  }, true, '[data-swipe-scope="feed"]');

  useHorizontalSwipe(feedScopeRef, (dir) => {
    setActivityFilter((prev) => {
      const idx = FILTER_ORDER.indexOf(prev);
      const next = dir === "left"
        ? (idx + 1) % FILTER_ORDER.length
        : (idx - 1 + FILTER_ORDER.length) % FILTER_ORDER.length;
      return FILTER_ORDER[next];
    });
  });

  // Queries
  const { data: overview, isLoading: overviewLoading, refetch: refetchOverview } = useQuery({
    queryKey: ['dashboard', 'overview'],
    queryFn: async () => { const res = await dashboardApi.getOverview(); return res.data; },
    ...staleConfig,
  });

  const { data: topDonors = [], isLoading: donorsLoading, refetch: refetchDonors } = useQuery({
    queryKey: ['dashboard', 'top-donors', { limit: 5 }],
    queryFn: async () => {
      try {
        const res = await dashboardApi.getTopDonors({ limit: 5 });
        return res.data || ([] as TopDonor[]);
      } catch (e) {
        return [] as TopDonor[];
      }
    },
    ...staleConfig,
  });

  const { data: events = [], isLoading: eventsLoading, refetch: refetchEvents } = useQuery({
    queryKey: ['events', { status: "Active", limit: 4 }],
    queryFn: async () => { const res = await eventApi.getAll({ status: "Active", limit: 4 }); return res?.data[0]?.data || []; },
    ...staleConfig,
  });

  // Expanded datasets for the "View all" panels (matches Dashboard.tsx pattern)
  const { data: eventsExp = [] } = useQuery({
    queryKey: ['events', { status: "Active", limit: 10 }],
    queryFn: async () => { const res = await eventApi.getAll({ status: "Active", limit: 10 }); return res?.data[0]?.data || []; },
    ...staleConfig,
  });

  const { data: topDonorsExp = [] } = useQuery({
    queryKey: ['dashboard', 'top-donors', { limit: 10 }],
    queryFn: async () => {
      try {
        const res = await dashboardApi.getTopDonors({ limit: 10 });
        return res.data || [];
      } catch (e) {
        return [];
      }
    },
    ...staleConfig,
  });

  const { data: recentActivitiesExp = [] } = useQuery({
    queryKey: ['dashboard', 'recent-activities', { limit: 30 }],
    queryFn: async () => { const res = await dashboardApi.getRecentActivities({ limit: 30 }); return res.data || []; },
    ...staleConfig,
  });

  const { data: urgentFamilies = [], isLoading: familiesLoading, refetch: refetchFamilies } = useQuery({
    queryKey: ['dashboard', 'urgent-families', { limit: 4 }],
    queryFn: async () => {
      try {
        const res = await dashboardApi.getUrgentFamilies({ limit: 4 });
        return res.data || [];
      } catch (e) {
        return [];
      }
    },
    ...staleConfig,
  });

  const { data: trends = [], refetch: refetchTrends } = useQuery({
    queryKey: ['dashboard', 'trends', { range: selectedTimeframe }],
    queryFn: async () => {
      try {
        const res = await dashboardApi.getTrends({ range: selectedTimeframe });
        return res.data || [];
      } catch (e) {
        return [];
      }
    },
    placeholderData: (prev) => prev,
    ...staleConfig,
  });

  const { data: recentActivities = [], isLoading: activitiesLoading, refetch: refetchActivities } = useQuery({
    queryKey: ['dashboard', 'recent-activities', { limit: 6 }],
    queryFn: async () => { const res = await dashboardApi.getRecentActivities({ limit: 6 }); return res.data || []; },
    ...staleConfig,
  });

  const isLoading = overviewLoading || eventsLoading || familiesLoading || activitiesLoading || donorsLoading;

  // Manual Refresh Trigger
  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    toast.info("Refreshing dashboard metrics...");
    await Promise.all([
      refetchOverview(),
      refetchDonors(),
      refetchEvents(),
      refetchFamilies(),
      refetchTrends(),
      refetchActivities()
    ]);
    setTimeout(() => {
      setIsRefreshing(false);
      toast.success("Dashboard metrics updated!");
    }, 500);
  }, [refetchOverview, refetchDonors, refetchEvents, refetchFamilies, refetchTrends, refetchActivities]);

  // GSAP Animation Context — entrance choreography runs ONCE on first data load.
  // Tab / timeframe/filter switches never replay it (deps = [isLoading] only),
  // so switching views no longer causes a full re-mount animation flash.
  useLayoutEffect(() => {
    if (!containerRef.current || isLoading || prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      // 1. Hero Entry
      gsap.fromTo(
        ".bento-hero",
        { opacity: 0, y: 20, scale: 0.99 },
        { opacity: 1, y: 0, scale: 1, duration: 0.6, ease: "power3.out" }
      );

      // 2. Bento Items Stagger
      gsap.fromTo(
        ".bento-item",
        { opacity: 0, y: 25 },
        { 
          opacity: 1, 
          y: 0, 
          duration: 0.55, 
          stagger: 0.07, 
          ease: "power2.out",
          delay: 0.1
        }
      );

      // 3. Quick Stats Cards Stagger — smooth one-way entrance, no rubbery overshoot
      gsap.fromTo(
        ".quick-stat-card",
        { opacity: 0, y: 14, scale: 0.98 },
        { opacity: 1, y: 0, scale: 1, duration: 0.5, stagger: 0.05, ease: "power3.out", delay: 0.15 }
      );

      // 4. Floating ambient background blobs
      gsap.to(".float-blob", {
        y: -10,
        x: 6,
        duration: 4,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        stagger: 0.3
      });

    }, containerRef);

    return () => ctx.revert();
  }, [isLoading]);

  // Filtered activities based on selection (uses the `category` from the backend)
  const filteredActivities = useMemo(() => {
    if (!recentActivities) return [];
    if (activityFilter === "all") return recentActivities;
    return recentActivities.filter((act: any) => act.category === activityFilter);
  }, [recentActivities, activityFilter]);

  // Display top donors list
  const activeTopDonorsList = useMemo(() => {
    if (topDonors && topDonors.length > 0) return topDonors;
    return fallbackTopDonors;
  }, [topDonors]);

  // Backend trend buckets → chart rows (week: daily, month: weekly aggregates)
  const currentTrendDataset = useMemo(() => {
    const points: DashboardTrendPoint[] = trends && trends.length > 0 ? trends : [];
    if (!points.length) {
      return selectedTimeframe === "week" ? fallbackTrendThisWeek : fallbackTrendThisMonth;
    }
    if (selectedTimeframe === "week") {
      const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      return points.map(p => {
        const d = new Date(p.label);
        const name = Number.isNaN(d.getTime()) ? p.date?.slice(5) || "—" : dayNames[d.getDay()];
        return { name, amount: p.amount, monetary: p.monetary, inKind: p.inKind };
      });
    }
    // aggregate 30 daily buckets into weeks
    const weekSize = 7;
    const buckets: { name: string; amount: number; monetary: number; inKind: number }[] = [];
    for (let i = 0; i < points.length; i += weekSize) {
      const slice = points.slice(i, i + weekSize);
      buckets.push({
        name: `Week ${buckets.length + 1}`,
        amount: slice.reduce((s, p) => s + (p.amount || 0), 0),
        monetary: slice.reduce((s, p) => s + (p.monetary || 0), 0),
        inKind: slice.reduce((s, p) => s + (p.inKind || 0), 0),
      });
    }
    return buckets;
  }, [trends, selectedTimeframe]);

  // % change between first and last bucket + monetary vs in-kind split
  const trendMeta = useMemo(() => {
    const first = currentTrendDataset[0];
    const last = currentTrendDataset[currentTrendDataset.length - 1];
    const change = first && last && first.amount > 0
      ? Math.round(((last.amount - first.amount) / first.amount) * 100)
      : overview?.kpis?.raisedChange ?? 0;
    const monetary = currentTrendDataset.reduce((s, p) => s + (p.monetary || 0), 0);
    const inKind = currentTrendDataset.reduce((s, p) => s + (p.inKind || 0), 0);
    const total = monetary + inKind;
    return {
      change,
      monetaryPct: total ? Math.round((monetary / total) * 100) : 78,
      inKindPct: total ? Math.round((inKind / total) * 100) : 22,
    };
  }, [currentTrendDataset, overview?.kpis?.raisedChange]);

  if (isLoading) {
    return (
      <div className="p-4 sm:p-8 space-y-6 max-w-7xl mx-auto min-h-screen">
        <Skeleton className="h-44 w-full rounded-3xl" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Skeleton className="h-24 rounded-2xl" />
          <Skeleton className="h-24 rounded-2xl" />
          <Skeleton className="h-24 rounded-2xl" />
          <Skeleton className="h-24 rounded-2xl" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
          <Skeleton className="h-72 rounded-3xl md:col-span-2 lg:col-span-3" />
          <Skeleton className="h-72 rounded-3xl md:col-span-1 lg:col-span-1" />
        </div>
      </div>
    );
  }

  const totalAmount = overview?.donations?.monthlyAmount;
  const activeFamiliesCount = overview?.families?.verified;
  const totalDonorsCount = overview?.donors?.total;
  const urgentCount = overview?.families?.urgent ?? urgentFamilies.length;

  const quickStats = [
    {
      key: "monthly",
      label: "Monthly Raised",
      value: totalAmount !== undefined ? formatEtb(totalAmount) : formatEtb(34900),
      badge: signedPercent(overview?.kpis?.raisedChange ?? 0),
      icon: DollarSign,
      color: "text-primary bg-primary/10 border-primary/50",
      badgeCls: "bg-emerald-500/10 text-emerald-500",
    },
    {
      key: "donors",
      label: "Active Donors",
      value: totalDonorsCount !== undefined ? formatBr(totalDonorsCount) : "186",
      badge: signedPercent(overview?.kpis?.donorsChange || 0),
      icon: Crown,
      color: "text-amber-500 bg-amber-500/10 border-amber-500/50",
      badgeCls: "bg-amber-500/10 text-amber-500",
    },
    {
      key: "families",
      label: "Families Aided",
      value: activeFamiliesCount !== undefined ? formatBr(activeFamiliesCount) : "142",
      badge: `+${overview?.kpis?.newFamiliesThisMonth ?? 12} New`,
      icon: Users,
      color: "text-accent bg-accent/10 border-accent/50",
      badgeCls: "bg-primary/10 text-primary",
    },
    {
      key: "urgent",
      label: "Critical Cases",
      value: formatBr(urgentCount),
      badge: "Urgent",
      icon: ShieldAlert,
      color: "text-rose-500 bg-rose-500/10 border-rose-500/50",
      badgeCls: "bg-rose-500/10 text-rose-500",
    },
  ] as const;

  // When a single section tab is active the grid has room, so the visible
  // widgets expand to fill the width instead of sitting on fixed spans.
  const isFiltered = activeTab !== "all";

  return (
    <div ref={containerRef} className="p-3 xs:p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto min-h-screen pb-28 sm:pb-12">

      {/* ── Header: Title & Live Refresh Controls ── */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-foreground">
              Dashboard Overview
            </h1>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
              Live OS
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Real-time community impact, donor intelligence, and rapid action center
          </p>
        </div>

        {/* Sync Button */}
        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="rounded-full h-9 px-3.5 border-border/60 text-xs gap-1.5 backdrop-blur-md bg-card/60 hover:bg-card active:scale-95 transition-all shadow-sm"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-primary ${isRefreshing ? "animate-spin" : ""}`} />
            <span>Sync Data</span>
          </Button>
        </div>
      </div>

      {/* ── HERO BANNER ── */}
      <div className="bento-hero relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-primary/95 via-primary to-accent/90 p-5 sm:p-8 text-primary-foreground shadow-xl border border-white/10 group flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        {/* Background Ambient Blobs */}
        <div className="absolute top-[-25%] right-[-10%] w-72 sm:w-96 h-72 sm:h-96 bg-white/15 rounded-full blur-3xl float-blob pointer-events-none" />
        <div className="absolute bottom-[-20%] left-[10%] w-56 sm:w-72 h-56 sm:h-72 bg-accent/30 rounded-full blur-3xl float-blob pointer-events-none" />
        
        <div className="relative z-10 max-w-xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-xl border border-white/25 text-xs font-semibold mb-3 sm:mb-4 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
            <span>Welcome back, {user?.fullName?.split(" ")[0] || "Director"}</span>
          </div>
          
          <h2 className="text-2xl sm:text-4xl font-black tracking-tight mb-2 sm:mb-3 leading-snug">
            Empowering donors, <br className="hidden xs:block"/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-white to-sky-200">
              transforming families.
            </span>
          </h2>
          
          <p className="text-primary-foreground/85 text-xs sm:text-sm mb-5 sm:mb-6 max-w-lg leading-relaxed font-normal">
            Your network has engaged <strong className="text-white font-semibold">{totalDonorsCount ?? 0} active donors</strong> to aid <strong className="text-white font-semibold">{activeFamiliesCount ?? 0} verified families</strong> this month.
          </p>
          
          <div className="flex flex-wrap items-center gap-3">
            <Button 
              onClick={() => navigate(donateUrl)}
              className="rounded-full h-10 sm:h-11 px-5 sm:px-6 bg-white text-primary hover:bg-white/95 active:scale-95 shadow-lg font-bold border-0 text-xs sm:text-sm transition-all"
            >
              <PlusCircle className="mr-1.5 w-4 h-4 text-primary" />
              Record Donation
            </Button>
            <Button 
              variant="outline" 
              onClick={() => setActiveTab("donors")}
              className="rounded-full h-10 sm:h-11 px-4 sm:px-5 bg-white/10 border-white/30 text-white hover:bg-white/20 active:scale-95 backdrop-blur-md text-xs font-medium transition-all"
            >
              <Crown className="mr-1.5 w-3.5 h-3.5 text-amber-300" />
              Donor Spotlight
            </Button>
          </div>
        </div>

        {/* Glass Stats Cards for PC (in normal flow, not absolutely positioned) */}
        <div className="hidden lg:flex flex-col gap-3 z-10 shrink-0">
          <div className="bg-white/15 backdrop-blur-xl border border-white/25 rounded-2xl p-4 w-48 shadow-xl hover:-translate-y-1 hover:bg-white/20 hover:border-white/40 hover:shadow-2xl transition-all duration-300 ease-out cursor-pointer">
            <div className="flex items-center justify-between mb-1">
              <p className="text-white/80 text-[10px] uppercase tracking-wider font-bold">Total Raised</p>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-200 border border-emerald-400/30">
                {signedPercent(overview?.kpis?.raisedChange)}
              </span>
            </div>
            <p className="text-lg font-extrabold text-white tracking-tight">{totalAmount !== undefined ? formatEtb(totalAmount) : "—"}</p>
          </div>
          
          <div className="bg-black/20 backdrop-blur-xl border border-white/20 rounded-2xl p-4 w-48 shadow-xl lg:ml-4 hover:-translate-y-1 hover:bg-black/35 hover:border-white/35 hover:shadow-2xl transition-all duration-300 ease-out cursor-pointer">
            <div className="flex items-center justify-between mb-1">
              <p className="text-white/80 text-[10px] uppercase tracking-wider font-bold">Families Aided</p>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-400/20 text-sky-200 border border-sky-400/30">
                +{overview?.kpis?.newFamiliesThisMonth ?? 0} New
              </span>
            </div>
            <p className="text-lg font-extrabold text-white tracking-tight">{activeFamiliesCount ?? 0}</p>
          </div>
        </div>
      </div>

      {/* ── QUICK STATS: horizontal carousel (< md) | responsive grid (md+) ── */}
      <section>
        <div className="flex items-center justify-between mb-2.5 px-1">
          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
            <TrendingUp className="w-3.5 h-3.5 text-primary" /> Key Metrics
          </span>
          <span className="text-[11px] text-muted-foreground md:hidden">Swipe &rarr;</span>
        </div>

        {/* Mobile / tablet carousel */}
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-none snap-x snap-mandatory -mx-1 px-1 md:hidden" data-lenis-prevent>
          {quickStats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.key}
                className="quick-stat-card snap-start min-w-[150px] flex-1 bg-card/80 backdrop-blur-md rounded-2xl p-3.5 border border-border/70 shadow-sm relative overflow-hidden group hover:border-primary/50 transition-all"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className={`w-9 h-9 rounded-xl ${stat.color} flex items-center justify-center`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${stat.badgeCls}`}>{stat.badge}</span>
                </div>
                <p className="text-[10px] text-muted-foreground font-medium">{stat.label}</p>
                <p className="text-base font-bold tracking-tight text-foreground leading-snug">{stat.value}</p>
              </div>
            );
          })}
        </div>

        {/* Desktop + tablet grid (large touch targets) */}
        <div className="hidden md:grid grid-cols-2 xl:grid-cols-4 gap-4">
          {quickStats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.key}
                className="quick-stat-card bg-card/80 backdrop-blur-md rounded-2xl p-4 border border-border/70 shadow-sm relative overflow-hidden group hover:border-primary/50 transition-all"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className={`w-10 h-10 rounded-xl ${stat.color} flex items-center justify-center`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className={`text-[11px] font-bold px-2 py-1 rounded-lg ${stat.badgeCls}`}>{stat.badge}</span>
                </div>
                <p className="text-[11px] text-muted-foreground font-medium">{stat.label}</p>
                <p className="text-xl font-extrabold tracking-tight text-foreground">{stat.value}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── TAB NAVIGATION SELECTOR ── */}
      <div>
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-1 border-b border-border/40">
          <button
            onClick={() => setActiveTab("all")}
            className={cn(
              "px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5",
              activeTab === "all"
                ? "bg-primary text-primary-foreground shadow-md"
                : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
            )}
          >
            <LayoutGrid className="w-3.5 h-3.5" /> All Overview
          </button>

          <button
            onClick={() => setActiveTab("donors")}
            className={cn(
              "px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5",
              activeTab === "donors"
                ? "bg-amber-500 text-white shadow-md"
                : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
            )}
          >
            <Crown className="w-3.5 h-3.5" /> Top Donors
          </button>

          <button
            onClick={() => setActiveTab("analytics")}
            className={cn(
              "px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5",
              activeTab === "analytics"
                ? "bg-primary text-primary-foreground shadow-md"
                : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
            )}
          >
            <TrendingUp className="w-3.5 h-3.5" /> Quick Trends
          </button>

          <button
            onClick={() => setActiveTab("urgent")}
            className={cn(
              "px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5",
              activeTab === "urgent"
                ? "bg-rose-500 text-white shadow-md"
                : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
            )}
          >
            <AlertCircle className="w-3.5 h-3.5" /> Urgent Aid ({urgentCount})
          </button>

          <button
            onClick={() => setActiveTab("feed")}
            className={cn(
              "px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5",
              activeTab === "feed"
                ? "bg-primary text-primary-foreground shadow-md"
                : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
            )}
          >
            <Activity className="w-3.5 h-3.5" /> Activity Stream
          </button>
        </div>
      </div>

      {/* ── BENTO GRID CONTENT ── */}
      <div className="grid grid-cols-1 md:grid-cols-6 lg:grid-cols-12 gap-5 sm:gap-6">
        
        {/* ── ITEM 1: DONOR INTELLIGENCE & LEADERBOARD (PROMINENT FIRST-CLASS STATUS) ── */}
        {(activeTab === "all" || activeTab === "donors") && (
          <div className={cn(
            "bento-item md:col-span-6 bg-gradient-to-b from-amber-500/10 via-card to-card rounded-[2rem] p-5 sm:p-6 border border-amber-500/25 shadow-sm relative overflow-hidden group transition-all duration-300 hover:shadow-md",
            isFiltered ? "lg:col-span-12" : "lg:col-span-7"
          )}>
            <div className="absolute top-0 right-0 w-44 h-44 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
            
            <div className="flex flex-wrap items-center justify-between gap-2 mb-5 relative z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-500/20 flex items-center justify-center text-amber-500 shadow-sm">
                  <Crown className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base sm:text-lg font-bold text-foreground tracking-tight">Top Donors & Patrons</h2>
                    <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-600 dark:text-amber-300">
                      Lead Supporters
                    </span>
                  </div>
                  <p className="text-[11px] text-muted-foreground">High-value recurring contributors & retention stats</p>
                </div>
              </div>

              {/* Quick Donor Metrics Summary */}
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <div className="px-2.5 py-1 rounded-xl bg-background/80 border border-border/60 text-[11px] font-semibold text-foreground flex items-center gap-1">
                  <UserCheck className="w-3.5 h-3.5 text-emerald-500" />
                  <span>{overview?.donors?.retention ?? 0}% Retention</span>
                </div>
                <ExpandingViewAll title="All Top Donors" description="Full leaderboard of contributors and their giving history">
                  <div className="space-y-2">
                    {topDonorsExp.length > 0 ? (
                      topDonorsExp.map((donor: TopDonor, i: number) => (
                        <div key={donor._id || donor.id || i} role="button" tabIndex={0} onClick={() => navigate(`/dashboard/donors/${donor._id || donor.id}`)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); navigate(`/dashboard/donors/${donor._id || donor.id}`); } }} className="flex items-center justify-between gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-500/60 outline-offset-2">
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="w-6 h-6 shrink-0 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 text-[10px] font-black flex items-center justify-center">
                              {i + 1}
                            </span>
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-foreground truncate">{donor.name || `Contributor #${i + 1}`}</p>
                              <p className="text-xs text-muted-foreground">
                                {donor.count ?? donor.donationCount ?? 0} contributions • {timeAgo(donor.lastDonation)}
                              </p>
                            </div>
                          </div>
                          <p className="text-sm font-bold text-foreground shrink-0">
                            {formatEtb(donor.totalDonated ?? donor.totalAmount ?? 0)}
                          </p>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-muted-foreground text-center py-4">No donors yet.</p>
                    )}
                  </div>
                </ExpandingViewAll>
              </div>
            </div>

            {/* Leaderboard Donors List */}
            <div className="space-y-2.5 relative z-10">
              {activeTopDonorsList.map((donor: TopDonor, i: number) => {
                const totalGiven = donor.totalDonated ?? donor.totalAmount ?? (45000 - i * 8500);
                const tierName = donor.tier || (i === 0 ? "Gold Patron" : i === 1 ? "Silver Guardian" : "Patron Ally");
                const initial = donor.avatar || donor.name?.split(" ").map((n: string) => n[0]).join("") || "D";
                const contributionCount = donor.count ?? donor.donationCount ?? 0;

                return (
                  <div 
                    key={donor._id || donor.id || i}
                    role="button"
                    tabIndex={0}
                    onClick={() => navigate(`/dashboard/donors/${donor._id || donor.id}`)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        navigate(`/dashboard/donors/${donor._id || donor.id}`);
                      }
                    }}
                    className="group/card bg-card/80 backdrop-blur-md border border-border/50 p-3 rounded-2xl hover:bg-card hover:border-amber-500/40 hover:shadow-md transition-all cursor-pointer flex items-center justify-between gap-3 focus-visible:outline-2 focus-visible:outline-amber-500/60 outline-offset-2"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {/* Rank badge + Avatar */}
                      <div className="relative shrink-0">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 text-white font-black text-xs flex items-center justify-center shadow-md">
                          {initial}
                        </div>
                        <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-background border border-amber-500/50 flex items-center justify-center text-[9px] font-extrabold text-amber-500">
                          #{i + 1}
                        </span>
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-xs sm:text-sm text-foreground truncate group-hover/card:text-amber-500 transition-colors">
                            {donor.name || `Contributor #${i + 1}`}
                          </h3>
                          <span className="shrink-0 text-[9px] uppercase font-bold px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-600 dark:text-amber-300">
                            {String(tierName).replace(/_/g, " ")}
                          </span>
                        </div>
                        <p className="text-[11px] text-muted-foreground">
                          {contributionCount} contributions • <span className="text-foreground/80">{timeAgo(donor.lastDonation)}</span>
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="text-xs sm:text-sm font-black text-foreground">
                        {formatEtb(totalGiven)}
                      </p>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          toast.success(`Thank you note queued for ${donor.name}!`);
                        }}
                        className="text-[10px] font-bold text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-0.5 justify-end"
                      >
                        <Mail className="w-3 h-3" /> Thank
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 pt-3 border-t border-amber-500/20 flex items-center justify-between text-xs">
              <span className="text-muted-foreground text-[11px] font-medium">Ranked by total lifetime giving</span>
              <Button 
                variant="ghost"
                size="sm"
                onClick={() => navigate("/dashboard/donors")}
                className="text-amber-600 dark:text-amber-400 hover:bg-amber-500/10 font-bold text-xs h-8 rounded-xl"
              >
                Full Donor CRM <ArrowRight className="ml-1 w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        )}

        {/* ── ITEM 2: QUICK GLANCE DONATION TREND CHART (REDESIGNED & SIMPLIFIED) ── */}
        {(activeTab === "all" || activeTab === "analytics") && (
          <div className={cn(
            "bento-item md:col-span-6 bg-card rounded-[2rem] p-5 sm:p-6 border border-border/80 shadow-sm relative overflow-hidden flex flex-col group transition-all duration-300 hover:border-primary/40",
            isFiltered ? "lg:col-span-7" : "lg:col-span-5"
          )}>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base sm:text-lg font-bold tracking-tight text-foreground">Quick Trends</h2>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500">
                    {signedPercent(trendMeta.change)}
                  </span>
                </div>
                <p className="text-[11px] text-muted-foreground">Snapshot comparison (main analysis in Donations CRM)</p>
              </div>

              {/* Simplified Timeframe Selector: This Week & This Month ONLY */}
              <div className="flex items-center gap-1 bg-muted/60 p-1 rounded-xl border border-border/50 text-xs">
                <button
                  onClick={() => setSelectedTimeframe("week")}
                  className={cn(
                    "px-3 py-1 rounded-lg font-semibold text-[11px] transition-all",
                    selectedTimeframe === "week"
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  This Week
                </button>
                <button
                  onClick={() => setSelectedTimeframe("month")}
                  className={cn(
                    "px-3 py-1 rounded-lg font-semibold text-[11px] transition-all",
                    selectedTimeframe === "month"
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  This Month
                </button>
              </div>
            </div>

            {/* Premium Chart Container — flex-1 grows to fill the card, killing the dead space at the bottom */}
            <div className="flex-1 min-h-[200px] w-full mt-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={currentTrendDataset} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="trendGradPrimary" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.45}/>
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} 
                    dy={6} 
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} 
                    tickFormatter={(val) => val >= 1000 ? `$${val/1000}k` : `$${val}`} 
                  />
                  <Tooltip 
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-card/95 backdrop-blur-xl border border-border/80 p-3 rounded-2xl shadow-xl text-xs space-y-1">
                            <p className="font-bold text-foreground">{label}</p>
                            <p className="text-primary font-extrabold text-sm">{formatEtb(payload[0].value as number)}</p>
                            <div className="flex items-center gap-2 text-[10px] text-muted-foreground pt-1 border-t border-border/40">
                              <span>Monetary: {formatEtb(payload[0].payload.monetary)}</span>
                              <span>• In-Kind: {formatEtb(payload[0].payload.inKind)}</span>
                            </div>
                          </div>
                        );
                      }
                      return null;
                    }}
                    cursor={{ stroke: 'hsl(var(--primary))', strokeWidth: 1.5, strokeDasharray: '4 4' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="amount" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={3} 
                    fillOpacity={1} 
                    fill="url(#trendGradPrimary)" 
                    activeDot={{ r: 6, strokeWidth: 2, stroke: '#fff', fill: 'hsl(var(--primary))' }} 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-3 pt-3 border-t border-border/40 flex items-center justify-between text-xs">
              <span className="text-muted-foreground text-[11px]">
                Monetary: <strong className="text-foreground">{trendMeta.monetaryPct}%</strong> | In-Kind: <strong className="text-foreground">{trendMeta.inKindPct}%</strong>
              </span>
              <button 
                onClick={() => navigate("/dashboard/reports")}
                className="font-bold text-primary hover:underline text-[11px] flex items-center gap-1"
              >
                Deep Analytics &rarr;
              </button>
            </div>
          </div>
        )}

        {/* ── ITEM 3: CRITICAL ATTENTION / URGENT AID ── */}
        {(activeTab === "all" || activeTab === "urgent") && (
          <div className={cn(
            "bento-item md:col-span-6 bg-gradient-to-b from-rose-500/10 via-card to-card rounded-[2rem] p-5 sm:p-6 border border-rose-500/25 shadow-sm relative overflow-hidden flex flex-col justify-between group transition-all duration-300 hover:shadow-md",
            isFiltered ? "lg:col-span-12" : "lg:col-span-4"
          )}>
            <div className="absolute top-0 right-0 w-36 h-36 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />
            
            <div>
              <div className="flex items-center justify-between mb-4 relative z-10">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-rose-500/20 flex items-center justify-center text-rose-500 shadow-sm">
                    <ShieldAlert className="w-5 h-5 animate-pulse" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-rose-600 dark:text-rose-400 tracking-tight">Critical Cases</h2>
                    <p className="text-[11px] text-muted-foreground">Immediate family dispatch</p>
                  </div>
                </div>
                <span className="text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full bg-rose-500/20 text-rose-600 dark:text-rose-300">
                  {urgentFamilies.length} Cases
                </span>
              </div>

              <div className="space-y-2.5 relative z-10">
                {urgentFamilies.length > 0 ? (
                  urgentFamilies.map((fam: UrgentFamily, i: number) => (
                    <div 
                      key={fam._id || fam.id || i} 
                      role="button"
                      tabIndex={0}
                      onClick={() => navigate(`/dashboard/families/${fam._id || fam.id}`)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          navigate(`/dashboard/families/${fam._id || fam.id}`);
                        }
                      }}
                      className="group/card bg-card/80 backdrop-blur-md border border-border/60 p-3 rounded-2xl hover:bg-card hover:border-rose-500/40 hover:shadow-md transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-rose-500/60 outline-offset-2"
                    >
                      <div className="flex justify-between items-start mb-1">
                        <h3 className="font-bold text-xs sm:text-sm group-hover/card:text-rose-500 transition-colors text-foreground">
                          {fam.familyName || `Urgent Case #${i + 1}`}
                        </h3>
                        <span className={cn(
                          "text-[9px] uppercase font-black tracking-wider px-2 py-0.5 rounded-full",
                          fam.urgencyLevel === "critical"
                            ? "bg-rose-500/15 text-rose-500"
                            : "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                        )}>
                          {fam.urgencyLevel === "critical" ? "Immediate" : "High"}
                        </span>
                      </div>
                      <p className="text-[11px] text-muted-foreground line-clamp-1">
                        {fam.familyHead ? `${fam.familyHead} • ` : ""}{fam.notes || (fam.membersCount ? `${fam.membersCount} members` : "Awaiting urgent financial aid intervention.")}
                      </p>
                    </div>
                  ))
                ) : (
                  <div className="flex flex-col items-center justify-center py-6 text-center space-y-2 opacity-80">
                    <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center">
                      <Heart className="w-4 h-4 text-emerald-500" />
                    </div>
                    <p className="text-xs font-bold text-foreground">All cases assigned!</p>
                  </div>
                )}
              </div>
            </div>

            <Button 
              onClick={() => navigate("/dashboard/families?urgency=critical")}
              className="mt-4 w-full rounded-2xl text-xs font-bold bg-rose-500 hover:bg-rose-600 text-white shadow-md active:scale-95 transition-all"
            >
              Review Critical Families
            </Button>
          </div>
        )}

        {/* ── ITEM 4: ACTIVE CAMPAIGNS ── */}
        {(activeTab === "all" || activeTab === "analytics") && (
          <div className={cn(
            "bento-item md:col-span-6 bg-card rounded-[2rem] p-5 sm:p-6 border border-border/70 shadow-sm relative overflow-hidden flex flex-col justify-between group transition-all duration-300 hover:border-border",
            isFiltered ? "lg:col-span-5" : "lg:col-span-4"
          )}>
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-accent/15 flex items-center justify-center text-accent">
                    <Target className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-foreground tracking-tight">Active Campaigns</h2>
                    <p className="text-[11px] text-muted-foreground">Community fundraising drives</p>
                  </div>
                </div>
                <ExpandingViewAll title="All Campaigns" description="Every active fundraising drive">
                  <div className="space-y-3">
                    {eventsExp.length > 0 ? (
                      eventsExp.map((event: any, i: number) => {
                        const target = event.targetAmount || 10000;
                        const collected = event.collectedAmount || 0;
                        const percent = target ? Math.min(Math.round((collected / target) * 100), 100) : 0;
                        return (
                          <div key={event._id || i} role="button" tabIndex={0} onClick={() => navigate(`/dashboard/events/${event._id || event.id}`)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); navigate(`/dashboard/events/${event._id || event.id}`); } }} className="p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-primary/60 outline-offset-2">
                            <h3 className="font-medium text-foreground mb-1 line-clamp-1">{event.title || `Campaign Drive #${i + 1}`}</h3>
                            <div className="flex items-center justify-between text-sm text-muted-foreground mb-2">
                              <span className="capitalize">{event.eventType?.replace("_", " ") || "Community Aid"}</span>
                              <span className="font-semibold text-foreground">${collected.toLocaleString()} / ${target.toLocaleString()}</span>
                            </div>
                            <div className="relative h-2 w-full bg-muted rounded-full overflow-hidden">
                              <div className="absolute top-0 left-0 h-full bg-gradient-to-r from-primary to-accent rounded-full" style={{ width: `${percent}%` }} />
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <p className="text-sm text-muted-foreground text-center py-4">No active campaigns.</p>
                    )}
                  </div>
                </ExpandingViewAll>
              </div>

              <div className="space-y-3">
                {events.slice(0,3).map((event: any, i: number) => {
                  const target = event.targetAmount || 10000;
                  const collected = event.collectedAmount || 4200;
                  const percent = Math.min(Math.round((collected / target) * 100), 100);
                  
                  return (
                    <div key={event._id || i} role="button" tabIndex={0} onClick={() => navigate(`/dashboard/events/${event._id || event.id}`)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); navigate(`/dashboard/events/${event._id || event.id}`); } }} className="space-y-1.5 p-3 rounded-2xl bg-muted/30 border border-border/40 hover:border-primary/30 hover:bg-muted/40 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-primary/60 outline-offset-2">
                      <div className="flex justify-between items-end">
                        <div>
                          <h3 className="text-xs font-bold text-foreground line-clamp-1">{event.title || `Campaign Drive #${i+1}`}</h3>
                          <p className="text-[10px] text-muted-foreground capitalize font-medium">{event.eventType?.replace("_", " ") || "Community Aid"}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs font-black text-foreground">${collected.toLocaleString()}</p>
                          <p className="text-[9px] text-muted-foreground font-semibold">Goal ${target.toLocaleString()}</p>
                        </div>
                      </div>
                      
                      <div className="relative h-2 w-full bg-muted rounded-full overflow-hidden">
                        <div 
                          className="absolute top-0 left-0 h-full bg-gradient-to-r from-primary to-accent rounded-full transition-all duration-1000 ease-out"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-border/40 flex items-center justify-between text-xs">
              <span className="text-muted-foreground text-[11px]">3 active campaigns</span>
              <button 
                onClick={() => navigate("/dashboard/campaigns")}
                className="font-bold text-primary hover:underline text-[11px]"
              >
                Launch Drive &rarr;
              </button>
            </div>
          </div>
        )}

        {/* ── ITEM 5: LIVE ACTIVITY STREAM ── */}
        {(activeTab === "all" || activeTab === "feed") && (
          <div ref={feedScopeRef} data-swipe-scope="feed" className={cn(
            "bento-item md:col-span-6 bg-card rounded-[2rem] p-5 sm:p-6 border border-border/70 shadow-sm relative overflow-hidden group transition-all duration-300 hover:border-border",
            isFiltered ? "lg:col-span-12" : "lg:col-span-4"
          )}>
            <div className="mb-4 relative z-10">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                    <Activity className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-foreground tracking-tight">Live Feed</h2>
                    <p className="text-[11px] text-muted-foreground">System notifications</p>
                  </div>
                  <ExpandingViewAll title="All Activity" description="Complete system activity stream">
                    <div className="space-y-3">
                      {recentActivitiesExp.length > 0 ? (
                        recentActivitiesExp.map((act: any, i: number) => (
                          <div key={act.id || i} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors">
                            <div className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0" />
                            <div className="flex-1">
                              <p className="text-foreground text-sm">{act.description}</p>
                              <p className="text-muted-foreground text-xs mt-1">{new Date(act.timestamp).toLocaleString()}</p>
                            </div>
                          </div>
                        ))
                      ) : (
                        <p className="text-sm text-muted-foreground text-center py-4">No recent activity.</p>
                      )}
                    </div>
                  </ExpandingViewAll>
                </div>
              </div>

              {/* Filter Pills — swipe left/right to cycle on touch devices */}
              <div className="flex items-center gap-1 bg-muted/60 p-1 rounded-xl text-[10px] w-fit mt-3">
                {(["all", "donations", "families", "donors"] as const).map((f) => (
                  <button
                    key={f}
                    onClick={() => setActivityFilter(f)}
                    className={cn(
                      "px-2 py-0.5 rounded-lg font-medium transition-all min-h-6 min-w-9",
                      activityFilter === f ? "bg-background text-foreground shadow-sm" : "text-muted-foreground"
                    )}
                  >
                    {f[0].toUpperCase() + f.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* old: scroll broke with lenis — added data-lenis-prevent */}
            <div className={cn(
              "space-y-2 relative z-10 max-h-[260px] overflow-y-auto pr-1 scrollbar-thin",
              isFiltered && "lg:max-h-[520px]"
            )} data-lenis-prevent>
              {filteredActivities.length > 0 ? (
                filteredActivities.map((act: any, i: number) => (
                  <div key={i} className="flex gap-3 relative py-1.5 group/act">
                    <div className="relative mt-1 shrink-0">
                      <div className="w-5 h-5 rounded-full bg-background border-2 border-primary/40 flex items-center justify-center">
                        <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                      </div>
                    </div>

                    <div className="flex-1 bg-muted/30 group-hover/act:bg-muted/70 p-2.5 rounded-xl transition-colors border border-transparent">
                      <p className="text-xs text-foreground/90 font-medium leading-snug">{act.description || "System update recorded"}</p>
                      <p className="text-[9px] text-muted-foreground mt-0.5 font-semibold">
                        {act.timestamp ? new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "Just now"}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-6 text-center text-xs text-muted-foreground">
                  No recent activity.
                </div>
              )}
            </div>
          </div>
        )}

      </div>

      {/* ── REDESIGNED INTUITIVE FLOATING MOBILE DOCK ── */}
      {/* Native app tab bar style with intuitive icons, labels, & glowing CTA */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-1rem)] max-w-md bg-card/90 backdrop-blur-2xl border border-white/20 dark:border-white/10 rounded-full shadow-[0_12px_40px_rgba(0,0,0,0.3)] p-1.5 flex items-center justify-between sm:hidden">
        
        {/* Dock Item 1: Overview */}
        <button
          onClick={() => {
            setActiveTab("all");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className={cn(
            "flex flex-col items-center justify-center gap-0.5 min-h-12 min-w-16 text-[10px] font-bold px-3 py-2 rounded-full transition-all",
            activeTab === "all"
              ? "bg-primary/15 text-primary"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <LayoutGrid className="w-4 h-4" />
          <span>Overview</span>
        </button>

        {/* Dock Item 2: Donor Intelligence */}
        <button
          onClick={() => {
            setActiveTab("donors");
          }}
          className={cn(
            "flex flex-col items-center justify-center gap-0.5 min-h-12 min-w-16 text-[10px] font-bold px-3 py-2 rounded-full transition-all",
            activeTab === "donors"
              ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Crown className="w-4 h-4 text-amber-500" />
          <span>Donors</span>
        </button>

        {/* Dock Item 3: Urgent Cases */}
        <button
          onClick={() => {
            setActiveTab("urgent");
          }}
          className={cn(
            "flex flex-col items-center justify-center gap-0.5 min-h-12 min-w-16 text-[10px] font-bold px-3 py-2 rounded-full transition-all",
            activeTab === "urgent"
              ? "bg-rose-500/15 text-rose-500"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <ShieldAlert className="w-4 h-4 text-rose-500" />
          <span>Urgent</span>
        </button>

        {/* Dock Item 4: Donate CTA */}
        <button
          onClick={() => navigate(donateUrl)}
          className="flex items-center justify-center min-h-12 gap-1.5 text-[11px] font-extrabold bg-gradient-to-r from-primary to-accent text-primary-foreground px-4 py-2 rounded-full shadow-lg shadow-primary/25 active:scale-95 transition-all"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Donate</span>
        </button>

      </div>

    </div>
  );
};

export default Dashboard3;
 