// import { useRef, useEffect, useState } from "react";
// import { useTranslation } from "react-i18next";
// import { Users, Calendar, Hourglass } from "lucide-react";
// import { useScrollReveal } from "@/hooks/useScrollReveal";
// import SectionHeading from "./SectionHeading1";
// import gsap from "gsap";
// import { heroApi } from "@/services/api.service";
// import type { HeroStats } from "@/types/api";

// // Shared cache key — the hero section populates the same slot, so the impact
// // section renders with real numbers instantly after a refresh.
// const CACHE_KEY = "amana_hero_stats_cache_v1";
// const STALE_MS = 5 * 60 * 1000;

// const FALLBACK = {
//   familiesSupported: 78,
//   eventsThisYear: 24,
//   pendingRequests: 17,
//   raised: 125000,
//   goal: 200000,
//   percent: 62.5,
// };

// const readStatsCache = (): { data: HeroStats; cachedAt: number } | null => {
//   try {
//     const raw = localStorage.getItem(CACHE_KEY);
//     if (!raw) return null;
//     const parsed = JSON.parse(raw);
//     if (!parsed?.data?.counters || !parsed?.data?.progress) return null;
//     return parsed;
//   } catch {
//     return null;
//   }
// };

// const mapStats = (data: HeroStats) => ({
//   familiesSupported: data.counters.familiesSupported,
//   eventsThisYear: data.counters.eventsThisYear,
//   pendingRequests: data.ticker?.aggregates?.urgentFamilies ?? 0,
//   raised: data.progress.raised,
//   goal: data.progress.goal,
//   percent: data.progress.percent,
// });

// export default function ImpactSection() {
//   const { t } = useTranslation();
//   const sectionRef = useRef<HTMLElement>(null);
//   const barRef = useRef<HTMLDivElement>(null);
//   const progressCardRef = useRef<HTMLDivElement>(null);
//   useScrollReveal(sectionRef);

//   const [stats, setStats] = useState(() => {
//     const cached = readStatsCache();
//     return cached ? mapStats(cached.data) : FALLBACK;
//   });

//   useEffect(() => {
//     const cached = readStatsCache();
//     if (cached && Date.now() - cached.cachedAt < STALE_MS) return;

//     heroApi
//       .getStats()
//       .then((res) => {
//         try {
//           localStorage.setItem(
//             CACHE_KEY,
//             JSON.stringify({ data: res.data, cachedAt: Date.now() })
//           );
//         } catch {
//           /* ignore — private mode etc. */
//         }
//         setStats(mapStats(res.data));
//       })
//       .catch((err) => console.warn("Impact stats fetch failed:", err));
//   }, []);

//   useEffect(() => {
//     if (!barRef.current || !progressCardRef.current) return;
//     const ctx = gsap.context(() => {
//       gsap.fromTo(
//         barRef.current,
//         { width: "0%" },
//         {
//           width: `${stats.percent}%`,
//           duration: 1.4,
//           ease: "power3.out",
//           scrollTrigger: { trigger: progressCardRef.current, start: "top 85%", once: true },
//           invalidateOnRefresh: true,
//         }
//       );
//     });
//     return () => ctx.revert();
//   }, [stats.percent]);

//   const STATS = [
//     {
//       icon: Users,
//       value: stats.familiesSupported,
//       labelKey: "impact.stat1.label",
//       fallback: "Families Supported",
//       descKey: "impact.stat1.desc",
//       descFallback: "Families received direct assistance",
//     },
//     {
//       icon: Calendar,
//       value: stats.eventsThisYear,
//       labelKey: "impact.stat2.label",
//       fallback: "Events Organized",
//       descKey: "impact.stat2.desc",
//       descFallback: "Charity events successfully completed",
//     },
//     {
//       icon: Hourglass,
//       value: stats.pendingRequests,
//       labelKey: "impact.stat3.label",
//       fallback: "Pending Requests",
//       descKey: "impact.stat3.desc",
//       descFallback: "Families waiting for assistance",
//     },
//   ];

//   return (
//     <section id="impact" ref={sectionRef} className="py-14 sm:py-20 lg:py-24">
//       <div className="container mx-auto px-4 sm:px-6">
//         <SectionHeading
//           align="center"
//           title={t("impact.title", "Our Impact")}
//           description={t(
//             "impact.description",
//             "Through the generosity of our donors and the dedication of our volunteers, we've made significant progress in our mission."
//           )}
//           className="mb-10 sm:mb-14"
//         />

//         <div ref={progressCardRef} data-reveal="up" className="rounded-2xl border border-border bg-card shadow-sm p-6 sm:p-8 mb-6 sm:mb-8">
//           <h3 className="font-semibold text-base sm:text-lg mb-4">
//             {t("impact.donation.title", "Donation Progress")}
//           </h3>
//           <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
//             <span className="font-display text-[clamp(1.75rem,5vw,2.5rem)] font-bold text-primary leading-none">
//               ${stats.raised.toLocaleString()}
//             </span>
//             <span className="text-sm text-muted-foreground">
//               {t("impact.donation.goal", "Goal: ${{goal}}", { goal: stats.goal.toLocaleString() })}
//             </span>
//           </div>
//           <div className="h-2.5 w-full rounded-full bg-muted overflow-hidden mb-2">
//             <div ref={barRef} className="h-full rounded-full bg-primary" style={{ width: "0%" }} />
//           </div>
//           <span className="text-xs sm:text-sm text-muted-foreground">
//             {t("impact.donation.percent", "{{percent}}% Complete", { percent: stats.percent })}
//           </span>
//         </div>

//         <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
//           {STATS.map(({ icon: Icon, value, labelKey, fallback, descKey, descFallback }, i) => (
//             <div
//               key={labelKey}
//               data-reveal="up"
//               data-reveal-delay={String(i * 0.1)}
//               className="rounded-2xl border border-border bg-card shadow-sm p-6 text-center"
//             >
//               <div className="w-11 h-11 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
//                 <Icon className="w-5 h-5 text-primary" />
//               </div>
//               <div className="font-display text-[clamp(1.5rem,3.5vw,2rem)] font-bold leading-none mb-1">
//                 {value.toLocaleString()}
//               </div>
//               <div className="font-semibold text-sm mb-1">{t(labelKey, fallback)}</div>
//               <p className="text-xs text-muted-foreground leading-relaxed">{t(descKey, descFallback)}</p>
//             </div>
//           ))}
//         </div>
//       </div>
//     </section>
//   );
// }

import React, { useRef, useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { TransitionLink } from "@/components/ViewTransition";
import { useTranslation } from "react-i18next";
import {
  Users,
  Calendar,
  Hourglass,
  Compass,
  ArrowUpRight,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { heroApi } from "@/services/api.service";
import type { HeroStats } from "@/types/api";
import {
  HighlandSunSVG,
  ClayVesselSVG,
  BotanicalBranchSVG,
} from "@/components/ui/EditorialMedia";

gsap.registerPlugin(ScrollTrigger);

// ─────────────────────────────────────────────────────────────────────────────
// Shared Telemetry Cache Layer (Synchronized with HeroSection9.tsx)
// ─────────────────────────────────────────────────────────────────────────────
const CACHE_KEY = "amana_hero_stats_cache_v1";
const STALE_MS = 5 * 60 * 1000;

const FALLBACK = {
  familiesSupported: 78,
  eventsThisYear: 24,
  pendingRequests: 17,
  raised: 125000,
  goal: 200000,
  percent: 62.5,
};

const readStatsCache = (): { data: HeroStats; cachedAt: number } | null => {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.data?.counters || !parsed?.data?.progress) return null;
    return parsed;
  } catch {
    return null;
  }
};

const mapStats = (data: HeroStats) => ({
  familiesSupported: data.counters.familiesSupported,
  eventsThisYear: data.counters.eventsThisYear,
  pendingRequests: data.ticker?.aggregates?.urgentFamilies ?? 0,
  raised: data.progress.raised,
  goal: data.progress.goal,
  percent: data.progress.percent,
});

const canHover =
  typeof window !== "undefined" &&
  window.matchMedia("(hover: hover) and (pointer: fine)").matches;

// ─────────────────────────────────────────────────────────────────────────────
// Animated Number Helper (Scroll-Triggered Count-Up with Zero FOUC & No Glitch)
// ─────────────────────────────────────────────────────────────────────────────
type MetricProps = {
  value: number;
  prefix?: string;
  suffix?: string;
  triggerRef?: React.RefObject<HTMLElement | null>;
};

function AnimatedMetricValue({ value, prefix = "", suffix = "", triggerRef }: MetricProps) {
  const spanRef = useRef<HTMLSpanElement>(null);
  const currentVal = useRef(0);
  const hasAnimated = useRef(false);

  useEffect(() => {
    const el = spanRef.current;
    if (!el) return;

    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.textContent = `${prefix}${value.toLocaleString()}${suffix}`;
      currentVal.current = value;
      hasAnimated.current = true;
      return;
    }

    const ctx = gsap.context(() => {
      const isMobile = typeof window !== "undefined" && window.innerWidth < 1024;
      const triggerEl = isMobile ? (el.closest(".impact-bento-cell") as HTMLElement) || el : triggerRef?.current || el;
      const rect = triggerEl.getBoundingClientRect();
      const isPast = rect.bottom < 0;

      if (isPast) {
        el.textContent = `${prefix}${value.toLocaleString()}${suffix}`;
        currentVal.current = value;
        hasAnimated.current = true;
        return;
      }

      const run = (start = 0, dur = 1.5) => {
        hasAnimated.current = true;
        const c = { val: start };
        gsap.to(c, {
          val: value,
          duration: dur,
          ease: "expo.out",
          onUpdate: () => {
            currentVal.current = c.val;
            el.textContent = `${prefix}${Math.round(c.val).toLocaleString()}${suffix}`;
          },
          onComplete: () => {
            currentVal.current = value;
            el.textContent = `${prefix}${value.toLocaleString()}${suffix}`;
          },
        });
      };

      if (hasAnimated.current) return run(currentVal.current, 1.2);
      if (rect.top < window.innerHeight) return run(0, 1.5);

      el.textContent = `${prefix}0${suffix}`;
      ScrollTrigger.create({ trigger: triggerEl, start: "top 95%", once: true, onEnter: () => run(0, 1.5) });
    });

    return () => ctx.revert();
  }, [value, prefix, suffix, triggerRef]);

  return (
    <span ref={spanRef} className="tabular-nums" aria-live="polite">
      {prefix}{value.toLocaleString()}{suffix}
    </span>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main Component — Asymmetric 12-Column Archival Impact Bento
// ─────────────────────────────────────────────────────────────────────────────
export default function ImpactSection() {
  const { t } = useTranslation();
  const sectionRef = useRef<HTMLElement>(null);
  const bentoGridRef = useRef<HTMLDivElement>(null);
  const progressCardRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  const [stats, setStats] = useState(() => {
    const cached = readStatsCache();
    return cached ? mapStats(cached.data) : FALLBACK;
  });

  useEffect(() => {
    const cached = readStatsCache();
    if (cached && Date.now() - cached.cachedAt < STALE_MS) return;

    heroApi
      .getStats()
      .then((res) => {
        try {
          localStorage.setItem(
            CACHE_KEY,
            JSON.stringify({ data: res.data, cachedAt: Date.now() })
          );
        } catch {
          /* ignore — private mode etc. */
        }
        setStats(mapStats(res.data));
        requestAnimationFrame(() => {
          ScrollTrigger.refresh();
        });
      })
      .catch((err) => console.warn("Impact stats fetch failed:", err));
  }, []);

  // Calculate true ratio (e.g., $2,757,028 / $2,000,000 = 138%) while bar width clamps at 100%
  const truePercent =
    stats.goal > 0
      ? Math.round((stats.raised / stats.goal) * 100)
      : Math.round(stats.percent);
  const clampedBarPercent = Math.min(100, Math.max(0, stats.percent || truePercent));
  const isGoalSurpassed = stats.raised >= stats.goal && stats.goal > 0;

  useGSAP(
    () => {
      if (!sectionRef.current) return;

      const prefersReducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (prefersReducedMotion) {
        gsap.set(".impact-header-reveal, .impact-bento-cell", { opacity: 1, y: 0 });
        if (barRef.current) {
          gsap.set(barRef.current, { scaleX: clampedBarPercent / 100, transformOrigin: "left" });
        }
        return;
      }

      const isMobile =
        typeof window !== "undefined" && window.innerWidth < 1024;

      gsap.fromTo(
        ".impact-header-reveal",
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.08,
          ease: "expo.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 90%",
            once: true,
            invalidateOnRefresh: true,
          },
        }
      );

      if (isMobile) {
        // MOBILE: Each bento card triggers independently when entering top 95% of viewport,
        // with instant reveal fallback if already scrolled into view (prevents black void)
        const cells = gsap.utils.toArray<HTMLElement>(".impact-bento-cell");
        cells.forEach((cell) => {
          const rect = cell.getBoundingClientRect();
          const alreadyInView = rect.top < window.innerHeight;

          if (alreadyInView) {
            gsap.to(cell, {
              y: 0,
              opacity: 1,
              duration: 0.65,
              ease: "expo.out",
            });
          } else {
            gsap.fromTo(
              cell,
              { y: 28, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.85,
                ease: "expo.out",
                scrollTrigger: {
                  trigger: cell,
                  start: "top 95%",
                  once: true,
                  invalidateOnRefresh: true,
                },
              }
            );
          }
        });
      } else {
        // DESKTOP: Bento cells reveal with a crisp stagger across the 12-col grid
        const grid = bentoGridRef.current;
        const gridRect = grid ? grid.getBoundingClientRect() : null;
        const alreadyInView = gridRect ? gridRect.top < window.innerHeight : false;

        if (alreadyInView) {
          gsap.to(".impact-bento-cell", {
            y: 0,
            opacity: 1,
            duration: 0.7,
            stagger: 0.06,
            ease: "expo.out",
          });
        } else {
          gsap.fromTo(
            ".impact-bento-cell",
            { y: 32, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.9,
              stagger: 0.08,
              ease: "expo.out",
              scrollTrigger: {
                trigger: bentoGridRef.current,
                start: "top 88%",
                once: true,
                invalidateOnRefresh: true,
              },
            }
          );
        }
      }

      if (barRef.current && progressCardRef.current) {
        const pRect = progressCardRef.current.getBoundingClientRect();
        const pAlreadyInView = pRect.top < window.innerHeight;

        if (pAlreadyInView) {
          gsap.to(barRef.current, {
            scaleX: clampedBarPercent / 100,
            transformOrigin: "left",
            duration: 1.35,
            ease: "expo.out",
          });
        } else {
          ScrollTrigger.create({
            trigger: progressCardRef.current,
            start: "top 95%",
            once: true,
            onEnter: () => {
              if (barRef.current) {
                gsap.to(barRef.current, {
                  scaleX: clampedBarPercent / 100,
                  transformOrigin: "left",
                  duration: 1.5,
                  ease: "expo.out",
                });
              }
            },
          });
        }
      }
    },
    { scope: sectionRef, dependencies: [clampedBarPercent] }
  );

  const STATS = [
    {
      roman: "I",
      // amharic: "የተደገፉ ቤተሰቦች",
      icon: Users,
      value: stats.familiesSupported,
      labelKey: "impact.stat1.label",
      fallback: "Families Supported",
      descKey: "impact.stat1.desc",
      descFallback: "Families received direct assistance",
      badge: "DIRECT STEWARDSHIP",
      accentClass: "text-primary border-primary/35 bg-primary/10",
      // Watermark: ClayVesselSVG,
    },
    {
      roman: "II",
      // amharic: "የተከናወኑ መርሐግብሮች",
      icon: Calendar,
      value: stats.eventsThisYear,
      labelKey: "impact.stat2.label",
      fallback: "Events Organized",
      descKey: "impact.stat2.desc",
      descFallback: "Charity events successfully completed",
      badge: "FIELD DISPATCHES",
      accentClass: "text-primary border-primary/35 bg-primary/10",
      // Watermark: BotanicalBranchSVG,
    },
    {
      roman: "III",
      // amharic: "በመጠባበቅ ላይ ያሉ",
      icon: Hourglass,
      value: stats.pendingRequests,
      labelKey: "impact.stat3.label",
      fallback: "Pending Requests",
      descKey: "impact.stat3.desc",
      descFallback: "Families waiting for assistance",
      badge: "URGENT QUEUE",
      accentClass: "text-accent border-accent/40 bg-accent/10",
      isUrgent: true,
      // Watermark: HighlandSunSVG,
    },
  ];

  return (
    <section
      id="impact"
      ref={sectionRef}
      className="relative py-20 sm:py-28 lg:py-32 bg-background text-foreground border-b border-border/60 overflow-hidden"
    >
      {/* Subtle Ambient Aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 60% 50% at 25% 55%, hsl(var(--primary) / 0.07), transparent 70%), radial-gradient(ellipse 45% 40% at 80% 30%, hsl(var(--accent) / 0.06), transparent 65%)",
        }}
      />

      <div className="container mx-auto px-4 sm:px-8 relative z-10">
        {/* ── Top Editorial Issue Header Strip ──────────────────────────── */}
        <div className="impact-header-reveal flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 sm:mb-12 border-b border-border/70">
          <div className="flex items-center gap-3">
            <Compass className="w-4 h-4 text-primary" />
            <span className="font-serif italic text-lg sm:text-xl text-primary">
              05 /
            </span>
            <span className="text-xs uppercase tracking-[0.22em] font-semibold text-muted-foreground">
              {t("impact.kicker", "Verified Impact Ledger")}
            </span>
          </div>

          <div className="inline-flex items-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck className="w-4 h-4 text-primary" />
            <span className="font-serif italic">
              Audited neighborhood Edir & direct family handovers
            </span>
          </div>
        </div>

        {/* ── Editorial Headline & Lead Copy ────────────────────────────── */}
        <div className="impact-header-reveal grid grid-cols-1 lg:grid-cols-12 gap-6 items-end mb-12 sm:mb-16">
          <div className="lg:col-span-7">
            <h2 className="font-display font-black tracking-[-0.035em] leading-[0.95] text-[clamp(2.25rem,5vw,4.25rem)] text-foreground">
              {t("impact.title", "Our Impact")}
              <span className="font-serif italic font-normal text-primary ml-3">
                in numbers.
              </span>
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
              {t(
                "impact.description",
                "Through the generosity of our donors and the dedication of our volunteers, we've made significant progress in our mission."
              )}
            </p>
          </div>
        </div>

        {/* ── Asymmetric 12-Column Bento Telemetry Grid ─────────────────── */}
        <div
          ref={bentoGridRef}
          className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch"
        >
          {/* ================================================================
              LEFT 7 COLUMNS: Monumental Donation Progress Anchor Dossier
             ================================================================ */}
          <div
            ref={progressCardRef}
            className="impact-bento-cell group relative lg:col-span-7 rounded-3xl border border-border/80 bg-card p-6 sm:p-9 lg:p-10 shadow-xl flex flex-col justify-between overflow-hidden transition-[border-color,box-shadow] duration-300 hover:border-primary/45 hover:shadow-2xl"
          >
            {/* Engraved Highland Sun Watermark */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-10 -bottom-10 text-primary/[0.07] transition-transform duration-700 ease-out group-hover:scale-105"
            >
              {/* <HighlandSunSVG className="w-64 h-64 sm:w-80 sm:h-80" /> */}
            </div>

            {/* Top Row: Ledger Title & Live Goal Status Pill */}
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 pb-6 border-b border-border/60">
              <div className="flex items-center gap-2.5">
                <span className="w-2 h-2 rounded-full bg-primary" />
                <h3 className="font-mono text-xs uppercase tracking-[0.2em] font-semibold text-foreground">
                  {t("impact.donation.title", "Donation Progress")}
                </h3>
              </div>

              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-primary/12 border border-primary/30 text-[11px] font-mono uppercase tracking-[0.16em] font-bold text-primary">
                <Sparkles className="w-3 h-3" />
                {isGoalSurpassed
                  ? `${truePercent}% · GOAL SURPASSED`
                  : t("impact.donation.percent", "{{percent}}% Complete", {
                      percent: stats.percent,
                    })}
              </span>
            </div>

            {/* Center Row: Monumental Currency Readout */}
            <div className="relative z-10 my-8 sm:my-10">
              <div className="font-serif italic text-sm sm:text-base text-muted-foreground mb-2">
                Cumulative verified community contributions
              </div>

              <div className="flex flex-wrap items-baseline justify-between gap-4">
                <div className="font-display font-black text-[clamp(2.75rem,6.5vw,5.25rem)] tracking-[-0.04em] leading-none text-primary">
                  <AnimatedMetricValue
                    value={stats.raised}
                    prefix="$"
                    triggerRef={progressCardRef}
                  />
                </div>

                <div className="flex flex-col sm:items-end">
                  <span className="font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground">
                    {t("impact.donation.goal", "Goal: ${{goal}}", {
                      goal: stats.goal.toLocaleString(),
                    })}
                  </span>
                  {isGoalSurpassed && (
                    <span className="font-serif italic text-xs sm:text-sm text-primary mt-0.5">
                      +${(stats.raised - stats.goal).toLocaleString()} deployed
                      to additional households
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Bottom Row: Unified High-Precision Progress Track & Voucher Action */}
            <div className="relative z-10 mt-auto pt-6 border-t border-dashed border-border/80">
              {/* Progress Header Meta */}
              <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-[0.18em] text-muted-foreground mb-3">
                <span className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                  {isGoalSurpassed
                    ? t("impact.donation.surpassed", "DEPLOYMENT EXCEEDING TARGET")
                    : t("impact.donation.active", "FIELD CAPITAL DISBURSEMENT")}
                </span>
                <span className="tabular-nums font-semibold text-foreground/85">
                  {truePercent}% FUNDED
                </span>
              </div>

              {/* Monolithic GPU-Composited Progress Track */}
              <div className="relative h-2.5 w-full rounded-full bg-muted/90 overflow-hidden mb-5 border border-border/40">
                <div
                  ref={barRef}
                  className="h-full w-full rounded-full bg-primary shadow-glow origin-left scale-x-0 will-change-transform"
                />
              </div>

              {/* Footer Meta & Direct Action */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <span className="text-xs text-muted-foreground font-medium max-w-sm">
                  100% of funds audited & routed to Addis Ababa field operations
                </span>

                <TransitionLink
                  to="/payment"
                  className="group/btn inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-primary-foreground text-xs font-mono uppercase tracking-[0.16em] font-semibold shadow-sm hover:shadow-glow active:scale-[0.97] transition-[background-color,box-shadow,transform] duration-200 ease-out"
                >
                  <span>Contribute Now</span>
                  <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
                </TransitionLink>
              </div>
            </div>
          </div>

          {/* ================================================================
              RIGHT 5 COLUMNS: 3 Asymmetric Stewardship Telemetry Dossiers
             ================================================================ */}
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-5 sm:gap-6">
            {STATS.map(
              (
                {
                  roman,
                  // amharic,
                  icon: Icon,
                  value,
                  labelKey,
                  fallback,
                  descKey,
                  descFallback,
                  badge,
                  accentClass,
                  isUrgent,
                  // Watermark,
                },
                i
              ) => {
                // First two cards sit side-by-side (col-span-1 each); third card ("Pending Requests") spans full width (col-span-2)
                const spanClass =
                  i === 2 ? "sm:col-span-2 lg:col-span-2" : "col-span-1";

                return (
                  <div
                    key={labelKey}
                    className={`impact-bento-cell group relative rounded-3xl border border-border/80 bg-card p-6 sm:p-7 shadow-lg flex flex-col justify-between overflow-hidden transition-[border-color,box-shadow] duration-300 hover:border-primary/45 hover:shadow-xl ${spanClass}`}
                  >
                    {/* Subtle Cultural Engraving Watermark */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-5 -bottom-5 text-foreground/[0.04] dark:text-foreground/[0.05] transition-transform duration-500 ease-out group-hover:scale-110"
                    >
                      {/* <Watermark className="w-28 h-28" /> */}
                    </div>

                    {/* Top Row: Index + Icon Pill */}
                    <div className="relative z-10 flex items-center justify-between gap-2 mb-6">
                      <div className="flex items-center gap-2">
                        <span className="font-serif italic text-base text-primary font-semibold">
                          {roman}.
                        </span>
                        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                          {badge}
                        </span>
                      </div>

                      <div
                        className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105 ${accentClass}`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                    </div>

                    {/* Middle Row: Monumental Counter + Amharic Tag */}
                    <div className="relative z-10 my-auto">
                      <div
                        className={`font-display font-black text-[clamp(2.5rem,4.5vw,3.75rem)] tracking-[-0.04em] leading-none mb-2 ${
                          isUrgent ? "text-accent" : "text-foreground"
                        }`}
                      >
                        <AnimatedMetricValue
                          value={value}
                          triggerRef={bentoGridRef}
                        />
                      </div>

                      <div className="flex items-baseline justify-between gap-2">
                        <h4 className="font-display font-bold text-base sm:text-lg text-foreground leading-snug">
                          {t(labelKey, fallback)}
                        </h4>
                        {/* <span className="font-serif italic text-xs text-muted-foreground shrink-0">
                          {amharic}
                        </span> */}
                      </div>
                    </div>

                    {/* Bottom Row: Description + Optional Urgent Action Link */}
                    <div className="relative z-10 mt-4 pt-3.5 border-t border-border/60 flex flex-wrap items-center justify-between gap-3">
                      <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                        {t(descKey, descFallback)}
                      </p>

                      {isUrgent && (
                        <TransitionLink
                          to="/payment"
                          className="inline-flex items-center gap-1 text-xs font-mono uppercase tracking-[0.15em] font-semibold text-accent hover:underline active:scale-[0.97] transition-all shrink-0"
                        >
                          <span>Sponsor a Family</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </TransitionLink>
                      )}
                    </div>
                  </div>
                );
              }
            )}
          </div>
        </div>
      </div>
    </section>
  );
}