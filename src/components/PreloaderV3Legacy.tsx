// import React, { useEffect, useRef, useState, useMemo } from "react";
// import { useLenis } from "lenis/react";
// import gsap from "gsap";
// import { useAnimationCoordinator } from "@/components/AnimationCoordinator";
// import { useTranslation } from "react-i18next";
// import { heroApi } from "@/services/api.service";
// import type { HeroStats } from "@/types/api";

// const SESSION_KEY = "amana-preloader-v3-shown";

// const FALLBACK_HERO_STATS: HeroStats = {
//   counters: { familiesSupported: 78, eventsThisYear: 24, raisedEtb: 125_000 },
//   progress: { raised: 125_000, goal: 2_000_000, percent: 6.25 },
//   ticker: {
//     donations: [],
//     support: [],
//     aggregates: { raisedThisMonth: 0, urgentFamilies: 0, totalDonors: 0 },
//   },
// };

// function safeSessionGet(key: string) {
//   try { return sessionStorage.getItem(key); } catch { return null; }
// }
// function safeSessionSet(key: string, value: string) {
//   try { sessionStorage.setItem(key, value); } catch {}
// }

// function hasAuthToken() {
//   try {
//     return Boolean(localStorage.getItem("token"));
//   } catch {
//     return false;
//   }
// }

// export default function PreloaderV3() {
//   const { t } = useTranslation();

//   const [mounted, setMounted] = useState(() => {
//     if (typeof window === "undefined") return true;
//     if (safeSessionGet(SESSION_KEY)) return false;
//     if (hasAuthToken()) {
//       safeSessionSet(SESSION_KEY, "1");
//       return false;
//     }
//     return true;
//   });

//   const rootRef = useRef<HTMLDivElement>(null);
//   const containerRef = useRef<HTMLDivElement>(null);
//   const wordRef = useRef<HTMLDivElement>(null);
//   const lettersRef = useRef<HTMLSpanElement[]>([]);
//   const statusRef = useRef<HTMLDivElement>(null);
//   const cornerTLRef = useRef<SVGSVGElement>(null);
//   const cornerBRRef = useRef<SVGSVGElement>(null);
//   const arcOuterRef = useRef<SVGCircleElement>(null);
//   const arcInnerRef = useRef<SVGCircleElement>(null);
//   const irisMaskRef = useRef<HTMLDivElement>(null);
//   const apertureRef = useRef<SVGGElement>(null);
//   const apertureBladesRef = useRef<SVGPathElement[]>([]);
//   const focusRingRef = useRef<SVGCircleElement>(null);
//   const vignetteRef = useRef<HTMLDivElement>(null);

//   const lenis = useLenis();
//   const { triggerAnimations, claim, setHeroStats } = useAnimationCoordinator();

//   const word = t("brand.amana", "Amana");
//   const letters = useMemo(() => word.split(""), [word]);

//   const readColor = (name: string, fallback: string) => {
//     if (typeof window === "undefined") return fallback;
//     const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
//     return raw ? `hsl(${raw})` : fallback;
//   };
//   const bgColor = readColor("--background", "#ffffff");
//   const fgColor = readColor("--foreground", "#000000");
//   const primaryColor = readColor("--primary", "#0f766e");

//   useEffect(() => {
//     if (!mounted) return;

//     claim();
//     lenis?.stop();
//     document.body.style.overflow = "hidden";

//     const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
//     const dur = (seconds: number) => (prefersReducedMotion ? 0.01 : seconds);

//     gsap.set(rootRef.current, { backgroundColor: "rgba(0,0,0,0)" });
//     gsap.set(irisMaskRef.current, {
//       clipPath: "circle(0% at 50% 50%)",
//       backgroundColor: bgColor,
//     });
//     gsap.set(vignetteRef.current, { opacity: 0, scale: 1.15 });

//     gsap.set(lettersRef.current, {
//       yPercent: 140,
//       opacity: 0,
//       rotateX: -60,
//       filter: "blur(10px)",
//       transformOrigin: "center bottom",
//       scale: 0.92,
//     });

//     gsap.set([statusRef.current, cornerTLRef.current, cornerBRRef.current], {
//       opacity: 0,
//       filter: "blur(4px)",
//       y: prefersReducedMotion ? 0 : 12,
//     });

//     gsap.set(focusRingRef.current, {
//       strokeDasharray: "12 8",
//       strokeDashoffset: 0,
//       opacity: 0,
//       scale: 0.6,
//       transformOrigin: "50% 50%",
//     });

//     const outerLen = arcOuterRef.current?.getTotalLength() || 2 * Math.PI * 270;
//     const innerLen = arcInnerRef.current?.getTotalLength() || 2 * Math.PI * 210;

//     gsap.set(arcOuterRef.current, {
//       strokeDasharray: outerLen,
//       strokeDashoffset: outerLen,
//       opacity: 0.12,
//       rotation: -90,
//       transformOrigin: "50% 50%",
//     });

//     gsap.set(arcInnerRef.current, {
//       strokeDasharray: innerLen,
//       strokeDashoffset: innerLen,
//       opacity: 0.16,
//       rotation: 90,
//       transformOrigin: "50% 50%",
//     });

//     gsap.set(apertureBladesRef.current, {
//       scale: 0.15,
//       transformOrigin: "50% 50%",
//       opacity: 0.9,
//     });

//     const tl = gsap.timeline({ defaults: { ease: "expo.out" } });

//     tl.to(irisMaskRef.current, {
//       clipPath: "circle(85% at 50% 50%)",
//       duration: dur(1.4),
//       ease: "power3.inOut",
//     }, 0)
//     .to(vignetteRef.current, {
//       opacity: 0.35,
//       scale: 1,
//       duration: dur(1.2),
//       ease: "power2.out",
//     }, 0.1);

//     tl.to(apertureBladesRef.current, {
//       scale: 1,
//       duration: dur(1.0),
//       stagger: 0.025,
//       ease: "elastic.out(1, 0.65)",
//     }, 0.15);

//     tl.to(arcOuterRef.current, {
//       strokeDashoffset: outerLen * 0.15,
//       rotation: 160,
//       duration: dur(1.6),
//       ease: "power3.inOut",
//     }, 0.2)
//     .to(arcInnerRef.current, {
//       strokeDashoffset: innerLen * 0.35,
//       rotation: -140,
//       duration: dur(1.4),
//       ease: "power3.inOut",
//     }, 0.3);

//     tl.to(focusRingRef.current, {
//       opacity: 0.6,
//       scale: 1,
//       strokeDashoffset: -120,
//       duration: dur(1.2),
//       ease: "power2.out",
//     }, 0.35);

//     tl.to(lettersRef.current, {
//       yPercent: 0,
//       opacity: 1,
//       rotateX: 0,
//       filter: "blur(0px)",
//       scale: 1,
//       duration: dur(1.2),
//       stagger: 0.05,
//       ease: "expo.out",
//       clearProps: "filter,transform",
//     }, 0.55);

//     tl.to([statusRef.current, cornerTLRef.current, cornerBRRef.current], {
//       opacity: 0.38,
//       filter: "blur(0px)",
//       y: 0,
//       duration: dur(0.9),
//       stagger: 0.04,
//       ease: "power2.out",
//     }, 0.7);

//     tl.to(focusRingRef.current, {
//       opacity: 0,
//       strokeDashoffset: -300,
//       duration: dur(0.8),
//       ease: "power2.in",
//     }, 1.6);

//     const statsPromise = heroApi
//       .getStats()
//       .then((res) => res.data)
//       .catch((err) => {
//         console.warn("Hero stats fetch failed, using fallback:", err);
//         return FALLBACK_HERO_STATS;
//       });

//     const readyGates = Promise.all([
//       document.fonts ? document.fonts.ready : Promise.resolve(),
//       new Promise<void>((resolve) => setTimeout(resolve, dur(2200) === 0.01 ? 10 : 2200)),
//     ]);

//     const ready = Promise.all([readyGates, statsPromise]);

//     tl.eventCallback("onComplete", () => {
//       const pulseTl = prefersReducedMotion ? null : gsap.timeline({ repeat: -1, yoyo: true });
//       if (pulseTl) {
//         pulseTl
//           .to(arcOuterRef.current, { opacity: 0.28, duration: 1.4, ease: "sine.inOut" })
//           .to(arcInnerRef.current, { opacity: 0.35, duration: 1.4, ease: "sine.inOut" }, 0)
//           .to(focusRingRef.current, { opacity: 0.25, scale: 1.08, duration: 1.4, ease: "sine.inOut" }, 0);
//       }

//       ready.then(([, stats]) => {
//         pulseTl?.kill();
//         setHeroStats(stats);

//         try {
//           localStorage.setItem("amana_hero_stats_cache_v1", JSON.stringify({ data: stats, cachedAt: Date.now() }));
//           sessionStorage.setItem("amana_hero_stats_seen", "1");
//         } catch {}

//         const exitTl = gsap.timeline({
//           delay: dur(0.15),
//           onComplete: () => {
//             document.body.style.overflow = "";
//             lenis?.start();
//             safeSessionSet(SESSION_KEY, "1");
//             setMounted(false);
//           },
//         });

//         exitTl.to(apertureBladesRef.current, {
//           scale: 0.08,
//           opacity: 0,
//           rotation: -45,
//           duration: dur(0.7),
//           stagger: 0.015,
//           ease: "power3.in",
//         }, 0);

//         exitTl.to([arcOuterRef.current, arcInnerRef.current], {
//           strokeDashoffset: (i: number, el: SVGCircleElement) => el.getTotalLength(),
//           scale: 0.7,
//           opacity: 0,
//           rotation: (i: number) => i === 0 ? 220 : -220,
//           duration: dur(0.65),
//           ease: "power2.in",
//         }, 0.05);

//         exitTl.to(lettersRef.current, {
//           yPercent: -50,
//           opacity: 0,
//           filter: "blur(8px)",
//           scale: 0.9,
//           duration: dur(0.55),
//           stagger: 0.025,
//           ease: "power3.in",
//         }, 0.1);

//         exitTl.to([statusRef.current, cornerTLRef.current, cornerBRRef.current], {
//           opacity: 0,
//           y: -16,
//           duration: dur(0.45),
//           ease: "power2.in"
//         }, 0.1);

//         exitTl.to(vignetteRef.current, {
//           opacity: 0,
//           scale: 1.2,
//           duration: dur(0.6),
//           ease: "power2.out",
//         }, 0.15);

//         exitTl.to(irisMaskRef.current, {
//           clipPath: "circle(100% at 50% 50%)",
//           duration: dur(1.4),
//           ease: "expo.inOut",
//         }, 0.2);

//         exitTl.to(irisMaskRef.current, {
//           backgroundColor: "rgba(0,0,0,0)",
//           duration: dur(0.3),
//           ease: "none",
//         }, 1.4);

//         exitTl.call(() => {
//           triggerAnimations("reveal", stats);
//         }, [], dur(0.5));
//       });
//     });

//     return () => { tl.kill(); };
//   }, [mounted, claim, lenis, triggerAnimations, setHeroStats, letters.length, bgColor, fgColor, primaryColor]);

//   if (!mounted) return null;

//   const bladePaths = [
//     "M300 300 L300 30 L400 300 Z",
//     "M300 300 L400 300 L300 400 Z",
//     "M300 300 L300 400 L200 300 Z",
//     "M300 300 L200 300 L300 200 Z",
//     "M300 300 L300 200 L400 300 Z",
//     "M300 300 L400 300 L300 400 Z",
//   ];

//   return (
//     <div
//       ref={rootRef}
//       role="status"
//       aria-live="polite"
//       aria-label={t("preloader.loading", "Loading Amana")}
//       className="fixed inset-0 z-[100] flex items-center justify-center pointer-events-none"
//     >
//       <div
//         ref={vignetteRef}
//         className="absolute inset-0 pointer-events-none will-change-opacity"
//         style={{
//           background: "radial-gradient(ellipse at center, transparent 40%, hsl(var(--background)) 100%)",
//         }}
//       />

//       <div
//         ref={irisMaskRef}
//         className="absolute inset-0 w-full h-full pointer-events-auto will-change-[clip-path]"
//       >
//         <svg
//           ref={apertureRef}
//           className="absolute inset-0 w-full h-full pointer-events-none"
//           viewBox="0 0 600 600"
//           aria-hidden="true"
//         >
//           <g fill="hsl(var(--foreground))" fillOpacity="0.92">
//             {bladePaths.map((d, i) => (
//               <path
//                 key={i}
//                 ref={(el) => { if (el) apertureBladesRef.current[i] = el; }}
//                 d={d}
//                 className="will-change-transform"
//               />
//             ))}
//           </g>

//           <circle
//             ref={focusRingRef}
//             cx="300"
//             cy="300"
//             r="285"
//             fill="none"
//             stroke="hsl(var(--primary))"
//             strokeWidth="1.5"
//             strokeDasharray="12 8"
//             strokeLinecap="round"
//           />

//           <circle
//             ref={arcOuterRef}
//             cx="300"
//             cy="300"
//             r="270"
//             fill="none"
//             stroke={primaryColor}
//             strokeWidth="0.7"
//           />
//           <circle
//             ref={arcInnerRef}
//             cx="300"
//             cy="300"
//             r="210"
//             fill="none"
//             stroke={fgColor}
//             strokeWidth="0.7"
//           />
//         </svg>

//         <svg ref={cornerTLRef} className="absolute top-8 left-8" width="22" height="22" viewBox="0 0 28 28" aria-hidden="true">
//           <path d="M 0 28 L 0 0 L 28 0" fill="none" stroke="currentColor" strokeWidth="1" className="text-foreground" />
//         </svg>
//         <svg ref={cornerBRRef} className="absolute bottom-8 right-8" width="22" height="22" viewBox="0 0 28 28" aria-hidden="true">
//           <path d="M 28 0 L 28 28 L 0 28" fill="none" stroke="currentColor" strokeWidth="1" className="text-foreground" />
//         </svg>

//         <div ref={statusRef} className="absolute top-8 right-8 text-right">
//           <div className="font-mono text-[9px] uppercase tracking-[0.3em] text-foreground/70">
//             AMANA / OS
//           </div>
//           <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-foreground/50 mt-1">
//             INIT SEQUENCE
//           </div>
//         </div>

//         <div ref={containerRef} className="relative z-10 flex flex-col items-center px-6">
//           <div className="overflow-hidden py-4 px-2" style={{ perspective: "1000px" }}>
//             <div
//               ref={wordRef}
//               className="flex justify-center font-display font-black text-[clamp(2.5rem,10vw,6.5rem)] leading-none tracking-[-0.04em] text-foreground"
//             >
//               {letters.map((char, i) => (
//                 <span
//                   key={i}
//                   ref={(el) => {
//                     if (el) lettersRef.current[i] = el;
//                   }}
//                   className="inline-block will-change-transform"
//                 >
//                   {char === " " ? "\u00A0" : char}
//                 </span>
//               ))}
//             </div>
//           </div>

//           <div className="absolute top-full mt-4 font-mono text-[10px] uppercase tracking-[0.25em] text-primary/60">
//             Connecting...
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// import React, { useEffect, useRef, useState, useMemo } from "react";
// import { useLenis } from "lenis/react";
// import gsap from "gsap";
// import { useAnimationCoordinator } from "@/components/AnimationCoordinator";
// import { useTranslation } from "react-i18next";
// import { heroApi } from "@/services/api.service";
// import type { HeroStats } from "@/types/api";

// const SESSION_KEY = "amana-preloader-v3-shown";

// const FALLBACK_HERO_STATS: HeroStats = {
//   counters: { familiesSupported: 78, eventsThisYear: 24, raisedEtb: 125_000 },
//   progress: { raised: 125_000, goal: 2_000_000, percent: 6.25 },
//   ticker: {
//     donations: [],
//     support: [],
//     aggregates: { raisedThisMonth: 0, urgentFamilies: 0, totalDonors: 0 },
//   },
// };

// function safeSessionGet(key: string) {
//   try { return sessionStorage.getItem(key); } catch { return null; }
// }
// function safeSessionSet(key: string, value: string) {
//   try { sessionStorage.setItem(key, value); } catch {}
// }

// function hasAuthToken() {
//   try {
//     return Boolean(localStorage.getItem("token"));
//   } catch {
//     return false;
//   }
// }

// /**
//  * 8-blade iris geometry, generated from real pivot-circle math (not
//  * center-pinned triangles). Each blade is a kite: a tip near the center
//  * hub, two shoulder points near its own pivot, and an outer point toward
//  * the rim. Every blade rotates around ITS OWN pivot (near the rim), which
//  * is what produces the scissoring "shutter" look of a real lens iris
//  * instead of a uniform starburst scaling from one point.
//  *
//  * Geometry (viewBox 0 0 600 600, center 300,300):
//  *  n = 8 blades, pivot ring r = 180, blade tip r = 6, outer corner r = 285
//  */
// const BLADES: { path: string; pivot: { x: number; y: number } }[] = [
//   { path: "M 306.0 300.0 L 446.4 222.5 L 585.0 300.0 L 446.4 377.5 Z", pivot: { x: 480.0, y: 300.0 } },
//   { path: "M 304.2 304.2 L 458.3 348.7 L 501.5 501.5 L 348.7 458.3 Z", pivot: { x: 427.3, y: 427.3 } },
//   { path: "M 300.0 306.0 L 377.5 446.4 L 300.0 585.0 L 222.5 446.4 Z", pivot: { x: 300.0, y: 480.0 } },
//   { path: "M 295.8 304.2 L 251.3 458.3 L 98.5 501.5 L 141.7 348.7 Z", pivot: { x: 172.7, y: 427.3 } },
//   { path: "M 294.0 300.0 L 153.6 377.5 L 15.0 300.0 L 153.6 222.5 Z", pivot: { x: 120.0, y: 300.0 } },
//   { path: "M 295.8 295.8 L 141.7 251.3 L 98.5 98.5 L 251.3 141.7 Z", pivot: { x: 172.7, y: 172.7 } },
//   { path: "M 300.0 294.0 L 222.5 153.6 L 300.0 15.0 L 377.5 153.6 Z", pivot: { x: 300.0, y: 120.0 } },
//   { path: "M 304.2 295.8 L 348.7 141.7 L 501.5 98.5 L 458.3 251.3 Z", pivot: { x: 427.3, y: 172.7 } },
// ];

// export default function PreloaderV3() {
//   const { t } = useTranslation();

//   const [mounted, setMounted] = useState(() => {
//     if (typeof window === "undefined") return true;
//     if (safeSessionGet(SESSION_KEY)) return false;
//     if (hasAuthToken()) {
//       safeSessionSet(SESSION_KEY, "1");
//       return false;
//     }
//     return true;
//   });

//   const rootRef = useRef<HTMLDivElement>(null);
//   const containerRef = useRef<HTMLDivElement>(null);
//   const wordRef = useRef<HTMLDivElement>(null);
//   const lettersRef = useRef<HTMLSpanElement[]>([]);
//   const statusRef = useRef<HTMLDivElement>(null);
//   const cornerTLRef = useRef<SVGSVGElement>(null);
//   const cornerBRRef = useRef<SVGSVGElement>(null);
//   const arcOuterRef = useRef<SVGCircleElement>(null);
//   const irisMaskRef = useRef<HTMLDivElement>(null);
//   const apertureRef = useRef<SVGGElement>(null);
//   const apertureBladesRef = useRef<SVGPathElement[]>([]);
//   const hubGlintRef = useRef<SVGCircleElement>(null);
//   const vignetteRef = useRef<HTMLDivElement>(null);

//   const lenis = useLenis();
//   const { triggerAnimations, claim, setHeroStats } = useAnimationCoordinator();

//   const word = t("brand.amana", "Amana");
//   const letters = useMemo(() => word.split(""), [word]);

//   const readColor = (name: string, fallback: string) => {
//     if (typeof window === "undefined") return fallback;
//     const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
//     return raw ? `hsl(${raw})` : fallback;
//   };
//   const bgColor = readColor("--background", "#ffffff");
//   const fgColor = readColor("--foreground", "#000000");
//   const primaryColor = readColor("--primary", "#0f766e");

//   useEffect(() => {
//     if (!mounted) return;

//     claim();
//     lenis?.stop();
//     document.body.style.overflow = "hidden";

//     const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
//     const dur = (seconds: number) => (prefersReducedMotion ? 0.01 : seconds);

//     gsap.set(rootRef.current, { backgroundColor: "rgba(0,0,0,0)" });
//     gsap.set(irisMaskRef.current, {
//       clipPath: "circle(0% at 50% 50%)",
//       backgroundColor: bgColor,
//     });
//     gsap.set(vignetteRef.current, { opacity: 0, scale: 1.15 });

//     gsap.set(lettersRef.current, {
//       yPercent: 140,
//       opacity: 0,
//       rotateX: -60,
//       filter: "blur(10px)",
//       transformOrigin: "center bottom",
//       scale: 0.92,
//     });

//     gsap.set([statusRef.current, cornerTLRef.current, cornerBRRef.current], {
//       opacity: 0,
//       filter: "blur(4px)",
//       y: prefersReducedMotion ? 0 : 12,
//     });

//     // --- Iris blades: closed state. Each blade's transformOrigin is set to
//     // ITS OWN pivot point (in SVG user-space %), not the shared center.
//     // This is the single change that makes the mechanic read as a lens
//     // instead of a starburst: rotation happens around 8 different points
//     // on the rim, not one point in the middle.
//     apertureBladesRef.current.forEach((blade, i) => {
//       const { x, y } = BLADES[i].pivot;
//       gsap.set(blade, {
//         transformOrigin: `${(x / 600) * 100}% ${(y / 600) * 100}%`,
//         rotation: -34, // closed: blades twisted inward, tips overlapping at hub
//         opacity: 0.97,
//       });
//     });

//     gsap.set(hubGlintRef.current, {
//       scale: 0,
//       opacity: 0,
//       transformOrigin: "50% 50%",
//     });

//     const outerLen = arcOuterRef.current?.getTotalLength() || 2 * Math.PI * 270;
//     gsap.set(arcOuterRef.current, {
//       strokeDasharray: outerLen,
//       strokeDashoffset: outerLen,
//       opacity: 0.14,
//       rotation: -90,
//       transformOrigin: "50% 50%",
//     });

//     const tl = gsap.timeline({ defaults: { ease: "expo.out" } });

//     tl.to(irisMaskRef.current, {
//       clipPath: "circle(85% at 50% 50%)",
//       duration: dur(1.4),
//       ease: "power3.inOut",
//     }, 0)
//     .to(vignetteRef.current, {
//       opacity: 0.35,
//       scale: 1,
//       duration: dur(1.2),
//       ease: "power2.out",
//     }, 0.1);

//     // --- The shutter action itself. Each blade rotates around its OWN
//     // pivot, sweeping open in sequence around the ring (stagger with a
//     // slight direction bias reads as one mechanical motion, not 8
//     // independent shapes). This is the "closed → open" reveal.
//     tl.to(apertureBladesRef.current, {
//       rotation: 58,
//       duration: dur(1.15),
//       stagger: { each: 0.045, from: "start" },
//       ease: "power3.inOut",
//     }, 0.15)
//     .to(apertureBladesRef.current, {
//       opacity: 0,
//       duration: dur(0.4),
//       stagger: 0.02,
//       ease: "power2.in",
//     }, 1.0);

//     tl.to(hubGlintRef.current, {
//       scale: 1,
//       opacity: 0.5,
//       duration: dur(0.5),
//       ease: "power2.out",
//     }, 0.55)
//     .to(hubGlintRef.current, {
//       opacity: 0,
//       scale: 1.6,
//       duration: dur(0.5),
//       ease: "power2.in",
//     }, 0.95);

//     tl.to(arcOuterRef.current, {
//       strokeDashoffset: outerLen * 0.2,
//       rotation: 140,
//       duration: dur(1.5),
//       ease: "power3.inOut",
//     }, 0.2);

//     tl.to(lettersRef.current, {
//       yPercent: 0,
//       opacity: 1,
//       rotateX: 0,
//       filter: "blur(0px)",
//       scale: 1,
//       duration: dur(1.2),
//       stagger: 0.05,
//       ease: "expo.out",
//       clearProps: "filter,transform",
//     }, 0.6);

//     tl.to([statusRef.current, cornerTLRef.current, cornerBRRef.current], {
//       opacity: 0.38,
//       filter: "blur(0px)",
//       y: 0,
//       duration: dur(0.9),
//       stagger: 0.04,
//       ease: "power2.out",
//     }, 0.75);

//     const statsPromise = heroApi
//       .getStats()
//       .then((res) => res.data)
//       .catch((err) => {
//         console.warn("Hero stats fetch failed, using fallback:", err);
//         return FALLBACK_HERO_STATS;
//       });

//     const readyGates = Promise.all([
//       document.fonts ? document.fonts.ready : Promise.resolve(),
//       new Promise<void>((resolve) => setTimeout(resolve, dur(2200) === 0.01 ? 10 : 2200)),
//     ]);

//     const ready = Promise.all([readyGates, statsPromise]);

//     tl.eventCallback("onComplete", () => {
//       const pulseTl = prefersReducedMotion ? null : gsap.timeline({ repeat: -1, yoyo: true });
//       if (pulseTl) {
//         pulseTl.to(arcOuterRef.current, { opacity: 0.26, duration: 1.4, ease: "sine.inOut" });
//       }

//       ready.then(([, stats]) => {
//         pulseTl?.kill();
//         setHeroStats(stats);

//         try {
//           localStorage.setItem("amana_hero_stats_cache_v1", JSON.stringify({ data: stats, cachedAt: Date.now() }));
//           sessionStorage.setItem("amana_hero_stats_seen", "1");
//         } catch {}

//         const exitTl = gsap.timeline({
//           delay: dur(0.15),
//           onComplete: () => {
//             document.body.style.overflow = "";
//             lenis?.start();
//             safeSessionSet(SESSION_KEY, "1");
//             setMounted(false);
//           },
//         });

//         // Exit: blades swing shut around their own pivots again (a real
//         // shutter closes the way it opened, in reverse) then the whole
//         // rig scales down as the iris mask wipes to full reveal.
//         exitTl.to(apertureBladesRef.current, {
//           opacity: 0.9,
//           rotation: -34,
//           duration: dur(0.55),
//           stagger: { each: 0.03, from: "end" },
//           ease: "power2.in",
//         }, 0);

//         exitTl.to(arcOuterRef.current, {
//           strokeDashoffset: outerLen,
//           scale: 0.7,
//           opacity: 0,
//           rotation: 240,
//           duration: dur(0.65),
//           ease: "power2.in",
//         }, 0.05);

//         exitTl.to(lettersRef.current, {
//           yPercent: -50,
//           opacity: 0,
//           filter: "blur(8px)",
//           scale: 0.9,
//           duration: dur(0.55),
//           stagger: 0.025,
//           ease: "power3.in",
//         }, 0.1);

//         exitTl.to([statusRef.current, cornerTLRef.current, cornerBRRef.current], {
//           opacity: 0,
//           y: -16,
//           duration: dur(0.45),
//           ease: "power2.in"
//         }, 0.1);

//         exitTl.to(vignetteRef.current, {
//           opacity: 0,
//           scale: 1.2,
//           duration: dur(0.6),
//           ease: "power2.out",
//         }, 0.15);

//         exitTl.to(irisMaskRef.current, {
//           clipPath: "circle(100% at 50% 50%)",
//           duration: dur(1.4),
//           ease: "expo.inOut",
//         }, 0.2);

//         exitTl.to(irisMaskRef.current, {
//           backgroundColor: "rgba(0,0,0,0)",
//           duration: dur(0.3),
//           ease: "none",
//         }, 1.4);

//         exitTl.call(() => {
//           triggerAnimations("reveal", stats);
//         }, [], dur(0.5));
//       });
//     });

//     return () => { tl.kill(); };
//   }, [mounted, claim, lenis, triggerAnimations, setHeroStats, letters.length, bgColor, fgColor, primaryColor]);

//   if (!mounted) return null;

//   return (
//     <div
//       ref={rootRef}
//       role="status"
//       aria-live="polite"
//       aria-label={t("preloader.loading", "Loading Amana")}
//       className="fixed inset-0 z-[100] flex items-center justify-center pointer-events-none"
//     >
//       <div
//         ref={vignetteRef}
//         className="absolute inset-0 pointer-events-none will-change-opacity"
//         style={{
//           background: "radial-gradient(ellipse at center, transparent 40%, hsl(var(--background)) 100%)",
//         }}
//       />

//       <div
//         ref={irisMaskRef}
//         className="absolute inset-0 w-full h-full pointer-events-auto will-change-[clip-path]"
//       >
//         <svg
//           className="absolute inset-0 w-full h-full pointer-events-none"
//           viewBox="0 0 600 600"
//           aria-hidden="true"
//         >
//           <g ref={apertureRef} fill="hsl(var(--foreground))" fillOpacity="0.94">
//             {BLADES.map((blade, i) => (
//               <path
//                 key={i}
//                 ref={(el) => { if (el) apertureBladesRef.current[i] = el; }}
//                 d={blade.path}
//                 className="will-change-transform"
//               />
//             ))}
//           </g>

//           {/* Hub glint: a small radial flash right at the center as the
//               blades clear, the classic "light hitting the sensor" beat
//               a lens reveal needs — this is what the old focus-ring circle
//               was trying and failing to be. */}
//           <circle
//             ref={hubGlintRef}
//             cx="300"
//             cy="300"
//             r="26"
//             fill={primaryColor}
//             opacity="0"
//           />

//           <circle
//             ref={arcOuterRef}
//             cx="300"
//             cy="300"
//             r="270"
//             fill="none"
//             stroke={primaryColor}
//             strokeWidth="0.7"
//           />
//         </svg>

//         <svg ref={cornerTLRef} className="absolute top-8 left-8" width="22" height="22" viewBox="0 0 28 28" aria-hidden="true">
//           <path d="M 0 28 L 0 0 L 28 0" fill="none" stroke="currentColor" strokeWidth="1" className="text-foreground" />
//         </svg>
//         <svg ref={cornerBRRef} className="absolute bottom-8 right-8" width="22" height="22" viewBox="0 0 28 28" aria-hidden="true">
//           <path d="M 28 0 L 28 28 L 0 28" fill="none" stroke="currentColor" strokeWidth="1" className="text-foreground" />
//         </svg>

//         <div ref={statusRef} className="absolute top-8 right-8 text-right">
//           <div className="font-mono text-[9px] uppercase tracking-[0.3em] text-foreground/70">
//             AMANA / OS
//           </div>
//           <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-foreground/50 mt-1">
//             INIT SEQUENCE
//           </div>
//         </div>

//         <div ref={containerRef} className="relative z-10 flex flex-col items-center px-6">
//           <div className="overflow-hidden py-4 px-2" style={{ perspective: "1000px" }}>
//             <div
//               ref={wordRef}
//               className="flex justify-center font-display font-black text-[clamp(2.5rem,10vw,6.5rem)] leading-none tracking-[-0.04em] text-foreground"
//             >
//               {letters.map((char, i) => (
//                 <span
//                   key={i}
//                   ref={(el) => {
//                     if (el) lettersRef.current[i] = el;
//                   }}
//                   className="inline-block will-change-transform"
//                 >
//                   {char === " " ? "\u00A0" : char}
//                 </span>
//               ))}
//             </div>
//           </div>

//           <div className="absolute top-full mt-4 font-mono text-[10px] uppercase tracking-[0.25em] text-primary/60">
//             Connecting...
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }


// import React, { useEffect, useRef, useState, useMemo } from "react";
// import { useLenis } from "lenis/react";
// import gsap from "gsap";
// import { useAnimationCoordinator } from "@/components/AnimationCoordinator";
// import { useTranslation } from "react-i18next";
// import { heroApi } from "@/services/api.service";
// import type { HeroStats } from "@/types/api";

// const SESSION_KEY = "amana-preloader-v3-shown";

// const FALLBACK_HERO_STATS: HeroStats = {
//   counters: { familiesSupported: 78, eventsThisYear: 24, raisedEtb: 125_000 },
//   progress: { raised: 125_000, goal: 2_000_000, percent: 6.25 },
//   ticker: {
//     donations: [],
//     support: [],
//     aggregates: { raisedThisMonth: 0, urgentFamilies: 0, totalDonors: 0 },
//   },
// };

// function safeSessionGet(key: string) {
//   try { return sessionStorage.getItem(key); } catch { return null; }
// }
// function safeSessionSet(key: string, value: string) {
//   try { sessionStorage.setItem(key, value); } catch {}
// }

// function hasAuthToken() {
//   try {
//     return Boolean(localStorage.getItem("token"));
//   } catch {
//     return false;
//   }
// }

// /**
//  * Monoline "AMANA" stroke gesture — single-path-per-letter skeleton
//  * letterforms, hand-built for DrawSVG (each letter is ONE continuous open
//  * polyline; the three A's get a second, separately-drawn crossbar segment
//  * since a real pen lifts there).
//  *
//  * This is NOT a trace of the site's actual font-display typeface — that
//  * font file isn't available to verify against, so rather than guess and
//  * risk a mismatch, this draws as a distinct calligraphic gesture that
//  * resolves INTO the real `font-display font-black` wordmark (rendered as
//  * normal HTML text below), the same handoff PreloaderV2 already does from
//  * blur/opacity, just fronted by a stroke-draw beat instead.
//  *
//  * viewBox="0 0 506 160", cap-height runs from y=30 (top) to y=130 (baseline).
//  */
// const WORDMARK_STROKES: { d: string; kind: "main" | "crossbar" }[] = [
//   { d: "M 40.0 130.0 L 72.0 30.0 L 104.0 130.0", kind: "main" },
//   { d: "M 56.0 92.0 L 88.0 92.0", kind: "crossbar" },
//   { d: "M 128.0 130.0 L 128.0 30.0 L 162.0 85.0 L 196.0 30.0 L 196.0 130.0", kind: "main" },
//   { d: "M 220.0 130.0 L 252.0 30.0 L 284.0 130.0", kind: "main" },
//   { d: "M 236.0 92.0 L 268.0 92.0", kind: "crossbar" },
//   { d: "M 308.0 130.0 L 308.0 30.0 L 364.0 130.0 L 364.0 30.0", kind: "main" },
//   { d: "M 388.0 130.0 L 420.0 30.0 L 452.0 130.0", kind: "main" },
//   { d: "M 404.0 92.0 L 436.0 92.0", kind: "crossbar" },
// ];

// export default function PreloaderV3() {
//   const { t } = useTranslation();

//   const [mounted, setMounted] = useState(() => {
//     if (typeof window === "undefined") return true;
//     if (safeSessionGet(SESSION_KEY)) return false;
//     if (hasAuthToken()) {
//       safeSessionSet(SESSION_KEY, "1");
//       return false;
//     }
//     return true;
//   });

//   const rootRef = useRef<HTMLDivElement>(null);
//   const containerRef = useRef<HTMLDivElement>(null);
//   const wordmarkTypesetRef = useRef<HTMLDivElement>(null);
//   const letterSpanRefs = useRef<HTMLSpanElement[]>([]);
//   const statusRef = useRef<HTMLDivElement>(null);
//   const cornerTLRef = useRef<SVGSVGElement>(null);
//   const cornerBRRef = useRef<SVGSVGElement>(null);
//   const strokeGroupRef = useRef<SVGGElement>(null);
//   const strokePathRefs = useRef<SVGPathElement[]>([]);
//   const vignetteRef = useRef<HTMLDivElement>(null);
//   const maskRef = useRef<HTMLDivElement>(null);

//   const lenis = useLenis();
//   const { triggerAnimations, claim, setHeroStats } = useAnimationCoordinator();

//   const word = t("brand.amana", "Amana");
//   const letters = useMemo(() => word.split(""), [word]);

//   const readColor = (name: string, fallback: string) => {
//     if (typeof window === "undefined") return fallback;
//     const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
//     return raw ? `hsl(${raw})` : fallback;
//   };
//   const bgColor = readColor("--background", "#ffffff");
//   const primaryColor = readColor("--primary", "#0f766e");

//   useEffect(() => {
//     if (!mounted) return;

//     claim();
//     lenis?.stop();
//     document.body.style.overflow = "hidden";

//     const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
//     const dur = (seconds: number) => (prefersReducedMotion ? 0.01 : seconds);

//     gsap.set(rootRef.current, { backgroundColor: bgColor });
//     gsap.set(vignetteRef.current, { opacity: 0, scale: 1.1 });

//     gsap.set([statusRef.current, cornerTLRef.current, cornerBRRef.current], {
//       opacity: 0,
//       filter: "blur(4px)",
//       y: prefersReducedMotion ? 0 : 10,
//     });

//     // Typeset wordmark starts hidden — it resolves in as the stroke
//     // gesture finishes, same blur/opacity vocabulary PreloaderV2 already
//     // uses for its letters.
//     gsap.set(letterSpanRefs.current, {
//       opacity: 0,
//       filter: "blur(6px)",
//       yPercent: 30,
//     });

//     // ---- DrawSVG setup, following StatsSection4's exact pattern:
//     // pre-calculate real path length via getTotalLength(), fall back to a
//     // sane default if it throws, then drive stroke-dasharray/dashoffset
//     // directly (no DrawSVGPlugin dependency needed for a straight-line
//     // polyline set — dasharray/dashoffset alone is sufficient and keeps
//     // this component's plugin footprint identical to PreloaderV2's).
//     strokePathRefs.current.forEach((path) => {
//       let length = 200;
//       try {
//         length = path.getTotalLength();
//       } catch {
//         length = 200;
//       }
//       if (!length || Number.isNaN(length)) length = 200;
//       path.style.strokeDasharray = `${length}`;
//       path.style.strokeDashoffset = `${length}`;
//     });

//     gsap.set(strokeGroupRef.current, {
//       opacity: 1,
//       // Anticipation: the whole stroke group compresses slightly inward
//       // before the draw begins — power2.inOut, not elastic/back (neither
//       // appears anywhere else in this codebase's section-level reveals).
//       scale: 0.985,
//       transformOrigin: "50% 50%",
//     });

//     const tl = gsap.timeline({ defaults: { ease: "expo.out" } });

//     // Anticipation beat — held compression, releases directly into the draw.
//     tl.to(strokeGroupRef.current, {
//       scale: 1,
//       duration: dur(0.35),
//       ease: "power2.inOut",
//     }, 0);

//     // The stroke draw itself — one motion idea, sequenced letter by letter.
//     // Main strokes and their crossbars draw back-to-back per letter (a
//     // crossbar starts as soon as its letter's main stroke finishes, not
//     // after the whole word), so the gesture reads as continuous handwriting
//     // rather than eight independent unrelated line-draws.
//     let cursor = 0.3;
//     strokePathRefs.current.forEach((path, i) => {
//       const isMain = WORDMARK_STROKES[i].kind === "main";
//       const strokeDuration = isMain ? dur(0.42) : dur(0.16);
//       tl.to(path, {
//         strokeDashoffset: 0,
//         duration: strokeDuration,
//         ease: "power2.out",
//       }, cursor);
//       cursor += isMain ? strokeDuration * 0.72 : strokeDuration + 0.02;
//     });

//     const strokesEnd = cursor;

//     // The typeset wordmark resolves in, overlapping the final strokes
//     // rather than waiting for them to fully finish — matches Hero's own
//     // runAnimation pattern of firing the next beat before the current one
//     // completes (tl.call(setCountersActive) fires mid-timeline there too).
//     tl.to(letterSpanRefs.current, {
//       opacity: 1,
//       filter: "blur(0px)",
//       yPercent: 0,
//       duration: dur(0.55),
//       stagger: 0.055,
//       ease: "expo.out",
//       clearProps: "filter,transform",
//     }, strokesEnd - 0.25);

//     // Stroke gesture fades out as the typeset word takes over — the
//     // handwriting resolves into type, it doesn't just sit there redundant.
//     tl.to(strokeGroupRef.current, {
//       opacity: 0,
//       duration: dur(0.5),
//       ease: "power2.out",
//     }, strokesEnd + 0.05);

//     tl.to(vignetteRef.current, {
//       opacity: 0.3,
//       scale: 1,
//       duration: dur(0.9),
//       ease: "power2.out",
//     }, strokesEnd - 0.3);

//     tl.to([statusRef.current, cornerTLRef.current, cornerBRRef.current], {
//       opacity: 0.38,
//       filter: "blur(0px)",
//       y: 0,
//       duration: dur(0.8),
//       stagger: 0.04,
//       ease: "power2.out",
//     }, strokesEnd + 0.1);

//     const statsPromise = heroApi
//       .getStats()
//       .then((res) => res.data)
//       .catch((err) => {
//         console.warn("Hero stats fetch failed, using fallback:", err);
//         return FALLBACK_HERO_STATS;
//       });

//     const readyGates = Promise.all([
//       document.fonts ? document.fonts.ready : Promise.resolve(),
//       new Promise<void>((resolve) => setTimeout(resolve, dur(1600) === 0.01 ? 10 : 1600)),
//     ]);

//     const ready = Promise.all([readyGates, statsPromise]);

//     tl.eventCallback("onComplete", () => {
//       ready.then(([, stats]) => {
//         setHeroStats(stats);

//         try {
//           localStorage.setItem("amana_hero_stats_cache_v1", JSON.stringify({ data: stats, cachedAt: Date.now() }));
//           sessionStorage.setItem("amana_hero_stats_seen", "1");
//         } catch {}

//         // Exit overlaps directly into Hero's own reveal rather than
//         // finishing fully first: triggerAnimations("reveal", stats) is
//         // called partway through this timeline, not after it — Hero's
//         // runAnimation starts its eyebrow at baseDelay=0.05 with expo.out,
//         // so there's a genuine handoff window, not a hard cut.
//         const exitTl = gsap.timeline({
//           onComplete: () => {
//             document.body.style.overflow = "";
//             lenis?.start();
//             safeSessionSet(SESSION_KEY, "1");
//             setMounted(false);
//           },
//         });

//         exitTl.to(letterSpanRefs.current, {
//           yPercent: -35,
//           opacity: 0,
//           filter: "blur(6px)",
//           duration: dur(0.5),
//           stagger: 0.02,
//           ease: "power3.in",
//         }, 0);

//         exitTl.to([statusRef.current, cornerTLRef.current, cornerBRRef.current], {
//           opacity: 0,
//           y: -14,
//           duration: dur(0.4),
//           ease: "power2.in",
//         }, 0.05);

//         exitTl.to(vignetteRef.current, {
//           opacity: 0,
//           duration: dur(0.5),
//           ease: "power2.out",
//         }, 0.1);

//         // Whole preloader wipes up and out — expo.inOut, matching every
//         // wipe/overlay transition elsewhere in this codebase (Navbar's
//         // desktop and mobile overlays both use expo.inOut for their
//         // clip-path transitions; this keeps the exit mechanism consistent
//         // with the rest of the site rather than inventing a new one).
//         exitTl.to(maskRef.current, {
//           yPercent: -100,
//           duration: dur(0.85),
//           ease: "expo.inOut",
//         }, 0.15);

//         // Fire Hero's reveal before the exit timeline fully completes —
//         // the overlap is the point, not a bug.
//         exitTl.call(() => {
//           triggerAnimations("reveal", stats);
//         }, [], dur(0.4));
//       });
//     });

//     return () => { tl.kill(); };
//   }, [mounted, claim, lenis, triggerAnimations, setHeroStats, letters.length, bgColor, primaryColor]);

//   if (!mounted) return null;

//   return (
//     <div
//       ref={rootRef}
//       role="status"
//       aria-live="polite"
//       aria-label={t("preloader.loading", "Loading Amana")}
//       className="fixed inset-0 z-[100] flex items-center justify-center pointer-events-none overflow-hidden"
//     >
//       <div ref={maskRef} className="absolute inset-0 w-full h-full pointer-events-auto flex items-center justify-center">
//         <div
//           ref={vignetteRef}
//           className="absolute inset-0 pointer-events-none will-change-opacity"
//           style={{
//             background: "radial-gradient(ellipse at center, transparent 45%, hsl(var(--background)) 100%)",
//           }}
//         />

//         <svg ref={cornerTLRef} className="absolute top-8 left-8" width="22" height="22" viewBox="0 0 28 28" aria-hidden="true">
//           <path d="M 0 28 L 0 0 L 28 0" fill="none" stroke="currentColor" strokeWidth="1" className="text-foreground" />
//         </svg>
//         <svg ref={cornerBRRef} className="absolute bottom-8 right-8" width="22" height="22" viewBox="0 0 28 28" aria-hidden="true">
//           <path d="M 28 0 L 28 28 L 0 28" fill="none" stroke="currentColor" strokeWidth="1" className="text-foreground" />
//         </svg>

//         <div ref={statusRef} className="absolute top-8 right-8 text-right">
//           <div className="font-mono text-[9px] uppercase tracking-[0.3em] text-foreground/70">
//             AMANA / OS
//           </div>
//           <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-foreground/50 mt-1">
//             INIT SEQUENCE
//           </div>
//         </div>

//         <div ref={containerRef} className="relative z-10 flex flex-col items-center px-6">
//           {/* Monoline stroke gesture — draws first, then fades as the
//               typeset word takes over. Sized to roughly match the typeset
//               wordmark's footprint below so the resolve reads as one word
//               becoming another version of itself, not a size jump. */}
//           <svg
//             className="absolute w-[70vw] max-w-[520px] pointer-events-none"
//             viewBox="0 0 506 160"
//             aria-hidden="true"
//           >
//             <g ref={strokeGroupRef}>
//               {WORDMARK_STROKES.map((stroke, i) => (
//                 <path
//                   key={i}
//                   ref={(el) => { if (el) strokePathRefs.current[i] = el; }}
//                   d={stroke.d}
//                   fill="none"
//                   stroke={primaryColor}
//                   strokeWidth={stroke.kind === "main" ? 3.5 : 3}
//                   strokeLinecap="round"
//                   strokeLinejoin="round"
//                 />
//               ))}
//             </g>
//           </svg>

//           {/* Real typeset wordmark — resolves in as the stroke gesture
//               finishes, identical blur/opacity treatment to PreloaderV2. */}
//           <div className="overflow-hidden py-4 px-2">
//             <div
//               ref={wordmarkTypesetRef}
//               className="flex justify-center font-display font-black text-[clamp(2.5rem,10vw,6.5rem)] leading-none tracking-[-0.04em] text-foreground"
//             >
//               {letters.map((char, i) => (
//                 <span
//                   key={i}
//                   ref={(el) => {
//                     if (el) letterSpanRefs.current[i] = el;
//                   }}
//                   className="inline-block will-change-transform"
//                 >
//                   {char === " " ? "\u00A0" : char}
//                 </span>
//               ))}
//             </div>
//           </div>

//           <div className="absolute top-full mt-4 font-mono text-[10px] uppercase tracking-[0.25em] text-primary/60">
//             Connecting...
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }
 