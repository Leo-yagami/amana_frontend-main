// import { useMemo, useRef, useLayoutEffect, useState, useCallback, useEffect } from "react";
// import { useNavigate } from "react-router-dom";
// import {
//   TrendingUp,
//   Activity,
//   Heart,
//   ArrowRight,
//   Sparkles,
//   Target,
//   RefreshCw,
//   PlusCircle,
//   ShieldAlert,
//   Coins,
//   Users,
//   LayoutGrid,
//   Crown,
//   UserCheck,
//   Mail,
//   Radio,
//   Inbox,
//   CalendarRange,
//   ChevronRight,
// } from "lucide-react";
// import { Button } from "@/components/ui/button";
// import ExpandingViewAll from "@/components/ExpandingViewAll";
// import { useQuery } from "@tanstack/react-query";
// import { dashboardApi, eventApi } from "@/services/api.service";
// import gsap from "gsap";
// import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
// import { useAuth } from "@/contexts/AuthContext";
// import { toast } from "sonner";
// import { cn } from "@/lib/utils";
// import type { DashboardTrendPoint, UrgentFamily, TopDonor } from "@/types/api";
// import {
//   Chip,
//   DashboardSkeleton,
//   Delta,
//   EmptyState,
//   Eyebrow,
//   Initials,
//   Panel,
//   PanelFooter,
//   PanelHeader,
//   ProgressMeter,
//   SegmentedControl,
//   SplitBar,
//   StatTile,
//   TONE,
//   focusRing,
//   formatBr,
//   formatCompact,
//   formatEtb,
//   formatEtbCompact,
//   prefersReducedMotion,
//   signedPercent,
//   timeAgo,
//   useReducedMotion,
//   type SegmentItem,
// } from "@/components/dashboard/DashKit";

// const staleConfig = {
//   staleTime: 5 * 60 * 1000,
//   gcTime: 30 * 60 * 1000,
//   refetchOnWindowFocus: false,
//   refetchOnMount: false,
// };

// /* ────────────────────────────────────────────────────────────────────────
//    Touch-only horizontal swipe. Fires only on strongly horizontal gestures
//    so vertical scrolling is never hijacked.
//    ──────────────────────────────────────────────────────────────────────── */
// function useHorizontalSwipe(
//   ref: { current: HTMLElement | null },
//   onChange: (dir: "left" | "right") => void,
//   enabled = true,
//   ignoreSelector?: string
// ) {
//   const handlerRef = useRef(onChange);
//   handlerRef.current = onChange;

//   useEffect(() => {
//     const el = ref.current;
//     if (!el || !enabled) return;
//     const SLOP = 56;
//     let startX = 0;
//     let startY = 0;
//     let tracking = false;
//     let lockUntil = 0;

//     const onStart = (e: TouchEvent) => {
//       if (e.touches.length !== 1 || Date.now() < lockUntil) return;
//       tracking = true;
//       startX = e.touches[0].clientX;
//       startY = e.touches[0].clientY;
//     };

//     const onEnd = (e: TouchEvent) => {
//       if (!tracking) return;
//       tracking = false;
//       if (ignoreSelector && (e.target as HTMLElement)?.closest?.(ignoreSelector)) return;
//       const dx = e.changedTouches[0].clientX - startX;
//       const dy = e.changedTouches[0].clientY - startY;
//       if (Math.abs(dx) >= SLOP && Math.abs(dx) >= Math.abs(dy) * 1.25) {
//         lockUntil = Date.now() + 300;
//         handlerRef.current(dx > 0 ? "right" : "left");
//       }
//     };

//     el.addEventListener("touchstart", onStart, { passive: true });
//     el.addEventListener("touchend", onEnd, { passive: true });
//     return () => {
//       el.removeEventListener("touchstart", onStart);
//       el.removeEventListener("touchend", onEnd);
//     };
//   }, [ref, enabled, ignoreSelector]);
// }

// /* ── Trend fallbacks (used only while/if the API returns nothing) ── */
// const fallbackTrendThisWeek = [
//   { name: "Mon", amount: 3200, monetary: 2400, inKind: 800 },
//   { name: "Tue", amount: 4300, monetary: 3100, inKind: 1200 },
//   { name: "Wed", amount: 2400, monetary: 1800, inKind: 600 },
//   { name: "Thu", amount: 5700, monetary: 4200, inKind: 1500 },
//   { name: "Fri", amount: 7700, monetary: 5600, inKind: 2100 },
//   { name: "Sat", amount: 9200, monetary: 6800, inKind: 2400 },
//   { name: "Sun", amount: 6700, monetary: 4900, inKind: 1800 },
// ];

// const fallbackTrendThisMonth = [
//   { name: "Week 1", amount: 23600, monetary: 18400, inKind: 5200 },
//   { name: "Week 2", amount: 28900, monetary: 22100, inKind: 6800 },
//   { name: "Week 3", amount: 34900, monetary: 26800, inKind: 8100 },
//   { name: "Week 4", amount: 40600, monetary: 31200, inKind: 9400 },
// ];

// const fallbackTopDonors = [
//   { _id: "d1", name: "Dr. Almaz Bekele", totalDonated: 45000, tier: "Gold Patron", count: 18, lastDonation: "2 hours ago", avatar: "AB" },
//   { _id: "d2", name: "Kebede & Family Foundation", totalDonated: 32500, tier: "Silver Guardian", count: 12, lastDonation: "Yesterday", avatar: "KF" },
//   { _id: "d3", name: "Selamawit Tadesse", totalDonated: 18800, tier: "Silver Guardian", count: 9, lastDonation: "3 days ago", avatar: "ST" },
//   { _id: "d4", name: "Global Hope Trust", totalDonated: 14200, tier: "Bronze Ally", count: 6, lastDonation: "5 days ago", avatar: "GH" },
// ] as unknown as TopDonor[];

// type TabKey = "all" | "donors" | "analytics" | "urgent" | "feed";
// type FilterKey = "all" | "donations" | "families" | "donors";

// const TAB_ORDER: TabKey[] = ["all", "donors", "analytics", "urgent", "feed"];
// const FILTER_ORDER: FilterKey[] = ["all", "donations", "families", "donors"];

// /* ── Chart tooltip — one surface, aligned with the panel language ── */
// const TrendTooltip = ({ active, payload, label }: any) => {
//   if (!active || !payload?.length) return null;
//   const row = payload[0].payload;
//   return (
//     <div className="min-w-[168px] rounded-2xl border border-border/70 bg-popover/95 p-3 shadow-[0_18px_44px_-20px_hsl(200_25%_15%/0.5)] backdrop-blur-xl">
//       <Eyebrow>{label}</Eyebrow>
//       <p className="num mt-1 text-[18px] font-semibold leading-none tracking-[-0.02em] text-foreground">
//         {formatEtb(row.amount)}
//       </p>
//       <dl className="mt-2.5 space-y-1 border-t border-border/50 pt-2 text-[11px]">
//         <div className="flex items-center justify-between gap-4">
//           <dt className="flex items-center gap-1.5 font-normal text-muted-foreground">
//             <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full" style={{ background: TONE.primary.stroke }} />
//             Monetary
//           </dt>
//           <dd className="num font-semibold text-foreground">{formatEtbCompact(row.monetary)}</dd>
//         </div>
//         <div className="flex items-center justify-between gap-4">
//           <dt className="flex items-center gap-1.5 font-normal text-muted-foreground">
//             <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full" style={{ background: TONE.amber.stroke }} />
//             In-kind
//           </dt>
//           <dd className="num font-semibold text-foreground">{formatEtbCompact(row.inKind)}</dd>
//         </div>
//       </dl>
//     </div>
//   );
// };

// const Dashboard3 = () => {
//   const navigate = useNavigate();
//   const { user } = useAuth();
//   const containerRef = useRef<HTMLDivElement>(null);
//   const feedScopeRef = useRef<HTMLDivElement>(null);
//   const reducedMotion = useReducedMotion();

//   // Donate always locks to the signed-in account's donor.
//   const donateUrl = user?.donorId
//     ? `/dashboard/donations/new?donor=${user.donorId}`
//     : "/dashboard/donations/new";

//   const [selectedTimeframe, setSelectedTimeframe] = useState<"week" | "month">("week");
//   const [activeTab, setActiveTab] = useState<TabKey>("all");
//   const [activityFilter, setActivityFilter] = useState<FilterKey>("all");
//   const [isRefreshing, setIsRefreshing] = useState(false);
//   const [lastSynced, setLastSynced] = useState<Date>(() => new Date());

//   /* ── Mobile swipe: cycles section tabs, except inside the Live Feed
//         where it cycles the feed's own filter. ── */
//   useHorizontalSwipe(
//     containerRef,
//     (dir) => {
//       setActiveTab((prev) => {
//         const idx = TAB_ORDER.indexOf(prev);
//         const next = dir === "left" ? (idx + 1) % TAB_ORDER.length : (idx - 1 + TAB_ORDER.length) % TAB_ORDER.length;
//         return TAB_ORDER[next];
//       });
//     },
//     true,
//     '[data-swipe-scope="feed"]'
//   );

//   useHorizontalSwipe(feedScopeRef, (dir) => {
//     setActivityFilter((prev) => {
//       const idx = FILTER_ORDER.indexOf(prev);
//       const next = dir === "left" ? (idx + 1) % FILTER_ORDER.length : (idx - 1 + FILTER_ORDER.length) % FILTER_ORDER.length;
//       return FILTER_ORDER[next];
//     });
//   });

//   /* ── Queries ── */
//   const { data: overview, isLoading: overviewLoading, refetch: refetchOverview } = useQuery({
//     queryKey: ["dashboard", "overview"],
//     queryFn: async () => {
//       const res = await dashboardApi.getOverview();
//       return res.data;
//     },
//     ...staleConfig,
//   });

//   const { data: topDonors = [], isLoading: donorsLoading, refetch: refetchDonors } = useQuery({
//     queryKey: ["dashboard", "top-donors", { limit: 5 }],
//     queryFn: async () => {
//       try {
//         const res = await dashboardApi.getTopDonors({ limit: 5 });
//         return res.data || [];
//       } catch (e) {
//         return [];
//       }
//     },
//     ...staleConfig,
//   });

//   const { data: events = [], isLoading: eventsLoading, refetch: refetchEvents } = useQuery({
//     queryKey: ["events", { status: "Active", limit: 4 }],
//     queryFn: async () => {
//       const res = await eventApi.getAll({ status: "Active", limit: 4 });
//       return res?.data[0]?.data || [];
//     },
//     ...staleConfig,
//   });

//   const { data: eventsExp = [] } = useQuery({
//     queryKey: ["events", { status: "Active", limit: 10 }],
//     queryFn: async () => {
//       const res = await eventApi.getAll({ status: "Active", limit: 10 });
//       return res?.data[0]?.data || [];
//     },
//     ...staleConfig,
//   });

//   const { data: topDonorsExp = [] } = useQuery({
//     queryKey: ["dashboard", "top-donors", { limit: 10 }],
//     queryFn: async () => {
//       try {
//         const res = await dashboardApi.getTopDonors({ limit: 10 });
//         return res.data || [];
//       } catch (e) {
//         return [];
//       }
//     },
//     ...staleConfig,
//   });

//   const { data: recentActivitiesExp = [] } = useQuery({
//     queryKey: ["dashboard", "recent-activities", { limit: 30 }],
//     queryFn: async () => {
//       const res = await dashboardApi.getRecentActivities({ limit: 30 });
//       return res.data || [];
//     },
//     ...staleConfig,
//   });

//   const { data: urgentFamilies = [], isLoading: familiesLoading, refetch: refetchFamilies } = useQuery({
//     queryKey: ["dashboard", "urgent-families", { limit: 4 }],
//     queryFn: async () => {
//       try {
//         const res = await dashboardApi.getUrgentFamilies({ limit: 4 });
//         return res.data || [];
//       } catch (e) {
//         return [];
//       }
//     },
//     ...staleConfig,
//   });

//   const { data: trends = [], refetch: refetchTrends } = useQuery({
//     queryKey: ["dashboard", "trends", { range: selectedTimeframe }],
//     queryFn: async () => {
//       try {
//         const res = await dashboardApi.getTrends({ range: selectedTimeframe });
//         return res.data || [];
//       } catch (e) {
//         return [];
//       }
//     },
//     placeholderData: (prev) => prev,
//     ...staleConfig,
//   });

//   const { data: recentActivities = [], isLoading: activitiesLoading, refetch: refetchActivities } = useQuery({
//     queryKey: ["dashboard", "recent-activities", { limit: 6 }],
//     queryFn: async () => {
//       const res = await dashboardApi.getRecentActivities({ limit: 6 });
//       return res.data || [];
//     },
//     ...staleConfig,
//   });

//   const isLoading =
//     overviewLoading || eventsLoading || familiesLoading || activitiesLoading || donorsLoading;

//   const handleRefresh = useCallback(async () => {
//     setIsRefreshing(true);
//     await Promise.all([
//       refetchOverview(),
//       refetchDonors(),
//       refetchEvents(),
//       refetchFamilies(),
//       refetchTrends(),
//       refetchActivities(),
//     ]);
//     setTimeout(() => {
//       setIsRefreshing(false);
//       setLastSynced(new Date());
//       toast.success("Dashboard synced", { description: "All metrics are current." });
//     }, 450);
//   }, [refetchOverview, refetchDonors, refetchEvents, refetchFamilies, refetchTrends, refetchActivities]);

//   /* ── Entrance choreography: runs once on first data load. Tab and
//         timeframe switches never replay it. ── */
//   useLayoutEffect(() => {
//     if (!containerRef.current || isLoading || prefersReducedMotion()) return;

//     const ctx = gsap.context(() => {
//       const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

//       tl.fromTo(
//         ".dash-masthead",
//         { opacity: 0, y: 18, scale: 0.995 },
//         { opacity: 1, y: 0, scale: 1, duration: 0.7 },
//         0
//       )
//         .fromTo(
//           ".masthead-line",
//           { opacity: 0, y: 14 },
//           { opacity: 1, y: 0, duration: 0.6, stagger: 0.07 },
//           0.12
//         )
//         .fromTo(
//           ".stat-tile",
//           { opacity: 0, y: 16 },
//           { opacity: 1, y: 0, duration: 0.5, stagger: { each: 0.06, from: "start" } },
//           0.24
//         )
//         .fromTo(
//           ".dash-panel",
//           { opacity: 0, y: 22 },
//           {
//             opacity: 1,
//             y: 0,
//             duration: 0.6,
//             stagger: { each: 0.07, from: "start", grid: "auto" },
//           },
//           0.36
//         )
//         .fromTo(
//           ".dash-row",
//           { opacity: 0, x: -8 },
//           { opacity: 1, x: 0, duration: 0.42, stagger: 0.035 },
//           0.5
//         );
//     }, containerRef);

//     return () => ctx.revert();
//   }, [isLoading]);

//   const filteredActivities = useMemo(() => {
//     if (!recentActivities) return [];
//     if (activityFilter === "all") return recentActivities;
//     return recentActivities.filter((act: any) => act.category === activityFilter);
//   }, [recentActivities, activityFilter]);

//   const activeTopDonorsList = useMemo(
//     () => (topDonors && topDonors.length > 0 ? topDonors : fallbackTopDonors),
//     [topDonors]
//   );

//   /* Backend trend buckets → chart rows (week: daily, month: weekly aggregates) */
//   const currentTrendDataset = useMemo(() => {
//     const points: DashboardTrendPoint[] = trends && trends.length > 0 ? trends : [];
//     if (!points.length) {
//       return selectedTimeframe === "week" ? fallbackTrendThisWeek : fallbackTrendThisMonth;
//     }
//     if (selectedTimeframe === "week") {
//       const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
//       return points.map((p) => {
//         const d = new Date(p.label);
//         const name = Number.isNaN(d.getTime()) ? p.date?.slice(5) || "—" : dayNames[d.getDay()];
//         return { name, amount: p.amount, monetary: p.monetary, inKind: p.inKind };
//       });
//     }
//     const weekSize = 7;
//     const buckets: { name: string; amount: number; monetary: number; inKind: number }[] = [];
//     for (let i = 0; i < points.length; i += weekSize) {
//       const slice = points.slice(i, i + weekSize);
//       buckets.push({
//         name: `Week ${buckets.length + 1}`,
//         amount: slice.reduce((s, p) => s + (p.amount || 0), 0),
//         monetary: slice.reduce((s, p) => s + (p.monetary || 0), 0),
//         inKind: slice.reduce((s, p) => s + (p.inKind || 0), 0),
//       });
//     }
//     return buckets;
//   }, [trends, selectedTimeframe]);

//   const trendMeta = useMemo(() => {
//     const first = currentTrendDataset[0];
//     const last = currentTrendDataset[currentTrendDataset.length - 1];
//     const change =
//       first && last && first.amount > 0
//         ? Math.round(((last.amount - first.amount) / first.amount) * 100)
//         : overview?.kpis?.raisedChange ?? 0;
//     const monetary = currentTrendDataset.reduce((s, p) => s + (p.monetary || 0), 0);
//     const inKind = currentTrendDataset.reduce((s, p) => s + (p.inKind || 0), 0);
//     const total = monetary + inKind;
//     const peak = currentTrendDataset.reduce(
//       (best, p) => (p.amount > (best?.amount ?? -1) ? p : best),
//       currentTrendDataset[0]
//     );
//     return {
//       change,
//       monetaryPct: total ? Math.round((monetary / total) * 100) : 78,
//       inKindPct: total ? Math.round((inKind / total) * 100) : 22,
//       total,
//       peak,
//       average: currentTrendDataset.length ? Math.round(total / currentTrendDataset.length) : 0,
//     };
//   }, [currentTrendDataset, overview?.kpis?.raisedChange]);

//   /** Sparkline series for the KPI rail — derived from the live trend curve. */
//   const sparkSeries = useMemo(() => {
//     const amounts = currentTrendDataset.map((d) => d.amount || 0);
//     const monetary = currentTrendDataset.map((d) => d.monetary || 0);
//     const inKind = currentTrendDataset.map((d) => d.inKind || 0);
//     return { amounts, monetary, inKind };
//   }, [currentTrendDataset]);

//   if (isLoading) return <DashboardSkeleton />;

//   const totalAmount = overview?.donations?.monthlyAmount;
//   const activeFamiliesCount = overview?.families?.verified;
//   const totalDonorsCount = overview?.donors?.total;
//   const urgentCount = overview?.families?.urgent ?? urgentFamilies.length;
//   const retention = overview?.donors?.retention ?? 0;

//   const firstName = user?.fullName?.split(" ")[0] || "Director";

//   const stats = [
//     {
//       id: "monthly",
//       label: "Monthly raised",
//       value: totalAmount ?? 34900,
//       format: formatEtbCompact,
//       icon: Coins,
//       tone: "primary" as const,
//       delta: overview?.kpis?.raisedChange ?? 0,
//       spark: sparkSeries.amounts,
//       footnote: `${formatEtb(trendMeta.average)} avg per ${selectedTimeframe === "week" ? "day" : "week"}`,
//       to: "/dashboard/donations",
//     },
//     {
//       id: "donors",
//       label: "Active donors",
//       value: totalDonorsCount ?? 186,
//       format: formatBr,
//       icon: Crown,
//       tone: "amber" as const,
//       delta: overview?.kpis?.donorsChange ?? 0,
//       spark: sparkSeries.monetary,
//       footnote: `${retention}% retention rate`,
//       to: "/dashboard/donors",
//     },
//     {
//       id: "families",
//       label: "Families aided",
//       value: activeFamiliesCount ?? 142,
//       format: formatBr,
//       icon: Users,
//       tone: "sky" as const,
//       deltaLabel: `${overview?.kpis?.newFamiliesThisMonth ?? 12} new`,
//       delta: overview?.kpis?.newFamiliesThisMonth ?? 12,
//       spark: sparkSeries.inKind,
//       footnote: "Verified & receiving support",
//       to: "/dashboard/families",
//     },
//     {
//       id: "urgent",
//       label: "Critical cases",
//       value: urgentCount,
//       format: formatBr,
//       icon: ShieldAlert,
//       tone: "rose" as const,
//       deltaLabel: "Action",
//       delta: 0,
//       footnote: urgentCount > 0 ? "Awaiting dispatch" : "All cases assigned",
//       to: "/dashboard/families?urgency=critical",
//     },
//   ];

//   const tabItems: SegmentItem<TabKey>[] = [
//     { value: "all", label: "Overview", icon: LayoutGrid },
//     { value: "donors", label: "Donors", icon: Crown, tone: "amber" },
//     { value: "analytics", label: "Trends", icon: TrendingUp },
//     { value: "urgent", label: "Urgent", icon: ShieldAlert, tone: "rose", count: urgentCount },
//     { value: "feed", label: "Activity", icon: Activity, tone: "emerald" },
//   ];

//   const filterItems: SegmentItem<FilterKey>[] = FILTER_ORDER.map((f) => ({
//     value: f,
//     label: f[0].toUpperCase() + f.slice(1),
//   }));

//   // When a single section is active the grid has room, so visible panels
//   // expand to fill the width instead of sitting on fixed spans.
//   const isFiltered = activeTab !== "all";
//   const show = (tab: TabKey) => activeTab === "all" || activeTab === tab;

//   return (
//     <div
//       ref={containerRef}
//       className="mx-auto w-full max-w-[1400px] px-3 pb-[calc(6.5rem+env(safe-area-inset-bottom))] pt-4 sm:px-6 sm:pb-12 lg:px-8"
//     >
//       {/* ══ COMMAND BAR ══ */}
//       <header className="mb-5 flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
//         <div className="min-w-0">
//           <div className="flex items-center gap-2.5">
//             <h1 className="text-[22px] font-semibold leading-none tracking-[-0.025em] text-foreground sm:text-[26px]">
//               Operations
//             </h1>
//             <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-emerald-700 dark:text-emerald-400">
//               <span className="relative grid h-1.5 w-1.5 place-items-center">
//                 <span
//                   aria-hidden="true"
//                   className={cn(
//                     "absolute inset-0 rounded-full bg-emerald-500",
//                     !reducedMotion && "animate-ping"
//                   )}
//                 />
//                 <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
//               </span>
//               Live
//             </span>
//           </div>
//           <p className="mt-1.5 text-[12px] font-normal text-muted-foreground">
//             Donor intelligence, family impact, and rapid response — synced{" "}
//             <time
//               dateTime={lastSynced.toISOString()}
//               className="num font-medium text-foreground/70"
//             >
//               {lastSynced.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
//             </time>
//           </p>
//         </div>

//         <div className="flex items-center gap-2">
//           <Button
//             variant="outline"
//             size="sm"
//             onClick={handleRefresh}
//             disabled={isRefreshing}
//             aria-label={isRefreshing ? "Syncing dashboard data" : "Sync dashboard data"}
//             className={cn(
//               "h-10 gap-2 rounded-xl border-border/60 bg-card px-3.5 text-[12px] font-semibold",
//               "transition-[box-shadow,border-color] hover:border-primary/40 hover:shadow-[0_8px_20px_-14px_hsl(200_25%_15%/0.4)]",
//               focusRing,
//               TONE.primary.ring
//             )}
//           >
//             <RefreshCw
//               className={cn("h-3.5 w-3.5 text-primary", isRefreshing && "animate-spin")}
//               aria-hidden="true"
//             />
//             <span className="hidden xs:inline">{isRefreshing ? "Syncing" : "Sync"}</span>
//           </Button>
//           <Button
//             onClick={() => navigate(donateUrl)}
//             className={cn(
//               "hidden h-10 gap-2 rounded-xl px-4 text-[12px] font-semibold shadow-[0_8px_24px_-12px_hsl(var(--primary)/0.6)] sm:inline-flex",
//               "transition-transform active:scale-[0.98]",
//               focusRing,
//               TONE.primary.ring
//             )}
//           >
//             <PlusCircle className="h-4 w-4" aria-hidden="true" />
//             Record donation
//           </Button>
//         </div>
//       </header>

//       {/* ══ MASTHEAD — editorial, not a gradient poster ══ */}
//       <section
//         aria-labelledby="masthead-heading"
//         className="dash-masthead relative isolate mb-5 overflow-hidden rounded-[26px] border border-border/50 bg-[hsl(200_28%_13%)] text-white shadow-[0_28px_70px_-42px_hsl(200_40%_10%/0.85)] dark:bg-[hsl(220_18%_12%)]"
//       >
//         {/* structural grid — sits behind everything, purely atmospheric */}
//         <div
//           aria-hidden="true"
//           className="pointer-events-none absolute inset-0 opacity-[0.16]"
//           style={{
//             backgroundImage:
//               "linear-gradient(to right, rgba(255,255,255,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.12) 1px, transparent 1px)",
//             backgroundSize: "56px 56px",
//             maskImage: "radial-gradient(120% 80% at 12% 0%, black 25%, transparent 78%)",
//             WebkitMaskImage: "radial-gradient(120% 80% at 12% 0%, black 25%, transparent 78%)",
//           }}
//         />
//         {/* two soft light sources instead of four competing blobs */}
//         <div
//           aria-hidden="true"
//           className="pointer-events-none absolute -right-24 -top-40 h-[26rem] w-[26rem] rounded-full opacity-45 blur-[90px]"
//           style={{ background: "radial-gradient(circle, hsl(var(--primary)) 0%, transparent 68%)" }}
//         />
//         <div
//           aria-hidden="true"
//           className="pointer-events-none absolute -bottom-40 left-[26%] h-80 w-80 rounded-full opacity-30 blur-[90px]"
//           style={{ background: "radial-gradient(circle, hsl(var(--accent)) 0%, transparent 68%)" }}
//         />

//         <div className="relative z-10 flex flex-col gap-7 p-5 sm:p-7 lg:flex-row lg:items-center lg:justify-between lg:gap-10 lg:p-9">
//           <div className="max-w-[34rem]">
//             <div className="masthead-line inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-medium backdrop-blur-md">
//               <Sparkles className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
//               Welcome back, {firstName}
//             </div>

//             <h2
//               id="masthead-heading"
//               className="masthead-line mt-3.5 text-balance text-[26px] font-semibold leading-[1.12] tracking-[-0.03em] sm:text-[38px]"
//             >
//               Empowering donors,{" "}
//               <span className="bg-gradient-to-r from-amber-200 via-white to-sky-200 bg-clip-text text-transparent">
//                 transforming families.
//               </span>
//             </h2>

//             <p className="masthead-line mt-3 max-w-[46ch] text-[13px] font-normal leading-relaxed text-white/70">
//               Your network engaged{" "}
//               <strong className="num font-semibold text-white">
//                 {formatBr(totalDonorsCount ?? 0)} donors
//               </strong>{" "}
//               to support{" "}
//               <strong className="num font-semibold text-white">
//                 {formatBr(activeFamiliesCount ?? 0)} verified families
//               </strong>{" "}
//               this month.
//             </p>

//             <div className="masthead-line mt-5 flex flex-wrap items-center gap-2.5">
//               <Button
//                 onClick={() => navigate(donateUrl)}
//                 className={cn(
//                   "h-11 gap-2 rounded-xl border-0 bg-white px-5 text-[13px] font-semibold text-[hsl(200_28%_13%)] shadow-[0_10px_30px_-12px_rgba(0,0,0,0.6)]",
//                   "transition-transform hover:bg-white active:scale-[0.98]",
//                   "focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[hsl(200_28%_13%)] focus-visible:outline-none"
//                 )}
//               >
//                 <PlusCircle className="h-4 w-4" aria-hidden="true" />
//                 Record donation
//               </Button>
//               <Button
//                 variant="outline"
//                 onClick={() => setActiveTab("donors")}
//                 className={cn(
//                   "h-11 gap-2 rounded-xl border-white/25 bg-white/10 px-4 text-[13px] font-medium text-white backdrop-blur-md",
//                   "transition-colors hover:bg-white/20 hover:text-white active:scale-[0.98]",
//                   "focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[hsl(200_28%_13%)] focus-visible:outline-none"
//                 )}
//               >
//                 <Crown className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
//                 Donor spotlight
//               </Button>
//             </div>
//           </div>

//           {/* Ledger — figures read as a table, not as floating cards */}
//           <dl className="masthead-line grid shrink-0 grid-cols-2 gap-x-8 gap-y-5 rounded-2xl border border-white/12 bg-white/[0.06] p-5 backdrop-blur-xl lg:min-w-[19rem] lg:grid-cols-1 lg:gap-y-4">
//             <div className="lg:flex lg:items-baseline lg:justify-between lg:gap-6">
//               <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/55">
//                 Total raised
//               </dt>
//               <dd className="mt-1 flex items-baseline gap-2 lg:mt-0">
//                 <span className="num text-[19px] font-semibold tracking-[-0.02em] text-white">
//                   {totalAmount !== undefined ? formatEtbCompact(totalAmount) : "—"}
//                 </span>
//                 <Delta value={overview?.kpis?.raisedChange} className="!bg-white/15 !text-white" />
//               </dd>
//             </div>

//             <div className="lg:flex lg:items-baseline lg:justify-between lg:gap-6">
//               <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/55">
//                 Families aided
//               </dt>
//               <dd className="mt-1 flex items-baseline gap-2 lg:mt-0">
//                 <span className="num text-[19px] font-semibold tracking-[-0.02em] text-white">
//                   {formatBr(activeFamiliesCount ?? 0)}
//                 </span>
//                 <Delta
//                   value={overview?.kpis?.newFamiliesThisMonth ?? 0}
//                   label={`${overview?.kpis?.newFamiliesThisMonth ?? 0} new`}
//                   className="!bg-white/15 !text-white"
//                 />
//               </dd>
//             </div>

//             <div className="col-span-2 lg:col-span-1">
//               <div className="flex items-baseline justify-between gap-6">
//                 <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/55">
//                   Donor retention
//                 </dt>
//                 <dd className="num text-[19px] font-semibold tracking-[-0.02em] text-white">
//                   {retention}%
//                 </dd>
//               </div>
//               <div
//                 role="progressbar"
//                 aria-valuenow={retention}
//                 aria-valuemin={0}
//                 aria-valuemax={100}
//                 aria-label="Donor retention rate"
//                 className="mt-2.5 h-1 w-full overflow-hidden rounded-full bg-white/15"
//               >
//                 <span
//                   className="block h-full rounded-full bg-gradient-to-r from-emerald-300 to-emerald-400"
//                   style={{ width: `${Math.min(100, retention)}%`, transition: "width 900ms cubic-bezier(0.16,1,0.3,1)" }}
//                 />
//               </div>
//             </div>
//           </dl>
//         </div>
//       </section>

//       {/* ══ KPI RAIL ══ */}
//       <section aria-label="Key metrics" className="mb-5">
//         <div className="mb-2.5 flex items-center justify-between gap-3 px-0.5">
//           <Eyebrow className="inline-flex items-center gap-1.5">
//             <TrendingUp className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
//             Key metrics
//           </Eyebrow>
//           <span className="text-[11px] font-normal text-muted-foreground md:hidden">
//             Swipe for more
//           </span>
//         </div>

//         {/* One markup, two behaviours: snap-rail under md, grid at md+ */}
//         <div
//           className="scrollbar-none -mx-3 flex snap-x snap-mandatory gap-3 overflow-x-auto px-3 pb-1 md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0 md:pb-0 xl:grid-cols-4"
//           data-lenis-prevent
//         >
//           {stats.map((s) => (
//             <StatTile
//               key={s.id}
//               id={s.id}
//               label={s.label}
//               value={s.value}
//               format={s.format}
//               icon={s.icon}
//               tone={s.tone}
//               delta={s.delta}
//               deltaLabel={s.deltaLabel}
//               spark={s.spark}
//               footnote={s.footnote}
//               animate={!reducedMotion}
//               onClick={() => navigate(s.to)}
//             />
//           ))}
//         </div>
//       </section>

//       {/* ══ SECTION SWITCHER ══ */}
//       <div className="mb-5">
//         <SegmentedControl<TabKey>
//           items={tabItems}
//           value={activeTab}
//           onChange={setActiveTab}
//           ariaLabel="Dashboard sections"
//           idPrefix="dash"
//           className="w-full sm:w-fit"
//         />
//       </div>

//       {/* ══ BENTO GRID ══ */}
//       <div
//         id={`dash-panel-${activeTab}`}
//         role="tabpanel"
//         aria-labelledby={`dash-tab-${activeTab}`}
//         className="grid grid-cols-1 gap-4 md:grid-cols-6 lg:grid-cols-12 lg:gap-5"
//       >
//         {/* ── DONOR LEADERBOARD ── */}
//         {show("donors") && (
//           <Panel
//             tone="amber"
//             interactive
//             className={cn("md:col-span-6", isFiltered ? "lg:col-span-12" : "lg:col-span-7")}
//           >
//             <PanelHeader
//               icon={Crown}
//               tone="amber"
//               title="Top donors & patrons"
//               subtitle="High-value recurring contributors"
//               badge={<Chip tone="amber">Lead supporters</Chip>}
//               actions={
//                 <>
//                   <span className="hidden items-center gap-1.5 rounded-lg border border-border/60 bg-background/70 px-2.5 py-1.5 text-[11px] font-semibold text-foreground sm:inline-flex">
//                     <UserCheck className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
//                     <span className="num">{retention}%</span>
//                     <span className="font-normal text-muted-foreground">retained</span>
//                   </span>
//                   <ExpandingViewAll
//                     title="All top donors"
//                     description="Full leaderboard of contributors and their giving history"
//                     className="rounded-lg text-[12px]"
//                   >
//                     <div className="space-y-2">
//                       {topDonorsExp.length > 0 ? (
//                         topDonorsExp.map((donor: TopDonor, i: number) => (
//                           <button
//                             key={donor._id || donor.id || i}
//                             type="button"
//                             onClick={() => navigate(`/dashboard/donors/${donor._id || donor.id}`)}
//                             className={cn(
//                               "flex w-full items-center justify-between gap-3 rounded-xl border border-border/50 bg-muted/40 p-3 text-left transition-colors hover:bg-muted",
//                               focusRing,
//                               TONE.amber.ring
//                             )}
//                           >
//                             <span className="flex min-w-0 items-center gap-3">
//                               <span className="num grid h-6 w-6 shrink-0 place-items-center rounded-full bg-amber-500/15 text-[11px] font-semibold text-amber-700 dark:text-amber-400">
//                                 {i + 1}
//                               </span>
//                               <span className="min-w-0">
//                                 <span className="block truncate text-[13px] font-semibold text-foreground">
//                                   {donor.name || `Contributor #${i + 1}`}
//                                 </span>
//                                 <span className="num block text-[11px] font-normal text-muted-foreground">
//                                   {donor.count ?? donor.donationCount ?? 0} gifts · {timeAgo(donor.lastDonation)}
//                                 </span>
//                               </span>
//                             </span>
//                             <span className="num shrink-0 text-[13px] font-semibold text-foreground">
//                               {formatEtb(donor.totalDonated ?? donor.totalAmount ?? 0)}
//                             </span>
//                           </button>
//                         ))
//                       ) : (
//                         <EmptyState icon={Crown} tone="amber" title="No donors yet" hint="Recorded donations will rank here automatically." />
//                       )}
//                     </div>
//                   </ExpandingViewAll>
//                 </>
//               }
//             />

//             <ol className="relative z-10 mt-4 space-y-1.5 px-2.5 sm:px-3.5">
//               {activeTopDonorsList.map((donor: TopDonor, i: number) => {
//                 const totalGiven = donor.totalDonated ?? donor.totalAmount ?? 45000 - i * 8500;
//                 const tierName = donor.tier || (i === 0 ? "Gold Patron" : i === 1 ? "Silver Guardian" : "Patron Ally");
//                 const contributionCount = donor.count ?? donor.donationCount ?? 0;
//                 const leader = activeTopDonorsList[0];
//                 const leaderTotal = leader?.totalDonated ?? leader?.totalAmount ?? totalGiven;
//                 const share = leaderTotal ? Math.round((totalGiven / leaderTotal) * 100) : 0;

//                 return (
//                   <li key={donor._id || donor.id || i}>
//                     <button
//                       type="button"
//                       onClick={() => navigate(`/dashboard/donors/${donor._id || donor.id}`)}
//                       className={cn(
//                         "dash-row group/row relative flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-left",
//                         "transition-colors duration-200 hover:bg-amber-500/[0.06]",
//                         focusRing,
//                         TONE.amber.ring
//                       )}
//                     >
//                       {/* rank */}
//                       <span
//                         className={cn(
//                           "num w-5 shrink-0 text-center text-[12px] font-semibold tabular-nums",
//                           i === 0 ? "text-amber-600 dark:text-amber-400" : "text-muted-foreground"
//                         )}
//                       >
//                         {i + 1}
//                       </span>

//                       <span className="relative shrink-0">
//                         <Initials name={donor.name} fallback={donor.avatar} tone="amber" size={36} />
//                         {i === 0 && (
//                           <span
//                             aria-hidden="true"
//                             className="absolute -right-1 -top-1 grid h-4 w-4 place-items-center rounded-full bg-amber-500 text-white ring-2 ring-card"
//                           >
//                             <Crown className="h-2.5 w-2.5" />
//                           </span>
//                         )}
//                       </span>

//                       <span className="min-w-0 flex-1">
//                         <span className="flex items-center gap-2">
//                           <span className="truncate text-[13px] font-semibold text-foreground transition-colors group-hover/row:text-amber-600 dark:group-hover/row:text-amber-400">
//                             {donor.name || `Contributor #${i + 1}`}
//                           </span>
//                           <Chip tone="amber" className="hidden xs:inline-flex">
//                             {String(tierName).replace(/_/g, " ")}
//                           </Chip>
//                         </span>
//                         <span className="num mt-0.5 block text-[11px] font-normal text-muted-foreground">
//                           {contributionCount} gifts · {timeAgo(donor.lastDonation)}
//                         </span>
//                         {/* share-of-leader rail — instant visual ranking */}
//                         <span className="mt-1.5 block h-[3px] w-full max-w-[11rem] overflow-hidden rounded-full bg-muted">
//                           <span
//                             aria-hidden="true"
//                             className="block h-full rounded-full bg-gradient-to-r from-amber-400 to-amber-500"
//                             style={{ width: `${share}%`, transition: "width 900ms cubic-bezier(0.16,1,0.3,1)" }}
//                           />
//                         </span>
//                       </span>

//                       <span className="shrink-0 text-right">
//                         <span className="num block text-[13px] font-semibold tracking-[-0.01em] text-foreground sm:text-[15px]">
//                           {formatEtbCompact(totalGiven)}
//                         </span>
//                         <span
//                           role="button"
//                           tabIndex={0}
//                           onClick={(e) => {
//                             e.stopPropagation();
//                             toast.success(`Thank-you note queued for ${donor.name}`);
//                           }}
//                           onKeyDown={(e) => {
//                             if (e.key === "Enter" || e.key === " ") {
//                               e.preventDefault();
//                               e.stopPropagation();
//                               toast.success(`Thank-you note queued for ${donor.name}`);
//                             }
//                           }}
//                           className={cn(
//                             "mt-1 inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-semibold text-amber-600 dark:text-amber-400",
//                             "opacity-0 transition-opacity hover:bg-amber-500/10 focus-visible:opacity-100 group-hover/row:opacity-100 md:opacity-0",
//                             "max-md:opacity-100",
//                             focusRing,
//                             TONE.amber.ring
//                           )}
//                         >
//                           <Mail className="h-3 w-3" aria-hidden="true" />
//                           Thank
//                         </span>
//                       </span>
//                     </button>
//                   </li>
//                 );
//               })}
//             </ol>

//             <PanelFooter className="mt-4">
//               <span className="text-[11px] font-normal text-muted-foreground">
//                 Ranked by lifetime giving
//               </span>
//               <Button
//                 variant="ghost"
//                 size="sm"
//                 onClick={() => navigate("/dashboard/donors")}
//                 className={cn(
//                   "h-8 gap-1 rounded-lg px-2.5 text-[12px] font-semibold text-amber-700 hover:bg-amber-500/10 dark:text-amber-400",
//                   focusRing,
//                   TONE.amber.ring
//                 )}
//               >
//                 Donor CRM
//                 <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
//               </Button>
//             </PanelFooter>
//           </Panel>
//         )}

//         {/* ── TRENDS ── */}
//         {show("analytics") && (
//           <Panel
//             tone="primary"
//             interactive
//             className={cn("md:col-span-6", isFiltered ? "lg:col-span-7" : "lg:col-span-5")}
//           >
//             <PanelHeader
//               icon={TrendingUp}
//               tone="primary"
//               title="Donation trends"
//               subtitle={selectedTimeframe === "week" ? "Last 7 days" : "Last 4 weeks"}
//               badge={<Delta value={trendMeta.change} />}
//               actions={
//                 <SegmentedControl<"week" | "month">
//                   size="sm"
//                   ariaLabel="Trend timeframe"
//                   value={selectedTimeframe}
//                   onChange={setSelectedTimeframe}
//                   items={[
//                     { value: "week", label: "Week" },
//                     { value: "month", label: "Month" },
//                   ]}
//                 />
//               }
//             />

//             {/* headline figure — the chart is context, this is the answer */}
//             <div className="relative z-10 px-5 pt-4 sm:px-6">
//               <p className="num text-[26px] font-semibold leading-none tracking-[-0.025em] text-foreground">
//                 {formatEtb(trendMeta.total)}
//               </p>
//               <p className="mt-1 text-[11px] font-normal text-muted-foreground">
//                 Peak{" "}
//                 <strong className="num font-semibold text-foreground">
//                   {trendMeta.peak?.name}
//                 </strong>{" "}
//                 at{" "}
//                 <strong className="num font-semibold text-foreground">
//                   {formatEtbCompact(trendMeta.peak?.amount ?? 0)}
//                 </strong>
//               </p>
//             </div>

//             <div className="relative z-10 mt-2 min-h-[190px] flex-1 px-1.5 pb-1">
//               <ResponsiveContainer width="100%" height="100%" minHeight={190}>
//                 <AreaChart data={currentTrendDataset} margin={{ top: 12, right: 14, left: 2, bottom: 4 }}>
//                   <defs>
//                     <linearGradient id="trendGradPrimary" x1="0" y1="0" x2="0" y2="1">
//                       <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
//                       <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
//                     </linearGradient>
//                   </defs>
//                   <CartesianGrid
//                     vertical={false}
//                     stroke="hsl(var(--border))"
//                     strokeOpacity={0.6}
//                     strokeDasharray="2 6"
//                   />
//                   <XAxis
//                     dataKey="name"
//                     axisLine={false}
//                     tickLine={false}
//                     dy={8}
//                     tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))", fontWeight: 500 }}
//                   />
//                   <YAxis
//                     width={38}
//                     axisLine={false}
//                     tickLine={false}
//                     tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
//                     tickFormatter={(v) => formatCompact(v)}
//                   />
//                   <Tooltip
//                     content={<TrendTooltip />}
//                     cursor={{ stroke: "hsl(var(--primary))", strokeWidth: 1, strokeDasharray: "3 4", strokeOpacity: 0.6 }}
//                   />
//                   <Area
//                     type="monotone"
//                     dataKey="amount"
//                     stroke="hsl(var(--primary))"
//                     strokeWidth={2.25}
//                     fill="url(#trendGradPrimary)"
//                     isAnimationActive={!reducedMotion}
//                     animationDuration={800}
//                     activeDot={{
//                       r: 5,
//                       strokeWidth: 2,
//                       stroke: "hsl(var(--card))",
//                       fill: "hsl(var(--primary))",
//                     }}
//                   />
//                 </AreaChart>
//               </ResponsiveContainer>
//             </div>

//             <div className="relative z-10 px-5 pb-4 sm:px-6">
//               <SplitBar
//                 segments={[
//                   { label: "Monetary", pct: trendMeta.monetaryPct, tone: "primary" },
//                   { label: "In-kind", pct: trendMeta.inKindPct, tone: "amber" },
//                 ]}
//               />
//             </div>

//             <PanelFooter>
//               <span className="text-[11px] font-normal text-muted-foreground">
//                 Snapshot · full analysis in Reports
//               </span>
//               <Button
//                 variant="ghost"
//                 size="sm"
//                 onClick={() => navigate("/dashboard/reports")}
//                 className={cn(
//                   "h-8 gap-1 rounded-lg px-2.5 text-[12px] font-semibold text-primary hover:bg-primary/10",
//                   focusRing,
//                   TONE.primary.ring
//                 )}
//               >
//                 Deep analytics
//                 <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
//               </Button>
//             </PanelFooter>
//           </Panel>
//         )}

//         {/* ── URGENT ── */}
//         {show("urgent") && (
//           <Panel
//             tone="rose"
//             interactive
//             className={cn("md:col-span-6", isFiltered ? "lg:col-span-12" : "lg:col-span-4")}
//           >
//             <PanelHeader
//               icon={ShieldAlert}
//               tone="rose"
//               title="Critical cases"
//               subtitle="Immediate family dispatch"
//               badge={
//                 <Chip tone="rose">
//                   <span className="num">{urgentFamilies.length}</span> open
//                 </Chip>
//               }
//             />

//             <div className="relative z-10 mt-4 flex-1 space-y-1.5 px-2.5 sm:px-3.5">
//               {urgentFamilies.length > 0 ? (
//                 urgentFamilies.map((fam: UrgentFamily, i: number) => {
//                   const critical = fam.urgencyLevel === "critical";
//                   return (
//                     <button
//                       key={fam._id || fam.id || i}
//                       type="button"
//                       onClick={() => navigate(`/dashboard/families/${fam._id || fam.id}`)}
//                       className={cn(
//                         "dash-row group/row flex w-full items-start gap-3 rounded-xl px-2.5 py-2.5 text-left",
//                         "transition-colors duration-200 hover:bg-rose-500/[0.06]",
//                         focusRing,
//                         TONE.rose.ring
//                       )}
//                     >
//                       <span
//                         aria-hidden="true"
//                         className={cn(
//                           "mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full",
//                           critical ? "bg-rose-500" : "bg-amber-500"
//                         )}
//                       />
//                       <span className="min-w-0 flex-1">
//                         <span className="flex items-center justify-between gap-2">
//                           <span className="truncate text-[13px] font-semibold text-foreground transition-colors group-hover/row:text-rose-600 dark:group-hover/row:text-rose-400">
//                             {fam.familyName || `Urgent case #${i + 1}`}
//                           </span>
//                           <Chip tone={critical ? "rose" : "amber"}>
//                             {critical ? "Immediate" : "High"}
//                           </Chip>
//                         </span>
//                         <span className="mt-0.5 line-clamp-2 block text-[11px] font-normal leading-relaxed text-muted-foreground">
//                           {fam.familyHead ? `${fam.familyHead} · ` : ""}
//                           {fam.notes ||
//                             (fam.membersCount
//                               ? `${fam.membersCount} members`
//                               : "Awaiting urgent financial aid intervention.")}
//                         </span>
//                       </span>
//                       <ChevronRight
//                         className="mt-1 h-3.5 w-3.5 shrink-0 text-muted-foreground/50 transition-transform group-hover/row:translate-x-0.5 group-hover/row:text-rose-500"
//                         aria-hidden="true"
//                       />
//                     </button>
//                   );
//                 })
//               ) : (
//                 <div className="px-1.5 pb-2">
//                   <EmptyState
//                     icon={Heart}
//                     tone="emerald"
//                     title="All cases assigned"
//                     hint="Every critical family currently has an aid worker attached."
//                   />
//                 </div>
//               )}
//             </div>

//             <div className="relative z-10 p-4 sm:px-5">
//               <Button
//                 onClick={() => navigate("/dashboard/families?urgency=critical")}
//                 className={cn(
//                   "h-11 w-full gap-2 rounded-xl bg-rose-600 text-[13px] font-semibold text-white shadow-[0_10px_26px_-14px_rgba(225,29,72,0.8)]",
//                   "transition-transform hover:bg-rose-600/90 active:scale-[0.99]",
//                   focusRing,
//                   TONE.rose.ring
//                 )}
//               >
//                 <ShieldAlert className="h-4 w-4" aria-hidden="true" />
//                 Review critical families
//               </Button>
//             </div>
//           </Panel>
//         )}

//         {/* ── CAMPAIGNS ── */}
//         {show("analytics") && (
//           <Panel
//             tone="sky"
//             interactive
//             className={cn("md:col-span-6", isFiltered ? "lg:col-span-5" : "lg:col-span-4")}
//           >
//             <PanelHeader
//               icon={Target}
//               tone="sky"
//               title="Active campaigns"
//               subtitle="Community fundraising drives"
//               actions={
//                 <ExpandingViewAll
//                   title="All campaigns"
//                   description="Every active fundraising drive"
//                   className="rounded-lg text-[12px]"
//                 >
//                   <div className="space-y-2.5">
//                     {eventsExp.length > 0 ? (
//                       eventsExp.map((event: any, i: number) => {
//                         const target = event.targetAmount || 10000;
//                         const collected = event.collectedAmount || 0;
//                         const percent = target ? Math.min(Math.round((collected / target) * 100), 100) : 0;
//                         return (
//                           <button
//                             key={event._id || i}
//                             type="button"
//                             onClick={() => navigate(`/dashboard/events/${event._id || event.id}`)}
//                             className={cn(
//                               "w-full rounded-xl border border-border/50 bg-muted/40 p-3.5 text-left transition-colors hover:bg-muted",
//                               focusRing,
//                               TONE.sky.ring
//                             )}
//                           >
//                             <span className="mb-1 block truncate text-[13px] font-semibold text-foreground">
//                               {event.title || `Campaign drive #${i + 1}`}
//                             </span>
//                             <span className="mb-2 flex items-center justify-between text-[11px] text-muted-foreground">
//                               <span className="capitalize">
//                                 {event.eventType?.replace("_", " ") || "Community aid"}
//                               </span>
//                               <span className="num font-semibold text-foreground">
//                                 {formatEtbCompact(collected)} / {formatEtbCompact(target)}
//                               </span>
//                             </span>
//                             <ProgressMeter value={percent} tone="sky" label={`${event.title || "Campaign"} progress`} />
//                           </button>
//                         );
//                       })
//                     ) : (
//                       <EmptyState icon={Target} tone="sky" title="No active campaigns" hint="Launch a drive to start collecting toward a goal." />
//                     )}
//                   </div>
//                 </ExpandingViewAll>
//               }
//             />

//             <div className="relative z-10 mt-4 flex-1 space-y-1 px-2.5 sm:px-3.5">
//               {events.length > 0 ? (
//                 events.slice(0, 3).map((event: any, i: number) => {
//                   const target = event.targetAmount || 10000;
//                   const collected = event.collectedAmount || 4200;
//                   const percent = Math.min(Math.round((collected / target) * 100), 100);
//                   const complete = percent >= 100;

//                   return (
//                     <button
//                       key={event._id || i}
//                       type="button"
//                       onClick={() => navigate(`/dashboard/events/${event._id || event.id}`)}
//                       className={cn(
//                         "dash-row group/row flex w-full flex-col gap-2 rounded-xl px-2.5 py-2.5 text-left",
//                         "transition-colors duration-200 hover:bg-sky-500/[0.06]",
//                         focusRing,
//                         TONE.sky.ring
//                       )}
//                     >
//                       <span className="flex items-start justify-between gap-3">
//                         <span className="min-w-0">
//                           <span className="block truncate text-[13px] font-semibold text-foreground transition-colors group-hover/row:text-sky-600 dark:group-hover/row:text-sky-400">
//                             {event.title || `Campaign drive #${i + 1}`}
//                           </span>
//                           <span className="mt-0.5 flex items-center gap-1.5 text-[11px] font-normal capitalize text-muted-foreground">
//                             <CalendarRange className="h-3 w-3" aria-hidden="true" />
//                             {event.eventType?.replace("_", " ") || "Community aid"}
//                           </span>
//                         </span>
//                         <span className="shrink-0 text-right">
//                           <span className="num block text-[13px] font-semibold text-foreground">
//                             {formatEtbCompact(collected)}
//                           </span>
//                           <span className="num block text-[10px] font-normal text-muted-foreground">
//                             of {formatEtbCompact(target)}
//                           </span>
//                         </span>
//                       </span>

//                       <span className="flex items-center gap-2.5">
//                         <ProgressMeter
//                           value={percent}
//                           tone={complete ? "emerald" : "sky"}
//                           label={`${event.title || "Campaign"} progress`}
//                           className="flex-1"
//                         />
//                         <span
//                           className={cn(
//                             "num w-9 shrink-0 text-right text-[11px] font-semibold",
//                             complete ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground"
//                           )}
//                         >
//                           {percent}%
//                         </span>
//                       </span>
//                     </button>
//                   );
//                 })
//               ) : (
//                 <div className="px-1.5 pb-2">
//                   <EmptyState icon={Target} tone="sky" title="No active campaigns" hint="Launch a drive to start collecting toward a goal." />
//                 </div>
//               )}
//             </div>

//             <PanelFooter className="mt-3">
//               <span className="num text-[11px] font-normal text-muted-foreground">
//                 {Math.min(events.length, 3)} of {events.length || 0} shown
//               </span>
//               <Button
//                 variant="ghost"
//                 size="sm"
//                 onClick={() => navigate("/dashboard/campaigns")}
//                 className={cn(
//                   "h-8 gap-1 rounded-lg px-2.5 text-[12px] font-semibold text-sky-700 hover:bg-sky-500/10 dark:text-sky-400",
//                   focusRing,
//                   TONE.sky.ring
//                 )}
//               >
//                 Launch drive
//                 <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
//               </Button>
//             </PanelFooter>
//           </Panel>
//         )}

//         {/* ── LIVE FEED ── */}
//         {show("feed") && (
//           <Panel
//             tone="emerald"
//             interactive
//             className={cn("md:col-span-6", isFiltered ? "lg:col-span-12" : "lg:col-span-4")}
//           >
//             <div ref={feedScopeRef} data-swipe-scope="feed" className="flex h-full flex-col">
//               <PanelHeader
//                 icon={Radio}
//                 tone="emerald"
//                 title="Live feed"
//                 subtitle="System activity stream"
//                 actions={
//                   <ExpandingViewAll
//                     title="All activity"
//                     description="Complete system activity stream"
//                     className="rounded-lg text-[12px]"
//                   >
//                     <div className="space-y-2">
//                       {recentActivitiesExp.length > 0 ? (
//                         recentActivitiesExp.map((act: any, i: number) => (
//                           <div
//                             key={act.id || i}
//                             className="flex items-start gap-3 rounded-xl border border-border/50 bg-muted/40 p-3"
//                           >
//                             <span
//                               aria-hidden="true"
//                               className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary"
//                             />
//                             <div className="min-w-0 flex-1">
//                               <p className="text-[13px] font-medium text-foreground">{act.description}</p>
//                               <p className="num mt-0.5 text-[11px] font-normal text-muted-foreground">
//                                 {act.timestamp ? new Date(act.timestamp).toLocaleString() : "Recent"}
//                               </p>
//                             </div>
//                           </div>
//                         ))
//                       ) : (
//                         <EmptyState icon={Inbox} tone="emerald" title="Nothing logged yet" hint="Donations, families and donor changes appear here." />
//                       )}
//                     </div>
//                   </ExpandingViewAll>
//                 }
//               />

//               <div className="relative z-10 px-5 pt-3.5 sm:px-6">
//                 <SegmentedControl<FilterKey>
//                   size="sm"
//                   items={filterItems}
//                   value={activityFilter}
//                   onChange={setActivityFilter}
//                   ariaLabel="Filter activity stream"
//                   className="w-full"
//                 />
//               </div>

//               {/* timeline — one continuous spine, not 6 detached dots */}
//               <div
//                 className={cn(
//                   "scrollbar-thin relative z-10 mt-3.5 flex-1 overflow-y-auto px-5 pb-4 sm:px-6",
//                   isFiltered ? "max-h-none lg:max-h-[520px]" : "max-h-[268px]"
//                 )}
//                 data-lenis-prevent
//                 aria-live="polite"
//               >
//                 {filteredActivities.length > 0 ? (
//                   <ol className="relative space-y-3 pl-4">
//                     <span
//                       aria-hidden="true"
//                       className="absolute left-[3px] top-1.5 h-[calc(100%-0.75rem)] w-px bg-gradient-to-b from-emerald-500/40 via-border to-transparent"
//                     />
//                     {filteredActivities.map((act: any, i: number) => (
//                       <li key={act.id || i} className="dash-row group/act relative">
//                         <span
//                           aria-hidden="true"
//                           className="absolute -left-4 top-[6px] h-[7px] w-[7px] rounded-full bg-card ring-2 ring-emerald-500/50 transition-[ring-color,background] group-hover/act:bg-emerald-500 group-hover/act:ring-emerald-500"
//                         />
//                         <p className="text-[12px] font-medium leading-relaxed text-foreground/90">
//                           {act.description || "System update recorded"}
//                         </p>
//                         <p className="num mt-0.5 text-[10px] font-normal uppercase tracking-[0.08em] text-muted-foreground">
//                           {act.timestamp
//                             ? new Date(act.timestamp).toLocaleTimeString([], {
//                                 hour: "2-digit",
//                                 minute: "2-digit",
//                               })
//                             : "Just now"}
//                         </p>
//                       </li>
//                     ))}
//                   </ol>
//                 ) : (
//                   <EmptyState
//                     icon={Inbox}
//                     tone="emerald"
//                     title="No activity in this filter"
//                     hint="Try another filter, or swipe to cycle through them."
//                   />
//                 )}
//               </div>
//             </div>
//           </Panel>
//         )}
//       </div>

//       {/* ══ MOBILE DOCK — safe-area aware, 48dp targets, one active indicator ══ */}
//       <nav
//         aria-label="Dashboard sections"
//         className="fixed inset-x-0 bottom-0 z-40 sm:hidden"
//         style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
//       >
//         <div className="mx-auto flex w-[calc(100%-1.5rem)] max-w-md items-center gap-1 rounded-2xl border border-border/50 bg-card/85 p-1.5 shadow-[0_18px_44px_-16px_hsl(200_25%_15%/0.55)] backdrop-blur-2xl">
//           {(
//             [
//               { key: "all", label: "Overview", icon: LayoutGrid, tone: "primary" as const },
//               { key: "donors", label: "Donors", icon: Crown, tone: "amber" as const },
//               { key: "urgent", label: "Urgent", icon: ShieldAlert, tone: "rose" as const, count: urgentCount },
//               { key: "feed", label: "Activity", icon: Activity, tone: "emerald" as const },
//             ] as const
//           ).map((item) => {
//             const active = activeTab === item.key;
//             const t = TONE[item.tone];
//             const Icon = item.icon;
//             return (
//               <button
//                 key={item.key}
//                 type="button"
//                 aria-current={active ? "page" : undefined}
//                 onClick={() => {
//                   setActiveTab(item.key as TabKey);
//                   window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
//                 }}
//                 className={cn(
//                   "relative flex min-h-12 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1.5",
//                   "text-[10px] font-semibold transition-colors duration-200",
//                   active ? t.text : "text-muted-foreground",
//                   focusRing,
//                   t.ring
//                 )}
//               >
//                 <span className="relative">
//                   <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
//                   {"count" in item && item.count > 0 && (
//                     <span className="num absolute -right-2 -top-1.5 grid h-3.5 min-w-3.5 place-items-center rounded-full bg-rose-500 px-1 text-[9px] font-semibold leading-none text-white ring-2 ring-card">
//                       {item.count > 9 ? "9+" : item.count}
//                     </span>
//                   )}
//                 </span>
//                 <span>{item.label}</span>
//                 <span
//                   aria-hidden="true"
//                   className={cn(
//                     "absolute bottom-0.5 h-[2px] rounded-full transition-all duration-300",
//                     active ? "w-4 opacity-100" : "w-0 opacity-0"
//                   )}
//                   style={active ? { background: t.stroke } : undefined}
//                 />
//               </button>
//             );
//           })}

//           <button
//             type="button"
//             onClick={() => navigate(donateUrl)}
//             aria-label="Record a donation"
//             className={cn(
//               "ml-0.5 grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground",
//               "shadow-[0_10px_24px_-10px_hsl(var(--primary)/0.85)] transition-transform active:scale-95",
//               focusRing,
//               TONE.primary.ring
//             )}
//           >
//             <PlusCircle className="h-5 w-5" aria-hidden="true" />
//           </button>
//         </div>
//       </nav>
//     </div>
//   );
// };

// export default Dashboard3;

/**
 * Dashboard3 — Operations, redrawn in a wabi-sabi register.
 *
 * Direction
 *  - One sentence is the hero. The numbers live inside it and link to their pages.
 *  - One open ring (an ensō) is the only graphic flourish: the gap is the share of
 *    donors who did not come back. It is data, not decoration.
 *  - Sections are unboxed and sit on an off-grid, asymmetric 12-col layout. Space and
 *    stitched dividers do the work cards used to do.
 *  - Colour is inherited from the app tokens (--background/--foreground/--primary), so
 *    light and dark follow the shell. Only ochre (gold, "complete") and rubric
 *    (red ink, "act now") are added, and both carry meaning.
 *  - Older columns in the giving chart fade, newer ones are vivid.
 *
 * Motion: GSAP only. Hero words rise through a mask, the ring draws once, section
 * headings reveal when they enter view, columns grow once. Nothing replays on tab,
 * filter or timeframe changes. Reduced motion renders the final state immediately.
 * Smooth scroll: the app's existing Lenis instance. This file does not start another.
 * WebGL: none. Nothing on this screen needs depth.
 *
 * Provenance: Newsreader + Hanken Grotesk + Noto Ethiopic (SIL OFL, Google Fonts).
 * Paper grain is a procedural feTurbulence tile. No imagery, logos, avatars or icon
 * sets are used.
 */