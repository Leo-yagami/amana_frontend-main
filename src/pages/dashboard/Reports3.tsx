import { useMemo, useState, useRef, useLayoutEffect, useEffect, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import {
  Users, TrendingUp, TrendingDown, DollarSign, Calendar,
  Activity, Heart, AlertTriangle, ChevronRight,
  RotateCcw, RefreshCw, Zap, Package, ShieldCheck,
  Clock, Star,
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip as ReTooltip,
  ResponsiveContainer, CartesianGrid,
} from "recharts";
import { dashboardApi } from "@/services/api.service";
import AnalyticsDonutChart from "@/components/charts/AnalyticsDonutChart";
import gsap from "gsap";

// ─── Types ────────────────────────────────────────────────────────────────────

type RangeType = "month" | "3m" | "6m" | "1y";

const RANGE_OPTIONS: { value: RangeType; label: string; api: string }[] = [
  { value: "month", label: "This Month", api: "month" },
  { value: "3m",    label: "3 Months",   api: "3m" },
  { value: "6m",    label: "6 Months",   api: "6m" },
  { value: "1y",    label: "1 Year",     api: "1y" },
];

// const CACHE_KEY = "reports3_cache_v1";
const CACHE_KEY = "reports3_cache_v2";
const SEEN_KEY  = "reports3_seen";
const RANGES: RangeType[] = ["month", "3m", "6m", "1y"];

const readCache = (): Partial<Record<RangeType, any>> => {
  try { return JSON.parse(localStorage.getItem(CACHE_KEY) ?? "{}"); }
  catch { return {}; }
};
const writeCache = (d: Partial<Record<RangeType, any>>) => {
  try { localStorage.setItem(CACHE_KEY, JSON.stringify(d)); } catch {}
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

const fmtCurrency = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "ETB", maximumFractionDigits: 0 }).format(n);

const fmtDate = (d: string) => {
  const dt = new Date(d);
  const diff = Date.now() - dt.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return dt.toLocaleDateString("en-US", { month: "short", day: "numeric" });
};

const urgencyColors: Record<string, string> = {
  critical: "#EF4444",
  high:     "#F97316",
  medium:   "#EAB308",
  low:      "#22C55E",
};

const urgencyOrder = ["critical", "high", "medium", "low"];

// ─── Section label ────────────────────────────────────────────────────────────

const SectionLabel = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <div className={cn("flex items-center gap-3 mb-6", className)}>
    <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground/50 whitespace-nowrap">
      {children}
    </span>
    <div className="flex-1 h-px bg-border/25" />
  </div>
);

// ─── Count-up hook ────────────────────────────────────────────────────────────

// const useCountUp = (target: number, enabled: boolean, decimals = 0) => {
//   const ref = useRef<HTMLSpanElement>(null);
//   const tween = useRef<gsap.core.Tween | null>(null);

//   useEffect(() => {
//     if (!enabled || !ref.current) return;
//     const obj = { val: 0 };
//     tween.current = gsap.to(obj, {
//       val: target,
//       duration: 1.4,
//       ease: "power2.out",
//       onUpdate: () => {
//         if (ref.current) {
//           ref.current.textContent = decimals > 0
//             ? obj.val.toFixed(decimals)
//             : Math.round(obj.val).toLocaleString();
//         }
//       },
//     });
//     return () => { tween.current?.kill(); };
//   }, [target, enabled, decimals]);

//   return ref;
// };

// // ─── KPI chip ─────────────────────────────────────────────────────────────────

// const KpiChip = ({
//   label, value, subValue, icon: Icon, accent, change, prefix = "", suffix = "", animate,
// }: {
//   label: string;
//   value: number | string;
//   subValue?: string;
//   icon: typeof Users;
//   accent: string;
//   change?: number;
//   prefix?: string;
//   suffix?: string;
//   animate: boolean;
// }) => {
//   const numericValue = typeof value === "number" ? value : 0;
//   const isString = typeof value === "string";
//   const countRef = useCountUp(numericValue, animate && !isString);

//   return (
//     <div className="kpi-chip bg-background/25 border border-border/20 rounded-2xl p-4 xl:p-5 flex flex-col gap-3 min-w-0">
//       <div className="flex items-center justify-between gap-2">
//         <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center shrink-0", accent)}>
//           <Icon className="w-4 h-4" />
//         </div>
//         {change !== undefined && (
//           <span className={cn(
//             "inline-flex items-center gap-0.5 text-[10px] font-bold px-2 py-0.5 rounded-full border uppercase tracking-wide",
//             change >= 0
//               ? "text-emerald-400 bg-emerald-400/10 border-emerald-400/20"
//               : "text-rose-400 bg-rose-400/10 border-rose-400/20",
//           )}>
//             {change >= 0 ? <TrendingUp className="w-2.5 h-2.5" /> : <TrendingDown className="w-2.5 h-2.5" />}
//             {Math.abs(change)}%
//           </span>
//         )}
//       </div>
//       <div>
//         <p className="text-2xl xl:text-3xl font-bold leading-none">
//           {prefix}
//           {isString ? value : <span ref={countRef}>0</span>}
//           {suffix}
//         </p>
//         <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground/50 mt-1.5">{label}</p>
//         {subValue && <p className="text-xs text-muted-foreground/50 mt-0.5">{subValue}</p>}
//       </div>
//     </div>
//   );
// };

// ─── Tweened number ───────────────────────────────────────────────────────────
// First paint shows the real value (no zero start). Later changes tween from the
// value on screen, so switching ranges glides instead of restarting from 0.

// const fmtNum = (n: number) => Math.round(n).toLocaleString();
const fmtNum = (n: number) => {
  const r = Math.round(n);
  if (r >= 1_000_000) return `${Number((r / 1_000_000).toFixed(2))}M`; // 1.09M, 2M
  return r.toLocaleString();
};

const useTweenedNumber = (target: number | undefined) => {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef<number | null>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (target == null) { shown.current = null; return; }
    if (!el) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const from = shown.current;
    if (from == null || reduced || from === target) {
      el.textContent = fmtNum(target);
      shown.current = target;
      return;
    }

    const obj = { v: from };
    const tw = gsap.to(obj, {
      v: target,
      duration: 0.28,
      ease: "power3.out",
      onUpdate: () => { shown.current = obj.v; el.textContent = fmtNum(obj.v); },
      onComplete: () => { shown.current = target; el.textContent = fmtNum(target); },
    });
    return () => { tw.kill(); };
  }, [target]);

  return ref;
};

// ─── KPI chip ─────────────────────────────────────────────────────────────────

const KpiChip = ({
  label, value, subValue, icon: Icon, accent, change, withChange = false, prefix = "", loading,
}: {
  label: string;
  value: number | undefined;
  subValue?: string;
  icon: typeof Users;
  accent: string;
  change?: number;
  withChange?: boolean; // this card has a badge, so reserve space for it while loading
  prefix?: string;
  loading: boolean;
}) => {
  const countRef = useTweenedNumber(loading ? undefined : value);

  return (
    <div className="kpi-chip bg-background/25 border border-border/20 rounded-2xl p-4 xl:p-5 flex flex-col gap-3 min-w-0">
      <div className="flex items-center justify-between gap-2">
        <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center shrink-0", accent)}>
          <Icon className="w-4 h-4" />
        </div>
        {loading && withChange ? (
          <Skeleton className="h-[22px] w-12 rounded-full" />
        ) : change !== undefined ? (
          <span className={cn(
            "inline-flex items-center gap-0.5 text-[10px] font-bold px-2 py-0.5 rounded-full border uppercase tracking-wide tabular-nums",
            change >= 0
              ? "text-emerald-400 bg-emerald-400/10 border-emerald-400/20"
              : "text-rose-400 bg-rose-400/10 border-rose-400/20",
          )}>
            {change >= 0 ? <TrendingUp className="w-2.5 h-2.5" /> : <TrendingDown className="w-2.5 h-2.5" />}
            {Math.abs(change)}%
          </span>
        ) : null}
      </div>
      {/* <div>
        {loading ? (
          <Skeleton className="h-6 xl:h-[30px] w-24" />
        ) : (
          <p className="text-2xl xl:text-3xl font-bold leading-none">
            {prefix}<span ref={countRef} />
          </p>
        )}
        <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground/50 mt-1.5">{label}</p>
        {subValue && <p className="text-xs text-muted-foreground/50 mt-0.5 tabular-nums">{subValue}</p>}
      </div> */}
      <div>
        {/* container query scoped to the number only, so the captions are unaffected */}
        <div className="w-full min-w-0 [container-type:inline-size]">
          {/* skeleton height = text line height (leading-none), so nothing shifts */}
          {loading ? (
            <Skeleton className="h-[22px] xl:h-[30px] w-24" />
          ) : (
            <p
              className="font-bold leading-none whitespace-nowrap tabular-nums text-[clamp(1.125rem,13cqw,1.875rem)]"
              title={value != null ? `${prefix}${Math.round(value).toLocaleString()}` : undefined}
            >
              {prefix}<span ref={countRef} />
            </p>
          )}
        </div>
        <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground/50 mt-1.5">{label}</p>
        {subValue && <p className="text-xs text-muted-foreground/50 mt-0.5 tabular-nums">{subValue}</p>}
      </div>
    </div>
  );
};

// ─── Custom Recharts tooltip ──────────────────────────────────────────────────

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-background/95 backdrop-blur-xl border border-border/20 rounded-2xl px-4 py-3 shadow-xl">
      <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground/50 mb-1">{label}</p>
      <p className="text-lg font-bold tabular-nums">{fmtCurrency(payload[0]?.value || 0)}</p>
    </div>
  );
};

// ─── Horizontal bar segment (urgency/classification) ─────────────────────────

const SegmentBar = ({ items, animate }: { items: { label: string; value: number; color: string }[]; animate: boolean }) => {
  const total = items.reduce((s, i) => s + i.value, 0) || 1;
  return (
    <div className="space-y-3">
      <div className="flex h-2.5 rounded-full overflow-hidden gap-px">
        {items.map((item) => (
          <div
            key={item.label}
            className={cn(
              "h-full rounded-full overflow-hidden",
              item.value > 0 && "min-w-[4px]",
            )}
            style={{ width: `${(item.value / total) * 100}%` }}
          >
            <div
              className="h-full w-full rounded-full origin-left rtl:origin-right transition-transform duration-[260ms] ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
              style={{
                backgroundColor: item.color,
                transform: animate ? "scaleX(1)" : "scaleX(0)",
              }}
            />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-2">
        {items.map((item) => (
          <div key={item.label} className="flex items-center gap-2 min-w-0">
            <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
            <span className="text-xs text-muted-foreground/70 truncate">{item.label}</span>
            <span className="text-xs font-semibold ml-auto tabular-nums">{Math.round((item.value / total) * 100)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
};

// ─── Activity item ────────────────────────────────────────────────────────────

const ACTIVITY_ICONS: Record<string, { icon: typeof Activity; cls: string }> = {
  donation: { icon: DollarSign, cls: "text-[#059669] bg-[#059669]/10" },
  family:   { icon: Users,      cls: "text-[#6366F1] bg-[#6366F1]/10" },
  event:    { icon: Calendar,   cls: "text-[#EC4899] bg-[#EC4899]/10" },
  donor:    { icon: Star,       cls: "text-[#F59E0B] bg-[#F59E0B]/10" },
  default:  { icon: Activity,   cls: "text-muted-foreground/50 bg-muted/20" },
};

// ─── Trend Data Formatter ───────────────────────────────────────────────────

export function formatDonationTrendData(
  monthlyTrends?: { labels?: string[]; values?: number[] } | null,
  range?: RangeType
): { label: string; amount: number }[] {
  if (!monthlyTrends) return [];
  const labels: string[] = monthlyTrends.labels ?? [];
  const values: number[] = monthlyTrends.values ?? [];
  if (!values.length && !labels.length) return [];

  // Non-month ranges (3m, 6m, 1y) retain their standard labels
  if (range !== "month") {
    return labels.map((l, i) => ({ label: l, amount: values[i] ?? 0 }));
  }

  // Month range: format into standard 4-week structure
  // Case A: Backend already supplies weekly buckets (<= 6 points)
  if (values.length <= 6) {
    return values.map((val, i) => {
      const orig = labels[i];
      const label = orig && /week\s*\d+/i.test(orig) ? orig : `Week ${i + 1}`;
      return { label, amount: val ?? 0 };
    });
  }

  // Case B: Daily data points (28-35 days): 4 weekly buckets
  const totalPoints = values.length;
  if (totalPoints >= 28 && totalPoints <= 35) {
    const w1 = values.slice(0, 7).reduce((s, v) => s + (v || 0), 0);
    const w2 = values.slice(7, 14).reduce((s, v) => s + (v || 0), 0);
    const w3 = values.slice(14, 21).reduce((s, v) => s + (v || 0), 0);
    const w4 = values.slice(21).reduce((s, v) => s + (v || 0), 0);
    return [
      { label: "Week 1", amount: w1 },
      { label: "Week 2", amount: w2 },
      { label: "Week 3", amount: w3 },
      { label: "Week 4", amount: w4 },
    ];
  }

  // Case C: Fallback arbitrary daily data: chunk into 4 equal buckets
  const chunkSize = Math.ceil(totalPoints / 4);
  const buckets: { label: string; amount: number }[] = [];
  for (let i = 0; i < 4; i++) {
    const slice = values.slice(i * chunkSize, (i + 1) * chunkSize);
    buckets.push({
      label: `Week ${i + 1}`,
      amount: slice.reduce((s, v) => s + (v || 0), 0),
    });
  }
  return buckets;
}

// ─── Viewport-aware bar reveal (handles <main> scroller & reduced motion) ─────

const useBarReveal = (ready: boolean) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(() =>
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  useEffect(() => {
    if (visible || !ready) return;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }

    const scrollRoot = el.closest("main") as Element | null;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { root: scrollRoot, threshold: 0.05 },
    );
    observer.observe(el);

    const raf = requestAnimationFrame(() => {
      const rootBottom = scrollRoot
        ? scrollRoot.getBoundingClientRect().bottom
        : window.innerHeight;
      if (el.getBoundingClientRect().top <= rootBottom + 40) {
        setVisible(true);
        observer.disconnect();
      }
    });

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [visible, ready]);

  return { ref, visible };
};

// ─── Main component ───────────────────────────────────────────────────────────

const Reports3 = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [range, setRange] = useState<RangeType>("6m");
  const [isFetchingManual, setIsFetchingManual] = useState(false);

  const pageRef        = useRef<HTMLDivElement>(null);
  const headerRef      = useRef<HTMLDivElement>(null);
  const kpiRef         = useRef<HTMLDivElement>(null);
  const trendRef       = useRef<HTMLDivElement>(null);
  const hasAnimatedRef = useRef(false);

  const hasSeenBefore = sessionStorage.getItem(SEEN_KEY) === "1";
  const cachedData    = useMemo(readCache, []);

  // ── Queries ────────────────────────────────────────────────────────────────

  const analyticsQueries = useQueries({
    queries: RANGES.map((r) => ({
      queryKey: ["dashboard", "analytics3", r],
      queryFn: async () => {
        const res = await dashboardApi.getAnalytics({ range: r } as any);
        return (res.data?.analytics ?? res.data) as any;
      },
      initialData: cachedData[r],
      staleTime: 5 * 60 * 1000,
      gcTime:    30 * 60 * 1000,
      refetchOnWindowFocus: false,
    })),
  });

  const { data: overview, isLoading: overviewLoading } = useQuery({
    queryKey: ["dashboard", "overview3"],
    queryFn: async () => { const r = await dashboardApi.getOverview(); return r.data; },
    staleTime: 5 * 60 * 1000,
    gcTime:    30 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  const { data: topDonors } = useQuery({
    queryKey: ["dashboard", "topDonors3"],
    queryFn: async () => { const r = await dashboardApi.getTopDonors({ limit: 8 }); return r.data; },
    staleTime: 5 * 60 * 1000,
    gcTime:    30 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  const { data: urgentFamilies } = useQuery({
    queryKey: ["dashboard", "urgentFamilies3"],
    queryFn: async () => { const r = await dashboardApi.getUrgentFamilies({ limit: 6 }); return r.data; },
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  const { data: recentActivities } = useQuery({
    queryKey: ["dashboard", "recentActivities3"],
    queryFn: async () => { const r = await dashboardApi.getRecentActivities({ limit: 10 }); return r.data; },
    staleTime: 2 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  // Persist cache
  useEffect(() => {
    const fresh = RANGES.reduce((acc, r, idx) => {
      const d = analyticsQueries[idx].data;
      if (d) acc[r] = d;
      return acc;
    }, {} as any);
    if (Object.keys(fresh).length > 0) {
      writeCache({ ...cachedData, ...fresh });
      sessionStorage.setItem(SEEN_KEY, "1");
    }
  }, [analyticsQueries.map(q => q.data).join(",")]);

  // Force refetch month on select
  useEffect(() => {
    if (range === "month") {
      queryClient.invalidateQueries({ queryKey: ["dashboard", "analytics3", "month"], refetchType: "active" });
    }
  }, [range, queryClient]);

  const analyticsByRange = useMemo(() =>
    RANGES.reduce((acc, r, idx) => {
      acc[r] = analyticsQueries[idx].data;
      return acc;
    }, {} as Record<RangeType, any | undefined>),
    [analyticsQueries.map(q => q.data).join(",")],
  );

  const analytics = analyticsByRange[range];
  const isLoading = !hasSeenBefore && analyticsQueries.every(q => q.isLoading) && overviewLoading;
  const isFetching = analyticsQueries.some(q => q.isFetching);

  // Derived values
  const trendData = useMemo(() => {
    return formatDonationTrendData(analytics?.monthlyTrends, range);
  }, [analytics, range]);

  const urgencyItems = useMemo(() => {
    const raw: any[] = analytics?.urgencyLevels ?? [];
    return urgencyOrder
      .map(u => raw.find(i => i.label?.toLowerCase() === u))
      .filter(Boolean)
      .map(i => ({ label: i.label, value: i.value, color: urgencyColors[i.label.toLowerCase()] || "#6B7280" }));
  }, [analytics]);

  const donorSourceItems = analytics?.donationSources ?? [];
  const eventTypeItems   = analytics?.eventTypes ?? [];

  const stats = analytics?.stats;
  const pending = !analytics; // selected range hasn't loaded yet
  const rangeLabel = RANGE_OPTIONS.find((o) => o.value === range)?.label.toLowerCase() ?? "";

  // Prefer the backend total; otherwise the chart's own sum, which is always range-scoped.
  const raised: number | undefined =
    stats?.donations?.total ?? (analytics ? trendData.reduce((s, p) => s + p.amount, 0) : undefined);

  // Backend additions: stats.donors / stats.avgDonation. Until they ship, fall back to all-time.
  const donorsScoped = stats?.donors?.total != null;
  const avgScoped = stats?.avgDonation?.value != null;

  // Family classifications from overview
  const classifications = overview?.families?.classifications;
  const classItems = useMemo(() => {
    if (!classifications) return [];
    return [
      { label: "Orphan",          value: classifications.orphan ?? 0,           color: "#6366F1" },
      { label: "Disabled/Disease",value: classifications.disabled_disease ?? 0, color: "#EC4899" },
      { label: "Old Age",         value: classifications.old_age ?? 0,          color: "#F59E0B" },
      { label: "Single Mother",   value: classifications.single_mother ?? 0,    color: "#0D9488" },
    ];
  }, [classifications]);

  // Observe SegmentBar cards against the real <main> scroll container (never traps bars at 0%)
  const { ref: urgencyBarRef, visible: urgencyBarsVisible } = useBarReveal(!isLoading && urgencyItems.length > 0);
  const { ref: classBarRef, visible: classBarsVisible } = useBarReveal(!isLoading && classItems.length > 0);

  // Manual refresh
  const handleRefresh = useCallback(async () => {
    setIsFetchingManual(true);
    await Promise.allSettled([
      queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
    ]);
    setTimeout(() => setIsFetchingManual(false), 800);
  }, [queryClient]);

  // ── GSAP Entrance (once per mount, <= 240ms ease-out; never hides scrolled sections)
  useLayoutEffect(() => {
    if (isLoading || hasAnimatedRef.current) return;
    hasAnimatedRef.current = true;

    const targets = [headerRef.current, kpiRef.current, trendRef.current].filter(Boolean);
    if (!targets.length) return;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        targets,
        { opacity: 0, y: 8, scale: 0.99 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.24,
          stagger: 0.035,
          ease: "power3.out",
          force3D: true,
          overwrite: "auto",
          clearProps: "opacity,transform",
        },
      );
    });
    mm.add("(prefers-reduced-motion: reduce)", () => {
      gsap.fromTo(
        targets,
        { opacity: 0 },
        {
          opacity: 1,
          duration: 0.15,
          ease: "power2.out",
          overwrite: "auto",
          clearProps: "opacity",
        },
      );
    });

    return () => mm.revert();
  }, [isLoading]);

  // ── Skeleton ───────────────────────────────────────────────────────────────

  if (isLoading) {
    return (
      <div className="space-y-6 w-full min-w-0 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6 lg:py-8">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-8 w-48 rounded-full" />
            <Skeleton className="h-4 w-72 rounded-full" />
          </div>
          <Skeleton className="h-9 w-32 rounded-xl" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3">
          {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-32 rounded-2xl" />)}
        </div>
        <Skeleton className="h-64 rounded-2xl" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-52 rounded-2xl" />)}
        </div>
      </div>
    );
  }

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <div ref={pageRef} className="relative flex flex-col gap-8 w-full min-w-0 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6 lg:py-8 pb-[calc(4rem+env(safe-area-inset-bottom))]">

      {/* Background atmosphere */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute top-[-8%] right-[-5%] w-[40%] h-[40%] bg-[#6366F1]/8 blur-[160px] rounded-full mix-blend-screen" />
        <div className="absolute bottom-[-10%] left-[-8%] w-[45%] h-[45%] bg-[#EC4899]/7 blur-[150px] rounded-full mix-blend-screen" />
        <div className="absolute top-[45%] left-[25%] w-[28%] h-[28%] bg-[#F59E0B]/5 blur-[130px] rounded-full mix-blend-screen" />
      </div>

      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div ref={headerRef} className="relative z-10 flex flex-col sm:flex-row sm:items-center gap-4 justify-between min-w-0">
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl lg:text-3xl font-bold tracking-tight">
              {t("dashboard.reports2.title", "Reports & Analytics")}
            </h1>
            {(isFetching || isFetchingManual) && (
              <RefreshCw className="w-4 h-4 text-muted-foreground/40 animate-spin shrink-0" aria-label="Refreshing" />
            )}
          </div>
          <p className="text-sm text-muted-foreground/60">
            {t("dashboard.reports2.subtitle", "Organizational intelligence across all domains")}
          </p>
        </div>

        <div className="flex items-center gap-2 min-w-0 max-w-full">
          {/* Range pills (horizontally scrollable on <360px so Refresh never clips) */}
          <div className="flex items-center gap-1 flex-1 sm:flex-initial min-w-0 overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] bg-background/20 border border-border/15 rounded-xl p-1">
            {RANGE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setRange(opt.value)}
                data-active={range === opt.value ? "true" : "false"}
                className={cn(
                  "event-tab-pill whitespace-nowrap shrink-0 px-2.5 sm:px-3 min-h-[34px] py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-wide border border-transparent touch-manipulation select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
                  range === opt.value
                    ? "bg-foreground text-background shadow-sm"
                    : "text-muted-foreground/60",
                )}
                aria-pressed={range === opt.value}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={isFetching || isFetchingManual}
            className="form-btn-cancel group shrink-0 h-10 w-10 sm:h-9 sm:w-9 rounded-xl flex items-center justify-center text-muted-foreground/70 disabled:opacity-40 touch-manipulation select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
            aria-label="Refresh data"
          >
            <RotateCcw
              className={cn(
                "w-3.5 h-3.5 transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:-rotate-45 motion-reduce:transition-none motion-reduce:transform-none",
                (isFetching || isFetchingManual) && "animate-spin",
              )}
            />
          </button>
        </div>
      </div>
      

      {/* ── Hero KPI Row ────────────────────────────────────────────────────── */}
      {/* <div ref={kpiRef} className="relative z-10 grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3">
        <KpiChip
          label="Total Families"
          value={overview?.families?.total ?? 0}
          subValue={`${overview?.families?.verified ?? 0} verified`}
          icon={Users}
          accent="bg-[#6366F1]/15 text-[#6366F1]"
          change={overview?.kpis?.newFamiliesThisMonth}
          animate={kpisVisible}
        />
        <KpiChip
          label="Active Donors"
          value={overview?.donors?.active ?? 0}
          subValue={`of ${(overview?.donors?.total ?? 0).toLocaleString()} total`}
          icon={Heart}
          accent="bg-[#EC4899]/15 text-[#EC4899]"
          change={overview?.kpis?.donorsChange}
          animate={kpisVisible}
        />
        <KpiChip
          label="Total Raised"
          value={overview?.donations?.totalAmount ?? 0}
          icon={TrendingUp}
          accent="bg-[#F59E0B]/15 text-[#F59E0B]"
          change={overview?.kpis?.raisedChange}
          prefix="ETB "
          animate={kpisVisible}
        />
        <KpiChip
          label="Events Run"
          value={overview?.events?.total ?? 0}
          subValue={`${overview?.events?.active ?? 0} active now`}
          icon={Calendar}
          accent="bg-[#0D9488]/15 text-[#0D9488]"
          animate={kpisVisible}
        />
        <KpiChip
          label="Avg Donation"
          value={
            overview?.donations?.avgDonation != null
              ? Math.round(overview.donations.avgDonation)
              : 0
          }
          subValue={overview?.donations?.avgDonation == null ? "backend pending" : undefined}
          icon={DollarSign}
          accent="bg-sky-500/15 text-sky-400"
          prefix="ETB "
          animate={kpisVisible}
        />
      </div> */}
      <div ref={kpiRef} className="relative z-10 grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3">
        <KpiChip
          label="New Families"
          loading={pending}
          withChange
          value={stats?.families?.total ?? 0}
          change={stats?.families?.change}
          subValue={overview ? `${overview.families?.total ?? 0} total · ${overview.families?.verified ?? 0} verified` : undefined}
          icon={Users}
          accent="bg-[#6366F1]/15 text-[#6366F1]"
        />
        <KpiChip
          label="Active Donors"
          loading={donorsScoped ? pending : overviewLoading || !overview}
          withChange={donorsScoped}
          value={donorsScoped ? stats.donors.total : overview?.donors?.active ?? 0}
          change={donorsScoped ? stats.donors.change : undefined}
          subValue={`of ${(overview?.donors?.total ?? 0).toLocaleString()} total${donorsScoped ? "" : " · all time"}`}
          icon={Heart}
          accent="bg-[#EC4899]/15 text-[#EC4899]"
        />
        <KpiChip
          label="Total Raised"
          loading={pending}
          withChange
          value={raised}
          change={stats?.donations?.change}
          subValue={rangeLabel}
          // prefix="ETB "
          prefix={"ETB\u00A0"}
          icon={TrendingUp}
          accent="bg-[#F59E0B]/15 text-[#F59E0B]"
        />
        <KpiChip
          label="Events Run"
          loading={pending}
          withChange
          value={stats?.events?.total ?? 0}
          change={stats?.events?.change}
          subValue={`${overview?.events?.active ?? 0} active now`}
          icon={Calendar}
          accent="bg-[#0D9488]/15 text-[#0D9488]"
        />
        <KpiChip
          label="Avg Donation"
          loading={avgScoped ? pending : overviewLoading || !overview}
          withChange={avgScoped}
          value={avgScoped ? Math.round(stats.avgDonation.value) : Math.round(overview?.donations?.avgDonation ?? 0)}
          change={avgScoped ? stats.avgDonation.change : undefined}
          subValue={avgScoped ? rangeLabel : "all time"}
          // prefix="ETB "
          prefix={"ETB\u00A0"}
          icon={DollarSign}
          accent="bg-sky-500/15 text-sky-400"
        />
      </div>

      {/* ── Donation Trend Chart ────────────────────────────────────────────── */}
      <div ref={trendRef} className="relative z-10 min-w-0">
        <SectionLabel>Donation Trend</SectionLabel>
        <div className="bg-background/20 border border-border/15 rounded-2xl p-4 sm:p-5 min-w-0 overflow-hidden">
          {trendData.length > 0 ? (
            <div className="h-56 sm:h-64 min-w-0" data-lenis-prevent>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%"   stopColor="#6366F1" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="#6366F1" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 11, fill: "rgba(148,163,184,0.6)" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 10, style: { fontSize: "10px" }, fill: "rgba(148,163,184,0.5)" }}
                    axisLine={false}
                    tickLine={false}
                    tickSize={0}
                    tickMargin={6}
                    tickFormatter={(v) =>
                      v >= 1_000_000
                        ? `ETB\u00A0${Number((v / 1_000_000).toFixed(1))}M`
                        : v >= 1000
                          ? `ETB\u00A0${(v / 1000).toFixed(0)}k`
                          : `ETB\u00A0${v}`
                    }
                    width={54}
                  />
                  <ReTooltip content={<CustomTooltip />} cursor={{ stroke: "rgba(99,102,241,0.15)", strokeWidth: 1 }} />
                  <Area
                    type="monotone"
                    dataKey="amount"
                    stroke="#6366F1"
                    strokeWidth={2}
                    fill="url(#areaGrad)"
                    dot={false}
                    activeDot={{ r: 4, fill: "#6366F1", stroke: "#1e1e2e", strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-56 flex items-center justify-center">
              <p className="text-sm text-muted-foreground/40">No trend data for this range</p>
            </div>
          )}
        </div>
      </div>

      {/* ── Breakdown: Urgency + Donor Sources + Event Types ───────────────── */}
      <div className="relative z-10 min-w-0">
        <SectionLabel>Distribution Breakdown</SectionLabel>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

          {/* Family Urgency */}
          <div ref={urgencyBarRef} className="breakdown-card bg-background/20 border border-border/15 rounded-2xl p-5 min-w-0">
            <div className="flex items-center gap-2 mb-4">
              <AlertTriangle className="w-4 h-4 text-[#F97316] shrink-0" />
              <p className="text-sm font-semibold">Family Urgency</p>
              <span className="ml-auto text-xs text-muted-foreground/40 font-mono tabular-nums">{(overview?.families?.urgent ?? 0)} urgent</span>
            </div>
            {urgencyItems.length > 0 ? (
              <SegmentBar items={urgencyItems} animate={urgencyBarsVisible} />
            ) : (
              <div className="h-20 flex items-center justify-center text-xs text-muted-foreground/30">No data</div>
            )}
          </div>

          {/* Donor Sources */}
          <div className="breakdown-card bg-background/20 border border-border/15 rounded-2xl p-5 min-w-0">
            <div className="flex items-center gap-2 mb-4">
              <Users className="w-4 h-4 text-[#EC4899] shrink-0" />
              <p className="text-sm font-semibold">Donor Sources</p>
            </div>
            {donorSourceItems.length > 0 ? (
              <div className="min-h-[176px] flex flex-col" data-lenis-prevent>
                <AnalyticsDonutChart items={donorSourceItems} size={100} />
              </div>
            ) : (
              <div className="h-44 flex items-center justify-center text-xs text-muted-foreground/30">No data</div>
            )}
          </div>

          {/* Event Types */}
          <div className="breakdown-card bg-background/20 border border-border/15 rounded-2xl p-5 min-w-0">
            <div className="flex items-center gap-2 mb-4">
              <Calendar className="w-4 h-4 text-[#6366F1] shrink-0" />
              <p className="text-sm font-semibold">Event Categories</p>
            </div>
            {eventTypeItems.length > 0 ? (
              <div className="min-h-[176px] flex flex-col" data-lenis-prevent>
                <AnalyticsDonutChart items={eventTypeItems} size={100} />
              </div>
            ) : (
              <div className="h-44 flex items-center justify-center text-xs text-muted-foreground/30">No data</div>
            )}
          </div>
        </div>
      </div>

      {/* ── Family Health ───────────────────────────────────────────────────── */}
      <div className="relative z-10 min-w-0">
        <SectionLabel>Family Health</SectionLabel>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
          {[
            { label: "Verified",   value: overview?.families?.verified ?? 0,   cls: "text-emerald-400 bg-emerald-400/10 border-emerald-400/20", icon: ShieldCheck },
            { label: "Pending",    value: overview?.families?.pending ?? 0,     cls: "text-amber-400 bg-amber-400/10 border-amber-400/20",    icon: Clock },
            { label: "Incomplete", value: overview?.families?.incomplete ?? 0,  cls: "text-sky-400 bg-sky-400/10 border-sky-400/20",          icon: Zap },
            { label: "Critical",   value: overview?.families?.critical ?? overview?.families?.urgent ?? 0, cls: "text-rose-400 bg-rose-400/10 border-rose-400/20", icon: AlertTriangle },
          ].map(({ label, value, cls, icon: Icon }) => (
            <div key={label} className={cn("flex items-center gap-3 border rounded-2xl px-4 py-3 min-w-0", cls)}>
              <Icon className="w-4 h-4 shrink-0" />
              <div className="min-w-0">
                <p className="text-xl font-bold leading-none tabular-nums">{value.toLocaleString()}</p>
                <p className="text-[10px] font-bold uppercase tracking-wide mt-0.5 opacity-70 truncate">{label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Classification breakdown */}
        {classItems.length > 0 && (
          <div ref={classBarRef} className="bg-background/20 border border-border/15 rounded-2xl p-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-muted-foreground/50 mb-4">By Classification</p>
            <SegmentBar items={classItems} animate={classBarsVisible} />
          </div>
        )}
      </div>

      {/* ── Donation Velocity ────────────────────────────────────────────────── */}
      <div className="relative z-10">
        <SectionLabel>Donation Velocity</SectionLabel>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            {
              label: "Monetary Received",
              value: fmtCurrency(overview?.donations?.totalAmount ?? 0),
              sub: `${overview?.donations?.receivedCount ?? 0} donations`,
              color: "#059669",
              icon: DollarSign,
            },
            {
              label: "In-Kind Value",
              value: overview?.donations?.inKindAmount != null
                ? fmtCurrency(overview.donations.inKindAmount)
                : "Backend pending",
              sub: `${overview?.donations?.inKindCount ?? 0} donations`,
              color: "#F59E0B",
              icon: Package,
            },
            {
              label: "Recurring Donors",
              value: overview?.donations?.recurringCount != null
                ? overview.donations.recurringCount.toLocaleString()
                : "Backend pending",
              sub: overview?.donors?.retention != null
                ? `${overview.donors.retention}% retention`
                : "retention pending",
              color: "#6366F1",
              icon: Activity,
            },
          ].map(({ label, value, sub, color, icon: Icon }) => (
            <div key={label} className="bg-background/20 border border-border/15 rounded-2xl p-5 flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: `${color}18`, color }}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground/50 mb-1">{label}</p>
                <p className="text-lg font-bold leading-tight break-all tabular-nums">{value}</p>
                <p className="text-xs text-muted-foreground/50 mt-0.5 tabular-nums">{sub}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Top Donors ──────────────────────────────────────────────────────── */}
      {Array.isArray(topDonors) && topDonors.length > 0 && (
        <div className="relative z-10 min-w-0">
          <div className="flex items-center justify-between mb-6">
            <SectionLabel className="mb-0 flex-1">Top Donors</SectionLabel>
            <button
              type="button"
              onClick={() => navigate("/dashboard/donors")}
              className="form-btn-ghost group flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-muted-foreground/70 ml-4 touch-manipulation select-none"
            >
              View all <ChevronRight className="w-3.5 h-3.5 transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-0.5 motion-reduce:transition-none" />
            </button>
          </div>
          <div
            className="flex gap-3 overflow-x-auto pb-2 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
            data-lenis-prevent
          >
            {topDonors.map((donor: any, i: number) => {
              const name = donor.name ?? "Unknown";
              const initials = name.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase();
              const amount = donor.totalAmount ?? donor.totalDonated ?? 0;
              const count = donor.donationCount ?? donor.count ?? 0;
              const detailPath = `/dashboard/donors/${donor._id || donor.id}`;
              return (
                <div
                  key={donor._id || donor.id || i}
                  role="button"
                  tabIndex={0}
                  data-clickable="true"
                  onClick={() => navigate(detailPath)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      navigate(detailPath);
                    }
                  }}
                  className="donor-mini event-interactive-row shrink-0 w-40 bg-background/20 border border-border/15 rounded-2xl p-4 cursor-pointer touch-manipulation select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
                >
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#6366F1]/20 to-[#EC4899]/20 flex items-center justify-center text-sm font-bold mb-3">
                    {initials}
                  </div>
                  <p className="text-sm font-semibold leading-tight truncate">{name}</p>
                  {donor.donorType && (
                    <p className="text-[10px] text-muted-foreground/50 mt-0.5 uppercase tracking-wide">{donor.donorType}</p>
                  )}
                  <p className="text-xs font-mono text-[#F59E0B] mt-2 tabular-nums">{fmtCurrency(amount)}</p>
                  <p className="text-[10px] text-muted-foreground/40 mt-0.5 tabular-nums">{count} donation{count !== 1 ? "s" : ""}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Urgent Families ─────────────────────────────────────────────────── */}
      {Array.isArray(urgentFamilies) && urgentFamilies.length > 0 && (
        <div className="relative z-10 min-w-0">
          <div className="flex items-center justify-between mb-6">
            <SectionLabel className="mb-0 flex-1">Urgent Families</SectionLabel>
            <button
              type="button"
              onClick={() => navigate("/dashboard/families")}
              className="form-btn-ghost group flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-muted-foreground/70 ml-4 touch-manipulation select-none"
            >
              View all <ChevronRight className="w-3.5 h-3.5 transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-0.5 motion-reduce:transition-none" />
            </button>
          </div>
          <div className="bg-background/20 border border-border/15 rounded-2xl divide-y divide-border/10">
            {urgentFamilies.map((fam: any) => {
              const level = (fam.urgencyLevel || "medium").toLowerCase();
              const color = urgencyColors[level] || "#6B7280";
              const detailPath = `/dashboard/families/${fam._id || fam.id}`;
              return (
                <div
                  key={fam._id || fam.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => navigate(detailPath)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      navigate(detailPath);
                    }
                  }}
                  className="family-row event-interactive-row group flex items-center gap-4 px-5 py-3.5 cursor-pointer [@media(hover:hover)_and_(pointer:fine)]:hover:bg-background/30 first:rounded-t-2xl last:rounded-b-2xl touch-manipulation select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
                >
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: color }} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold truncate">{fam.familyName}</p>
                    {fam.familyCode && (
                      <p className="text-[10px] font-mono text-muted-foreground/40">{fam.familyCode}</p>
                    )}
                  </div>
                  <div className="text-right shrink-0">
                    <span
                      className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide"
                      style={{ color, backgroundColor: `${color}18` }}
                    >
                      {fam.urgencyLevel}
                    </span>
                    {fam.monthlyNeed != null && (
                      <p className="text-[10px] text-muted-foreground/40 mt-0.5 tabular-nums">{fmtCurrency(fam.monthlyNeed)}/mo need</p>
                    )}
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/25 transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-0.5 [@media(hover:hover)_and_(pointer:fine)]:group-hover:text-muted-foreground/60 motion-reduce:transition-none shrink-0" />
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Recent Activity ─────────────────────────────────────────────────── */}
      {Array.isArray(recentActivities) && recentActivities.length > 0 && (
        <div className="relative z-10 min-w-0">
          <SectionLabel>Recent Activity</SectionLabel>
          <div className="bg-background/20 border border-border/15 rounded-2xl divide-y divide-border/10">
            {recentActivities.map((act: any, idx: number) => {
              const cfg = ACTIVITY_ICONS[act.type] ?? ACTIVITY_ICONS.default;
              const Icon = cfg.icon;
              return (
                <div key={act.id || act._id || idx} className="activity-item flex items-start gap-4 px-5 py-3.5">
                  <div className={cn("w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5", cfg.cls)}>
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm leading-snug">{act.description}</p>
                    {act.category && (
                      <p className="text-[10px] text-muted-foreground/40 mt-0.5 uppercase tracking-wide">{act.category}</p>
                    )}
                  </div>
                  <p className="text-[10px] text-muted-foreground/40 shrink-0 mt-0.5 tabular-nums">{fmtDate(act.timestamp)}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

    </div>
  );
};

export default Reports3;
