// /**
//  * StatsSection4 — Awwwards-caliber horizontal scroll stats section.
//  *
//  * Built with UI-UX Pro Max design intelligence & precise feedback refinements:
//  * ─ 100% Smooth Line-Drawn Category Icons: Custom single-stroke vector SVGs designed specifically
//  *   for GSAP DrawSVGPlugin line drawing (zero path overlap glitches).
//  * ─ Extra-Late Trigger Timing: Panels 1-3 only start drawing when panel reaches 40% viewport width (start: "left 40%").
//  * ─ Preserved Dotted Rings: Multi-pattern dotted & dashed geometric rings (strokeDasharray 6 8, 6 6, 5 5).
//  * ─ Side-by-Side Balanced Layout: Text card on left, emblem on right.
//  * ─ 120Hz Smooth GSAP Scrubbing with sticky navbar auto-hide integration.
//  */

// import { useRef, useState, useEffect, useCallback } from "react";
// import { useTranslation } from "react-i18next";
// import { useGSAP } from "@gsap/react";
// import gsap from "gsap";
// import { ScrollTrigger } from "gsap/ScrollTrigger";
// import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
// import {
//   FaHandsHoldingChild,
//   FaPersonBreastfeeding,
//   FaWheelchairMove,
//   FaPersonWalkingWithCane,
// } from "react-icons/fa6";
// import { Sparkles, ArrowRight } from "lucide-react";
// import { dashboardApi } from "@/services/api.service";
// import type { DashboardOverview } from "@/types/api";

// gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin);
// ScrollTrigger.config({ ignoreMobileResize: true });

// // ─── Data Layer ───────────────────────────────────────────────────────────────

// const CACHE_KEY = "amana_overview_cache_v1";
// const STALE_MS = 5 * 60 * 1000;

// const FALLBACK = {
//   orphan: 34,
//   single_mother: 18,
//   disabled_disease: 12,
//   old_age: 14,
// };

// const readCache = (): { data: DashboardOverview; cachedAt: number } | null => {
//   try {
//     const raw = localStorage.getItem(CACHE_KEY);
//     if (!raw) return null;
//     const parsed = JSON.parse(raw);
//     if (!parsed?.data?.families?.classifications) return null;
//     return parsed;
//   } catch {
//     return null;
//   }
// };

// const mapStats = (data: DashboardOverview) => {
//   const c = data.families?.classifications ?? {
//     orphan: 0,
//     single_mother: 0,
//     disabled_disease: 0,
//     old_age: 0,
//   };
//   return {
//     orphan: c.orphan ?? 0,
//     single_mother: c.single_mother ?? 0,
//     disabled_disease: c.disabled_disease ?? 0,
//     old_age: c.old_age ?? 0,
//   };
// };

// // ─── Professional Emblems with Outline-Draw & Fill-Fade Icons ───────────────

// function OrphanEmblem({ accentColor }: { accentColor: string }) {
//   return (
//     <div className="relative w-full h-full flex items-center justify-center">
//       <div
//         className="absolute inset-0 rounded-full opacity-25 blur-3xl pointer-events-none"
//         style={{ background: accentColor }}
//       />
//       {/* Continuous Rotating Geometric Rings */}
//       <svg
//         viewBox="0 0 200 200"
//         className="w-full h-full animate-[spin_60s_linear_infinite] overflow-visible"
//         aria-hidden="true"
//       >
//         {/* Soft Outer Ring */}
//         <circle
//           cx="100"
//           cy="100"
//           r="92"
//           stroke={accentColor}
//           strokeWidth="1.5"
//           strokeDasharray="4 8"
//           fill="none"
//           opacity="0.7"
//         />
        
//         {/* Intersecting Protective Orbits (Replaces Crosshairs) */}
//         <ellipse
//           cx="100"
//           cy="100"
//           rx="80"
//           ry="60"
//           transform="rotate(45 100 100)"
//           stroke={accentColor}
//           strokeWidth="1.8"
//           fill="none"
//           opacity="0.85"
//         />
//         <ellipse
//           cx="100"
//           cy="100"
//           rx="80"
//           ry="60"
//           transform="rotate(-45 100 100)"
//           stroke={accentColor}
//           strokeWidth="1.8"
//           fill="none"
//           opacity="0.85"
//         />

//         {/* Dotted Inner Core Ring */}
//         <circle
//           cx="100"
//           cy="100"
//           r="54"
//           stroke={accentColor}
//           strokeWidth="1.5"
//           strokeDasharray="3 5"
//           fill="none"
//           opacity="0.8"
//         />
//       </svg>
//       {/* Centered Outline-Draw Category Icon Badge */}
//       <div
//         className="absolute flex items-center justify-center rounded-3xl p-5 sm:p-7 border shadow-2xl backdrop-blur-md transition-transform duration-500 hover:scale-105 [&_.fa-icon-draw_path]:fill-current [&_.fa-icon-draw_path]:fill-opacity-0 [&_.fa-icon-draw_path]:stroke-current [&_.fa-icon-draw_path]:stroke-[16px] [&_.fa-icon-draw_path]:stroke-linejoin-round"
//         style={{
//           backgroundColor: `${accentColor}12`,
//           borderColor: `${accentColor}40`,
//           color: accentColor,
//           boxShadow: `0 12px 32px -8px ${accentColor}33`,
//         }}
//       >
//         <FaHandsHoldingChild className="fa-icon-draw overflow-visible w-12 h-12 sm:w-20 sm:h-20" />
//       </div>
//     </div>
//   );
// }

// function MotherEmblem({ accentColor }: { accentColor: string }) {
//   return (
//     <div className="relative w-full h-full flex items-center justify-center">
//       <div
//         className="absolute inset-0 rounded-full opacity-25 blur-3xl pointer-events-none"
//         style={{ background: accentColor }}
//       />
//       <svg
//         viewBox="0 0 200 200"
//         className="w-full h-full animate-[spin_75s_linear_infinite_reverse] overflow-visible"
//         aria-hidden="true"
//       >
//         <circle cx="100" cy="100" r="90" stroke={accentColor} strokeWidth="1.8" fill="none" opacity="0.9" />
//         <rect x="32" y="32" width="136" height="136" rx="36" stroke={accentColor} strokeWidth="1.8" strokeDasharray="6 6" fill="none" opacity="0.85" transform="rotate(45 100 100)" />
//         <circle cx="100" cy="100" r="56" stroke={accentColor} strokeWidth="1.5" strokeDasharray="4 6" fill="none" opacity="0.8" />
//       </svg>
//       <div
//         className="absolute flex items-center justify-center rounded-3xl p-5 sm:p-7 border shadow-2xl backdrop-blur-md transition-transform duration-500 hover:scale-105 [&_.fa-icon-draw_path]:fill-current [&_.fa-icon-draw_path]:fill-opacity-0 [&_.fa-icon-draw_path]:stroke-current [&_.fa-icon-draw_path]:stroke-[16px] [&_.fa-icon-draw_path]:stroke-linejoin-round"
//         style={{
//           backgroundColor: `${accentColor}12`,
//           borderColor: `${accentColor}40`,
//           color: accentColor,
//           boxShadow: `0 12px 32px -8px ${accentColor}33`,
//         }}
//       >
//         <FaPersonBreastfeeding className="fa-icon-draw overflow-visible w-12 h-12 sm:w-20 sm:h-20" />
//       </div>
//     </div>
//   );
// }

// function DisabilityEmblem({ accentColor }: { accentColor: string }) {
//   return (
//     <div className="relative w-full h-full flex items-center justify-center">
//       <div
//         className="absolute inset-0 rounded-full opacity-25 blur-3xl pointer-events-none"
//         style={{ background: accentColor }}
//       />
//       <svg
//         viewBox="0 0 200 200"
//         className="w-full h-full animate-[spin_90s_linear_infinite] overflow-visible"
//         aria-hidden="true"
//       >
//         <circle cx="100" cy="100" r="92" stroke={accentColor} strokeWidth="2" fill="none" opacity="0.9" />
//         <path d="M 20 100 Q 60 45, 100 100 T 180 100" stroke={accentColor} strokeWidth="1.8" strokeDasharray="5 5" fill="none" opacity="0.85" />
//         <path d="M 20 100 Q 60 155, 100 100 T 180 100" stroke={accentColor} strokeWidth="1.8" strokeDasharray="5 5" fill="none" opacity="0.85" />
//         <circle cx="100" cy="100" r="54" stroke={accentColor} strokeWidth="1.5" strokeDasharray="3 5" fill="none" opacity="0.8" />
//       </svg>
//       <div
//         className="absolute flex items-center justify-center rounded-3xl p-5 sm:p-7 border shadow-2xl backdrop-blur-md transition-transform duration-500 hover:scale-105 [&_.fa-icon-draw_path]:fill-current [&_.fa-icon-draw_path]:fill-opacity-0 [&_.fa-icon-draw_path]:stroke-current [&_.fa-icon-draw_path]:stroke-[16px] [&_.fa-icon-draw_path]:stroke-linejoin-round"
//         style={{
//           backgroundColor: `${accentColor}12`,
//           borderColor: `${accentColor}40`,
//           color: accentColor,
//           boxShadow: `0 12px 32px -8px ${accentColor}33`,
//         }}
//       >
//         <FaWheelchairMove className="fa-icon-draw overflow-visible w-12 h-12 sm:w-20 sm:h-20" />
//       </div>
//     </div>
//   );
// }

// function ElderlyEmblem({ accentColor }: { accentColor: string }) {
//   return (
//     <div className="relative w-full h-full flex items-center justify-center">
//       <div
//         className="absolute inset-0 rounded-full opacity-25 blur-3xl pointer-events-none"
//         style={{ background: accentColor }}
//       />
//       <svg
//         viewBox="0 0 200 200"
//         className="w-full h-full animate-[spin_80s_linear_infinite_reverse] overflow-visible"
//         aria-hidden="true"
//       >
//         <polygon points="100,10 180,50 180,150 100,190 20,150 20,50" stroke={accentColor} strokeWidth="1.8" strokeDasharray="6 6" fill="none" opacity="0.85" />
//         <circle cx="100" cy="100" r="68" stroke={accentColor} strokeWidth="2" fill="none" opacity="0.95" />
//         <circle cx="100" cy="100" r="48" stroke={accentColor} strokeWidth="1.5" strokeDasharray="4 4" fill="none" opacity="0.8" />
//       </svg>
//       <div
//         className="absolute flex items-center justify-center rounded-3xl p-5 sm:p-7 border shadow-2xl backdrop-blur-md transition-transform duration-500 hover:scale-105 [&_.fa-icon-draw_path]:fill-current [&_.fa-icon-draw_path]:fill-opacity-0 [&_.fa-icon-draw_path]:stroke-current [&_.fa-icon-draw_path]:stroke-[16px] [&_.fa-icon-draw_path]:stroke-linejoin-round"
//         style={{
//           backgroundColor: `${accentColor}12`,
//           borderColor: `${accentColor}40`,
//           color: accentColor,
//           boxShadow: `0 12px 32px -8px ${accentColor}33`,
//         }}
//       >
//         <FaPersonWalkingWithCane className="fa-icon-draw overflow-visible w-12 h-12 sm:w-20 sm:h-20" />
//       </div>
//     </div>
//   );
// }

// const EMBLEMS = [OrphanEmblem, MotherEmblem, DisabilityEmblem, ElderlyEmblem];

// // ─── Animated Counter Component ───────────────────────────────────────────────

// function AnimatedCounter({
//   target,
//   isActive,
// }: {
//   target: number;
//   isActive: boolean;
// }) {
//   const ref = useRef<HTMLSpanElement>(null);
//   const hasRun = useRef(false);

//   useEffect(() => {
//     if (!isActive || hasRun.current || !ref.current) return;
//     hasRun.current = true;
//     const el = ref.current;
//     const obj = { val: 0 };
//     gsap.to(obj, {
//       val: target,
//       duration: 1.8,
//       ease: "expo.out",
//       onUpdate: () => {
//         el.textContent = Math.round(obj.val).toString();
//       },
//     });
//   }, [isActive, target]);

//   useEffect(() => {
//     hasRun.current = false;
//   }, [target]);

//   return <span ref={ref}>0</span>;
// }

// // ─── Main Component ──────────────────────────────────────────────────────────

// export default function StatsSection4() {
//   const { t } = useTranslation();
//   const wrapperRef = useRef<HTMLDivElement>(null);
//   const trackRef = useRef<HTMLDivElement>(null);

//   const indexRef = useRef<HTMLSpanElement>(null);
//   const segmentRefs = useRef<(HTMLDivElement | null)[]>([]);
//   const scrollCueRef = useRef<HTMLDivElement>(null);
//   const kickerRef = useRef<HTMLSpanElement>(null);
//   const emblemRefs = useRef<(HTMLDivElement | null)[]>([]);
//   const panelRefs = useRef<(HTMLDivElement | null)[]>([]);
//   const hasScrolledRef = useRef(false);

//   const [activeIdx, setActiveIdx] = useState(0);
//   const activeIdxRef = useRef(0);

//   const [stats, setStats] = useState(() => {
//     const cached = readCache();
//     return cached ? mapStats(cached.data) : FALLBACK;
//   });

//   useEffect(() => {
//     const cached = readCache();
//     if (cached && Date.now() - cached.cachedAt < STALE_MS) return;
//     dashboardApi
//       .getOverview()
//       .then((res) => {
//         try {
//           localStorage.setItem(
//             CACHE_KEY,
//             JSON.stringify({ data: res.data, cachedAt: Date.now() })
//           );
//         } catch {}
//         setStats(mapStats(res.data));
//       })
//       .catch((err) => console.warn("Stats section fetch failed:", err));
//   }, []);

//   const STAT_ITEMS = [
//     {
//       value: stats.orphan,
//       labelKey: "stats.card1.label",
//       labelFallback: "Orphaned",
//       descKey: "stats.card1",
//       descFallback:
//         "Families raising children who have lost one or both parents, receiving safe sanctuary and holistic support",
//       accent: { light: "168 55% 42%", dark: "168 60% 55%" },
//     },
//     {
//       value: stats.single_mother,
//       labelKey: "stats.card2.label",
//       labelFallback: "Single Mothers",
//       descKey: "stats.card2",
//       descFallback:
//         "Single mothers raising their children independently, backed by our monthly living and healthcare assistance",
//       accent: { light: "340 65% 52%", dark: "340 70% 65%" },
//     },
//     {
//       value: stats.disabled_disease,
//       labelKey: "stats.card3.label",
//       labelFallback: "Disability & Illness",
//       descKey: "stats.card3",
//       descFallback:
//         "Families living with disability or chronic conditions, empowered with essential care and accessibility aids",
//       accent: { light: "250 50% 58%", dark: "250 55% 68%" },
//     },
//     {
//       value: stats.old_age,
//       labelKey: "stats.card4.label",
//       labelFallback: "Elderly Care",
//       descKey: "stats.card4",
//       descFallback:
//         "Elderly individuals living without a breadwinner, sustained with dignity, comfort, and steady nutrition",
//       accent: { light: "28 80% 52%", dark: "28 85% 62%" },
//     },
//   ];

//   const count = STAT_ITEMS.length;

//   useEffect(() => {
//     let scrollTimeout: ReturnType<typeof window.setTimeout>;
//     const trackElement = trackRef.current;
//     const disablePointers = () => {
//       if (!trackElement) return;
//       if (trackElement.style.pointerEvents !== "none") {
//         trackElement.style.pointerEvents = "none";
//       }
//       clearTimeout(scrollTimeout);
//       scrollTimeout = setTimeout(() => {
//         if (trackElement) trackElement.style.pointerEvents = "auto";
//       }, 150);
//     };
//     window.addEventListener("scroll", disablePointers, { passive: true });
//     return () => {
//       window.removeEventListener("scroll", disablePointers);
//       clearTimeout(scrollTimeout);
//     };
//   }, []);

//   const debouncedSetIdx = useCallback((idx: number) => {
//     if (activeIdxRef.current !== idx) {
//       activeIdxRef.current = idx;
//       setActiveIdx(idx);
//     }
//   }, []);

//   useGSAP(
//     () => {
//       if (!wrapperRef.current || !trackRef.current) return;
//       const wrapper = wrapperRef.current;
//       const track = trackRef.current;

//       // Editorial Kicker Reveal
//       if (kickerRef.current) {
//         gsap.fromTo(
//           kickerRef.current,
//           { y: "100%", opacity: 0 },
//           {
//             y: "0%",
//             opacity: 1,
//             duration: 1.2,
//             ease: "expo.out",
//             delay: 0.2,
//             scrollTrigger: {
//               trigger: wrapper,
//               start: "top 80%",
//             },
//           }
//         );
//       }

//       // Main Horizontal Track Scroll Animation
//       const getDistance = () => Math.max(0, track.scrollWidth - (wrapper.clientWidth || window.innerWidth));

//       const scrollTween = gsap.to(track, {
//         x: () => -getDistance(),
//         ease: "none",
//         scrollTrigger: {
//           trigger: wrapper,
//           start: "top top",
//           end: () => `+=${getDistance()}`,
//           pin: true,
//           pinSpacing: true,
//           scrub: 1,
//           invalidateOnRefresh: true,
//           anticipatePin: 1,

//           onEnter: () =>
//             window.dispatchEvent(
//               new CustomEvent("force-hide-nav", { detail: { hidden: true } })
//             ),
//           onLeave: () =>
//             window.dispatchEvent(
//               new CustomEvent("force-hide-nav", { detail: { hidden: false } })
//             ),
//           onEnterBack: () =>
//             window.dispatchEvent(
//               new CustomEvent("force-hide-nav", { detail: { hidden: true } })
//             ),
//           onLeaveBack: () =>
//             window.dispatchEvent(
//               new CustomEvent("force-hide-nav", { detail: { hidden: false } })
//             ),

//           onUpdate: (self) => {
//             const progress = self.progress;
//             const idx = Math.min(
//               Math.round(progress * (count - 1)),
//               count - 1
//             );

//             if (!hasScrolledRef.current && progress > 0.01) {
//               hasScrolledRef.current = true;
//               if (scrollCueRef.current) {
//                 gsap.to(scrollCueRef.current, {
//                   opacity: 0,
//                   duration: 0.6,
//                   ease: "power2.out",
//                 });
//               }
//             }

//             if (indexRef.current) {
//               indexRef.current.textContent = `${String(idx + 1).padStart(
//                 2,
//                 "0"
//               )} — ${String(count).padStart(2, "0")}`;
//             }

//             segmentRefs.current.forEach((seg, i) => {
//               if (!seg) return;
//               seg.style.opacity = i === idx ? "1" : "0.15";
//             });

//             debouncedSetIdx(idx);
//           },
//         },
//       });

//       const isMobile = window.matchMedia("(max-width: 767px)").matches;

//       // 1. Pre-calculate path lengths and set initial 0% draw state for ALL emblems
//       emblemRefs.current.forEach((emblem) => {
//         if (!emblem) return;
//         const shapes = Array.from(
//           emblem.querySelectorAll("path, circle, polygon, rect, line, polyline")
//         ) as SVGGeometryElement[];

//         shapes.forEach((el) => {
//           let length = 500;
//           try {
//             if (typeof (el as SVGPathElement).getTotalLength === "function") {
//               length = (el as SVGPathElement).getTotalLength();
//             } else if (el.tagName.toLowerCase() === "circle") {
//               const r = parseFloat(el.getAttribute("r") ?? "0");
//               length = 2 * Math.PI * r;
//             }
//           } catch {
//             length = 500;
//           }
//           if (!length || isNaN(length)) length = 500;
//           el.style.strokeDasharray = el.getAttribute("stroke-dasharray") || `${length}`;
//           el.style.strokeDashoffset = `${length}`;
//         });

//         gsap.set(shapes, { drawSVG: "0%" });
//         const iconPaths = emblem.querySelectorAll(".fa-icon-draw path");
//         if (iconPaths.length) {
//           gsap.set(iconPaths, { fillOpacity: 0 });
//         }
//       });

//       // 2. DrawSVG Line Animation
//       if (isMobile) {
//         // On Mobile (< 768px): Pre-draw ALL emblems upfront when the stats section enters viewport (top 80%)
//         // This offloads SVG stroke calculations BEFORE horizontal scrolling begins, preserving GPU performance.
//         emblemRefs.current.forEach((emblem) => {
//           if (!emblem) return;
//           const shapes = emblem.querySelectorAll(
//             "path, circle, polygon, rect, line, polyline"
//           );
//           const iconPaths = emblem.querySelectorAll(".fa-icon-draw path");
//           if (!shapes.length) return;

//           gsap.fromTo(
//             shapes,
//             { drawSVG: "0%" },
//             {
//               drawSVG: "100%",
//               strokeDashoffset: 0,
//               duration: 1.4,
//               ease: "power2.out",
//               scrollTrigger: {
//                 trigger: wrapper,
//                 start: "top 80%",
//                 once: true,
//               },
//             }
//           );

//           if (iconPaths.length) {
//             gsap.fromTo(
//               iconPaths,
//               { fillOpacity: 0 },
//               {
//                 fillOpacity: 1,
//                 duration: 0.8,
//                 ease: "power1.inOut",
//                 delay: 0.7,
//                 scrollTrigger: {
//                   trigger: wrapper,
//                   start: "top 80%",
//                   once: true,
//                 },
//               }
//             );
//           }
//         });
//       } else {
//         // On Desktop (>= 768px): Scroll-Triggered DrawSVG per panel via containerAnimation
//         emblemRefs.current.forEach((emblem, i) => {
//           if (!emblem) return;
//           const shapes = emblem.querySelectorAll(
//             "path, circle, polygon, rect, line, polyline"
//           );
//           const iconPaths = emblem.querySelectorAll(".fa-icon-draw path");
          
//           if (!shapes.length) return;

//           if (i === 0) {
//             // Panel 0: Starts drawing smoothly after entering viewport
//             gsap.fromTo(
//               shapes,
//               { drawSVG: "0%" },
//               {
//                 drawSVG: "100%",
//                 strokeDashoffset: 0,
//                 duration: 2.2,
//                 ease: "power2.out",
//                 scrollTrigger: {
//                   trigger: wrapper,
//                   start: "top 65%",
//                   once: true,
//                 },
//               }
//             );
//             // Fade in the solid fill as the outline finishes drawing
//             if (iconPaths.length) {
//               gsap.fromTo(
//                 iconPaths,
//                 { fillOpacity: 0 },
//                 {
//                   fillOpacity: 1,
//                   duration: 1.0,
//                   ease: "power1.inOut",
//                   delay: 1.2,
//                   scrollTrigger: {
//                     trigger: wrapper,
//                     start: "top 65%",
//                     once: true,
//                   },
//                 }
//               );
//             }
//           } else {
//             // Panels 1, 2, 3: EXTRA LATE trigger — starts drawing when panel reaches 45% of viewport width
//             gsap.fromTo(
//               shapes,
//               { drawSVG: "0%" },
//               {
//                 drawSVG: "100%",
//                 strokeDashoffset: 0,
//                 ease: "power1.inOut",
//                 scrollTrigger: {
//                   trigger: panelRefs.current[i],
//                   containerAnimation: scrollTween,
//                   start: "left 45%",
//                   end: "left 10%",
//                   scrub: 0.8,
//                   once: true,
//                 },
//               }
//             );
            
//             if (iconPaths.length) {
//               gsap.fromTo(
//                 iconPaths,
//                 { fillOpacity: 0 },
//                 {
//                   fillOpacity: 1,
//                   ease: "power2.in",
//                   scrollTrigger: {
//                     trigger: panelRefs.current[i],
//                     containerAnimation: scrollTween,
//                     start: "left 25%",
//                     end: "left 10%",
//                     scrub: 0.8,
//                     once: true,
//                   },
//                 }
//               );
//             }
//           }
//         });
//       }

//       // Refresh ScrollTrigger once DOM layout has settled
//       const timer = setTimeout(() => {
//         ScrollTrigger.refresh();
//       }, 100);

//       return () => clearTimeout(timer);
//     },
//     { scope: wrapperRef, dependencies: [] }
//   );

//   return (
//     <div
//       ref={wrapperRef}
//       className="relative w-full h-svh overflow-hidden select-none bg-background text-foreground"
//       style={{
//         paddingBottom: "env(safe-area-inset-bottom, 0px)",
//       }}
//     >
//       {/* Subtle Radial Glow Backdrop */}
//       <div
//         aria-hidden="true"
//         className="absolute inset-0 pointer-events-none"
//         style={{
//           background:
//             "radial-gradient(ellipse 80% 60% at 50% 40%, hsl(var(--primary) / 0.04) 0%, transparent 70%)",
//         }}
//       />

//       {/* Fixed Editorial Header Kicker (Clears Sticky Navbar) */}
//       <div className="absolute top-16 sm:top-20 lg:top-24 left-6 sm:left-10 lg:left-16 z-20 pointer-events-none overflow-hidden flex items-center gap-2.5 sm:gap-3">
//         <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-primary/60" />
//         <span
//           ref={kickerRef}
//           className="inline-block font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-muted-foreground/70"
//         >
//           {t("stats.kicker", "Who we serve")}
//         </span>
//       </div>

//       {/* Horizontal Panels Track */}
//       <div ref={trackRef} className="flex h-full">
//         {STAT_ITEMS.map((stat, i) => {
//           const Emblem = EMBLEMS[i];
//           const isDark =
//             typeof document !== "undefined" &&
//             document.documentElement.classList.contains("dark");
//           const accentHsl = isDark ? stat.accent.dark : stat.accent.light;
//           const accentColor = `hsl(${accentHsl})`;

//           return (
//             <div
//               key={stat.descKey}
//               ref={(el) => {
//                 panelRefs.current[i] = el;
//               }}
//               className="relative flex-shrink-0 w-full min-w-full h-full flex items-center justify-center px-6 sm:px-12 lg:px-20"
//             >
//               {/* Vertical Section Divider */}
//               {i !== 0 && (
//                 <span
//                   aria-hidden="true"
//                   className="absolute left-0 top-[14%] h-[72%] w-px"
//                   style={{
//                     background: `linear-gradient(180deg, transparent 0%, hsl(var(--border) / 0.4) 25%, hsl(var(--border) / 0.4) 75%, transparent 100%)`,
//                   }}
//                 />
//               )}

//               {/* Side-by-Side Container (Text on Left, Emblem on Right) */}
//               <div className="max-w-5xl w-full flex flex-col-reverse lg:flex-row items-center justify-between gap-6 sm:gap-10 lg:gap-16 z-10">
//                 {/* Main Stat Content Card (Left Side) */}
//                 <div className="flex-1 flex flex-col items-start text-left max-w-xl">
//                   {/* Category Pill Tag */}
//                   <span
//                     className="inline-flex items-center gap-2 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.2em] mb-4 sm:mb-6 px-4 py-1.5 rounded-full border backdrop-blur-md shadow-sm"
//                     style={{
//                       borderColor: `hsl(${accentHsl} / 0.35)`,
//                       color: accentColor,
//                       backgroundColor: `hsl(${accentHsl} / 0.08)`,
//                     }}
//                   >
//                     <span
//                       className="w-1.5 h-1.5 rounded-full animate-pulse"
//                       style={{ backgroundColor: accentColor }}
//                     />
//                     {t(stat.labelKey, stat.labelFallback)}
//                   </span>

//                   {/* Main Hero Number Counter */}
//                   <div className="flex items-baseline gap-2.5 sm:gap-4">
//                     <span
//                       className="font-display font-black tracking-tighter leading-none"
//                       style={{
//                         fontSize: "clamp(3.8rem, 11vw, 8.5rem)",
//                         color: accentColor,
//                         textShadow: `0 16px 36px ${accentColor}20`,
//                       }}
//                     >
//                       <AnimatedCounter
//                         target={stat.value}
//                         isActive={activeIdx === i}
//                       />
//                     </span>
//                     <span
//                       className="font-display font-light text-muted-foreground/45"
//                       style={{ fontSize: "clamp(1.5rem, 3.8vw, 3.2rem)" }}
//                     >
//                       {t("stats.suffix", "families")}
//                     </span>
//                   </div>

//                   {/* Accent Line */}
//                   <div
//                     className="mt-4 sm:mt-6 h-[2px] w-12 sm:w-16 rounded-full"
//                     style={{ backgroundColor: accentColor, opacity: 0.6 }}
//                   />

//                   {/* Stat Description */}
//                   <p className="mt-4 sm:mt-6 text-[14px] sm:text-base lg:text-lg leading-relaxed text-muted-foreground/90 max-w-[26rem]">
//                     {t(stat.descKey, stat.descFallback)}
//                   </p>
//                 </div>

//                 {/* Emblem & Rotating Rings (Right Side — Placed BESIDE Text) */}
//                 <div
//                   ref={(el) => {
//                     emblemRefs.current[i] = el;
//                   }}
//                   className="relative w-[200px] h-[200px] sm:w-[280px] sm:h-[280px] lg:w-[360px] lg:h-[360px] shrink-0"
//                 >
//                   <Emblem accentColor={accentColor} />
//                 </div>
//               </div>
//             </div>
//           );
//         })}
//       </div>

//       {/* Bottom Control Rail (Dynamic Safe-Area Inset) */}
//       <div
//         className="absolute left-0 right-0 z-20 pointer-events-none"
//         style={{
//           bottom: "calc(1.2rem + env(safe-area-inset-bottom, 0px))",
//         }}
//       >
//         <div className="container mx-auto px-6 sm:px-8 flex items-center gap-4 sm:gap-6">
//           {/* Slide Index Display */}
//           <span
//             ref={indexRef}
//             className="font-mono text-[10px] sm:text-xs tabular-nums tracking-[0.18em] uppercase text-muted-foreground/80 shrink-0"
//           >
//             01 — {String(count).padStart(2, "0")}
//           </span>

//           {/* Segmented Progress Rail */}
//           <div className="flex-1 flex items-center gap-1.5">
//             {STAT_ITEMS.map((_, i) => (
//               <div
//                 key={i}
//                 ref={(el) => {
//                   segmentRefs.current[i] = el;
//                 }}
//                 className="flex-1 h-[2px] rounded-full bg-foreground/60 transition-opacity duration-300"
//                 style={{ opacity: i === 0 ? 1 : 0.15 }}
//               />
//             ))}
//           </div>
//         </div>
//       </div>

//       {/* Scroll Cue Hint */}
//       <div
//         ref={scrollCueRef}
//         className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 z-10 pointer-events-none hidden sm:flex flex-col items-center gap-3 text-muted-foreground/30"
//         style={{ animation: "float 3s ease-in-out infinite" }}
//       >
//         <span className="text-[9px] font-mono uppercase tracking-[0.25em] [writing-mode:vertical-lr]">
//           {t("stats.scrollCue", "Scroll")}
//         </span>
//         <ArrowRight className="w-3.5 h-3.5 text-muted-foreground/40 rotate-90" />
//       </div>
//     </div>
//   );
// }


// import React, { useRef, useState, useEffect, useCallback, useMemo } from "react";
// import { useTranslation } from "react-i18next";
// import { useGSAP } from "@gsap/react";
// import gsap from "gsap";
// import { ScrollTrigger } from "gsap/ScrollTrigger";
// import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
// import { ArrowRight, Compass, CheckCircle2 } from "lucide-react";
// import { dashboardApi } from "@/services/api.service";
// import type { DashboardOverview } from "@/types/api";
// import {
//   EDITORIAL_ASSETS,
//   EditorialImage,
//   EditorialFilmFilter,
// } from "@/components/ui/EditorialMedia";

// gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin);
// ScrollTrigger.config({ ignoreMobileResize: true });

// // ─────────────────────────────────────────────────────────────────────────────
// // Data & Cache Layer (100% Compatible with DashboardOverview API Contract)
// // ─────────────────────────────────────────────────────────────────────────────
// const CACHE_KEY = "amana_overview_cache_v1";
// const STALE_MS = 5 * 60 * 1000;

// const FALLBACK = {
//   orphan: 34,
//   single_mother: 18,
//   disabled_disease: 12,
//   old_age: 14,
// };

// const readCache = (): { data: DashboardOverview; cachedAt: number } | null => {
//   try {
//     const raw = localStorage.getItem(CACHE_KEY);
//     if (!raw) return null;
//     const parsed = JSON.parse(raw);
//     if (!parsed?.data?.families?.classifications) return null;
//     return parsed;
//   } catch {
//     return null;
//   }
// };

// const mapStats = (data: DashboardOverview) => {
//   const c = data.families?.classifications ?? {
//     orphan: 0,
//     single_mother: 0,
//     disabled_disease: 0,
//     old_age: 0,
//   };
//   return {
//     orphan: c.orphan ?? 0,
//     single_mother: c.single_mother ?? 0,
//     disabled_disease: c.disabled_disease ?? 0,
//     old_age: c.old_age ?? 0,
//   };
// };

// // ─────────────────────────────────────────────────────────────────────────────
// // 4 Bespoke Fine-Line Editorial SVG Engravings (Engineered for DrawSVGPlugin)
// // ─────────────────────────────────────────────────────────────────────────────

// /** I. Orphaned Youth — Sheltering Arch & Rising Highland Sapling */
// function SanctuarySaplingSVG({ accentColor }: { accentColor: string }) {
//   return (
//     <svg
//       viewBox="0 0 120 120"
//       fill="none"
//       xmlns="http://www.w3.org/2000/svg"
//       className="w-full h-full overflow-visible"
//       aria-hidden="true"
//     >
//       {/* Outer Protective Sanctuary Arch */}
//       <path
//         className="draw-path"
//         d="M22 102V56C22 35.0132 39.0132 18 60 18C80.9868 18 98 35.0132 98 56V102"
//         stroke={accentColor}
//         strokeWidth="1.6"
//         strokeLinecap="round"
//       />
//       {/* Inner Dotted Halo */}
//       <circle
//         className="draw-path"
//         cx="60"
//         cy="56"
//         r="26"
//         stroke={accentColor}
//         strokeWidth="1.2"
//         strokeDasharray="3 4"
//       />
//       {/* Central Rising Stem */}
//       <path
//         className="draw-path"
//         d="M60 98V44"
//         stroke={accentColor}
//         strokeWidth="1.8"
//         strokeLinecap="round"
//       />
//       {/* Left & Right Unfolding Leaves */}
//       <path
//         className="draw-path"
//         d="M60 76C44 74 38 60 48 52C58 56 60 66 60 76Z"
//         stroke={accentColor}
//         strokeWidth="1.5"
//         strokeLinejoin="round"
//       />
//       <path
//         className="draw-path"
//         d="M60 64C76 62 82 48 72 40C62 44 60 54 60 64Z"
//         stroke={accentColor}
//         strokeWidth="1.5"
//         strokeLinejoin="round"
//       />
//       {/* Guiding Star at Apex */}
//       <path
//         className="draw-path"
//         d="M60 28L62.5 35.5L70 38L62.5 40.5L60 48L57.5 40.5L50 38L57.5 35.5L60 28Z"
//         stroke={accentColor}
//         strokeWidth="1.3"
//         strokeLinejoin="round"
//       />
//     </svg>
//   );
// }

// /** II. Single Mothers — Maternal Ensira Vessel & Steadfast Flame */
// function MaternalHearthSVG({ accentColor }: { accentColor: string }) {
//   return (
//     <svg
//       viewBox="0 0 120 120"
//       fill="none"
//       xmlns="http://www.w3.org/2000/svg"
//       className="w-full h-full overflow-visible"
//       aria-hidden="true"
//     >
//       {/* Woven Diamond Frame */}
//       <rect
//         className="draw-path"
//         x="60"
//         y="12"
//         width="67.8"
//         height="67.8"
//         rx="12"
//         transform="rotate(45 60 12)"
//         stroke={accentColor}
//         strokeWidth="1.5"
//       />
//       {/* Vessel Body */}
//       <path
//         className="draw-path"
//         d="M48 44H72L68 56C82 62 88 74 84 88C80 98 70 102 60 102C50 102 40 98 36 88C32 74 38 62 52 56L48 44Z"
//         stroke={accentColor}
//         strokeWidth="1.6"
//         strokeLinejoin="round"
//       />
//       {/* Rising Hearth Flame */}
//       <path
//         className="draw-path"
//         d="M60 20C60 20 70 30 66 38C63 42 57 42 54 38C50 30 60 20 60 20Z"
//         stroke={accentColor}
//         strokeWidth="1.6"
//         strokeLinejoin="round"
//       />
//       {/* Tibeb Wave across Vessel */}
//       <path
//         className="draw-path"
//         d="M38 78L48 72L60 80L72 72L82 78"
//         stroke={accentColor}
//         strokeWidth="1.4"
//         strokeLinecap="round"
//         strokeLinejoin="round"
//       />
//     </svg>
//   );
// }

// /** III. Disability & Chronic Illness — Restorative Sunburst & Olive Branch */
// function RestorativeSunSVG({ accentColor }: { accentColor: string }) {
//   return (
//     <svg
//       viewBox="0 0 120 120"
//       fill="none"
//       xmlns="http://www.w3.org/2000/svg"
//       className="w-full h-full overflow-visible"
//       aria-hidden="true"
//     >
//       {/* Outer Compass Ring */}
//       <circle
//         className="draw-path"
//         cx="60"
//         cy="60"
//         r="44"
//         stroke={accentColor}
//         strokeWidth="1.5"
//       />
//       <circle
//         className="draw-path"
//         cx="60"
//         cy="60"
//         r="32"
//         stroke={accentColor}
//         strokeWidth="1.2"
//         strokeDasharray="4 4"
//       />
//       {/* Intersecting Care Orbits */}
//       <path
//         className="draw-path"
//         d="M26 60C42 38 78 38 94 60C78 82 42 82 26 60Z"
//         stroke={accentColor}
//         strokeWidth="1.5"
//       />
//       {/* Center Pulse Core */}
//       <circle
//         className="draw-path"
//         cx="60"
//         cy="60"
//         r="8"
//         stroke={accentColor}
//         strokeWidth="1.8"
//       />
//       {/* Radiant Cross Lines */}
//       <path
//         className="draw-path"
//         d="M60 22V34M60 86V98M22 60H34M86 60H98"
//         stroke={accentColor}
//         strokeWidth="1.5"
//         strokeLinecap="round"
//       />
//     </svg>
//   );
// }

// /** IV. Elderly Care — Dignified Crown, Staff & Highland Roots */
// function ElderDignitySVG({ accentColor }: { accentColor: string }) {
//   return (
//     <svg
//       viewBox="0 0 120 120"
//       fill="none"
//       xmlns="http://www.w3.org/2000/svg"
//       className="w-full h-full overflow-visible"
//       aria-hidden="true"
//     >
//       {/* Hexagonal Heritage Seal */}
//       <polygon
//         className="draw-path"
//         points="60,14 100,37 100,83 60,106 20,83 20,37"
//         stroke={accentColor}
//         strokeWidth="1.5"
//       />
//       {/* Inner Arch of Wisdom */}
//       <circle
//         className="draw-path"
//         cx="60"
//         cy="60"
//         r="28"
//         stroke={accentColor}
//         strokeWidth="1.4"
//       />
//       {/* Shepherd / Elder Staff & Olive Frond */}
//       <path
//         className="draw-path"
//         d="M54 90V46C54 38 66 38 66 46C66 52 58 54 58 54"
//         stroke={accentColor}
//         strokeWidth="1.8"
//         strokeLinecap="round"
//       />
//       <path
//         className="draw-path"
//         d="M42 72C52 66 68 66 78 72"
//         stroke={accentColor}
//         strokeWidth="1.5"
//         strokeLinecap="round"
//       />
//     </svg>
//   );
// }

// const CHAPTER_SVGS = [
//   SanctuarySaplingSVG,
//   MaternalHearthSVG,
//   RestorativeSunSVG,
//   ElderDignitySVG,
// ];

// // ─────────────────────────────────────────────────────────────────────────────
// // Animated Counter Component
// // ─────────────────────────────────────────────────────────────────────────────
// function AnimatedCounter({
//   target,
//   isActive,
// }: {
//   target: number;
//   isActive: boolean;
// }) {
//   const ref = useRef<HTMLSpanElement>(null);
//   const hasRun = useRef(false);

//   useEffect(() => {
//     if (!isActive || hasRun.current || !ref.current) return;
//     hasRun.current = true;
//     const el = ref.current;
//     const obj = { val: 0 };
//     gsap.to(obj, {
//       val: target,
//       duration: 1.6,
//       ease: "expo.out",
//       onUpdate: () => {
//         el.textContent = Math.round(obj.val).toString();
//       },
//     });
//   }, [isActive, target]);

//   useEffect(() => {
//     hasRun.current = false;
//     if (ref.current && isActive) {
//       ref.current.textContent = target.toString();
//     }
//   }, [target, isActive]);

//   return <span ref={ref}>{target}</span>;
// }

// // ─────────────────────────────────────────────────────────────────────────────
// // Main Component — Pinned Horizontal Documentary Monographs (01 — 04)
// // ─────────────────────────────────────────────────────────────────────────────
// export default function StatsSection4() {
//   const { t } = useTranslation();
//   const wrapperRef = useRef<HTMLDivElement>(null);
//   const trackRef = useRef<HTMLDivElement>(null);

//   const indexRef = useRef<HTMLSpanElement>(null);
//   const progressBarFillRef = useRef<HTMLDivElement>(null);
//   const segmentRefs = useRef<(HTMLButtonElement | null)[]>([]);
//   const scrollCueRef = useRef<HTMLDivElement>(null);
//   const emblemRefs = useRef<(HTMLDivElement | null)[]>([]);
//   const panelRefs = useRef<(HTMLDivElement | null)[]>([]);
//   const portraitRefs = useRef<(HTMLImageElement | null)[]>([]);
//   const scrollTriggerRef = useRef<ScrollTrigger | null>(null);
//   const hasScrolledRef = useRef(false);

//   const [activeIdx, setActiveIdx] = useState(0);
//   const activeIdxRef = useRef(0);

//   const [stats, setStats] = useState(() => {
//     const cached = readCache();
//     return cached ? mapStats(cached.data) : FALLBACK;
//   });

//   useEffect(() => {
//     const cached = readCache();
//     if (cached && Date.now() - cached.cachedAt < STALE_MS) return;
//     dashboardApi
//       .getOverview()
//       .then((res) => {
//         try {
//           localStorage.setItem(
//             CACHE_KEY,
//             JSON.stringify({ data: res.data, cachedAt: Date.now() })
//           );
//         } catch {
//           /* ignore */
//         }
//         setStats(mapStats(res.data));
//       })
//       .catch((err) => console.warn("Stats section fetch failed:", err));
//   }, []);

//   const totalFamilies = useMemo(() => {
//     const sum =
//       stats.orphan +
//       stats.single_mother +
//       stats.disabled_disease +
//       stats.old_age;
//     return sum > 0 ? sum : 78;
//   }, [stats]);

//   const STAT_ITEMS = useMemo(
//     () => [
//       {
//         roman: "I",
//         amharic: "ወላጅ አልባ ህፃናት",
//         value: stats.orphan,
//         labelKey: "stats.card1.label",
//         labelFallback: "Orphaned",
//         descKey: "stats.card1",
//         descFallback:
//           "Families raising children who have lost one or both parents, receiving safe sanctuary and holistic support",
//         image: EDITORIAL_ASSETS.whoWeServe.orphan,
//         caption: "Sanctuary, school fees, and nutritional security",
//         provisions: [
//           "Monthly Food & Grain Basket",
//           "Education & School Supplies",
//           "Guardian Stipend",
//         ],
//         accent: { light: "162 72% 32%", dark: "162 76% 52%" },
//       },
//       {
//         roman: "II",
//         amharic: "ነጠላ እናቶች",
//         value: stats.single_mother,
//         labelKey: "stats.card2.label",
//         labelFallback: "Single Mothers",
//         descKey: "stats.card2",
//         descFallback:
//           "Single mothers raising their children independently, backed by our monthly living and healthcare assistance",
//         image: EDITORIAL_ASSETS.whoWeServe.singleMother,
//         caption: "Direct household stipends & micro-enterprise backing",
//         provisions: [
//           "Rent & Utility Stabilization",
//           "Maternal & Child Healthcare",
//           "Livelihood Seed Grants",
//         ],
//         accent: { light: "340 65% 46%", dark: "340 72% 64%" },
//       },
//       {
//         roman: "III",
//         amharic: "አካል ጉዳተኞች እና ህሙማን",
//         value: stats.disabled_disease,
//         labelKey: "stats.card3.label",
//         labelFallback: "Disability & Illness",
//         descKey: "stats.card3",
//         descFallback:
//           "Families living with disability or chronic conditions, empowered with essential care and accessibility aids",
//         image: EDITORIAL_ASSETS.whoWeServe.disability,
//         caption: "Continuous medical access, mobility aids, and home care",
//         provisions: [
//           "Prescription & Clinic Coverage",
//           "Mobility & Accessibility Aids",
//           "Dedicated Home Visits",
//         ],
//         accent: { light: "250 52% 52%", dark: "250 65% 70%" },
//       },
//       {
//         roman: "IV",
//         amharic: "አረጋውያን ክብካቤ",
//         value: stats.old_age,
//         labelKey: "stats.card4.label",
//         labelFallback: "Elderly Care",
//         descKey: "stats.card4",
//         descFallback:
//           "Elderly individuals living without a breadwinner, sustained with dignity, comfort, and steady nutrition",
//         image: EDITORIAL_ASSETS.whoWeServe.elderly,
//         caption: "Lifelong dignity for elders without a household earner",
//         provisions: [
//           "Guaranteed Monthly Pension",
//           "Warm Meals & Home Care",
//           "Community Edir Companionship",
//         ],
//         accent: { light: "32 88% 44%", dark: "34 92% 60%" },
//       },
//     ],
//     [stats]
//   );

//   const count = STAT_ITEMS.length;

//   // Disable pointer events during active scroll for 120Hz smoothness
//   useEffect(() => {
//     let scrollTimeout: ReturnType<typeof window.setTimeout>;
//     const trackElement = trackRef.current;
//     const disablePointers = () => {
//       if (!trackElement) return;
//       if (trackElement.style.pointerEvents !== "none") {
//         trackElement.style.pointerEvents = "none";
//       }
//       clearTimeout(scrollTimeout);
//       scrollTimeout = setTimeout(() => {
//         if (trackElement) trackElement.style.pointerEvents = "auto";
//       }, 150);
//     };
//     window.addEventListener("scroll", disablePointers, { passive: true });
//     return () => {
//       window.removeEventListener("scroll", disablePointers);
//       clearTimeout(scrollTimeout);
//     };
//   }, []);

//   const debouncedSetIdx = useCallback((idx: number) => {
//     if (activeIdxRef.current !== idx) {
//       activeIdxRef.current = idx;
//       setActiveIdx(idx);
//     }
//   }, []);

//   // Click handler to jump directly to a chapter when user clicks top/bottom pills
//   const jumpToChapter = useCallback(
//     (targetIdx: number) => {
//       const st = scrollTriggerRef.current;
//       if (!st) return;
//       const targetProgress = targetIdx / Math.max(1, count - 1);
//       const targetScroll =
//         st.start + (st.end - st.start) * targetProgress;
//       window.scrollTo({ top: targetScroll, behavior: "smooth" });
//     },
//     [count]
//   );

//   useGSAP(
//     () => {
//       if (!wrapperRef.current || !trackRef.current) return;
//       const wrapper = wrapperRef.current;
//       const track = trackRef.current;

//       const getDistance = () =>
//         Math.max(0, track.scrollWidth - (wrapper.clientWidth || window.innerWidth));

//       const scrollTween = gsap.to(track, {
//         x: () => -getDistance(),
//         ease: "none",
//         scrollTrigger: {
//           trigger: wrapper,
//           start: "top top",
//           end: () => `+=${getDistance()}`,
//           pin: true,
//           pinSpacing: true,
//           scrub: 0.9,
//           invalidateOnRefresh: true,
//           anticipatePin: 1,
//           onCreated: (self) => {
//             scrollTriggerRef.current = self;
//           },
//           onEnter: () =>
//             window.dispatchEvent(
//               new CustomEvent("force-hide-nav", { detail: { hidden: true } })
//             ),
//           onLeave: () =>
//             window.dispatchEvent(
//               new CustomEvent("force-hide-nav", { detail: { hidden: false } })
//             ),
//           onEnterBack: () =>
//             window.dispatchEvent(
//               new CustomEvent("force-hide-nav", { detail: { hidden: true } })
//             ),
//           onLeaveBack: () =>
//             window.dispatchEvent(
//               new CustomEvent("force-hide-nav", { detail: { hidden: false } })
//             ),
//           onUpdate: (self) => {
//             const progress = self.progress;
//             const idx = Math.min(
//               Math.round(progress * (count - 1)),
//               count - 1
//             );

//             if (!hasScrolledRef.current && progress > 0.01) {
//               hasScrolledRef.current = true;
//               if (scrollCueRef.current) {
//                 gsap.to(scrollCueRef.current, {
//                   opacity: 0,
//                   duration: 0.5,
//                   ease: "power2.out",
//                 });
//               }
//             }

//             if (indexRef.current) {
//               indexRef.current.textContent = `${String(idx + 1).padStart(
//                 2,
//                 "0"
//               )} — ${String(count).padStart(2, "0")}`;
//             }

//             if (progressBarFillRef.current) {
//               progressBarFillRef.current.style.transform = `scaleX(${Math.max(
//                 0.05,
//                 progress
//               )})`;
//             }

//             debouncedSetIdx(idx);
//           },
//         },
//       });

//       // Internal Horizontal Parallax on Each Chapter's Documentary Portrait
//       portraitRefs.current.forEach((img, i) => {
//         if (!img || !panelRefs.current[i]) return;
//         gsap.fromTo(
//           img,
//           { scale: 1.14, xPercent: -6 },
//           {
//             scale: 1.04,
//             xPercent: 6,
//             ease: "none",
//             scrollTrigger: {
//               trigger: panelRefs.current[i],
//               containerAnimation: scrollTween,
//               start: "left right",
//               end: "right left",
//               scrub: true,
//             },
//           }
//         );
//       });

//       // DrawSVG Line Animation on the Bespoke Cultural Engravings
//       const isMobile = window.matchMedia("(max-width: 767px)").matches;

//       emblemRefs.current.forEach((emblem, i) => {
//         if (!emblem) return;
//         const shapes = emblem.querySelectorAll(".draw-path");
//         if (!shapes.length) return;

//         gsap.set(shapes, { drawSVG: "0%" });

//         if (isMobile || i === 0) {
//           gsap.fromTo(
//             shapes,
//             { drawSVG: "0%" },
//             {
//               drawSVG: "100%",
//               duration: 1.8,
//               stagger: 0.08,
//               ease: "power2.out",
//               scrollTrigger: {
//                 trigger: wrapper,
//                 start: "top 75%",
//                 once: true,
//               },
//             }
//           );
//         } else {
//           gsap.fromTo(
//             shapes,
//             { drawSVG: "0%" },
//             {
//               drawSVG: "100%",
//               stagger: 0.06,
//               ease: "power1.inOut",
//               scrollTrigger: {
//                 trigger: panelRefs.current[i],
//                 containerAnimation: scrollTween,
//                 start: "left 65%",
//                 end: "left 15%",
//                 scrub: 0.8,
//                 once: true,
//               },
//             }
//           );
//         }
//       });

//       const timer = setTimeout(() => {
//         ScrollTrigger.refresh();
//       }, 100);

//       return () => clearTimeout(timer);
//     },
//     { scope: wrapperRef, dependencies: [] }
//   );

//   return (
//     <section
//       ref={wrapperRef}
//       className="relative w-full h-svh overflow-hidden select-none bg-background text-foreground flex flex-col justify-between"
//       style={{
//         paddingBottom: "env(safe-area-inset-bottom, 0px)",
//       }}
//     >
//       <EditorialFilmFilter />

//       {/* ── Top Pinned Editorial Masthead Rail ──────────────────────────── */}
//       <div className="relative z-20 border-b border-border/70 bg-background/80 backdrop-blur-md">
//         <div className="container mx-auto px-4 sm:px-8 h-14 sm:h-16 flex items-center justify-between gap-4">
//           {/* Left: Issue Section Kicker */}
//           <div className="flex items-center gap-2.5 sm:gap-3">
//             <Compass className="w-4 h-4 text-primary shrink-0" />
//             <span className="font-serif italic text-base sm:text-lg text-primary">
//               02 /
//             </span>
//             <span className="text-xs uppercase tracking-[0.2em] font-semibold text-foreground">
//               {t("stats.kicker", "Who we serve")}
//             </span>
//             <span className="hidden md:inline text-xs font-serif italic text-muted-foreground ml-2">
//               — Four pillars of household stewardship
//             </span>
//           </div>

//           {/* Right: Interactive Chapter Jump Pills (Desktop & Tablet) */}
//           <div className="hidden sm:flex items-center gap-1.5">
//             {STAT_ITEMS.map((item, i) => {
//               const isCurrent = activeIdx === i;
//               return (
//                 <button
//                   key={item.labelKey}
//                   ref={(el) => {
//                     segmentRefs.current[i] = el;
//                   }}
//                   type="button"
//                   onClick={() => jumpToChapter(i)}
//                   className={`px-3 py-1 rounded-full text-xs transition-[background-color,color,box-shadow] duration-200 ease-out flex items-center gap-1.5 ${
//                     isCurrent
//                       ? "bg-foreground text-background font-semibold shadow-sm"
//                       : "text-muted-foreground hover:text-foreground hover:bg-card"
//                   }`}
//                 >
//                   <span className="font-serif italic text-[11px] opacity-75">
//                     {item.roman}.
//                   </span>
//                   <span className="hidden lg:inline">
//                     {t(item.labelKey, item.labelFallback)}
//                   </span>
//                 </button>
//               );
//             })}
//           </div>

//           {/* Mobile Slide Counter */}
//           <span
//             ref={indexRef}
//             className="sm:hidden font-mono text-xs tabular-nums tracking-[0.18em] text-muted-foreground"
//           >
//             01 — {String(count).padStart(2, "0")}
//           </span>
//         </div>
//       </div>

//       {/* ── Horizontal Pinned Monograph Track ───────────────────────────── */}
//       <div ref={trackRef} className="flex-1 flex min-h-0 items-center">
//         {STAT_ITEMS.map((stat, i) => {
//           const ChapterSVG = CHAPTER_SVGS[i];
//           const isDark =
//             typeof document !== "undefined" &&
//             document.documentElement.classList.contains("dark");
//           const accentHsl = isDark ? stat.accent.dark : stat.accent.light;
//           const accentColor = `hsl(${accentHsl})`;
//           const sharePct = Math.round((stat.value / totalFamilies) * 100);

//           return (
//             <div
//               key={stat.descKey}
//               ref={(el) => {
//                 panelRefs.current[i] = el;
//               }}
//               className="relative flex-shrink-0 w-full min-w-full h-full flex items-center justify-center px-4 sm:px-8 lg:px-16 overflow-hidden"
//             >
//               {/* Subtle Ambient Aura Matched to Category Accent */}
//               <div
//                 aria-hidden="true"
//                 className="pointer-events-none absolute inset-0 transition-opacity duration-700"
//                 style={{
//                   background: `radial-gradient(ellipse 55% 50% at 70% 50%, hsl(${accentHsl} / 0.09), transparent 70%)`,
//                 }}
//               />

//               {/* Vertical Hairline Divider Between Chapters */}
//               {i !== 0 && (
//                 <span
//                   aria-hidden="true"
//                   className="absolute left-0 top-8 bottom-8 w-px bg-border/70"
//                 />
//               )}

//               {/* 12-Column Monograph Spread */}
//               <div className="container mx-auto max-w-6xl w-full grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 items-center relative z-10 py-2">
//                 {/* LEFT 7 COLUMNS: Editorial Story, Monumental Number & Provisions */}
//                 <div className="lg:col-span-7 flex flex-col items-start text-left order-2 lg:order-1">
//                   {/* Chapter Kicker + Amharic Subtitle */}
//                   <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 mb-3 sm:mb-5">
//                     <span
//                       className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.16em] px-3.5 py-1 rounded-full border"
//                       style={{
//                         borderColor: `hsl(${accentHsl} / 0.4)`,
//                         color: accentColor,
//                         backgroundColor: `hsl(${accentHsl} / 0.1)`,
//                       }}
//                     >
//                       <span
//                         className="w-1.5 h-1.5 rounded-full"
//                         style={{ backgroundColor: accentColor }}
//                       />
//                       {stat.roman}. {t(stat.labelKey, stat.labelFallback)}
//                     </span>

//                     <span className="font-serif italic text-xs sm:text-sm text-muted-foreground">
//                       {stat.amharic} • {sharePct}% of supported households
//                     </span>
//                   </div>

//                   {/* Monumental Counter + Italic Serif Suffix */}
//                   <div className="flex items-baseline gap-3 sm:gap-4">
//                     <span
//                       className="font-display font-black tracking-[-0.04em] leading-[0.88] tabular-nums"
//                       style={{
//                         fontSize: "clamp(3.6rem, 10vw, 8.25rem)",
//                         color: accentColor,
//                       }}
//                     >
//                       <AnimatedCounter
//                         target={stat.value}
//                         isActive={activeIdx === i}
//                       />
//                     </span>
//                     <div className="flex flex-col">
//                       <span
//                         className="font-serif italic text-foreground/90 leading-none"
//                         style={{ fontSize: "clamp(1.6rem, 3.5vw, 3rem)" }}
//                       >
//                         {t("stats.suffix", "families")}
//                       </span>
//                       <span className="text-[10px] sm:text-xs uppercase tracking-[0.18em] text-muted-foreground mt-1">
//                         Named & verified in Addis Ababa
//                       </span>
//                     </div>
//                   </div>

//                   {/* Editorial Narrative Description */}
//                   <p className="mt-4 sm:mt-6 text-sm sm:text-base lg:text-lg leading-relaxed text-muted-foreground max-w-xl">
//                     {t(stat.descKey, stat.descFallback)}
//                   </p>

//                   {/* Concrete Field Provisions Strip */}
//                   <div className="mt-5 sm:mt-7 pt-4 sm:pt-5 border-t border-border/70 w-full max-w-xl">
//                     <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-2.5 font-semibold">
//                       Direct Household Provisions
//                     </div>
//                     <div className="flex flex-wrap gap-2">
//                       {stat.provisions.map((prov) => (
//                         <span
//                           key={prov}
//                           className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-card border border-border/80 text-xs font-medium text-foreground/90"
//                         >
//                           <CheckCircle2
//                             className="w-3.5 h-3.5 shrink-0"
//                             style={{ color: accentColor }}
//                           />
//                           {prov}
//                         </span>
//                       ))}
//                     </div>
//                   </div>
//                 </div>

//                 {/* RIGHT 5 COLUMNS: Film-Graded Documentary Portrait + DrawSVG Engraving Stamp */}
//                 <div className="lg:col-span-5 relative flex items-center justify-center order-1 lg:order-2">
//                   <div className="relative w-full max-w-[300px] sm:max-w-[360px] lg:max-w-[400px]">
//                     {/* Arched / Editorial Framed Portrait with Horizontal Parallax */}
//                     <div className="relative rounded-t-[120px] rounded-b-2xl overflow-hidden border border-border/80 aspect-[4/4.3] sm:aspect-[4/4.7] shadow-2xl bg-card">
//                       <EditorialImage
//                         ref={(el) => {
//                           portraitRefs.current[i] = el;
//                         }}
//                         src={stat.image}
//                         alt={t(stat.labelKey, stat.labelFallback)}
//                         fallbackIndex={i}
//                         subcaption={`Pillar ${stat.roman} · Addis Ababa`}
//                         caption={stat.caption}
//                         containerClassName="w-full h-full"
//                         className="w-[116%] max-w-none h-full object-cover"
//                       />
//                     </div>

//                     {/* Overlapping DrawSVG Fine-Line Engraving Medallion */}
//                     <div
//                       ref={(el) => {
//                         emblemRefs.current[i] = el;
//                       }}
//                       className="absolute -bottom-4 -left-4 sm:-bottom-6 sm:-left-6 z-20 w-24 h-24 sm:w-32 sm:h-32 rounded-2xl bg-card/95 backdrop-blur-xl border p-3 sm:p-4 shadow-2xl"
//                       style={{
//                         borderColor: `hsl(${accentHsl} / 0.45)`,
//                       }}
//                     >
//                       <ChapterSVG accentColor={accentColor} />
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           );
//         })}
//       </div>

//       {/* ── Bottom Pinned Progress Scrubber Rail ────────────────────────── */}
//       <div className="relative z-20 border-t border-border/70 bg-background/80 backdrop-blur-md">
//         <div className="container mx-auto px-4 sm:px-8 h-12 sm:h-14 flex items-center justify-between gap-6">
//           <div className="flex items-center gap-3">
//             <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
//               Chapter
//             </span>
//             <span className="font-serif italic text-base text-foreground font-semibold">
//               {STAT_ITEMS[activeIdx]?.roman} of IV
//             </span>
//           </div>

//           {/* Continuous Scrub Progress Bar */}
//           <div className="flex-1 max-w-md h-1 bg-muted rounded-full overflow-hidden">
//             <div
//               ref={progressBarFillRef}
//               className="h-full w-full bg-primary origin-left transition-transform duration-150 ease-out"
//               style={{ transform: "scaleX(0.25)" }}
//             />
//           </div>

//           {/* Scroll Cue */}
//           <div
//             ref={scrollCueRef}
//             className="flex items-center gap-2 text-xs text-muted-foreground"
//           >
//             <span className="font-serif italic">
//               {t("stats.scrollCue", "Scroll to explore")}
//             </span>
//             <ArrowRight className="w-3.5 h-3.5 text-primary" />
//           </div>
//         </div>
//       </div>
//     </section>
//   );
// }

// import React, { useRef, useState, useEffect, useCallback, useMemo } from "react";
// import { useTranslation } from "react-i18next";
// import { useGSAP } from "@gsap/react";
// import gsap from "gsap";
// import { ScrollTrigger } from "gsap/ScrollTrigger";
// import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
// import { ArrowRight, Compass, CheckCircle2, Sparkles } from "lucide-react";
// import { dashboardApi } from "@/services/api.service";
// import type { DashboardOverview } from "@/types/api";

// gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin);
// ScrollTrigger.config({ ignoreMobileResize: true });

// // ─────────────────────────────────────────────────────────────────────────────
// // Data & Cache Layer (100% Compatible with DashboardOverview API Contract)
// // ─────────────────────────────────────────────────────────────────────────────
// const CACHE_KEY = "amana_overview_cache_v1";
// const STALE_MS = 5 * 60 * 1000;

// const FALLBACK = {
//   orphan: 34,
//   single_mother: 18,
//   disabled_disease: 12,
//   old_age: 14,
// };

// const readCache = (): { data: DashboardOverview; cachedAt: number } | null => {
//   try {
//     const raw = localStorage.getItem(CACHE_KEY);
//     if (!raw) return null;
//     const parsed = JSON.parse(raw);
//     if (!parsed?.data?.families?.classifications) return null;
//     return parsed;
//   } catch {
//     return null;
//   }
// };

// const mapStats = (data: DashboardOverview) => {
//   const c = data.families?.classifications ?? {
//     orphan: 0,
//     single_mother: 0,
//     disabled_disease: 0,
//     old_age: 0,
//   };
//   return {
//     orphan: c.orphan ?? 0,
//     single_mother: c.single_mother ?? 0,
//     disabled_disease: c.disabled_disease ?? 0,
//     old_age: c.old_age ?? 0,
//   };
// };

// // ─────────────────────────────────────────────────────────────────────────────
// // 4 Storyset-Style Multi-Layered Duotone Narrative Illustrations
// //   • .fill-layer  → Duotone soft vector fills (fade & scale in on scroll)
// //   • .draw-path   → Crisp ink strokes (drawn via GSAP DrawSVGPlugin)
// //   • .float-node  → Independent floating Storyset scene props
// // ─────────────────────────────────────────────────────────────────────────────

// /** SCENE I: Orphaned Youth — Sanctuary Arch, Open Book of Knowledge, Child & Sapling */
// function OrphanStorysetScene({ accentColor }: { accentColor: string }) {
//   return (
//     <svg
//       viewBox="0 0 400 400"
//       fill="none"
//       xmlns="http://www.w3.org/2000/svg"
//       className="w-full h-full overflow-visible"
//       aria-hidden="true"
//     >
//       {/* LAYER 0: Storyset Organic Background Blob & Architectural Sanctuary Arch */}
//       <path
//         className="fill-layer"
//         d="M82 290V165C82 99.8 134.8 47 200 47C265.2 47 318 99.8 318 165V290C318 306.5 304.5 320 288 320H112C95.5 320 82 306.5 82 290Z"
//         fill={accentColor}
//         fillOpacity="0.08"
//       />
//       <circle
//         className="fill-layer"
//         cx="200"
//         cy="160"
//         r="76"
//         fill={accentColor}
//         fillOpacity="0.12"
//       />

//       {/* Outer Arch & Orbit Rings */}
//       <path
//         className="draw-path"
//         d="M72 305V165C72 94.3 129.3 37 200 37C270.7 37 328 94.3 328 165V305"
//         stroke={accentColor}
//         strokeWidth="2"
//         strokeLinecap="round"
//       />
//       <circle
//         className="draw-path"
//         cx="200"
//         cy="160"
//         r="92"
//         stroke={accentColor}
//         strokeWidth="1.4"
//         strokeDasharray="6 8"
//         opacity="0.6"
//       />

//       {/* LAYER 1: Open Book of Knowledge Pedestal at Base */}
//       <path
//         className="fill-layer"
//         d="M96 312C132 296 168 302 200 318C232 302 268 296 304 312V342C268 326 232 332 200 348C168 332 132 326 96 342V312Z"
//         fill={accentColor}
//         fillOpacity="0.22"
//       />
//       <path
//         className="draw-path"
//         d="M96 312C132 296 168 302 200 318C232 302 268 296 304 312M96 332C132 316 168 322 200 338C232 322 268 316 304 332M200 318V348"
//         stroke={accentColor}
//         strokeWidth="2.2"
//         strokeLinecap="round"
//         strokeLinejoin="round"
//       />

//       {/* LAYER 2: Sheltering Hands Cradling the Child & Sapling */}
//       <path
//         className="fill-layer"
//         d="M68 242C68 278 106 304 162 308L176 286C136 278 108 256 96 226L68 242Z"
//         fill={accentColor}
//         fillOpacity="0.16"
//       />
//       <path
//         className="fill-layer"
//         d="M332 242C332 278 294 304 238 308L224 286C264 278 292 256 304 226L332 242Z"
//         fill={accentColor}
//         fillOpacity="0.16"
//       />
//       <path
//         className="draw-path"
//         d="M64 232C72 278 114 304 172 308M92 222C104 256 134 278 176 284"
//         stroke={accentColor}
//         strokeWidth="2.2"
//         strokeLinecap="round"
//       />
//       <path
//         className="draw-path"
//         d="M336 232C328 278 286 304 228 308M308 222C296 256 266 278 224 284"
//         stroke={accentColor}
//         strokeWidth="2.2"
//         strokeLinecap="round"
//       />

//       {/* LAYER 3: Central Child Figure Reaching Up + Flourishing Sapling */}
//       {/* Child Head & Joyful Reaching Silhouette */}
//       <circle
//         className="fill-layer"
//         cx="176"
//         cy="176"
//         r="18"
//         fill={accentColor}
//         fillOpacity="0.35"
//       />
//       <circle
//         className="draw-path"
//         cx="176"
//         cy="176"
//         r="18"
//         stroke={accentColor}
//         strokeWidth="2.4"
//       />
//       {/* Child Torso & Raised Arms */}
//       <path
//         className="fill-layer"
//         d="M148 278C148 236 160 208 176 208C192 208 204 236 204 278H148Z"
//         fill={accentColor}
//         fillOpacity="0.26"
//       />
//       <path
//         className="draw-path"
//         d="M134 162C144 190 158 208 176 208C194 208 212 188 224 156M152 278C152 242 162 212 176 212C190 212 200 242 200 278"
//         stroke={accentColor}
//         strokeWidth="2.4"
//         strokeLinecap="round"
//       />

//       {/* Rising Highland Sapling Beside Child */}
//       <path
//         className="draw-path"
//         d="M236 278V140"
//         stroke={accentColor}
//         strokeWidth="2.4"
//         strokeLinecap="round"
//       />
//       <path
//         className="fill-layer"
//         d="M236 212C210 208 202 184 218 172C234 178 236 196 236 212Z"
//         fill={accentColor}
//         fillOpacity="0.32"
//       />
//       <path
//         className="draw-path"
//         d="M236 212C210 208 202 184 218 172C234 178 236 196 236 212Z"
//         stroke={accentColor}
//         strokeWidth="2"
//         strokeLinejoin="round"
//       />
//       <path
//         className="fill-layer"
//         d="M236 184C262 180 270 156 254 144C238 150 236 168 236 184Z"
//         fill={accentColor}
//         fillOpacity="0.32"
//       />
//       <path
//         className="draw-path"
//         d="M236 184C262 180 270 156 254 144C238 150 236 168 236 184Z"
//         stroke={accentColor}
//         strokeWidth="2"
//         strokeLinejoin="round"
//       />

//       {/* LAYER 4: Floating Storyset Props (Star of Hope, Floating Book Page, Roof Peak) */}
//       <g className="float-node">
//         {/* Sanctuary Home Roof Peak */}
//         <path
//           className="draw-path"
//           d="M146 118L200 78L254 118"
//           stroke={accentColor}
//           strokeWidth="2.4"
//           strokeLinecap="round"
//           strokeLinejoin="round"
//         />
//         {/* Guiding 8-Point Star */}
//         <path
//           className="fill-layer"
//           d="M200 48L206 64L222 70L206 76L200 92L194 76L178 70L194 64L200 48Z"
//           fill={accentColor}
//           fillOpacity="0.45"
//         />
//         <path
//           className="draw-path"
//           d="M200 48L206 64L222 70L206 76L200 92L194 76L178 70L194 64L200 48Z"
//           stroke={accentColor}
//           strokeWidth="1.8"
//           strokeLinejoin="round"
//         />
//         {/* Floating Sparkle Orbs */}
//         <circle cx="116" cy="140" r="5" fill={accentColor} fillOpacity="0.5" />
//         <circle cx="290" cy="132" r="6" fill={accentColor} fillOpacity="0.4" />
//       </g>
//     </svg>
//   );
// }

// /** SCENE II: Single Mothers — Maternal Embrace, Hearth Flame, Livelihood Vessel & Harvest */
// function SingleMotherStorysetScene({ accentColor }: { accentColor: string }) {
//   return (
//     <svg
//       viewBox="0 0 400 400"
//       fill="none"
//       xmlns="http://www.w3.org/2000/svg"
//       className="w-full h-full overflow-visible"
//       aria-hidden="true"
//     >
//       {/* LAYER 0: Warm Sunburst Backdrop & Woven Diamond */}
//       <circle
//         className="fill-layer"
//         cx="200"
//         cy="195"
//         r="128"
//         fill={accentColor}
//         fillOpacity="0.08"
//       />
//       <rect
//         className="draw-path"
//         x="200"
//         y="36"
//         width="220"
//         height="220"
//         rx="28"
//         transform="rotate(45 200 36)"
//         stroke={accentColor}
//         strokeWidth="1.6"
//         strokeDasharray="8 6"
//         opacity="0.65"
//       />
//       <circle
//         className="draw-path"
//         cx="200"
//         cy="195"
//         r="116"
//         stroke={accentColor}
//         strokeWidth="2"
//       />

//       {/* LAYER 1: Household Shelter Arch & Harvest Grain Stalks */}
//       <path
//         className="draw-path"
//         d="M88 152L200 72L312 152"
//         stroke={accentColor}
//         strokeWidth="2.4"
//         strokeLinecap="round"
//         strokeLinejoin="round"
//       />
//       {/* Left & Right Grain / Olive Harvest Branches */}
//       <path
//         className="draw-path"
//         d="M110 296C92 252 94 196 118 156M98 256C82 248 78 232 88 224M102 220C86 212 82 196 92 188"
//         stroke={accentColor}
//         strokeWidth="2"
//         strokeLinecap="round"
//       />
//       <path
//         className="draw-path"
//         d="M290 296C308 252 306 196 282 156M302 256C318 248 322 232 312 224M298 220C314 212 318 196 308 188"
//         stroke={accentColor}
//         strokeWidth="2"
//         strokeLinecap="round"
//       />

//       {/* LAYER 2: Mother & Child Silhouette in Protective Embrace + Ensira Vessel */}
//       {/* Mother Head & Headwrap */}
//       <circle
//         className="fill-layer"
//         cx="184"
//         cy="158"
//         r="22"
//         fill={accentColor}
//         fillOpacity="0.35"
//       />
//       <path
//         className="draw-path"
//         d="M162 158C162 145.8 171.8 136 184 136C196.2 136 206 145.8 206 158C206 170.2 196.2 180 184 180C171.8 180 162 170.2 162 158Z"
//         stroke={accentColor}
//         strokeWidth="2.4"
//       />
//       {/* Child Head Resting Against Mother */}
//       <circle
//         className="fill-layer"
//         cx="222"
//         cy="188"
//         r="15"
//         fill={accentColor}
//         fillOpacity="0.45"
//       />
//       <circle
//         className="draw-path"
//         cx="222"
//         cy="188"
//         r="15"
//         stroke={accentColor}
//         strokeWidth="2.2"
//       />

//       {/* Flowing Maternal Cloak / Embrace Silhouette */}
//       <path
//         className="fill-layer"
//         d="M132 312C134 238 154 194 196 194C238 194 264 238 268 312H132Z"
//         fill={accentColor}
//         fillOpacity="0.22"
//       />
//       <path
//         className="draw-path"
//         d="M132 312C134 238 154 194 196 194C238 194 264 238 268 312M146 258C176 276 218 274 248 248"
//         stroke={accentColor}
//         strokeWidth="2.4"
//         strokeLinecap="round"
//       />

//       {/* Tibeb Woven Border at Base */}
//       <path
//         className="draw-path"
//         d="M116 312H284M132 328L148 316L164 328L180 316L196 328L212 316L228 328L244 316L260 328"
//         stroke={accentColor}
//         strokeWidth="2"
//         strokeLinecap="round"
//         strokeLinejoin="round"
//       />

//       {/* LAYER 3: Floating Hearth Flame & Dignity Heart */}
//       <g className="float-node">
//         <path
//           className="fill-layer"
//           d="M200 94C200 94 218 110 212 124C208 132 192 132 188 124C182 110 200 94 200 94Z"
//           fill={accentColor}
//           fillOpacity="0.45"
//         />
//         <path
//           className="draw-path"
//           d="M200 94C200 94 218 110 212 124C208 132 192 132 188 124C182 110 200 94 200 94Z"
//           stroke={accentColor}
//           strokeWidth="2"
//           strokeLinejoin="round"
//         />
//         <circle cx="136" cy="126" r="5" fill={accentColor} fillOpacity="0.45" />
//         <circle cx="264" cy="126" r="5" fill={accentColor} fillOpacity="0.45" />
//       </g>
//     </svg>
//   );
// }

// /** SCENE III: Disability & Chronic Illness — Accessibility, Medical Care & Vitality Wave */
// function DisabilityCareStorysetScene({ accentColor }: { accentColor: string }) {
//   return (
//     <svg
//       viewBox="0 0 400 400"
//       fill="none"
//       xmlns="http://www.w3.org/2000/svg"
//       className="w-full h-full overflow-visible"
//       aria-hidden="true"
//     >
//       {/* LAYER 0: Soft Sanctuary Halo & Compass Grid */}
//       <circle
//         className="fill-layer"
//         cx="200"
//         cy="200"
//         r="132"
//         fill={accentColor}
//         fillOpacity="0.08"
//       />
//       <circle
//         className="draw-path"
//         cx="200"
//         cy="200"
//         r="128"
//         stroke={accentColor}
//         strokeWidth="1.6"
//         strokeDasharray="5 7"
//       />
//       <circle
//         className="draw-path"
//         cx="200"
//         cy="200"
//         r="98"
//         stroke={accentColor}
//         strokeWidth="1.8"
//         opacity="0.75"
//       />

//       {/* LAYER 1: Restorative Medical Cross Shield (Top Right) */}
//       <g className="float-node">
//         <rect
//           className="fill-layer"
//           x="246"
//           y="76"
//           width="68"
//           height="68"
//           rx="18"
//           fill={accentColor}
//           fillOpacity="0.18"
//         />
//         <rect
//           className="draw-path"
//           x="246"
//           y="76"
//           width="68"
//           height="68"
//           rx="18"
//           stroke={accentColor}
//           strokeWidth="2"
//         />
//         <path
//           className="fill-layer"
//           d="M274 94H286V104H296V116H286V126H274V116H264V104H274V94Z"
//           fill={accentColor}
//           fillOpacity="0.5"
//         />
//         <path
//           className="draw-path"
//           d="M274 94H286V104H296V116H286V126H274V116H264V104H274V94Z"
//           stroke={accentColor}
//           strokeWidth="1.8"
//           strokeLinejoin="round"
//         />
//       </g>

//       {/* LAYER 2: Storyset Human Mobility & Accessibility Figure in Motion */}
//       {/* Wheel of Mobility & Empowerment */}
//       <circle
//         className="fill-layer"
//         cx="176"
//         cy="248"
//         r="52"
//         fill={accentColor}
//         fillOpacity="0.2"
//       />
//       <circle
//         className="draw-path"
//         cx="176"
//         cy="248"
//         r="52"
//         stroke={accentColor}
//         strokeWidth="2.6"
//       />
//       <circle
//         className="draw-path"
//         cx="176"
//         cy="248"
//         r="16"
//         stroke={accentColor}
//         strokeWidth="2"
//       />
//       {/* Wheel Spokes */}
//       <path
//         className="draw-path"
//         d="M176 196V300M124 248H228M139 211L213 285M213 211L139 285"
//         stroke={accentColor}
//         strokeWidth="1.4"
//         opacity="0.6"
//       />

//       {/* Empowered Person Silhouette */}
//       <circle
//         className="fill-layer"
//         cx="188"
//         cy="132"
//         r="18"
//         fill={accentColor}
//         fillOpacity="0.4"
//       />
//       <circle
//         className="draw-path"
//         cx="188"
//         cy="132"
//         r="18"
//         stroke={accentColor}
//         strokeWidth="2.4"
//       />
//       <path
//         className="draw-path"
//         d="M188 156V214H238L258 268M188 176L236 162"
//         stroke={accentColor}
//         strokeWidth="2.8"
//         strokeLinecap="round"
//         strokeLinejoin="round"
//       />

//       {/* LAYER 3: Blooming Botanical Vine & Vitality ECG Lifeline Wave */}
//       <path
//         className="draw-path"
//         d="M64 324H142L158 298L178 344L198 286L216 334L232 312L246 324H336"
//         stroke={accentColor}
//         strokeWidth="2.4"
//         strokeLinecap="round"
//         strokeLinejoin="round"
//       />
//       {/* Healing Leaves Left */}
//       <path
//         className="fill-layer"
//         d="M104 188C84 182 80 158 96 146C112 154 114 174 104 188Z"
//         fill={accentColor}
//         fillOpacity="0.3"
//       />
//       <path
//         className="draw-path"
//         d="M104 188C84 182 80 158 96 146C112 154 114 174 104 188Z"
//         stroke={accentColor}
//         strokeWidth="2"
//       />
//     </svg>
//   );
// }

// /** SCENE IV: Elderly Care — Hexagonal Heritage Seal, Jebena Coffee Ceremony & Staff */
// function ElderlyDignityStorysetScene({ accentColor }: { accentColor: string }) {
//   return (
//     <svg
//       viewBox="0 0 400 400"
//       fill="none"
//       xmlns="http://www.w3.org/2000/svg"
//       className="w-full h-full overflow-visible"
//       aria-hidden="true"
//     >
//       {/* LAYER 0: Hexagonal Heritage Sanctuary Frame & Golden Twilight Sun */}
//       <polygon
//         className="fill-layer"
//         points="200,42 334,120 334,280 200,358 66,280 66,120"
//         fill={accentColor}
//         fillOpacity="0.08"
//       />
//       <polygon
//         className="draw-path"
//         points="200,42 334,120 334,280 200,358 66,280 66,120"
//         stroke={accentColor}
//         strokeWidth="2"
//       />
//       <circle
//         className="fill-layer"
//         cx="200"
//         cy="185"
//         r="88"
//         fill={accentColor}
//         fillOpacity="0.14"
//       />
//       <circle
//         className="draw-path"
//         cx="200"
//         cy="185"
//         r="88"
//         stroke={accentColor}
//         strokeWidth="1.6"
//         strokeDasharray="6 6"
//       />

//       {/* LAYER 1: Ethiopian Highland Horizon & Sunburst Rays */}
//       <path
//         className="draw-path"
//         d="M84 268L142 224L196 256L252 216L316 268"
//         stroke={accentColor}
//         strokeWidth="2"
//         strokeLinecap="round"
//         strokeLinejoin="round"
//         opacity="0.7"
//       />
//       <path
//         className="draw-path"
//         d="M200 72V92M128 108L142 122M272 108L258 122"
//         stroke={accentColor}
//         strokeWidth="2"
//         strokeLinecap="round"
//       />

//       {/* LAYER 2: Traditional Ethiopian Jebena (Clay Coffee Vessel) & Elder Staff */}
//       {/* Jebena Spherical Body & Spout (Symbol of Hospitality, Community & Elder Respect) */}
//       <path
//         className="fill-layer"
//         d="M174 148H206L200 182C226 192 240 218 234 248C228 274 210 288 190 288C170 288 152 274 146 248C140 218 154 192 180 182L174 148Z"
//         fill={accentColor}
//         fillOpacity="0.28"
//       />
//       <path
//         className="draw-path"
//         d="M174 148H206L200 182C226 192 240 218 234 248C228 274 210 288 190 288C170 288 152 274 146 248C140 218 154 192 180 182L174 148Z"
//         stroke={accentColor}
//         strokeWidth="2.4"
//         strokeLinejoin="round"
//       />
//       {/* Jebena Pouring Spout & Handle */}
//       <path
//         className="draw-path"
//         d="M232 224L258 176C262 168 256 162 248 166L222 198M176 158C154 158 148 182 166 192"
//         stroke={accentColor}
//         strokeWidth="2.2"
//         strokeLinecap="round"
//         strokeLinejoin="round"
//       />

//       {/* Revered Elder's Walking Staff on Left */}
//       <path
//         className="draw-path"
//         d="M118 294V136C118 118 144 118 144 136C144 148 130 152 130 152"
//         stroke={accentColor}
//         strokeWidth="2.8"
//         strokeLinecap="round"
//       />

//       {/* Base Woven Mat (Rekebot) */}
//       <path
//         className="draw-path"
//         d="M104 300H296M128 314H272"
//         stroke={accentColor}
//         strokeWidth="2.2"
//         strokeLinecap="round"
//       />

//       {/* LAYER 3: Floating Aromatic Steam & Olive Crown */}
//       <g className="float-node">
//         <path
//           className="draw-path"
//           d="M186 132C180 120 198 112 192 98M202 136C196 124 214 116 208 102"
//           stroke={accentColor}
//           strokeWidth="2"
//           strokeLinecap="round"
//         />
//         <circle cx="282" cy="148" r="5" fill={accentColor} fillOpacity="0.45" />
//         <circle cx="96" cy="196" r="4" fill={accentColor} fillOpacity="0.45" />
//       </g>
//     </svg>
//   );
// }

// const STORYSET_SCENES = [
//   OrphanStorysetScene,
//   SingleMotherStorysetScene,
//   DisabilityCareStorysetScene,
//   ElderlyDignityStorysetScene,
// ];

// // ─────────────────────────────────────────────────────────────────────────────
// // Animated Counter Component
// // ─────────────────────────────────────────────────────────────────────────────
// function AnimatedCounter({
//   target,
//   isActive,
// }: {
//   target: number;
//   isActive: boolean;
// }) {
//   const ref = useRef<HTMLSpanElement>(null);
//   const hasRun = useRef(false);

//   useEffect(() => {
//     if (!isActive || hasRun.current || !ref.current) return;
//     hasRun.current = true;
//     const el = ref.current;
//     const obj = { val: 0 };
//     gsap.to(obj, {
//       val: target,
//       duration: 1.6,
//       ease: "expo.out",
//       onUpdate: () => {
//         el.textContent = Math.round(obj.val).toString();
//       },
//     });
//   }, [isActive, target]);

//   useEffect(() => {
//     hasRun.current = false;
//     if (ref.current && isActive) {
//       ref.current.textContent = target.toString();
//     }
//   }, [target, isActive]);

//   return <span ref={ref}>{target}</span>;
// }

// // ─────────────────────────────────────────────────────────────────────────────
// // Main Component — Pinned Horizontal Illustrated Monographs (01 — 04)
// // ─────────────────────────────────────────────────────────────────────────────
// export default function StatsSection4() {
//   const { t } = useTranslation();
//   const wrapperRef = useRef<HTMLDivElement>(null);
//   const trackRef = useRef<HTMLDivElement>(null);

//   const indexRef = useRef<HTMLSpanElement>(null);
//   const progressBarFillRef = useRef<HTMLDivElement>(null);
//   const segmentRefs = useRef<(HTMLButtonElement | null)[]>([]);
//   const scrollCueRef = useRef<HTMLDivElement>(null);
//   const stageRefs = useRef<(HTMLDivElement | null)[]>([]);
//   const panelRefs = useRef<(HTMLDivElement | null)[]>([]);
//   const scrollTriggerRef = useRef<ScrollTrigger | null>(null);
//   const hasScrolledRef = useRef(false);

//   const [activeIdx, setActiveIdx] = useState(0);
//   const activeIdxRef = useRef(0);

//   const [stats, setStats] = useState(() => {
//     const cached = readCache();
//     return cached ? mapStats(cached.data) : FALLBACK;
//   });

//   useEffect(() => {
//     const cached = readCache();
//     if (cached && Date.now() - cached.cachedAt < STALE_MS) return;
//     dashboardApi
//       .getOverview()
//       .then((res) => {
//         try {
//           localStorage.setItem(
//             CACHE_KEY,
//             JSON.stringify({ data: res.data, cachedAt: Date.now() })
//           );
//         } catch {
//           /* ignore */
//         }
//         setStats(mapStats(res.data));
//       })
//       .catch((err) => console.warn("Stats section fetch failed:", err));
//   }, []);

//   const totalFamilies = useMemo(() => {
//     const sum =
//       stats.orphan +
//       stats.single_mother +
//       stats.disabled_disease +
//       stats.old_age;
//     return sum > 0 ? sum : 78;
//   }, [stats]);

//   const STAT_ITEMS = useMemo(
//     () => [
//       {
//         roman: "I",
//         amharic: "ወላጅ አልባ ህፃናት",
//         value: stats.orphan,
//         labelKey: "stats.card1.label",
//         labelFallback: "Orphaned",
//         descKey: "stats.card1",
//         descFallback:
//           "Families raising children who have lost one or both parents, receiving safe sanctuary and holistic support",
//         caption: "Sanctuary, school fees, and nutritional security",
//         provisions: [
//           "Monthly Food & Grain Basket",
//           "Education & School Supplies",
//           "Guardian Stipend",
//         ],
//         accent: { light: "162 72% 32%", dark: "162 76% 52%" },
//       },
//       {
//         roman: "II",
//         amharic: "ነጠላ እናቶች",
//         value: stats.single_mother,
//         labelKey: "stats.card2.label",
//         labelFallback: "Single Mothers",
//         descKey: "stats.card2",
//         descFallback:
//           "Single mothers raising their children independently, backed by our monthly living and healthcare assistance",
//         caption: "Direct household stipends & micro-enterprise backing",
//         provisions: [
//           "Rent & Utility Stabilization",
//           "Maternal & Child Healthcare",
//           "Livelihood Seed Grants",
//         ],
//         accent: { light: "340 65% 46%", dark: "340 72% 64%" },
//       },
//       {
//         roman: "III",
//         amharic: "አካል ጉዳተኞች እና ህሙማን",
//         value: stats.disabled_disease,
//         labelKey: "stats.card3.label",
//         labelFallback: "Disability & Illness",
//         descKey: "stats.card3",
//         descFallback:
//           "Families living with disability or chronic conditions, empowered with essential care and accessibility aids",
//         caption: "Continuous medical access, mobility aids, and home care",
//         provisions: [
//           "Prescription & Clinic Coverage",
//           "Mobility & Accessibility Aids",
//           "Dedicated Home Visits",
//         ],
//         accent: { light: "250 52% 52%", dark: "250 65% 70%" },
//       },
//       {
//         roman: "IV",
//         amharic: "አረጋውያን ክብካቤ",
//         value: stats.old_age,
//         labelKey: "stats.card4.label",
//         labelFallback: "Elderly Care",
//         descKey: "stats.card4",
//         descFallback:
//           "Elderly individuals living without a breadwinner, sustained with dignity, comfort, and steady nutrition",
//         caption: "Lifelong dignity for elders without a household earner",
//         provisions: [
//           "Guaranteed Monthly Pension",
//           "Warm Meals & Home Care",
//           "Community Edir Companionship",
//         ],
//         accent: { light: "32 88% 44%", dark: "34 92% 60%" },
//       },
//     ],
//     [stats]
//   );

//   const count = STAT_ITEMS.length;

//   // Disable pointer events during active scroll for 120Hz smoothness
//   useEffect(() => {
//     let scrollTimeout: ReturnType<typeof window.setTimeout>;
//     const trackElement = trackRef.current;
//     const disablePointers = () => {
//       if (!trackElement) return;
//       if (trackElement.style.pointerEvents !== "none") {
//         trackElement.style.pointerEvents = "none";
//       }
//       clearTimeout(scrollTimeout);
//       scrollTimeout = setTimeout(() => {
//         if (trackElement) trackElement.style.pointerEvents = "auto";
//       }, 150);
//     };
//     window.addEventListener("scroll", disablePointers, { passive: true });
//     return () => {
//       window.removeEventListener("scroll", disablePointers);
//       clearTimeout(scrollTimeout);
//     };
//   }, []);

//   const debouncedSetIdx = useCallback((idx: number) => {
//     if (activeIdxRef.current !== idx) {
//       activeIdxRef.current = idx;
//       setActiveIdx(idx);
//     }
//   }, []);

//   const jumpToChapter = useCallback(
//     (targetIdx: number) => {
//       const st = scrollTriggerRef.current;
//       if (!st) return;
//       const targetProgress = targetIdx / Math.max(1, count - 1);
//       const targetScroll = st.start + (st.end - st.start) * targetProgress;
//       window.scrollTo({ top: targetScroll, behavior: "smooth" });
//     },
//     [count]
//   );

//   useGSAP(
//     () => {
//       if (!wrapperRef.current || !trackRef.current) return;
//       const wrapper = wrapperRef.current;
//       const track = trackRef.current;

//       const getDistance = () =>
//         Math.max(0, track.scrollWidth - (wrapper.clientWidth || window.innerWidth));

//       const scrollTween = gsap.to(track, {
//         x: () => -getDistance(),
//         ease: "none",
//         scrollTrigger: {
//           trigger: wrapper,
//           start: "top top",
//           end: () => `+=${getDistance()}`,
//           pin: true,
//           pinSpacing: true,
//           scrub: 0.9,
//           invalidateOnRefresh: true,
//           anticipatePin: 1,
//           // onCreated: (self) => {
//           //   scrollTriggerRef.current = self;
//           // },
//           onEnter: () =>
//             window.dispatchEvent(
//               new CustomEvent("force-hide-nav", { detail: { hidden: true } })
//             ),
//           onLeave: () =>
//             window.dispatchEvent(
//               new CustomEvent("force-hide-nav", { detail: { hidden: false } })
//             ),
//           onEnterBack: () =>
//             window.dispatchEvent(
//               new CustomEvent("force-hide-nav", { detail: { hidden: true } })
//             ),
//           onLeaveBack: () =>
//             window.dispatchEvent(
//               new CustomEvent("force-hide-nav", { detail: { hidden: false } })
//             ),
//           onUpdate: (self) => {
//             const progress = self.progress;
//             const idx = Math.min(
//               Math.round(progress * (count - 1)),
//               count - 1
//             );

//             if (!hasScrolledRef.current && progress > 0.01) {
//               hasScrolledRef.current = true;
//               if (scrollCueRef.current) {
//                 gsap.to(scrollCueRef.current, {
//                   opacity: 0,
//                   duration: 0.5,
//                   ease: "power2.out",
//                 });
//               }
//             }

//             if (indexRef.current) {
//               indexRef.current.textContent = `${String(idx + 1).padStart(
//                 2,
//                 "0"
//               )} — ${String(count).padStart(2, "0")}`;
//             }

//             if (progressBarFillRef.current) {
//               progressBarFillRef.current.style.transform = `scaleX(${Math.max(
//                 0.05,
//                 progress
//               )})`;
//             }

//             debouncedSetIdx(idx);
//           },
//         },
//       });
//       // Capture the ScrollTrigger instance directly from the created tween
//       scrollTriggerRef.current = scrollTween.scrollTrigger ?? null;

//       // Ambient Levitation for Storyset Floating Nodes
//       gsap.to(".float-node", {
//         y: -10,
//         duration: 2.6,
//         repeat: -1,
//         yoyo: true,
//         ease: "sine.inOut",
//         stagger: 0.3,
//       });

//       // DrawSVG Line Animation + Duotone Fill Reveal on Each Storyset Scene
//       const isMobile = window.matchMedia("(max-width: 767px)").matches;

//       stageRefs.current.forEach((stage, i) => {
//         if (!stage) return;
//         const shapes = stage.querySelectorAll(".draw-path");
//         const fills = stage.querySelectorAll(".fill-layer");
//         if (!shapes.length) return;

//         gsap.set(shapes, { drawSVG: "0%" });
//         gsap.set(fills, { opacity: 0, scale: 0.94, transformOrigin: "center center" });

//         if (isMobile || i === 0) {
//           gsap.to(shapes, {
//             drawSVG: "100%",
//             duration: 1.8,
//             stagger: 0.05,
//             ease: "power2.out",
//             scrollTrigger: {
//               trigger: wrapper,
//               start: "top 75%",
//               once: true,
//             },
//           });
//           gsap.to(fills, {
//             opacity: 1,
//             scale: 1,
//             duration: 1.2,
//             delay: 0.35,
//             stagger: 0.06,
//             ease: "power2.out",
//             scrollTrigger: {
//               trigger: wrapper,
//               start: "top 75%",
//               once: true,
//             },
//           });
//         } else {
//           gsap.to(shapes, {
//             drawSVG: "100%",
//             stagger: 0.04,
//             ease: "power1.inOut",
//             scrollTrigger: {
//               trigger: panelRefs.current[i],
//               containerAnimation: scrollTween,
//               start: "left 68%",
//               end: "left 18%",
//               scrub: 0.8,
//               once: true,
//             },
//           });
//           gsap.to(fills, {
//             opacity: 1,
//             scale: 1,
//             stagger: 0.05,
//             ease: "power2.out",
//             scrollTrigger: {
//               trigger: panelRefs.current[i],
//               containerAnimation: scrollTween,
//               start: "left 55%",
//               end: "left 15%",
//               scrub: 0.8,
//               once: true,
//             },
//           });
//         }
//       });

//       const timer = setTimeout(() => {
//         ScrollTrigger.refresh();
//       }, 100);

//       return () => clearTimeout(timer);
//     },
//     { scope: wrapperRef, dependencies: [] }
//   );

//   return (
//     <section
//       ref={wrapperRef}
//       className="relative w-full h-svh overflow-hidden select-none bg-background text-foreground flex flex-col justify-between"
//       style={{
//         paddingBottom: "env(safe-area-inset-bottom, 0px)",
//       }}
//     >
//       {/* ── Top Pinned Editorial Masthead Rail ──────────────────────────── */}
//       <div className="relative z-20 border-b border-border/70 bg-background/80 backdrop-blur-md">
//         <div className="container mx-auto px-4 sm:px-8 h-14 sm:h-16 flex items-center justify-between gap-4">
//           <div className="flex items-center gap-2.5 sm:gap-3">
//             <Compass className="w-4 h-4 text-primary shrink-0" />
//             <span className="font-serif italic text-base sm:text-lg text-primary">
//               02 /
//             </span>
//             <span className="text-xs uppercase tracking-[0.2em] font-semibold text-foreground">
//               {t("stats.kicker", "Who we serve")}
//             </span>
//             <span className="hidden md:inline text-xs font-serif italic text-muted-foreground ml-2">
//               — Four pillars of household stewardship
//             </span>
//           </div>

//           {/* Interactive Chapter Jump Pills */}
//           <div className="hidden sm:flex items-center gap-1.5">
//             {STAT_ITEMS.map((item, i) => {
//               const isCurrent = activeIdx === i;
//               return (
//                 <button
//                   key={item.labelKey}
//                   ref={(el) => {
//                     segmentRefs.current[i] = el;
//                   }}
//                   type="button"
//                   onClick={() => jumpToChapter(i)}
//                   className={`px-3 py-1 rounded-full text-xs transition-[background-color,color,box-shadow] duration-200 ease-out flex items-center gap-1.5 ${
//                     isCurrent
//                       ? "bg-foreground text-background font-semibold shadow-sm"
//                       : "text-muted-foreground hover:text-foreground hover:bg-card"
//                   }`}
//                 >
//                   <span className="font-serif italic text-[11px] opacity-75">
//                     {item.roman}.
//                   </span>
//                   <span className="hidden lg:inline">
//                     {t(item.labelKey, item.labelFallback)}
//                   </span>
//                 </button>
//               );
//             })}
//           </div>

//           <span
//             ref={indexRef}
//             className="sm:hidden font-mono text-xs tabular-nums tracking-[0.18em] text-muted-foreground"
//           >
//             01 — {String(count).padStart(2, "0")}
//           </span>
//         </div>
//       </div>

//       {/* ── Horizontal Pinned Monograph Track ───────────────────────────── */}
//       <div ref={trackRef} className="flex-1 flex min-h-0 items-center">
//         {STAT_ITEMS.map((stat, i) => {
//           const StorysetIllustration = STORYSET_SCENES[i];
//           const isDark =
//             typeof document !== "undefined" &&
//             document.documentElement.classList.contains("dark");
//           const accentHsl = isDark ? stat.accent.dark : stat.accent.light;
//           const accentColor = `hsl(${accentHsl})`;
//           const sharePct = Math.round((stat.value / totalFamilies) * 100);

//           return (
//             <div
//               key={stat.descKey}
//               ref={(el) => {
//                 panelRefs.current[i] = el;
//               }}
//               className="relative flex-shrink-0 w-full min-w-full h-full flex items-center justify-center px-4 sm:px-8 lg:px-16 overflow-hidden"
//             >
//               {/* Ambient Aura Matched to Category Accent */}
//               <div
//                 aria-hidden="true"
//                 className="pointer-events-none absolute inset-0 transition-opacity duration-700"
//                 style={{
//                   background: `radial-gradient(ellipse 55% 50% at 70% 50%, hsl(${accentHsl} / 0.1), transparent 70%)`,
//                 }}
//               />

//               {/* Vertical Hairline Divider Between Chapters */}
//               {i !== 0 && (
//                 <span
//                   aria-hidden="true"
//                   className="absolute left-0 top-8 bottom-8 w-px bg-border/70"
//                 />
//               )}

//               {/* 12-Column Monograph Spread */}
//               <div className="container mx-auto max-w-6xl w-full grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 items-center relative z-10 py-2">
//                 {/* LEFT 7 COLUMNS: Editorial Story, Monumental Number & Provisions */}
//                 <div className="lg:col-span-7 flex flex-col items-start text-left order-2 lg:order-1">
//                   <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 mb-3 sm:mb-5">
//                     <span
//                       className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.16em] px-3.5 py-1 rounded-full border"
//                       style={{
//                         borderColor: `hsl(${accentHsl} / 0.4)`,
//                         color: accentColor,
//                         backgroundColor: `hsl(${accentHsl} / 0.1)`,
//                       }}
//                     >
//                       <span
//                         className="w-1.5 h-1.5 rounded-full"
//                         style={{ backgroundColor: accentColor }}
//                       />
//                       {stat.roman}. {t(stat.labelKey, stat.labelFallback)}
//                     </span>

//                     <span className="font-serif italic text-xs sm:text-sm text-muted-foreground">
//                       {stat.amharic} • {sharePct}% of supported households
//                     </span>
//                   </div>

//                   {/* Monumental Counter + Italic Serif Suffix */}
//                   <div className="flex items-baseline gap-3 sm:gap-4">
//                     <span
//                       className="font-display font-black tracking-[-0.04em] leading-[0.88] tabular-nums"
//                       style={{
//                         fontSize: "clamp(3.6rem, 10vw, 8.25rem)",
//                         color: accentColor,
//                       }}
//                     >
//                       <AnimatedCounter
//                         target={stat.value}
//                         isActive={activeIdx === i}
//                       />
//                     </span>
//                     <div className="flex flex-col">
//                       <span
//                         className="font-serif italic text-foreground/90 leading-none"
//                         style={{ fontSize: "clamp(1.6rem, 3.5vw, 3rem)" }}
//                       >
//                         {t("stats.suffix", "families")}
//                       </span>
//                       <span className="text-[10px] sm:text-xs uppercase tracking-[0.18em] text-muted-foreground mt-1">
//                         Named & verified in Addis Ababa
//                       </span>
//                     </div>
//                   </div>

//                   {/* Editorial Narrative Description */}
//                   <p className="mt-4 sm:mt-6 text-sm sm:text-base lg:text-lg leading-relaxed text-muted-foreground max-w-xl">
//                     {t(stat.descKey, stat.descFallback)}
//                   </p>

//                   {/* Concrete Field Provisions Strip */}
//                   <div className="mt-5 sm:mt-7 pt-4 sm:pt-5 border-t border-border/70 w-full max-w-xl">
//                     <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-2.5 font-semibold">
//                       Direct Household Provisions
//                     </div>
//                     <div className="flex flex-wrap gap-2">
//                       {stat.provisions.map((prov) => (
//                         <span
//                           key={prov}
//                           className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-card border border-border/80 text-xs font-medium text-foreground/90"
//                         >
//                           <CheckCircle2
//                             className="w-3.5 h-3.5 shrink-0"
//                             style={{ color: accentColor }}
//                           />
//                           {prov}
//                         </span>
//                       ))}
//                     </div>
//                   </div>
//                 </div>

//                 {/* RIGHT 5 COLUMNS: Storyset Multi-Layer Illustrated Stage */}
//                 <div className="lg:col-span-5 relative flex items-center justify-center order-1 lg:order-2">
//                   <div
//                     ref={(el) => {
//                       stageRefs.current[i] = el;
//                     }}
//                     className="relative w-full max-w-[260px] sm:max-w-[340px] lg:max-w-[400px] aspect-square rounded-3xl border bg-card/45 backdrop-blur-xl p-4 sm:p-6 shadow-2xl flex flex-col justify-between overflow-hidden"
//                     style={{
//                       borderColor: `hsl(${accentHsl} / 0.3)`,
//                       boxShadow: `0 24px 60px -16px hsl(${accentHsl} / 0.18)`,
//                     }}
//                   >
//                     {/* Top Corner Monograph Tag */}
//                     <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.2em] text-muted-foreground z-10">
//                       <span>PILLAR // 0{i + 1}</span>
//                       <span
//                         className="inline-flex items-center gap-1 font-semibold"
//                         style={{ color: accentColor }}
//                       >
//                         <Sparkles className="w-3 h-3" />
//                         {sharePct}% SHARE
//                       </span>
//                     </div>

//                     {/* Center Storyset Vector Illustration */}
//                     <div className="relative flex-1 w-full h-full flex items-center justify-center my-1">
//                       <StorysetIllustration accentColor={accentColor} />
//                     </div>

//                     {/* Bottom Archival Caption Strip */}
//                     <div className="pt-2.5 border-t border-border/50 flex items-center justify-between gap-2 text-xs z-10">
//                       <span className="font-serif italic text-muted-foreground truncate">
//                         {stat.caption}
//                       </span>
//                       <span
//                         className="font-mono text-[10px] uppercase tracking-widest shrink-0 font-semibold"
//                         style={{ color: accentColor }}
//                       >
//                         {stat.roman} / IV
//                       </span>
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           );
//         })}
//       </div>

//       {/* ── Bottom Pinned Progress Scrubber Rail ────────────────────────── */}
//       <div className="relative z-20 border-t border-border/70 bg-background/80 backdrop-blur-md">
//         <div className="container mx-auto px-4 sm:px-8 h-12 sm:h-14 flex items-center justify-between gap-6">
//           <div className="flex items-center gap-3">
//             <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
//               Chapter
//             </span>
//             <span className="font-serif italic text-base text-foreground font-semibold">
//               {STAT_ITEMS[activeIdx]?.roman} of IV
//             </span>
//           </div>

//           <div className="flex-1 max-w-md h-1 bg-muted rounded-full overflow-hidden">
//             <div
//               ref={progressBarFillRef}
//               className="h-full w-full bg-primary origin-left transition-transform duration-150 ease-out"
//               style={{ transform: "scaleX(0.25)" }}
//             />
//           </div>

//           <div
//             ref={scrollCueRef}
//             className="flex items-center gap-2 text-xs text-muted-foreground"
//           >
//             <span className="font-serif italic">
//               {t("stats.scrollCue", "Scroll to explore")}
//             </span>
//             <ArrowRight className="w-3.5 h-3.5 text-primary" />
//           </div>
//         </div>
//       </div>
//     </section>
//   );
// }

import React, { useRef, useState, useEffect, useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import {
  FaHandsHoldingChild,
  FaPersonBreastfeeding,
  FaWheelchairMove,
  FaPersonWalkingWithCane,
} from "react-icons/fa6";
import {
  ArrowRight,
  Compass,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { dashboardApi } from "@/services/api.service";
import type { DashboardOverview } from "@/types/api";

gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin);
ScrollTrigger.config({ ignoreMobileResize: true });

// ─────────────────────────────────────────────────────────────────────────────
// Optional Storyset.com SVG Slot
// Drop any downloaded Storyset .svg files into /public/illustrations/ (or paste
// any external .svg URL here) and the stage will automatically inject, recolor
// to each chapter's accentHsl, and DrawSVG-animate them! Leave empty ("") to use
// the built-in Multi-Card Vector Diorama Stage out of the box.
// ─────────────────────────────────────────────────────────────────────────────
const STORYSET_SVG_SOURCES: [string, string, string, string] = [
  "", // e.g. "/illustrations/orphan-care-rafiki.svg"
  "", // e.g. "/illustrations/mother-child-rafiki.svg"
  "", // e.g. "/illustrations/disability-care-rafiki.svg"
  "", // e.g. "/illustrations/elderly-care-rafiki.svg"
];

// ─────────────────────────────────────────────────────────────────────────────
// Data & Cache Layer (100% Compatible with DashboardOverview API Contract)
// ─────────────────────────────────────────────────────────────────────────────
const CACHE_KEY = "amana_overview_cache_v1";
const STALE_MS = 5 * 60 * 1000;

const FALLBACK = {
  orphan: 34,
  single_mother: 18,
  disabled_disease: 12,
  old_age: 14,
};

const readCache = (): { data: DashboardOverview; cachedAt: number } | null => {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.data?.families?.classifications) return null;
    return parsed;
  } catch {
    return null;
  }
};

const mapStats = (data: DashboardOverview) => {
  const c = data.families?.classifications ?? {
    orphan: 0,
    single_mother: 0,
    disabled_disease: 0,
    old_age: 0,
  };
  return {
    orphan: c.orphan ?? 0,
    single_mother: c.single_mother ?? 0,
    disabled_disease: c.disabled_disease ?? 0,
    old_age: c.old_age ?? 0,
  };
};

// ─────────────────────────────────────────────────────────────────────────────
// Storyset External SVG Fetcher & Dynamic Theme Recolor Engine
// ─────────────────────────────────────────────────────────────────────────────
function StorysetInlineInjector({
  url,
  accentColor,
  onFallback,
}: {
  url: string;
  accentColor: string;
  onFallback: () => void;
}) {
  const [svgMarkup, setSvgMarkup] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load SVG");
        return res.text();
      })
      .then((raw) => {
        if (!active) return;
        if (!raw.includes("<svg")) throw new Error("Not a valid SVG");
        // Replace standard Storyset / unDraw / Popsy primary accent hexes with our live accentColor
        const recolored = raw
          .replace(
            /#(407BFF|6C63FF|FF725E|BA68C8|FFC107|92E3A9|2DD4BF)/gi,
            accentColor
          )
          .replace(/<svg/i, '<svg class="w-full h-full object-contain"');
        setSvgMarkup(recolored);
      })
      .catch(() => {
        if (active) onFallback();
      });
    return () => {
      active = false;
    };
  }, [url, accentColor, onFallback]);

  if (!svgMarkup) return null;

  return (
    <div
      className="w-full h-full flex items-center justify-center p-4 [&_path]:transition-colors"
      dangerouslySetInnerHTML={{ __html: svgMarkup }}
    />
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 4 Rotating Orbital Geometry Backdrops (Preserved from your original design)
// ─────────────────────────────────────────────────────────────────────────────
function OrbitalGeometry({
  variant,
  accentColor,
}: {
  variant: number;
  accentColor: string;
}) {
  if (variant === 0) {
    return (
      <svg
        viewBox="0 0 240 240"
        className="w-full h-full animate-[spin_65s_linear_infinite] motion-reduce:animate-none overflow-visible [transform:translateZ(0)]"
        aria-hidden="true"
      >
        <circle
          className="orbit-shape"
          cx="120"
          cy="120"
          r="108"
          stroke={accentColor}
          strokeWidth="1.4"
          strokeDasharray="4 8"
          fill="none"
          opacity="0.65"
        />
        <ellipse
          className="orbit-shape"
          cx="120"
          cy="120"
          rx="94"
          ry="68"
          transform="rotate(45 120 120)"
          stroke={accentColor}
          strokeWidth="1.5"
          fill="none"
          opacity="0.75"
        />
        <ellipse
          className="orbit-shape"
          cx="120"
          cy="120"
          rx="94"
          ry="68"
          transform="rotate(-45 120 120)"
          stroke={accentColor}
          strokeWidth="1.5"
          fill="none"
          opacity="0.75"
        />
        <circle
          className="orbit-shape"
          cx="120"
          cy="120"
          r="62"
          stroke={accentColor}
          strokeWidth="1.4"
          strokeDasharray="3 5"
          fill="none"
          opacity="0.75"
        />
      </svg>
    );
  }

  if (variant === 1) {
    return (
      <svg
        viewBox="0 0 240 240"
        className="w-full h-full animate-[spin_75s_linear_infinite_reverse] motion-reduce:animate-none overflow-visible [transform:translateZ(0)]"
        aria-hidden="true"
      >
        <circle
          className="orbit-shape"
          cx="120"
          cy="120"
          r="106"
          stroke={accentColor}
          strokeWidth="1.5"
          fill="none"
          opacity="0.75"
        />
        <rect
          className="orbit-shape"
          x="40"
          y="40"
          width="160"
          height="160"
          rx="42"
          stroke={accentColor}
          strokeWidth="1.5"
          strokeDasharray="6 6"
          fill="none"
          opacity="0.75"
          transform="rotate(45 120 120)"
        />
        <circle
          className="orbit-shape"
          cx="120"
          cy="120"
          r="66"
          stroke={accentColor}
          strokeWidth="1.4"
          strokeDasharray="4 6"
          fill="none"
          opacity="0.75"
        />
      </svg>
    );
  }

  if (variant === 2) {
    return (
      <svg
        viewBox="0 0 240 240"
        className="w-full h-full animate-[spin_85s_linear_infinite] motion-reduce:animate-none overflow-visible [transform:translateZ(0)]"
        aria-hidden="true"
      >
        <circle
          className="orbit-shape"
          cx="120"
          cy="120"
          r="108"
          stroke={accentColor}
          strokeWidth="1.6"
          fill="none"
          opacity="0.8"
        />
        <path
          className="orbit-shape"
          d="M 24 120 Q 72 54, 120 120 T 216 120"
          stroke={accentColor}
          strokeWidth="1.5"
          strokeDasharray="5 5"
          fill="none"
          opacity="0.75"
        />
        <path
          className="orbit-shape"
          d="M 24 120 Q 72 186, 120 120 T 216 120"
          stroke={accentColor}
          strokeWidth="1.5"
          strokeDasharray="5 5"
          fill="none"
          opacity="0.75"
        />
        <circle
          className="orbit-shape"
          cx="120"
          cy="120"
          r="64"
          stroke={accentColor}
          strokeWidth="1.4"
          strokeDasharray="3 5"
          fill="none"
          opacity="0.75"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 240 240"
      className="w-full h-full animate-[spin_80s_linear_infinite_reverse] motion-reduce:animate-none overflow-visible [transform:translateZ(0)]"
      aria-hidden="true"
    >
      <polygon
        className="orbit-shape"
        points="120,12 214,62 214,178 120,228 26,178 26,62"
        stroke={accentColor}
        strokeWidth="1.6"
        strokeDasharray="6 6"
        fill="none"
        opacity="0.8"
      />
      <circle
        className="orbit-shape"
        cx="120"
        cy="120"
        r="82"
        stroke={accentColor}
        strokeWidth="1.6"
        fill="none"
        opacity="0.85"
      />
      <circle
        className="orbit-shape"
        cx="120"
        cy="120"
        r="58"
        stroke={accentColor}
        strokeWidth="1.4"
        strokeDasharray="4 4"
        fill="none"
        opacity="0.75"
      />
    </svg>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Interactive Illustrated Diorama Stage (Central Vector + 3 Floating Cards)
// ─────────────────────────────────────────────────────────────────────────────
function IllustratedDioramaStage({
  index,
  accentHsl,
  accentColor,
  heroIcon: HeroIcon,
  storysetUrl,
}: {
  index: number;
  accentHsl: string;
  accentColor: string;
  heroIcon: React.ComponentType<{ className?: string }>;
  storysetUrl?: string;
}) {
  const [useFallback, setUseFallback] = useState(!storysetUrl);
  const cardRef = useRef<HTMLDivElement>(null);

  if (storysetUrl && !useFallback) {
    return (
      <div
        ref={cardRef}
        className="pointer-events-none relative w-full h-full flex items-center justify-center [transform:translateZ(0)]"
      >
        <StorysetInlineInjector
          url={storysetUrl}
          accentColor={accentColor}
          onFallback={() => setUseFallback(true)}
        />
      </div>
    );
  }

  return (
    <div
      ref={cardRef}
      className="pointer-events-none relative w-full h-full flex items-center justify-center select-none will-change-transform [transform:translateZ(0)]"
    >
      {/* Ambient Radial Glow Behind Orbital System */}
      <div
        className="absolute inset-8 rounded-full opacity-20 blur-3xl pointer-events-none"
        style={{ background: accentColor }}
      />

      {/* Rotating Dotted & Dashed Orbital Geometry with Calming Negative Space */}
      <div className="relative w-[230px] h-[230px] sm:w-[280px] sm:h-[280px] lg:w-[320px] lg:h-[320px] flex items-center justify-center pointer-events-none">
        <OrbitalGeometry variant={index} accentColor={accentColor} />

        {/* Central Line-Drawn & Fill-Fade Hero Emblem (Non-hoverable static craft) */}
        <div
          className="absolute flex items-center justify-center rounded-[28px] p-6 sm:p-8 border shadow-2xl backdrop-blur-xl pointer-events-none select-none [&_.fa-icon-draw_path]:fill-current [&_.fa-icon-draw_path]:fill-opacity-0 [&_.fa-icon-draw_path]:stroke-current [&_.fa-icon-draw_path]:stroke-[16px] [&_.fa-icon-draw_path]:stroke-linejoin-round"
          style={{
            backgroundColor: `hsl(${accentHsl} / 0.12)`,
            borderColor: `hsl(${accentHsl} / 0.45)`,
            color: accentColor,
            boxShadow: `0 18px 42px -10px hsl(${accentHsl} / 0.35)`,
          }}
        >
          <HeroIcon className="fa-icon-draw overflow-visible w-14 h-14 sm:w-20 sm:h-20" />
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Animated Counter Component
// ─────────────────────────────────────────────────────────────────────────────
function AnimatedCounter({
  target,
  isActive,
}: {
  target: number;
  isActive: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const hasRun = useRef(false);

  useEffect(() => {
    if (!isActive) {
      hasRun.current = false;
      return;
    }
    if (hasRun.current || !ref.current) return;
    hasRun.current = true;
    const el = ref.current;
    const obj = { val: 0 };
    const tween = gsap.to(obj, {
      val: target,
      duration: 1.6,
      ease: "expo.out",
      onUpdate: () => {
        el.textContent = Math.round(obj.val).toString();
      },
    });
    return () => {
      tween.kill();
    };
  }, [isActive, target]);

  return <span ref={ref}>{target}</span>;
}

// ─────────────────────────────────────────────────────────────────────────────
// Main Component — Pinned Horizontal Illustrated Monographs (01 — 04)
// ─────────────────────────────────────────────────────────────────────────────
export default function StatsSection4() {
  const { t } = useTranslation();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const indexRef = useRef<HTMLSpanElement>(null);
  const progressBarFillRef = useRef<HTMLDivElement>(null);
  const segmentRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const scrollCueRef = useRef<HTMLDivElement>(null);
  const stageRefs = useRef<(HTMLDivElement | null)[]>([]);
  const panelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);
  const hasScrolledRef = useRef(false);

  const [activeIdx, setActiveIdx] = useState(0);
  const activeIdxRef = useRef(0);

  const [stats, setStats] = useState(() => {
    const cached = readCache();
    return cached ? mapStats(cached.data) : FALLBACK;
  });

  useEffect(() => {
    const cached = readCache();
    if (cached && Date.now() - cached.cachedAt < STALE_MS) return;
    dashboardApi
      .getOverview()
      .then((res) => {
        try {
          localStorage.setItem(
            CACHE_KEY,
            JSON.stringify({ data: res.data, cachedAt: Date.now() })
          );
        } catch {
          /* ignore */
        }
        setStats(mapStats(res.data));
      })
      .catch((err) => console.warn("Stats section fetch failed:", err));
  }, []);

  const totalFamilies = useMemo(() => {
    const sum =
      stats.orphan +
      stats.single_mother +
      stats.disabled_disease +
      stats.old_age;
    return sum > 0 ? sum : 78;
  }, [stats]);

  const STAT_ITEMS = useMemo(
    () => [
      {
        roman: "I",
        amharic: "ወላጅ አልባ ህፃናት",
        value: stats.orphan,
        labelKey: "stats.card1.label",
        labelFallback: "Orphaned",
        descKey: "stats.card1",
        descFallback:
          "Families raising children who have lost one or both parents, receiving safe sanctuary and holistic support",
        caption: "Sanctuary, school fees, and nutritional security",
        heroIcon: FaHandsHoldingChild,
        storysetUrl: STORYSET_SVG_SOURCES[0],
        provisions: [
          "Monthly Food & Grain Basket",
          "Education & School Supplies",
          "Guardian Stipend",
        ],
        accent: { light: "162 72% 32%", dark: "162 76% 52%" },
      },
      {
        roman: "II",
        amharic: "ነጠላ እናቶች",
        value: stats.single_mother,
        labelKey: "stats.card2.label",
        labelFallback: "Single Mothers",
        descKey: "stats.card2",
        descFallback:
          "Single mothers raising their children independently, backed by our monthly living and healthcare assistance",
        caption: "Direct household stipends & micro-enterprise backing",
        heroIcon: FaPersonBreastfeeding,
        storysetUrl: STORYSET_SVG_SOURCES[1],
        provisions: [
          "Rent & Utility Stabilization",
          "Maternal & Child Healthcare",
          "Livelihood Seed Grants",
        ],
        accent: { light: "340 65% 46%", dark: "340 72% 64%" },
      },
      {
        roman: "III",
        amharic: "አካል ጉዳተኞች እና ህሙማን",
        value: stats.disabled_disease,
        labelKey: "stats.card3.label",
        labelFallback: "Disability & Illness",
        descKey: "stats.card3",
        descFallback:
          "Families living with disability or chronic conditions, empowered with essential care and accessibility aids",
        caption: "Continuous medical access, mobility aids, and home care",
        heroIcon: FaWheelchairMove,
        storysetUrl: STORYSET_SVG_SOURCES[2],
        provisions: [
          "Prescription & Clinic Coverage",
          "Mobility & Accessibility Aids",
          "Dedicated Home Visits",
        ],
        accent: { light: "250 52% 52%", dark: "250 65% 70%" },
      },
      {
        roman: "IV",
        amharic: "አረጋውያን ክብካቤ",
        value: stats.old_age,
        labelKey: "stats.card4.label",
        labelFallback: "Elderly Care",
        descKey: "stats.card4",
        descFallback:
          "Elderly individuals living without a breadwinner, sustained with dignity, comfort, and steady nutrition",
        caption: "Lifelong dignity for elders without a household earner",
        heroIcon: FaPersonWalkingWithCane,
        storysetUrl: STORYSET_SVG_SOURCES[3],
        provisions: [
          "Guaranteed Monthly Pension",
          "Warm Meals & Home Care",
          "Community Edir Companionship",
        ],
        accent: { light: "32 88% 44%", dark: "34 92% 60%" },
      },
    ],
    [stats]
  );

  const count = STAT_ITEMS.length;

  // Disable pointer events during active scroll for 120Hz smoothness
  useEffect(() => {
    let scrollTimeout: ReturnType<typeof window.setTimeout>;
    const trackElement = trackRef.current;
    const disablePointers = () => {
      if (!trackElement) return;
      if (trackElement.style.pointerEvents !== "none") {
        trackElement.style.pointerEvents = "none";
      }
      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        if (trackElement) trackElement.style.pointerEvents = "auto";
      }, 150);
    };
    window.addEventListener("scroll", disablePointers, { passive: true });
    return () => {
      window.removeEventListener("scroll", disablePointers);
      clearTimeout(scrollTimeout);
    };
  }, []);

  const jumpToChapter = useCallback(
    (targetIdx: number) => {
      const st = scrollTriggerRef.current;
      if (!st) return;
      const targetProgress = targetIdx / Math.max(1, count - 1);
      const targetScroll = st.start + (st.end - st.start) * targetProgress;
      window.scrollTo({ top: targetScroll, behavior: "smooth" });
    },
    [count]
  );

  useGSAP(
    () => {
      if (!wrapperRef.current || !trackRef.current) return;
      const wrapper = wrapperRef.current;
      const track = trackRef.current;

      const getDistance = () =>
        Math.max(
          0,
          track.scrollWidth - (wrapper.clientWidth || window.innerWidth)
        );

      const scrollTween = gsap.to(track, {
        x: () => -getDistance(),
        ease: "none",
        scrollTrigger: {
          trigger: wrapper,
          start: "top top",
          end: () => `+=${getDistance()}`,
          pin: true,
          pinSpacing: true,
          scrub: 0.9,
          invalidateOnRefresh: true,
          anticipatePin: 1,
          onEnter: () =>
            window.dispatchEvent(
              new CustomEvent("force-hide-nav", { detail: { hidden: true } })
            ),
          onLeave: () =>
            window.dispatchEvent(
              new CustomEvent("force-hide-nav", { detail: { hidden: false } })
            ),
          onEnterBack: () =>
            window.dispatchEvent(
              new CustomEvent("force-hide-nav", { detail: { hidden: true } })
            ),
          onLeaveBack: () =>
            window.dispatchEvent(
              new CustomEvent("force-hide-nav", { detail: { hidden: false } })
            ),
          onUpdate: (self) => {
            const progress = self.progress;
            const idx = Math.min(
              Math.round(progress * (count - 1)),
              count - 1
            );

            if (!hasScrolledRef.current && progress > 0.01) {
              hasScrolledRef.current = true;
              if (scrollCueRef.current) {
                gsap.to(scrollCueRef.current, {
                  opacity: 0,
                  duration: 0.5,
                  ease: "power2.out",
                });
              }
            }

            if (indexRef.current) {
              indexRef.current.textContent = `${String(idx + 1).padStart(
                2,
                "0"
              )} — ${String(count).padStart(2, "0")}`;
            }

            if (progressBarFillRef.current) {
              // Use gsap.set() to batch within ticker cycle (avoids direct .style mutation bypassing GSAP)
              gsap.set(progressBarFillRef.current, {
                scaleX: Math.max(0.05, progress),
                transformOrigin: "left",
              });
            }

            // Direct DOM write via activeIdxRef — avoids React re-render during GSAP scrub.
            // The card highlight is updated via CSS data-active attribute, not setState.
            if (activeIdxRef.current !== idx) {
              activeIdxRef.current = idx;
              // Update card data-attributes directly to avoid React re-render mid-scroll
              const cards = trackRef.current?.querySelectorAll("[data-stat-card]");
              cards?.forEach((card, i) => {
                (card as HTMLElement).dataset.active = String(i === idx);
              });
              // Throttled React state update: only needed for the chapter label UI.
              // Wrapped in rAF so it never blocks the scroll ticker.
              requestAnimationFrame(() => setActiveIdx(idx));
            }
          },
        },
      });

      scrollTriggerRef.current = scrollTween.scrollTrigger ?? null;

      const isMobile = window.matchMedia("(max-width: 767px)").matches;
      const reducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      // 1. Pre-calculate path lengths and set initial draw state
      stageRefs.current.forEach((stage) => {
        if (!stage) return;
        const shapes = Array.from(
          stage.querySelectorAll("path, circle, polygon, rect, ellipse")
        ) as SVGGeometryElement[];

        shapes.forEach((el) => {
          let length = 500;
          try {
            if (typeof (el as SVGPathElement).getTotalLength === "function") {
              length = (el as SVGPathElement).getTotalLength();
            } else if (el.tagName.toLowerCase() === "circle") {
              const r = parseFloat(el.getAttribute("r") ?? "0");
              length = 2 * Math.PI * r;
            }
          } catch {
            length = 500;
          }
          if (!length || isNaN(length)) length = 500;
          el.style.strokeDasharray =
            el.getAttribute("stroke-dasharray") || `${length}`;
          el.style.strokeDashoffset = `${length}`;
        });

        if (reducedMotion) {
          gsap.set(shapes, { drawSVG: "100%", strokeDashoffset: 0 });
          const iconPaths = stage.querySelectorAll(".fa-icon-draw path");
          if (iconPaths.length) gsap.set(iconPaths, { fillOpacity: 1 });
        } else {
          gsap.set(shapes, { drawSVG: "0%" });
          const iconPaths = stage.querySelectorAll(".fa-icon-draw path");
          if (iconPaths.length) gsap.set(iconPaths, { fillOpacity: 0 });
        }
      });

      // 2. DrawSVG Line Animation + Fill Fade (Negative space & wabi-sabi focus)
      if (isMobile && !reducedMotion) {
        stageRefs.current.forEach((stage) => {
          if (!stage) return;
          const shapes = stage.querySelectorAll(
            "path, circle, polygon, rect, ellipse"
          );
          const iconPaths = stage.querySelectorAll(".fa-icon-draw path");

          if (shapes.length) {
            gsap.fromTo(
              shapes,
              { drawSVG: "0%" },
              {
                drawSVG: "100%",
                strokeDashoffset: 0,
                duration: 1.4,
                ease: "power2.out",
                scrollTrigger: {
                  trigger: wrapper,
                  start: "top 80%",
                  once: true,
                },
              }
            );
          }

          if (iconPaths.length) {
            gsap.fromTo(
              iconPaths,
              { fillOpacity: 0 },
              {
                fillOpacity: 1,
                duration: 0.8,
                ease: "power1.inOut",
                delay: 0.65,
                scrollTrigger: {
                  trigger: wrapper,
                  start: "top 80%",
                  once: true,
                },
              }
            );
          }
        });
      } else if (!reducedMotion) {
        stageRefs.current.forEach((stage, i) => {
          if (!stage) return;
          const shapes = stage.querySelectorAll(
            "path, circle, polygon, rect, ellipse"
          );
          const iconPaths = stage.querySelectorAll(".fa-icon-draw path");

          if (i === 0) {
            if (shapes.length) {
              gsap.fromTo(
                shapes,
                { drawSVG: "0%" },
                {
                  drawSVG: "100%",
                  strokeDashoffset: 0,
                  duration: 2.0,
                  ease: "power2.out",
                  scrollTrigger: {
                    trigger: wrapper,
                    start: "top 65%",
                    once: true,
                  },
                }
              );
            }
            if (iconPaths.length) {
              gsap.fromTo(
                iconPaths,
                { fillOpacity: 0 },
                {
                  fillOpacity: 1,
                  duration: 1.0,
                  ease: "power1.inOut",
                  delay: 1.1,
                  scrollTrigger: {
                    trigger: wrapper,
                    start: "top 65%",
                    once: true,
                  },
                }
              );
            }
          } else {
            if (shapes.length) {
              gsap.fromTo(
                shapes,
                { drawSVG: "0%" },
                {
                  drawSVG: "100%",
                  strokeDashoffset: 0,
                  ease: "power1.inOut",
                  scrollTrigger: {
                    trigger: panelRefs.current[i],
                    containerAnimation: scrollTween,
                    start: "left 55%",
                    end: "left 12%",
                    scrub: 0.8,
                    once: true,
                  },
                }
              );
            }
            if (iconPaths.length) {
              gsap.fromTo(
                iconPaths,
                { fillOpacity: 0 },
                {
                  fillOpacity: 1,
                  ease: "power2.in",
                  scrollTrigger: {
                    trigger: panelRefs.current[i],
                    containerAnimation: scrollTween,
                    start: "left 30%",
                    end: "left 10%",
                    scrub: 0.8,
                    once: true,
                  },
                }
              );
            }
          }
        });
      }

      const timer = setTimeout(() => {
        ScrollTrigger.refresh();
      }, 100);

      return () => clearTimeout(timer);
    },
    { scope: wrapperRef, dependencies: [] }
  );

  return (
    <section
      ref={wrapperRef}
      className="relative w-full h-svh overflow-hidden select-none bg-background text-foreground flex flex-col justify-between"
      style={{
        paddingBottom: "env(safe-area-inset-bottom, 0px)",
      }}
    >
      {/* ── Top Pinned Editorial Masthead Rail ──────────────────────────── */}
      <div className="relative z-20 border-b border-border/70 bg-background/80 backdrop-blur-md">
        <div className="container mx-auto px-4 sm:px-8 h-14 sm:h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <Compass className="w-4 h-4 text-primary shrink-0" />
            <span className="font-serif italic text-base sm:text-lg text-primary">
              02 /
            </span>
            <span className="text-xs uppercase tracking-[0.2em] font-semibold text-foreground">
              {t("stats.kicker", "Who we serve")}
            </span>
            <span className="hidden md:inline text-xs font-serif italic text-muted-foreground ml-2">
              — Four pillars of household stewardship
            </span>
          </div>

          {/* Interactive Chapter Jump Pills */}
          <div className="hidden sm:flex items-center gap-1.5">
            {STAT_ITEMS.map((item, i) => {
              const isCurrent = activeIdx === i;
              return (
                <button
                  key={item.labelKey}
                  ref={(el) => {
                    segmentRefs.current[i] = el;
                  }}
                  type="button"
                  onClick={() => jumpToChapter(i)}
                  className={`px-3 py-1 rounded-full text-xs transition-[background-color,color,box-shadow] duration-200 ease-out flex items-center gap-1.5 ${
                    isCurrent
                      ? "bg-foreground text-background font-semibold shadow-sm"
                      : "text-muted-foreground hover:text-foreground hover:bg-card"
                  }`}
                >
                  <span className="font-serif italic text-[11px] opacity-75">
                    {item.roman}.
                  </span>
                  <span className="hidden lg:inline">
                    {t(item.labelKey, item.labelFallback)}
                  </span>
                </button>
              );
            })}
          </div>

          <span
            ref={indexRef}
            className="sm:hidden font-mono text-xs tabular-nums tracking-[0.18em] text-muted-foreground"
          >
            01 — {String(count).padStart(2, "0")}
          </span>
        </div>
      </div>

      {/* ── Horizontal Pinned Monograph Track ───────────────────────────── */}
      <div ref={trackRef} className="flex-1 flex min-h-0 items-center">
        {STAT_ITEMS.map((stat, i) => {
          const isDark =
            typeof document !== "undefined" &&
            document.documentElement.classList.contains("dark");
          const accentHsl = isDark ? stat.accent.dark : stat.accent.light;
          const accentColor = `hsl(${accentHsl})`;
          const sharePct = Math.round((stat.value / totalFamilies) * 100);

          return (
            <div
              key={stat.descKey}
              ref={(el) => {
                panelRefs.current[i] = el;
              }}
              className="relative flex-shrink-0 w-full min-w-full h-full flex items-center justify-center px-4 sm:px-8 lg:px-16 overflow-hidden"
            >
              {/* Ambient Aura Matched to Category Accent */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 transition-opacity duration-700"
                style={{
                  background: `radial-gradient(ellipse 55% 50% at 70% 50%, hsl(${accentHsl} / 0.1), transparent 70%)`,
                }}
              />

              {/* Vertical Hairline Divider Between Chapters */}
              {i !== 0 && (
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-8 bottom-8 w-px bg-border/70"
                />
              )}

              {/* 12-Column Monograph Spread */}
              <div className="container mx-auto max-w-6xl w-full grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 items-center relative z-10 py-2">
                {/* LEFT 7 COLUMNS: Editorial Story, Monumental Number & Provisions */}
                <div className="w-full lg:col-span-7 flex flex-col items-start text-left justify-center py-2 sm:py-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 w-full mb-3 sm:mb-5">
                    <div className="flex items-center gap-2.5">
                      {/* Refined Pillar Glyph Icon */}
                      <span
                        className="w-8 h-8 rounded-xl border flex items-center justify-center shrink-0"
                        style={{
                          borderColor: `hsl(${accentHsl} / 0.4)`,
                          backgroundColor: `hsl(${accentHsl} / 0.12)`,
                          color: accentColor,
                        }}
                      >
                        <stat.heroIcon className="w-4 h-4" />
                      </span>
                      <span
                        className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.16em] px-3 py-1 rounded-full border"
                        style={{
                          borderColor: `hsl(${accentHsl} / 0.4)`,
                          color: accentColor,
                          backgroundColor: `hsl(${accentHsl} / 0.1)`,
                        }}
                      >
                        <span
                          className="w-1.5 h-1.5 rounded-full animate-pulse"
                          style={{ backgroundColor: accentColor }}
                        />
                        {stat.roman}. {t(stat.labelKey, stat.labelFallback)}
                      </span>
                    </div>

                    <span
                      className="font-mono text-xs font-semibold tabular-nums px-3 py-1 rounded-full border border-border/70 bg-card/60"
                      style={{ color: accentColor }}
                    >
                      {sharePct}% of supported households
                    </span>
                  </div>

                  {/* Monumental Counter + Italic Serif Suffix (Never clipped across viewports) */}
                  <div className="flex flex-wrap items-baseline gap-x-3 sm:gap-x-4 gap-y-1">
                    <span
                      className="font-display font-black tracking-[-0.04em] leading-[0.88] tabular-nums"
                      style={{
                        fontSize: "clamp(3.6rem, 8.5vw, 6.5rem)",
                        color: accentColor,
                        textShadow: `0 16px 36px hsl(${accentHsl} / 0.2)`,
                      }}
                    >
                      <AnimatedCounter
                        target={stat.value}
                        isActive={activeIdx === i}
                      />
                    </span>
                    <div className="flex flex-col min-w-0">
                      <span
                        className="font-serif italic text-foreground/90 leading-none truncate"
                        style={{ fontSize: "clamp(1.75rem, 3.5vw, 2.5rem)" }}
                      >
                        {t("stats.suffix", "families")}
                      </span>
                    </div>
                  </div>

                  {/* Poetic Subcaption */}
                  <p className="font-serif italic text-sm sm:text-base text-foreground/80 mt-2.5 mb-1.5">
                    “{stat.caption}”
                  </p>

                  {/* Editorial Narrative Description */}
                  <p className="text-xs sm:text-sm lg:text-base leading-relaxed text-muted-foreground max-w-xl mb-4 sm:mb-6">
                    {t(stat.descKey, stat.descFallback)}
                  </p>

                  {/* Concrete Field Provisions Strip */}
                  <div className="pt-3.5 sm:pt-4.5 border-t border-border/70 w-full max-w-xl">
                    <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-2 sm:mb-2.5 font-semibold">
                      Direct Household Provisions
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {stat.provisions.map((prov) => (
                        <span
                          key={prov}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-card border border-border/80 text-xs font-medium text-foreground/90"
                        >
                          <CheckCircle2
                            className="w-3.5 h-3.5 shrink-0"
                            style={{ color: accentColor }}
                          />
                          {prov}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* RIGHT 5 COLUMNS: Meditative Sacred Geometry Emblem (Wabi-Sabi Negative Space) */}
                <div className="hidden lg:flex lg:col-span-5 relative items-center justify-center order-1 lg:order-2 [transform:translateZ(0)]">
                  <div
                    ref={(el) => {
                      stageRefs.current[i] = el;
                    }}
                    className="relative w-full max-w-[290px] sm:max-w-[360px] lg:max-w-[420px] aspect-square rounded-3xl border bg-card/40 backdrop-blur-xl p-4 sm:p-6 shadow-2xl flex flex-col justify-between overflow-hidden [transform:translateZ(0)]"
                    style={{
                      borderColor: `hsl(${accentHsl} / 0.3)`,
                      boxShadow: `0 24px 60px -16px hsl(${accentHsl} / 0.18)`,
                    }}
                  >
                    {/* Top Corner Monograph Tag */}
                    <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.2em] text-muted-foreground z-20">
                      <span>PILLAR // 0{i + 1}</span>
                      <span
                        className="inline-flex items-center gap-1 font-semibold"
                        style={{ color: accentColor }}
                      >
                        <Sparkles className="w-3 h-3" />
                        {sharePct}% SHARE
                      </span>
                    </div>

                    {/* Center Diorama Stage (Hero DrawSVG Emblem + Meditative Orbital Geometry) */}
                    <div className="relative flex-1 w-full h-full flex items-center justify-center my-1 [transform:translateZ(0)]">
                      <IllustratedDioramaStage
                        index={i}
                        accentHsl={accentHsl}
                        accentColor={accentColor}
                        heroIcon={stat.heroIcon}
                        storysetUrl={stat.storysetUrl}
                      />
                    </div>

                    {/* Bottom Archival Caption Strip */}
                    <div className="pt-2.5 border-t border-border/50 flex items-center justify-between gap-2 text-xs z-20">
                      <span className="font-serif italic text-muted-foreground truncate">
                        {stat.caption}
                      </span>
                      <span
                        className="font-mono text-[10px] uppercase tracking-widest shrink-0 font-semibold"
                        style={{ color: accentColor }}
                      >
                        {stat.roman} / IV
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Bottom Pinned Progress Scrubber Rail ────────────────────────── */}
      <div className="relative z-20 border-t border-border/70 bg-background/80 backdrop-blur-md">
        <div className="container mx-auto px-4 sm:px-8 h-12 sm:h-14 flex items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
              Chapter
            </span>
            <span className="font-serif italic text-base text-foreground font-semibold">
              {STAT_ITEMS[activeIdx]?.roman} of IV
            </span>
          </div>

          <div className="flex-1 max-w-md h-1 bg-muted rounded-full overflow-hidden">
            <div
              ref={progressBarFillRef}
              className="h-full w-full bg-primary origin-left transition-transform duration-150 ease-out"
              style={{ transform: "scaleX(0.25)" }}
            />
          </div>

          <div
            ref={scrollCueRef}
            className="flex items-center gap-2 text-xs text-muted-foreground"
          >
            <span className="font-serif italic">
              {t("stats.scrollCue", "Scroll to explore")}
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-primary" />
          </div>
        </div>
      </div>
    </section>
  );
}