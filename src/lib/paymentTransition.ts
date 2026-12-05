// /**
//  * paymentTransition — "plate press" for the route to /payment.
//  * Snappy, perceivable luxury pacing (~1.9s total, ~0.9s draw beat).
//  *
//  *   0–480       plates close (transform)
//  *   260–680     registration marks + bracket corners
//  *   380–1100    icon draws (stroke-dashoffset), label rises
//  *   1100–1320   crisp hold to perceive the security lockup
//  *   hold        until work + beat + destination skeleton are done
//  *   +90/+480    furniture fades, plates part onto destination
//  *
//  * Total ≈ 1.9s: deliberate and clearly perceivable without hanging.
//  */

// type Options = {
//   /**
//    * Raw outline-style SVG markup, e.g. `import svg from "@/assets/pay.svg?raw"`.
//    * Stroked shapes draw themselves; expects an outline icon (Lucide / Feather / Tabler style).
//    * Defaults to Lucide's credit-card.
//    */
//   icon?: string;
//   label?: string;
//   /** Fires the moment the plates start to part: start the destination's own entrance here. */
//   onOpen?: () => void;
// };
// type MaybeInert = HTMLElement & { inert?: boolean };

// const STYLE_ID = "pv-style";

// // Lucide credit-card (ISC). 24×24 viewBox, outline.
// const DEFAULT_ICON = `<svg viewBox="0 0 24 24">
//   <rect width="20" height="14" x="2" y="5" rx="2" />
//   <line x1="2" x2="22" y1="10" y2="10" />
//   <path d="M6 14h2" />
// </svg>`;

// const EASE_OUT = "cubic-bezier(0.23, 1, 0.32, 1)"; // Navbar
// const EASE_DRAWER = "cubic-bezier(0.32, 0.72, 0, 1)";

// const T = {
//   close: 480,
//   marksAt: 260,
//   bracketsAt: 320,
//   drawAt: 380,
//   drawStep: 100,
//   draw: 520,
//   labelAt: 560,
//   hold: 220,
//   fade: 180,
//   leaveAt: 90,
//   leave: 480,
//   workCeiling: 5000,
//   readyCeiling: 2000,
// } as const;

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
//     fill: "both",
//   });

// // Resolves when every animation finishes, or shortly after the latest one should
// // have, so a stalled timeline can never hang the transition.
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

// /** Pulls the viewBox and inner shapes out of an SVG string. */
// function parseIcon(svg: string) {
//   const open = svg.match(/<svg\b([^>]*)>/i);
//   const inner = svg.replace(/^[\s\S]*?<svg\b[^>]*>/i, "").replace(/<\/svg>\s*$/i, "");
//   const vb = open?.[1].match(/viewBox\s*=\s*["']([^"']+)["']/i)?.[1] ?? "0 0 24 24";
//   const w = Number(vb.trim().split(/[\s,]+/)[2]) || 24;
//   return { viewBox: vb, inner, w };
// }

// /* ─────────────────────────── styles ─────────────────────────── */

// const CSS = `
// [data-pay-veil]{
//   --pv-ink:#f8fafc;
//   --pv-dim:rgba(248,250,252,.5);
//   --pv-primary:hsl(var(--primary));
//   --pv-gap:132px;
//   position:fixed;inset:0;z-index:2147483000;
//   overflow:hidden;pointer-events:all;user-select:none;cursor:progress;
//   touch-action:none;overscroll-behavior:none;
//   font-family:"Hanken Grotesk","Noto Sans Ethiopic",ui-sans-serif,system-ui,sans-serif;
//   color:var(--pv-ink);
// }
// /* Resting state of every element is the finished frame; animations start from hidden. */
// .pv-plate{
//   position:absolute;top:0;bottom:0;width:calc(50% + 1px);background-color:#0c0a09;
//   background-image:
//     linear-gradient(rgba(248,250,252,.045) 1px,transparent 1px),
//     linear-gradient(90deg,rgba(248,250,252,.045) 1px,transparent 1px);
//   background-size:48px 48px;
// }
// .pv-plate--l{left:0;background-position:0 0}
// .pv-plate--r{right:0;background-position:-50vw 0} /* continues the left plate's grid */
// .pv-seam{
//   position:absolute;top:0;bottom:0;left:50%;width:1px;margin-left:-.5px;opacity:0;
//   background:linear-gradient(to bottom,var(--pv-primary) 0,var(--pv-primary) calc(50% - var(--pv-gap)),
//     transparent calc(50% - var(--pv-gap)),transparent calc(50% + var(--pv-gap)),
//     var(--pv-primary) calc(50% + var(--pv-gap)),var(--pv-primary) 100%);
// }
// .pv-mark{position:absolute;width:15px;height:15px;opacity:0}
// .pv-mark::before,.pv-mark::after{content:"";position:absolute;background:var(--pv-dim)}
// .pv-mark::before{left:50%;top:0;bottom:0;width:1px}
// .pv-mark::after{top:50%;left:0;right:0;height:1px}
// .pv-mark--tl{top:calc(28px + env(safe-area-inset-top,0px));left:28px}
// .pv-mark--tr{top:calc(28px + env(safe-area-inset-top,0px));right:28px}
// .pv-mark--bl{bottom:calc(28px + env(safe-area-inset-bottom,0px));left:28px}
// .pv-mark--br{bottom:calc(28px + env(safe-area-inset-bottom,0px));right:28px}
// .pv-center{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:26px}
// .pv-frame{position:relative;width:188px;height:188px;display:grid;place-items:center}
// .pv-brk{position:absolute;width:26px;height:26px;overflow:visible}
// .pv-brk path{fill:none;stroke:var(--pv-primary);stroke-width:1.5;stroke-linecap:square;stroke-dasharray:40 80;stroke-dashoffset:40}
// .pv-brk--tl{top:0;left:0}
// .pv-brk--tr{top:0;right:0;transform:scaleX(-1)}
// .pv-brk--bl{bottom:0;left:0;transform:scaleY(-1)}
// .pv-brk--br{bottom:0;right:0;transform:scale(-1,-1)}
// .pv-icon{width:124px;height:124px;fill:none;stroke:currentColor;stroke-linecap:round;stroke-linejoin:round;overflow:visible}
// .pv-label{
//   margin:0;font-weight:500;font-size:11px;line-height:1;letter-spacing:.24em;text-transform:uppercase;color:var(--pv-dim);opacity:0;
// }
// @media (max-width:480px){
//   [data-pay-veil]{--pv-gap:104px}
//   .pv-frame{width:148px;height:148px}
//   .pv-icon{width:96px;height:96px}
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

// function build(opts: Options) {
//   const { viewBox, inner, w } = parseIcon(opts.icon ?? DEFAULT_ICON);
//   const bracket = `<svg class="pv-brk pv-brk--XX" viewBox="0 0 20 20"><path d="M0 20V0H20"/></svg>`;

//   const root = document.createElement("div");
//   root.setAttribute("aria-hidden", "true");
//   root.setAttribute("data-pay-veil", "");
//   root.setAttribute("data-lenis-prevent", "");
//   root.innerHTML = `
//     <div class="pv-plate pv-plate--l" data-plate-l></div>
//     <div class="pv-plate pv-plate--r" data-plate-r></div>
//     <i class="pv-seam" data-seam></i>
//     <i class="pv-mark pv-mark--tl" data-mark></i><i class="pv-mark pv-mark--tr" data-mark></i>
//     <i class="pv-mark pv-mark--bl" data-mark></i><i class="pv-mark pv-mark--br" data-mark></i>
//     <div class="pv-center" data-center>
//       <div class="pv-frame" data-frame>
//         ${["tl", "tr", "bl", "br"].map((c) => bracket.replace("XX", c)).join("")}
//         <svg class="pv-icon" viewBox="${viewBox}" data-icon style="stroke-width:${((w * 0.6) / 24).toFixed(3)}">${inner}</svg>
//       </div>
//       <p class="pv-label" data-label></p>
//     </div>
//   `;
//   (root.querySelector("[data-label]") as HTMLElement).textContent =
//     opts.label ?? "Secure payment";

//   const qa = <E extends Element = HTMLElement>(s: string) =>
//     Array.from(root.querySelectorAll<E>(s));
//   const q = <E extends Element = HTMLElement>(s: string) =>
//     root.querySelector(s) as E;

//   return {
//     root,
//     plateL: q("[data-plate-l]"),
//     plateR: q("[data-plate-r]"),
//     seam: q("[data-seam]"),
//     marks: qa("[data-mark]"),
//     frame: q("[data-frame]"),
//     label: q("[data-label]"),
//     brackets: qa<SVGPathElement>(".pv-brk path"),
//     icon: q<SVGSVGElement>("[data-icon]"),
//   };
// }

// type Veil = ReturnType<typeof build>;

// /* ─────────────────────────── phases ─────────────────────────── */

// /** Plates close, furniture ticks in, icon draws. `covered` = page hidden, `marked` = beat finished. */
// function cover(v: Veil, reduced: boolean) {
//   if (reduced) {
//     return {
//       covered: whenDone([anim(v.root, { opacity: [0, 1] }, 140, { easing: "ease-out" })]),
//       marked: sleep(200),
//     };
//   }

//   const close = [
//     anim(v.plateL, [{ transform: "translateX(-100%)" }, { transform: "translateX(0)" }], T.close),
//     anim(v.plateR, [{ transform: "translateX(100%)" }, { transform: "translateX(0)" }], T.close),
//   ];

//   const beat: Animation[] = [
//     anim(v.seam, { opacity: [0, 1] }, 140, { delay: T.close - 40 }),
//     ...v.marks.map((m, i) => anim(m, { opacity: [0, 1] }, 180, { delay: T.marksAt + i * 30 })),
//     ...v.brackets.map((p, i) => {
//       p.style.strokeDasharray = "40 80"; // each bracket path is 2 × 20 long
//       p.style.strokeDashoffset = "40";
//       return anim(p, { strokeDashoffset: [40, 0] }, 320, { delay: T.bracketsAt + i * 40 });
//     }),
//     anim(
//       v.label,
//       { opacity: [0, 1], transform: ["translateY(6px)", "translateY(0px)"] },
//       320,
//       { delay: T.labelAt }
//     ),
//   ];

//   // Stroke draw: lengths are measured once, so any imported outline SVG draws itself.
//   const shapes = Array.from(
//     v.icon.querySelectorAll<SVGGeometryElement>("path, circle, rect, line, polyline, polygon, ellipse")
//   );
//   shapes.forEach((s, i) => {
//     let len = 0;
//     try {
//       len = s.getTotalLength();
//     } catch {
//       /* not measurable */
//     }
//     if (!(len > 0)) {
//       beat.push(anim(s, { opacity: [0, 1] }, T.draw, { delay: T.drawAt + i * T.drawStep }));
//       return;
//     }
//     s.style.strokeDasharray = `${len} ${len * 2}`;
//     s.style.strokeDashoffset = `${len}`;
//     beat.push(
//       anim(s, { strokeDashoffset: [len, 0] }, T.draw, { delay: T.drawAt + i * T.drawStep })
//     );
//   });

//   return {
//     covered: whenDone(close),
//     marked: whenDone(beat).then(() => sleep(T.hold)),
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

// /** Furniture lets go first, then the plates part along the same axis. */
// function uncover(v: Veil, reduced: boolean) {
//   if (reduced) {
//     return whenDone([anim(v.root, { opacity: [1, 0] }, 140, { easing: "ease-out" })]);
//   }
//   return whenDone([
//     anim(v.frame, { opacity: [1, 0] }, T.fade),
//     anim(v.label, { opacity: [1, 0] }, T.fade),
//     ...v.marks.map((m) => anim(m, { opacity: [1, 0] }, T.fade)),
//     anim(v.seam, { opacity: [1, 0] }, T.fade, { delay: 60 }),
//     anim(v.plateL, [{ transform: "translateX(0)" }, { transform: "translateX(-100%)" }], T.leave, {
//       delay: T.leaveAt,
//       easing: EASE_DRAWER,
//     }),
//     anim(v.plateR, [{ transform: "translateX(0)" }, { transform: "translateX(100%)" }], T.leave, {
//       delay: T.leaveAt,
//       easing: EASE_DRAWER,
//     }),
//   ]);
// }

// /* ─────────────────────────── orchestration ─────────────────────────── */

// /**
//  * Cover the screen, run `work` (navigate) once covered, then reveal.
//  * Never throws and never blocks the real work: if the veil breaks, `work` still runs.
//  */
// export async function playToPayment(
//   work: () => Promise<void> | void,
//   opts: Options = {}
// ) {
//   // Re-entrancy guard: never stack veils, just do the work.
//   if (active) {
//     await work();
//     return;
//   }
//   active = true;

//   const reduced = prefersReduced();
//   const app = getAppRoot();
//   const wasInert = Boolean(app?.inert);
//   if (app) app.inert = true; // keyboard can't reach the page behind the veil

//   const prevOverflow =
//     typeof document !== "undefined" ? document.documentElement.style.overflow : "";
//   if (typeof document !== "undefined") {
//     document.documentElement.style.overflow = "hidden";
//   }

//   // Coordinate with Navbar.tsx's force-hide-nav listener so the masthead stays tucked
//   if (typeof window !== "undefined") {
//     window.dispatchEvent(
//       new CustomEvent("force-hide-nav", { detail: { hidden: true } })
//     );
//   }

//   let v: Veil | undefined;
//   let started = false; // has work() been kicked off yet?
//   const runWork = () => {
//     started = true;
//     return Promise.resolve().then(work);
//   };

//   try {
//     if (typeof window !== "undefined") {
//       (window as any).__isTransitioning = true;
//     }
//     ensureStyles();
//     v = build(opts);
//     // Lenis scrolls programmatically, so overflow:hidden would not stop it. Block the input instead.
//     const block = (e: Event) => e.preventDefault();
//     v.root.addEventListener("wheel", block, { passive: false });
//     v.root.addEventListener("touchmove", block, { passive: false });
//     document.body.appendChild(v.root);

//     const { covered, marked } = cover(v, reduced);
//     await covered;
//     await marked;

//     const worked = Promise.race([runWork(), sleep(T.workCeiling)]).catch((err) =>
//       console.error("[paymentTransition] work failed", err)
//     );

//     await worked;
//     await viewReady();

//     try {
//       opts.onOpen?.(); // destination entrance starts while still hidden: no flash
//     } catch (err) {
//       console.error("[paymentTransition] onOpen failed", err);
//     }
//     await uncover(v, reduced);
//   } catch (err) {
//     console.error("[paymentTransition]", err);
//     // The veil is decoration; if it broke before the real work ran, still do the work.
//     if (!started) {
//       try {
//         await work();
//       } catch (workErr) {
//         console.error("[paymentTransition] work failed", workErr);
//       }
//     }
//   } finally {
//     v?.root.remove();
//     if (app) app.inert = wasInert;
//     if (typeof document !== "undefined") {
//       document.documentElement.style.overflow = prevOverflow;
//     }
//     if (typeof window !== "undefined") {
//       window.dispatchEvent(
//         new CustomEvent("force-hide-nav", { detail: { hidden: false } })
//       );
//     }
//     active = false;
//     if (typeof window !== "undefined") {
//       (window as any).__isTransitioning = false;
//     }
//   }
// }

/**
 * paymentTransition — "plate press" for the route to /payment.
 * Snappy, perceivable luxury pacing (~1.9s total, ~0.9s draw beat).
 * Follows the app's light/dark theme (see resolveTheme).
 *
 *   0–480       plates close (transform)
 *   260–680     registration marks + bracket corners
 *   380–1100    icon draws (stroke-dashoffset), label rises
 *   1100–1320   crisp hold to perceive the security lockup
 *   hold        until work + beat + destination skeleton are done
 *   +90/+480    furniture fades, plates part onto destination
 *
 * Total ≈ 1.9s: deliberate and clearly perceivable without hanging.
 */

type Options = {
  /**
   * Raw outline-style SVG markup, e.g. `import svg from "@/assets/pay.svg?raw"`.
   * Stroked shapes draw themselves; expects an outline icon (Lucide / Feather / Tabler style).
   * Defaults to Lucide's credit-card.
   */
  icon?: string;
  label?: string;
  /** Fires the moment the plates start to part: start the destination's own entrance here. */
  onOpen?: () => void;
};
type Theme = "dark" | "light";
type MaybeInert = HTMLElement & { inert?: boolean };

const STYLE_ID = "pv-style";

// Lucide credit-card (ISC). 24×24 viewBox, outline.
const DEFAULT_ICON = `<svg viewBox="0 0 24 24">
  <rect width="20" height="14" x="2" y="5" rx="2" />
  <line x1="2" x2="22" y1="10" y2="10" />
  <path d="M6 14h2" />
</svg>`;

const EASE_OUT = "cubic-bezier(0.23, 1, 0.32, 1)"; // Navbar
const EASE_DRAWER = "cubic-bezier(0.32, 0.72, 0, 1)";

const T = {
  close: 480,
  marksAt: 260,
  bracketsAt: 320,
  drawAt: 380,
  drawStep: 100,
  draw: 520,
  labelAt: 560,
  hold: 220,
  fade: 180,
  leaveAt: 90,
  leave: 480,
  workCeiling: 5000,
  readyCeiling: 2000,
} as const;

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

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

// rAF is paused in hidden tabs, so every frame wait carries a timer fallback.
const frames = (n = 2) =>
  Promise.race([
    new Promise<void>((r) => {
      const step = (i: number) =>
        i <= 0 ? r() : requestAnimationFrame(() => step(i - 1));
      step(n);
    }),
    sleep(120),
  ]);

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

// Resolves when every animation finishes, or shortly after the latest one should
// have, so a stalled timeline can never hang the transition.
function whenDone(anims: Animation[]): Promise<void> {
  const end = Math.max(
    0,
    ...anims.map((a) => Number(a.effect?.getComputedTiming().endTime ?? 0))
  );
  return Promise.race([
    Promise.all(anims.map((a) => a.finished.catch(() => undefined))),
    sleep(end + 500),
  ]).then(() => undefined);
}

const getAppRoot = (): MaybeInert | null =>
  (document.querySelector("[data-transition-root]") ||
    document.getElementById("root") ||
    document.getElementById("__next")) as MaybeInert | null;

/** Pulls the viewBox and inner shapes out of an SVG string. */
function parseIcon(svg: string) {
  const open = svg.match(/<svg\b([^>]*)>/i);
  const inner = svg.replace(/^[\s\S]*?<svg\b[^>]*>/i, "").replace(/<\/svg>\s*$/i, "");
  const vb = open?.[1].match(/viewBox\s*=\s*["']([^"']+)["']/i)?.[1] ?? "0 0 24 24";
  const w = Number(vb.trim().split(/[\s,]+/)[2]) || 24;
  return { viewBox: vb, inner, w };
}

/* ─────────────────────────── styles ─────────────────────────── */

const CSS = `
[data-pay-veil]{
  --pv-primary:hsl(var(--primary));
  --pv-gap:132px;
  position:fixed;inset:0;z-index:2147483000;
  overflow:hidden;pointer-events:all;user-select:none;cursor:progress;
  touch-action:none;overscroll-behavior:none;
  font-family:"Hanken Grotesk","Noto Sans Ethiopic",ui-sans-serif,system-ui,sans-serif;
  color:var(--pv-ink);
}
/* Theme tokens. --pv-rgb is the ink as bare channels so alphas can be composed. */
[data-pay-veil][data-theme="dark"]{
  --pv-ink:#f8fafc; --pv-rgb:248,250,252;
  --pv-dim:rgba(248,250,252,.5);
  --pv-plate:#0c0a09; --pv-grid:.045;
}
[data-pay-veil][data-theme="light"]{
  --pv-ink:#0c0a09; --pv-rgb:12,10,9;
  --pv-dim:rgba(12,10,9,.55);
  --pv-plate:#faf7f2; --pv-grid:.07;
}
/* Resting state of every element is the finished frame; animations start from hidden. */
.pv-plate{
  position:absolute;top:0;bottom:0;width:calc(50% + 1px);background-color:var(--pv-plate);
  background-image:
    linear-gradient(rgba(var(--pv-rgb),var(--pv-grid)) 1px,transparent 1px),
    linear-gradient(90deg,rgba(var(--pv-rgb),var(--pv-grid)) 1px,transparent 1px);
  background-size:48px 48px;
}
.pv-plate--l{left:0;background-position:0 0}
.pv-plate--r{right:0;background-position:-50vw 0} /* continues the left plate's grid */
.pv-seam{
  position:absolute;top:0;bottom:0;left:50%;width:1px;margin-left:-.5px;opacity:0;
  background:linear-gradient(to bottom,var(--pv-primary) 0,var(--pv-primary) calc(50% - var(--pv-gap)),
    transparent calc(50% - var(--pv-gap)),transparent calc(50% + var(--pv-gap)),
    var(--pv-primary) calc(50% + var(--pv-gap)),var(--pv-primary) 100%);
}
.pv-mark{position:absolute;width:15px;height:15px;opacity:0}
.pv-mark::before,.pv-mark::after{content:"";position:absolute;background:var(--pv-dim)}
.pv-mark::before{left:50%;top:0;bottom:0;width:1px}
.pv-mark::after{top:50%;left:0;right:0;height:1px}
.pv-mark--tl{top:calc(28px + env(safe-area-inset-top,0px));left:28px}
.pv-mark--tr{top:calc(28px + env(safe-area-inset-top,0px));right:28px}
.pv-mark--bl{bottom:calc(28px + env(safe-area-inset-bottom,0px));left:28px}
.pv-mark--br{bottom:calc(28px + env(safe-area-inset-bottom,0px));right:28px}
.pv-center{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:26px}
.pv-frame{position:relative;width:188px;height:188px;display:grid;place-items:center}
.pv-brk{position:absolute;width:26px;height:26px;overflow:visible}
.pv-brk path{fill:none;stroke:var(--pv-primary);stroke-width:1.5;stroke-linecap:square;stroke-dasharray:40 80;stroke-dashoffset:40}
.pv-brk--tl{top:0;left:0}
.pv-brk--tr{top:0;right:0;transform:scaleX(-1)}
.pv-brk--bl{bottom:0;left:0;transform:scaleY(-1)}
.pv-brk--br{bottom:0;right:0;transform:scale(-1,-1)}
.pv-icon{width:124px;height:124px;fill:none;stroke:currentColor;stroke-linecap:round;stroke-linejoin:round;overflow:visible}
.pv-label{
  margin:0;font-weight:500;font-size:11px;line-height:1;letter-spacing:.24em;text-transform:uppercase;color:var(--pv-dim);opacity:0;
}
@media (max-width:480px){
  [data-pay-veil]{--pv-gap:104px}
  .pv-frame{width:148px;height:148px}
  .pv-icon{width:96px;height:96px}
}
`;

function ensureStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const el = document.createElement("style");
  el.id = STYLE_ID;
  el.textContent = CSS;
  document.head.appendChild(el);
}

/* ─────────────────────────── build ─────────────────────────── */

function build(opts: Options) {
  const { viewBox, inner, w } = parseIcon(opts.icon ?? DEFAULT_ICON);
  const bracket = `<svg class="pv-brk pv-brk--XX" viewBox="0 0 20 20"><path d="M0 20V0H20"/></svg>`;

  const root = document.createElement("div");
  root.setAttribute("aria-hidden", "true");
  root.setAttribute("data-pay-veil", "");
  root.setAttribute("data-theme", resolveTheme());
  root.setAttribute("data-lenis-prevent", "");
  root.innerHTML = `
    <div class="pv-plate pv-plate--l" data-plate-l></div>
    <div class="pv-plate pv-plate--r" data-plate-r></div>
    <i class="pv-seam" data-seam></i>
    <i class="pv-mark pv-mark--tl" data-mark></i><i class="pv-mark pv-mark--tr" data-mark></i>
    <i class="pv-mark pv-mark--bl" data-mark></i><i class="pv-mark pv-mark--br" data-mark></i>
    <div class="pv-center" data-center>
      <div class="pv-frame" data-frame>
        ${["tl", "tr", "bl", "br"].map((c) => bracket.replace("XX", c)).join("")}
        <svg class="pv-icon" viewBox="${viewBox}" data-icon style="stroke-width:${((w * 0.6) / 24).toFixed(3)}">${inner}</svg>
      </div>
      <p class="pv-label" data-label></p>
    </div>
  `;
  (root.querySelector("[data-label]") as HTMLElement).textContent =
    opts.label ?? "Secure payment";

  const qa = <E extends Element = HTMLElement>(s: string) =>
    Array.from(root.querySelectorAll<E>(s));
  const q = <E extends Element = HTMLElement>(s: string) =>
    root.querySelector(s) as E;

  return {
    root,
    plateL: q("[data-plate-l]"),
    plateR: q("[data-plate-r]"),
    seam: q("[data-seam]"),
    marks: qa("[data-mark]"),
    frame: q("[data-frame]"),
    label: q("[data-label]"),
    brackets: qa<SVGPathElement>(".pv-brk path"),
    icon: q<SVGSVGElement>("[data-icon]"),
  };
}

type Veil = ReturnType<typeof build>;

/* ─────────────────────────── phases ─────────────────────────── */

/** Plates close, furniture ticks in, icon draws. `covered` = page hidden, `marked` = beat finished. */
function cover(v: Veil, reduced: boolean) {
  if (reduced) {
    return {
      covered: whenDone([anim(v.root, { opacity: [0, 1] }, 140, { easing: "ease-out" })]),
      marked: sleep(200),
    };
  }

  const close = [
    anim(v.plateL, [{ transform: "translateX(-100%)" }, { transform: "translateX(0)" }], T.close),
    anim(v.plateR, [{ transform: "translateX(100%)" }, { transform: "translateX(0)" }], T.close),
  ];

  const beat: Animation[] = [
    anim(v.seam, { opacity: [0, 1] }, 140, { delay: T.close - 40 }),
    ...v.marks.map((m, i) => anim(m, { opacity: [0, 1] }, 180, { delay: T.marksAt + i * 30 })),
    ...v.brackets.map((p, i) => {
      p.style.strokeDasharray = "40 80"; // each bracket path is 2 × 20 long
      p.style.strokeDashoffset = "40";
      return anim(p, { strokeDashoffset: [40, 0] }, 320, { delay: T.bracketsAt + i * 40 });
    }),
    anim(
      v.label,
      { opacity: [0, 1], transform: ["translateY(6px)", "translateY(0px)"] },
      320,
      { delay: T.labelAt }
    ),
  ];

  // Stroke draw: lengths are measured once, so any imported outline SVG draws itself.
  const shapes = Array.from(
    v.icon.querySelectorAll<SVGGeometryElement>("path, circle, rect, line, polyline, polygon, ellipse")
  );
  shapes.forEach((s, i) => {
    let len = 0;
    try {
      len = s.getTotalLength();
    } catch {
      /* not measurable */
    }
    if (!(len > 0)) {
      beat.push(anim(s, { opacity: [0, 1] }, T.draw, { delay: T.drawAt + i * T.drawStep }));
      return;
    }
    s.style.strokeDasharray = `${len} ${len * 2}`;
    s.style.strokeDashoffset = `${len}`;
    beat.push(
      anim(s, { strokeDashoffset: [len, 0] }, T.draw, { delay: T.drawAt + i * T.drawStep })
    );
  });

  return {
    covered: whenDone(close),
    marked: whenDone(beat).then(() => sleep(T.hold)),
  };
}

/** Destination is "ready" once its route has mounted and no skeleton (`role=status` + `aria-busy`) is left. */
async function viewReady() {
  await frames(2);
  const t0 = performance.now();
  while (
    document.querySelector('[role="status"][aria-busy="true"]') &&
    performance.now() - t0 < T.readyCeiling
  ) {
    await frames(1);
  }
}

/** Furniture lets go first, then the plates part along the same axis. */
function uncover(v: Veil, reduced: boolean) {
  if (reduced) {
    return whenDone([anim(v.root, { opacity: [1, 0] }, 140, { easing: "ease-out" })]);
  }
  return whenDone([
    anim(v.frame, { opacity: [1, 0] }, T.fade),
    anim(v.label, { opacity: [1, 0] }, T.fade),
    ...v.marks.map((m) => anim(m, { opacity: [1, 0] }, T.fade)),
    anim(v.seam, { opacity: [1, 0] }, T.fade, { delay: 60 }),
    anim(v.plateL, [{ transform: "translateX(0)" }, { transform: "translateX(-100%)" }], T.leave, {
      delay: T.leaveAt,
      easing: EASE_DRAWER,
    }),
    anim(v.plateR, [{ transform: "translateX(0)" }, { transform: "translateX(100%)" }], T.leave, {
      delay: T.leaveAt,
      easing: EASE_DRAWER,
    }),
  ]);
}

/* ─────────────────────────── orchestration ─────────────────────────── */

/**
 * Cover the screen, run `work` (navigate) once covered, then reveal.
 * Never throws and never blocks the real work: if the veil breaks, `work` still runs.
 */
export async function playToPayment(
  work: () => Promise<void> | void,
  opts: Options = {}
) {
  // Re-entrancy guard: never stack veils, just do the work.
  if (active) {
    await work();
    return;
  }
  active = true;

  const reduced = prefersReduced();
  const app = getAppRoot();
  const wasInert = Boolean(app?.inert);
  if (app) app.inert = true; // keyboard can't reach the page behind the veil

  const prevOverflow =
    typeof document !== "undefined" ? document.documentElement.style.overflow : "";
  if (typeof document !== "undefined") {
    document.documentElement.style.overflow = "hidden";
  }

  // Coordinate with Navbar.tsx's force-hide-nav listener so the masthead stays tucked
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent("force-hide-nav", { detail: { hidden: true } })
    );
  }

  let v: Veil | undefined;
  let started = false; // has work() been kicked off yet?
  const runWork = () => {
    started = true;
    return Promise.resolve().then(work);
  };

  try {
    if (typeof window !== "undefined") {
      (window as any).__isTransitioning = true;
    }
    ensureStyles();
    v = build(opts);
    // Lenis scrolls programmatically, so overflow:hidden would not stop it. Block the input instead.
    const block = (e: Event) => e.preventDefault();
    v.root.addEventListener("wheel", block, { passive: false });
    v.root.addEventListener("touchmove", block, { passive: false });
    document.body.appendChild(v.root);

    const { covered, marked } = cover(v, reduced);
    await covered;
    await marked;

    const worked = Promise.race([runWork(), sleep(T.workCeiling)]).catch((err) =>
      console.error("[paymentTransition] work failed", err)
    );

    await worked;
    await viewReady();

    try {
      opts.onOpen?.(); // destination entrance starts while still hidden: no flash
    } catch (err) {
      console.error("[paymentTransition] onOpen failed", err);
    }
    await uncover(v, reduced);
  } catch (err) {
    console.error("[paymentTransition]", err);
    // The veil is decoration; if it broke before the real work ran, still do the work.
    if (!started) {
      try {
        await work();
      } catch (workErr) {
        console.error("[paymentTransition] work failed", workErr);
      }
    }
  } finally {
    v?.root.remove();
    if (app) app.inert = wasInert;
    if (typeof document !== "undefined") {
      document.documentElement.style.overflow = prevOverflow;
    }
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("force-hide-nav", { detail: { hidden: false } })
      );
    }
    active = false;
    if (typeof window !== "undefined") {
      (window as any).__isTransitioning = false;
    }
  }
}