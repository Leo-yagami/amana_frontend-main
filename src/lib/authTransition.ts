// import gsap from "gsap";

// type Kind = "enter" | "exit";

// const INK = "#090d16";
// const HEART =
//   "M12 35.5C12 19.5 24.5 7 40 7C49.5 7 57.5 12.5 61 21C64.5 12.5 72.5 7 82 7C97.5 7 110 19.5 110 35.5C110 60 85 82 61 101C37 82 12 60 12 35.5Z";

// let active = false;

// const prefersReduced = () =>
//   typeof window !== "undefined" &&
//   window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

// const frames = (n = 2) =>
//   new Promise<void>((r) => {
//     const step = (i: number) => (i <= 0 ? r() : requestAnimationFrame(() => step(i - 1)));
//     step(n);
//   });

// // NOTE: never `await` a GSAP timeline directly — timelines are thenable and
// // resolve to themselves, which loops forever. Resolve on onComplete instead.
// const done = (tl: gsap.core.Timeline) =>
//   new Promise<void>((res) => tl.eventCallback("onComplete", () => res()));

// /** Helper to resolve CSS variables into computed RGB strings so GSAP never chokes on CSS variable strings */
// function resolveColor(cssValue: string, fallback: string): string {
//   if (typeof document === "undefined") return fallback;
//   try {
//     const probe = document.createElement("div");
//     probe.style.color = cssValue;
//     document.body.appendChild(probe);
//     const resolved = window.getComputedStyle(probe).color;
//     probe.remove();
//     return resolved && resolved !== "" ? resolved : fallback;
//   } catch {
//     return fallback;
//   }
// }

// function build(kind: Kind) {
//   const enter = kind === "enter";
//   const primaryCol = resolveColor("hsl(var(--primary))", "#0d9488");
//   const primaryFgCol = resolveColor("hsl(var(--primary-foreground))", "#ffffff");

//   const panelBg = enter ? primaryCol : INK;
//   const badgeBg = enter ? INK : primaryCol;
//   const heartCol = enter ? primaryCol : primaryFgCol;

//   const root = document.createElement("div");
//   root.setAttribute("aria-hidden", "true");
//   root.setAttribute("data-auth-veil", kind);
//   root.style.cssText =
//     "position:fixed;inset:0;z-index:2147483000;pointer-events:all;overflow:hidden;";
//   root.innerHTML = `
//     <div data-top style="position:absolute;left:0;right:0;top:0;height:calc(50% + 1px);background:${panelBg};will-change:transform"></div>
//     <div data-bot style="position:absolute;left:0;right:0;bottom:0;height:calc(50% + 1px);background:${panelBg};will-change:transform"></div>
//     <div data-seam style="position:absolute;left:0;right:0;top:50%;height:1px;margin-top:-.5px;background:${primaryFgCol};opacity:0;will-change:transform"></div>
//     <div data-badge style="position:absolute;left:50%;top:50%;width:84px;height:84px;margin:-42px 0 0 -42px;border-radius:24px;background:${badgeBg};display:grid;place-items:center;opacity:0;box-shadow:0 12px 40px rgba(0,0,0,.35);will-change:transform,opacity">
//       <svg viewBox="0 0 122 110" width="46" height="42" style="overflow:visible">
//         <path data-heart d="${HEART}" fill="${heartCol}" fill-opacity="${enter ? 0 : 1}" stroke="${heartCol}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
//       </svg>
//     </div>`;
//   document.body.appendChild(root);

//   const q = (s: string) => root.querySelector(s) as HTMLElement;
//   const top = q("[data-top]");
//   const bot = q("[data-bot]");
//   const seam = q("[data-seam]");
//   const badge = q("[data-badge]");
//   const heart = root.querySelector("[data-heart]") as SVGPathElement;

//   const len = heart.getTotalLength();
//   gsap.set(heart, {
//     strokeDasharray: len,
//     strokeDashoffset: enter ? len : 0,
//     fillOpacity: enter ? 0 : 1,
//   });
//   gsap.set(top, { yPercent: -100 });
//   gsap.set(bot, { yPercent: 100 });

//   return { enter, root, top, bot, seam, badge, heart, len, heartCol };
// }

// type Veil = ReturnType<typeof build>;

// // Panels meet in the middle → seam draws → badge pops in.
// function close(v: Veil, reduced: boolean) {
//   if (reduced) {
//     gsap.set([v.top, v.bot], { yPercent: 0 });
//     return done(gsap.timeline().fromTo(v.root, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.15 }));
//   }
//   const tl = gsap.timeline();
//   tl.to([v.top, v.bot], { yPercent: 0, duration: 0.4, ease: "power3.inOut" })
//     .fromTo(v.seam, { scaleX: 0, autoAlpha: 1 }, { scaleX: 1, duration: 0.28, ease: "power3.out" }, "-=0.14")
//     .fromTo(
//       v.badge,
//       { scale: 0.7, autoAlpha: 0 },
//       { scale: 1, autoAlpha: 1, duration: 0.28, ease: "back.out(1.6)" },
//       "-=0.2"
//     );
//   return done(tl);
// }

// // The yin/yang beat: enter draws + fills the heart, exit empties + un-draws it.
// function mark(v: Veil, reduced: boolean) {
//   if (reduced) return Promise.resolve();
//   const tl = gsap.timeline();
//   if (v.enter) {
//     tl.to(v.heart, { strokeDashoffset: 0, duration: 0.4, ease: "power2.out" })
//       .to(v.heart, { fillOpacity: 1, duration: 0.15, ease: "power1.in" });
//   } else {
//     tl.to(v.heart, { fillOpacity: 0, duration: 0.15, ease: "power1.out" })
//       .to(v.heart, { strokeDashoffset: v.len, duration: 0.4, ease: "power2.in" });
//   }
//   return done(tl);
// }

// // Badge exits, panels part outward from the seam.
// function open(v: Veil, reduced: boolean) {
//   if (reduced) {
//     return done(gsap.timeline().to(v.root, { autoAlpha: 0, duration: 0.15 }));
//   }
//   const tl = gsap.timeline();
//   tl.to(v.badge, { scale: 0.85, autoAlpha: 0, duration: 0.18, ease: "power2.in" })
//     .to(v.seam, { autoAlpha: 0, duration: 0.15 }, "<")
//     .to(v.top, { yPercent: -100, duration: 0.55, ease: "expo.inOut" }, "-=0.05")
//     .to(v.bot, { yPercent: 100, duration: 0.55, ease: "expo.inOut" }, "<");
//   return done(tl);
// }

// async function run(kind: Kind, work: () => Promise<void> | void) {
//   // Re-entrancy guard: never stack veils, just do the work.
//   if (active) {
//     await work();
//     return;
//   }
//   active = true;
//   (window as any).__isTransitioning = true; // keeps AuthRedirectRouteDashboard from bouncing us

//   const reduced = prefersReduced();
//   const prevOverflow = document.documentElement.style.overflow;
//   document.documentElement.style.overflow = "hidden";

//   const v = build(kind);
//   try {
//     await close(v, reduced);

//     // Animation and real work run in parallel; 5s ceiling so we can never hang.
//     await Promise.all([
//       mark(v, reduced),
//       Promise.race([Promise.resolve(work()), sleep(5000)]),
//     ]);

//     // Let the destination route paint before we reveal it.
//     await frames(2);
//     await sleep(60);

//     await open(v, reduced);
//   } catch (err) {
//     console.error("[authTransition]", err);
//   } finally {
//     v.root.remove();
//     document.documentElement.style.overflow = prevOverflow;
//     (window as any).__isTransitioning = false;
//     active = false;
//   }
// }

// /** Login → app. `work` should navigate to the destination. */
// export const playSignIn = (work: () => Promise<void> | void) => run("enter", work);

// /** App → login. `work` should log out, then navigate to /login. */
// export const playSignOut = (work: () => Promise<void> | void) => run("exit", work);

// import gsap from "gsap";

// type Kind = "enter" | "exit";

// const INK = "#090d16";
// const WARM_OBSIDIAN = "#0c0a09";
// const OCHRE = "#d97706";
// const VIOLET = "#8b5cf6";
// const EMERALD = "#10b981";
// const DASH_ANIM_CACHE_KEY = "dash5_anim_time";

// // Exact TibebEmblem geometry from Navbar.tsx (viewBox 0 0 44 44, center 22,22)
// const TIBEB_STAR_D =
//   "M22 9L26.5 17.5L35 22L26.5 26.5L22 35L17.5 26.5L9 22L17.5 17.5L22 9Z";

// let active = false;

// const prefersReduced = () =>
//   typeof window !== "undefined" &&
//   window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

// const frames = (n = 2) =>
//   new Promise<void>((r) => {
//     const step = (i: number) =>
//       i <= 0 ? r() : requestAnimationFrame(() => step(i - 1));
//     step(n);
//   });

// // NOTE: never `await` a GSAP timeline directly — timelines are thenable and
// // resolve to themselves, which loops forever. Resolve on onComplete instead.
// const done = (tl: gsap.core.Timeline) =>
//   new Promise<void>((res) => tl.eventCallback("onComplete", () => res()));

// /**
//  * Newton-Raphson Cubic-Bezier solver so we get exact studio curves
//  * in vanilla GSAP without requiring paid CustomEase plugins.
//  */
// function cubicBezier(p1x: number, p1y: number, p2x: number, p2y: number) {
//   const cx = 3 * p1x;
//   const bx = 3 * (p2x - p1x) - cx;
//   const ax = 1 - cx - bx;
//   const cy = 3 * p1y;
//   const by = 3 * (p2y - p1y) - cy;
//   const ay = 1 - cy - by;

//   const sampleCurveX = (t: number) => ((ax * t + bx) * t + cx) * t;
//   const sampleCurveY = (t: number) => ((ay * t + by) * t + cy) * t;
//   const sampleDerivX = (t: number) => (3 * ax * t + 2 * bx) * t + cx;

//   const solveCurveX = (x: number) => {
//     let t2 = x;
//     for (let i = 0; i < 8; i++) {
//       const x2 = sampleCurveX(t2) - x;
//       if (Math.abs(x2) < 1e-6) return t2;
//       const d2 = sampleDerivX(t2);
//       if (Math.abs(d2) < 1e-6) break;
//       t2 = t2 - x2 / d2;
//     }
//     return t2;
//   };

//   return (x: number) => {
//     if (x <= 0) return 0;
//     if (x >= 1) return 1;
//     return sampleCurveY(solveCurveX(x));
//   };
// }

// // Studio curves matching Navbar.tsx & Dashboard3.tsx
// const EASE_CURTAIN_IN = cubicBezier(0.76, 0, 0.24, 1);
// const EASE_CURTAIN_OUT = cubicBezier(0.87, 0, 0.13, 1);
// const EASE_EDITORIAL = cubicBezier(0.16, 1, 0.3, 1);
// const EASE_TIBEB = cubicBezier(0.23, 1, 0.32, 1);

// /** Helper to resolve CSS variables into computed RGB strings so GSAP never chokes */
// function resolveColor(cssValue: string, fallback: string): string {
//   if (typeof document === "undefined") return fallback;
//   try {
//     const probe = document.createElement("div");
//     probe.style.color = cssValue;
//     document.body.appendChild(probe);
//     const resolved = window.getComputedStyle(probe).color;
//     probe.remove();
//     return resolved && resolved !== "" ? resolved : fallback;
//   } catch {
//     return fallback;
//   }
// }

// /** Safe SVG geometry length reader with mathematical fallback */
// function safeLength(el: SVGGeometryElement | null, fallback: number): number {
//   if (!el || typeof el.getTotalLength !== "function") return fallback;
//   try {
//     const len = el.getTotalLength();
//     return Number.isFinite(len) && len > 0 ? len : fallback;
//   } catch {
//     return fallback;
//   }
// }

// /** Grabs the live app root so we can push/pull the viewport in Z-space */
// function getViewportTarget(): HTMLElement | null {
//   if (typeof document === "undefined") return null;
//   return (
//     (document.querySelector("[data-transition-root]") as HTMLElement) ||
//     (document.getElementById("root") as HTMLElement) ||
//     (document.getElementById("__next") as HTMLElement) ||
//     (document.querySelector("main") as HTMLElement)
//   );
// }

// /**
//  * Generates an SVG path string for a full-bleed curtain with a quadratic
//  * Bezier leading/trailing edge (viewBox 0 0 100 100).
//  *
//  * Sign-In ("up"): sweeps bottom (100) -> top (0) so it flows into Dashboard3's rising words.
//  * Sign-Out ("down"): sweeps top (0) -> bottom (100).
//  */
// function computeMembranePath(
//   dir: "up" | "down",
//   phase: "close" | "open",
//   progress: number,
//   bend: number
// ): string {
//   if (dir === "up") {
//     if (phase === "close") {
//       const y = 100 - progress * 100;
//       const cy = y - bend;
//       return `M 0 100 L 0 ${y} Q 50 ${cy} 100 ${y} L 100 100 Z`;
//     } else {
//       const y = 100 - progress * 100;
//       const cy = y - bend;
//       return `M 0 0 L 0 ${y} Q 50 ${cy} 100 ${y} L 100 0 Z`;
//     }
//   } else {
//     if (phase === "close") {
//       const y = progress * 100;
//       const cy = y + bend;
//       return `M 0 0 L 0 ${y} Q 50 ${cy} 100 ${y} L 100 0 Z`;
//     } else {
//       const y = progress * 100;
//       const cy = y + bend;
//       return `M 0 100 L 0 ${y} Q 50 ${cy} 100 ${y} L 100 100 Z`;
//     }
//   }
// }

// /** Splits a phrase into `.ops-w > .ops-wi` word clip-masks matching Dashboard3.tsx */
// function splitWordsHtml(text: string): string {
//   return text
//     .split(" ")
//     .map(
//       (w) =>
//         `<span class="av-w"><span class="av-wi" data-word>${w}</span></span>`
//     )
//     .join(" ");
// }

// function build(kind: Kind) {
//   const enter = kind === "enter";
//   const dir: "up" | "down" = enter ? "up" : "down";

//   const primaryCol = resolveColor("hsl(var(--primary))", "#0d9488");
//   const fgCol = resolveColor("hsl(var(--primary-foreground))", "#f8fafc");

//   // Outer open-arc ring geometry matching Dashboard3's <Retention />
//   const r = 72;
//   const circ = +(2 * Math.PI * r).toFixed(2);
//   const arcLen = +(circ * 0.82).toFixed(2); // 82% open arc with signature upper-right gap

//   const romanTag = enter ? "I." : "IV.";
//   const kickerText = enter
//     ? "STEWARD LEDGER · SESSION AUTHORIZED"
//     : "STEWARD LEDGER · SESSION CLOSED";
//   const subtitleText = enter
//     ? "The Addis Ababa Field Journal — Direct-to-Family Dispatch"
//     : "Addis Ababa · Securing Steward Session";
//   const headlineText = enter
//     ? "Entering the steward ledger."
//     : "Closing the steward ledger.";
//   const amharicTag = enter ? "አማና · ዋና መዝገብ" : "አማና · መውጫ";

//   const root = document.createElement("div");
//   root.setAttribute("aria-hidden", "true");
//   root.setAttribute("data-auth-veil", kind);
//   root.style.cssText =
//     "position:fixed;inset:0;z-index:2147483000;pointer-events:all;overflow:hidden;user-select:none;";

//   const initPath = computeMembranePath(dir, "close", 0, 0);

//   root.innerHTML = `
//     <style>
//       [data-auth-veil] {
//         --av-serif: "Newsreader", "Noto Serif Ethiopic", ui-serif, Georgia, serif;
//         --av-sans: "Hanken Grotesk", "Noto Sans Ethiopic", ui-sans-serif, system-ui, sans-serif;
//         --av-ink: ${fgCol};
//         --av-dim: rgba(248, 250, 252, 0.56);
//         --av-seam: rgba(248, 250, 252, 0.18);
//         --av-primary: ${primaryCol};
//         font-family: var(--av-sans);
//         color: var(--av-ink);
//       }
//       .av-svg-curtain {
//         position: absolute;
//         inset: 0;
//         width: 100%;
//         height: 100%;
//         display: block;
//         pointer-events: none;
//       }
//       .av-stage {
//         position: absolute;
//         inset: 0;
//         display: flex;
//         flex-direction: column;
//         justify-content: space-between;
//         padding: clamp(1.25rem, 3.5vw, 2.75rem) clamp(1.5rem, 5vw, 4.5rem);
//         opacity: 0;
//         will-change: opacity, transform;
//       }
//       /* Static paper grain matching Dashboard3 .ops::before */
//       .av-grain {
//         position: absolute;
//         inset: 0;
//         pointer-events: none;
//         opacity: 0.065;
//         mix-blend-mode: overlay;
//         background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .6 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
//       }
//       /* Stitched 12px horizontal rule from Dashboard3 .ops-list */
//       .av-stitch {
//         width: 100%;
//         height: 1px;
//         background: linear-gradient(90deg, var(--av-seam) 50%, transparent 0) 0 0 / 12px 1px repeat-x;
//         transform-origin: ${enter ? "0% 50%" : "100% 50%"};
//       }
//       .av-bar {
//         display: flex;
//         align-items: center;
//         justify-content: space-between;
//         gap: 1rem;
//         font: 500 11.5px/1.2 var(--av-sans);
//         letter-spacing: 0.12em;
//         text-transform: uppercase;
//         color: var(--av-dim);
//         font-variant-numeric: tabular-nums lining-nums;
//       }
//       .av-roman {
//         font: italic 400 15px/1 var(--av-serif);
//         color: var(--av-primary);
//         margin-right: 0.55rem;
//         letter-spacing: 0;
//         text-transform: none;
//       }
//       .av-center {
//         position: relative;
//         margin: auto 0;
//         display: grid;
//         grid-template-columns: 1fr;
//         gap: 2.25rem;
//         align-items: center;
//         max-width: 1140px;
//         width: 100%;
//         align-self: center;
//       }
//       @media (min-width: 768px) {
//         .av-center {
//           grid-template-columns: auto 1fr;
//           gap: clamp(2.75rem, 5.5vw, 5.25rem);
//         }
//       }
//       .av-loom {
//         position: relative;
//         width: clamp(8.75rem, 15vw, 11.75rem);
//         height: clamp(8.75rem, 15vw, 11.75rem);
//         display: grid;
//         place-items: center;
//       }
//       .av-ring-svg {
//         position: absolute;
//         inset: 0;
//         width: 100%;
//         height: 100%;
//         overflow: visible;
//       }
//       .av-tibeb-svg {
//         position: relative;
//         width: 54%;
//         height: 54%;
//         overflow: visible;
//         color: var(--av-primary);
//         filter: drop-shadow(0 0 24px rgba(13, 148, 136, 0.22));
//       }
//       .av-subtitle {
//         font: italic 300 clamp(0.95rem, 0.85rem + 0.35vw, 1.15rem)/1.3 var(--av-serif);
//         color: var(--av-primary);
//         margin: 0 0 0.55rem;
//       }
//       .av-headline {
//         font-family: var(--av-serif);
//         font-weight: 300;
//         font-size: clamp(2.25rem, 1.25rem + 4vw, 4.5rem);
//         line-height: 1.04;
//         letter-spacing: -0.028em;
//         margin: 0;
//         color: var(--av-ink);
//       }
//       .av-w {
//         display: inline-block;
//         vertical-align: top;
//         overflow: hidden;
//         padding-bottom: 0.18em;
//         margin-bottom: -0.18em;
//       }
//       .av-wi {
//         display: inline-block;
//         will-change: transform;
//       }
//       .av-meta-row {
//         margin-top: 1.35rem;
//         display: flex;
//         align-items: center;
//         gap: 1.25rem;
//         max-width: 26rem;
//       }
//       .av-progress-track {
//         flex: 1;
//         height: 2px;
//         border-radius: 2px;
//         background: rgba(248, 250, 252, 0.1);
//         overflow: hidden;
//       }
//       .av-progress-fill {
//         display: block;
//         width: 100%;
//         height: 100%;
//         transform-origin: 0% 50%;
//         transform: scaleX(0);
//         background: linear-gradient(90deg, ${VIOLET}, var(--av-primary), ${EMERALD});
//       }
//       .av-pct {
//         font: 500 12px/1 var(--av-sans);
//         font-variant-numeric: tabular-nums lining-nums;
//         letter-spacing: 0.08em;
//         color: var(--av-dim);
//         min-width: 3.5rem;
//         text-align: right;
//       }
//     </style>

//     <!-- Dual-layer Liquid Quadratic-Bezier SVG Curtain -->
//     <svg class="av-svg-curtain" viewBox="0 0 100 100" preserveAspectRatio="none">
//       <defs>
//         <linearGradient id="avAccentGrad" x1="0%" y1="0%" x2="100%" y2="0%">
//           <stop offset="0%" stop-color="${VIOLET}" />
//           <stop offset="50%" stop-color="${primaryCol}" />
//           <stop offset="100%" stop-color="${OCHRE}" />
//         </linearGradient>
//       </defs>
//       <path data-accent-path fill="url(#avAccentGrad)" d="${initPath}" />
//       <path data-main-path fill="${enter ? WARM_OBSIDIAN : INK}" d="${initPath}" />
//     </svg>

//     <!-- Editorial Stage -->
//     <div class="av-stage" data-stage>
//       <div class="av-grain"></div>

//       <!-- Top Masthead Bar -->
//       <div>
//         <div class="av-bar" style="padding-bottom: 0.85rem;">
//           <span><em class="av-roman">${romanTag}</em>${kickerText}</span>
//           <span style="font-family: var(--av-serif); letter-spacing: 0.04em; text-transform: none; font-size: 13px;">
//             ${amharicTag}
//           </span>
//         </div>
//         <div class="av-stitch" data-stitch-top></div>
//       </div>

//       <!-- Center: Tibeb Kinetic Loom + Editorial Headline -->
//       <div class="av-center">
//         <div class="av-loom">
//           <!-- Outer Open-Arc Ring (from Dashboard3 Retention component) -->
//           <svg viewBox="0 0 180 180" class="av-ring-svg">
//             <defs>
//               <linearGradient id="avRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
//                 <stop offset="0%" stop-color="${VIOLET}" />
//                 <stop offset="55%" stop-color="${primaryCol}" />
//                 <stop offset="100%" stop-color="${EMERALD}" />
//               </linearGradient>
//             </defs>
//             <!-- Faint base track -->
//             <circle
//               cx="90"
//               cy="90"
//               r="${r}"
//               fill="none"
//               stroke="rgba(248,250,252,0.07)"
//               stroke-width="2"
//             />
//             <!-- Cardinal compass ticks -->
//             <g stroke="rgba(248,250,252,0.22)" stroke-width="1">
//               <line x1="90" y1="10" x2="90" y2="15" />
//               <line x1="90" y1="165" x2="90" y2="170" />
//               <line x1="10" y1="90" x2="15" y2="90" />
//               <line x1="165" y1="90" x2="170" y2="90" />
//             </g>
//             <!-- Open Retention Arc (-48deg upper-right gap) -->
//             <g data-outer-rotor style="transform-origin: 90px 90px;">
//               <circle
//                 data-outer-arc
//                 cx="90"
//                 cy="90"
//                 r="${r}"
//                 fill="none"
//                 stroke="url(#avRingGrad)"
//                 stroke-width="2.75"
//                 stroke-linecap="round"
//                 stroke-dasharray="${arcLen} ${circ}"
//               />
//             </g>
//           </svg>

//           <!-- Exact TibebEmblem from Navbar.tsx (viewBox 0 0 44 44) -->
//           <svg viewBox="0 0 44 44" fill="none" class="av-tibeb-svg">
//             <!-- Ghost outer counter-rotating Tibeb diamond -->
//             <g data-tibeb-ghost style="transform-origin: 22px 22px; opacity: 0.22;">
//               <rect
//                 x="22"
//                 y="3"
//                 width="26.87"
//                 height="26.87"
//                 rx="4"
//                 transform="rotate(45 22 3)"
//                 stroke="${OCHRE}"
//                 stroke-width="0.75"
//                 stroke-dasharray="3 3"
//               />
//             </g>

//             <!-- Layer 1: Primary TibebRotated Diamond -->
//             <g data-tibeb-diamond style="transform-origin: 22px 22px;">
//               <rect
//                 data-tibeb-rect
//                 x="22"
//                 y="3"
//                 width="26.87"
//                 height="26.87"
//                 rx="4"
//                 transform="rotate(45 22 3)"
//                 stroke="currentColor"
//                 stroke-width="1.5"
//                 stroke-opacity="0.48"
//               />
//             </g>

//             <!-- Layer 2: 8-Point Woven Tibeb Star -->
//             <g data-tibeb-star-group style="transform-origin: 22px 22px;">
//               <path
//                 data-tibeb-star
//                 d="${TIBEB_STAR_D}"
//                 stroke="currentColor"
//                 stroke-width="1.5"
//                 stroke-linecap="round"
//                 stroke-linejoin="round"
//                 fill="currentColor"
//                 fill-opacity="${enter ? 0 : 0.18}"
//               />
//             </g>

//             <!-- Layer 3: Center Core Circle -->
//             <circle
//               data-tibeb-core
//               cx="22"
//               cy="22"
//               r="4"
//               fill="currentColor"
//               style="transform-origin: 22px 22px;"
//             />
//           </svg>
//         </div>

//         <div>
//           <p class="av-subtitle" data-sub>${subtitleText}</p>
//           <h2 class="av-headline">${splitWordsHtml(headlineText)}</h2>
//           <div class="av-meta-row">
//             <div class="av-progress-track">
//               <i class="av-progress-fill" data-progress-fill></i>
//             </div>
//             <span class="av-pct" data-pct-readout>${enter ? "000%" : "100%"}</span>
//           </div>
//         </div>
//       </div>

//       <!-- Bottom Stitched Rule & Brand Footer -->
//       <div>
//         <div class="av-stitch" data-stitch-bot></div>
//         <div class="av-bar" style="padding-top: 0.85rem;">
//           <span>AMANA · ADDIS ABABA · DIRECT AID</span>
//           <span>${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
//         </div>
//       </div>
//     </div>
//   `;

//   document.body.appendChild(root);

//   const q = <T extends Element = HTMLElement>(s: string) =>
//     root.querySelector(s) as T;

//   const accentPath = q<SVGPathElement>("[data-accent-path]");
//   const mainPath = q<SVGPathElement>("[data-main-path]");
//   const stage = q("[data-stage]");
//   const stitchTop = q("[data-stitch-top]");
//   const stitchBot = q("[data-stitch-bot]");
//   const outerArc = q<SVGCircleElement>("[data-outer-arc]");
//   const outerRotor = q<SVGGElement>("[data-outer-rotor]");

//   const tibebGhost = q<SVGGElement>("[data-tibeb-ghost]");
//   const tibebDiamond = q<SVGGElement>("[data-tibeb-diamond]");
//   const tibebRect = q<SVGRectElement>("[data-tibeb-rect]");
//   const tibebStarGroup = q<SVGGElement>("[data-tibeb-star-group]");
//   const tibebStar = q<SVGPathElement>("[data-tibeb-star]");
//   const tibebCore = q<SVGCircleElement>("[data-tibeb-core]");

//   const pctReadout = q("[data-pct-readout]");
//   const progressFill = q("[data-progress-fill]");
//   const sub = q("[data-sub]");
//   const words = Array.from(root.querySelectorAll<HTMLElement>("[data-word]"));

//   const rectLen = safeLength(tibebRect, 108);
//   const starLen = safeLength(tibebStar, 78);

//   // Set initial geometric states
//   gsap.set([stitchTop, stitchBot], { scaleX: 0 });
//   gsap.set(words, { yPercent: enter ? 115 : -115 });
//   gsap.set(sub, { y: 10, autoAlpha: 0 });
//   gsap.set(outerArc, {
//     strokeDashoffset: enter ? arcLen : 0,
//   });

//   // TibebEmblem initial state:
//   // On enter: un-drawn & rotated -45deg (so it rotates +45deg into diamond lock, matching Navbar hover)
//   // On exit: fully drawn & locked at 0deg, ready to un-weave
//   gsap.set(tibebRect, {
//     strokeDasharray: rectLen,
//     strokeDashoffset: enter ? rectLen : 0,
//   });
//   gsap.set(tibebDiamond, {
//     rotation: enter ? -45 : 0,
//     scale: enter ? 0.88 : 1,
//   });
//   gsap.set(tibebGhost, {
//     rotation: enter ? 45 : 0,
//     scale: enter ? 1.24 : 1.14,
//   });
//   gsap.set(tibebStar, {
//     strokeDasharray: starLen,
//     strokeDashoffset: enter ? starLen : 0,
//     fillOpacity: enter ? 0 : 0.18,
//   });
//   gsap.set(tibebStarGroup, {
//     rotation: enter ? -22.5 : 0,
//     scale: enter ? 0.9 : 1,
//   });
//   gsap.set(tibebCore, {
//     scale: enter ? 0 : 1,
//     autoAlpha: enter ? 0 : 1,
//   });

//   return {
//     enter,
//     dir,
//     root,
//     accentPath,
//     mainPath,
//     stage,
//     stitchTop,
//     stitchBot,
//     outerArc,
//     outerRotor,
//     arcLen,
//     tibebGhost,
//     tibebDiamond,
//     tibebRect,
//     rectLen,
//     tibebStarGroup,
//     tibebStar,
//     starLen,
//     tibebCore,
//     pctReadout,
//     progressFill,
//     sub,
//     words,
//     appRoot: getViewportTarget(),
//   };
// }

// type Veil = ReturnType<typeof build>;

// /**
//  * PHASE 1: CLOSE
//  * - Pushes the live underlying viewport into Z-depth.
//  * - Sweeps the chromatic lead membrane + warm obsidian monolith across the screen
//  *   with quadratic Bezier velocity tension.
//  * - Draws the stitched horizon rules and rises the Newsreader headline into place.
//  */
// function close(v: Veil, reduced: boolean) {
//   if (reduced) {
//     const flatFull = computeMembranePath(v.dir, "close", 1, 0);
//     v.accentPath.setAttribute("d", flatFull);
//     v.mainPath.setAttribute("d", flatFull);
//     gsap.set(v.words, { yPercent: 0 });
//     gsap.set([v.stitchTop, v.stitchBot], { scaleX: 1 });
//     gsap.set(v.sub, { y: 0, autoAlpha: 1 });
//     return done(
//       gsap
//         .timeline()
//         .fromTo(v.root, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.15 })
//         .to(v.stage, { autoAlpha: 1, duration: 0.15 }, "<")
//     );
//   }

//   const accentProxy = { p: 0 };
//   const mainProxy = { p: 0 };

//   const tl = gsap.timeline();

//   // 1. Push the outgoing DOM page into Z-depth as the curtain overtakes it
//   if (v.appRoot) {
//     tl.to(
//       v.appRoot,
//       {
//         scale: 0.945,
//         y: v.enter ? -28 : 28,
//         filter: "brightness(0.45)",
//         transformOrigin: "50% 50%",
//         duration: 0.66,
//         ease: EASE_CURTAIN_IN,
//       },
//       0
//     );
//   }

//   // 2. Chromatic accent ribbon leads the main curtain by 55ms
//   tl.to(
//     accentProxy,
//     {
//       p: 1,
//       duration: 0.64,
//       ease: EASE_CURTAIN_IN,
//       onUpdate: () => {
//         const bend = Math.sin(accentProxy.p * Math.PI) * 22;
//         v.accentPath.setAttribute(
//           "d",
//           computeMembranePath(v.dir, "close", accentProxy.p, bend)
//         );
//       },
//     },
//     0
//   );

//   // 3. Warm obsidian monolith follows and snaps flat
//   tl.to(
//     mainProxy,
//     {
//       p: 1,
//       duration: 0.66,
//       ease: EASE_CURTAIN_IN,
//       onUpdate: () => {
//         const bend = Math.sin(mainProxy.p * Math.PI) * 18;
//         v.mainPath.setAttribute(
//           "d",
//           computeMembranePath(v.dir, "close", mainProxy.p, bend)
//         );
//       },
//     },
//     0.055
//   );

//   // 4. Editorial stage & stitched rules lock in
//   tl.to(v.stage, { autoAlpha: 1, duration: 0.24, ease: "power2.out" }, 0.3)
//     .to(
//       [v.stitchTop, v.stitchBot],
//       { scaleX: 1, duration: 0.62, ease: EASE_EDITORIAL, stagger: 0.05 },
//       0.32
//     )
//     .to(
//       v.sub,
//       { y: 0, autoAlpha: 1, duration: 0.48, ease: EASE_EDITORIAL },
//       0.34
//     )
//     .to(
//       v.words,
//       {
//         yPercent: 0,
//         duration: 0.7,
//         stagger: 0.05,
//         ease: EASE_EDITORIAL,
//       },
//       0.36
//     );

//   return done(tl);
// }

// /**
//  * PHASE 2: MARK (The Tibeb Kinetic Loom Beat)
//  * - Sign In (`enter`):
//  *   1. Outer Tibeb diamond draws its perimeter and rotates +45deg into lock.
//  *   2. 8-point Tibeb woven star threads its path and fills (`fillOpacity: 0.18`).
//  *   3. Center core (`r=4`) ignites with a subtle scale pulse while the open retention ring completes.
//  * - Sign Out (`exit`):
//  *   1. Center core contracts, woven star empties its fill and un-draws its threads,
//  *      and the outer Tibeb diamond rotates +45deg while un-drawing.
//  */
// function mark(v: Veil, reduced: boolean) {
//   if (reduced) return Promise.resolve();

//   const state = { val: v.enter ? 0 : 100 };
//   const tl = gsap.timeline();

//   if (v.enter) {
//     // Open retention arc sweep
//     tl.to(
//       v.outerArc,
//       { strokeDashoffset: 0, duration: 0.62, ease: EASE_EDITORIAL },
//       0
//     )
//       .fromTo(
//         v.outerRotor,
//         { rotation: -68 },
//         { rotation: -16, duration: 0.66, ease: EASE_EDITORIAL },
//         0
//       )
//       // Layer 1: Outer Tibeb Diamond traces & rotates 45deg into place
//       .to(
//         v.tibebRect,
//         { strokeDashoffset: 0, duration: 0.52, ease: EASE_TIBEB },
//         0
//       )
//       .to(
//         v.tibebDiamond,
//         { rotation: 0, scale: 1, duration: 0.58, ease: EASE_TIBEB },
//         0
//       )
//       .to(
//         v.tibebGhost,
//         { rotation: 0, scale: 1.14, duration: 0.64, ease: EASE_TIBEB },
//         0
//       )
//       // Layer 2: 8-Point Tibeb Star weaves in & floods with 18% primary tint
//       .to(
//         v.tibebStar,
//         { strokeDashoffset: 0, duration: 0.5, ease: EASE_TIBEB },
//         0.08
//       )
//       .to(
//         v.tibebStarGroup,
//         { rotation: 0, scale: 1, duration: 0.54, ease: EASE_TIBEB },
//         0.08
//       )
//       .to(
//         v.tibebStar,
//         { fillOpacity: 0.18, duration: 0.25, ease: "power2.out" },
//         0.38
//       )
//       // Layer 3: Center Core ignites
//       .fromTo(
//         v.tibebCore,
//         { scale: 0, autoAlpha: 0 },
//         { scale: 1, autoAlpha: 1, duration: 0.36, ease: "back.out(2.2)" },
//         0.26
//       );
//   } else {
//     // Reverse Yin/Yang un-weave on Sign-Out
//     tl.to(
//       v.tibebCore,
//       { scale: 0, autoAlpha: 0, duration: 0.22, ease: "power2.in" },
//       0
//     )
//       .to(
//         v.tibebStar,
//         { fillOpacity: 0, duration: 0.18, ease: "power1.out" },
//         0
//       )
//       .to(
//         v.tibebStar,
//         { strokeDashoffset: v.starLen, duration: 0.46, ease: "power2.inOut" },
//         0.08
//       )
//       .to(
//         v.tibebStarGroup,
//         { rotation: 22.5, scale: 0.88, duration: 0.5, ease: "power2.inOut" },
//         0.08
//       )
//       .to(
//         v.tibebRect,
//         { strokeDashoffset: v.rectLen, duration: 0.48, ease: "power2.inOut" },
//         0.1
//       )
//       .to(
//         v.tibebDiamond,
//         { rotation: 45, scale: 0.88, duration: 0.54, ease: "power2.inOut" },
//         0.06
//       )
//       .to(
//         v.tibebGhost,
//         { rotation: -45, scale: 1.24, duration: 0.54, ease: "power2.inOut" },
//         0.06
//       )
//       .to(
//         v.outerArc,
//         { strokeDashoffset: v.arcLen, duration: 0.52, ease: "power2.inOut" },
//         0.04
//       )
//       .to(
//         v.outerRotor,
//         { rotation: -95, duration: 0.56, ease: "power2.inOut" },
//         0.04
//       );
//   }

//   tl.to(
//     v.progressFill,
//     { scaleX: 1, duration: 0.58, ease: EASE_EDITORIAL },
//     0
//   ).to(
//     state,
//     {
//       val: v.enter ? 100 : 0,
//       duration: 0.58,
//       ease: EASE_EDITORIAL,
//       onUpdate: () => {
//         const n = Math.round(state.val);
//         v.pctReadout.textContent = `${String(n).padStart(3, "0")}%`;
//       },
//     },
//     0
//   );

//   return done(tl);
// }

// /**
//  * PHASE 3: OPEN
//  * - Words exit through the opposite side of their clip masks for unbroken vertical momentum.
//  * - The SVG Bezier curtain whips off-screen with concave trailing tension.
//  * - The incoming route is pulled from scale 1.03 into crisp 1:1 focus.
//  */
// function open(v: Veil, reduced: boolean) {
//   if (reduced) {
//     if (v.appRoot) gsap.set(v.appRoot, { clearProps: "transform,filter" });
//     return done(gsap.timeline().to(v.root, { autoAlpha: 0, duration: 0.15 }));
//   }

//   const mainProxy = { p: 0 };
//   const accentProxy = { p: 0 };

//   const tl = gsap.timeline();

//   if (v.appRoot) {
//     gsap.set(v.appRoot, {
//       scale: 1.03,
//       y: v.enter ? 24 : -24,
//       filter: "brightness(0.85)",
//     });
//   }

//   tl.to(
//     v.words,
//     {
//       yPercent: v.enter ? -115 : 115,
//       duration: 0.36,
//       stagger: 0.022,
//       ease: "power3.in",
//     },
//     0
//   )
//     .to(
//       v.stage,
//       {
//         autoAlpha: 0,
//         y: v.enter ? -18 : 18,
//         duration: 0.3,
//         ease: "power2.in",
//       },
//       0.06
//     )
//     // Main obsidian curtain whips off-screen first with concave tension
//     .to(
//       mainProxy,
//       {
//         p: 1,
//         duration: 0.7,
//         ease: EASE_CURTAIN_OUT,
//         onUpdate: () => {
//           const bend = -Math.sin(mainProxy.p * Math.PI) * 20;
//           v.mainPath.setAttribute(
//             "d",
//             computeMembranePath(v.dir, "open", mainProxy.p, bend)
//           );
//         },
//       },
//       0.11
//     )
//     // Chromatic trail membrane clears 50ms behind the main curtain
//     .to(
//       accentProxy,
//       {
//         p: 1,
//         duration: 0.72,
//         ease: EASE_CURTAIN_OUT,
//         onUpdate: () => {
//           const bend = -Math.sin(accentProxy.p * Math.PI) * 24;
//           v.accentPath.setAttribute(
//             "d",
//             computeMembranePath(v.dir, "open", accentProxy.p, bend)
//           );
//         },
//       },
//       0.16
//     );

//   if (v.appRoot) {
//     tl.to(
//       v.appRoot,
//       {
//         scale: 1,
//         y: 0,
//         filter: "brightness(1)",
//         duration: 0.76,
//         ease: EASE_EDITORIAL,
//         onComplete: () => {
//           if (v.appRoot) {
//             gsap.set(v.appRoot, {
//               clearProps: "transform,filter,transformOrigin",
//             });
//           }
//         },
//       },
//       0.15
//     );
//   }

//   return done(tl);
// }

// async function run(kind: Kind, work: () => Promise<void> | void) {
//   // Re-entrancy guard: never stack veils, just do the work.
//   if (active) {
//     await work();
//     return;
//   }
//   active = true;
//   (window as any).__isTransitioning = true; // keeps AuthRedirectRouteDashboard from bouncing us

//   const reduced = prefersReduced();
//   const prevOverflow = document.documentElement.style.overflow;
//   document.documentElement.style.overflow = "hidden";

//   // Coordinate with Navbar.tsx's force-hide-nav listener so the masthead stays tucked
//   window.dispatchEvent(
//     new CustomEvent("force-hide-nav", { detail: { hidden: true } })
//   );

//   const v = build(kind);
//   try {
//     await close(v, reduced);

//     // Clear Dashboard3's 5-minute animation cache on Sign-In so its Newsreader words
//     // and retention ring always animate freshly as the curtain lifts
//     if (kind === "enter") {
//       try {
//         sessionStorage.removeItem(DASH_ANIM_CACHE_KEY);
//       } catch {
//         /* ignore storage restrictions */
//       }
//     }

//     // Animation and real work run in parallel; 5s ceiling so we can never hang.
//     await Promise.all([
//       mark(v, reduced),
//       Promise.race([Promise.resolve(work()), sleep(5000)]),
//     ]);

//     // Let the destination route paint before we reveal it.
//     await frames(2);
//     await sleep(45);

//     await open(v, reduced);
//   } catch (err) {
//     console.error("[authTransition]", err);
//   } finally {
//     if (v.appRoot) {
//       gsap.set(v.appRoot, { clearProps: "transform,filter,transformOrigin" });
//     }
//     v.root.remove();
//     document.documentElement.style.overflow = prevOverflow;
//     window.dispatchEvent(
//       new CustomEvent("force-hide-nav", { detail: { hidden: false } })
//     );
//     (window as any).__isTransitioning = false;
//     active = false;
//   }
// }

// /** Login → app. `work` should navigate to the destination. */
// export const playSignIn = (work: () => Promise<void> | void) => run("enter", work);

// /** App → login. `work` should log out, then navigate to /login. */
// export const playSignOut = (work: () => Promise<void> | void) => run("exit", work);

/**
 * authTransition — the steward-ledger veil for sign-in / sign-out.
 *
 * Sign-in, in ms (sign-out mirrors it downward):
 *   0–570     chromatic ribbon, then obsidian sheet, sweep up. The stage rides
 *             inside the main sheet, so nothing shows over the uncovered page.
 *   140–810   rules, masthead and headline words arrive.
 *   180–770   Tibeb loom draws itself; progress fills to 80%.
 *   570       work() starts (page is fully covered), in parallel with the beat.
 *   hold      until work + mark beat + destination skeleton are done.
 *   +160      progress completes, label flips.
 *   +690      words leave, sheets continue upward off-screen.
 *
 * Everything is WAAPI. `transform` / `opacity` on HTML elements run off the
 * main thread; stroke-dashoffset (3 shapes), fill-opacity (star), clip-path and
 * transforms on SVG children may not (support varies). They all end by 770 but
 * work() starts at 570, so they overlap its first ~200 ms. Check on a real
 * mid-range phone.
 *
 * If work() throws, the error is rethrown after the veil lifts. If it outlasts
 * workCeiling, the veil lifts without claiming success.
 */

// type Kind = "enter" | "exit";
// type MaybeInert = HTMLElement & { inert?: boolean };

// const DASH_ANIM_CACHE_KEY = "dash5_anim_time"; // Dashboard3's ANIM_CACHE_KEY
// const STYLE_ID = "av-style";

// const INK = "#090d16";
// const WARM_OBSIDIAN = "#0c0a09";
// const OCHRE = "#d97706";
// const VIOLET = "#8b5cf6";
// const EMERALD = "#10b981";

// // Navbar / Dashboard3 curves, plus the drawer curve for the exit sweep.
// const EASE_OUT = "cubic-bezier(0.23, 1, 0.32, 1)";
// const EASE_EDITORIAL = "cubic-bezier(0.16, 1, 0.3, 1)";
// const EASE_DRAWER = "cubic-bezier(0.32, 0.72, 0, 1)";
// const EASE_IN_OUT = "cubic-bezier(0.77, 0, 0.175, 1)";

// const T = {
//   sweep: 620,
//   lag: 150, // obsidian follows the ribbon by this much
//   stageAt: 240,
//   markAt: 280,
//   complete: 260,
//   leave: 660,
//   leaveAt: 180,
//   workCeiling: 5100,
//   readyCeiling: 2100,
// } as const;

// // TibebEmblem geometry from Navbar.tsx (viewBox 0 0 44 44), pre-measured so we
// // never read layout. rect: 4·(26.87 − 2·4) + 2π·4 ≈ 100.61. star: 8·√(4.5² + 8.5²) ≈ 76.94.
// // If the emblem changes, update these two.
// const RECT_LEN = 100.61;
// const STAR_LEN = 76.94;
// const TIBEB_STAR_D =
//   "M22 9L26.5 17.5L35 22L26.5 26.5L22 35L17.5 26.5L9 22L17.5 17.5L22 9Z";

// const RING_R = 72;
// const RING_C = 2 * Math.PI * RING_R;
// const ARC = RING_C * 0.82; // open arc, gap toward the upper right

// let active = false;

// /* ─────────────────────────── helpers ─────────────────────────── */

// const prefersReduced = () =>
//   typeof window !== "undefined" &&
//   window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

// // rAF is paused in hidden tabs, so every frame wait carries a timer fallback.
// const frames = (n = 2) =>
//   Promise.race([
//     new Promise<void>((r) => {
//       const step = (i: number) =>
//         i <= 0 ? r() : requestAnimationFrame(() => step(i - 1));
//       step(n);
//     }),
//     sleep(120),
//   ]);

// const anim = (
//   el: Element,
//   keyframes: Keyframe[] | PropertyIndexedKeyframes,
//   duration: number,
//   opts: { delay?: number; easing?: string } = {}
// ) =>
//   el.animate(keyframes, {
//     duration,
//     delay: opts.delay ?? 0,
//     easing: opts.easing ?? EASE_OUT,
//     fill: "both", // first keyframe holds during the delay, last holds after
//   });

// // Resolves when every animation finishes, or shortly after the latest one
// // should have, so a stalled timeline can never hang the veil.
// function whenDone(anims: Animation[]): Promise<void> {
//   const end = Math.max(
//     0,
//     ...anims.map((a) => Number(a.effect?.getComputedTiming().endTime ?? 0))
//   );
//   return Promise.race([
//     Promise.all(anims.map((a) => a.finished.catch(() => undefined))),
//     sleep(end + 500),
//   ]).then(() => undefined);
// }

// const getAppRoot = (): MaybeInert | null =>
//   (document.querySelector("[data-transition-root]") ||
//     document.getElementById("root") ||
//     document.getElementById("__next")) as MaybeInert | null;

// /* ─────────────────────────── styles ─────────────────────────── */

// const CSS = `
// [data-auth-veil]{
//   --av-ink:#f8fafc;
//   --av-dim:rgba(248,250,252,.56);
//   --av-seam:rgba(248,250,252,.18);
//   --av-primary:hsl(var(--primary));
//   --av-serif:"Newsreader","Noto Serif Ethiopic",ui-serif,Georgia,serif;
//   --av-sans:"Hanken Grotesk","Noto Sans Ethiopic",ui-sans-serif,system-ui,sans-serif;
//   position:fixed;inset:0;z-index:2147483000;
//   overflow:hidden;pointer-events:all;user-select:none;cursor:progress;
//   touch-action:none;overscroll-behavior:none;
//   font-family:var(--av-sans);color:var(--av-ink);
// }

// /* Resting state of every element is the finished frame; animations start from hidden. */
// .av-shade{position:absolute;inset:0;background:#000;opacity:0}
// .av-sheet{position:absolute;inset:0}
// .av-sheet--accent{background:linear-gradient(90deg,${VIOLET},var(--av-primary),${OCHRE})}
// .av-sheet--main{background:var(--av-bg)}

// /* Bowed leading edge. Child of the sheet, so it travels with it; its own scaleY flattens it. */
// .av-cap{position:absolute;left:0;right:0;height:calc(var(--av-cap) + 1px);background:inherit}
// .av-cap--top{bottom:calc(100% - 1px);border-radius:50% 50% 0 0 / 100% 100% 0 0;transform-origin:50% 100%}
// .av-cap--bottom{top:calc(100% - 1px);border-radius:0 0 50% 50% / 0 0 100% 100%;transform-origin:50% 0}

// .av-stage{
//   position:absolute;inset:0;display:flex;flex-direction:column;justify-content:space-between;
//   padding:
//     calc(clamp(1.25rem,3.5vw,2.75rem) + env(safe-area-inset-top,0px))
//     clamp(1.5rem,5vw,4.5rem)
//     calc(clamp(1.25rem,3.5vw,2.75rem) + env(safe-area-inset-bottom,0px));
// }
// .av-grain{
//   position:absolute;inset:0;pointer-events:none;opacity:.045;
//   background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .6 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
// }

// .av-bar{
//   display:flex;align-items:center;justify-content:space-between;gap:1rem;
//   font:500 11.5px/1.2 var(--av-sans);letter-spacing:.12em;text-transform:uppercase;
//   color:var(--av-dim);font-variant-numeric:tabular-nums lining-nums;
// }
// .av-bar--top{padding-bottom:.85rem}
// .av-bar--bot{padding-top:.85rem}
// .av-roman{font:italic 400 15px/1 var(--av-serif);color:var(--av-primary);margin-right:.55rem;letter-spacing:0;text-transform:none}
// .av-amh{font-family:var(--av-serif);letter-spacing:.04em;text-transform:none;font-size:13px}
// /* Stitched rule from Dashboard3 .ops-list; revealed with clip-path so the stitches never squash. */
// .av-rule{height:1px;background:linear-gradient(90deg,var(--av-seam) 50%,transparent 0) 0 0/12px 1px repeat-x}

// .av-center{
//   margin:auto 0;align-self:center;width:100%;max-width:1140px;
//   display:grid;grid-template-columns:1fr;gap:2.25rem;align-items:center;
// }
// @media (min-width:768px){
//   .av-center{grid-template-columns:auto 1fr;gap:clamp(2.75rem,5.5vw,5.25rem)}
// }

// .av-loom{
//   position:relative;display:grid;place-items:center;
//   width:clamp(8.75rem,15vw,11.75rem);height:clamp(8.75rem,15vw,11.75rem);
// }
// .av-loom::before{ /* static glow, no filter */
//   content:"";position:absolute;inset:-18%;border-radius:50%;pointer-events:none;
//   background:radial-gradient(closest-side,hsl(var(--primary) / .18),transparent);
// }
// .av-ring{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
// .av-tibeb{position:relative;width:54%;height:54%;overflow:visible;color:var(--av-primary)}
// .av-t{transform-box:view-box;transform-origin:22px 22px}
// .av-ghost{opacity:.22;transform:scale(1.14)}
// .av-rotor{transform-box:view-box;transform-origin:90px 90px;transform:rotate(-16deg)}

// .av-sub{font:italic 300 clamp(.95rem,.85rem + .35vw,1.15rem)/1.3 var(--av-serif);color:var(--av-primary);margin:0 0 .55rem}
// .av-headline{
//   margin:0;font-family:var(--av-serif);font-weight:300;
//   font-size:clamp(2.25rem,1.25rem + 4vw,4.5rem);line-height:1.04;letter-spacing:-.028em;
//   color:var(--av-ink);text-wrap:balance;
// }
// .av-w{display:inline-block;vertical-align:top;overflow:hidden;padding-bottom:.18em;margin-bottom:-.18em}
// .av-wi{display:inline-block}

// .av-meta{margin-top:1.35rem;display:flex;align-items:center;gap:1.25rem;max-width:26rem}
// .av-track{flex:1;height:2px;border-radius:2px;background:rgba(248,250,252,.1);overflow:hidden}
// .av-fill{display:block;width:100%;height:100%;background:linear-gradient(90deg,${VIOLET},var(--av-primary),${EMERALD})}
// .av-state{
//   min-width:5.75rem;text-align:right;
//   font:500 12px/1 var(--av-sans);letter-spacing:.08em;text-transform:uppercase;color:var(--av-dim);
// }
// `;

// function ensureStyles() {
//   if (document.getElementById(STYLE_ID)) return;
//   const el = document.createElement("style");
//   el.id = STYLE_ID;
//   el.textContent = CSS;
//   document.head.appendChild(el);
// }

// /* ─────────────────────────── build ─────────────────────────── */

// const splitWords = (text: string) =>
//   text
//     .split(" ")
//     .map((w) => `<span class="av-w"><span class="av-wi" data-word>${w}</span></span>`)
//     .join(" ");

// function build(kind: Kind) {
//   const enter = kind === "enter";
//   const dir: "up" | "down" = enter ? "up" : "down";
//   const cap = Math.round(Math.min(120, Math.max(56, window.innerHeight * 0.11)));
//   const leadEdge = dir === "up" ? "top" : "bottom";
//   const trailEdge = dir === "up" ? "bottom" : "top";

//   const roman = enter ? "I." : "IV.";
//   const kicker = enter
//     ? "STEWARD LEDGER · SESSION AUTHORIZED"
//     : "STEWARD LEDGER · SESSION CLOSED";
//   const subtitle = enter
//     ? "The Addis Ababa Field Journal — Direct-to-Family Dispatch"
//     : "Addis Ababa · Securing Steward Session";
//   const headline = enter ? "Entering the steward ledger." : "Closing the steward ledger.";
//   const amharic = enter ? "አማና · ዋና መዝገብ" : "አማና · መውጫ";
//   const stateFrom = enter ? "Authorizing" : "Closing";
//   const stateTo = enter ? "Authorized" : "Closed";

//   const root = document.createElement("div");
//   root.setAttribute("aria-hidden", "true");
//   root.setAttribute("data-auth-veil", kind);
//   root.setAttribute("data-lenis-prevent", "");
//   root.style.setProperty("--av-cap", `${cap}px`);
//   root.style.setProperty("--av-bg", enter ? WARM_OBSIDIAN : INK);

//   const caps = `<i class="av-cap av-cap--top"></i><i class="av-cap av-cap--bottom"></i>`;

//   root.innerHTML = `
//     <div class="av-shade" data-shade></div>

//     <div class="av-sheet av-sheet--accent" data-accent>${caps}</div>

//     <div class="av-sheet av-sheet--main" data-main>
//       ${caps}
//       <div class="av-stage" data-stage>
//         <div class="av-grain"></div>

//         <div>
//           <div class="av-bar av-bar--top" data-bar>
//             <span><em class="av-roman">${roman}</em>${kicker}</span>
//             <span class="av-amh">${amharic}</span>
//           </div>
//           <div class="av-rule" data-rule></div>
//         </div>

//         <div class="av-center">
//           <div class="av-loom">
//             <svg viewBox="0 0 180 180" class="av-ring" aria-hidden="true">
//               <defs>
//                 <linearGradient id="avRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
//                   <stop offset="0%" style="stop-color:${VIOLET}" />
//                   <stop offset="55%" style="stop-color:hsl(var(--primary))" />
//                   <stop offset="100%" style="stop-color:${EMERALD}" />
//                 </linearGradient>
//               </defs>
//               <circle cx="90" cy="90" r="${RING_R}" fill="none" stroke="rgba(248,250,252,0.07)" stroke-width="2" />
//               <g stroke="rgba(248,250,252,0.22)" stroke-width="1">
//                 <line x1="90" y1="10" x2="90" y2="15" />
//                 <line x1="90" y1="165" x2="90" y2="170" />
//                 <line x1="10" y1="90" x2="15" y2="90" />
//                 <line x1="165" y1="90" x2="170" y2="90" />
//               </g>
//               <g class="av-rotor" data-rotor>
//                 <circle data-arc cx="90" cy="90" r="${RING_R}" fill="none"
//                   stroke="url(#avRingGrad)" stroke-width="2.75" stroke-linecap="round"
//                   stroke-dasharray="${ARC} ${RING_C * 2}" />
//               </g>
//             </svg>

//             <svg viewBox="0 0 44 44" fill="none" class="av-tibeb" aria-hidden="true">
//               <g class="av-t av-ghost" data-ghost>
//                 <rect x="22" y="3" width="26.87" height="26.87" rx="4" transform="rotate(45 22 3)"
//                   stroke="${OCHRE}" stroke-width="0.75" stroke-dasharray="3 3" />
//               </g>
//               <g class="av-t" data-diamond>
//                 <rect data-rect x="22" y="3" width="26.87" height="26.87" rx="4" transform="rotate(45 22 3)"
//                   stroke="currentColor" stroke-width="1.5" stroke-opacity="0.48"
//                   stroke-dasharray="${RECT_LEN} ${RECT_LEN * 2}" />
//               </g>
//               <g class="av-t" data-star-g>
//                 <path data-star d="${TIBEB_STAR_D}" stroke="currentColor" stroke-width="1.5"
//                   stroke-linecap="round" stroke-linejoin="round" fill="currentColor" fill-opacity="0.18"
//                   stroke-dasharray="${STAR_LEN} ${STAR_LEN * 2}" />
//               </g>
//               <circle class="av-t" data-core cx="22" cy="22" r="4" fill="currentColor" />
//             </svg>
//           </div>

//           <div>
//             <p class="av-sub" data-sub>${subtitle}</p>
//             <h2 class="av-headline">${splitWords(headline)}</h2>
//             <div class="av-meta">
//               <div class="av-track"><i class="av-fill" data-fill></i></div>
//               <span class="av-state" data-state>${stateFrom}</span>
//             </div>
//           </div>
//         </div>

//         <div>
//           <div class="av-rule" data-rule></div>
//           <div class="av-bar av-bar--bot" data-bar><span>AMANA · ADDIS ABABA · DIRECT AID</span></div>
//         </div>
//       </div>
//     </div>
//   `;

//   const q = <E extends Element = HTMLElement>(s: string) =>
//     root.querySelector(s) as E;
//   const qa = <E extends Element = HTMLElement>(s: string) =>
//     Array.from(root.querySelectorAll<E>(s));
//   const sheet = (el: HTMLElement) => ({
//     el,
//     lead: el.querySelector<HTMLElement>(`.av-cap--${leadEdge}`)!,
//     trail: el.querySelector<HTMLElement>(`.av-cap--${trailEdge}`)!,
//   });

//   return {
//     enter,
//     dir,
//     cap,
//     stateTo,
//     root,
//     shade: q("[data-shade]"),
//     accent: sheet(q("[data-accent]")),
//     main: sheet(q("[data-main]")),
//     stage: q("[data-stage]"),
//     bars: qa("[data-bar]"),
//     rules: qa("[data-rule]"),
//     sub: q("[data-sub]"),
//     words: qa("[data-word]"),
//     fill: q("[data-fill]"),
//     state: q("[data-state]"),
//     arc: q<SVGCircleElement>("[data-arc]"),
//     rotor: q<SVGGElement>("[data-rotor]"),
//     ghost: q<SVGGElement>("[data-ghost]"),
//     diamond: q<SVGGElement>("[data-diamond]"),
//     rect: q<SVGRectElement>("[data-rect]"),
//     starG: q<SVGGElement>("[data-star-g]"),
//     star: q<SVGPathElement>("[data-star]"),
//     core: q<SVGCircleElement>("[data-core]"),
//   };
// }

// type Veil = ReturnType<typeof build>;

// /* ─────────────────────────── phases ─────────────────────────── */

// /** Editorial furniture arriving as the sheet locks in. Not awaited: the mark beat gates the hold. */
// function stageIn(v: Veil) {
//   const d = T.stageAt;
//   const ruleFrom = v.enter ? "inset(0 100% 0 0)" : "inset(0 0 0 100%)";
//   const wordFrom = v.enter ? "translateY(115%)" : "translateY(-115%)";

//   v.rules.forEach((el, i) =>
//     anim(el, { clipPath: [ruleFrom, "inset(0 0 0 0)"] }, 560, {
//       delay: d + i * 50,
//       easing: EASE_EDITORIAL,
//     })
//   );
//   v.bars.forEach((el, i) =>
//     anim(
//       el,
//       { opacity: [0, 1], transform: ["translateY(6px)", "translateY(0px)"] },
//       320,
//       { delay: d + 20 + i * 40 }
//     )
//   );
//   anim(
//     v.sub,
//     { opacity: [0, 1], transform: ["translateY(10px)", "translateY(0px)"] },
//     420,
//     { delay: d + 20, easing: EASE_EDITORIAL }
//   );
//   v.words.forEach((w, i) =>
//     anim(w, { transform: [wordFrom, "translateY(0%)"] }, 480, {
//       delay: d + 40 + i * 50,
//       easing: EASE_EDITORIAL,
//     })
//   );
// }

// /** Sign-in: the loom weaves itself. Progress fills to 80% (the last 20% is reserved for real readiness). */
// function markEnter(v: Veil) {
//   const d = T.markAt;
//   return [
//     anim(v.arc, { strokeDashoffset: [ARC, 0] }, 520, { delay: d, easing: EASE_EDITORIAL }),
//     anim(v.rotor, { transform: ["rotate(-68deg)", "rotate(-16deg)"] }, 560, {
//       delay: d,
//       easing: EASE_EDITORIAL,
//     }),
//     anim(v.rect, { strokeDashoffset: [RECT_LEN, 0] }, 460, { delay: d }),
//     anim(v.diamond, { transform: ["rotate(-45deg) scale(0.88)", "rotate(0deg) scale(1)"] }, 520, {
//       delay: d,
//     }),
//     anim(
//       v.ghost,
//       { opacity: [0, 0.22], transform: ["rotate(45deg) scale(1.24)", "rotate(0deg) scale(1.14)"] },
//       560,
//       { delay: d }
//     ),
//     anim(v.star, { strokeDashoffset: [STAR_LEN, 0] }, 440, { delay: d + 70 }),
//     anim(v.star, { fillOpacity: [0, 0.18] }, 220, { delay: d + 300 }),
//     anim(v.starG, { transform: ["rotate(-22.5deg) scale(0.9)", "rotate(0deg) scale(1)"] }, 480, {
//       delay: d + 70,
//     }),
//     anim(
//       v.core,
//       [
//         { transform: "scale(0.6)", opacity: 0 },
//         { transform: "scale(1.12)", opacity: 1, offset: 0.6 },
//         { transform: "scale(1)", opacity: 1 },
//       ],
//       360,
//       { delay: d + 230 }
//     ),
//     anim(v.fill, { clipPath: ["inset(0 100% 0 0)", "inset(0 20% 0 0)"] }, 560, { delay: d }),
//   ];
// }

// /** Sign-out: the loom un-weaves. Same Navbar hover direction (+45°). */
// function markExit(v: Veil) {
//   const d = T.markAt;
//   const e = { easing: EASE_IN_OUT };
//   return [
//     anim(v.core, [{ transform: "scale(1)", opacity: 1 }, { transform: "scale(0.6)", opacity: 0 }], 220, {
//       delay: d,
//     }),
//     anim(v.star, { fillOpacity: [0.18, 0] }, 180, { delay: d }),
//     anim(v.star, { strokeDashoffset: [0, STAR_LEN] }, 440, { delay: d + 80, ...e }),
//     anim(v.starG, { transform: ["rotate(0deg) scale(1)", "rotate(22.5deg) scale(0.88)"] }, 480, {
//       delay: d + 80,
//       ...e,
//     }),
//     anim(v.rect, { strokeDashoffset: [0, RECT_LEN] }, 460, { delay: d + 100, ...e }),
//     anim(v.diamond, { transform: ["rotate(0deg) scale(1)", "rotate(45deg) scale(0.88)"] }, 520, {
//       delay: d + 60,
//       ...e,
//     }),
//     anim(
//       v.ghost,
//       { opacity: [0.22, 0], transform: ["rotate(0deg) scale(1.14)", "rotate(-45deg) scale(1.24)"] },
//       520,
//       { delay: d + 60, ...e }
//     ),
//     anim(v.arc, { strokeDashoffset: [0, ARC] }, 500, { delay: d + 40, ...e }),
//     anim(v.rotor, { transform: ["rotate(-16deg)", "rotate(-95deg)"] }, 540, { delay: d + 40, ...e }),
//     anim(v.fill, { clipPath: ["inset(0 100% 0 0)", "inset(0 20% 0 0)"] }, 560, { delay: d }),
//   ];
// }

// /** Sheets sweep in. Resolves `covered` when the page is hidden, `marked` when the loom beat ends. */
// function cover(v: Veil, reduced: boolean) {
//   if (reduced) {
//     return {
//       covered: whenDone([anim(v.root, { opacity: [0, 1] }, 160, { easing: "ease-out" })]),
//       marked: sleep(200),
//     };
//   }

//   const from =
//     v.dir === "up"
//       ? `translateY(calc(100% + ${v.cap}px))`
//       : `translateY(calc(-100% - ${v.cap}px))`;
//   const sweep = [{ transform: from }, { transform: "translateY(0px)" }];
//   const flatten = [{ transform: "scaleY(1)" }, { transform: "scaleY(0)" }];
//   const lead = { easing: EASE_OUT };
//   const follow = { easing: EASE_OUT, delay: T.lag };

//   const swept = [
//     anim(v.accent.el, sweep, T.sweep, lead),
//     anim(v.accent.lead, flatten, T.sweep, lead),
//     anim(v.main.el, sweep, T.sweep, follow),
//     anim(v.main.lead, flatten, T.sweep, follow),
//     anim(v.shade, { opacity: [0, 0.5] }, T.sweep, lead),
//   ];

//   stageIn(v);
//   return {
//     covered: whenDone(swept),
//     marked: whenDone(v.enter ? markEnter(v) : markExit(v)),
//   };
// }

// /** Destination is "ready" once its route has mounted and no skeleton (`role=status` + `aria-busy`) is left. */
// async function viewReady() {
//   await frames(2);
//   const t0 = performance.now();
//   while (
//     document.querySelector('[role="status"][aria-busy="true"]') &&
//     performance.now() - t0 < T.readyCeiling
//   ) {
//     await frames(1);
//   }
// }

// function complete(v: Veil, reduced: boolean, ok = true) {
//   // Never claim success the work didn't earn; on failure/timeout the veil just lifts.
//   if (ok) v.state.textContent = v.stateTo;
//   if (reduced || !ok) return Promise.resolve();
//   return whenDone([
//     anim(v.fill, { clipPath: ["inset(0 20% 0 0)", "inset(0 0% 0 0)"] }, T.complete),
//   ]);
// }

// /** Words slip out through the far side of their masks, then the sheets keep going in the same direction. */
// function uncover(v: Veil, reduced: boolean) {
//   if (reduced) {
//     return whenDone([anim(v.root, { opacity: [1, 0] }, 160, { easing: "ease-out" })]);
//   }

//   const away =
//     v.dir === "up"
//       ? `translateY(calc(-100% - ${v.cap}px))`
//       : `translateY(calc(100% + ${v.cap}px))`;
//   const leave = [{ transform: "translateY(0px)" }, { transform: away }];
//   const sag = [
//     { transform: "scaleY(0)" },
//     { transform: "scaleY(1)", offset: 0.25 },
//     { transform: "scaleY(0.55)" },
//   ];
//   const wordOut = v.dir === "up" ? "translateY(-115%)" : "translateY(115%)";
//   const at = T.leaveAt;
//   const main = { easing: EASE_DRAWER, delay: at };
//   const accent = { easing: EASE_DRAWER, delay: at + T.lag };

//   return whenDone([
//     ...v.words.map((w, i) =>
//       anim(w, [{ transform: "translateY(0%)" }, { transform: wordOut }], 300, { delay: i * 30 })
//     ),
//     anim(v.stage, { opacity: [1, 0] }, 240, { delay: 60 }),
//     anim(v.main.el, leave, T.leave, main),
//     anim(v.main.trail, sag, T.leave, { delay: at }),
//     anim(v.accent.el, leave, T.leave, accent),
//     anim(v.accent.trail, sag, T.leave, { delay: at + T.lag }),
//     anim(v.shade, { opacity: [0.5, 0] }, T.leave, { delay: at }),
//   ]);
// }

// /* ─────────────────────────── orchestration ─────────────────────────── */

// /** Visually hidden live region. The veil is aria-hidden and the app is inert, so this is all a screen reader gets. */
// function announce(text: string) {
//   const el = document.createElement("div");
//   el.setAttribute("role", "status");
//   el.style.cssText =
//     "position:fixed;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap";
//   document.body.appendChild(el);
//   setTimeout(() => (el.textContent = text), 50); // text added after insertion so it is announced
//   return el;
// }

// async function run(kind: Kind, work: () => Promise<void> | void) {
//   // Re-entrancy guard: never stack veils, just do the work.
//   if (active) {
//     await work();
//     return;
//   }
//   active = true;
//   (window as any).__isTransitioning = true; // keeps AuthRedirectRouteDashboard from bouncing us

//   const reduced = prefersReduced();
//   const app = getAppRoot();
//   const wasInert = Boolean(app?.inert);
//   if (app) app.inert = true; // keyboard can't reach the page behind the veil
//   const live = announce(kind === "enter" ? "Signing in" : "Signing out");

//   // Coordinate with Navbar.tsx's force-hide-nav listener so the masthead stays tucked
//   window.dispatchEvent(
//     new CustomEvent("force-hide-nav", { detail: { hidden: true } })
//   );

//   // One object, because TS can't see writes to plain `let`s made inside closures.
//   const st = {
//     pending: undefined as Promise<void> | undefined, // work(); never rejects
//     failed: false,
//     error: undefined as unknown,
//     timedOut: false,
//   };
//   const runWork = () =>
//     (st.pending = Promise.resolve()
//       .then(work)
//       .catch((error: unknown) => {
//         st.failed = true;
//         st.error = error;
//       }));

//   let v: Veil | undefined;

//   try {
//     ensureStyles();
//     v = build(kind);
//     // Lenis scrolls programmatically, so overflow:hidden never stopped it. Block the input instead.
//     const block = (e: Event) => e.preventDefault();
//     v.root.addEventListener("wheel", block, { passive: false });
//     v.root.addEventListener("touchmove", block, { passive: false });
//     document.body.appendChild(v.root);

//     const { covered, marked } = cover(v, reduced);
//     await covered;

//     // Dashboard3's 5-minute entrance cache: clear before it mounts so its words
//     // and retention ring animate fresh as the sheet lifts.
//     if (kind === "enter") {
//       try {
//         sessionStorage.removeItem(DASH_ANIM_CACHE_KEY);
//       } catch {
//         /* ignore storage restrictions */
//       }
//     }

//     // Real work starts once the page is hidden, in parallel with the mark beat.
//     // The ceiling only stops the veil hanging; it is not success.
//     st.timedOut = await Promise.race([
//       runWork().then(() => false),
//       sleep(T.workCeiling).then(() => true),
//     ]);
//     await marked;

//     const ok = !st.failed && !st.timedOut;
//     if (ok) await viewReady();
//     await complete(v, reduced, ok);
//     await uncover(v, reduced);
//   } catch (err) {
//     console.error("[authTransition]", err);
//     // The veil is decoration; if it broke before the real work ran, still do the work.
//     if (!st.pending) {
//       try {
//         await work();
//       } catch (error) {
//         st.failed = true;
//         st.error = error;
//       }
//     }
//   } finally {
//     v?.root.remove();
//     live.remove();
//     if (app) app.inert = wasInert;
//     window.dispatchEvent(
//       new CustomEvent("force-hide-nav", { detail: { hidden: false } })
//     );
//     // If we stopped waiting, keep the redirect guard quiet until work() really settles.
//     const release = () => {
//       (window as any).__isTransitioning = false;
//       active = false;
//     };
//     if (st.timedOut && st.pending) void st.pending.then(release);
//     else release();
//   }

//   if (st.failed) throw st.error;
// }

// /** Login → app. `work` should navigate to the destination. */
// export const playSignIn = (work: () => Promise<void> | void) => run("enter", work);

// /** App → login. `work` should log out, then navigate to /login. */
// export const playSignOut = (work: () => Promise<void> | void) => run("exit", work);

// type Kind = "enter" | "exit";
// type MaybeInert = HTMLElement & { inert?: boolean };

// const DASH_ANIM_CACHE_KEY = "dash5_anim_time"; // Dashboard3's ANIM_CACHE_KEY
// const STYLE_ID = "av-style-v2";

// // Archival monochrome palette — zero rainbow gradients
// const WARM_OBSIDIAN = "#0b0a09";
// const DEEP_INK = "#080b11";
// const BONE = "#f4f1ea";

// // Studio easing curves
// const EASE_SWEEP = "cubic-bezier(0.76, 0, 0.24, 1)";    // Symmetric high-tension curtain wipe
// const EASE_EDITORIAL = "cubic-bezier(0.16, 1, 0.3, 1)"; // Dashboard3 / Navbar editorial settle
// const EASE_TIBEB = "cubic-bezier(0.23, 1, 0.32, 1)";    // Navbar TibebEmblem 45deg snap

// const T = {
//   sweep: 580,       // Curtain wipe duration
//   lag: 55,          // Tight 55ms archival vellum lead (not a 150ms gap)
//   stageAt: 190,     // Stage elements begin drawing as curtain crosses viewport equator
//   markAt: 220,      // Tibeb loom weave start
//   complete: 320,    // Mechanical lock climax once route + data are ready
//   leave: 620,       // Curtain exit wipe
//   leaveAt: 90,      // Brief beat after lock climax before curtain parts
//   workCeiling: 5100,
//   readyCeiling: 2100,
// } as const;

// // TibebEmblem geometry from Navbar.tsx (viewBox 0 0 44 44), pre-measured so we
// // never read layout. rect: 4*(26.87 - 2*4) + 2*pi*4 ≈ 100.61. star: 8*sqrt(4.5^2 + 8.5^2) ≈ 76.94.
// const RECT_LEN = 100.61;
// const STAR_LEN = 76.94;
// const TIBEB_STAR_D =
//   "M22 9L26.5 17.5L35 22L26.5 26.5L22 35L17.5 26.5L9 22L17.5 17.5L22 9Z";

// const RING_R = 68;
// const RING_C = 2 * Math.PI * RING_R;
// const ARC = RING_C * 0.82; // Dashboard3 signature 82% open arc

// let active = false;

// /* ─────────────────────────── helpers ─────────────────────────── */

// const prefersReduced = () =>
//   typeof window !== "undefined" &&
//   window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

// // rAF is paused in hidden tabs, so every frame wait carries a timer fallback.
// const frames = (n = 2) =>
//   Promise.race([
//     new Promise<void>((r) => {
//       const step = (i: number) =>
//         i <= 0 ? r() : requestAnimationFrame(() => step(i - 1));
//       step(n);
//     }),
//     sleep(120),
//   ]);

// const anim = (
//   el: Element,
//   keyframes: Keyframe[] | PropertyIndexedKeyframes,
//   duration: number,
//   opts: { delay?: number; easing?: string } = {}
// ) =>
//   el.animate(keyframes, {
//     duration,
//     delay: opts.delay ?? 0,
//     easing: opts.easing ?? EASE_TIBEB,
//     fill: "both",
//   });

// function whenDone(anims: Animation[]): Promise<void> {
//   const end = Math.max(
//     0,
//     ...anims.map((a) => Number(a.effect?.getComputedTiming().endTime ?? 0))
//   );
//   return Promise.race([
//     Promise.all(anims.map((a) => a.finished.catch(() => undefined))),
//     sleep(end + 500),
//   ]).then(() => undefined);
// }

// const getAppRoot = (): MaybeInert | null =>
//   (document.querySelector("[data-transition-root]") ||
//     document.getElementById("root") ||
//     document.getElementById("__next")) as MaybeInert | null;

// /* ─────────────────────────── styles ─────────────────────────── */

// const CSS = `
// [data-auth-veil]{
//   --av-ink:${BONE};
//   --av-dim:rgba(244,241,234,.52);
//   --av-muted:rgba(244,241,234,.28);
//   --av-seam:rgba(244,241,234,.14);
//   --av-primary:hsl(var(--primary));
//   --av-serif:"Newsreader","Noto Serif Ethiopic",ui-serif,Georgia,serif;
//   --av-sans:"Hanken Grotesk","Noto Sans Ethiopic",ui-sans-serif,system-ui,sans-serif;
//   position:fixed;inset:0;z-index:2147483000;
//   overflow:hidden;pointer-events:all;user-select:none;cursor:progress;
//   touch-action:none;overscroll-behavior:none;
//   font-family:var(--av-sans);color:var(--av-ink);
// }

// .av-shade{position:absolute;inset:0;background:#000;opacity:0}
// .av-sheet{position:absolute;inset:0;will-change:transform}

// /* Archival vellum pre-veil: subtle bone tint with a 1px primary specular thread, zero RGB rainbow */
// .av-sheet--vellum{
//   background:linear-gradient(180deg,hsl(var(--primary) / .14),rgba(244,241,234,.05));
//   border-top:1px solid hsl(var(--primary) / .42);
//   border-bottom:1px solid hsl(var(--primary) / .42);
// }
// .av-sheet--main{background:var(--av-bg)}

// /* Bowed membrane edge. Travels with the sheet while its own scaleY bows/flattens. */
// .av-cap{position:absolute;left:-2%;right:-2%;height:calc(var(--av-cap) + 1px);background:inherit}
// .av-cap--top{bottom:calc(100% - 1px);border-radius:50% 50% 0 0 / 100% 100% 0 0;transform-origin:50% 100%}
// .av-cap--bottom{top:calc(100% - 1px);border-radius:0 0 50% 50% / 0 0 100% 100%;transform-origin:50% 0}

// /* Fixed in viewport space (never dragged with the sheet); revealed via synchronized clip-path wipe */
// .av-stage{
//   position:absolute;inset:0;
//   display:flex;flex-direction:column;justify-content:space-between;
//   padding:
//     calc(clamp(1.25rem,3.2vw,2.5rem) + env(safe-area-inset-top,0px))
//     clamp(1.5rem,4.5vw,4rem)
//     calc(clamp(1.25rem,3.2vw,2.5rem) + env(safe-area-inset-bottom,0px));
//   will-change:clip-path;
// }

// /* 35mm paper grain matching Dashboard3 .ops::before */
// .av-grain{
//   position:absolute;inset:0;pointer-events:none;opacity:.05;
//   background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .6 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
// }

// /* Top & bottom editorial masthead bars */
// .av-bar{
//   position:relative;z-index:2;
//   display:flex;align-items:center;justify-content:space-between;gap:1rem;
//   font:500 11px/1.2 var(--av-sans);letter-spacing:.16em;text-transform:uppercase;
//   color:var(--av-dim);font-variant-numeric:tabular-nums lining-nums;
// }
// .av-bar--top{padding-bottom:.85rem}
// .av-bar--bot{padding-top:.85rem}
// .av-roman{
//   font:italic 400 14px/1 var(--av-serif);color:var(--av-primary);
//   margin-right:.5rem;letter-spacing:0;text-transform:none;
// }
// .av-amh{
//   font-family:var(--av-serif);letter-spacing:.04em;
//   text-transform:none;font-size:12.5px;color:var(--av-ink);opacity:.78;
// }

// /* Stitched 12px horizontal rule from Dashboard3 .ops-list */
// .av-rule{
//   position:relative;z-index:2;height:1px;
//   background:linear-gradient(90deg,var(--av-seam) 50%,transparent 0) 0 0/12px 1px repeat-x;
// }

// /* Central Optical Seal & Crosshair Axis */
// .av-axis{
//   position:relative;z-index:2;margin:auto;
//   display:flex;flex-direction:column;align-items:center;justify-content:center;
//   width:100%;max-width:680px;
// }

// /* Horizontal stitched axis intersecting the emblem */
// .av-cross-h{
//   position:absolute;top:calc(50% - 2.35rem);left:0;right:0;height:1px;pointer-events:none;
//   background:linear-gradient(90deg,var(--av-seam) 50%,transparent 0) 0 0/12px 1px repeat-x;
//   mask-image:radial-gradient(circle 5.75rem at 50% 50%,transparent 98%,#000 100%);
//   -webkit-mask-image:radial-gradient(circle 5.75rem at 50% 50%,transparent 98%,#000 100%);
// }

// .av-loom{
//   position:relative;display:grid;place-items:center;
//   width:clamp(8.25rem,13vw,10.25rem);height:clamp(8.25rem,13vw,10.25rem);
// }
// .av-ring{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
// .av-tibeb{position:relative;width:50%;height:50%;overflow:visible;color:var(--av-ink)}
// .av-t{transform-box:view-box;transform-origin:22px 22px}
// .av-ghost{opacity:.22;transform:scale(1.18)}
// .av-rotor{transform-box:view-box;transform-origin:90px 90px;transform:rotate(-16deg)}

// /* Restrained editorial caption block below the seal (never fights Dashboard3's 4.75rem hero) */
// .av-caption{
//   margin-top:1.75rem;display:flex;flex-direction:column;align-items:center;text-align:center;
// }
// .av-mask{display:inline-block;overflow:hidden;vertical-align:bottom;padding-bottom:.12em;margin-bottom:-.12em}
// .av-line{display:inline-block;will-change:transform}

// .av-chapter{
//   margin:0;font:italic 300 clamp(1.15rem,1rem + .55vw,1.45rem)/1.25 var(--av-serif);
//   letter-spacing:-.01em;color:var(--av-ink);
// }

// /* Status flipper + razor-thin monochrome progress thread */
// .av-telemetry{
//   margin-top:.85rem;display:flex;align-items:center;gap:.85rem;
// }
// .av-track{
//   width:3.5rem;height:1px;background:var(--av-seam);overflow:hidden;position:relative;
// }
// .av-fill{
//   display:block;width:100%;height:100%;background:var(--av-primary);
// }
// .av-status-wrap{
//   position:relative;height:14px;overflow:hidden;
//   font:500 10.5px/14px var(--av-sans);letter-spacing:.2em;text-transform:uppercase;
//   color:var(--av-dim);font-variant-numeric:tabular-nums;
// }
// .av-status-rail{
//   display:flex;flex-direction:column;will-change:transform;
// }
// .av-status-rail > span{height:14px;display:block}
// .av-status-rail > span:last-child{color:var(--av-primary)}
// `;

// function ensureStyles() {
//   if (document.getElementById(STYLE_ID)) return;
//   const el = document.createElement("style");
//   el.id = STYLE_ID;
//   el.textContent = CSS;
//   document.head.appendChild(el);
// }

// /* ─────────────────────────── build ─────────────────────────── */

// function build(kind: Kind) {
//   const enter = kind === "enter";
//   const dir: "up" | "down" = enter ? "up" : "down";
//   const cap = Math.round(Math.min(96, Math.max(44, window.innerHeight * 0.085)));
//   const leadEdge = dir === "up" ? "top" : "bottom";
//   const trailEdge = dir === "up" ? "bottom" : "top";

//   const roman = enter ? "I." : "IV.";
//   const kicker = enter
//     ? "STEWARD LEDGER · DISPATCH"
//     : "STEWARD LEDGER · ARCHIVE";
//   const chapter = enter
//     ? "The Addis Ababa Field Journal"
//     : "Closing the Steward Ledger";
//   const amharic = enter ? "አማና · ዋና መዝገብ" : "አማና · መውጫ";
//   const stateFrom = enter ? "Authorizing" : "Securing";
//   const stateTo = enter ? "Authorized" : "Secured";

//   const root = document.createElement("div");
//   root.setAttribute("aria-hidden", "true");
//   root.setAttribute("data-auth-veil", kind);
//   root.setAttribute("data-lenis-prevent", "");
//   root.style.setProperty("--av-cap", `${cap}px`);
//   root.style.setProperty("--av-bg", enter ? WARM_OBSIDIAN : DEEP_INK);

//   const caps = `<i class="av-cap av-cap--top"></i><i class="av-cap av-cap--bottom"></i>`;

//   root.innerHTML = `
//     <div class="av-shade" data-shade></div>

//     <!-- Sheet 1: Archival Vellum Pre-Veil -->
//     <div class="av-sheet av-sheet--vellum" data-vellum>${caps}</div>

//     <!-- Sheet 2: Warm Obsidian Monolith -->
//     <div class="av-sheet av-sheet--main" data-main>${caps}</div>

//     <!-- Stationary Optical Stage (revealed in-place by synchronized clip-path wipe) -->
//     <div class="av-stage" data-stage>
//       <div class="av-grain"></div>

//       <div>
//         <div class="av-bar av-bar--top" data-bar>
//           <span><em class="av-roman">${roman}</em>${kicker}</span>
//           <span class="av-amh">${amharic}</span>
//         </div>
//         <div class="av-rule" data-rule></div>
//       </div>

//       <div class="av-axis">
//         <div class="av-cross-h" data-cross></div>

//         <div class="av-loom" data-loom>
//           <!-- Precision Architectural Ring -->
//           <svg viewBox="0 0 180 180" class="av-ring" aria-hidden="true">
//             <circle cx="90" cy="90" r="${RING_R}" fill="none" stroke="rgba(244,241,234,0.08)" stroke-width="1" />
//             <g stroke="rgba(244,241,234,0.28)" stroke-width="1">
//               <line x1="90" y1="14" x2="90" y2="19" />
//               <line x1="90" y1="161" x2="90" y2="166" />
//               <line x1="14" y1="90" x2="19" y2="90" />
//               <line x1="161" y1="90" x2="166" y2="90" />
//             </g>
//             <g class="av-rotor" data-rotor>
//               <circle data-arc cx="90" cy="90" r="${RING_R}" fill="none"
//                 stroke="hsl(var(--primary))" stroke-width="1.5" stroke-linecap="round"
//                 stroke-dasharray="${ARC} ${RING_C * 2}" />
//             </g>
//           </svg>

//           <!-- Exact TibebEmblem from Navbar.tsx (viewBox 0 0 44 44) -->
//           <svg viewBox="0 0 44 44" fill="none" class="av-tibeb" aria-hidden="true">
//             <g class="av-t av-ghost" data-ghost>
//               <rect x="22" y="3" width="26.87" height="26.87" rx="4" transform="rotate(45 22 3)"
//                 stroke="rgba(244,241,234,0.45)" stroke-width="0.6" stroke-dasharray="2.5 2.5" />
//             </g>
//             <g class="av-t" data-diamond>
//               <rect data-rect x="22" y="3" width="26.87" height="26.87" rx="4" transform="rotate(45 22 3)"
//                 stroke="currentColor" stroke-width="1.25" stroke-opacity="0.55"
//                 stroke-dasharray="${RECT_LEN} ${RECT_LEN * 2}" />
//             </g>
//             <g class="av-t" data-star-g>
//               <path data-star d="${TIBEB_STAR_D}" stroke="hsl(var(--primary))" stroke-width="1.35"
//                 stroke-linecap="round" stroke-linejoin="round" fill="hsl(var(--primary))" fill-opacity="0.16"
//                 stroke-dasharray="${STAR_LEN} ${STAR_LEN * 2}" />
//             </g>
//             <circle class="av-t" data-core cx="22" cy="22" r="3.75" fill="hsl(var(--primary))" />
//           </svg>
//         </div>

//         <div class="av-caption">
//           <p class="av-chapter">
//             <span class="av-mask"><span class="av-line" data-chapter>${chapter}</span></span>
//           </p>
//           <div class="av-telemetry" data-telemetry>
//             <div class="av-track"><i class="av-fill" data-fill></i></div>
//             <div class="av-status-wrap">
//               <div class="av-status-rail" data-status-rail>
//                 <span>${stateFrom}</span>
//                 <span>${stateTo}</span>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>

//       <div>
//         <div class="av-rule" data-rule></div>
//         <div class="av-bar av-bar--bot" data-bar>
//           <span>AMANA · ADDIS ABABA · DIRECT AID</span>
//           <span>9.03° N · 38.74° E</span>
//         </div>
//       </div>
//     </div>
//   `;

//   const q = <E extends Element = HTMLElement>(s: string) =>
//     root.querySelector(s) as E;
//   const qa = <E extends Element = HTMLElement>(s: string) =>
//     Array.from(root.querySelectorAll<E>(s));
//   const sheet = (el: HTMLElement) => ({
//     el,
//     lead: el.querySelector<HTMLElement>(`.av-cap--${leadEdge}`)!,
//     trail: el.querySelector<HTMLElement>(`.av-cap--${trailEdge}`)!,
//   });

//   return {
//     enter,
//     dir,
//     cap,
//     root,
//     shade: q("[data-shade]"),
//     vellum: sheet(q("[data-vellum]")),
//     main: sheet(q("[data-main]")),
//     stage: q("[data-stage]"),
//     bars: qa("[data-bar]"),
//     rules: qa("[data-rule]"),
//     cross: q("[data-cross]"),
//     loom: q("[data-loom]"),
//     chapter: q("[data-chapter]"),
//     telemetry: q("[data-telemetry]"),
//     fill: q("[data-fill]"),
//     statusRail: q("[data-status-rail]"),
//     arc: q<SVGCircleElement>("[data-arc]"),
//     rotor: q<SVGGElement>("[data-rotor]"),
//     ghost: q<SVGGElement>("[data-ghost]"),
//     diamond: q<SVGGElement>("[data-diamond]"),
//     rect: q<SVGRectElement>("[data-rect]"),
//     starG: q<SVGGElement>("[data-star-g]"),
//     star: q<SVGPathElement>("[data-star]"),
//     core: q<SVGCircleElement>("[data-core]"),
//   };
// }

// type Veil = ReturnType<typeof build>;

// /* ─────────────────────────── phases ─────────────────────────── */

// /**
//  * Stationary stage furniture reveals as the curtain crosses the viewport equator.
//  */
// function stageIn(v: Veil) {
//   const d = T.stageAt;
//   const lineFrom = v.enter ? "translateY(115%)" : "translateY(-115%)";

//   // Top & bottom rules draw outward from center
//   v.rules.forEach((el, i) =>
//     anim(
//       el,
//       { clipPath: ["inset(0 50% 0 50%)", "inset(0 0% 0 0%)"] },
//       540,
//       { delay: d + i * 40, easing: EASE_EDITORIAL }
//     )
//   );

//   // Horizontal crosshair axis draws inward toward the Tibeb seal
//   anim(
//     v.cross,
//     { clipPath: ["inset(0 50% 0 50%)", "inset(0 0% 0 0%)"], opacity: [0, 1] },
//     580,
//     { delay: d + 40, easing: EASE_EDITORIAL }
//   );

//   v.bars.forEach((el, i) =>
//     anim(
//       el,
//       { opacity: [0, 1], transform: ["translateY(5px)", "translateY(0px)"] },
//       340,
//       { delay: d + 30 + i * 35, easing: EASE_EDITORIAL }
//     )
//   );

//   anim(
//     v.chapter,
//     { transform: [lineFrom, "translateY(0%)"] },
//     500,
//     { delay: d + 50, easing: EASE_EDITORIAL }
//   );

//   anim(
//     v.telemetry,
//     { opacity: [0, 1], transform: ["translateY(6px)", "translateY(0px)"] },
//     380,
//     { delay: d + 90, easing: EASE_EDITORIAL }
//   );
// }

// /** Sign-in: the Tibeb loom weaves itself into alignment. */
// function markEnter(v: Veil) {
//   const d = T.markAt;
//   return [
//     anim(v.arc, { strokeDashoffset: [ARC, 0] }, 540, {
//       delay: d,
//       easing: EASE_EDITORIAL,
//     }),
//     anim(v.rotor, { transform: ["rotate(-76deg)", "rotate(-16deg)"] }, 580, {
//       delay: d,
//       easing: EASE_EDITORIAL,
//     }),
//     anim(v.rect, { strokeDashoffset: [RECT_LEN, 0] }, 480, {
//       delay: d,
//       easing: EASE_TIBEB,
//     }),
//     anim(
//       v.diamond,
//       { transform: ["rotate(-45deg) scale(0.86)", "rotate(0deg) scale(1)"] },
//       540,
//       { delay: d, easing: EASE_TIBEB }
//     ),
//     anim(
//       v.ghost,
//       {
//         opacity: [0, 0.22],
//         transform: ["rotate(45deg) scale(1.28)", "rotate(0deg) scale(1.18)"],
//       },
//       580,
//       { delay: d, easing: EASE_TIBEB }
//     ),
//     anim(v.star, { strokeDashoffset: [STAR_LEN, 0] }, 460, {
//       delay: d + 65,
//       easing: EASE_TIBEB,
//     }),
//     anim(v.star, { fillOpacity: [0, 0.16] }, 240, { delay: d + 290 }),
//     anim(
//       v.starG,
//       { transform: ["rotate(-22.5deg) scale(0.88)", "rotate(0deg) scale(1)"] },
//       500,
//       { delay: d + 65, easing: EASE_TIBEB }
//     ),
//     anim(
//       v.core,
//       [
//         { transform: "scale(0)", opacity: 0 },
//         { transform: "scale(1.18)", opacity: 1, offset: 0.65 },
//         { transform: "scale(1)", opacity: 1 },
//       ],
//       360,
//       { delay: d + 220, easing: EASE_TIBEB }
//     ),
//     anim(
//       v.fill,
//       { clipPath: ["inset(0 100% 0 0)", "inset(0 22% 0 0)"] },
//       540,
//       { delay: d, easing: EASE_EDITORIAL }
//     ),
//   ];
// }

// /** Sign-out: the loom un-threads. */
// function markExit(v: Veil) {
//   const d = T.markAt;
//   return [
//     anim(
//       v.core,
//       [
//         { transform: "scale(1)", opacity: 1 },
//         { transform: "scale(0.4)", opacity: 0 },
//       ],
//       240,
//       { delay: d + 180, easing: EASE_SWEEP }
//     ),
//     anim(v.star, { fillOpacity: [0.16, 0] }, 200, { delay: d + 40 }),
//     anim(v.star, { strokeDashoffset: [0, STAR_LEN * 0.65] }, 460, {
//       delay: d + 60,
//       easing: EASE_EDITORIAL,
//     }),
//     anim(
//       v.starG,
//       { transform: ["rotate(0deg) scale(1)", "rotate(22.5deg) scale(0.92)"] },
//       500,
//       { delay: d + 60, easing: EASE_EDITORIAL }
//     ),
//     anim(v.rect, { strokeDashoffset: [0, RECT_LEN * 0.65] }, 480, {
//       delay: d + 80,
//       easing: EASE_EDITORIAL,
//     }),
//     anim(
//       v.diamond,
//       { transform: ["rotate(0deg) scale(1)", "rotate(45deg) scale(0.92)"] },
//       520,
//       { delay: d + 40, easing: EASE_EDITORIAL }
//     ),
//     anim(
//       v.ghost,
//       {
//         opacity: [0.22, 0.08],
//         transform: ["rotate(0deg) scale(1.18)", "rotate(-45deg) scale(1.26)"],
//       },
//       520,
//       { delay: d + 40, easing: EASE_EDITORIAL }
//     ),
//     anim(v.arc, { strokeDashoffset: [0, ARC * 0.75] }, 500, {
//       delay: d + 30,
//       easing: EASE_EDITORIAL,
//     }),
//     anim(v.rotor, { transform: ["rotate(-16deg)", "rotate(-88deg)"] }, 540, {
//       delay: d + 30,
//       easing: EASE_EDITORIAL,
//     }),
//     anim(
//       v.fill,
//       { clipPath: ["inset(0 100% 0 0)", "inset(0 22% 0 0)"] },
//       540,
//       { delay: d, easing: EASE_EDITORIAL }
//     ),
//   ];
// }

// /**
//  * PHASE 1: COVER
//  * - Pushes live `app` root into Z-depth (`scale(0.968)`).
//  * - Sweeps vellum lead + obsidian sheet with mid-sweep bow peak.
//  * - Wipes the stationary `.av-stage` into view via synchronized `clip-path`.
//  */
// function cover(v: Veil, app: HTMLElement | null, reduced: boolean) {
//   if (reduced) {
//     return {
//       covered: whenDone([
//         anim(v.root, { opacity: [0, 1] }, 160, { easing: "ease-out" }),
//       ]),
//       marked: sleep(200),
//     };
//   }

//   const from =
//     v.dir === "up"
//       ? `translateY(calc(100% + ${v.cap}px))`
//       : `translateY(calc(-100% - ${v.cap}px))`;
//   const sweep = [{ transform: from }, { transform: "translateY(0px)" }];

//   // Bow peaks at mid-velocity (offset 0.45) and snaps flat (scaleY 0) on arrival
//   const bowIn = [
//     { transform: "scaleY(0.15)" },
//     { transform: "scaleY(1)", offset: 0.45 },
//     { transform: "scaleY(0)" },
//   ];

//   // Stationary stage clip-path matches main sheet's exact vertical wipe
//   const stageClip =
//     v.dir === "up"
//       ? ["inset(100% 0 0 0)", "inset(0% 0 0 0)"]
//       : ["inset(0 0 100% 0)", "inset(0 0 0% 0)"];

//   const lead = { easing: EASE_SWEEP };
//   const follow = { easing: EASE_SWEEP, delay: T.lag };

//   const swept = [
//     anim(v.vellum.el, sweep, T.sweep, lead),
//     anim(v.vellum.lead, bowIn, T.sweep, lead),
//     anim(v.main.el, sweep, T.sweep, follow),
//     anim(v.main.lead, bowIn, T.sweep, follow),
//     anim(v.stage, { clipPath: stageClip }, T.sweep, follow),
//     anim(v.shade, { opacity: [0, 0.58] }, T.sweep, lead),
//   ];

//   if (app) {
//     const shiftY = v.dir === "up" ? "-22px" : "22px";
//     anim(
//       app,
//       [
//         { transform: "translateY(0px) scale(1)" },
//         { transform: `translateY(${shiftY}) scale(0.968)` },
//       ],
//       T.sweep + T.lag,
//       { easing: EASE_SWEEP }
//     );
//   }

//   stageIn(v);
//   return {
//     covered: whenDone(swept),
//     marked: whenDone(v.enter ? markEnter(v) : markExit(v)),
//   };
// }

// /** Destination is "ready" once its route has mounted and no skeleton (`role=status` + `aria-busy`) is left. */
// async function viewReady() {
//   await frames(2);
//   const t0 = performance.now();
//   while (
//     document.querySelector('[role="status"][aria-busy="true"]') &&
//     performance.now() - t0 < T.readyCeiling
//   ) {
//     await frames(1);
//   }
// }

// /**
//  * PHASE 3: COMPLETE (The Mechanical Lock Climax)
//  * - Once the destination route is painted and ready, the Tibeb diamond executes
//  *   a crisp 45° lock turn (echoing Navbar.tsx's hover signature), the status rail
//  *   rolls from AUTHORIZING -> AUTHORIZED, and the crosshair axes retract.
//  */
// function complete(v: Veil, reduced: boolean, ok = true) {
//   if (reduced || !ok) return Promise.resolve();

//   const d = T.complete;
//   return whenDone([
//     // Progress thread completes
//     anim(
//       v.fill,
//       { clipPath: ["inset(0 22% 0 0)", "inset(0 0% 0 0)"] },
//       d,
//       { easing: EASE_EDITORIAL }
//     ),
//     // Status word rolls up in its clip window (AUTHORIZING -> AUTHORIZED)
//     anim(
//       v.statusRail,
//       { transform: ["translateY(0px)", "translateY(-14px)"] },
//       d,
//       { easing: EASE_EDITORIAL }
//     ),
//     // Tibeb diamond executes signature +45° lock snap
//     anim(
//       v.diamond,
//       {
//         transform: [
//           v.enter ? "rotate(0deg) scale(1)" : "rotate(45deg) scale(0.92)",
//           v.enter ? "rotate(45deg) scale(1.04)" : "rotate(90deg) scale(0.84)",
//         ],
//       },
//       d,
//       { easing: EASE_TIBEB }
//     ),
//     // Center core pulse lock
//     anim(
//       v.core,
//       v.enter
//         ? [
//             { transform: "scale(1)" },
//             { transform: "scale(1.32)", offset: 0.45 },
//             { transform: "scale(1)" },
//           ]
//         : [{ transform: "scale(0.4)", opacity: 0 }, { transform: "scale(0)", opacity: 0 }],
//       d,
//       { easing: EASE_TIBEB }
//     ),
//     // Crosshair axis retracts outward before curtain parts
//     anim(
//       v.cross,
//       { clipPath: ["inset(0 0% 0 0%)", "inset(0 50% 0 50%)"], opacity: [1, 0] },
//       d,
//       { easing: EASE_EDITORIAL }
//     ),
//   ]);
// }

// /**
//  * PHASE 4: UNCOVER
//  * - Stationary `.av-stage` is wiped away via synchronized `clip-path` as the
//  *   obsidian sheet and vellum trail sweep off-screen in the same vertical vector.
//  * - Incoming `app` route is pulled from `scale(1.022)` into crisp `1:1` focus.
//  */
// function uncover(v: Veil, app: HTMLElement | null, reduced: boolean) {
//   if (reduced) {
//     if (app) app.getAnimations().forEach((a) => a.cancel());
//     return whenDone([
//       anim(v.root, { opacity: [1, 0] }, 160, { easing: "ease-out" }),
//     ]);
//   }

//   const away =
//     v.dir === "up"
//       ? `translateY(calc(-100% - ${v.cap}px))`
//       : `translateY(calc(100% + ${v.cap}px))`;
//   const leave = [{ transform: "translateY(0px)" }, { transform: away }];
//   const sag = [
//     { transform: "scaleY(0)" },
//     { transform: "scaleY(1)", offset: 0.35 },
//     { transform: "scaleY(0.2)" },
//   ];
//   const stageClipOut =
//     v.dir === "up"
//       ? ["inset(0% 0 0% 0)", "inset(0% 0 100% 0)"]
//       : ["inset(0% 0 0% 0)", "inset(100% 0 0% 0)"];
//   const lineOut = v.dir === "up" ? "translateY(-115%)" : "translateY(115%)";

//   const at = T.leaveAt;
//   const main = { easing: EASE_SWEEP, delay: at };
//   const vellum = { easing: EASE_SWEEP, delay: at + T.lag };

//   const anims = [
//     anim(v.chapter, [{ transform: "translateY(0%)" }, { transform: lineOut }], 320, {
//       easing: EASE_SWEEP,
//     }),
//     anim(
//       v.loom,
//       [
//         { transform: "scale(1)", opacity: 1 },
//         { transform: "scale(0.92)", opacity: 0 },
//       ],
//       340,
//       { delay: 30, easing: EASE_SWEEP }
//     ),
//     anim(v.main.el, leave, T.leave, main),
//     anim(v.main.trail, sag, T.leave, main),
//     anim(v.stage, { clipPath: stageClipOut }, T.leave, main),
//     anim(v.vellum.el, leave, T.leave, vellum),
//     anim(v.vellum.trail, sag, T.leave, vellum),
//     anim(v.shade, { opacity: [0.58, 0] }, T.leave, main),
//   ];

//   if (app) {
//     const enterFromY = v.dir === "up" ? "20px" : "-20px";
//     anims.push(
//       anim(
//         app,
//         [
//           { transform: `translateY(${enterFromY}) scale(1.022)` },
//           { transform: "translateY(0px) scale(1)" },
//         ],
//         T.leave + 120,
//         { delay: at, easing: EASE_EDITORIAL }
//       )
//     );
//   }

//   return whenDone(anims).then(() => {
//     if (app) {
//       app.getAnimations().forEach((a) => a.cancel());
//     }
//   });
// }

// /* ─────────────────────────── orchestration ─────────────────────────── */

// function announce(text: string) {
//   const el = document.createElement("div");
//   el.setAttribute("role", "status");
//   el.style.cssText =
//     "position:fixed;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap";
//   document.body.appendChild(el);
//   setTimeout(() => (el.textContent = text), 50);
//   return el;
// }

// async function run(kind: Kind, work: () => Promise<void> | void) {
//   if (active) {
//     await work();
//     return;
//   }
//   active = true;
//   (window as any).__isTransitioning = true;

//   const reduced = prefersReduced();
//   const app = getAppRoot();
//   const wasInert = Boolean(app?.inert);
//   if (app) app.inert = true;
//   const live = announce(kind === "enter" ? "Signing in" : "Signing out");

//   window.dispatchEvent(
//     new CustomEvent("force-hide-nav", { detail: { hidden: true } })
//   );

//   const st = {
//     pending: undefined as Promise<void> | undefined,
//     failed: false,
//     error: undefined as unknown,
//     timedOut: false,
//   };
//   const runWork = () =>
//     (st.pending = Promise.resolve()
//       .then(work)
//       .catch((error: unknown) => {
//         st.failed = true;
//         st.error = error;
//       }));

//   let v: Veil | undefined;

//   try {
//     ensureStyles();
//     v = build(kind);
//     const block = (e: Event) => e.preventDefault();
//     v.root.addEventListener("wheel", block, { passive: false });
//     v.root.addEventListener("touchmove", block, { passive: false });
//     document.body.appendChild(v.root);

//     const { covered, marked } = cover(v, app, reduced);
//     await covered;

//     if (kind === "enter") {
//       try {
//         sessionStorage.removeItem(DASH_ANIM_CACHE_KEY);
//       } catch {
//         /* ignore storage restrictions */
//       }
//     }

//     st.timedOut = await Promise.race([
//       runWork().then(() => false),
//       sleep(T.workCeiling).then(() => true),
//     ]);
//     await marked;

//     const ok = !st.failed && !st.timedOut;
//     if (ok) await viewReady();
//     await complete(v, reduced, ok);
//     await uncover(v, app, reduced);
//   } catch (err) {
//     console.error("[authTransition]", err);
//     if (!st.pending) {
//       try {
//         await work();
//       } catch (error) {
//         st.failed = true;
//         st.error = error;
//       }
//     }
//   } finally {
//     if (app) {
//       app.getAnimations().forEach((a) => a.cancel());
//       app.inert = wasInert;
//     }
//     v?.root.remove();
//     live.remove();
//     window.dispatchEvent(
//       new CustomEvent("force-hide-nav", { detail: { hidden: false } })
//     );
//     const release = () => {
//       (window as any).__isTransitioning = false;
//       active = false;
//     };
//     if (st.timedOut && st.pending) void st.pending.then(release);
//     else release();
//   }

//   if (st.failed) throw st.error;
// }

// /** Login → app. `work` should navigate to the destination. */
// export const playSignIn = (work: () => Promise<void> | void) => run("enter", work);

// /** App → login. `work` should log out, then navigate to /login. */
// export const playSignOut = (work: () => Promise<void> | void) => run("exit", work);

// type Kind = "enter" | "exit";
// type MaybeInert = HTMLElement & { inert?: boolean };

// const DASH_ANIM_CACHE_KEY = "dash5_anim_time"; // Dashboard3's ANIM_CACHE_KEY
// const STYLE_ID = "av-style-merged";

// // Master pacing knob: 1.0 = ~2.45s total (~1.35s stationary stage time).
// // Bump to 1.15–1.25 for slower/more theatrical, or 0.85 for snappier.
// const SPEED = 1.0;
// const ms = (n: number) => Math.round(n * SPEED);

// const INK = "#090d16";
// const WARM_OBSIDIAN = "#0c0a09";
// const OCHRE = "#d97706";
// const VIOLET = "#8b5cf6";
// const EMERALD = "#10b981";

// // Studio curves
// const EASE_SWEEP = "cubic-bezier(0.76, 0, 0.24, 1)";    // Symmetric high-tension wipe
// const EASE_OUT = "cubic-bezier(0.23, 1, 0.32, 1)";      // Navbar TibebEmblem curve
// const EASE_EDITORIAL = "cubic-bezier(0.16, 1, 0.3, 1)"; // Dashboard3 editorial settle
// const EASE_IN_OUT = "cubic-bezier(0.77, 0, 0.175, 1)";

// const T = {
//   sweep: ms(640),         // Curtain wipe in
//   lag: ms(65),            // Tight vellum pre-veil lead
//   stageAt: ms(320),       // Rules, bars, and split-words start as curtain crosses center
//   markAt: ms(440),        // Loom weave starts right as the obsidian sheet claims the screen
//   weaveDur: ms(780),      // Deliberate Tibeb diamond & 8-point star threading
//   holdPreLock: ms(220),   // Breathing room to read the headline & woven emblem
//   complete: ms(360),      // Final 20% bar fill + "Authorizing" -> "Authorized"
//   leaveAt: ms(300),       // Hold the completed state before words slip out & curtain parts
//   leave: ms(660),         // Curtain wipe out
//   workCeiling: 5100,
//   readyCeiling: 2100,
// } as const;

// // TibebEmblem geometry from Navbar.tsx (viewBox 0 0 44 44), pre-measured so we
// // never read layout. rect: 4·(26.87 − 2·4) + 2π·4 ≈ 100.61. star: 8·√(4.5² + 8.5²) ≈ 76.94.
// const RECT_LEN = 100.61;
// const STAR_LEN = 76.94;
// const TIBEB_STAR_D =
//   "M22 9L26.5 17.5L35 22L26.5 26.5L22 35L17.5 26.5L9 22L17.5 17.5L22 9Z";

// const RING_R = 72;
// const RING_C = 2 * Math.PI * RING_R;
// const ARC = RING_C * 0.82; // open arc, gap toward the upper right

// let active = false;

// /* ─────────────────────────── helpers ─────────────────────────── */

// const prefersReduced = () =>
//   typeof window !== "undefined" &&
//   window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// const sleep = (duration: number) =>
//   new Promise<void>((r) => setTimeout(r, duration));

// // rAF is paused in hidden tabs, so every frame wait carries a timer fallback.
// const frames = (n = 2) =>
//   Promise.race([
//     new Promise<void>((r) => {
//       const step = (i: number) =>
//         i <= 0 ? r() : requestAnimationFrame(() => step(i - 1));
//       step(n);
//     }),
//     sleep(120),
//   ]);

// const anim = (
//   el: Element,
//   keyframes: Keyframe[] | PropertyIndexedKeyframes,
//   duration: number,
//   opts: { delay?: number; easing?: string } = {}
// ) =>
//   el.animate(keyframes, {
//     duration,
//     delay: opts.delay ?? 0,
//     easing: opts.easing ?? EASE_OUT,
//     fill: "both",
//   });

// function whenDone(anims: Animation[]): Promise<void> {
//   const end = Math.max(
//     0,
//     ...anims.map((a) => Number(a.effect?.getComputedTiming().endTime ?? 0))
//   );
//   return Promise.race([
//     Promise.all(anims.map((a) => a.finished.catch(() => undefined))),
//     sleep(end + 500),
//   ]).then(() => undefined);
// }

// const getAppRoot = (): MaybeInert | null =>
//   (document.querySelector("[data-transition-root]") ||
//     document.getElementById("root") ||
//     document.getElementById("__next")) as MaybeInert | null;

// /* ─────────────────────────── styles ─────────────────────────── */

// const CSS = `
// [data-auth-veil]{
//   --av-ink:#f8fafc;
//   --av-dim:rgba(248,250,252,.56);
//   --av-seam:rgba(248,250,252,.18);
//   --av-primary:hsl(var(--primary));
//   --av-serif:"Newsreader","Noto Serif Ethiopic",ui-serif,Georgia,serif;
//   --av-sans:"Hanken Grotesk","Noto Sans Ethiopic",ui-sans-serif,system-ui,sans-serif;
//   position:fixed;inset:0;z-index:2147483000;
//   overflow:hidden;pointer-events:all;user-select:none;cursor:progress;
//   touch-action:none;overscroll-behavior:none;
//   font-family:var(--av-sans);color:var(--av-ink);
// }

// .av-shade{position:absolute;inset:0;background:#000;opacity:0}
// .av-sheet{position:absolute;inset:0;will-change:transform}

// /* Clean archival vellum pre-veil (replaces the loud full-screen rainbow sheet) */
// .av-sheet--vellum{
//   background:linear-gradient(180deg,hsl(var(--primary) / .16),rgba(248,250,252,.05));
//   border-top:1px solid hsl(var(--primary) / .45);
//   border-bottom:1px solid hsl(var(--primary) / .45);
// }
// .av-sheet--main{background:var(--av-bg)}

// /* Bowed leading/trailing edge. Travels with the sheet while its own scaleY bows & flattens. */
// .av-cap{position:absolute;left:-2%;right:-2%;height:calc(var(--av-cap) + 1px);background:inherit}
// .av-cap--top{bottom:calc(100% - 1px);border-radius:50% 50% 0 0 / 100% 100% 0 0;transform-origin:50% 100%}
// .av-cap--bottom{top:calc(100% - 1px);border-radius:0 0 50% 50% / 0 0 100% 100%;transform-origin:50% 0}

// /* Stationary in viewport space; revealed via synchronized clip-path wipe */
// .av-stage{
//   position:absolute;inset:0;display:flex;flex-direction:column;justify-content:space-between;
//   padding:
//     calc(clamp(1.25rem,3.5vw,2.75rem) + env(safe-area-inset-top,0px))
//     clamp(1.5rem,5vw,4.5rem)
//     calc(clamp(1.25rem,3.5vw,2.75rem) + env(safe-area-inset-bottom,0px));
//   will-change:clip-path,opacity;
// }
// .av-grain{
//   position:absolute;inset:0;pointer-events:none;opacity:.045;
//   background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .6 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
// }

// /* Claude's stage furniture & 2-column layout */
// .av-bar{
//   display:flex;align-items:center;justify-content:space-between;gap:1rem;
//   font:500 11.5px/1.2 var(--av-sans);letter-spacing:.12em;text-transform:uppercase;
//   color:var(--av-dim);font-variant-numeric:tabular-nums lining-nums;
// }
// .av-bar--top{padding-bottom:.85rem}
// .av-bar--bot{padding-top:.85rem}
// .av-roman{font:italic 400 15px/1 var(--av-serif);color:var(--av-primary);margin-right:.55rem;letter-spacing:0;text-transform:none}
// .av-amh{font-family:var(--av-serif);letter-spacing:.04em;text-transform:none;font-size:13px}
// .av-rule{height:1px;background:linear-gradient(90deg,var(--av-seam) 50%,transparent 0) 0 0/12px 1px repeat-x}

// .av-center{
//   margin:auto 0;align-self:center;width:100%;max-width:1140px;
//   display:grid;grid-template-columns:1fr;gap:2.25rem;align-items:center;
// }
// @media (min-width:768px){
//   .av-center{grid-template-columns:auto 1fr;gap:clamp(2.75rem,5.5vw,5.25rem)}
// }

// .av-loom{
//   position:relative;display:grid;place-items:center;
//   width:clamp(8.75rem,15vw,11.75rem);height:clamp(8.75rem,15vw,11.75rem);
// }
// .av-loom::before{
//   content:"";position:absolute;inset:-18%;border-radius:50%;pointer-events:none;
//   background:radial-gradient(closest-side,hsl(var(--primary) / .18),transparent);
// }
// .av-ring{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
// .av-tibeb{position:relative;width:54%;height:54%;overflow:visible;color:var(--av-primary)}
// .av-t{transform-box:view-box;transform-origin:22px 22px}
// .av-ghost{opacity:.22;transform:scale(1.14)}
// .av-rotor{transform-box:view-box;transform-origin:90px 90px;transform:rotate(-16deg)}

// .av-sub{font:italic 300 clamp(.95rem,.85rem + .35vw,1.15rem)/1.3 var(--av-serif);color:var(--av-primary);margin:0 0 .55rem}
// .av-headline{
//   margin:0;font-family:var(--av-serif);font-weight:300;
//   font-size:clamp(2.25rem,1.25rem + 4vw,4.5rem);line-height:1.04;letter-spacing:-.028em;
//   color:var(--av-ink);text-wrap:balance;
// }
// .av-w{display:inline-block;vertical-align:top;overflow:hidden;padding-bottom:.18em;margin-bottom:-.18em}
// .av-wi{display:inline-block;will-change:transform}

// .av-meta{margin-top:1.35rem;display:flex;align-items:center;gap:1.25rem;max-width:26rem}
// .av-track{flex:1;height:2px;border-radius:2px;background:rgba(248,250,252,.1);overflow:hidden}
// .av-fill{display:block;width:100%;height:100%;background:linear-gradient(90deg,${VIOLET},var(--av-primary),${EMERALD})}
// .av-state{
//   min-width:5.75rem;text-align:right;
//   font:500 12px/1 var(--av-sans);letter-spacing:.08em;text-transform:uppercase;color:var(--av-dim);
// }
// `;

// function ensureStyles() {
//   if (document.getElementById(STYLE_ID)) return;
//   const el = document.createElement("style");
//   el.id = STYLE_ID;
//   el.textContent = CSS;
//   document.head.appendChild(el);
// }

// /* ─────────────────────────── build ─────────────────────────── */

// const splitWords = (text: string) =>
//   text
//     .split(" ")
//     .map((w) => `<span class="av-w"><span class="av-wi" data-word>${w}</span></span>`)
//     .join(" ");

// // function build(kind: Kind) {
// //   const enter = kind === "enter";
// //   const dir: "up" | "down" = enter ? "up" : "down";
// //   const cap = Math.round(Math.min(96, Math.max(44, window.innerHeight * 0.085)));
// //   const leadEdge = dir === "up" ? "top" : "bottom";
// //   const trailEdge = dir === "up" ? "bottom" : "top";

// //   const roman = enter ? "I." : "IV.";
// //   const kicker = enter
// //     ? "STEWARD LEDGER · SESSION AUTHORIZED"
// //     : "STEWARD LEDGER · SESSION CLOSED";
// //   const subtitle = enter
// //     ? "The Addis Ababa Field Journal — Direct-to-Family Dispatch"
// //     : "Addis Ababa · Securing Steward Session";
// //   const headline = enter ? "Entering the steward ledger." : "Closing the steward ledger.";
// //   const amharic = enter ? "አማና · ዋና መዝገብ" : "አማና · መውጫ";
// //   const stateFrom = enter ? "Authorizing" : "Closing";
// //   const stateTo = enter ? "Authorized" : "Closed";

// function build(kind: Kind) {
//   const enter = kind === "enter";
//   const dir: "up" | "down" = enter ? "up" : "down";
//   const cap = Math.round(Math.min(96, Math.max(44, window.innerHeight * 0.085)));
//   const leadEdge = dir === "up" ? "top" : "bottom";
//   const trailEdge = dir === "up" ? "bottom" : "top";

//   const roman = enter ? "I." : "II.";
//   const kicker = enter
//     ? "AMANA · ADDIS ABABA"
//     : "AMANA · SIGNED OUT";
//   const subtitle = enter
//     ? "Pulling up today’s records"
//     : "Everything is saved";
//   const headline = enter
//     ? "Let’s see where things stand."
//     : "See you next time.";
//   const amharic = enter
//     ? "አማና · እንኳን ደህና መጡ"
//     : "አማና · በሰላም";
//   const stateFrom = enter ? "Loading" : "Closing";
//   const stateTo = enter ? "Ready" : "Done";

//   const root = document.createElement("div");
//   root.setAttribute("aria-hidden", "true");
//   root.setAttribute("data-auth-veil", kind);
//   root.setAttribute("data-lenis-prevent", "");
//   root.style.setProperty("--av-cap", `${cap}px`);
//   root.style.setProperty("--av-bg", enter ? WARM_OBSIDIAN : INK);

//   const caps = `<i class="av-cap av-cap--top"></i><i class="av-cap av-cap--bottom"></i>`;

//   root.innerHTML = `
//     <div class="av-shade" data-shade></div>

//     <!-- Clean Archival Wipe Sheets -->
//     <div class="av-sheet av-sheet--vellum" data-vellum>${caps}</div>
//     <div class="av-sheet av-sheet--main" data-main>${caps}</div>

//     <!-- Claude's Stage Design (stationary in viewport, revealed via clip-path) -->
//     <div class="av-stage" data-stage>
//       <div class="av-grain"></div>

//       <div>
//         <div class="av-bar av-bar--top" data-bar>
//           <span><em class="av-roman">${roman}</em>${kicker}</span>
//           <span class="av-amh">${amharic}</span>
//         </div>
//         <div class="av-rule" data-rule></div>
//       </div>

//       <div class="av-center">
//         <div class="av-loom" data-loom>
//           <svg viewBox="0 0 180 180" class="av-ring" aria-hidden="true">
//             <defs>
//               <linearGradient id="avRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
//                 <stop offset="0%" style="stop-color:${VIOLET}" />
//                 <stop offset="55%" style="stop-color:hsl(var(--primary))" />
//                 <stop offset="100%" style="stop-color:${EMERALD}" />
//               </linearGradient>
//             </defs>
//             <circle cx="90" cy="90" r="${RING_R}" fill="none" stroke="rgba(248,250,252,0.07)" stroke-width="2" />
//             <g stroke="rgba(248,250,252,0.22)" stroke-width="1">
//               <line x1="90" y1="10" x2="90" y2="15" />
//               <line x1="90" y1="165" x2="90" y2="170" />
//               <line x1="10" y1="90" x2="15" y2="90" />
//               <line x1="165" y1="90" x2="170" y2="90" />
//             </g>
//             <g class="av-rotor" data-rotor>
//               <circle data-arc cx="90" cy="90" r="${RING_R}" fill="none"
//                 stroke="url(#avRingGrad)" stroke-width="2.75" stroke-linecap="round"
//                 stroke-dasharray="${ARC} ${RING_C * 2}" />
//             </g>
//           </svg>

//           <svg viewBox="0 0 44 44" fill="none" class="av-tibeb" aria-hidden="true">
//             <g class="av-t av-ghost" data-ghost>
//               <rect x="22" y="3" width="26.87" height="26.87" rx="4" transform="rotate(45 22 3)"
//                 stroke="${OCHRE}" stroke-width="0.75" stroke-dasharray="3 3" />
//             </g>
//             <g class="av-t" data-diamond>
//               <rect data-rect x="22" y="3" width="26.87" height="26.87" rx="4" transform="rotate(45 22 3)"
//                 stroke="currentColor" stroke-width="1.5" stroke-opacity="0.48"
//                 stroke-dasharray="${RECT_LEN} ${RECT_LEN * 2}" />
//             </g>
//             <g class="av-t" data-star-g>
//               <path data-star d="${TIBEB_STAR_D}" stroke="currentColor" stroke-width="1.5"
//                 stroke-linecap="round" stroke-linejoin="round" fill="currentColor" fill-opacity="0.18"
//                 stroke-dasharray="${STAR_LEN} ${STAR_LEN * 2}" />
//             </g>
//             <circle class="av-t" data-core cx="22" cy="22" r="4" fill="currentColor" />
//           </svg>
//         </div>

//         <div>
//           <p class="av-sub" data-sub>${subtitle}</p>
//           <h2 class="av-headline">${splitWords(headline)}</h2>
//           <div class="av-meta" data-meta>
//             <div class="av-track"><i class="av-fill" data-fill></i></div>
//             <span class="av-state" data-state>${stateFrom}</span>
//           </div>
//         </div>
//       </div>

//       <div>
//         <div class="av-rule" data-rule></div>
//         <div class="av-bar av-bar--bot" data-bar>
//           <span>AMANA · DIRECT FAMILY AID</span>
//           <span>ADDIS ABABA</span>
//         </div>
//       </div>
//     </div>
//   `;

//   const q = <E extends Element = HTMLElement>(s: string) =>
//     root.querySelector(s) as E;
//   const qa = <E extends Element = HTMLElement>(s: string) =>
//     Array.from(root.querySelectorAll<E>(s));
//   const sheet = (el: HTMLElement) => ({
//     el,
//     lead: el.querySelector<HTMLElement>(`.av-cap--${leadEdge}`)!,
//     trail: el.querySelector<HTMLElement>(`.av-cap--${trailEdge}`)!,
//   });

//   return {
//     enter,
//     dir,
//     cap,
//     stateTo,
//     root,
//     shade: q("[data-shade]"),
//     vellum: sheet(q("[data-vellum]")),
//     main: sheet(q("[data-main]")),
//     stage: q("[data-stage]"),
//     loom: q("[data-loom]"),
//     bars: qa("[data-bar]"),
//     rules: qa("[data-rule]"),
//     sub: q("[data-sub]"),
//     words: qa("[data-word]"),
//     meta: q("[data-meta]"),
//     fill: q("[data-fill]"),
//     state: q("[data-state]"),
//     arc: q<SVGCircleElement>("[data-arc]"),
//     rotor: q<SVGGElement>("[data-rotor]"),
//     ghost: q<SVGGElement>("[data-ghost]"),
//     diamond: q<SVGGElement>("[data-diamond]"),
//     rect: q<SVGRectElement>("[data-rect]"),
//     starG: q<SVGGElement>("[data-star-g]"),
//     star: q<SVGPathElement>("[data-star]"),
//     core: q<SVGCircleElement>("[data-core]"),
//   };
// }

// type Veil = ReturnType<typeof build>;

// /* ─────────────────────────── phases ─────────────────────────── */

// /** Editorial furniture arriving as the curtain claims the screen. */
// function stageIn(v: Veil) {
//   const d = T.stageAt;
//   const ruleFrom = v.enter ? "inset(0 100% 0 0)" : "inset(0 0 0 100%)";
//   const wordFrom = v.enter ? "translateY(115%)" : "translateY(-115%)";

//   v.rules.forEach((el, i) =>
//     anim(el, { clipPath: [ruleFrom, "inset(0 0 0 0)"] }, ms(640), {
//       delay: d + i * ms(55),
//       easing: EASE_EDITORIAL,
//     })
//   );
//   v.bars.forEach((el, i) =>
//     anim(
//       el,
//       { opacity: [0, 1], transform: ["translateY(6px)", "translateY(0px)"] },
//       ms(420),
//       { delay: d + ms(30) + i * ms(45), easing: EASE_EDITORIAL }
//     )
//   );
//   anim(
//     v.sub,
//     { opacity: [0, 1], transform: ["translateY(10px)", "translateY(0px)"] },
//     ms(520),
//     { delay: d + ms(40), easing: EASE_EDITORIAL }
//   );
//   v.words.forEach((w, i) =>
//     anim(w, { transform: [wordFrom, "translateY(0%)"] }, ms(620), {
//       delay: d + ms(70) + i * ms(60),
//       easing: EASE_EDITORIAL,
//     })
//   );
//   anim(
//     v.meta,
//     { opacity: [0, 1], transform: ["translateY(8px)", "translateY(0px)"] },
//     ms(460),
//     { delay: d + ms(160), easing: EASE_EDITORIAL }
//   );
// }

// /** Sign-in: the loom weaves itself in full view. Progress fills to 80%. */
// function markEnter(v: Veil) {
//   const d = T.markAt;
//   const w = T.weaveDur;
//   return [
//     anim(v.arc, { strokeDashoffset: [ARC, 0] }, w + ms(60), {
//       delay: d,
//       easing: EASE_EDITORIAL,
//     }),
//     anim(v.rotor, { transform: ["rotate(-76deg)", "rotate(-16deg)"] }, w + ms(100), {
//       delay: d,
//       easing: EASE_EDITORIAL,
//     }),
//     anim(v.rect, { strokeDashoffset: [RECT_LEN, 0] }, w - ms(60), { delay: d }),
//     anim(
//       v.diamond,
//       { transform: ["rotate(-45deg) scale(0.86)", "rotate(0deg) scale(1)"] },
//       w,
//       { delay: d }
//     ),
//     anim(
//       v.ghost,
//       {
//         opacity: [0, 0.22],
//         transform: ["rotate(45deg) scale(1.24)", "rotate(0deg) scale(1.14)"],
//       },
//       w + ms(60),
//       { delay: d }
//     ),
//     anim(v.star, { strokeDashoffset: [STAR_LEN, 0] }, w - ms(80), {
//       delay: d + ms(110),
//     }),
//     anim(v.star, { fillOpacity: [0, 0.18] }, ms(340), { delay: d + ms(440) }),
//     anim(
//       v.starG,
//       { transform: ["rotate(-22.5deg) scale(0.88)", "rotate(0deg) scale(1)"] },
//       w - ms(40),
//       { delay: d + ms(110) }
//     ),
//     anim(
//       v.core,
//       [
//         { transform: "scale(0.5)", opacity: 0 },
//         { transform: "scale(1.16)", opacity: 1, offset: 0.6 },
//         { transform: "scale(1)", opacity: 1 },
//       ],
//       ms(460),
//       { delay: d + ms(320) }
//     ),
//     anim(
//       v.fill,
//       { clipPath: ["inset(0 100% 0 0)", "inset(0 20% 0 0)"] },
//       w,
//       { delay: d, easing: EASE_EDITORIAL }
//     ),
//   ];
// }

// /** Sign-out: the loom un-weaves in full view. Same Navbar hover direction (+45°). */
// function markExit(v: Veil) {
//   const d = T.markAt;
//   const w = T.weaveDur;
//   const e = { easing: EASE_IN_OUT };
//   return [
//     anim(
//       v.core,
//       [
//         { transform: "scale(1)", opacity: 1 },
//         { transform: "scale(0.5)", opacity: 0 },
//       ],
//       ms(320),
//       { delay: d + ms(180) }
//     ),
//     anim(v.star, { fillOpacity: [0.18, 0] }, ms(260), { delay: d + ms(40) }),
//     anim(v.star, { strokeDashoffset: [0, STAR_LEN] }, w - ms(80), {
//       delay: d + ms(100),
//       ...e,
//     }),
//     anim(
//       v.starG,
//       { transform: ["rotate(0deg) scale(1)", "rotate(22.5deg) scale(0.88)"] },
//       w - ms(40),
//       { delay: d + ms(100), ...e }
//     ),
//     anim(v.rect, { strokeDashoffset: [0, RECT_LEN] }, w - ms(60), {
//       delay: d + ms(130),
//       ...e,
//     }),
//     anim(
//       v.diamond,
//       { transform: ["rotate(0deg) scale(1)", "rotate(45deg) scale(0.88)"] },
//       w,
//       { delay: d + ms(70), ...e }
//     ),
//     anim(
//       v.ghost,
//       {
//         opacity: [0.22, 0],
//         transform: ["rotate(0deg) scale(1.14)", "rotate(-45deg) scale(1.24)"],
//       },
//       w,
//       { delay: d + ms(70), ...e }
//     ),
//     anim(v.arc, { strokeDashoffset: [0, ARC] }, w - ms(40), {
//       delay: d + ms(50),
//       ...e,
//     }),
//     anim(v.rotor, { transform: ["rotate(-16deg)", "rotate(-95deg)"] }, w + ms(40), {
//       delay: d + ms(50),
//       ...e,
//     }),
//     anim(
//       v.fill,
//       { clipPath: ["inset(0 100% 0 0)", "inset(0 20% 0 0)"] },
//       w,
//       { delay: d, easing: EASE_EDITORIAL }
//     ),
//   ];
// }

// /**
//  * Clean Wipe In:
//  * - Pushes `app` root into Z-depth.
//  * - Sweeps vellum pre-veil + obsidian main sheet with mid-sweep bow peak.
//  * - Reveals stationary `.av-stage` via synchronized `clip-path` wipe.
//  */
// function cover(v: Veil, app: HTMLElement | null, reduced: boolean) {
//   if (reduced) {
//     return {
//       covered: whenDone([
//         anim(v.root, { opacity: [0, 1] }, 160, { easing: "ease-out" }),
//       ]),
//       marked: sleep(250),
//     };
//   }

//   const from =
//     v.dir === "up"
//       ? `translateY(calc(100% + ${v.cap}px))`
//       : `translateY(calc(-100% - ${v.cap}px))`;
//   const sweep = [{ transform: from }, { transform: "translateY(0px)" }];

//   // Cap bows out at mid-velocity (offset 0.45) and snaps flat (scaleY 0) on arrival
//   const bowIn = [
//     { transform: "scaleY(0.15)" },
//     { transform: "scaleY(1)", offset: 0.45 },
//     { transform: "scaleY(0)" },
//   ];

//   // Synchronized clip-path reveals the stationary stage as the main sheet passes
//   const stageClip =
//     v.dir === "up"
//       ? ["inset(100% 0 0 0)", "inset(0% 0 0 0)"]
//       : ["inset(0 0 100% 0)", "inset(0 0 0% 0)"];

//   const lead = { easing: EASE_SWEEP };
//   const follow = { easing: EASE_SWEEP, delay: T.lag };

//   const swept = [
//     anim(v.vellum.el, sweep, T.sweep, lead),
//     anim(v.vellum.lead, bowIn, T.sweep, lead),
//     anim(v.main.el, sweep, T.sweep, follow),
//     anim(v.main.lead, bowIn, T.sweep, follow),
//     anim(v.stage, { clipPath: stageClip }, T.sweep, follow),
//     anim(v.shade, { opacity: [0, 0.55] }, T.sweep, lead),
//   ];

//   if (app) {
//     const shiftY = v.dir === "up" ? "-22px" : "22px";
//     anim(
//       app,
//       [
//         { transform: "translateY(0px) scale(1)" },
//         { transform: `translateY(${shiftY}) scale(0.968)` },
//       ],
//       T.sweep + T.lag,
//       { easing: EASE_SWEEP }
//     );
//   }

//   stageIn(v);

//   const markAnims = v.enter ? markEnter(v) : markExit(v);
//   return {
//     covered: whenDone(swept),
//     marked: whenDone(markAnims).then(() => sleep(T.holdPreLock)),
//   };
// }

// /** Destination is "ready" once its route has mounted and no skeleton (`role=status` + `aria-busy`) is left. */
// async function viewReady() {
//   await frames(2);
//   const t0 = performance.now();
//   while (
//     document.querySelector('[role="status"][aria-busy="true"]') &&
//     performance.now() - t0 < T.readyCeiling
//   ) {
//     await frames(1);
//   }
// }

// function complete(v: Veil, reduced: boolean, ok = true) {
//   if (ok) {
//     v.state.textContent = v.stateTo;
//     v.state.style.color = "hsl(var(--primary))";
//   }
//   if (reduced || !ok) return Promise.resolve();
//   return whenDone([
//     anim(
//       v.fill,
//       { clipPath: ["inset(0 20% 0 0)", "inset(0 0% 0 0)"] },
//       T.complete,
//       { easing: EASE_EDITORIAL }
//     ),
//     anim(
//       v.diamond,
//       v.enter
//         ? [
//             { transform: "rotate(0deg) scale(1)" },
//             { transform: "rotate(45deg) scale(1.04)" },
//           ]
//         : [
//             { transform: "rotate(45deg) scale(0.88)" },
//             { transform: "rotate(90deg) scale(0.82)" },
//           ],
//       T.complete,
//       { easing: EASE_OUT }
//     ),
//   ]);
// }

// /**
//  * Clean Wipe Out:
//  * - Holds for `T.leaveAt` (300ms) so you can read "AUTHORIZED" and the locked emblem.
//  * - Words slip out through the far side of their masks, then the sheets and stage
//  *   clip-path sweep off-screen in the same vertical vector while pulling `app` into focus.
//  */
// function uncover(v: Veil, app: HTMLElement | null, reduced: boolean) {
//   if (reduced) {
//     if (app) app.getAnimations().forEach((a) => a.cancel());
//     return whenDone([
//       anim(v.root, { opacity: [1, 0] }, 160, { easing: "ease-out" }),
//     ]);
//   }

//   const away =
//     v.dir === "up"
//       ? `translateY(calc(-100% - ${v.cap}px))`
//       : `translateY(calc(100% + ${v.cap}px))`;
//   const leave = [{ transform: "translateY(0px)" }, { transform: away }];
//   const sag = [
//     { transform: "scaleY(0)" },
//     { transform: "scaleY(1)", offset: 0.35 },
//     { transform: "scaleY(0.2)" },
//   ];
//   const stageClipOut =
//     v.dir === "up"
//       ? ["inset(0% 0 0% 0)", "inset(0% 0 100% 0)"]
//       : ["inset(0% 0 0% 0)", "inset(100% 0 0% 0)"];
//   const wordOut = v.dir === "up" ? "translateY(-115%)" : "translateY(115%)";

//   const at = T.leaveAt;
//   const main = { easing: EASE_SWEEP, delay: at };
//   const vellum = { easing: EASE_SWEEP, delay: at + T.lag };

//   const anims = [
//     ...v.words.map((w, i) =>
//       anim(
//         w,
//         [{ transform: "translateY(0%)" }, { transform: wordOut }],
//         ms(320),
//         { delay: Math.max(0, at - ms(120)) + i * ms(28), easing: EASE_SWEEP }
//       )
//     ),
//     anim(
//       v.loom,
//       [
//         { transform: "scale(1)", opacity: 1 },
//         { transform: "scale(0.93)", opacity: 0 },
//       ],
//       ms(360),
//       { delay: at, easing: EASE_SWEEP }
//     ),
//     anim(v.main.el, leave, T.leave, main),
//     anim(v.main.trail, sag, T.leave, main),
//     anim(v.stage, { clipPath: stageClipOut }, T.leave, main),
//     anim(v.vellum.el, leave, T.leave, vellum),
//     anim(v.vellum.trail, sag, T.leave, vellum),
//     anim(v.shade, { opacity: [0.55, 0] }, T.leave, main),
//   ];

//   if (app) {
//     const enterFromY = v.dir === "up" ? "20px" : "-20px";
//     anims.push(
//       anim(
//         app,
//         [
//           { transform: `translateY(${enterFromY}) scale(1.022)` },
//           { transform: "translateY(0px) scale(1)" },
//         ],
//         T.leave + ms(140),
//         { delay: at, easing: EASE_EDITORIAL }
//       )
//     );
//   }

//   return whenDone(anims).then(() => {
//     if (app) {
//       app.getAnimations().forEach((a) => a.cancel());
//     }
//   });
// }

// /* ─────────────────────────── orchestration ─────────────────────────── */

// function announce(text: string) {
//   const el = document.createElement("div");
//   el.setAttribute("role", "status");
//   el.style.cssText =
//     "position:fixed;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap";
//   document.body.appendChild(el);
//   setTimeout(() => (el.textContent = text), 50);
//   return el;
// }

// async function run(kind: Kind, work: () => Promise<void> | void) {
//   // Re-entrancy guard: never stack veils, just do the work.
//   if (active) {
//     await work();
//     return;
//   }
//   active = true;
//   (window as any).__isTransitioning = true; // keeps AuthRedirectRouteDashboard from bouncing us

//   const reduced = prefersReduced();
//   const app = getAppRoot();
//   const wasInert = Boolean(app?.inert);
//   if (app) app.inert = true;
//   const live = announce(kind === "enter" ? "Signing in" : "Signing out");

//   // Coordinate with Navbar.tsx's force-hide-nav listener so the masthead stays tucked
//   window.dispatchEvent(
//     new CustomEvent("force-hide-nav", { detail: { hidden: true } })
//   );

//   const st = {
//     pending: undefined as Promise<void> | undefined,
//     failed: false,
//     error: undefined as unknown,
//     timedOut: false,
//   };
//   const runWork = () =>
//     (st.pending = Promise.resolve()
//       .then(work)
//       .catch((error: unknown) => {
//         st.failed = true;
//         st.error = error;
//       }));

//   let v: Veil | undefined;

//   try {
//     ensureStyles();
//     v = build(kind);
//     const block = (e: Event) => e.preventDefault();
//     v.root.addEventListener("wheel", block, { passive: false });
//     v.root.addEventListener("touchmove", block, { passive: false });
//     document.body.appendChild(v.root);

//     const { covered, marked } = cover(v, app, reduced);
//     await covered;

//     // Dashboard3's 5-minute entrance cache: clear before it mounts so its words
//     // and retention ring animate fresh as the sheet lifts.
//     if (kind === "enter") {
//       try {
//         sessionStorage.removeItem(DASH_ANIM_CACHE_KEY);
//       } catch {
//         /* ignore storage restrictions */
//       }
//     }

//     st.timedOut = await Promise.race([
//       runWork().then(() => false),
//       sleep(T.workCeiling).then(() => true),
//     ]);
//     await marked;

//     const ok = !st.failed && !st.timedOut;
//     if (ok) await viewReady();
//     await complete(v, reduced, ok);
//     await uncover(v, app, reduced);
//   } catch (err) {
//     console.error("[authTransition]", err);
//     if (!st.pending) {
//       try {
//         await work();
//       } catch (error) {
//         st.failed = true;
//         st.error = error;
//       }
//     }
//   } finally {
//     if (app) {
//       app.getAnimations().forEach((a) => a.cancel());
//       app.inert = wasInert;
//     }
//     v?.root.remove();
//     live.remove();
//     window.dispatchEvent(
//       new CustomEvent("force-hide-nav", { detail: { hidden: false } })
//     );
//     const release = () => {
//       (window as any).__isTransitioning = false;
//       active = false;
//     };
//     if (st.timedOut && st.pending) void st.pending.then(release);
//     else release();
//   }

//   if (st.failed) throw st.error;
// }

// /** Login → app. `work` should navigate to the destination. */
// export const playSignIn = (work: () => Promise<void> | void) => run("enter", work);

// /** App → login. `work` should log out, then navigate to /login. */
// export const playSignOut = (work: () => Promise<void> | void) => run("exit", work);

// type Kind = "enter" | "exit";
// type MaybeInert = HTMLElement & { inert?: boolean };

// const DASH_ANIM_CACHE_KEY = "dash5_anim_time"; // Dashboard3's ANIM_CACHE_KEY
// const STYLE_ID = "av-style-merged";

// // Master pacing knob: 1.0 = ~2.45s total (~1.35s stationary stage time).
// // Bump to 1.15–1.25 for slower/more theatrical, or 0.85 for snappier.
// const SPEED = 1.0;
// const ms = (n: number) => Math.round(n * SPEED);

// const INK = "#090d16";
// const WARM_OBSIDIAN = "#0c0a09";

// const OCHRE = "#d97706";
// const VIOLET = "#8b5cf6";
// const EMERALD = "#10b981";

// // Studio curves
// const EASE_SWEEP = "cubic-bezier(0.76, 0, 0.24, 1)"; // Symmetric high-tension wipe
// const EASE_OUT = "cubic-bezier(0.23, 1, 0.32, 1)"; // Navbar TibebEmblem curve
// const EASE_EDITORIAL = "cubic-bezier(0.16, 1, 0.3, 1)"; // Dashboard3 editorial settle
// const EASE_IN_OUT = "cubic-bezier(0.77, 0, 0.175, 1)";

// const T = {
//   sweep: ms(640), // Curtain wipe in
//   lag: ms(65), // Tight vellum pre-veil lead
//   stageAt: ms(320), // Rules, bars, and split-words start as curtain crosses center
//   markAt: ms(440), // Loom weave starts right as the obsidian sheet claims the screen
//   weaveDur: ms(780), // Deliberate Tibeb diamond & 8-point star threading
//   holdPreLock: ms(220), // Breathing room to read the headline & woven emblem
//   complete: ms(360), // Final 20% bar fill + ring close + state swap
//   leaveAt: ms(300), // Hold the completed state before words slip out & curtain parts
//   leave: ms(660), // Curtain wipe out
//   workCeiling: 5100,
//   readyCeiling: 2100,
//   readyPoll: 80, // viewReady re-check interval (was: every frame)
// } as const;

// // TibebEmblem geometry from Navbar.tsx (viewBox 0 0 44 44), pre-measured so we
// // never read layout. rect: 4·(26.87 − 2·4) + 2π·4 ≈ 100.61. star: 8·√(4.5² + 8.5²) ≈ 76.94.
// const RECT_LEN = 100.61;
// const STAR_LEN = 76.94;
// const TIBEB_STAR_D =
//   "M22 9L26.5 17.5L35 22L26.5 26.5L22 35L17.5 26.5L9 22L17.5 17.5L22 9Z";

// const RING_R = 72;
// const RING_C = 2 * Math.PI * RING_R;
// const ARC = RING_C * 0.82; // open arc, gap toward the upper right (closes on enter-complete)

// let active = false;

// /* ─────────────────────────── helpers ─────────────────────────── */

// const prefersReduced = () =>
//   typeof window !== "undefined" &&
//   window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// const sleep = (duration: number) =>
//   new Promise<void>((r) => setTimeout(r, duration));

// // rAF is paused in hidden tabs, so every frame wait carries a timer fallback.
// // The fallback is cleared as soon as the frames land (no dangling timers).
// const frames = (n = 2) =>
//   new Promise<void>((resolve) => {
//     const timer = setTimeout(resolve, 120);
//     const step = (i: number) => {
//       if (i <= 0) {
//         clearTimeout(timer);
//         resolve();
//       } else {
//         requestAnimationFrame(() => step(i - 1));
//       }
//     };
//     step(n);
//   });

// const anim = (
//   el: Element,
//   keyframes: Keyframe[] | PropertyIndexedKeyframes,
//   duration: number,
//   opts: { delay?: number; easing?: string } = {}
// ) =>
//   el.animate(keyframes, {
//     duration,
//     delay: opts.delay ?? 0,
//     easing: opts.easing ?? EASE_OUT,
//     fill: "both",
//   });

// function whenDone(anims: Animation[]): Promise<void> {
//   const end = Math.max(
//     0,
//     ...anims.map((a) => Number(a.effect?.getComputedTiming().endTime ?? 0))
//   );
//   let timer: ReturnType<typeof setTimeout> | undefined;
//   return Promise.race([
//     Promise.all(anims.map((a) => a.finished.catch(() => undefined))),
//     new Promise<void>((r) => {
//       timer = setTimeout(r, end + 500);
//     }),
//   ]).then(() => clearTimeout(timer));
// }

// const getAppRoot = (): MaybeInert | null =>
//   (document.querySelector("[data-transition-root]") ||
//     document.getElementById("root") ||
//     document.getElementById("__next")) as MaybeInert | null;

// // The depth push should scale around what the person is looking at, not around
// // the middle of a possibly very tall page.
// const viewportOrigin = (app: HTMLElement) => {
//   const r = app.getBoundingClientRect();
//   return `${window.innerWidth / 2 - r.left}px ${window.innerHeight / 2 - r.top}px`;
// };

// // Edge offsets in element-relative units, shared by sheets and their counter-moving stage.
// const edges = (cap: number) => ({
//   below: `translateY(calc(100% + ${cap}px))`,
//   above: `translateY(calc(-100% - ${cap}px))`,
// });

// /* ─────────────────────────── grain ─────────────────────────── */

// // A plain bitmap tile is far cheaper to paint than an SVG feTurbulence image,
// // which has to be filter-rasterised on the first frame the veil appears.
// const GRAIN_SIZE = 160;
// const GRAIN_FALLBACK =
//   "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .6 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E";

// let grainUrl: string | undefined;
// function getGrain() {
//   if (grainUrl) return grainUrl;
//   try {
//     const c = document.createElement("canvas");
//     c.width = c.height = GRAIN_SIZE;
//     const ctx = c.getContext("2d");
//     if (!ctx) throw new Error("no 2d context");
//     const img = ctx.createImageData(GRAIN_SIZE, GRAIN_SIZE);
//     const d = img.data;
//     for (let i = 0; i < d.length; i += 4) {
//       d[i] = d[i + 1] = d[i + 2] = 255;
//       d[i + 3] = Math.random() * 150;
//     }
//     ctx.putImageData(img, 0, 0);
//     grainUrl = c.toDataURL("image/png");
//   } catch {
//     grainUrl = GRAIN_FALLBACK;
//   }
//   return grainUrl;
// }

// /* ─────────────────────────── styles ─────────────────────────── */

// const buildCss = () => `
// [data-auth-veil]{
//   --av-ink:#f8fafc;
//   --av-dim:rgba(248,250,252,.56);
//   --av-seam:rgba(248,250,252,.18);
//   --av-primary:hsl(var(--primary));
//   --av-serif:"Newsreader","Noto Serif Ethiopic",ui-serif,Georgia,serif;
//   --av-sans:"Hanken Grotesk","Noto Sans Ethiopic",ui-sans-serif,system-ui,sans-serif;
//   position:fixed;inset:0;z-index:2147483000;
//   overflow:hidden;pointer-events:all;user-select:none;cursor:progress;
//   touch-action:none;overscroll-behavior:none;
//   contain:layout paint style;
//   font-family:var(--av-sans);color:var(--av-ink);
//   -webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;
// }

// .av-shade{position:absolute;inset:0;background:#000;opacity:0}
// .av-sheet{position:absolute;inset:0;will-change:transform}

// /* Clean archival vellum pre-veil */
// .av-sheet--vellum{
//   background:linear-gradient(180deg,hsl(var(--primary) / .16),rgba(248,250,252,.05));
//   border-top:1px solid hsl(var(--primary) / .45);
//   border-bottom:1px solid hsl(var(--primary) / .45);
// }
// .av-sheet--main{background:var(--av-bg)}

// /* Bowed leading/trailing edge. Travels with the sheet while its own scaleY bows & flattens. */
// .av-cap{position:absolute;left:-2%;right:-2%;height:calc(var(--av-cap) + 1px);background:inherit}
// .av-cap--top{bottom:calc(100% - 1px);border-radius:50% 50% 0 0 / 100% 100% 0 0;transform-origin:50% 100%}
// .av-cap--bottom{top:calc(100% - 1px);border-radius:0 0 50% 50% / 0 0 100% 100%;transform-origin:50% 0}

// /* The pane rides with the main sheet (same keyframes) and clips; the stage inside it
//    counter-moves by the exact opposite, so the stage is stationary in viewport space
//    while being revealed. Transform-only: no per-frame repaint of a viewport-sized layer. */
// .av-pane{position:absolute;inset:0;overflow:hidden;will-change:transform}
// .av-stage{
//   position:absolute;inset:0;display:flex;flex-direction:column;justify-content:space-between;
//   padding:
//     calc(clamp(1.25rem,3.5vw,2.75rem) + env(safe-area-inset-top,0px))
//     clamp(1.5rem,5vw,4.5rem)
//     calc(clamp(1.25rem,3.5vw,2.75rem) + env(safe-area-inset-bottom,0px));
//   will-change:transform;
// }
// .av-grain{
//   position:absolute;inset:0;pointer-events:none;opacity:.045;
//   background-image:url("${getGrain()}");
//   background-size:${GRAIN_SIZE}px ${GRAIN_SIZE}px;
// }

// /* Stage furniture & 2-column layout */
// .av-bar{
//   display:flex;align-items:center;justify-content:space-between;gap:1rem;
//   font:500 11.5px/1.2 var(--av-sans);letter-spacing:.12em;text-transform:uppercase;
//   color:var(--av-dim);font-variant-numeric:tabular-nums lining-nums;
// }
// .av-bar--top{padding-bottom:.85rem}
// .av-bar--bot{padding-top:.85rem}
// .av-roman{font:italic 400 15px/1 var(--av-serif);color:var(--av-primary);margin-right:.55rem;letter-spacing:0;text-transform:none}
// .av-amh{font-family:var(--av-serif);letter-spacing:.04em;text-transform:none;font-size:13px}
// .av-rule{height:1px;background:linear-gradient(90deg,var(--av-seam) 50%,transparent 0) 0 0/12px 1px repeat-x}

// .av-center{
//   margin:auto 0;align-self:center;width:100%;max-width:1140px;
//   display:grid;grid-template-columns:1fr;gap:2.25rem;align-items:center;
// }
// @media (min-width:768px){
//   .av-center{grid-template-columns:auto 1fr;gap:clamp(2.75rem,5.5vw,5.25rem)}
// }

// .av-loom{
//   position:relative;display:grid;place-items:center;
//   width:clamp(8.75rem,15vw,11.75rem);height:clamp(8.75rem,15vw,11.75rem);
//   will-change:transform;
// }
// .av-loom::before{
//   content:"";position:absolute;inset:-18%;border-radius:50%;pointer-events:none;
//   background:radial-gradient(closest-side,hsl(var(--primary) / .18),transparent);
// }
// .av-ring{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
// .av-tibeb{position:relative;width:54%;height:54%;overflow:visible;color:var(--av-primary)}
// .av-t{transform-box:view-box;transform-origin:22px 22px}
// .av-ghost{opacity:.22;transform:scale(1.14)}
// .av-rotor{transform-box:view-box;transform-origin:90px 90px;transform:rotate(-16deg)}

// /* If the destination is slow, the stage shouldn't read as frozen: the glow breathes.
//    Opacity + transform only, so it stays smooth while the route mounts. */
// [data-auth-veil][data-phase="wait"] .av-loom::before{
//   animation:av-breathe 2.4s ${EASE_IN_OUT} infinite alternate;
// }
// @keyframes av-breathe{
//   from{opacity:1;transform:scale(1)}
//   to{opacity:.5;transform:scale(.94)}
// }
// @media (prefers-reduced-motion:reduce){
//   [data-auth-veil] .av-loom::before{animation:none!important}
// }

// .av-sub{font:italic 300 clamp(.95rem,.85rem + .35vw,1.15rem)/1.3 var(--av-serif);color:var(--av-primary);margin:0 0 .55rem}
// .av-headline{
//   margin:0;font-family:var(--av-serif);font-weight:300;
//   font-size:clamp(2.25rem,1.25rem + 4vw,4.5rem);line-height:1.04;letter-spacing:-.028em;
//   color:var(--av-ink);text-wrap:balance;
// }
// .av-w{display:inline-block;vertical-align:top;overflow:hidden;padding-bottom:.18em;margin-bottom:-.18em}
// .av-wi{display:inline-block;will-change:transform}

// .av-meta{margin-top:1.35rem;display:flex;align-items:center;gap:1.1rem;max-width:26rem}
// .av-track{flex:1;height:2px;border-radius:2px;background:rgba(248,250,252,.1);overflow:hidden}
// /* Slides inside the overflow-hidden track: a transform, so the bar keeps moving
//    even when the main thread is busy mounting the next route. */
// .av-fill{display:block;width:100%;height:100%;background:linear-gradient(90deg,${VIOLET},var(--av-primary),${EMERALD});will-change:transform}
// .av-state{
//   min-width:5.75rem;text-align:left;
//   font:500 12px/1 var(--av-sans);letter-spacing:.08em;text-transform:uppercase;color:var(--av-dim);
// }
// `;

// function ensureStyles() {
//   if (document.getElementById(STYLE_ID)) return;
//   const el = document.createElement("style");
//   el.id = STYLE_ID;
//   el.textContent = buildCss();
//   document.head.appendChild(el);
// }

// /* ─────────────────────────── build ─────────────────────────── */

// const splitWords = (text: string) =>
//   text
//     .split(" ")
//     .map((w) => `<span class="av-w"><span class="av-wi" data-word>${w}</span></span>`)
//     .join(" ");

// function build(kind: Kind) {
//   const enter = kind === "enter";
//   const dir: "up" | "down" = enter ? "up" : "down";
//   const cap = Math.round(Math.min(96, Math.max(44, window.innerHeight * 0.085)));
//   const leadEdge = dir === "up" ? "top" : "bottom";
//   const trailEdge = dir === "up" ? "bottom" : "top";

//   const roman = enter ? "I." : "II.";
//   const kicker = enter ? "AMANA · ADDIS ABABA" : "AMANA · SIGNED OUT";
//   const subtitle = enter ? "Pulling up today’s records" : "Everything is saved";
//   const headline = enter ? "Let’s see where things stand." : "See you next time.";
//   const amharic = enter ? "አማና · እንኳን ደህና መጡ" : "አማና · በሰላም";
//   const stateFrom = enter ? "Loading" : "Closing";
//   const stateTo = enter ? "Ready" : "Done";

//   const root = document.createElement("div");
//   root.setAttribute("aria-hidden", "true");
//   root.setAttribute("data-auth-veil", kind);
//   root.setAttribute("data-lenis-prevent", "");
//   root.style.setProperty("--av-cap", `${cap}px`);
//   root.style.setProperty("--av-bg", enter ? WARM_OBSIDIAN : INK);

//   const caps = `<i class="av-cap av-cap--top"></i><i class="av-cap av-cap--bottom"></i>`;

//   root.innerHTML = `
//     <div class="av-shade" data-shade></div>
//     <div class="av-sheet av-sheet--vellum" data-vellum>${caps}</div>
//     <div class="av-sheet av-sheet--main" data-main>${caps}</div>

//     <div class="av-pane" data-pane>
//       <div class="av-stage" data-stage>
//         <div class="av-grain"></div>

//         <div>
//           <div class="av-bar av-bar--top" data-bar>
//             <span><em class="av-roman">${roman}</em>${kicker}</span>
//             <span class="av-amh">${amharic}</span>
//           </div>
//           <div class="av-rule" data-rule></div>
//         </div>

//         <div class="av-center">
//           <div class="av-loom" data-loom>
//             <svg viewBox="0 0 180 180" class="av-ring" aria-hidden="true">
//               <defs>
//                 <linearGradient id="avRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
//                   <stop offset="0%" style="stop-color:${VIOLET}" />
//                   <stop offset="55%" style="stop-color:hsl(var(--primary))" />
//                   <stop offset="100%" style="stop-color:${EMERALD}" />
//                 </linearGradient>
//               </defs>
//               <circle cx="90" cy="90" r="${RING_R}" fill="none" stroke="rgba(248,250,252,0.07)" stroke-width="2" />
//               <g stroke="rgba(248,250,252,0.22)" stroke-width="1">
//                 <line x1="90" y1="10" x2="90" y2="15" />
//                 <line x1="90" y1="165" x2="90" y2="170" />
//                 <line x1="10" y1="90" x2="15" y2="90" />
//                 <line x1="165" y1="90" x2="170" y2="90" />
//               </g>
//               <g class="av-rotor" data-rotor>
//                 <circle data-arc cx="90" cy="90" r="${RING_R}" fill="none"
//                   stroke="url(#avRingGrad)" stroke-width="2.75" stroke-linecap="round"
//                   stroke-dasharray="${ARC} ${RING_C * 2}" />
//               </g>
//             </svg>

//             <svg viewBox="0 0 44 44" fill="none" class="av-tibeb" aria-hidden="true">
//               <g class="av-t av-ghost" data-ghost>
//                 <rect x="22" y="3" width="26.87" height="26.87" rx="4" transform="rotate(45 22 3)"
//                   stroke="${OCHRE}" stroke-width="0.75" stroke-dasharray="3 3" />
//               </g>
//               <g class="av-t" data-diamond>
//                 <rect data-rect x="22" y="3" width="26.87" height="26.87" rx="4" transform="rotate(45 22 3)"
//                   stroke="currentColor" stroke-width="1.5" stroke-opacity="0.48"
//                   stroke-dasharray="${RECT_LEN} ${RECT_LEN * 2}" />
//               </g>
//               <g class="av-t" data-star-g>
//                 <path data-star d="${TIBEB_STAR_D}" stroke="currentColor" stroke-width="1.5"
//                   stroke-linecap="round" stroke-linejoin="round" fill="currentColor" fill-opacity="0.18"
//                   stroke-dasharray="${STAR_LEN} ${STAR_LEN * 2}" />
//               </g>
//               <circle class="av-t" data-core cx="22" cy="22" r="4" fill="currentColor" />
//             </svg>
//           </div>

//           <div>
//             <p class="av-sub" data-sub>${subtitle}</p>
//             <h2 class="av-headline">${splitWords(headline)}</h2>
//             <div class="av-meta" data-meta>
//               <div class="av-track"><i class="av-fill" data-fill></i></div>
//               <span class="av-state" data-state>${stateFrom}</span>
//             </div>
//           </div>
//         </div>

//         <div>
//           <div class="av-rule" data-rule></div>
//           <div class="av-bar av-bar--bot" data-bar>
//             <span>AMANA · DIRECT FAMILY AID</span>
//             <span>ADDIS ABABA</span>
//           </div>
//         </div>
//       </div>
//     </div>
//   `;

//   const q = <E extends Element = HTMLElement>(s: string) =>
//     root.querySelector(s) as E;
//   const qa = <E extends Element = HTMLElement>(s: string) =>
//     Array.from(root.querySelectorAll<E>(s));
//   const sheet = (el: HTMLElement) => ({
//     el,
//     lead: el.querySelector<HTMLElement>(`.av-cap--${leadEdge}`)!,
//     trail: el.querySelector<HTMLElement>(`.av-cap--${trailEdge}`)!,
//   });

//   return {
//     enter,
//     dir,
//     cap,
//     stateTo,
//     root,
//     shade: q("[data-shade]"),
//     vellum: sheet(q("[data-vellum]")),
//     main: sheet(q("[data-main]")),
//     pane: q("[data-pane]"),
//     stage: q("[data-stage]"),
//     loom: q("[data-loom]"),
//     bars: qa("[data-bar]"),
//     rules: qa("[data-rule]"),
//     sub: q("[data-sub]"),
//     words: qa("[data-word]"),
//     meta: q("[data-meta]"),
//     fill: q("[data-fill]"),
//     state: q("[data-state]"),
//     arc: q<SVGCircleElement>("[data-arc]"),
//     rotor: q<SVGGElement>("[data-rotor]"),
//     ghost: q<SVGGElement>("[data-ghost]"),
//     diamond: q<SVGGElement>("[data-diamond]"),
//     rect: q<SVGRectElement>("[data-rect]"),
//     starG: q<SVGGElement>("[data-star-g]"),
//     star: q<SVGPathElement>("[data-star]"),
//     core: q<SVGCircleElement>("[data-core]"),
//   };
// }

// type Veil = ReturnType<typeof build>;

// /* ─────────────────────────── phases ─────────────────────────── */

// /** Editorial furniture arriving as the curtain claims the screen. */
// function stageIn(v: Veil) {
//   const d = T.stageAt;
//   const ruleFrom = v.enter ? "inset(0 100% 0 0)" : "inset(0 0 0 100%)";
//   const wordFrom = v.enter ? "translateY(115%)" : "translateY(-115%)";

//   v.rules.forEach((el, i) =>
//     anim(el, { clipPath: [ruleFrom, "inset(0 0 0 0)"] }, ms(640), {
//       delay: d + i * ms(55),
//       easing: EASE_EDITORIAL,
//     })
//   );
//   v.bars.forEach((el, i) =>
//     anim(
//       el,
//       { opacity: [0, 1], transform: ["translateY(6px)", "translateY(0px)"] },
//       ms(420),
//       { delay: d + ms(30) + i * ms(45), easing: EASE_EDITORIAL }
//     )
//   );
//   anim(
//     v.sub,
//     { opacity: [0, 1], transform: ["translateY(10px)", "translateY(0px)"] },
//     ms(520),
//     { delay: d + ms(40), easing: EASE_EDITORIAL }
//   );
//   v.words.forEach((w, i) =>
//     anim(w, { transform: [wordFrom, "translateY(0%)"] }, ms(620), {
//       delay: d + ms(70) + i * ms(60),
//       easing: EASE_EDITORIAL,
//     })
//   );
//   anim(
//     v.meta,
//     { opacity: [0, 1], transform: ["translateY(8px)", "translateY(0px)"] },
//     ms(460),
//     { delay: d + ms(160), easing: EASE_EDITORIAL }
//   );
// }

// /** Sign-in: the loom weaves itself in full view. Progress fills to 80%. */
// function markEnter(v: Veil) {
//   const d = T.markAt;
//   const w = T.weaveDur;
//   return [
//     anim(v.arc, { strokeDashoffset: [ARC, 0] }, w + ms(60), {
//       delay: d,
//       easing: EASE_EDITORIAL,
//     }),
//     anim(v.rotor, { transform: ["rotate(-76deg)", "rotate(-16deg)"] }, w + ms(100), {
//       delay: d,
//       easing: EASE_EDITORIAL,
//     }),
//     anim(v.rect, { strokeDashoffset: [RECT_LEN, 0] }, w - ms(60), { delay: d }),
//     anim(
//       v.diamond,
//       { transform: ["rotate(-45deg) scale(0.86)", "rotate(0deg) scale(1)"] },
//       w,
//       { delay: d }
//     ),
//     anim(
//       v.ghost,
//       {
//         opacity: [0, 0.22],
//         transform: ["rotate(45deg) scale(1.24)", "rotate(0deg) scale(1.14)"],
//       },
//       w + ms(60),
//       { delay: d }
//     ),
//     anim(v.star, { strokeDashoffset: [STAR_LEN, 0] }, w - ms(80), {
//       delay: d + ms(110),
//     }),
//     anim(v.star, { fillOpacity: [0, 0.18] }, ms(340), { delay: d + ms(440) }),
//     anim(
//       v.starG,
//       { transform: ["rotate(-22.5deg) scale(0.88)", "rotate(0deg) scale(1)"] },
//       w - ms(40),
//       { delay: d + ms(110) }
//     ),
//     anim(
//       v.core,
//       [
//         { transform: "scale(0.5)", opacity: 0 },
//         { transform: "scale(1.16)", opacity: 1, offset: 0.6 },
//         { transform: "scale(1)", opacity: 1 },
//       ],
//       ms(460),
//       { delay: d + ms(320) }
//     ),
//     anim(v.fill, { transform: ["translateX(-100%)", "translateX(-20%)"] }, w, {
//       delay: d,
//       easing: EASE_EDITORIAL,
//     }),
//   ];
// }

// /** Sign-out: the loom un-weaves in full view. Same Navbar hover direction (+45°). */
// function markExit(v: Veil) {
//   const d = T.markAt;
//   const w = T.weaveDur;
//   const e = { easing: EASE_IN_OUT };
//   return [
//     anim(
//       v.core,
//       [
//         { transform: "scale(1)", opacity: 1 },
//         { transform: "scale(0.5)", opacity: 0 },
//       ],
//       ms(320),
//       { delay: d + ms(180) }
//     ),
//     anim(v.star, { fillOpacity: [0.18, 0] }, ms(260), { delay: d + ms(40) }),
//     anim(v.star, { strokeDashoffset: [0, STAR_LEN] }, w - ms(80), {
//       delay: d + ms(100),
//       ...e,
//     }),
//     anim(
//       v.starG,
//       { transform: ["rotate(0deg) scale(1)", "rotate(22.5deg) scale(0.88)"] },
//       w - ms(40),
//       { delay: d + ms(100), ...e }
//     ),
//     anim(v.rect, { strokeDashoffset: [0, RECT_LEN] }, w - ms(60), {
//       delay: d + ms(130),
//       ...e,
//     }),
//     anim(
//       v.diamond,
//       { transform: ["rotate(0deg) scale(1)", "rotate(45deg) scale(0.88)"] },
//       w,
//       { delay: d + ms(70), ...e }
//     ),
//     anim(
//       v.ghost,
//       {
//         opacity: [0.22, 0],
//         transform: ["rotate(0deg) scale(1.14)", "rotate(-45deg) scale(1.24)"],
//       },
//       w,
//       { delay: d + ms(70), ...e }
//     ),
//     anim(v.arc, { strokeDashoffset: [0, ARC] }, w - ms(40), {
//       delay: d + ms(50),
//       ...e,
//     }),
//     anim(v.rotor, { transform: ["rotate(-16deg)", "rotate(-95deg)"] }, w + ms(40), {
//       delay: d + ms(50),
//       ...e,
//     }),
//     anim(v.fill, { transform: ["translateX(-100%)", "translateX(-20%)"] }, w, {
//       delay: d,
//       easing: EASE_EDITORIAL,
//     }),
//   ];
// }

// /**
//  * Wipe In:
//  * - Pushes the app root into Z-depth (around the viewport center).
//  * - Sweeps vellum pre-veil + obsidian main sheet with a mid-sweep bow peak.
//  * - The clipping pane rides with the main sheet while the stage counter-moves
//  *   by the exact opposite, so the stage is revealed in place. All compositor.
//  */
// function cover(v: Veil, app: HTMLElement | null, reduced: boolean) {
//   if (reduced) {
//     return {
//       covered: whenDone([
//         anim(v.root, { opacity: [0, 1] }, 160, { easing: "ease-out" }),
//       ]),
//       marked: sleep(250),
//     };
//   }

//   const { below, above } = edges(v.cap);
//   const sheetFrom = v.dir === "up" ? below : above;
//   const stageFrom = v.dir === "up" ? above : below;
//   const sweep = [{ transform: sheetFrom }, { transform: "translateY(0px)" }];
//   const counter = [{ transform: stageFrom }, { transform: "translateY(0px)" }];

//   // Cap bows out at mid-velocity (offset 0.45) and snaps flat (scaleY 0) on arrival
//   const bowIn = [
//     { transform: "scaleY(0.15)" },
//     { transform: "scaleY(1)", offset: 0.45 },
//     { transform: "scaleY(0)" },
//   ];

//   const lead = { easing: EASE_SWEEP };
//   const follow = { easing: EASE_SWEEP, delay: T.lag };

//   const swept = [
//     anim(v.vellum.el, sweep, T.sweep, lead),
//     anim(v.vellum.lead, bowIn, T.sweep, lead),
//     anim(v.main.el, sweep, T.sweep, follow),
//     anim(v.main.lead, bowIn, T.sweep, follow),
//     anim(v.pane, sweep, T.sweep, follow),
//     anim(v.stage, counter, T.sweep, follow),
//     anim(v.shade, { opacity: [0, 0.55] }, T.sweep, lead),
//   ];

//   if (app) {
//     const shiftY = v.dir === "up" ? "-22px" : "22px";
//     anim(
//       app,
//       [
//         { transform: "translateY(0px) scale(1)" },
//         { transform: `translateY(${shiftY}) scale(0.968)` },
//       ],
//       T.sweep + T.lag,
//       { easing: EASE_SWEEP }
//     );
//   }

//   stageIn(v);

//   const markAnims = v.enter ? markEnter(v) : markExit(v);
//   return {
//     covered: whenDone(swept),
//     marked: whenDone(markAnims).then(() => sleep(T.holdPreLock)),
//   };
// }

// /**
//  * Destination is "ready" once its route has mounted and no skeleton
//  * (`role=status` + `aria-busy`) is left. Re-checked on a short timer instead of
//  * every frame: the selector walks the whole document, and the main thread is
//  * exactly what the destination route is trying to use right now.
//  */
// async function viewReady() {
//   await frames(2);
//   const t0 = performance.now();
//   const busy = () => document.querySelector('[role="status"][aria-busy="true"]');
//   while (busy() && performance.now() - t0 < T.readyCeiling) {
//     await sleep(T.readyPoll);
//   }
// }

// function setState(v: Veil) {
//   v.state.textContent = v.stateTo;
//   v.state.style.color = "hsl(var(--primary))";
// }

// function complete(v: Veil, reduced: boolean, ok = true) {
//   if (reduced) {
//     if (ok) setState(v);
//     return Promise.resolve();
//   }
//   if (!ok) return Promise.resolve();

//   // Status word: slip out, swap while invisible, slip back in. No instant text pop.
//   const swap = whenDone([
//     anim(
//       v.state,
//       { opacity: [1, 0], transform: ["translateY(0px)", "translateY(-5px)"] },
//       ms(110),
//       { easing: EASE_OUT }
//     ),
//   ]).then(() => {
//     setState(v);
//     return whenDone([
//       anim(
//         v.state,
//         { opacity: [0, 1], transform: ["translateY(5px)", "translateY(0px)"] },
//         ms(220),
//         { easing: EASE_OUT }
//       ),
//     ]);
//   });

//   const lock = v.enter
//     ? [
//         { transform: "rotate(0deg) scale(1)" },
//         { transform: "rotate(45deg) scale(1.04)" },
//       ]
//     : [
//         { transform: "rotate(45deg) scale(0.88)" },
//         { transform: "rotate(90deg) scale(0.82)" },
//       ];

//   const settle = [
//     anim(v.fill, { transform: ["translateX(-20%)", "translateX(0%)"] }, T.complete, {
//       easing: EASE_EDITORIAL,
//     }),
//     anim(v.diamond, lock, T.complete, { easing: EASE_OUT }),
//   ];
//   // The open arc closes with the bar: ring and progress now agree on "done".
//   if (v.enter) {
//     settle.push(
//       anim(
//         v.arc,
//         {
//           strokeDasharray: [`${ARC} ${RING_C * 2}`, `${RING_C} ${RING_C * 2}`],
//         },
//         T.complete,
//         { easing: EASE_EDITORIAL }
//       )
//     );
//   }

//   return Promise.all([swap, whenDone(settle)]).then(() => undefined);
// }

// /**
//  * Wipe Out:
//  * - Holds for `T.leaveAt` so you can read the completed state.
//  * - Words slip out through the far side of their masks, then the sheets and the
//  *   pane sweep off-screen in the same vertical vector (stage counter-moving so it
//  *   stays put until the edge passes) while pulling `app` into focus.
//  */
// function uncover(v: Veil, app: HTMLElement | null, reduced: boolean) {
//   if (reduced) {
//     if (app) app.getAnimations().forEach((a) => a.cancel());
//     return whenDone([
//       anim(v.root, { opacity: [1, 0] }, 160, { easing: "ease-out" }),
//     ]);
//   }

//   const { below, above } = edges(v.cap);
//   const sheetAway = v.dir === "up" ? above : below;
//   const stageAway = v.dir === "up" ? below : above;
//   const leave = [{ transform: "translateY(0px)" }, { transform: sheetAway }];
//   const counter = [{ transform: "translateY(0px)" }, { transform: stageAway }];
//   const sag = [
//     { transform: "scaleY(0)" },
//     { transform: "scaleY(1)", offset: 0.35 },
//     { transform: "scaleY(0.2)" },
//   ];
//   const wordOut = v.dir === "up" ? "translateY(-115%)" : "translateY(115%)";

//   const at = T.leaveAt;
//   const main = { easing: EASE_SWEEP, delay: at };
//   const vellum = { easing: EASE_SWEEP, delay: at + T.lag };

//   const anims = [
//     ...v.words.map((w, i) =>
//       anim(
//         w,
//         [{ transform: "translateY(0%)" }, { transform: wordOut }],
//         ms(320),
//         { delay: Math.max(0, at - ms(120)) + i * ms(28), easing: EASE_SWEEP }
//       )
//     ),
//     anim(
//       v.loom,
//       [
//         { transform: "scale(1)", opacity: 1 },
//         { transform: "scale(0.93)", opacity: 0 },
//       ],
//       ms(360),
//       { delay: at, easing: EASE_SWEEP }
//     ),
//     anim(v.main.el, leave, T.leave, main),
//     anim(v.main.trail, sag, T.leave, main),
//     anim(v.pane, leave, T.leave, main),
//     anim(v.stage, counter, T.leave, main),
//     anim(v.vellum.el, leave, T.leave, vellum),
//     anim(v.vellum.trail, sag, T.leave, vellum),
//     anim(v.shade, { opacity: [0.55, 0] }, T.leave, main),
//   ];

//   if (app) {
//     const enterFromY = v.dir === "up" ? "20px" : "-20px";
//     anims.push(
//       anim(
//         app,
//         [
//           { transform: `translateY(${enterFromY}) scale(1.022)` },
//           { transform: "translateY(0px) scale(1)" },
//         ],
//         T.leave + ms(140),
//         { delay: at, easing: EASE_EDITORIAL }
//       )
//     );
//   }

//   return whenDone(anims).then(() => {
//     if (app) {
//       app.getAnimations().forEach((a) => a.cancel());
//     }
//   });
// }

// /* ─────────────────────────── orchestration ─────────────────────────── */

// function announce(text: string) {
//   const el = document.createElement("div");
//   el.setAttribute("role", "status");
//   el.style.cssText =
//     "position:fixed;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap";
//   document.body.appendChild(el);
//   setTimeout(() => (el.textContent = text), 50);
//   return el;
// }

// async function run(kind: Kind, work: () => Promise<void> | void) {
//   // Re-entrancy guard: never stack veils, just do the work.
//   if (active) {
//     await work();
//     return;
//   }
//   active = true;
//   (window as any).__isTransitioning = true; // keeps AuthRedirectRouteDashboard from bouncing us

//   const reduced = prefersReduced();
//   const app = getAppRoot();
//   const wasInert = Boolean(app?.inert);
//   const prevVisibility = app?.style.visibility ?? "";
//   const prevOrigin = app?.style.transformOrigin ?? "";
//   if (app) {
//     app.inert = true;
//     if (!reduced) app.style.transformOrigin = viewportOrigin(app);
//   }
//   const live = announce(kind === "enter" ? "Signing in" : "Signing out");

//   // Coordinate with Navbar.tsx's force-hide-nav listener so the masthead stays tucked
//   window.dispatchEvent(
//     new CustomEvent("force-hide-nav", { detail: { hidden: true } })
//   );

//   const st = {
//     pending: undefined as Promise<void> | undefined,
//     failed: false,
//     error: undefined as unknown,
//     timedOut: false,
//   };
//   const runWork = () =>
//     (st.pending = Promise.resolve()
//       .then(work)
//       .catch((error: unknown) => {
//         st.failed = true;
//         st.error = error;
//       }));

//   let v: Veil | undefined;
//   let ceiling: ReturnType<typeof setTimeout> | undefined;

//   try {
//     ensureStyles();
//     v = build(kind);
//     // Wheel must be cancelable (touch is handled by `touch-action: none`, so no
//     // non-passive touchmove listener is needed).
//     v.root.addEventListener("wheel", (e) => e.preventDefault(), { passive: false });
//     document.body.appendChild(v.root);

//     const { covered, marked } = cover(v, app, reduced);
//     await covered;

//     // The app is fully behind the veil: stop painting it while the new route mounts,
//     // so its first paint doesn't compete with the loom for the main thread.
//     if (app && !reduced) app.style.visibility = "hidden";

//     // Dashboard3's 5-minute entrance cache: clear before it mounts so its words
//     // and retention ring animate fresh as the sheet lifts.
//     if (kind === "enter") {
//       try {
//         sessionStorage.removeItem(DASH_ANIM_CACHE_KEY);
//       } catch {
//         /* ignore storage restrictions */
//       }
//     }

//     // Let the covered frame present before the (possibly long) route mount starts.
//     await frames(2);

//     st.timedOut = await Promise.race([
//       runWork().then(() => false),
//       new Promise<boolean>((r) => {
//         ceiling = setTimeout(() => r(true), T.workCeiling);
//       }),
//     ]);
//     clearTimeout(ceiling);
//     await marked;
//     if (!reduced) v.root.dataset.phase = "wait";

//     const ok = !st.failed && !st.timedOut;
//     if (ok) await viewReady();

//     // Paint the destination again well before the sheet lifts (hold + complete ≈ 0.6s).
//     if (app) app.style.visibility = prevVisibility;
//     await complete(v, reduced, ok);
//     await uncover(v, app, reduced);
//   } catch (err) {
//     console.error("[authTransition]", err);
//     if (!st.pending) {
//       try {
//         await work();
//       } catch (error) {
//         st.failed = true;
//         st.error = error;
//       }
//     }
//   } finally {
//     clearTimeout(ceiling);
//     if (app) {
//       app.getAnimations().forEach((a) => a.cancel());
//       app.inert = wasInert;
//       app.style.visibility = prevVisibility;
//       app.style.transformOrigin = prevOrigin;
//     }
//     v?.root.remove();
//     live.remove();
//     window.dispatchEvent(
//       new CustomEvent("force-hide-nav", { detail: { hidden: false } })
//     );
//     const release = () => {
//       (window as any).__isTransitioning = false;
//       active = false;
//     };
//     if (st.timedOut && st.pending) void st.pending.then(release);
//     else release();
//   }

//   if (st.failed) throw st.error;
// }

// /* ─────────────────────────── idle prewarm ─────────────────────────── */

// // First transition shouldn't pay for style injection, the grain tile, or a font swap.
// const FONT_PROBES: ReadonlyArray<readonly [string, string]> = [
//   ["300 1em Newsreader", "Aa"],
//   ["italic 300 1em Newsreader", "Aa"],
//   ["500 1em 'Hanken Grotesk'", "Aa"],
//   ["400 1em 'Noto Serif Ethiopic'", "አማና"],
// ];

// function prewarm() {
//   try {
//     ensureStyles();
//   } catch {
//     /* non-fatal: run() will try again */
//   }
//   FONT_PROBES.forEach(([font, text]) => {
//     document.fonts?.load(font, text).catch(() => undefined);
//   });
// }

// if (typeof window !== "undefined") {
//   const schedule: (cb: () => void) => void =
//     "requestIdleCallback" in window
//       ? (cb) => void window.requestIdleCallback(cb, { timeout: 4000 })
//       : (cb) => void setTimeout(cb, 1500);
//   schedule(prewarm);
// }

// /** Login → app. `work` should navigate to the destination. */
// export const playSignIn = (work: () => Promise<void> | void) => run("enter", work);

// /** App → login. `work` should log out, then navigate to /login. */
// export const playSignOut = (work: () => Promise<void> | void) => run("exit", work);

type Kind = "enter" | "exit";
type Theme = "dark" | "light";
type MaybeInert = HTMLElement & { inert?: boolean };

const DASH_ANIM_CACHE_KEY = "dash5_anim_time"; // Dashboard3's ANIM_CACHE_KEY
const STYLE_ID = "av-style-merged";

// Master pacing knob: 1.0 = ~2.45s total (~1.35s stationary stage time).
// Bump to 1.15–1.25 for slower/more theatrical, or 0.85 for snappier.
const SPEED = 1.0;
const ms = (n: number) => Math.round(n * SPEED);

// Dark sheets
const INK = "#090d16";
const WARM_OBSIDIAN = "#0c0a09";
// Light sheets
const PAPER_COOL = "#f1f4f9"; // sign-out (light)
const PAPER_WARM = "#faf7f2"; // sign-in (light)

const OCHRE = "#d97706";
const VIOLET = "#8b5cf6";
const EMERALD = "#10b981";

// Studio curves
const EASE_SWEEP = "cubic-bezier(0.76, 0, 0.24, 1)"; // Symmetric high-tension wipe
const EASE_OUT = "cubic-bezier(0.23, 1, 0.32, 1)"; // Navbar TibebEmblem curve
const EASE_EDITORIAL = "cubic-bezier(0.16, 1, 0.3, 1)"; // Dashboard3 editorial settle
const EASE_IN_OUT = "cubic-bezier(0.77, 0, 0.175, 1)";

const T = {
  sweep: ms(640), // Curtain wipe in
  lag: ms(65), // Tight vellum pre-veil lead
  stageAt: ms(320), // Rules, bars, and split-words start as curtain crosses center
  markAt: ms(440), // Loom weave starts right as the obsidian sheet claims the screen
  weaveDur: ms(780), // Deliberate Tibeb diamond & 8-point star threading
  holdPreLock: ms(220), // Breathing room to read the headline & woven emblem
  complete: ms(360), // Final 20% bar fill + ring close + state swap
  leaveAt: ms(300), // Hold the completed state before words slip out & curtain parts
  leave: ms(660), // Curtain wipe out
  workCeiling: 5100,
  readyCeiling: 2100,
  readyPoll: 80, // viewReady re-check interval (was: every frame)
} as const;

// TibebEmblem geometry from Navbar.tsx (viewBox 0 0 44 44), pre-measured so we
// never read layout. rect: 4·(26.87 − 2·4) + 2π·4 ≈ 100.61. star: 8·√(4.5² + 8.5²) ≈ 76.94.
const RECT_LEN = 100.61;
const STAR_LEN = 76.94;
const TIBEB_STAR_D =
  "M22 9L26.5 17.5L35 22L26.5 26.5L22 35L17.5 26.5L9 22L17.5 17.5L22 9Z";

const RING_R = 72;
const RING_C = 2 * Math.PI * RING_R;
const ARC = RING_C * 0.82; // open arc, gap toward the upper right (closes on enter-complete)

let active = false;

/* ─────────────────────────── helpers ─────────────────────────── */

const prefersReduced = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Follow the app's theme: in Tailwind class mode, `.dark` on <html> = dark; absence = light. */
function resolveTheme(): Theme {
  if (typeof document === "undefined") return "dark";
  const el = document.documentElement;
  if (el.classList.contains("dark")) return "dark";
  if (el.classList.contains("light")) return "light";
  const attr = el.getAttribute("data-theme");
  if (attr === "dark" || attr === "light") return attr;

  try {
    const stored = localStorage.getItem("theme");
    if (stored === "dark") return "dark";
    if (stored === "light") return "light";
    if (stored === "system") {
      return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }
  } catch {
    /* ignore storage access issues */
  }

  // In Tailwind class mode, absence of the .dark class defines light mode.
  return "light";
}

const sleep = (duration: number) =>
  new Promise<void>((r) => setTimeout(r, duration));

// rAF is paused in hidden tabs, so every frame wait carries a timer fallback.
// The fallback is cleared as soon as the frames land (no dangling timers).
const frames = (n = 2) =>
  new Promise<void>((resolve) => {
    const timer = setTimeout(resolve, 120);
    const step = (i: number) => {
      if (i <= 0) {
        clearTimeout(timer);
        resolve();
      } else {
        requestAnimationFrame(() => step(i - 1));
      }
    };
    step(n);
  });

const anim = (
  el: Element,
  keyframes: Keyframe[] | PropertyIndexedKeyframes,
  duration: number,
  opts: { delay?: number; easing?: string } = {}
) =>
  el.animate(keyframes, {
    duration,
    delay: opts.delay ?? 0,
    easing: opts.easing ?? EASE_OUT,
    fill: "both",
  });

function whenDone(anims: Animation[]): Promise<void> {
  const end = Math.max(
    0,
    ...anims.map((a) => Number(a.effect?.getComputedTiming().endTime ?? 0))
  );
  let timer: ReturnType<typeof setTimeout> | undefined;
  return Promise.race([
    Promise.all(anims.map((a) => a.finished.catch(() => undefined))),
    new Promise<void>((r) => {
      timer = setTimeout(r, end + 500);
    }),
  ]).then(() => clearTimeout(timer));
}

const getAppRoot = (): MaybeInert | null =>
  (document.querySelector("[data-transition-root]") ||
    document.getElementById("root") ||
    document.getElementById("__next")) as MaybeInert | null;

// The depth push should scale around what the person is looking at, not around
// the middle of a possibly very tall page.
const viewportOrigin = (app: HTMLElement) => {
  const r = app.getBoundingClientRect();
  return `${window.innerWidth / 2 - r.left}px ${window.innerHeight / 2 - r.top}px`;
};

// Edge offsets in element-relative units, shared by sheets and their counter-moving stage.
const edges = (cap: number) => ({
  below: `translateY(calc(100% + ${cap}px))`,
  above: `translateY(calc(-100% - ${cap}px))`,
});

/* ─────────────────────────── grain ─────────────────────────── */

// A plain bitmap tile is far cheaper to paint than an SVG feTurbulence image,
// which has to be filter-rasterised on the first frame the veil appears.
// Light mode needs dark speckle (white speckle vanishes on paper), so the tile
// is generated and cached per theme.
const GRAIN_SIZE = 160;
const grainFallback = (c: 0 | 1) =>
  `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 ${c} 0 0 0 0 ${c} 0 0 0 0 ${c} 0 0 0 .6 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E`;

const grainCache: Partial<Record<Theme, string>> = {};
function getGrain(theme: Theme) {
  const hit = grainCache[theme];
  if (hit) return hit;
  const tone = theme === "dark" ? 255 : 0;
  try {
    const c = document.createElement("canvas");
    c.width = c.height = GRAIN_SIZE;
    const ctx = c.getContext("2d");
    if (!ctx) throw new Error("no 2d context");
    const img = ctx.createImageData(GRAIN_SIZE, GRAIN_SIZE);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      d[i] = d[i + 1] = d[i + 2] = tone;
      d[i + 3] = Math.random() * 150;
    }
    ctx.putImageData(img, 0, 0);
    return (grainCache[theme] = c.toDataURL("image/png"));
  } catch {
    return (grainCache[theme] = grainFallback(theme === "dark" ? 1 : 0));
  }
}

/* ─────────────────────────── styles ─────────────────────────── */

const buildCss = () => `
[data-auth-veil]{
  --av-primary:hsl(var(--primary));
  --av-serif:"Newsreader","Noto Serif Ethiopic",ui-serif,Georgia,serif;
  --av-sans:"Hanken Grotesk","Noto Sans Ethiopic",ui-sans-serif,system-ui,sans-serif;
  position:fixed;inset:0;z-index:2147483000;
  overflow:hidden;pointer-events:all;user-select:none;cursor:progress;
  touch-action:none;overscroll-behavior:none;
  contain:layout paint style;
  font-family:var(--av-sans);color:var(--av-ink);
  -webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;
}

/* Theme tokens. --av-rgb is the ink as bare channels so alphas can be composed. */
[data-auth-veil][data-theme="dark"]{
  --av-ink:#f8fafc; --av-rgb:248,250,252;
  --av-dim:rgba(248,250,252,.56); --av-seam:rgba(248,250,252,.18);
  --av-glow:.18; --av-grain-o:.045; --av-ring-o:.07; --av-tick-o:.22;
  --av-shade:#000;
}
[data-auth-veil][data-theme="light"]{
  --av-ink:#0c0a09; --av-rgb:12,10,9;
  --av-dim:rgba(12,10,9,.62); --av-seam:rgba(12,10,9,.2);
  --av-glow:.12; --av-grain-o:.07; --av-ring-o:.1; --av-tick-o:.3;
  --av-shade:#1a1410;
}

.av-shade{position:absolute;inset:0;background:var(--av-shade);opacity:0}
.av-sheet{position:absolute;inset:0;will-change:transform}

/* Clean archival vellum pre-veil */
.av-sheet--vellum{
  background:linear-gradient(180deg,hsl(var(--primary) / .16),rgba(var(--av-rgb),.05));
  border-top:1px solid hsl(var(--primary) / .45);
  border-bottom:1px solid hsl(var(--primary) / .45);
}
.av-sheet--main{background:var(--av-bg)}

/* Bowed leading/trailing edge. Travels with the sheet while its own scaleY bows & flattens. */
.av-cap{position:absolute;left:-2%;right:-2%;height:calc(var(--av-cap) + 1px);background:inherit}
.av-cap--top{bottom:calc(100% - 1px);border-radius:50% 50% 0 0 / 100% 100% 0 0;transform-origin:50% 100%}
.av-cap--bottom{top:calc(100% - 1px);border-radius:0 0 50% 50% / 0 0 100% 100%;transform-origin:50% 0}

/* The pane rides with the main sheet (same keyframes) and clips; the stage inside it
   counter-moves by the exact opposite, so the stage is stationary in viewport space
   while being revealed. Transform-only: no per-frame repaint of a viewport-sized layer. */
.av-pane{position:absolute;inset:0;overflow:hidden;will-change:transform}
.av-stage{
  position:absolute;inset:0;display:flex;flex-direction:column;justify-content:space-between;
  padding:
    calc(clamp(1.25rem,3.5vw,2.75rem) + env(safe-area-inset-top,0px))
    clamp(1.5rem,5vw,4.5rem)
    calc(clamp(1.25rem,3.5vw,2.75rem) + env(safe-area-inset-bottom,0px));
  will-change:transform;
}
.av-grain{
  position:absolute;inset:0;pointer-events:none;opacity:var(--av-grain-o);
  background-image:var(--av-grain);
  background-size:${GRAIN_SIZE}px ${GRAIN_SIZE}px;
}

/* Stage furniture & 2-column layout */
.av-bar{
  display:flex;align-items:center;justify-content:space-between;gap:1rem;
  font:500 11.5px/1.2 var(--av-sans);letter-spacing:.12em;text-transform:uppercase;
  color:var(--av-dim);font-variant-numeric:tabular-nums lining-nums;
}
.av-bar--top{padding-bottom:.85rem}
.av-bar--bot{padding-top:.85rem}
.av-roman{font:italic 400 15px/1 var(--av-serif);color:var(--av-primary);margin-right:.55rem;letter-spacing:0;text-transform:none}
.av-amh{font-family:var(--av-serif);letter-spacing:.04em;text-transform:none;font-size:13px}
.av-rule{height:1px;background:linear-gradient(90deg,var(--av-seam) 50%,transparent 0) 0 0/12px 1px repeat-x}

.av-center{
  margin:auto 0;align-self:center;width:100%;max-width:1140px;
  display:grid;grid-template-columns:1fr;gap:2.25rem;align-items:center;
}
@media (min-width:768px){
  .av-center{grid-template-columns:auto 1fr;gap:clamp(2.75rem,5.5vw,5.25rem)}
}

.av-loom{
  position:relative;display:grid;place-items:center;
  width:clamp(8.75rem,15vw,11.75rem);height:clamp(8.75rem,15vw,11.75rem);
  will-change:transform;
}
.av-loom::before{
  content:"";position:absolute;inset:-18%;border-radius:50%;pointer-events:none;
  background:radial-gradient(closest-side,hsl(var(--primary) / var(--av-glow)),transparent);
}
.av-ring{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.av-ring-base{stroke:rgba(var(--av-rgb),var(--av-ring-o))}
.av-ticks{stroke:rgba(var(--av-rgb),var(--av-tick-o))}
.av-tibeb{position:relative;width:54%;height:54%;overflow:visible;color:var(--av-primary)}
.av-t{transform-box:view-box;transform-origin:22px 22px}
.av-ghost{opacity:.22;transform:scale(1.14)}
.av-rotor{transform-box:view-box;transform-origin:90px 90px;transform:rotate(-16deg)}

/* If the destination is slow, the stage shouldn't read as frozen: the glow breathes.
   Opacity + transform only, so it stays smooth while the route mounts. */
[data-auth-veil][data-phase="wait"] .av-loom::before{
  animation:av-breathe 2.4s ${EASE_IN_OUT} infinite alternate;
}
@keyframes av-breathe{
  from{opacity:1;transform:scale(1)}
  to{opacity:.5;transform:scale(.94)}
}
@media (prefers-reduced-motion:reduce){
  [data-auth-veil] .av-loom::before{animation:none!important}
}

.av-sub{font:italic 300 clamp(.95rem,.85rem + .35vw,1.15rem)/1.3 var(--av-serif);color:var(--av-primary);margin:0 0 .55rem}
.av-headline{
  margin:0;font-family:var(--av-serif);font-weight:300;
  font-size:clamp(2.25rem,1.25rem + 4vw,4.5rem);line-height:1.04;letter-spacing:-.028em;
  color:var(--av-ink);text-wrap:balance;
}
.av-w{display:inline-block;vertical-align:top;overflow:hidden;padding-bottom:.18em;margin-bottom:-.18em}
.av-wi{display:inline-block;will-change:transform}

.av-meta{margin-top:1.35rem;display:flex;align-items:center;gap:1.1rem;max-width:26rem}
.av-track{flex:1;height:2px;border-radius:2px;background:rgba(var(--av-rgb),.1);overflow:hidden}
/* Slides inside the overflow-hidden track: a transform, so the bar keeps moving
   even when the main thread is busy mounting the next route. */
.av-fill{display:block;width:100%;height:100%;background:linear-gradient(90deg,${VIOLET},var(--av-primary),${EMERALD});will-change:transform}
.av-state{
  min-width:5.75rem;text-align:left;
  font:500 12px/1 var(--av-sans);letter-spacing:.08em;text-transform:uppercase;color:var(--av-dim);
}
`;

function ensureStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const el = document.createElement("style");
  el.id = STYLE_ID;
  el.textContent = buildCss();
  document.head.appendChild(el);
}

/* ─────────────────────────── build ─────────────────────────── */

const splitWords = (text: string) =>
  text
    .split(" ")
    .map((w) => `<span class="av-w"><span class="av-wi" data-word>${w}</span></span>`)
    .join(" ");

function build(kind: Kind) {
  const enter = kind === "enter";
  const theme = resolveTheme();
  const light = theme === "light";
  const shadeTo = light ? 0.3 : 0.55;
  const dir: "up" | "down" = enter ? "up" : "down";
  const cap = Math.round(Math.min(96, Math.max(44, window.innerHeight * 0.085)));
  const leadEdge = dir === "up" ? "top" : "bottom";
  const trailEdge = dir === "up" ? "bottom" : "top";

  const roman = enter ? "I." : "II.";
  const kicker = enter ? "AMANA · ADDIS ABABA" : "AMANA · SIGNED OUT";
  const subtitle = enter ? "Pulling up today’s records" : "Everything is saved";
  const headline = enter ? "Let’s see where things stand." : "See you next time.";
  const amharic = enter ? "አማና · እንኳን ደህና መጡ" : "አማና · በሰላም";
  const stateFrom = enter ? "Loading" : "Closing";
  const stateTo = enter ? "Ready" : "Done";

  const root = document.createElement("div");
  root.setAttribute("aria-hidden", "true");
  root.setAttribute("data-auth-veil", kind);
  root.setAttribute("data-theme", theme);
  root.setAttribute("data-lenis-prevent", "");
  root.style.setProperty("--av-cap", `${cap}px`);
  root.style.setProperty(
    "--av-bg",
    light ? (enter ? PAPER_WARM : PAPER_COOL) : enter ? WARM_OBSIDIAN : INK
  );
  root.style.setProperty("--av-grain", `url("${getGrain(theme)}")`);

  const caps = `<i class="av-cap av-cap--top"></i><i class="av-cap av-cap--bottom"></i>`;

  root.innerHTML = `
    <div class="av-shade" data-shade></div>
    <div class="av-sheet av-sheet--vellum" data-vellum>${caps}</div>
    <div class="av-sheet av-sheet--main" data-main>${caps}</div>

    <div class="av-pane" data-pane>
      <div class="av-stage" data-stage>
        <div class="av-grain"></div>

        <div>
          <div class="av-bar av-bar--top" data-bar>
            <span><em class="av-roman">${roman}</em>${kicker}</span>
            <span class="av-amh">${amharic}</span>
          </div>
          <div class="av-rule" data-rule></div>
        </div>

        <div class="av-center">
          <div class="av-loom" data-loom>
            <svg viewBox="0 0 180 180" class="av-ring" aria-hidden="true">
              <defs>
                <linearGradient id="avRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" style="stop-color:${VIOLET}" />
                  <stop offset="55%" style="stop-color:hsl(var(--primary))" />
                  <stop offset="100%" style="stop-color:${EMERALD}" />
                </linearGradient>
              </defs>
              <circle class="av-ring-base" cx="90" cy="90" r="${RING_R}" fill="none" stroke-width="2" />
              <g class="av-ticks" stroke-width="1">
                <line x1="90" y1="10" x2="90" y2="15" />
                <line x1="90" y1="165" x2="90" y2="170" />
                <line x1="10" y1="90" x2="15" y2="90" />
                <line x1="165" y1="90" x2="170" y2="90" />
              </g>
              <g class="av-rotor" data-rotor>
                <circle data-arc cx="90" cy="90" r="${RING_R}" fill="none"
                  stroke="url(#avRingGrad)" stroke-width="2.75" stroke-linecap="round"
                  stroke-dasharray="${ARC} ${RING_C * 2}" />
              </g>
            </svg>

            <svg viewBox="0 0 44 44" fill="none" class="av-tibeb" aria-hidden="true">
              <g class="av-t av-ghost" data-ghost>
                <rect x="22" y="3" width="26.87" height="26.87" rx="4" transform="rotate(45 22 3)"
                  stroke="${OCHRE}" stroke-width="0.75" stroke-dasharray="3 3" />
              </g>
              <g class="av-t" data-diamond>
                <rect data-rect x="22" y="3" width="26.87" height="26.87" rx="4" transform="rotate(45 22 3)"
                  stroke="currentColor" stroke-width="1.5" stroke-opacity="0.48"
                  stroke-dasharray="${RECT_LEN} ${RECT_LEN * 2}" />
              </g>
              <g class="av-t" data-star-g>
                <path data-star d="${TIBEB_STAR_D}" stroke="currentColor" stroke-width="1.5"
                  stroke-linecap="round" stroke-linejoin="round" fill="currentColor" fill-opacity="0.18"
                  stroke-dasharray="${STAR_LEN} ${STAR_LEN * 2}" />
              </g>
              <circle class="av-t" data-core cx="22" cy="22" r="4" fill="currentColor" />
            </svg>
          </div>

          <div>
            <p class="av-sub" data-sub>${subtitle}</p>
            <h2 class="av-headline">${splitWords(headline)}</h2>
            <div class="av-meta" data-meta>
              <div class="av-track"><i class="av-fill" data-fill></i></div>
              <span class="av-state" data-state>${stateFrom}</span>
            </div>
          </div>
        </div>

        <div>
          <div class="av-rule" data-rule></div>
          <div class="av-bar av-bar--bot" data-bar>
            <span>AMANA · DIRECT FAMILY AID</span>
            <span>ADDIS ABABA</span>
          </div>
        </div>
      </div>
    </div>
  `;

  const q = <E extends Element = HTMLElement>(s: string) =>
    root.querySelector(s) as E;
  const qa = <E extends Element = HTMLElement>(s: string) =>
    Array.from(root.querySelectorAll<E>(s));
  const sheet = (el: HTMLElement) => ({
    el,
    lead: el.querySelector<HTMLElement>(`.av-cap--${leadEdge}`)!,
    trail: el.querySelector<HTMLElement>(`.av-cap--${trailEdge}`)!,
  });

  return {
    enter,
    dir,
    cap,
    shadeTo,
    stateTo,
    root,
    shade: q("[data-shade]"),
    vellum: sheet(q("[data-vellum]")),
    main: sheet(q("[data-main]")),
    pane: q("[data-pane]"),
    stage: q("[data-stage]"),
    loom: q("[data-loom]"),
    bars: qa("[data-bar]"),
    rules: qa("[data-rule]"),
    sub: q("[data-sub]"),
    words: qa("[data-word]"),
    meta: q("[data-meta]"),
    fill: q("[data-fill]"),
    state: q("[data-state]"),
    arc: q<SVGCircleElement>("[data-arc]"),
    rotor: q<SVGGElement>("[data-rotor]"),
    ghost: q<SVGGElement>("[data-ghost]"),
    diamond: q<SVGGElement>("[data-diamond]"),
    rect: q<SVGRectElement>("[data-rect]"),
    starG: q<SVGGElement>("[data-star-g]"),
    star: q<SVGPathElement>("[data-star]"),
    core: q<SVGCircleElement>("[data-core]"),
  };
}

type Veil = ReturnType<typeof build>;

/* ─────────────────────────── phases ─────────────────────────── */

/** Editorial furniture arriving as the curtain claims the screen. */
function stageIn(v: Veil) {
  const d = T.stageAt;
  const ruleFrom = v.enter ? "inset(0 100% 0 0)" : "inset(0 0 0 100%)";
  const wordFrom = v.enter ? "translateY(115%)" : "translateY(-115%)";

  v.rules.forEach((el, i) =>
    anim(el, { clipPath: [ruleFrom, "inset(0 0 0 0)"] }, ms(640), {
      delay: d + i * ms(55),
      easing: EASE_EDITORIAL,
    })
  );
  v.bars.forEach((el, i) =>
    anim(
      el,
      { opacity: [0, 1], transform: ["translateY(6px)", "translateY(0px)"] },
      ms(420),
      { delay: d + ms(30) + i * ms(45), easing: EASE_EDITORIAL }
    )
  );
  anim(
    v.sub,
    { opacity: [0, 1], transform: ["translateY(10px)", "translateY(0px)"] },
    ms(520),
    { delay: d + ms(40), easing: EASE_EDITORIAL }
  );
  v.words.forEach((w, i) =>
    anim(w, { transform: [wordFrom, "translateY(0%)"] }, ms(620), {
      delay: d + ms(70) + i * ms(60),
      easing: EASE_EDITORIAL,
    })
  );
  anim(
    v.meta,
    { opacity: [0, 1], transform: ["translateY(8px)", "translateY(0px)"] },
    ms(460),
    { delay: d + ms(160), easing: EASE_EDITORIAL }
  );
}

/** Sign-in: the loom weaves itself in full view. Progress fills to 80%. */
function markEnter(v: Veil) {
  const d = T.markAt;
  const w = T.weaveDur;
  return [
    anim(v.arc, { strokeDashoffset: [ARC, 0] }, w + ms(60), {
      delay: d,
      easing: EASE_EDITORIAL,
    }),
    anim(v.rotor, { transform: ["rotate(-76deg)", "rotate(-16deg)"] }, w + ms(100), {
      delay: d,
      easing: EASE_EDITORIAL,
    }),
    anim(v.rect, { strokeDashoffset: [RECT_LEN, 0] }, w - ms(60), { delay: d }),
    anim(
      v.diamond,
      { transform: ["rotate(-45deg) scale(0.86)", "rotate(0deg) scale(1)"] },
      w,
      { delay: d }
    ),
    anim(
      v.ghost,
      {
        opacity: [0, 0.22],
        transform: ["rotate(45deg) scale(1.24)", "rotate(0deg) scale(1.14)"],
      },
      w + ms(60),
      { delay: d }
    ),
    anim(v.star, { strokeDashoffset: [STAR_LEN, 0] }, w - ms(80), {
      delay: d + ms(110),
    }),
    anim(v.star, { fillOpacity: [0, 0.18] }, ms(340), { delay: d + ms(440) }),
    anim(
      v.starG,
      { transform: ["rotate(-22.5deg) scale(0.88)", "rotate(0deg) scale(1)"] },
      w - ms(40),
      { delay: d + ms(110) }
    ),
    anim(
      v.core,
      [
        { transform: "scale(0.5)", opacity: 0 },
        { transform: "scale(1.16)", opacity: 1, offset: 0.6 },
        { transform: "scale(1)", opacity: 1 },
      ],
      ms(460),
      { delay: d + ms(320) }
    ),
    anim(v.fill, { transform: ["translateX(-100%)", "translateX(-20%)"] }, w, {
      delay: d,
      easing: EASE_EDITORIAL,
    }),
  ];
}

/** Sign-out: the loom un-weaves in full view. Same Navbar hover direction (+45°). */
function markExit(v: Veil) {
  const d = T.markAt;
  const w = T.weaveDur;
  const e = { easing: EASE_IN_OUT };
  return [
    anim(
      v.core,
      [
        { transform: "scale(1)", opacity: 1 },
        { transform: "scale(0.5)", opacity: 0 },
      ],
      ms(320),
      { delay: d + ms(180) }
    ),
    anim(v.star, { fillOpacity: [0.18, 0] }, ms(260), { delay: d + ms(40) }),
    anim(v.star, { strokeDashoffset: [0, STAR_LEN] }, w - ms(80), {
      delay: d + ms(100),
      ...e,
    }),
    anim(
      v.starG,
      { transform: ["rotate(0deg) scale(1)", "rotate(22.5deg) scale(0.88)"] },
      w - ms(40),
      { delay: d + ms(100), ...e }
    ),
    anim(v.rect, { strokeDashoffset: [0, RECT_LEN] }, w - ms(60), {
      delay: d + ms(130),
      ...e,
    }),
    anim(
      v.diamond,
      { transform: ["rotate(0deg) scale(1)", "rotate(45deg) scale(0.88)"] },
      w,
      { delay: d + ms(70), ...e }
    ),
    anim(
      v.ghost,
      {
        opacity: [0.22, 0],
        transform: ["rotate(0deg) scale(1.14)", "rotate(-45deg) scale(1.24)"],
      },
      w,
      { delay: d + ms(70), ...e }
    ),
    anim(v.arc, { strokeDashoffset: [0, ARC] }, w - ms(40), {
      delay: d + ms(50),
      ...e,
    }),
    anim(v.rotor, { transform: ["rotate(-16deg)", "rotate(-95deg)"] }, w + ms(40), {
      delay: d + ms(50),
      ...e,
    }),
    anim(v.fill, { transform: ["translateX(-100%)", "translateX(-20%)"] }, w, {
      delay: d,
      easing: EASE_EDITORIAL,
    }),
  ];
}

/**
 * Wipe In:
 * - Pushes the app root into Z-depth (around the viewport center).
 * - Sweeps vellum pre-veil + main sheet with a mid-sweep bow peak.
 * - The clipping pane rides with the main sheet while the stage counter-moves
 *   by the exact opposite, so the stage is revealed in place. All compositor.
 */
function cover(v: Veil, app: HTMLElement | null, reduced: boolean) {
  if (reduced) {
    return {
      covered: whenDone([
        anim(v.root, { opacity: [0, 1] }, 160, { easing: "ease-out" }),
      ]),
      marked: sleep(250),
    };
  }

  const { below, above } = edges(v.cap);
  const sheetFrom = v.dir === "up" ? below : above;
  const stageFrom = v.dir === "up" ? above : below;
  const sweep = [{ transform: sheetFrom }, { transform: "translateY(0px)" }];
  const counter = [{ transform: stageFrom }, { transform: "translateY(0px)" }];

  // Cap bows out at mid-velocity (offset 0.45) and snaps flat (scaleY 0) on arrival
  const bowIn = [
    { transform: "scaleY(0.15)" },
    { transform: "scaleY(1)", offset: 0.45 },
    { transform: "scaleY(0)" },
  ];

  const lead = { easing: EASE_SWEEP };
  const follow = { easing: EASE_SWEEP, delay: T.lag };

  const swept = [
    anim(v.vellum.el, sweep, T.sweep, lead),
    anim(v.vellum.lead, bowIn, T.sweep, lead),
    anim(v.main.el, sweep, T.sweep, follow),
    anim(v.main.lead, bowIn, T.sweep, follow),
    anim(v.pane, sweep, T.sweep, follow),
    anim(v.stage, counter, T.sweep, follow),
    anim(v.shade, { opacity: [0, v.shadeTo] }, T.sweep, lead),
  ];

  if (app) {
    const shiftY = v.dir === "up" ? "-22px" : "22px";
    anim(
      app,
      [
        { transform: "translateY(0px) scale(1)" },
        { transform: `translateY(${shiftY}) scale(0.968)` },
      ],
      T.sweep + T.lag,
      { easing: EASE_SWEEP }
    );
  }

  stageIn(v);

  const markAnims = v.enter ? markEnter(v) : markExit(v);
  return {
    covered: whenDone(swept),
    marked: whenDone(markAnims).then(() => sleep(T.holdPreLock)),
  };
}

/**
 * Destination is "ready" once its route has mounted and no skeleton
 * (`role=status` + `aria-busy`) is left. Re-checked on a short timer instead of
 * every frame: the selector walks the whole document, and the main thread is
 * exactly what the destination route is trying to use right now.
 */
async function viewReady() {
  await frames(2);
  const t0 = performance.now();
  const busy = () => document.querySelector('[role="status"][aria-busy="true"]');
  while (busy() && performance.now() - t0 < T.readyCeiling) {
    await sleep(T.readyPoll);
  }
}

function setState(v: Veil) {
  v.state.textContent = v.stateTo;
  v.state.style.color = "hsl(var(--primary))";
}

function complete(v: Veil, reduced: boolean, ok = true) {
  if (reduced) {
    if (ok) setState(v);
    return Promise.resolve();
  }
  if (!ok) return Promise.resolve();

  // Status word: slip out, swap while invisible, slip back in. No instant text pop.
  const swap = whenDone([
    anim(
      v.state,
      { opacity: [1, 0], transform: ["translateY(0px)", "translateY(-5px)"] },
      ms(110),
      { easing: EASE_OUT }
    ),
  ]).then(() => {
    setState(v);
    return whenDone([
      anim(
        v.state,
        { opacity: [0, 1], transform: ["translateY(5px)", "translateY(0px)"] },
        ms(220),
        { easing: EASE_OUT }
      ),
    ]);
  });

  const lock = v.enter
    ? [
        { transform: "rotate(0deg) scale(1)" },
        { transform: "rotate(45deg) scale(1.04)" },
      ]
    : [
        { transform: "rotate(45deg) scale(0.88)" },
        { transform: "rotate(90deg) scale(0.82)" },
      ];

  const settle = [
    anim(v.fill, { transform: ["translateX(-20%)", "translateX(0%)"] }, T.complete, {
      easing: EASE_EDITORIAL,
    }),
    anim(v.diamond, lock, T.complete, { easing: EASE_OUT }),
  ];
  // The open arc closes with the bar: ring and progress now agree on "done".
  if (v.enter) {
    settle.push(
      anim(
        v.arc,
        {
          strokeDasharray: [`${ARC} ${RING_C * 2}`, `${RING_C} ${RING_C * 2}`],
        },
        T.complete,
        { easing: EASE_EDITORIAL }
      )
    );
  }

  return Promise.all([swap, whenDone(settle)]).then(() => undefined);
}

/**
 * Wipe Out:
 * - Holds for `T.leaveAt` so you can read the completed state.
 * - Words slip out through the far side of their masks, then the sheets and the
 *   pane sweep off-screen in the same vertical vector (stage counter-moving so it
 *   stays put until the edge passes) while pulling `app` into focus.
 */
function uncover(v: Veil, app: HTMLElement | null, reduced: boolean) {
  if (reduced) {
    if (app) app.getAnimations().forEach((a) => a.cancel());
    return whenDone([
      anim(v.root, { opacity: [1, 0] }, 160, { easing: "ease-out" }),
    ]);
  }

  const { below, above } = edges(v.cap);
  const sheetAway = v.dir === "up" ? above : below;
  const stageAway = v.dir === "up" ? below : above;
  const leave = [{ transform: "translateY(0px)" }, { transform: sheetAway }];
  const counter = [{ transform: "translateY(0px)" }, { transform: stageAway }];
  const sag = [
    { transform: "scaleY(0)" },
    { transform: "scaleY(1)", offset: 0.35 },
    { transform: "scaleY(0.2)" },
  ];
  const wordOut = v.dir === "up" ? "translateY(-115%)" : "translateY(115%)";

  const at = T.leaveAt;
  const main = { easing: EASE_SWEEP, delay: at };
  const vellum = { easing: EASE_SWEEP, delay: at + T.lag };

  const anims = [
    ...v.words.map((w, i) =>
      anim(
        w,
        [{ transform: "translateY(0%)" }, { transform: wordOut }],
        ms(320),
        { delay: Math.max(0, at - ms(120)) + i * ms(28), easing: EASE_SWEEP }
      )
    ),
    anim(
      v.loom,
      [
        { transform: "scale(1)", opacity: 1 },
        { transform: "scale(0.93)", opacity: 0 },
      ],
      ms(360),
      { delay: at, easing: EASE_SWEEP }
    ),
    anim(v.main.el, leave, T.leave, main),
    anim(v.main.trail, sag, T.leave, main),
    anim(v.pane, leave, T.leave, main),
    anim(v.stage, counter, T.leave, main),
    anim(v.vellum.el, leave, T.leave, vellum),
    anim(v.vellum.trail, sag, T.leave, vellum),
    anim(v.shade, { opacity: [v.shadeTo, 0] }, T.leave, main),
  ];

  if (app) {
    const enterFromY = v.dir === "up" ? "20px" : "-20px";
    anims.push(
      anim(
        app,
        [
          { transform: `translateY(${enterFromY}) scale(1.022)` },
          { transform: "translateY(0px) scale(1)" },
        ],
        T.leave + ms(140),
        { delay: at, easing: EASE_EDITORIAL }
      )
    );
  }

  return whenDone(anims).then(() => {
    if (app) {
      app.getAnimations().forEach((a) => a.cancel());
    }
  });
}

/* ─────────────────────────── orchestration ─────────────────────────── */

function announce(text: string) {
  const el = document.createElement("div");
  el.setAttribute("role", "status");
  el.style.cssText =
    "position:fixed;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap";
  document.body.appendChild(el);
  setTimeout(() => (el.textContent = text), 50);
  return el;
}

async function run(kind: Kind, work: () => Promise<void> | void) {
  // Re-entrancy guard: never stack veils, just do the work.
  if (active) {
    await work();
    return;
  }
  active = true;
  (window as any).__isTransitioning = true; // keeps AuthRedirectRouteDashboard from bouncing us

  const reduced = prefersReduced();
  const app = getAppRoot();
  const wasInert = Boolean(app?.inert);
  const prevVisibility = app?.style.visibility ?? "";
  const prevOrigin = app?.style.transformOrigin ?? "";
  if (app) {
    app.inert = true;
    if (!reduced) app.style.transformOrigin = viewportOrigin(app);
  }
  const live = announce(kind === "enter" ? "Signing in" : "Signing out");

  // Coordinate with Navbar.tsx's force-hide-nav listener so the masthead stays tucked
  window.dispatchEvent(
    new CustomEvent("force-hide-nav", { detail: { hidden: true } })
  );

  const st = {
    pending: undefined as Promise<void> | undefined,
    failed: false,
    error: undefined as unknown,
    timedOut: false,
  };
  const runWork = () =>
    (st.pending = Promise.resolve()
      .then(work)
      .catch((error: unknown) => {
        st.failed = true;
        st.error = error;
      }));

  let v: Veil | undefined;
  let ceiling: ReturnType<typeof setTimeout> | undefined;

  try {
    ensureStyles();
    v = build(kind);
    // Wheel must be cancelable (touch is handled by `touch-action: none`, so no
    // non-passive touchmove listener is needed).
    v.root.addEventListener("wheel", (e) => e.preventDefault(), { passive: false });
    document.body.appendChild(v.root);

    const { covered, marked } = cover(v, app, reduced);
    await covered;

    // The app is fully behind the veil: stop painting it while the new route mounts,
    // so its first paint doesn't compete with the loom for the main thread.
    if (app && !reduced) app.style.visibility = "hidden";

    // Dashboard3's 5-minute entrance cache: clear before it mounts so its words
    // and retention ring animate fresh as the sheet lifts.
    if (kind === "enter") {
      try {
        sessionStorage.removeItem(DASH_ANIM_CACHE_KEY);
      } catch {
        /* ignore storage restrictions */
      }
    }

    // Let the covered frame present before the (possibly long) route mount starts.
    await frames(2);

    st.timedOut = await Promise.race([
      runWork().then(() => false),
      new Promise<boolean>((r) => {
        ceiling = setTimeout(() => r(true), T.workCeiling);
      }),
    ]);
    clearTimeout(ceiling);
    await marked;
    if (!reduced) v.root.dataset.phase = "wait";

    const ok = !st.failed && !st.timedOut;
    if (ok) await viewReady();

    // Paint the destination again well before the sheet lifts (hold + complete ≈ 0.6s).
    if (app) app.style.visibility = prevVisibility;
    await complete(v, reduced, ok);
    await uncover(v, app, reduced);
  } catch (err) {
    console.error("[authTransition]", err);
    if (!st.pending) {
      try {
        await work();
      } catch (error) {
        st.failed = true;
        st.error = error;
      }
    }
  } finally {
    clearTimeout(ceiling);
    if (app) {
      app.getAnimations().forEach((a) => a.cancel());
      app.inert = wasInert;
      app.style.visibility = prevVisibility;
      app.style.transformOrigin = prevOrigin;
    }
    v?.root.remove();
    live.remove();
    window.dispatchEvent(
      new CustomEvent("force-hide-nav", { detail: { hidden: false } })
    );
    const release = () => {
      (window as any).__isTransitioning = false;
      active = false;
    };
    if (st.timedOut && st.pending) void st.pending.then(release);
    else release();
  }

  if (st.failed) throw st.error;
}

/* ─────────────────────────── idle prewarm ─────────────────────────── */

// First transition shouldn't pay for style injection, the grain tile, or a font swap.
const FONT_PROBES: ReadonlyArray<readonly [string, string]> = [
  ["300 1em Newsreader", "Aa"],
  ["italic 300 1em Newsreader", "Aa"],
  ["500 1em 'Hanken Grotesk'", "Aa"],
  ["400 1em 'Noto Serif Ethiopic'", "አማና"],
];

function prewarm() {
  try {
    ensureStyles();
    // The grain tile now lives in build(), so warm the current theme's tile here.
    getGrain(resolveTheme());
  } catch {
    /* non-fatal: run() will try again */
  }
  FONT_PROBES.forEach(([font, text]) => {
    document.fonts?.load(font, text).catch(() => undefined);
  });
}

if (typeof window !== "undefined") {
  const schedule: (cb: () => void) => void =
    "requestIdleCallback" in window
      ? (cb) => void window.requestIdleCallback(cb, { timeout: 4000 })
      : (cb) => void setTimeout(cb, 1500);
  schedule(prewarm);
}

/** Login → app. `work` should navigate to the destination. */
export const playSignIn = (work: () => Promise<void> | void) => run("enter", work);

/** App → login. `work` should log out, then navigate to /login. */
export const playSignOut = (work: () => Promise<void> | void) => run("exit", work);