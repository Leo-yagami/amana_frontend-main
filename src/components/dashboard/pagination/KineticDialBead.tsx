// import React, {
//   useCallback,
//   useEffect,
//   useId,
//   useLayoutEffect,
//   useMemo,
//   useRef,
//   useState,
// } from "react";
// import { BookOpen, ChevronUp, Infinity as InfinityIcon } from "lucide-react";
// import { gsap } from "gsap";
// import { PaginationMode } from "@/types/pagination";
// import { generateScrubberTicks } from "@/utils/paginationUtils";

// /* ────────────────────────────────────────────────────────────────────────────
//  * Pure helpers
//  * ──────────────────────────────────────────────────────────────────────────── */

// export function formatDialPageNumeral(page: number, digits = 2): string {
//   return String(Math.max(1, Math.round(page))).padStart(digits, "0");
// }

// export function computeProgressRatio(activePage: number, totalPages: number): number {
//   if (totalPages <= 0) return 1;
//   return Math.max(1, Math.min(activePage, totalPages)) / totalPages;
// }


// /**
//  * Computes circular SVG progress circumference and stroke-dashoffset.
//  */
// export function computeProgressCircumference(
//   activePage: number,
//   totalPages: number,
//   radius = 16
// ): { circumference: number; strokeDashoffset: number; progressRatio: number } {
//   const circumference = 2 * Math.PI * radius;
//   if (totalPages <= 0) {
//     return { circumference, strokeDashoffset: 0, progressRatio: 1 };
//   }
//   const safeActive = Math.max(1, Math.min(activePage, totalPages));
//   const progressRatio = safeActive / totalPages;
//   const strokeDashoffset = circumference - progressRatio * circumference;
//   return { circumference, strokeDashoffset, progressRatio };
// }

// /**
//  * Resolves spring animation parameters for resting vs expanded states.
//  */
// export function resolveBeadSpringConfig(isExpanded: boolean, isReducedMotion: boolean) {
//   if (isReducedMotion) {
//     return {
//       targetWidth: isExpanded ? 270 : 38,
//       borderRadius: isExpanded ? 24 : 9999,
//       duration: 0,
//       ease: 'none',
//     };
//   }

//   return isExpanded
//     ? { targetWidth: 270, borderRadius: 24, duration: 0.32, ease: 'power3.out' }
//     : { targetWidth: 38, borderRadius: 9999, duration: 0.28, ease: 'power3.inOut' };
// }

// /** Exact CSS cubic-bezier as a GSAP-compatible ease function (no CustomEase plugin). */
// function cubicBezier(x1: number, y1: number, x2: number, y2: number) {
//   const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
//   const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
//   const sx = (t: number) => ((ax * t + bx) * t + cx) * t;
//   const sy = (t: number) => ((ay * t + by) * t + cy) * t;
//   const dx = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
//   return (x: number) => {
//     if (x <= 0) return 0;
//     if (x >= 1) return 1;
//     let t = x;
//     for (let i = 0; i < 8; i++) {
//       const e = sx(t) - x;
//       if (Math.abs(e) < 1e-5) break;
//       const d = dx(t);
//       if (Math.abs(d) < 1e-6) break;
//       t -= e / d;
//     }
//     return sy(t);
//   };
// }

// function setInert(el: HTMLElement | null, value: boolean) {
//   if (el) (el as HTMLElement & { inert: boolean }).inert = value;
// }

// function usePrefersReducedMotion() {
//   const query = "(prefers-reduced-motion: reduce)";
//   const [reduced, setReduced] = useState(
//     () => typeof window !== "undefined" && window.matchMedia(query).matches
//   );
//   useEffect(() => {
//     const mq = window.matchMedia(query);
//     const on = () => setReduced(mq.matches);
//     on();
//     mq.addEventListener("change", on);
//     return () => mq.removeEventListener("change", on);
//   }, []);
//   return reduced;
// }

// /* ────────────────────────────────────────────────────────────────────────────
//  * Motion tokens (CSS twins live in KDB_CSS)
//  * ──────────────────────────────────────────────────────────────────────────── */

// const EASE_OUT = cubicBezier(0.23, 1, 0.32, 1);
// const EASE_IN_OUT = cubicBezier(0.77, 0, 0.175, 1);

// const CLOSE_GRACE_MS = 220;
// const LENS_RADIUS = 46; // px of influence around the cursor
// const LENS_GAIN = 0.42; // extra scale at the cursor
// const LENS_LIFT = 2.5; // px of lift at the cursor
// const SPOT_W = 96;
// const LENS_TWEEN = { duration: 0.2, ease: EASE_OUT };
// const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

// const delay = (ms: number) => ({ "--kdb-delay": `${ms}ms` } as React.CSSProperties);

// /* ────────────────────────────────────────────────────────────────────────────
//  * Styles
//  *
//  * The bead → bezel morph is a clip-path transition on a fixed-size shell, so
//  * nothing ever animates width/height. Everything else is transform/opacity.
//  * Open: 300ms --ease-drawer. Close: 240ms --ease-out (exit faster than enter).
//  * ──────────────────────────────────────────────────────────────────────────── */

// const KDB_CSS = `
// .kdb{
//   --ease-out:cubic-bezier(0.23,1,0.32,1);
//   --ease-drawer:cubic-bezier(0.32,0.72,0,1);
//   --ease-in-out:cubic-bezier(0.77,0,0.175,1);
//   --kdb-w:304px; --kdb-h:44px; --kdb-bead:38px;
//   --kdb-gx:calc(var(--kdb-w) - var(--kdb-bead) - 3px);
//   --kdb-drop:rgb(0 0 0 / 0.2);
//   position:fixed; z-index:40; right:calc(1.5rem + env(safe-area-inset-right, 0px)); bottom:calc(1.5rem + env(safe-area-inset-bottom, 0px)); left:auto; margin-inline:0;
//   width:var(--kdb-w); height:var(--kdb-h);
//   pointer-events:none; user-select:none; -webkit-user-select:none;
//   animation:kdb-rise 420ms var(--ease-out) backwards;
// }
// .dark .kdb{ --kdb-drop:rgb(0 0 0 / 0.5); }
// .kdb button{ outline:none; -webkit-tap-highlight-color:transparent; }

// @keyframes kdb-rise{ from{ transform:translateY(10px) scale(0.92); } }
// @keyframes kdb-fade{ from{ opacity:0; } }

// /* Ground shadow + faint emerald under-glow. An ellipse scales cleanly on X. */
// .kdb-shadow{
//   position:absolute; left:0; right:0; top:10px; height:var(--kdb-h); border-radius:50%;
//   background:
//     radial-gradient(closest-side, rgb(16 185 129 / 0.16), transparent),
//     radial-gradient(closest-side, var(--kdb-drop), transparent);
//   transform-origin:calc(var(--kdb-w) - 22px) center; transform:scaleX(0.14);
//   transition:transform 240ms var(--ease-out);
//   animation:kdb-fade 360ms ease-out backwards;
// }
// .kdb[data-open="true"] .kdb-shadow{
//   transform-origin:center center; transform:scaleX(1);
//   transition-duration:300ms; transition-timing-function:var(--ease-drawer);
// }

// /* Rim + glass: same shape, glass inset 1px = a hairline rim that morphs too. */
// .kdb-ring, .kdb-glass{
//   position:absolute;
//   transition:clip-path 240ms var(--ease-out);
//   animation:kdb-fade 360ms ease-out backwards;
// }
// .kdb-ring{ inset:0; clip-path:inset(3px 3px 3px var(--kdb-gx) round 19px); }
// .kdb-glass{ inset:1px; clip-path:inset(3px 3px 3px var(--kdb-gx) round 18px); pointer-events:none; overflow:hidden; }
// .kdb[data-open="true"] .kdb-ring{ clip-path:inset(0px 0px round 22px); }
// .kdb[data-open="true"] .kdb-glass{ clip-path:inset(0px 0px round 21px); pointer-events:auto; }
// .kdb[data-open="true"] .kdb-ring,
// .kdb[data-open="true"] .kdb-glass{ transition-duration:300ms; transition-timing-function:var(--ease-drawer); }

// .kdb-sheen{ position:absolute; inset:0; pointer-events:none;
//   background:linear-gradient(180deg, rgb(255 255 255 / 0.09), transparent 55%); }
// .kdb-spot{ /* only the background line changes */
//   background:radial-gradient(40px 14px at 50% 0%, rgb(255 255 255 / 0.10), transparent 70%);
// }

// @media (hover:hover) and (pointer:fine){
//   .kdb[data-open="true"] .kdb-glass:hover .kdb-spot{ opacity:1; }
// }

// /* Trigger: 38px visual target, 56×44 hit area. Sits under the glass (which is click-through when closed). */
// .kdb-trigger{
//   position:absolute; right:3px; top:3px; left:auto; width:var(--kdb-bead); height:var(--kdb-bead); margin:0;
//   border-radius:999px; background:transparent; cursor:pointer; pointer-events:auto; touch-action:manipulation;
// }
// .kdb-trigger::before{ content:""; position:absolute; inset:-3px -9px; }
// .kdb[data-open="true"] .kdb-trigger{ pointer-events:none; }

// /* Resting scene */
// .kdb-rest{
//   position:absolute; right:3px; top:3px; left:auto; width:var(--kdb-bead); height:var(--kdb-bead); margin:0;
//   display:grid; place-items:center; pointer-events:none;
//   transition:opacity 180ms ease-out 80ms, transform 220ms var(--ease-out) 80ms;
// }
// .kdb-rest::after{ content:""; position:absolute; inset:2px; border-radius:50%;
//   box-shadow:0 0 0 2px rgb(52 211 153); opacity:0; transition:opacity 120ms ease; }
// .kdb-trigger:focus-visible ~ .kdb-glass .kdb-rest::after{ opacity:1; }
// .kdb-trigger:active ~ .kdb-glass .kdb-rest{ transform:scale(0.92); transition-delay:0ms; transition-duration:120ms; }
// .kdb[data-open="true"] .kdb-rest{ opacity:0; transform:scale(0.8); transition:opacity 90ms ease-out, transform 160ms var(--ease-out); }

// .kdb-arc-svg{ position:absolute; inset:0; width:100%; height:100%; transform:rotate(-90deg); }
// .kdb-arc{ transition:stroke-dashoffset 420ms var(--ease-out); }
// .kdb-orbit{ position:absolute; inset:0; transition:transform 420ms var(--ease-out); }
// .kdb-comet{ position:absolute; left:calc(50% - 2px); top:0; width:4px; height:4px; border-radius:50%;
//   background:rgb(167 243 208); box-shadow:0 0 6px 1px rgb(16 185 129 / 0.9); }

// /* Odometer numeral */
// .kdb-roller{ display:inline-flex; font-size:10px; line-height:1.5em; letter-spacing:-0.02em;
//   -webkit-mask-image:linear-gradient(to bottom, transparent, #000 28%, #000 72%, transparent);
//   mask-image:linear-gradient(to bottom, transparent, #000 28%, #000 72%, transparent); }
// .kdb-col{ display:block; height:1.5em; overflow:hidden; }
// .kdb-strip{ display:flex; flex-direction:column; transition:transform 300ms var(--ease-out); }
// .kdb-strip span{ display:block; height:1.5em; width:0.6em; text-align:center; }

// /* Open panel. Symmetric 48px gutters keep the ruler dead-centre on the bead. */
// .kdb-panel{ position:absolute; inset:0; display:flex; align-items:center; gap:6px; padding-inline:7px; }
// .kdb-in{ opacity:0; transform:translateY(3px) scale(0.96); transition:opacity 110ms ease-out, transform 110ms ease-out; }
// .kdb[data-open="true"] .kdb-in{
//   opacity:1; transform:none;
//   transition:opacity 200ms var(--ease-out) var(--kdb-delay,0ms), transform 240ms var(--ease-out) var(--kdb-delay,0ms);
// }
// .kdb-cell{ flex:none; display:grid; }
// .kdb-sep{ flex:none; width:1px; height:16px; background:color-mix(in srgb, currentColor 14%, transparent); }

// .kdb-btn{
//   position:relative; width:28px; height:28px; display:grid; place-items:center; border-radius:999px;
//   color:color-mix(in srgb, currentColor 60%, transparent);
//   transition:background-color 150ms ease, color 150ms ease, transform 140ms var(--ease-out);
// }
// .kdb-btn:active{ transform:scale(0.92); }
// .kdb-up{ transition:transform 160ms var(--ease-out); }

// .kdb-ico{ grid-area:1 / 1; transition:opacity 180ms ease, transform 220ms var(--ease-out), filter 180ms ease; }
// .kdb-mode[data-mode="stream"] .kdb-ico-paged,
// .kdb-mode[data-mode="paged"] .kdb-ico-stream{ opacity:0; transform:scale(0.5) rotate(-70deg); filter:blur(3px); }

// /* Ruler */
// .kdb-ruler{ position:relative; flex:1 1 0; min-width:0; height:100%; }

// .kdb-track{
//   position:relative; display:flex; align-items:center; height:100%;
//   padding-inline:14px;
//   overflow-x:auto; overflow-y:hidden; overscroll-behavior-x:contain; scrollbar-width:none;
//   -webkit-mask-image:linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent);
//   mask-image:linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent);
// }
// .kdb-track::-webkit-scrollbar{ display:none; }
// /* Safe centring: centres when it fits, scrolls from the start when it doesn't */
// .kdb-tick:first-child{ margin-left:auto; }
// .kdb-tick:last-child{ margin-right:auto; }

// .kdb-tick{
//   position:relative; flex:none; width:28px; height:28px; display:grid; place-items:center; border-radius:9px;
//   color:color-mix(in srgb, currentColor 52%, transparent);
//   transition:color 150ms ease, transform 120ms var(--ease-out);
// }
// .kdb-tick:active{ transform:scale(0.94); }
// .kdb-label{ position:relative; display:block; will-change:transform; }
// .kdb-pill{
//   position:absolute; inset:2px 1px; border-radius:8px; opacity:0; transform:scale(0.7);
//   background:linear-gradient(180deg, rgb(52 211 153), rgb(16 185 129));
//   box-shadow:inset 0 1px 0 rgb(255 255 255 / 0.35), 0 0 14px rgb(16 185 129 / 0.45);
//   transition:opacity 140ms ease-out, transform 220ms var(--ease-out);
// }

// @media (hover:hover) and (pointer:fine){
//   .kdb-btn:hover{ color:inherit; background:color-mix(in srgb, currentColor 10%, transparent); }
//   .kdb-btn:hover .kdb-up{ transform:translateY(-1.5px); }
//   .kdb-tick:hover{ color:inherit; }
// }
// .kdb-tick[aria-current="page"]{ color:#fff; font-weight:700; }
// .kdb-tick[aria-current="page"] .kdb-pill{ opacity:1; transform:none; }

// .kdb-btn:focus-visible, .kdb-tick:focus-visible{ outline:2px solid rgb(52 211 153); outline-offset:-2px; }

// /* Reduced motion: no travel, no morph. Keep short opacity fades so state changes stay legible. */
// @media (prefers-reduced-motion: reduce){
//   .kdb{ animation:none; }
//   .kdb-ring, .kdb-glass, .kdb-shadow, .kdb-arc, .kdb-orbit, .kdb-strip, .kdb-pill, .kdb-ico, .kdb-up{ transition:none; animation:none; }
//   .kdb-in, .kdb-rest, .kdb[data-open="true"] .kdb-in, .kdb[data-open="true"] .kdb-rest{
//     transform:none; transition:opacity 160ms ease;
//   }
//   .kdb-mode[data-mode="stream"] .kdb-ico-paged,
//   .kdb-mode[data-mode="paged"] .kdb-ico-stream{ transform:none; filter:none; }
// }
// `;

// /* ────────────────────────────────────────────────────────────────────────────
//  * Odometer numeral
//  * ──────────────────────────────────────────────────────────────────────────── */

// const DigitRoller: React.FC<{ value: number; digits: number }> = ({ value, digits }) => {
//   const text = formatDialPageNumeral(value, digits).slice(-digits);
//   return (
//     <span className="kdb-roller font-mono font-bold text-foreground" aria-hidden="true">
//       {text.split("").map((ch, i) => (
//         <span key={i} className="kdb-col">
//           <span className="kdb-strip" style={{ transform: `translateY(${-Number(ch) * 10}%)` }}>
//             {DIGITS.map((d) => (
//               <span key={d}>{d}</span>
//             ))}
//           </span>
//         </span>
//       ))}
//     </span>
//   );
// };

// /* ────────────────────────────────────────────────────────────────────────────
//  * Component
//  * ──────────────────────────────────────────────────────────────────────────── */

// export interface KineticDialBeadProps {
//   activePage: number;
//   totalPages: number;
//   mode: PaginationMode;
//   onPageJump: (page: number) => void;
//   onModeToggle: () => void;
//   onScrollToTop?: () => void;
//   className?: string;
// }

// /**
//  * KineticDialBead — a 38px lens that tracks progress (hairline arc, orbiting
//  * comet, odometer numeral) and morphs via clip-path into an analog bezel: a
//  * dial-style page ruler with cursor lens, ascent, and a mode switch.
//  * Hover (mouse), tap (touch) or Enter/Space (keyboard) to open.
//  */
// export const KineticDialBead: React.FC<KineticDialBeadProps> = ({
//   activePage,
//   totalPages,
//   mode,
//   onPageJump,
//   onModeToggle,
//   onScrollToTop,
//   className = "",
// }) => {
//   const reduced = usePrefersReducedMotion();
//   const [open, setOpen] = useState(false);
//   const openRef = useRef(open);
//   openRef.current = open;

//   const uid = useId();
//   const panelId = `${uid}-panel`;
//   const gradId = `${uid.replace(/:/g, "")}-arc`;

//   const rootRef = useRef<HTMLElement>(null);
//   const glassRef = useRef<HTMLDivElement>(null);
//   const spotRef = useRef<HTMLDivElement>(null);
//   const triggerRef = useRef<HTMLButtonElement>(null);
//   const panelRef = useRef<HTMLDivElement>(null);
//   const trackRef = useRef<HTMLDivElement>(null);
//   const cometRef = useRef<HTMLSpanElement>(null);

//   const tickRefs = useRef(new Map<number, HTMLButtonElement>());
//   const labelRefs = useRef(new Map<number, HTMLSpanElement>());
//   const lensRefs = useRef(
//     new Map<number, { el: HTMLElement; s: (v: number) => void; y: (v: number) => void }>()
//   );
//   const spotXRef = useRef<((v: number) => void) | null>(null);
//   const tweened = useRef(new Set<Element>());

//   const pointerXRef = useRef<number | null>(null);
//   const anchorRef = useRef<{ page: number; left: number } | null>(null);
//   const closeTimerRef = useRef<number | undefined>(undefined);
//   const pinnedRef = useRef(false);
//   const focusOnOpenRef = useRef(false);
//   const restoreFocusRef = useRef(false);
//   const prevPageRef = useRef(activePage);

//   const digits = Math.max(2, String(Math.max(1, totalPages)).length);
//   const ticks = useMemo(() => generateScrubberTicks(totalPages, activePage), [totalPages, activePage]);
//   const hasActiveTick = ticks.some((t) => t.isActive);
//   const ratio = computeProgressRatio(activePage, totalPages);

//   /* ── open / close ─────────────────────────────────────────────────────── */

//   const cancelClose = useCallback(() => window.clearTimeout(closeTimerRef.current), []);

//   const collapse = useCallback(() => {
//     window.clearTimeout(closeTimerRef.current);
//     pinnedRef.current = false;
//     setOpen(false);
//   }, []);

//   const handlePointerEnter = (e: React.PointerEvent<HTMLElement>) => {
//     if (e.pointerType !== "mouse") return;
//     cancelClose();
//     setOpen(true);
//   };

//   const handlePointerLeave = (e: React.PointerEvent<HTMLElement>) => {
//     if (e.pointerType !== "mouse" || pinnedRef.current) return;
//     cancelClose();
//     closeTimerRef.current = window.setTimeout(() => setOpen(false), CLOSE_GRACE_MS);
//   };

//   const handleTriggerClick = (e: React.MouseEvent<HTMLButtonElement>) => {
//     cancelClose();
//     pinnedRef.current = true; // tap / Enter / Space pins it open
//     focusOnOpenRef.current = e.detail === 0; // keyboard-initiated click
//     setOpen(true);
//   };

//   const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
//     if (e.key !== "Escape" || !openRef.current) return;
//     restoreFocusRef.current = !!rootRef.current?.contains(document.activeElement);
//     collapse();
//   };

//   const handleBlur = (e: React.FocusEvent<HTMLElement>) => {
//     const next = e.relatedTarget as Node | null;
//     if (pinnedRef.current && next && !e.currentTarget.contains(next)) collapse();
//   };

//   const scrollToTop = () => {
//     if (onScrollToTop) onScrollToTop();
//     else window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
//   };

//   /* ── cursor lens + spotlight (spring-ish follow via quickTo) ──────────── */

//   const applyLens = useCallback((x: number | null) => {
//     labelRefs.current.forEach((el, page) => {
//       let q = lensRefs.current.get(page);
//       if (!q || q.el !== el) {
//         tweened.current.add(el);
//         q = {
//           el,
//           s: gsap.quickTo(el, "scale", LENS_TWEEN) as (v: number) => void,
//           y: gsap.quickTo(el, "y", LENS_TWEEN) as (v: number) => void,
//         };
//         lensRefs.current.set(page, q);
//       }
//       let k = 0;
//       if (x !== null) {
//         const r = el.getBoundingClientRect();
//         const t = Math.max(0, 1 - Math.abs(x - (r.left + r.width / 2)) / LENS_RADIUS);
//         k = t * t * (3 - 2 * t); // smoothstep
//       }
//       q.s(1 + LENS_GAIN * k);
//       q.y(-LENS_LIFT * k);
//     });
//   }, []);

//   const handleTrackPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
//     if (e.pointerType !== "mouse" || reduced) return;
//     pointerXRef.current = e.clientX;
//     applyLens(e.clientX);
//   };

//   const handleTrackPointerLeave = () => {
//     pointerXRef.current = null;
//     applyLens(null);
//   };

//   const handleGlassPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
//     if (e.pointerType !== "mouse" || reduced || !glassRef.current || !spotRef.current) return;
//     if (!spotXRef.current) {
//       tweened.current.add(spotRef.current);
//       spotXRef.current = gsap.quickTo(spotRef.current, "x", { duration: 0.35, ease: EASE_OUT }) as (
//         v: number
//       ) => void;
//     }
//     spotXRef.current(e.clientX - glassRef.current.getBoundingClientRect().left - SPOT_W / 2);
//   };

//   /* ── ruler: arrow-key roving focus + dial centering ───────────────────── */

//   const handleTrackKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
//     if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
//     const items = Array.from(trackRef.current?.querySelectorAll<HTMLButtonElement>(".kdb-tick") ?? []);
//     const i = items.indexOf(document.activeElement as HTMLButtonElement);
//     if (i < 0) return;
//     const next =
//       e.key === "ArrowLeft" ? Math.max(0, i - 1)
//       : e.key === "ArrowRight" ? Math.min(items.length - 1, i + 1)
//       : e.key === "Home" ? 0
//       : items.length - 1;
//     e.preventDefault();
//     items[next]?.focus();
//   };

//   /** Remembers which tick sits nearest centre so a sliding tick window can't make the dial jump. */
//   const recordAnchor = useCallback(() => {
//     const track = trackRef.current;
//     if (!track) return;
//     const mid = track.scrollLeft + track.clientWidth / 2;
//     let bestD = Infinity;
//     let best: { page: number; left: number } | null = null;
//     for (const [page, el] of tickRefs.current) {
//       const d = Math.abs(el.offsetLeft + el.offsetWidth / 2 - mid);
//       if (d < bestD) {
//         bestD = d;
//         best = { page, left: el.offsetLeft - track.scrollLeft };
//       }
//     }
//     anchorRef.current = best;
//   }, []);

//   // Turn the dial so the active page sits under the bead's centre.
//   useLayoutEffect(() => {
//     const track = trackRef.current;
//     if (!track) return;

//     const anchor = anchorRef.current;
//     if (anchor) {
//       const a = tickRefs.current.get(anchor.page);
//       if (a) {
//         const delta = a.offsetLeft - track.scrollLeft - anchor.left;
//         if (delta) track.scrollLeft += delta;
//       }
//     }

//     const el = tickRefs.current.get(activePage);
//     if (!el) {
//       recordAnchor();
//       return;
//     }
//     // const target = Math.round(el.offsetLeft - (track.clientWidth - el.offsetWidth) / 2);
//     const max = Math.max(0, track.scrollWidth - track.clientWidth);
//     const target = Math.min(
//       max,
//       Math.max(0, Math.round(el.offsetLeft - (track.clientWidth - el.offsetWidth) / 2))
//     );

//     if (!openRef.current || reduced) {
//       gsap.killTweensOf(track);
//       track.scrollLeft = target;
//       recordAnchor();
//       return;
//     }
//     tweened.current.add(track);
//     gsap.to(track, {
//       scrollLeft: target,
//       duration: 0.26,
//       ease: EASE_IN_OUT,
//       overwrite: "auto",
//       onUpdate: () => {
//         if (pointerXRef.current !== null) applyLens(pointerXRef.current);
//       },
//     });
//   }, [ticks, activePage, reduced, applyLens, recordAnchor]);

//   /* ── open-state side effects: inert, focus management, lens reset ─────── */

//   useLayoutEffect(() => {
//     setInert(panelRef.current, !open); // closed controls must not be tabbable
//     setInert(triggerRef.current, open);

//     if (open) {
//       if (focusOnOpenRef.current) {
//         focusOnOpenRef.current = false;
//         const target = tickRefs.current.get(activePage) ?? tickRefs.current.values().next().value;
//         target?.focus({ preventScroll: true });
//       }
//     } else {
//       pointerXRef.current = null;
//       applyLens(null);
//       if (restoreFocusRef.current) {
//         restoreFocusRef.current = false;
//         triggerRef.current?.focus({ preventScroll: true });
//       }
//     }
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [open]);

//   // Dismiss on outside press, tab hidden, or window blur.
//   useEffect(() => {
//     if (!open) return;
//     const onDown = (e: PointerEvent) => {
//       if (!rootRef.current?.contains(e.target as Node)) collapse();
//     };
//     const onVisibility = () => document.hidden && collapse();
//     document.addEventListener("pointerdown", onDown, true);
//     document.addEventListener("visibilitychange", onVisibility);
//     window.addEventListener("blur", collapse);
//     return () => {
//       document.removeEventListener("pointerdown", onDown, true);
//       document.removeEventListener("visibilitychange", onVisibility);
//       window.removeEventListener("blur", collapse);
//     };
//   }, [open, collapse]);

//   // Page boundary crossed: one quick pulse on the comet (peripheral feedback).
//   useEffect(() => {
//     if (prevPageRef.current === activePage) return;
//     prevPageRef.current = activePage;
//     if (reduced) return;
//     cometRef.current?.animate(
//       [
//         { transform: "scale(1)" },
//         { transform: "scale(2.1)", offset: 0.35 },
//         { transform: "scale(1)" },
//       ],
//       { duration: 420, easing: "cubic-bezier(0.23, 1, 0.32, 1)" }
//     );
//   }, [activePage, reduced]);

//   // Teardown: timers + every GSAP tween we started.
//   useEffect(() => {
//     const set = tweened.current;
//     return () => {
//       window.clearTimeout(closeTimerRef.current);
//       gsap.killTweensOf(Array.from(set));
//       set.clear();
//     };
//   }, []);

//   /* ── render ───────────────────────────────────────────────────────────── */

//   return (
//     <>
//       <style>{KDB_CSS}</style>

//       <nav
//         ref={rootRef}
//         aria-label="Pagination"
//         data-open={open}
//         onKeyDown={handleKeyDown}
//         onBlur={handleBlur}
//         className={`kdb text-foreground ${className}`}
//       >
//         <div className="kdb-shadow" aria-hidden="true" />

//         <button
//           ref={triggerRef}
//           type="button"
//           className="kdb-trigger"
//           aria-expanded={open}
//           aria-controls={panelId}
//           aria-label={`Page ${activePage} of ${totalPages}. Open pagination controls`}
//           onClick={handleTriggerClick}
//           onPointerEnter={handlePointerEnter}
//           onPointerLeave={handlePointerLeave}
//         />

//         <div
//           className="kdb-ring bg-gradient-to-b from-foreground/20 via-foreground/10 to-foreground/[0.06]"
//           aria-hidden="true"
//         />

//         <div
//           ref={glassRef}
//           className="kdb-glass bg-card/80 dark:bg-[#0c101c]/80 backdrop-blur-xl backdrop-saturate-150"
//           onPointerEnter={handlePointerEnter}
//           onPointerLeave={handlePointerLeave}
//           onPointerMove={handleGlassPointerMove}
//         >
//           <div className="kdb-sheen" aria-hidden="true" />
//           <div ref={spotRef} className="kdb-spot" aria-hidden="true" />

//           {/* ── Resting lens ─────────────────────────────────────────────── */}
//           <div className="kdb-rest" aria-hidden="true">
//             <svg className="kdb-arc-svg" viewBox="0 0 38 38" fill="none">
//               <defs>
//                 <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
//                   <stop offset="0%" stopColor="rgb(110 231 183)" />
//                   <stop offset="100%" stopColor="rgb(16 185 129)" />
//                 </linearGradient>
//               </defs>
//               <circle cx="19" cy="19" r="17" className="stroke-foreground/10" strokeWidth="1.5" />
//               <circle
//                 className="kdb-arc"
//                 cx="19"
//                 cy="19"
//                 r="17"
//                 stroke={`url(#${gradId})`}
//                 strokeWidth="1.5"
//                 strokeLinecap="round"
//                 pathLength={1}
//                 strokeDasharray={1}
//                 strokeDashoffset={1 - ratio}
//               />
//             </svg>
//             <div className="kdb-orbit" style={{ transform: `rotate(${ratio * 360}deg)` }}>
//               <span ref={cometRef} className="kdb-comet" />
//             </div>
//             <DigitRoller value={activePage} digits={digits} />
//           </div>

//           {/* ── Analog bezel ─────────────────────────────────────────────── */}
//           <div ref={panelRef} id={panelId} className="kdb-panel">
//             <div className="kdb-cell kdb-in" style={delay(60)}>
//               <button type="button" className="kdb-btn" onClick={scrollToTop} aria-label="Scroll to top">
//                 <ChevronUp className="kdb-up" size={14} strokeWidth={2.25} />
//               </button>
//             </div>

//             <span className="kdb-sep kdb-in" style={delay(60)} aria-hidden="true" />

//             <div className="kdb-ruler kdb-in" style={delay(30)}>
//               <div
//                 ref={trackRef}
//                 className="kdb-track"
//                 role="toolbar"
//                 aria-label="Jump to page"
//                 aria-orientation="horizontal"
//                 onScroll={recordAnchor}
//                 onKeyDown={handleTrackKeyDown}
//                 onPointerMove={handleTrackPointerMove}
//                 onPointerLeave={handleTrackPointerLeave}
//               >
//                 {ticks.map((t, i) => (
//                   <button
//                     key={t.page}
//                     ref={(el) => {
//                       if (el) tickRefs.current.set(t.page, el);
//                       else tickRefs.current.delete(t.page);
//                     }}
//                     type="button"
//                     className="kdb-tick"
//                     aria-label={`Go to page ${t.page}`}
//                     aria-current={t.isActive ? "page" : undefined}
//                     tabIndex={t.isActive || (!hasActiveTick && i === 0) ? 0 : -1}
//                     onClick={() => onPageJump(t.page)}
//                   >
//                     <span className="kdb-pill" aria-hidden="true" />
//                     <span
//                       ref={(el) => {
//                         if (el) labelRefs.current.set(t.page, el);
//                         else labelRefs.current.delete(t.page);
//                       }}
//                       className="kdb-label font-mono text-[10px] tabular-nums"
//                     >
//                       {formatDialPageNumeral(t.page, 2)}
//                     </span>
//                   </button>
//                 ))}
//               </div>
//             </div>

//             <span className="kdb-sep kdb-in" style={delay(60)} aria-hidden="true" />

//             <div className="kdb-cell kdb-in" style={delay(60)}>
//               <button
//                 type="button"
//                 className="kdb-btn kdb-mode"
//                 data-mode={mode}
//                 onClick={onModeToggle}
//                 aria-label={
//                   mode === "stream"
//                     ? "Continuous stream. Switch to paged focus"
//                     : "Paged focus. Switch to continuous stream"
//                 }
//                 title={mode === "stream" ? "Mode: Continuous Stream" : "Mode: Paged Focus"}
//               >
//                 <InfinityIcon className="kdb-ico kdb-ico-stream text-emerald-400" size={14} strokeWidth={2.25} />
//                 <BookOpen className="kdb-ico kdb-ico-paged text-indigo-400" size={14} strokeWidth={2.25} />
//               </button>
//             </div>
//           </div>
//         </div>
//       </nav>
//     </>
//   );
// };

// export default KineticDialBead;

import React, {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { BookOpen, ChevronUp, Infinity as InfinityIcon } from "lucide-react";
import { gsap } from "gsap";
import { PaginationMode } from "@/types/pagination";
import { generateScrubberTicks } from "@/utils/paginationUtils";
import { mobileSidebarStore } from "@/lib/sidebarStore";

/* ────────────────────────────────────────────────────────────────────────────
 * Pure helpers
 * ──────────────────────────────────────────────────────────────────────────── */

export function formatDialPageNumeral(page: number, digits = 2): string {
  return String(Math.max(1, Math.round(page))).padStart(digits, "0");
}

export function computeProgressRatio(activePage: number, totalPages: number): number {
  if (totalPages <= 0) return 1;
  return Math.max(1, Math.min(activePage, totalPages)) / totalPages;
}

/**
 * Computes circular SVG progress circumference and stroke-dashoffset.
 */
export function computeProgressCircumference(
  activePage: number,
  totalPages: number,
  radius = 16
): { circumference: number; strokeDashoffset: number; progressRatio: number } {
  const circumference = 2 * Math.PI * radius;
  if (totalPages <= 0) {
    return { circumference, strokeDashoffset: 0, progressRatio: 1 };
  }
  const safeActive = Math.max(1, Math.min(activePage, totalPages));
  const progressRatio = safeActive / totalPages;
  const strokeDashoffset = circumference - progressRatio * circumference;
  return { circumference, strokeDashoffset, progressRatio };
}

/**
 * Resolves spring animation parameters for resting vs expanded states.
 */
export function resolveBeadSpringConfig(isExpanded: boolean, isReducedMotion: boolean) {
  if (isReducedMotion) {
    return {
      targetWidth: isExpanded ? 270 : 38,
      borderRadius: isExpanded ? 24 : 9999,
      duration: 0,
      ease: "none",
    };
  }

  return isExpanded
    ? { targetWidth: 270, borderRadius: 24, duration: 0.32, ease: "power3.out" }
    : { targetWidth: 38, borderRadius: 9999, duration: 0.28, ease: "power3.inOut" };
}

/**
 * Resolves the displayed page for the bead dial and odometer.
 * When an optimistic jump page is active (user clicked a tick), it locks the display to the clicked page,
 * preventing intermediate pages from glitching through the dial while the smooth scroll is in transit.
 */
export function resolveDisplayedPage(activePage: number, optimisticPage: number | null): number {
  return optimisticPage ?? activePage;
}

/**
 * Determines whether scroll-driven active page tracking should be suppressed.
 * Suppresses intermediate scroll events while a programmatic dial jump is in flight,
 * unless the user manually intervenes with a wheel or touch gesture.
 */
export function shouldSuppressScrollTracking(
  programmaticTarget: number | null,
  isManualGesture: boolean
): boolean {
  if (isManualGesture) return false;
  return programmaticTarget !== null;
}

/**
 * Determines whether the kinetic bead should be interactable.
 * When the mobile sidebar is active, the bead must be completely non-interactable.
 */
export function shouldKineticBeadBeInteractable(isMobileSidebarActive: boolean): boolean {
  return !isMobileSidebarActive;
}

/** Exact CSS cubic-bezier as a GSAP-compatible ease function (no CustomEase plugin). */
function cubicBezier(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1,
    bx = 3 * (x2 - x1) - cx,
    ax = 1 - cx - bx;
  const cy = 3 * y1,
    by = 3 * (y2 - y1) - cy,
    ay = 1 - cy - by;
  const sx = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sy = (t: number) => ((ay * t + by) * t + cy) * t;
  const dx = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) {
      const e = sx(t) - x;
      if (Math.abs(e) < 1e-5) break;
      const d = dx(t);
      if (Math.abs(d) < 1e-6) break;
      t -= e / d;
    }
    return sy(t);
  };
}

function setInert(el: HTMLElement | null, value: boolean) {
  if (el) (el as HTMLElement & { inert: boolean }).inert = value;
}

function usePrefersReducedMotion() {
  const query = "(prefers-reduced-motion: reduce)";
  const [reduced, setReduced] = useState(
    () => typeof window !== "undefined" && window.matchMedia(query).matches
  );
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setReduced(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduced;
}

/* ────────────────────────────────────────────────────────────────────────────
 * Motion tokens (CSS twins live in KDB_CSS)
 * ──────────────────────────────────────────────────────────────────────────── */

const EASE_OUT = cubicBezier(0.23, 1, 0.32, 1);
const EASE_IN_OUT = cubicBezier(0.77, 0, 0.175, 1);

const CLOSE_GRACE_MS = 220;
const LENS_RADIUS = 50; // px of influence around the cursor
const LENS_GAIN = 0.44; // extra scale at the cursor
const LENS_LIFT = 2.75; // px of lift at the cursor
const SPOT_W = 96;
const LENS_TWEEN = { duration: 0.2, ease: EASE_OUT };
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

const delay = (ms: number) => ({ "--kdb-delay": `${ms}ms` } as React.CSSProperties);

/* ────────────────────────────────────────────────────────────────────────────
 * Styles
 *
 * Dual-theme hardware surface tokens (Light = Alabaster Ceramic & Machined Slate,
 * Dark = Obsidian Optical Glass & Bioluminescent Emerald).
 * The bead → bezel morph runs purely on clip-path + transform/opacity.
 * ──────────────────────────────────────────────────────────────────────────── */

const KDB_CSS = `
.kdb{
  --ease-out:cubic-bezier(0.23,1,0.32,1);
  --ease-drawer:cubic-bezier(0.22,1.06,0.32,1);
  --ease-in-out:cubic-bezier(0.77,0,0.175,1);
  --kdb-w:312px;
  --kdb-h:46px;
  --kdb-bead:38px;
  --kdb-gx:calc(var(--kdb-w) - var(--kdb-bead) - 4px);

  /* Light Mode: Warm Ceramic Alabaster + Crisp Slate Hardware Tokens */
  --kdb-rim-bg:linear-gradient(180deg, rgb(15 23 42 / 0.14) 0%, rgb(15 23 42 / 0.08) 50%, rgb(15 23 42 / 0.18) 100%);
  --kdb-glass-bg:linear-gradient(180deg, rgb(255 255 255 / 0.92) 0%, rgb(248 250 252 / 0.86) 100%);
  --kdb-glass-inset:
    inset 0 1px 0 0 rgb(255 255 255 / 0.98),
    inset 0 -1px 0 0 rgb(15 23 42 / 0.06),
    inset 0 0 0 1px rgb(255 255 255 / 0.6);
  --kdb-sheen-bg:linear-gradient(180deg, rgb(255 255 255 / 0.75) 0%, rgb(255 255 255 / 0) 58%);
  --kdb-spot-bg:
    radial-gradient(48px 18px at 50% 0%, rgb(16 185 129 / 0.22), transparent 72%),
    radial-gradient(32px 10px at 50% 0%, rgb(255 255 255 / 0.95), transparent 65%);
  --kdb-drop-key:rgb(15 23 42 / 0.14);
  --kdb-drop-ambient:rgb(15 23 42 / 0.08);
  --kdb-caustic:rgb(16 185 129 / 0.18);
  --kdb-well-bg:rgb(15 23 42 / 0.045);
  --kdb-well-shadow:inset 0 1px 2px rgb(15 23 42 / 0.08), 0 1px 0 rgb(255 255 255 / 0.8);
  --kdb-sep-bg:linear-gradient(180deg, transparent, rgb(15 23 42 / 0.14) 50%, transparent);
  --kdb-btn-color:rgb(51 65 85 / 0.78);
  --kdb-btn-hover-bg:rgb(15 23 42 / 0.065);
  --kdb-btn-hover-shadow:inset 0 1px 0 rgb(255 255 255 / 0.8), 0 1px 2px rgb(15 23 42 / 0.06);
  --kdb-tick-color:rgb(71 85 105 / 0.78);
  --kdb-vernier-color:rgb(15 23 42 / 0.18);
  --kdb-arc-track:rgb(15 23 42 / 0.11);
  --kdb-arc-stop-1:#10b981;
  --kdb-arc-stop-2:#059669;
  --kdb-comet-bg:#059669;
  --kdb-comet-glow:0 0 0 1.5px rgb(255 255 255 / 0.9), 0 0 8px 1px rgb(16 185 129 / 0.75);
  --kdb-pill-bg:linear-gradient(180deg, #10b981 0%, #059669 100%);
  --kdb-pill-shadow:
    inset 0 1px 0.5px rgb(255 255 255 / 0.45),
    inset 0 -1px 1px rgb(6 78 59 / 0.35),
    0 2px 8px -1px rgb(5 150 105 / 0.45),
    0 1px 2px rgb(15 23 42 / 0.12);

  position:fixed;
  z-index:40;
  right:calc(1.5rem + env(safe-area-inset-right, 0px));
  bottom:calc(1.5rem + env(safe-area-inset-bottom, 0px));
  left:auto;
  margin-inline:0;
  width:var(--kdb-w);
  height:var(--kdb-h);
  pointer-events:none;
  user-select:none;
  -webkit-user-select:none;
  animation:kdb-rise 440ms var(--ease-out) backwards;
  transition:opacity 200ms ease, visibility 200ms ease;
}

.kdb[data-sidebar-active="true"]{
  opacity:0 !important;
  visibility:hidden !important;
  pointer-events:none !important;
}
.kdb[data-sidebar-active="true"] *{
  pointer-events:none !important;
}

/* Dark Mode: Obsidian Optical Glass + Anodized Bezel Tokens */
.dark .kdb{
  --kdb-rim-bg:linear-gradient(180deg, rgb(255 255 255 / 0.24) 0%, rgb(255 255 255 / 0.08) 48%, rgb(255 255 255 / 0.04) 100%);
  --kdb-glass-bg:linear-gradient(180deg, rgb(17 24 39 / 0.84) 0%, rgb(9 13 22 / 0.90) 100%);
  --kdb-glass-inset:
    inset 0 1px 0 0 rgb(255 255 255 / 0.14),
    inset 0 -1px 0 0 rgb(0 0 0 / 0.65);
  --kdb-sheen-bg:linear-gradient(180deg, rgb(255 255 255 / 0.08) 0%, transparent 55%);
  --kdb-spot-bg:
    radial-gradient(52px 20px at 50% 0%, rgb(52 211 153 / 0.28), transparent 72%),
    radial-gradient(34px 10px at 50% 0%, rgb(255 255 255 / 0.24), transparent 65%);
  --kdb-drop-key:rgb(0 0 0 / 0.62);
  --kdb-drop-ambient:rgb(0 0 0 / 0.38);
  --kdb-caustic:rgb(16 185 129 / 0.22);
  --kdb-well-bg:rgb(0 0 0 / 0.32);
  --kdb-well-shadow:inset 0 1px 3px rgb(0 0 0 / 0.65), 0 1px 0 rgb(255 255 255 / 0.05);
  --kdb-sep-bg:linear-gradient(180deg, transparent, rgb(255 255 255 / 0.14) 50%, transparent);
  --kdb-btn-color:rgb(226 232 240 / 0.68);
  --kdb-btn-hover-bg:rgb(255 255 255 / 0.09);
  --kdb-btn-hover-shadow:inset 0 1px 0 rgb(255 255 255 / 0.14), 0 2px 4px rgb(0 0 0 / 0.35);
  --kdb-tick-color:rgb(203 213 225 / 0.56);
  --kdb-vernier-color:rgb(255 255 255 / 0.16);
  --kdb-arc-track:rgb(255 255 255 / 0.10);
  --kdb-arc-stop-1:#6ee7b7;
  --kdb-arc-stop-2:#10b981;
  --kdb-comet-bg:#a7f3d0;
  --kdb-comet-glow:0 0 7px 1.5px rgb(16 185 129 / 0.95), 0 0 14px 2px rgb(52 211 153 / 0.45);
  --kdb-pill-bg:linear-gradient(180deg, rgb(52 211 153) 0%, rgb(16 185 129) 55%, rgb(5 150 105) 100%);
  --kdb-pill-shadow:
    inset 0 1px 0.5px rgb(255 255 255 / 0.42),
    inset 0 -1px 1px rgb(6 78 59 / 0.5),
    0 0 16px rgb(16 185 129 / 0.48),
    0 2px 5px rgb(0 0 0 / 0.5);
}

.kdb button{ outline:none; -webkit-tap-highlight-color:transparent; }

@keyframes kdb-rise{ from{ transform:translateY(10px) scale(0.92); } }
@keyframes kdb-fade{ from{ opacity:0; } }

/* Outer machined bezel rim + inner optical glass */
.kdb-ring, .kdb-glass{
  position:absolute;
  transition:clip-path 250ms var(--ease-out);
  animation:kdb-fade 360ms ease-out backwards;
}
.kdb-ring{
  inset:0;
  background:var(--kdb-rim-bg);
  clip-path:inset(4px 4px 4px var(--kdb-gx) round 999px);
}
.kdb-glass{
  inset:1px;
  background:var(--kdb-glass-bg);
  box-shadow:var(--kdb-glass-inset);
  backdrop-filter:blur(24px) saturate(180%);
  -webkit-backdrop-filter:blur(24px) saturate(180%);
  clip-path:inset(4px 4px 4px var(--kdb-gx) round 999px);
  pointer-events:none;
  overflow:hidden;
}
.kdb[data-open="true"] .kdb-ring{ clip-path:inset(0px 0px round 23px); }
.kdb[data-open="true"] .kdb-glass{ clip-path:inset(0px 0px round 22px); pointer-events:auto; }
.kdb[data-open="true"] .kdb-ring,
.kdb[data-open="true"] .kdb-glass{
  transition-duration:340ms;
  transition-timing-function:var(--ease-drawer);
}

.kdb-sheen{
  position:absolute;
  inset:0;
  pointer-events:none;
  background:var(--kdb-sheen-bg);
}

/* Fixed cursor-following top specular catchlight */
.kdb-spot{
  position:absolute;
  top:0;
  left:0;
  width:${SPOT_W}px;
  height:100%;
  pointer-events:none;
  opacity:0;
  will-change:transform, opacity;
  background:var(--kdb-spot-bg);
  transition:opacity 220ms ease;
}

@media (hover:hover) and (pointer:fine){
  .kdb[data-open="true"] .kdb-glass:hover .kdb-spot{ opacity:1; }
}

/* Trigger: 38px visual target, expanded invisible hit area */
.kdb-trigger{
  position:absolute;
  right:4px;
  top:4px;
  left:auto;
  width:var(--kdb-bead);
  height:var(--kdb-bead);
  margin:0;
  border-radius:999px;
  background:transparent;
  cursor:pointer;
  pointer-events:auto;
  touch-action:manipulation;
}
.kdb-trigger::before{ content:""; position:absolute; inset:-4px -10px; }
.kdb[data-open="true"] .kdb-trigger{ pointer-events:none; }

/* Resting lens scene */
.kdb-rest{
  position:absolute;
  right:3px;
  top:3px;
  left:auto;
  width:var(--kdb-bead);
  height:var(--kdb-bead);
  margin:0;
  display:grid;
  place-items:center;
  pointer-events:none;
  transition:opacity 180ms ease-out 75ms, transform 240ms var(--ease-out) 75ms;
}
.kdb-rest::after{
  content:"";
  position:absolute;
  inset:2px;
  border-radius:50%;
  box-shadow:0 0 0 2px rgb(16 185 129);
  opacity:0;
  transition:opacity 120ms ease;
}
.kdb-trigger:focus-visible ~ .kdb-glass .kdb-rest::after{ opacity:1; }
.kdb-trigger:active ~ .kdb-glass .kdb-rest{
  transform:scale(0.91);
  transition-delay:0ms;
  transition-duration:110ms;
}
.kdb[data-open="true"] .kdb-rest{
  opacity:0;
  transform:scale(0.78) rotate(-12deg);
  transition:opacity 95ms ease-out, transform 170ms var(--ease-out);
}

.kdb-arc-svg{ position:absolute; inset:0; width:100%; height:100%; transform:rotate(-90deg); }
.kdb-arc-track{ stroke:var(--kdb-arc-track); }
.kdb-arc{ transition:stroke-dashoffset 420ms var(--ease-out); }
.kdb-orbit{ position:absolute; inset:0; transition:transform 420ms var(--ease-out); }
.kdb-comet{
  position:absolute;
  left:calc(50% - 2px);
  top:0.5px;
  width:4px;
  height:4px;
  border-radius:50%;
  background:var(--kdb-comet-bg);
  box-shadow:var(--kdb-comet-glow);
}

/* Precision Odometer Numeral */
.kdb-roller{
  display:inline-flex;
  font-size:10.5px;
  line-height:1.5em;
  letter-spacing:-0.03em;
  font-variant-numeric:tabular-nums;
  -webkit-mask-image:linear-gradient(to bottom, transparent, #000 24%, #000 76%, transparent);
  mask-image:linear-gradient(to bottom, transparent, #000 24%, #000 76%, transparent);
}
.kdb-col{ display:block; height:1.5em; overflow:hidden; }
.kdb-strip{ display:flex; flex-direction:column; transition:transform 320ms var(--ease-out); }
.kdb-strip span{ display:block; height:1.5em; width:0.62em; text-align:center; }

/* Open Bezel Panel */
.kdb-panel{
  position:absolute;
  inset:0;
  display:flex;
  align-items:center;
  gap:5px;
  padding-inline:7px;
}
.kdb-in{
  opacity:0;
  transform:translateY(3.5px) scale(0.95);
  transition:opacity 110ms ease-out, transform 110ms ease-out;
}
.kdb[data-open="true"] .kdb-in{
  opacity:1;
  transform:none;
  transition:
    opacity 210ms var(--ease-out) var(--kdb-delay,0ms),
    transform 260ms var(--ease-out) var(--kdb-delay,0ms);
}
.kdb-cell{ flex:none; display:grid; }
.kdb-sep{
  flex:none;
  width:1px;
  height:18px;
  background:var(--kdb-sep-bg);
}

.kdb-btn{
  position:relative;
  width:30px;
  height:30px;
  display:grid;
  place-items:center;
  border-radius:999px;
  color:var(--kdb-btn-color);
  transition:
    background-color 150ms ease,
    box-shadow 150ms ease,
    color 150ms ease,
    transform 140ms var(--ease-out);
}
.kdb-btn:active{ transform:scale(0.90); }
.kdb-up{ transition:transform 180ms var(--ease-out); }

.kdb-ico{
  grid-area:1 / 1;
  transition:opacity 180ms ease, transform 240ms var(--ease-out), filter 180ms ease;
}
.kdb-mode[data-mode="stream"] .kdb-ico-paged,
.kdb-mode[data-mode="paged"] .kdb-ico-stream{
  opacity:0;
  transform:scale(0.45) rotate(-75deg);
  filter:blur(3px);
}

/* Recessed Hardware Ruler Well */
.kdb-ruler{
  position:relative;
  flex:1 1 0;
  min-width:0;
  height:32px;
  border-radius:12px;
  background:var(--kdb-well-bg);
  box-shadow:var(--kdb-well-shadow);
  overflow:hidden;
}

.kdb-track{
  position:relative;
  display:flex;
  align-items:center;
  height:100%;
  padding-inline:12px;
  overflow-x:auto;
  overflow-y:hidden;
  overscroll-behavior-x:contain;
  scrollbar-width:none;
  -webkit-mask-image:linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent);
  mask-image:linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent);
}
.kdb-track::-webkit-scrollbar{ display:none; }
.kdb-tick:first-child{ margin-left:auto; }
.kdb-tick:last-child{ margin-right:auto; }

.kdb-tick{
  position:relative;
  flex:none;
  width:28px;
  height:26px;
  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  gap:2px;
  border-radius:8px;
  color:var(--kdb-tick-color);
  transition:color 150ms ease, transform 120ms var(--ease-out);
}
.kdb-tick:active{ transform:scale(0.92); }

.kdb-label{
  position:relative;
  z-index:1;
  display:block;
  line-height:1;
  will-change:transform;
}

/* Hardware Vernier Micro-Tick under each page number */
.kdb-vernier{
  position:relative;
  z-index:1;
  width:1.5px;
  height:3px;
  border-radius:1px;
  background:var(--kdb-vernier-color);
  transition:height 160ms var(--ease-out), background-color 160ms ease, opacity 160ms ease;
}

.kdb-pill{
  position:absolute;
  inset:1px 1.5px;
  border-radius:7.5px;
  opacity:0;
  transform:scale(0.72);
  background:var(--kdb-pill-bg);
  box-shadow:var(--kdb-pill-shadow);
  transition:opacity 150ms ease-out, transform 230ms var(--ease-drawer);
}

@media (hover:hover) and (pointer:fine){
  .kdb-btn:hover{
    color:inherit;
    background:var(--kdb-btn-hover-bg);
    box-shadow:var(--kdb-btn-hover-shadow);
  }
  .kdb-btn:hover .kdb-up{ transform:translateY(-1.5px); }
  .kdb-tick:hover{ color:inherit; }
  .kdb-tick:hover .kdb-vernier{
    height:4px;
    background:currentColor;
    opacity:0.55;
  }
}

.kdb-tick[aria-current="page"]{
  color:#ffffff;
  font-weight:700;
  text-shadow:0 1px 1px rgb(0 0 0 / 0.28);
}
.kdb-tick[aria-current="page"] .kdb-pill{
  opacity:1;
  transform:none;
}
.kdb-tick[aria-current="page"] .kdb-vernier{
  width:4px;
  height:1.5px;
  background:rgb(255 255 255 / 0.85);
  box-shadow:0 0 4px rgb(255 255 255 / 0.6);
}

.kdb-btn:focus-visible, .kdb-tick:focus-visible{
  outline:2px solid rgb(16 185 129);
  outline-offset:-2px;
}

/* Reduced motion: preserve crisp opacity fades without spatial travel */
@media (prefers-reduced-motion: reduce){
  .kdb{ animation:none; }
  .kdb-ring, .kdb-glass, .kdb-arc, .kdb-orbit, .kdb-strip, .kdb-pill, .kdb-ico, .kdb-up, .kdb-vernier{
    transition:none;
    animation:none;
  }
  .kdb-in, .kdb-rest, .kdb[data-open="true"] .kdb-in, .kdb[data-open="true"] .kdb-rest{
    transform:none;
    transition:opacity 160ms ease;
  }
  .kdb-mode[data-mode="stream"] .kdb-ico-paged,
  .kdb-mode[data-mode="paged"] .kdb-ico-stream{ transform:none; filter:none; }
}
`;

/* ────────────────────────────────────────────────────────────────────────────
 * Odometer numeral
 * ──────────────────────────────────────────────────────────────────────────── */

const DigitRoller: React.FC<{ value: number; digits: number }> = ({ value, digits }) => {
  const text = formatDialPageNumeral(value, digits).slice(-digits);
  return (
    <span className="kdb-roller font-mono font-bold text-foreground" aria-hidden="true">
      {text.split("").map((ch, i) => (
        <span key={i} className="kdb-col">
          <span className="kdb-strip" style={{ transform: `translateY(${-Number(ch) * 10}%)` }}>
            {DIGITS.map((d) => (
              <span key={d}>{d}</span>
            ))}
          </span>
        </span>
      ))}
    </span>
  );
};

/* ────────────────────────────────────────────────────────────────────────────
 * Component
 * ──────────────────────────────────────────────────────────────────────────── */

export interface KineticDialBeadProps {
  activePage: number;
  totalPages: number;
  mode: PaginationMode;
  onPageJump: (page: number) => void;
  onModeToggle: () => void;
  onScrollToTop?: () => void;
  className?: string;
}

/**
 * KineticDialBead — a 38px optical lens that tracks progress (hairline arc,
 * orbiting comet, odometer numeral) and morphs via clip-path into a recessed
 * vernier dial bezel with a magnetic cursor lens, ascent control, and mode switch.
 */
export const KineticDialBead: React.FC<KineticDialBeadProps> = ({
  activePage,
  totalPages,
  mode,
  onPageJump,
  onModeToggle,
  onScrollToTop,
  className = "",
}) => {
  const reduced = usePrefersReducedMotion();
  const isMobileSidebarActive = useSyncExternalStore(
    mobileSidebarStore.subscribe,
    mobileSidebarStore.getSnapshot,
    () => false
  );
  const [open, setOpen] = useState(false);
  const openRef = useRef(open);
  openRef.current = open;

  const uid = useId();
  const panelId = `${uid}-panel`;
  const gradId = `${uid.replace(/:/g, "")}-arc`;

  const rootRef = useRef<HTMLElement>(null);
  const glassRef = useRef<HTMLDivElement>(null);
  const spotRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const cometRef = useRef<HTMLSpanElement>(null);

  const tickRefs = useRef(new Map<number, HTMLButtonElement>());
  const labelRefs = useRef(new Map<number, HTMLSpanElement>());
  const lensRefs = useRef(
    new Map<number, { el: HTMLElement; s: (v: number) => void; y: (v: number) => void }>()
  );
  const spotXRef = useRef<((v: number) => void) | null>(null);
  const tweened = useRef(new Set<Element>());

  const pointerXRef = useRef<number | null>(null);
  const anchorRef = useRef<{ page: number; left: number } | null>(null);
  const closeTimerRef = useRef<number | undefined>(undefined);
  const pinnedRef = useRef(false);
  const focusOnOpenRef = useRef(false);
  const restoreFocusRef = useRef(false);

  const [optimisticPage, setOptimisticPage] = useState<number | null>(null);
  const optimisticTimerRef = useRef<number | null>(null);

  const displayedPage = resolveDisplayedPage(activePage, optimisticPage);
  const prevPageRef = useRef(displayedPage);

  const digits = Math.max(2, String(Math.max(1, totalPages)).length);
  const ticks = useMemo(
    () => generateScrubberTicks(totalPages, displayedPage),
    [totalPages, displayedPage]
  );
  const hasActiveTick = ticks.some((t) => t.isActive);
  const ratio = computeProgressRatio(displayedPage, totalPages);

  // Clear optimistic lock once parent activePage catches up
  useEffect(() => {
    if (optimisticPage !== null && activePage === optimisticPage) {
      setOptimisticPage(null);
      if (optimisticTimerRef.current) {
        window.clearTimeout(optimisticTimerRef.current);
        optimisticTimerRef.current = null;
      }
    }
  }, [activePage, optimisticPage]);

  useEffect(() => {
    return () => {
      if (optimisticTimerRef.current) {
        window.clearTimeout(optimisticTimerRef.current);
      }
    };
  }, []);

  const handleTickClick = (targetPage: number) => {
    if (isMobileSidebarActive || targetPage === displayedPage) return;
    setOptimisticPage(targetPage);
    if (optimisticTimerRef.current) {
      window.clearTimeout(optimisticTimerRef.current);
    }
    // Safety fallback: release optimistic lock after 1200ms
    optimisticTimerRef.current = window.setTimeout(() => {
      setOptimisticPage(null);
      optimisticTimerRef.current = null;
    }, 1200);

    onPageJump(targetPage);
  };

  /* ── open / close ─────────────────────────────────────────────────────── */

  const cancelClose = useCallback(() => window.clearTimeout(closeTimerRef.current), []);

  const collapse = useCallback(() => {
    window.clearTimeout(closeTimerRef.current);
    pinnedRef.current = false;
    setOpen(false);
  }, []);

  // Collapse and set inert when mobile sidebar is active
  useEffect(() => {
    if (isMobileSidebarActive) {
      if (openRef.current) collapse();
      setInert(rootRef.current, true);
    } else {
      setInert(rootRef.current, false);
    }
  }, [isMobileSidebarActive, collapse]);

  const handlePointerEnter = (e: React.PointerEvent<HTMLElement>) => {
    if (isMobileSidebarActive || e.pointerType !== "mouse") return;
    cancelClose();
    setOpen(true);
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLElement>) => {
    if (isMobileSidebarActive || e.pointerType !== "mouse" || pinnedRef.current) return;
    cancelClose();
    closeTimerRef.current = window.setTimeout(() => setOpen(false), CLOSE_GRACE_MS);
  };

  const handleTriggerClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (isMobileSidebarActive) return;
    cancelClose();
    pinnedRef.current = true; // tap / Enter / Space pins it open
    focusOnOpenRef.current = e.detail === 0; // keyboard-initiated click
    setOpen(true);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (isMobileSidebarActive || e.key !== "Escape" || !openRef.current) return;
    restoreFocusRef.current = !!rootRef.current?.contains(document.activeElement);
    collapse();
  };

  const handleBlur = (e: React.FocusEvent<HTMLElement>) => {
    if (isMobileSidebarActive) return;
    const next = e.relatedTarget as Node | null;
    if (pinnedRef.current && next && !e.currentTarget.contains(next)) collapse();
  };

  const scrollToTop = () => {
    if (isMobileSidebarActive) return;
    if (onScrollToTop) onScrollToTop();
    else window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  };

  /* ── cursor lens + spotlight (spring-ish follow via quickTo) ──────────── */

  const applyLens = useCallback((x: number | null) => {
    labelRefs.current.forEach((el, page) => {
      let q = lensRefs.current.get(page);
      if (!q || q.el !== el) {
        tweened.current.add(el);
        q = {
          el,
          s: gsap.quickTo(el, "scale", LENS_TWEEN) as (v: number) => void,
          y: gsap.quickTo(el, "y", LENS_TWEEN) as (v: number) => void,
        };
        lensRefs.current.set(page, q);
      }
      let k = 0;
      if (x !== null) {
        const r = el.getBoundingClientRect();
        const t = Math.max(0, 1 - Math.abs(x - (r.left + r.width / 2)) / LENS_RADIUS);
        k = t * t * (3 - 2 * t); // smoothstep
      }
      q.s(1 + LENS_GAIN * k);
      q.y(-LENS_LIFT * k);
    });
  }, []);

  const handleTrackPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || reduced) return;
    pointerXRef.current = e.clientX;
    applyLens(e.clientX);
  };

  const handleTrackPointerLeave = () => {
    pointerXRef.current = null;
    applyLens(null);
  };

  const handleGlassPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || reduced || !glassRef.current || !spotRef.current) return;
    if (!spotXRef.current) {
      tweened.current.add(spotRef.current);
      spotXRef.current = gsap.quickTo(spotRef.current, "x", { duration: 0.32, ease: EASE_OUT }) as (
        v: number
      ) => void;
    }
    spotXRef.current(e.clientX - glassRef.current.getBoundingClientRect().left - SPOT_W / 2);
  };

  /* ── ruler: wheel scrub, arrow-key roving focus + dial centering ──────── */

  const handleTrackWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const track = trackRef.current;
    if (!track) return;
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      track.scrollLeft += e.deltaY * 0.65;
      if (pointerXRef.current !== null && !reduced) {
        applyLens(pointerXRef.current);
      }
    }
  };

  const handleTrackKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
    const items = Array.from(trackRef.current?.querySelectorAll<HTMLButtonElement>(".kdb-tick") ?? []);
    const i = items.indexOf(document.activeElement as HTMLButtonElement);
    if (i < 0) return;
    const next =
      e.key === "ArrowLeft"
        ? Math.max(0, i - 1)
        : e.key === "ArrowRight"
        ? Math.min(items.length - 1, i + 1)
        : e.key === "Home"
        ? 0
        : items.length - 1;
    e.preventDefault();
    items[next]?.focus();
  };

  /** Remembers which tick sits nearest centre so a sliding tick window can't make the dial jump. */
  const recordAnchor = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const mid = track.scrollLeft + track.clientWidth / 2;
    let bestD = Infinity;
    let best: { page: number; left: number } | null = null;
    for (const [page, el] of tickRefs.current) {
      const d = Math.abs(el.offsetLeft + el.offsetWidth / 2 - mid);
      if (d < bestD) {
        bestD = d;
        best = { page, left: el.offsetLeft - track.scrollLeft };
      }
    }
    anchorRef.current = best;
  }, []);

  // Turn the dial so the active page sits under the bead's centre.
  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const anchor = anchorRef.current;
    if (anchor) {
      const a = tickRefs.current.get(anchor.page);
      if (a) {
        const delta = a.offsetLeft - track.scrollLeft - anchor.left;
        if (delta) track.scrollLeft += delta;
      }
    }

    const el = tickRefs.current.get(displayedPage);
    if (!el) {
      recordAnchor();
      return;
    }
    const max = Math.max(0, track.scrollWidth - track.clientWidth);
    const target = Math.min(
      max,
      Math.max(0, Math.round(el.offsetLeft - (track.clientWidth - el.offsetWidth) / 2))
    );

    if (!openRef.current || reduced) {
      gsap.killTweensOf(track);
      track.scrollLeft = target;
      recordAnchor();
      return;
    }
    tweened.current.add(track);
    gsap.to(track, {
      scrollLeft: target,
      duration: 0.28,
      ease: EASE_IN_OUT,
      overwrite: "auto",
      onUpdate: () => {
        if (pointerXRef.current !== null) applyLens(pointerXRef.current);
      },
    });
  }, [ticks, displayedPage, reduced, applyLens, recordAnchor]);

  /* ── open-state side effects: inert, focus management, lens reset ─────── */

  useLayoutEffect(() => {
    if (isMobileSidebarActive) {
      setInert(rootRef.current, true);
      setInert(panelRef.current, true);
      setInert(triggerRef.current, true);
      return;
    }
    setInert(rootRef.current, false);
    setInert(panelRef.current, !open); // closed controls must not be tabbable
    setInert(triggerRef.current, open);

    if (open) {
      if (focusOnOpenRef.current) {
        focusOnOpenRef.current = false;
        const target = tickRefs.current.get(activePage) ?? tickRefs.current.values().next().value;
        target?.focus({ preventScroll: true });
      }
    } else {
      pointerXRef.current = null;
      applyLens(null);
      if (restoreFocusRef.current) {
        restoreFocusRef.current = false;
        triggerRef.current?.focus({ preventScroll: true });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, isMobileSidebarActive]);

  // Dismiss on outside press, tab hidden, or window blur.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) collapse();
    };
    const onVisibility = () => document.hidden && collapse();
    document.addEventListener("pointerdown", onDown, true);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("blur", collapse);
    return () => {
      document.removeEventListener("pointerdown", onDown, true);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("blur", collapse);
    };
  }, [open, collapse]);

  // Page boundary crossed: one quick pulse on the comet (peripheral feedback).
  useEffect(() => {
    if (prevPageRef.current === displayedPage) return;
    prevPageRef.current = displayedPage;
    if (reduced) return;
    cometRef.current?.animate(
      [
        { transform: "scale(1)" },
        { transform: "scale(2.2)", offset: 0.35 },
        { transform: "scale(1)" },
      ],
      { duration: 420, easing: "cubic-bezier(0.23, 1, 0.32, 1)" }
    );
  }, [displayedPage, reduced]);

  // Teardown: timers + every GSAP tween we started.
  useEffect(() => {
    const set = tweened.current;
    return () => {
      window.clearTimeout(closeTimerRef.current);
      gsap.killTweensOf(Array.from(set));
      set.clear();
    };
  }, []);

  /* ── render ───────────────────────────────────────────────────────────── */

  return (
    <>
      <style>{KDB_CSS}</style>

      <nav
        ref={rootRef}
        aria-label="Pagination"
        data-open={open}
        data-sidebar-active={isMobileSidebarActive}
        aria-hidden={isMobileSidebarActive ? "true" : undefined}
        onKeyDown={handleKeyDown}
        onBlur={handleBlur}
        className={`kdb text-foreground ${className}`}
      >
        {/* <div className="kdb-shadow" aria-hidden="true" /> */}

        <button
          ref={triggerRef}
          type="button"
          className="kdb-trigger"
          disabled={isMobileSidebarActive}
          tabIndex={isMobileSidebarActive ? -1 : undefined}
          aria-expanded={open}
          aria-controls={panelId}
          aria-label={`Page ${activePage} of ${totalPages}. Open pagination controls`}
          onClick={handleTriggerClick}
          onPointerEnter={handlePointerEnter}
          onPointerLeave={handlePointerLeave}
        />

        <div className="kdb-ring" aria-hidden="true" />

        <div
          ref={glassRef}
          className="kdb-glass"
          onPointerEnter={handlePointerEnter}
          onPointerLeave={handlePointerLeave}
          onPointerMove={handleGlassPointerMove}
        >
          <div className="kdb-sheen" aria-hidden="true" />
          <div ref={spotRef} className="kdb-spot" aria-hidden="true" />

          {/* ── Resting lens ─────────────────────────────────────────────── */}
          <div className="kdb-rest" aria-hidden="true">
            <svg className="kdb-arc-svg" viewBox="0 0 38 38" fill="none">
              <defs>
                <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="var(--kdb-arc-stop-1)" />
                  <stop offset="100%" stopColor="var(--kdb-arc-stop-2)" />
                </linearGradient>
              </defs>
              <circle cx="19" cy="19" r="17" className="kdb-arc-track" strokeWidth="1.5" />
              <circle
                className="kdb-arc"
                cx="19"
                cy="19"
                r="17"
                stroke={`url(#${gradId})`}
                strokeWidth="1.65"
                strokeLinecap="round"
                pathLength={1}
                strokeDasharray={1}
                strokeDashoffset={1 - ratio}
              />
            </svg>
            <div className="kdb-orbit" style={{ transform: `rotate(${ratio * 360}deg)` }}>
              <span ref={cometRef} className="kdb-comet" />
            </div>
            <DigitRoller value={displayedPage} digits={digits} />
          </div>

          {/* ── Analog bezel ─────────────────────────────────────────────── */}
          <div ref={panelRef} id={panelId} className="kdb-panel">
            <div className="kdb-cell kdb-in" style={delay(55)}>
              <button
                type="button"
                className="kdb-btn"
                onClick={scrollToTop}
                aria-label="Scroll to top"
                title="Back to top"
              >
                <ChevronUp className="kdb-up" size={14} strokeWidth={2.35} />
              </button>
            </div>

            <span className="kdb-sep kdb-in" style={delay(55)} aria-hidden="true" />

            <div className="kdb-ruler kdb-in" style={delay(25)}>
              <div
                ref={trackRef}
                className="kdb-track"
                role="toolbar"
                aria-label="Jump to page"
                aria-orientation="horizontal"
                onScroll={recordAnchor}
                onWheel={handleTrackWheel}
                onKeyDown={handleTrackKeyDown}
                onPointerMove={handleTrackPointerMove}
                onPointerLeave={handleTrackPointerLeave}
              >
                {ticks.map((t, i) => (
                  <button
                    key={t.page}
                    ref={(el) => {
                      if (el) tickRefs.current.set(t.page, el);
                      else tickRefs.current.delete(t.page);
                    }}
                    type="button"
                    className="kdb-tick"
                    aria-label={`Go to page ${t.page}`}
                    aria-current={t.isActive ? "page" : undefined}
                    tabIndex={t.isActive || (!hasActiveTick && i === 0) ? 0 : -1}
                    onClick={() => handleTickClick(t.page)}
                  >
                    <span className="kdb-pill" aria-hidden="true" />
                    <span
                      ref={(el) => {
                        if (el) labelRefs.current.set(t.page, el);
                        else labelRefs.current.delete(t.page);
                      }}
                      className="kdb-label font-mono text-[10.5px] tabular-nums"
                    >
                      {formatDialPageNumeral(t.page, 2)}
                    </span>
                    <span className="kdb-vernier" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>

            <span className="kdb-sep kdb-in" style={delay(55)} aria-hidden="true" />

            <div className="kdb-cell kdb-in" style={delay(55)}>
              <button
                type="button"
                className="kdb-btn kdb-mode"
                data-mode={mode}
                onClick={onModeToggle}
                aria-label={
                  mode === "stream"
                    ? "Continuous stream. Switch to paged focus"
                    : "Paged focus. Switch to continuous stream"
                }
                title={mode === "stream" ? "Mode: Continuous Stream" : "Mode: Paged Focus"}
              >
                <InfinityIcon
                  className="kdb-ico kdb-ico-stream text-emerald-600 dark:text-emerald-400"
                  size={14}
                  strokeWidth={2.35}
                />
                <BookOpen
                  className="kdb-ico kdb-ico-paged text-indigo-600 dark:text-indigo-400"
                  size={14}
                  strokeWidth={2.35}
                />
              </button>
            </div>
          </div>
        </div>
      </nav>
    </>
  );
};

export default KineticDialBead;