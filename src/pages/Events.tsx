// // ═══════════════════════════════════════════════════════════════════════════
// // Events.tsx — Community Assemblies & Direct Relief Operations
// // ───────────────────────────────────────────────────────────────────────────
// import React, { useEffect, useMemo, useRef, useState } from "react";
// import { useTranslation } from "react-i18next";
// import { useQuery } from "@tanstack/react-query";
// import { Link } from "react-router-dom";
// import { useGSAP } from "@gsap/react";
// import gsap from "gsap";
// import { ScrollTrigger } from "gsap/ScrollTrigger";
// import {
//   Compass,
//   Calendar,
//   Clock,
//   MapPin,
//   Users,
//   Check,
//   ArrowUpRight,
//   CheckCircle2,
//   Sparkles,
//   UtensilsCrossed,
//   Stethoscope,
//   Briefcase,
//   LayoutGrid,
//   Package,
//   HandCoins,
//   Megaphone,
// } from "lucide-react";
// import {
//   EDITORIAL_ASSETS,
//   EditorialImage,
//   EditorialFilmFilter,
//   BotanicalBranchSVG,
//   HighlandSunSVG,
//   ClayVesselSVG,
//   TibebEmblem,
// } from "@/components/ui/EditorialMedia";
// import { eventApi } from "@/services/api.service";
// import type { Event } from "@/types/api";

// gsap.registerPlugin(ScrollTrigger);

// type FilterCategory =
//   | "All Events"
//   | "Food Aid"
//   | "Medical"
//   | "Job Support"
//   | "Distribution"
//   | "Fundraising"
//   | "Awareness"
//   | "Other";

// const FILTERS: FilterCategory[] = [
//   "All Events",
//   "Food Aid",
//   "Medical",
//   "Job Support",
//   "Distribution",
//   "Fundraising",
//   "Awareness",
//   "Other",
// ];

// const FILTER_META: Record<
//   FilterCategory,
//   {
//     icon: React.ComponentType<{ className?: string }>;
//     amharic: string;
//     activeClass: string;
//     idleClass: string;
//   }
// > = {
//   "All Events": {
//     icon: LayoutGrid,
//     amharic: "ሁሉም",
//     activeClass: "bg-primary text-primary-foreground border-primary shadow-glow",
//     idleClass:
//       "bg-card/70 text-muted-foreground border-border/80 hover:border-primary/40 hover:text-foreground",
//   },
//   "Food Aid": {
//     icon: UtensilsCrossed,
//     amharic: "የምግብ ድጋፍ",
//     activeClass: "bg-emerald-600 text-white border-emerald-500 shadow-glow",
//     idleClass:
//       "bg-emerald-950/20 text-emerald-400 border-emerald-900/60 hover:border-emerald-500/50",
//   },
//   Medical: {
//     icon: Stethoscope,
//     amharic: "የህክምና",
//     activeClass: "bg-red-600 text-white border-red-500 shadow-glow",
//     idleClass:
//       "bg-red-950/20 text-red-400 border-red-900/60 hover:border-red-500/50",
//   },
//   "Job Support": {
//     icon: Briefcase,
//     amharic: "የስራ ዕድል",
//     activeClass: "bg-blue-600 text-white border-blue-500 shadow-glow",
//     idleClass:
//       "bg-blue-950/20 text-blue-400 border-blue-900/60 hover:border-blue-500/50",
//   },
//   Distribution: {
//     icon: Package,
//     amharic: "ስርጭት",
//     activeClass: "bg-teal-600 text-white border-teal-500 shadow-glow",
//     idleClass:
//       "bg-teal-950/20 text-teal-400 border-teal-900/60 hover:border-teal-500/50",
//   },
//   Fundraising: {
//     icon: HandCoins,
//     amharic: "የገቢ ማሰባሰቢያ",
//     activeClass: "bg-amber-600 text-white border-amber-500 shadow-glow",
//     idleClass:
//       "bg-amber-950/20 text-amber-400 border-amber-900/60 hover:border-amber-500/50",
//   },
//   Awareness: {
//     icon: Megaphone,
//     amharic: "ግንዛቤ ማስጨበጥ",
//     activeClass: "bg-violet-600 text-white border-violet-500 shadow-glow",
//     idleClass:
//       "bg-violet-950/20 text-violet-400 border-violet-900/60 hover:border-violet-500/50",
//   },
//   Other: {
//     icon: Sparkles,
//     amharic: "ልዩ ዝግጅት",
//     activeClass: "bg-accent text-accent-foreground border-accent shadow-glow",
//     idleClass:
//       "bg-card/70 text-muted-foreground border-border/80 hover:border-accent/40",
//   },
// };

// const API_CATEGORY_MAP: Record<string, FilterCategory> = {
//   food_package: "Food Aid",
//   medical_aid: "Medical",
//   job_opportunity: "Job Support",
//   distribution: "Distribution",
//   fundraising: "Fundraising",
//   awareness: "Awareness",
//   other: "Other",
// };

// const DEMO_EVENTS: Event[] = [
//   {
//     _id: "demo-food-1",
//     title: "Kirkos Neighborhood Direct Grain Basket Assembly",
//     description:
//       "Direct municipal food parcel mobilization delivering teff, wheat, oil, and lentils to 120 verified elderly households and single mothers in Kirkos Sub-City.",
//     eventType: "food_package",
//     status: "upcoming",
//     isActive: true,
//     eventDate: new Date(Date.now() + 7 * 86400000).toISOString(),
//     startDate: new Date(Date.now() + 7 * 86400000).toISOString(),
//     endDate: new Date(Date.now() + 7 * 86400000 + 4 * 3600000).toISOString(),
//     location: "Kirkos Sub-City, Woreda 03 Center, Addis Ababa",
//     participantCount: 120,
//     collectedAmount: 145000,
//     createdAt: new Date().toISOString(),
//     imageUrls: EDITORIAL_ASSETS.hero.secondaryDetail,
//   },
//   {
//     _id: "demo-medical-1",
//     title: "Highland Pediatric Health Screening & Surgical Referral",
//     description:
//       "Free specialized pediatric cardiovascular examinations, congenital screening, and vital medicine distribution conducted by volunteer surgeons and nurses.",
//     eventType: "medical_aid",
//     status: "upcoming",
//     isActive: true,
//     eventDate: new Date(Date.now() + 12 * 86400000).toISOString(),
//     startDate: new Date(Date.now() + 12 * 86400000).toISOString(),
//     endDate: new Date(Date.now() + 12 * 86400000 + 6 * 3600000).toISOString(),
//     location: "Yekatit 12 Hospital Outreach Pavilion, Addis Ababa",
//     participantCount: 180,
//     collectedAmount: 220000,
//     createdAt: new Date().toISOString(),
//     imageUrls: EDITORIAL_ASSETS.whoWeServe.disability,
//   },
//   {
//     _id: "demo-food-2",
//     title: "Merkato Emergency Winter Nutrition & Blanket Relief",
//     description:
//       "Emergency high-calorie nutrient packs, warm wool blankets, and hygienic stewardship baskets distributed directly to unhoused families near the central market.",
//     eventType: "food_package",
//     status: "upcoming",
//     isActive: true,
//     eventDate: new Date(Date.now() + 16 * 86400000).toISOString(),
//     startDate: new Date(Date.now() + 16 * 86400000).toISOString(),
//     endDate: new Date(Date.now() + 16 * 86400000 + 4 * 3600000).toISOString(),
//     location: "Merkato Community Hall, Addis Ababa",
//     participantCount: 200,
//     collectedAmount: 180000,
//     createdAt: new Date().toISOString(),
//     imageUrls: EDITORIAL_ASSETS.navChapters[1],
//   },
//   {
//     _id: "demo-job-1",
//     title: "Household Artisan & Loom Weaving Apprenticeship",
//     description:
//       "Vocational stewardship workshop providing weaving looms, raw cotton fibers, and merchant bookkeeping skills to single mothers seeking economic independence.",
//     eventType: "job_opportunity",
//     status: "upcoming",
//     isActive: true,
//     eventDate: new Date(Date.now() + 21 * 86400000).toISOString(),
//     startDate: new Date(Date.now() + 21 * 86400000).toISOString(),
//     endDate: new Date(Date.now() + 21 * 86400000 + 5 * 3600000).toISOString(),
//     location: "Amana Craft Guild, Shiromeda, Addis Ababa",
//     participantCount: 65,
//     collectedAmount: 95000,
//     createdAt: new Date().toISOString(),
//     imageUrls: EDITORIAL_ASSETS.whoWeServe.singleMother,
//   },
// ];

// function getCategory(eventType: string): FilterCategory {
//   return API_CATEGORY_MAP[eventType] ?? "Other";
// }

// function formatDate(dateStr?: string) {
//   if (!dateStr) return { day: "--", month: "", full: "Date TBD", time: "" };
//   const d = new Date(dateStr);
//   if (isNaN(d.getTime()))
//     return { day: "--", month: "", full: "Date TBD", time: "" };
//   return {
//     day: d.getDate().toString().padStart(2, "0"),
//     month: d.toLocaleString("en-US", { month: "short" }),
//     full: d.toLocaleDateString("en-US", {
//       weekday: "long",
//       year: "numeric",
//       month: "long",
//       day: "numeric",
//     }),
//     time: d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
//   };
// }

// function formatTimeRange(startDate?: string, endDate?: string): string {
//   const start = formatDate(startDate);
//   const end = formatDate(endDate);
//   if (!start.time) return "";
//   if (end.time && endDate !== startDate) {
//     return `${start.time} – ${end.time}`;
//   }
//   return start.time;
// }

// export default function Events() {
//   const { t } = useTranslation();
//   const [filter, setFilter] = useState<FilterCategory>("All Events");
//   const pageRef = useRef<HTMLElement>(null);
//   const gridRef = useRef<HTMLDivElement>(null);

//   // Live Addis Ababa Telemetry Clock
//   const [eatTime, setEatTime] = useState("");
//   useEffect(() => {
//     const updateTime = () => {
//       const now = new Date();
//       setEatTime(
//         now.toLocaleTimeString("en-US", {
//           timeZone: "Africa/Addis_Ababa",
//           hour12: false,
//           hour: "2-digit",
//           minute: "2-digit",
//           second: "2-digit",
//         })
//       );
//     };
//     updateTime();
//     const interval = setInterval(updateTime, 1000);
//     return () => clearInterval(interval);
//   }, []);

//   const { data, isLoading, error } = useQuery({
//     queryKey: ["events"],
//     queryFn: async () => {
//       const params: any = { page: 1, limit: 12, status: "ongoing" };
//       try {
//         const response = await eventApi.getAll(params);
//         return response?.data?.[0] ?? response?.data;
//       } catch (err) {
//         console.warn("Event API query fallback to demo data:", err);
//         return null;
//       }
//     },
//     staleTime: 5 * 60 * 1000,
//     gcTime: 30 * 60 * 1000,
//     refetchOnWindowFocus: false,
//   });

//   const raw = data;
//   const paginated = Array.isArray(raw) ? raw[0] : raw;

//   const allEvents: Event[] = useMemo(() => {
//     const apiEvents = (paginated?.data ?? []).filter(
//       (e: Event) =>
//         e.isActive !== false && ["upcoming", "ongoing"].includes(e.status)
//     );
//     return apiEvents.length > 0 ? apiEvents : DEMO_EVENTS;
//   }, [paginated]);

//   const sortedEvents = useMemo(() => {
//     return [...allEvents].sort((a, b) => {
//       const dateA = new Date(
//         a.eventDate || a.startDate || a.createdAt
//       ).getTime();
//       const dateB = new Date(
//         b.eventDate || b.startDate || b.createdAt
//       ).getTime();
//       return dateA - dateB;
//     });
//   }, [allEvents]);

//   const filtered = useMemo(() => {
//     return filter === "All Events"
//       ? sortedEvents
//       : sortedEvents.filter((e) => getCategory(e.eventType) === filter);
//   }, [sortedEvents, filter]);

//   // GSAP Entrance Choreography
//   useGSAP(
//     () => {
//       if (!gridRef.current) return;
//       const reduced =
//         typeof window !== "undefined" &&
//         window.matchMedia("(prefers-reduced-motion: reduce)").matches;

//       const cards = gridRef.current.querySelectorAll(".event-dossier-card");
//       if (cards.length === 0) return;

//       if (reduced) {
//         gsap.set(cards, { opacity: 1, y: 0 });
//         return;
//       }

//       gsap.fromTo(
//         cards,
//         { opacity: 0, y: 28, scale: 0.98 },
//         {
//           opacity: 1,
//           y: 0,
//           scale: 1,
//           duration: 0.65,
//           stagger: 0.08,
//           ease: "power2.out",
//           scrollTrigger: {
//             trigger: gridRef.current,
//             start: "top 85%",
//             once: true,
//           },
//         }
//       );
//     },
//     { scope: pageRef, dependencies: [filtered] }
//   );

//   return (
//     <div className="landing-theme min-h-screen bg-background text-foreground relative selection:bg-primary/20 selection:text-primary">
//       <EditorialFilmFilter />

//       <main ref={pageRef} className="relative z-10 pt-24 sm:pt-28 pb-20 sm:pb-28">
//         {/* Subtle Ambient Glows */}
//         <div
//           aria-hidden="true"
//           className="pointer-events-none absolute top-12 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[420px] opacity-35 dark:opacity-25"
//           style={{
//             background:
//               "radial-gradient(ellipse 65% 50% at 50% 20%, hsl(var(--primary) / 0.15), transparent 70%)",
//           }}
//         />

//         <div className="container mx-auto px-4 sm:px-6 lg:px-8">
//           {/* ── Top Municipal Telemetry & Archival Kicker ────────────────── */}
//           <div className="flex flex-wrap items-center justify-between gap-4 pb-4 mb-8 border-b border-border/70 text-xs font-mono uppercase tracking-[0.2em] text-muted-foreground">
//             <div className="flex items-center gap-2.5 text-primary font-semibold">
//               <Compass
//                 className="w-3.5 h-3.5 animate-spin"
//                 style={{ animationDuration: "20s" }}
//               />
//               <span>02 /</span>
//               <span className="text-foreground tracking-[0.22em]">
//                 FIELD OPERATIONS · የማህበረሰብ ዝግጅቶች
//               </span>
//             </div>

//             <div className="flex items-center gap-4 text-[11px] tabular-nums">
//               <span className="hidden sm:inline-flex items-center gap-1.5 text-muted-foreground">
//                 <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
//                 <span>ADDIS ABABA 09°01'N 38°44'E</span>
//               </span>
//               <span className="px-2.5 py-0.5 rounded-full bg-primary/10 border border-primary/25 text-primary font-medium">
//                 UTC+3 {eatTime || "12:00:00"}
//               </span>
//             </div>
//           </div>

//           {/* ── Monumental Editorial Header ─────────────────────────────── */}
//           <div className="max-w-4xl mb-12 sm:mb-16">
//             <h1 className="font-display font-black tracking-[-0.03em] leading-[0.98] text-[clamp(2.25rem,5.2vw,4.5rem)] text-foreground mb-6">
//               {t("events.title", "Community Assemblies & Direct Relief Operations")}
//             </h1>
//             <p className="font-serif italic text-lg sm:text-xl text-foreground/80 leading-relaxed max-w-2xl">
//               {t(
//                 "events.subtitle",
//                 "Verifiable humanitarian deployments across Addis Ababa and regional highland provinces. Every assembly is organized alongside community elders, delivering direct nutrition, surgical care, and dignity-first family grants without intermediaries."
//               )}
//             </p>
//           </div>

//           {/* ── Tactile Category Ledger / Filter Capsules ────────────────── */}
//           <div className="mb-12 sm:mb-16">
//             <div className="flex items-center justify-between mb-4">
//               <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-muted-foreground">
//                 DISPATCH FILTER // {filtered.length} ACTIVE OPERATIONAL RECORDS
//               </span>
//               <span className="text-[11px] font-mono uppercase tracking-[0.16em] text-primary hidden sm:inline">
//                 AGENCY REG. NO. 4182
//               </span>
//             </div>

//             <div className="p-2 sm:p-2.5 rounded-2xl bg-card/60 backdrop-blur-xl border border-white/[0.08] shadow-sm">
//               <div className="flex flex-wrap gap-2 sm:gap-2.5">
//                 {FILTERS.map((cat) => {
//                   const meta = FILTER_META[cat];
//                   const Icon = meta.icon;
//                   const isActive = filter === cat;
//                   const count =
//                     cat === "All Events"
//                       ? sortedEvents.length
//                       : sortedEvents.filter(
//                           (e) => getCategory(e.eventType) === cat
//                         ).length;

//                   return (
//                     <button
//                       key={cat}
//                       type="button"
//                       onClick={() => setFilter(cat)}
//                       aria-pressed={isActive}
//                       className={`group inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-mono uppercase tracking-[0.14em] transition-all duration-200 active:scale-[0.97] ${
//                         isActive ? meta.activeClass : meta.idleClass
//                       }`}
//                     >
//                       <Icon className="w-3.5 h-3.5 shrink-0" />
//                       <span>{t(`events.filter.${cat}`, cat)}</span>
//                       <span className="text-[10px] opacity-75 font-serif italic tracking-normal">
//                         ({count})
//                       </span>
//                       {isActive && (
//                         <Check className="w-3 h-3 text-current ml-0.5" />
//                       )}
//                     </button>
//                   );
//                 })}
//               </div>
//             </div>
//           </div>

//           {/* ── Event Dossier Grid ──────────────────────────────────────── */}
//           {isLoading ? (
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
//               {[1, 2, 3, 4].map((n) => (
//                 <div
//                   key={n}
//                   className="rounded-3xl border border-white/[0.08] bg-card/80 p-6 space-y-4 animate-pulse"
//                 >
//                   <div className="aspect-[16/9] w-full rounded-2xl bg-muted/60" />
//                   <div className="h-6 w-3/4 rounded-lg bg-muted/60" />
//                   <div className="h-4 w-full rounded-lg bg-muted/40" />
//                   <div className="h-4 w-1/2 rounded-lg bg-muted/40" />
//                 </div>
//               ))}
//             </div>
//           ) : error ? (
//             <div className="rounded-3xl border border-white/[0.08] bg-card/70 p-12 text-center max-w-xl mx-auto">
//               <p className="font-serif italic text-lg text-muted-foreground mb-6">
//                 {t(
//                   "events.error",
//                   "Unable to sync remote operational registry. Loading cached highland records."
//                 )}
//               </p>
//               <button
//                 type="button"
//                 onClick={() => window.location.reload()}
//                 className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-primary text-primary-foreground font-mono text-xs uppercase tracking-[0.16em] font-semibold active:scale-[0.97] transition-all"
//               >
//                 Retry Telemetry Sync
//               </button>
//             </div>
//           ) : filtered.length === 0 ? (
//             <div className="rounded-3xl border border-border/80 bg-card/70 p-16 text-center max-w-xl mx-auto">
//               <TibebEmblem className="w-12 h-12 text-primary/40 mx-auto mb-4" />
//               <h3 className="font-display font-bold text-lg text-foreground mb-2">
//                 {t("events.emptyTitle", "No Scheduled Field Deployments")}
//               </h3>
//               <p className="font-serif italic text-sm text-muted-foreground mb-6">
//                 {t(
//                   "events.emptyDesc",
//                   "There are currently no scheduled assemblies matching this taxonomy. View all deployments to see ongoing humanitarian actions."
//                 )}
//               </p>
//               <button
//                 type="button"
//                 onClick={() => setFilter("All Events")}
//                 className="inline-flex items-center gap-2 px-5 py-2 rounded-full border border-primary/40 bg-primary/10 text-primary font-mono text-xs uppercase tracking-[0.16em] active:scale-[0.97] transition-all"
//               >
//                 Reset Filter
//               </button>
//             </div>
//           ) : (
//             <div
//               ref={gridRef}
//               className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8"
//             >
//               {filtered.map((event, i) => {
//                 const dateObj = formatDate(event.eventDate || event.startDate);
//                 const timeRange =
//                   formatTimeRange(event.startDate, event.endDate) ||
//                   dateObj.time;
//                 const category = getCategory(event.eventType);
//                 const Watermark =
//                   i % 3 === 0
//                     ? HighlandSunSVG
//                     : i % 3 === 1
//                     ? BotanicalBranchSVG
//                     : ClayVesselSVG;

//                 return (
//                   <article
//                     key={event._id}
//                     className="event-dossier-card group relative rounded-3xl border border-border/90 bg-card/90 backdrop-blur-2xl p-6 sm:p-8 flex flex-col justify-between overflow-hidden transition-all duration-300 hover:border-primary/45 hover:shadow-2xl will-change-transform"
//                   >
//                     {/* Cultural Engraving Watermark */}
//                     <div
//                       aria-hidden="true"
//                       className="pointer-events-none absolute -right-6 -bottom-6 text-primary/[0.05] transition-transform duration-700 ease-out group-hover:scale-105"
//                     >
//                       <Watermark className="w-56 h-56" />
//                     </div>

//                     <div>
//                       {/* Top Header Row: Category Badge + Date Stamp */}
//                       <div className="relative z-10 flex items-center justify-between gap-3 mb-5">
//                         <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 border border-primary/30 text-[11px] font-mono uppercase tracking-[0.16em] font-semibold text-primary">
//                           <span className="w-1.5 h-1.5 rounded-full bg-primary" />
//                           <span>{category}</span>
//                         </span>

//                         <div className="inline-flex items-center gap-2 text-xs font-mono text-muted-foreground tabular-nums">
//                           <Calendar className="w-3.5 h-3.5 text-primary" />
//                           <span>
//                             {dateObj.month} {dateObj.day}
//                           </span>
//                         </div>
//                       </div>

//                       {/* Editorial Photographic Plate */}
//                       <div className="relative z-10 aspect-[16/9] w-full rounded-2xl overflow-hidden border border-white/[0.08] mb-6 bg-muted">
//                         <EditorialImage
//                           src={
//                             event.imageUrls?.split(",")?.[0]?.trim() ||
//                             EDITORIAL_ASSETS.navChapters[1]
//                           }
//                           alt={event.title}
//                           fallbackIndex={i % 4}
//                           containerClassName="w-full h-full"
//                         />
//                         <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
//                         <div className="absolute bottom-3 left-3 text-[11px] font-mono text-white/90 bg-black/50 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/20">
//                           {event.location ? event.location.split(",")[0] : "Addis Ababa"}
//                         </div>
//                       </div>

//                       {/* Monumental Event Title */}
//                       <h2 className="relative z-10 font-display font-bold text-xl sm:text-2xl text-foreground leading-snug mb-3 group-hover:text-primary transition-colors">
//                         {event.title}
//                       </h2>

//                       {/* Body Description */}
//                       <p className="relative z-10 text-xs sm:text-sm text-muted-foreground leading-relaxed line-clamp-3 mb-6">
//                         {event.description}
//                       </p>
//                     </div>

//                     {/* Operational Coordinates & Action Footnote */}
//                     <div className="relative z-10 pt-5 border-t border-border/70 space-y-4">
//                       <div className="grid grid-cols-2 gap-3 text-xs text-muted-foreground">
//                         <div className="flex items-center gap-2">
//                           <Clock className="w-3.5 h-3.5 text-primary shrink-0" />
//                           <span className="truncate">{timeRange}</span>
//                         </div>
//                         <div className="flex items-center gap-2 justify-end">
//                           <Users className="w-3.5 h-3.5 text-primary shrink-0" />
//                           <span>
//                             {event.participantCount || 100}+ Expected
//                           </span>
//                         </div>
//                       </div>

//                       <div className="flex items-center justify-between gap-3 pt-2">
//                         <div className="flex items-center gap-1.5 text-[11px] font-mono text-muted-foreground">
//                           <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
//                           <span>Verified Assembly</span>
//                         </div>

//                         <Link
//                           to="/payment"
//                           className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-primary-foreground font-mono text-xs uppercase tracking-[0.14em] font-semibold active:scale-[0.97] transition-all hover:shadow-glow shrink-0"
//                         >
//                           <span>Support Assembly</span>
//                           <ArrowUpRight className="w-3.5 h-3.5" />
//                         </Link>
//                       </div>
//                     </div>
//                   </article>
//                 );
//               })}
//             </div>
//           )}
//         </div>
//       </main>
//     </div>
//   );
// }

// ═══════════════════════════════════════════════════════════════════════════
// Events.tsx — Community Assemblies & Direct Relief Operations
// ───────────────────────────────────────────────────────────────────────────
import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { TransitionLink } from "@/components/ViewTransition";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  Compass,
  Calendar,
  Clock,
  MapPin,
  Users,
  ArrowUpRight,
  CheckCircle2,
  Sparkles,
  UtensilsCrossed,
  Stethoscope,
  Briefcase,
  LayoutGrid,
  Package,
  HandCoins,
  Megaphone,
} from "lucide-react";
import {
  EDITORIAL_ASSETS,
  EditorialImage,
  EditorialFilmFilter,
  BotanicalBranchSVG,
  HighlandSunSVG,
  ClayVesselSVG,
  TibebEmblem,
} from "@/components/ui/EditorialMedia";
import { eventApi } from "@/services/api.service";
import type { Event } from "@/types/api";

gsap.registerPlugin(ScrollTrigger);

/* ------------------------------------------------------------------ */
/* Shared helpers                                                      */
/* ------------------------------------------------------------------ */

const TZ = "Africa/Addis_Ababa";
const EASE_OUT = "power4.out"; // ≈ cubic-bezier(0.23, 1, 0.32, 1)

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Shared focus + hover-gating fragments so every pressable behaves the same.
const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background";

// Mono is Latin-only; uppercase/tracking mangle Ge'ez. Opt Amharic out of both.
const Am = ({ children }: { children: ReactNode }) => (
  <span lang="am" className="font-sans normal-case tracking-normal">
    {children}
  </span>
);

// en-GB: en-US + hour12:false can render midnight as "24:00:00".
const eatFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: TZ,
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

// Isolated so the per-second tick re-renders one <span>, not the page and the event grid.
function EatClock() {
  const [time, setTime] = useState(() => eatFormatter.format(new Date()));

  useEffect(() => {
    let timeout: number;
    const tick = () => setTime(eatFormatter.format(new Date()));
    const schedule = () => {
      timeout = window.setTimeout(() => {
        tick();
        schedule();
      }, 1000 - (Date.now() % 1000));
    };
    schedule();
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearTimeout(timeout);
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);

  return <span className="tabular-nums">{time}</span>;
}

/* ------------------------------------------------------------------ */
/* Categories                                                          */
/* ------------------------------------------------------------------ */

type FilterCategory =
  | "All Events"
  | "Food Aid"
  | "Medical"
  | "Job Support"
  | "Distribution"
  | "Fundraising"
  | "Awareness"
  | "Other";

const FILTERS: FilterCategory[] = [
  "All Events",
  "Food Aid",
  "Medical",
  "Job Support",
  "Distribution",
  "Fundraising",
  "Awareness",
  "Other",
];

// Idle tints carry a light-theme variant: the *-950 / *-400 pairs are dark-theme only.
const FILTER_META: Record<
  FilterCategory,
  {
    icon: React.ComponentType<{ className?: string }>;
    amharic: string;
    activeClass: string;
    idleClass: string;
  }
> = {
  "All Events": {
    icon: LayoutGrid,
    amharic: "ሁሉም",
    activeClass: "bg-primary text-primary-foreground border-primary shadow-glow",
    idleClass:
      "bg-card/70 text-muted-foreground border-border/80 [@media(hover:hover)]:hover:border-primary/40 [@media(hover:hover)]:hover:text-foreground",
  },
  "Food Aid": {
    icon: UtensilsCrossed,
    amharic: "የምግብ ድጋፍ",
    activeClass: "bg-emerald-600 text-white border-emerald-500 shadow-glow",
    idleClass:
      "bg-emerald-500/10 text-emerald-700 border-emerald-600/25 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/60 [@media(hover:hover)]:hover:border-emerald-500/50",
  },
  Medical: {
    icon: Stethoscope,
    amharic: "የህክምና",
    activeClass: "bg-red-600 text-white border-red-500 shadow-glow",
    idleClass:
      "bg-red-500/10 text-red-700 border-red-600/25 dark:bg-red-950/20 dark:text-red-400 dark:border-red-900/60 [@media(hover:hover)]:hover:border-red-500/50",
  },
  "Job Support": {
    icon: Briefcase,
    amharic: "የስራ ዕድል",
    activeClass: "bg-blue-600 text-white border-blue-500 shadow-glow",
    idleClass:
      "bg-blue-500/10 text-blue-700 border-blue-600/25 dark:bg-blue-950/20 dark:text-blue-400 dark:border-blue-900/60 [@media(hover:hover)]:hover:border-blue-500/50",
  },
  Distribution: {
    icon: Package,
    amharic: "ስርጭት",
    activeClass: "bg-teal-600 text-white border-teal-500 shadow-glow",
    idleClass:
      "bg-teal-500/10 text-teal-700 border-teal-600/25 dark:bg-teal-950/20 dark:text-teal-400 dark:border-teal-900/60 [@media(hover:hover)]:hover:border-teal-500/50",
  },
  Fundraising: {
    icon: HandCoins,
    amharic: "የገቢ ማሰባሰቢያ",
    activeClass: "bg-amber-600 text-white border-amber-500 shadow-glow",
    idleClass:
      "bg-amber-500/10 text-amber-700 border-amber-600/25 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900/60 [@media(hover:hover)]:hover:border-amber-500/50",
  },
  Awareness: {
    icon: Megaphone,
    amharic: "ግንዛቤ ማስጨበጥ",
    activeClass: "bg-violet-600 text-white border-violet-500 shadow-glow",
    idleClass:
      "bg-violet-500/10 text-violet-700 border-violet-600/25 dark:bg-violet-950/20 dark:text-violet-400 dark:border-violet-900/60 [@media(hover:hover)]:hover:border-violet-500/50",
  },
  Other: {
    icon: Sparkles,
    amharic: "ልዩ ዝግጅት",
    activeClass: "bg-accent text-accent-foreground border-accent shadow-glow",
    idleClass:
      "bg-card/70 text-muted-foreground border-border/80 [@media(hover:hover)]:hover:border-accent/40",
  },
};

const API_CATEGORY_MAP: Record<string, FilterCategory> = {
  food_package: "Food Aid",
  medical_aid: "Medical",
  job_opportunity: "Job Support",
  distribution: "Distribution",
  fundraising: "Fundraising",
  awareness: "Awareness",
  other: "Other",
};

const DEMO_EVENTS: Event[] = [
  {
    _id: "demo-food-1",
    title: "Kirkos Neighborhood Direct Grain Basket Assembly",
    description:
      "Direct municipal food parcel mobilization delivering teff, wheat, oil, and lentils to 120 verified elderly households and single mothers in Kirkos Sub-City.",
    eventType: "food_package",
    status: "upcoming",
    isActive: true,
    eventDate: new Date(Date.now() + 7 * 86400000).toISOString(),
    startDate: new Date(Date.now() + 7 * 86400000).toISOString(),
    endDate: new Date(Date.now() + 7 * 86400000 + 4 * 3600000).toISOString(),
    location: "Kirkos Sub-City, Woreda 03 Center, Addis Ababa",
    participantCount: 120,
    collectedAmount: 145000,
    createdAt: new Date().toISOString(),
    imageUrls: EDITORIAL_ASSETS.hero.secondaryDetail,
  },
  {
    _id: "demo-medical-1",
    title: "Highland Pediatric Health Screening & Surgical Referral",
    description:
      "Free specialized pediatric cardiovascular examinations, congenital screening, and vital medicine distribution conducted by volunteer surgeons and nurses.",
    eventType: "medical_aid",
    status: "upcoming",
    isActive: true,
    eventDate: new Date(Date.now() + 12 * 86400000).toISOString(),
    startDate: new Date(Date.now() + 12 * 86400000).toISOString(),
    endDate: new Date(Date.now() + 12 * 86400000 + 6 * 3600000).toISOString(),
    location: "Yekatit 12 Hospital Outreach Pavilion, Addis Ababa",
    participantCount: 180,
    collectedAmount: 220000,
    createdAt: new Date().toISOString(),
    imageUrls: EDITORIAL_ASSETS.whoWeServe.disability,
  },
  {
    _id: "demo-food-2",
    title: "Merkato Emergency Winter Nutrition & Blanket Relief",
    description:
      "Emergency high-calorie nutrient packs, warm wool blankets, and hygienic stewardship baskets distributed directly to unhoused families near the central market.",
    eventType: "food_package",
    status: "upcoming",
    isActive: true,
    eventDate: new Date(Date.now() + 16 * 86400000).toISOString(),
    startDate: new Date(Date.now() + 16 * 86400000).toISOString(),
    endDate: new Date(Date.now() + 16 * 86400000 + 4 * 3600000).toISOString(),
    location: "Merkato Community Hall, Addis Ababa",
    participantCount: 200,
    collectedAmount: 180000,
    createdAt: new Date().toISOString(),
    imageUrls: EDITORIAL_ASSETS.navChapters[1],
  },
  {
    _id: "demo-job-1",
    title: "Household Artisan & Loom Weaving Apprenticeship",
    description:
      "Vocational stewardship workshop providing weaving looms, raw cotton fibers, and merchant bookkeeping skills to single mothers seeking economic independence.",
    eventType: "job_opportunity",
    status: "upcoming",
    isActive: true,
    eventDate: new Date(Date.now() + 21 * 86400000).toISOString(),
    startDate: new Date(Date.now() + 21 * 86400000).toISOString(),
    endDate: new Date(Date.now() + 21 * 86400000 + 5 * 3600000).toISOString(),
    location: "Amana Craft Guild, Shiromeda, Addis Ababa",
    participantCount: 65,
    collectedAmount: 95000,
    createdAt: new Date().toISOString(),
    imageUrls: EDITORIAL_ASSETS.whoWeServe.singleMother,
  },
];

function getCategory(eventType: string): FilterCategory {
  return API_CATEGORY_MAP[eventType] ?? "Other";
}

// Events happen in Addis, so format in Addis time. Otherwise a diaspora visitor sees
// shifted hours (and potentially the wrong day) in their own zone.
function formatDate(dateStr?: string) {
  if (!dateStr) return { day: "--", month: "", full: "Date TBD", time: "" };
  const d = new Date(dateStr);
  if (isNaN(d.getTime()))
    return { day: "--", month: "", full: "Date TBD", time: "" };
  return {
    day: d.toLocaleDateString("en-US", { day: "2-digit", timeZone: TZ }),
    month: d.toLocaleDateString("en-US", { month: "short", timeZone: TZ }),
    full: d.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      timeZone: TZ,
    }),
    time: d.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      timeZone: TZ,
    }),
  };
}

function formatTimeRange(startDate?: string, endDate?: string): string {
  const start = formatDate(startDate);
  const end = formatDate(endDate);
  if (!start.time) return "";
  if (end.time && endDate !== startDate) {
    return `${start.time} – ${end.time}`;
  }
  return start.time;
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function Events() {
  const { t } = useTranslation();
  const [filter, setFilter] = useState<FilterCategory>("All Events");
  const pageRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  // Which cards are already on screen, and whether the first scroll reveal has run.
  const seenIds = useRef<Set<string>>(new Set());
  const hasRevealed = useRef(false);

  const { data, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: ["events"],
    queryFn: async () => {
      const params: any = { page: 1, limit: 12, status: "ongoing" };
      try {
        const response = await eventApi.getAll(params);
        return response?.data?.[0] ?? response?.data;
      } catch (err) {
        console.warn("Event API query fallback to demo data:", err);
        return null;
      }
    },
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  const raw = data;
  const paginated = Array.isArray(raw) ? raw[0] : raw;

  const allEvents: Event[] = useMemo(() => {
    const apiEvents = (paginated?.data ?? []).filter(
      (e: Event) =>
        e.isActive !== false && ["upcoming", "ongoing"].includes(e.status)
    );
    return apiEvents.length > 0 ? apiEvents : DEMO_EVENTS;
  }, [paginated]);

  const sortedEvents = useMemo(() => {
    return [...allEvents].sort((a, b) => {
      const dateA = new Date(
        a.eventDate || a.startDate || a.createdAt
      ).getTime();
      const dateB = new Date(
        b.eventDate || b.startDate || b.createdAt
      ).getTime();
      return dateA - dateB;
    });
  }, [allEvents]);

  const filtered = useMemo(() => {
    return filter === "All Events"
      ? sortedEvents
      : sortedEvents.filter((e) => getCategory(e.eventType) === filter);
  }, [sortedEvents, filter]);

  // One pass instead of a filter() per chip per render.
  const counts = useMemo(() => {
    const c = Object.fromEntries(FILTERS.map((f) => [f, 0])) as Record<
      FilterCategory,
      number
    >;
    for (const e of sortedEvents) c[getCategory(e.eventType)]++;
    c["All Events"] = sortedEvents.length;
    return c;
  }, [sortedEvents]);

  // Entrance choreography.
  //  · First load: cards reveal as they scroll in (batched, so simultaneous cards stagger).
  //  · Filter change: a user action repeated many times, so only cards that weren't already
  //    on screen enter, quickly (250ms). Cards that persist across filters don't re-flash.
  useGSAP(
    () => {
      const grid = gridRef.current;
      if (!grid) {
        // Skeleton / empty / error state: reset so the next grid reveals from scratch.
        seenIds.current.clear();
        hasRevealed.current = false;
        return;
      }

      const cards = gsap.utils.toArray<HTMLElement>(".event-dossier-card", grid);
      if (cards.length === 0) return;

      const reduce = prefersReducedMotion();
      const fresh = cards.filter(
        (c) => !seenIds.current.has(c.dataset.eventId ?? "")
      );
      seenIds.current = new Set(cards.map((c) => c.dataset.eventId ?? ""));
      if (fresh.length === 0) return;

      if (!hasRevealed.current) {
        hasRevealed.current = true;
        gsap.set(fresh, { autoAlpha: 0, y: reduce ? 0 : 24 });
        ScrollTrigger.batch(fresh, {
          start: "top 90%",
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, {
              autoAlpha: 1,
              y: 0,
              duration: reduce ? 0.3 : 0.65,
              ease: EASE_OUT,
              stagger: 0.07,
              // A lingering transform would keep every card on its own stacking context.
              clearProps: "transform",
            }),
        });
        document.fonts?.ready.then(() => ScrollTrigger.refresh());
      } else {
        gsap.fromTo(
          fresh,
          { autoAlpha: 0, y: reduce ? 0 : 10 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.25,
            ease: EASE_OUT,
            stagger: 0.03,
            clearProps: "transform",
          }
        );
      }
    },
    {
      scope: pageRef,
      dependencies: [filtered, isLoading],
      revertOnUpdate: true,
    }
  );

  return (
    <div className="landing-theme min-h-[100dvh] bg-background text-foreground relative selection:bg-primary/20 selection:text-primary">
      <EditorialFilmFilter />

      <main ref={pageRef} className="relative z-10 pt-24 sm:pt-28 pb-20 sm:pb-28">
        {/* Subtle Ambient Glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-12 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[420px] opacity-35 dark:opacity-25"
          style={{
            background:
              "radial-gradient(ellipse 65% 50% at 50% 20%, hsl(var(--primary) / 0.15), transparent 70%)",
          }}
        />

        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          {/* ── Telemetry & archival kicker ───────────────────────────── */}
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 pb-4 mb-8 border-b border-border/70 text-xs font-mono uppercase tracking-[0.2em] text-muted-foreground">
            <div className="flex items-center gap-2.5 text-primary font-semibold">
              <Compass
                aria-hidden
                className="w-3.5 h-3.5 shrink-0 animate-spin motion-reduce:animate-none"
                style={{ animationDuration: "20s" }}
              />
              <span>02 /</span>
              <span className="text-foreground tracking-[0.22em]">
                FIELD OPERATIONS · <Am>የማህበረሰብ ዝግጅቶች</Am>
              </span>
            </div>

            <div className="flex items-center gap-4 text-[11px]">
              <span className="hidden sm:inline-flex items-center gap-1.5 text-muted-foreground">
                <span
                  aria-hidden
                  className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse motion-reduce:animate-none"
                />
                <span>ADDIS ABABA 09°01′N 38°44′E</span>
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-primary/10 border border-primary/25 text-primary font-medium">
                UTC+3 <EatClock />
              </span>
            </div>
          </div>

          {/* ── Editorial header ──────────────────────────────────────── */}
          <div className="max-w-4xl mb-12 sm:mb-16">
            <h1 className="font-display font-black tracking-[-0.03em] leading-[0.98] text-[clamp(2.25rem,5.2vw,4.5rem)] text-foreground mb-6 text-balance">
              {t("events.title", "Community Assemblies & Direct Relief Operations")}
            </h1>
            <p className="font-serif italic text-lg sm:text-xl text-foreground/80 leading-relaxed max-w-2xl">
              {t(
                "events.subtitle",
                "Verifiable humanitarian deployments across Addis Ababa and regional highland provinces. Every assembly is organized alongside community elders, delivering direct nutrition, surgical care, and dignity-first family grants without intermediaries."
              )}
            </p>
          </div>

          {/* ── Category filter ───────────────────────────────────────── */}
          <div className="mb-12 sm:mb-16">
            <div className="flex items-center justify-between gap-4 mb-4">
              <span
                aria-live="polite"
                className="text-[11px] font-mono uppercase tracking-[0.2em] text-muted-foreground"
              >
                DISPATCH FILTER //{" "}
                <span className="tabular-nums">{filtered.length}</span> ACTIVE
                OPERATIONAL RECORD{filtered.length === 1 ? "" : "S"}
              </span>
              <span className="text-[11px] font-mono uppercase tracking-[0.16em] text-primary hidden sm:inline shrink-0">
                AGENCY REG. NO. 4182
              </span>
            </div>

            <div className="p-2 sm:p-2.5 rounded-2xl bg-card/60 border border-border/60 shadow-sm">
              <div
                role="group"
                aria-label="Filter events by category"
                className="flex flex-wrap gap-2 sm:gap-2.5"
              >
                {FILTERS.map((cat) => {
                  const meta = FILTER_META[cat];
                  const Icon = meta.icon;
                  const isActive = filter === cat;

                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setFilter(cat)}
                      aria-pressed={isActive}
                      className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-mono uppercase tracking-[0.14em] transition-[background-color,border-color,color,box-shadow,transform] duration-150 ease-out active:scale-[0.97] ${focusRing} ${
                        isActive ? meta.activeClass : meta.idleClass
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden />
                      <span>{t(`events.filter.${cat}`, cat)}</span>
                      <span className="text-[11px] opacity-75 font-serif italic tracking-normal tabular-nums">
                        ({counts[cat]})
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* ── Event grid ────────────────────────────────────────────── */}
          {isLoading ? (
            <div
              role="status"
              aria-label="Loading events"
              className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8"
            >
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  aria-hidden
                  className="rounded-3xl border border-border/60 bg-card p-6 space-y-4 animate-pulse motion-reduce:animate-none"
                >
                  <div className="aspect-[16/9] w-full rounded-2xl bg-muted/60" />
                  <div className="h-6 w-3/4 rounded-lg bg-muted/60" />
                  <div className="h-4 w-full rounded-lg bg-muted/40" />
                  <div className="h-4 w-1/2 rounded-lg bg-muted/40" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="rounded-3xl border border-border/60 bg-card p-12 text-center max-w-xl mx-auto">
              <p className="font-serif italic text-lg text-muted-foreground mb-6 text-pretty">
                {t(
                  "events.error",
                  "Unable to sync remote operational registry. Loading cached highland records."
                )}
              </p>
              <button
                type="button"
                onClick={() => refetch()}
                disabled={isFetching}
                className={`inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-primary text-primary-foreground font-mono text-xs uppercase tracking-[0.16em] font-semibold transition-[transform,opacity] duration-150 ease-out active:scale-[0.97] disabled:opacity-60 disabled:pointer-events-none ${focusRing}`}
              >
                {isFetching ? "Syncing…" : "Retry Telemetry Sync"}
              </button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-3xl border border-border/60 bg-card p-16 text-center max-w-xl mx-auto">
              <TibebEmblem
                aria-hidden
                className="w-12 h-12 text-primary/40 mx-auto mb-4"
              />
              <h2 className="font-display font-bold text-lg text-foreground mb-2">
                {t("events.emptyTitle", "No Scheduled Field Deployments")}
              </h2>
              <p className="font-serif italic text-sm text-muted-foreground mb-6 text-pretty">
                {t(
                  "events.emptyDesc",
                  "There are currently no scheduled assemblies matching this taxonomy. View all deployments to see ongoing humanitarian actions."
                )}
              </p>
              <button
                type="button"
                onClick={() => setFilter("All Events")}
                className={`inline-flex items-center gap-2 px-5 py-2 rounded-full border border-primary/40 bg-primary/10 text-primary font-mono text-xs uppercase tracking-[0.16em] transition-transform duration-150 ease-out active:scale-[0.97] ${focusRing}`}
              >
                Reset Filter
              </button>
            </div>
          ) : (
            <div
              ref={gridRef}
              className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8"
            >
              {filtered.map((event, i) => {
                const dateObj = formatDate(event.eventDate || event.startDate);
                const timeRange =
                  formatTimeRange(event.startDate, event.endDate) ||
                  dateObj.time;
                const category = getCategory(event.eventType);
                const Watermark =
                  i % 3 === 0
                    ? HighlandSunSVG
                    : i % 3 === 1
                    ? BotanicalBranchSVG
                    : ClayVesselSVG;

                return (
                  <article
                    key={event._id}
                    data-event-id={event._id}
                    // transition limited to border-color: a blanket `transition-all` here would
                    // fight GSAP's per-frame inline opacity/transform and smear the entrance.
                    className="event-dossier-card group relative rounded-3xl border border-border/80 bg-card p-6 sm:p-8 flex flex-col justify-between overflow-hidden transition-[border-color] duration-200 ease-out [@media(hover:hover)]:hover:border-primary/45"
                  >
                    {/* Cultural engraving watermark */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-6 -bottom-6 text-primary/[0.05] transition-transform duration-700 ease-out [@media(hover:hover)]:group-hover:scale-105"
                    >
                      <Watermark className="w-56 h-56" />
                    </div>

                    <div>
                      {/* Category badge + date stamp */}
                      <div className="relative z-10 flex items-center justify-between gap-3 mb-5">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 border border-primary/30 text-[11px] font-mono uppercase tracking-[0.16em] font-semibold text-primary">
                          <span
                            aria-hidden
                            className="w-1.5 h-1.5 rounded-full bg-primary"
                          />
                          <span>{t(`events.filter.${category}`, category)}</span>
                        </span>

                        <div className="inline-flex items-center gap-2 text-xs font-mono text-muted-foreground tabular-nums">
                          <Calendar className="w-3.5 h-3.5 text-primary" aria-hidden />
                          <span>
                            {dateObj.month} {dateObj.day}
                          </span>
                        </div>
                      </div>

                      {/* Photographic plate */}
                      <div className="relative z-10 aspect-[16/9] w-full rounded-2xl overflow-hidden border border-border/50 mb-6 bg-muted">
                        <EditorialImage
                          src={
                            event.imageUrls?.split(",")?.[0]?.trim() ||
                            EDITORIAL_ASSETS.navChapters[1]
                          }
                          alt={event.title}
                          fallbackIndex={i % 4}
                          containerClassName="w-full h-full"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
                        <div className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 text-[11px] font-mono text-white/90 bg-black/50 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/20">
                          <MapPin className="w-3 h-3" aria-hidden />
                          <span>
                            {event.location
                              ? event.location.split(",")[0]
                              : "Addis Ababa"}
                          </span>
                        </div>
                      </div>

                      {/* Title */}
                      <h2 className="relative z-10 font-display font-bold text-xl sm:text-2xl text-foreground leading-snug mb-3 text-balance transition-colors duration-150 [@media(hover:hover)]:group-hover:text-primary">
                        {event.title}
                      </h2>

                      {/* Description */}
                      <p className="relative z-10 text-sm text-muted-foreground leading-relaxed line-clamp-3 mb-6">
                        {event.description}
                      </p>
                    </div>

                    {/* Coordinates + action */}
                    <div className="relative z-10 pt-5 border-t border-border/70 space-y-4">
                      {(timeRange || event.participantCount) && (
                        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-xs text-muted-foreground">
                          {timeRange && (
                            <div className="flex items-center gap-2">
                              <Clock className="w-3.5 h-3.5 text-primary shrink-0" aria-hidden />
                              <span className="tabular-nums">{timeRange} EAT</span>
                            </div>
                          )}
                          {!!event.participantCount && (
                            <div className="flex items-center gap-2">
                              <Users className="w-3.5 h-3.5 text-primary shrink-0" aria-hidden />
                              <span className="tabular-nums">
                                {event.participantCount} Expected
                              </span>
                            </div>
                          )}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-1.5 text-[11px] font-mono text-muted-foreground">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" aria-hidden />
                          <span>Verified Assembly</span>
                        </div>

                        <TransitionLink
                          to="/payment"
                          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-primary-foreground font-mono text-xs uppercase tracking-[0.14em] font-semibold transition-[transform,box-shadow] duration-150 ease-out active:scale-[0.97] shrink-0 ${focusRing} [@media(hover:hover)]:hover:shadow-glow`}
                        >
                          <span>Support Assembly</span>
                          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden />
                        </TransitionLink>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}