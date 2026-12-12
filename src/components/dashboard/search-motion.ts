// import gsap from "gsap";

// /* ════════════════════════════════════════════════════════════════════════════
//    Shared motion helpers for the global search (GlobalSearchBar.tsx, liquid-pull.ts).

//    · springTween: a real spring (Apple's duration + bounce), solved in closed form and driven by one GSAP
//      tween on a proxy. It carries the finger's velocity into the motion, can be killed mid-flight, and
//      never needs `linear()` easing support.
//    · clip-path geometry for the sheet growing out of (and folding back into) a pill.
//    · resolveColor: any CSS colour (hsl(var(--x)), oklch(), color-mix()) -> sRGB floats, for the shader.
//    · haptic: best-effort vibration ticks (Android; iOS Safari has no vibrate API).
//    ════════════════════════════════════════════════════════════════════════════ */

// export interface Box {
//   top: number;
//   left: number;
//   width: number;
//   height: number;
// }

// export const reducedMotion = (): boolean =>
//   typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// export const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
// export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
// export const smoothstep = (edge0: number, edge1: number, x: number) => {
//   const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
//   return t * t * (3 - 2 * t);
// };

// // ---------------------------------------------------------------------------
// // Geometry
// // ---------------------------------------------------------------------------

// /** An element's box in viewport coordinates, or null when it is not on screen (nothing to grow out of). */
// export function rectOf(el: Element | null): Box | null {
//   if (!el) return null;
//   const r = el.getBoundingClientRect();
//   if (r.width === 0 || r.height === 0 || r.bottom < 0 || r.top > window.innerHeight) return null;
//   return { top: r.top, left: r.left, width: r.width, height: r.height };
// }

// /** The sheet's open shape. Same token structure as clipFromBox, so GSAP can interpolate the two strings. */
// export const CLIP_OPEN = "inset(0px 0px 0px 0px round 24px 24px 0px 0px)";

// /** The sheet clipped to a pill-shaped box: its first frame when opening and its last when folding back. */
// export function clipFromBox(card: DOMRect, f: Box): string {
//   const rad = Math.min(f.width, f.height) / 2;
//   return `inset(${f.top - card.top}px ${card.right - (f.left + f.width)}px ${
//     card.bottom - (f.top + f.height)
//   }px ${f.left - card.left}px round ${rad}px ${rad}px ${rad}px ${rad}px)`;
// }

// // ---------------------------------------------------------------------------
// // Spring
// //   mass 1, stiffness ω², damping ratio ζ = 1 - bounce, ω = 2π / duration (Apple's definition)
// //   u(t) = e^(-ζωt) (u0 cos ωd·t + ((v0 + ζω·u0) / ωd) sin ωd·t)      u = displacement from rest
// // ---------------------------------------------------------------------------

// /** Displacement from rest at time t (s), for an initial displacement u0 and velocity v0 (units/s). */
// export function springDisplacement(t: number, u0: number, v0: number, duration: number, bounce: number): number {
//   const omega = (2 * Math.PI) / duration;
//   const zeta = clamp(1 - bounce, 0, 1);
//   if (zeta > 0.9999) return (u0 + (v0 + omega * u0) * t) * Math.exp(-omega * t); // critically damped
//   const wd = omega * Math.sqrt(1 - zeta * zeta);
//   return Math.exp(-zeta * omega * t) * (u0 * Math.cos(wd * t) + ((v0 + zeta * omega * u0) / wd) * Math.sin(wd * t));
// }

// /** Seconds until the envelope is under half a percent of where it started. */
// export function springSettleTime(duration: number, bounce: number): number {
//   const omega = (2 * Math.PI) / duration;
//   const zeta = clamp(1 - bounce, 0.05, 1);
//   return clamp(Math.log(200) / (zeta * omega), 0.15, 2);
// }

// export interface SpringOptions {
//   from: number;
//   to: number;
//   /** units per second: the finger's velocity at release, so the motion carries on from it */
//   velocity?: number;
//   duration?: number;
//   bounce?: number;
//   delay?: number;
//   onUpdate: (value: number) => void;
//   onComplete?: () => void;
// }

// export function springTween(o: SpringOptions): gsap.core.Tween {
//   const { from, to, velocity = 0, duration = 0.5, bounce = 0.25, delay = 0, onUpdate, onComplete } = o;
//   const u0 = from - to;
//   const total = springSettleTime(duration, bounce);
//   const proxy = { t: 0 };
//   return gsap.to(proxy, {
//     t: total,
//     duration: total,
//     delay,
//     ease: "none",
//     onUpdate: () => onUpdate(to + springDisplacement(proxy.t, u0, velocity, duration, bounce)),
//     onComplete: () => {
//       onUpdate(to);
//       onComplete?.();
//     },
//   });
// }

// // ---------------------------------------------------------------------------
// // Colour
// // ---------------------------------------------------------------------------

// let probeCtx: CanvasRenderingContext2D | null = null;
// const SENTINEL = "#010203";

// /**
//  * Resolve an element's computed colour to sRGB floats (0..1) through a 1x1 canvas, so it works for whatever
//  * syntax the theme uses (hsl(var(--primary)), oklch(), color-mix()). Writes into `out`; returns false (and
//  * leaves `out` alone) when the colour is missing, transparent or not understood.
//  * Call it when the gesture starts, never at module load: the theme class must already be on <html>.
//  */
// export function resolveColor(
//   el: Element | null,
//   prop: "color" | "backgroundColor",
//   out: [number, number, number],
// ): boolean {
//   if (!el || typeof document === "undefined") return false;
//   const value = getComputedStyle(el)[prop];
//   if (!value || value === "transparent") return false;
//   if (!probeCtx) {
//     const c = document.createElement("canvas");
//     c.width = c.height = 1;
//     probeCtx = c.getContext("2d", { willReadFrequently: true });
//   }
//   const ctx = probeCtx;
//   if (!ctx) return false;
//   ctx.clearRect(0, 0, 1, 1);
//   ctx.fillStyle = SENTINEL;
//   ctx.fillStyle = value; // an unparseable value is ignored and leaves the sentinel behind
//   if (ctx.fillStyle === SENTINEL) return false;
//   ctx.fillRect(0, 0, 1, 1);
//   const px = ctx.getImageData(0, 0, 1, 1).data;
//   if (px[3] === 0) return false;
//   out[0] = px[0] / 255;
//   out[1] = px[1] / 255;
//   out[2] = px[2] / 255;
//   return true;
// }

// // ---------------------------------------------------------------------------
// // Haptics (best effort)
// // ---------------------------------------------------------------------------

// const HAPTICS: Record<"arm" | "select" | "commit", number | number[]> = {
//   arm: 9,
//   select: 5,
//   commit: [6, 26, 10],
// };

// export function haptic(kind: keyof typeof HAPTICS) {
//   try {
//     navigator.vibrate?.(HAPTICS[kind]);
//   } catch {
//     /* no haptics here */
//   }
// }

// import gsap from "gsap";

// /* ════════════════════════════════════════════════════════════════════════════
//    Shared motion helpers for the global search (GlobalSearchBar.tsx, liquid-pull.ts).

//    · springTween: a real spring (Apple's duration + bounce), solved in closed form and driven by one GSAP
//      tween on a proxy. It carries the finger's velocity into the motion, can be killed mid-flight, and
//      never needs `linear()` easing support.
//    · clip-path geometry for the sheet growing out of (and folding back into) a pill.
//    · resolveColor: any CSS colour (hsl(var(--x)), oklch(), color-mix()) -> sRGB floats, for the shader.
//    · haptic: best-effort vibration ticks (Android; iOS Safari has no vibrate API).
//    ════════════════════════════════════════════════════════════════════════════ */

// export interface Box {
//   top: number;
//   left: number;
//   width: number;
//   height: number;
// }

// export const reducedMotion = (): boolean =>
//   typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// export const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
// export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
// export const smoothstep = (edge0: number, edge1: number, x: number) => {
//   const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
//   return t * t * (3 - 2 * t);
// };

// // ---------------------------------------------------------------------------
// // Geometry
// // ---------------------------------------------------------------------------

// /** An element's box in viewport coordinates, or null when it is not on screen (nothing to grow out of). */
// export function rectOf(el: Element | null): Box | null {
//   if (!el) return null;
//   const r = el.getBoundingClientRect();
//   if (r.width === 0 || r.height === 0 || r.bottom < 0 || r.top > window.innerHeight) return null;
//   return { top: r.top, left: r.left, width: r.width, height: r.height };
// }

// /** The sheet's open shape. Same token structure as clipFromBox, so GSAP can interpolate the two strings. */
// export const CLIP_OPEN = "inset(0px 0px 0px 0px round 24px 24px 0px 0px)";

// /** The sheet clipped to a pill-shaped box: its first frame when opening and its last when folding back. */
// export function clipFromBox(card: DOMRect, f: Box): string {
//   // rounded, so no number ever prints as 1e-14: GSAP interpolates this string number by number
//   const px = (n: number) => `${Math.round(n * 100) / 100}px`;
//   const rad = px(Math.min(f.width, f.height) / 2);
//   return `inset(${px(f.top - card.top)} ${px(card.right - (f.left + f.width))} ${px(
//     card.bottom - (f.top + f.height),
//   )} ${px(f.left - card.left)} round ${rad} ${rad} ${rad} ${rad})`;
// }

// // ---------------------------------------------------------------------------
// // Spring
// //   mass 1, stiffness ω², damping ratio ζ = 1 - bounce, ω = 2π / duration (Apple's definition)
// //   u(t) = e^(-ζωt) (u0 cos ωd·t + ((v0 + ζω·u0) / ωd) sin ωd·t)      u = displacement from rest
// // ---------------------------------------------------------------------------

// /** Displacement from rest at time t (s), for an initial displacement u0 and velocity v0 (units/s). */
// export function springDisplacement(t: number, u0: number, v0: number, duration: number, bounce: number): number {
//   const omega = (2 * Math.PI) / duration;
//   const zeta = clamp(1 - bounce, 0, 1);
//   if (zeta > 0.9999) return (u0 + (v0 + omega * u0) * t) * Math.exp(-omega * t); // critically damped
//   const wd = omega * Math.sqrt(1 - zeta * zeta);
//   return Math.exp(-zeta * omega * t) * (u0 * Math.cos(wd * t) + ((v0 + zeta * omega * u0) / wd) * Math.sin(wd * t));
// }

// /** Seconds until the envelope is under half a percent of where it started. */
// export function springSettleTime(duration: number, bounce: number): number {
//   const omega = (2 * Math.PI) / duration;
//   const zeta = clamp(1 - bounce, 0.05, 1);
//   return clamp(Math.log(200) / (zeta * omega), 0.15, 2);
// }

// export interface SpringOptions {
//   from: number;
//   to: number;
//   /** units per second: the finger's velocity at release, so the motion carries on from it */
//   velocity?: number;
//   duration?: number;
//   bounce?: number;
//   delay?: number;
//   onUpdate: (value: number) => void;
//   onComplete?: () => void;
// }

// export function springTween(o: SpringOptions): gsap.core.Tween {
//   const { from, to, velocity = 0, duration = 0.5, bounce = 0.25, delay = 0, onUpdate, onComplete } = o;
//   const u0 = from - to;
//   const total = springSettleTime(duration, bounce);
//   const proxy = { t: 0 };
//   return gsap.to(proxy, {
//     t: total,
//     duration: total,
//     delay,
//     ease: "none",
//     onUpdate: () => onUpdate(to + springDisplacement(proxy.t, u0, velocity, duration, bounce)),
//     onComplete: () => {
//       onUpdate(to);
//       onComplete?.();
//     },
//   });
// }

// // ---------------------------------------------------------------------------
// // Colour
// // ---------------------------------------------------------------------------

// let probeCtx: CanvasRenderingContext2D | null = null;
// const SENTINEL = "#010203";

// /**
//  * Resolve an element's computed colour to sRGB floats (0..1) through a 1x1 canvas, so it works for whatever
//  * syntax the theme uses (hsl(var(--primary)), oklch(), color-mix()). Writes into `out`; returns false (and
//  * leaves `out` alone) when the colour is missing, transparent or not understood.
//  * Call it when the gesture starts, never at module load: the theme class must already be on <html>.
//  */
// export function resolveColor(
//   el: Element | null,
//   prop: "color" | "backgroundColor",
//   out: [number, number, number],
// ): boolean {
//   if (!el || typeof document === "undefined") return false;
//   const value = getComputedStyle(el)[prop];
//   if (!value || value === "transparent") return false;
//   if (!probeCtx) {
//     const c = document.createElement("canvas");
//     c.width = c.height = 1;
//     probeCtx = c.getContext("2d", { willReadFrequently: true });
//   }
//   const ctx = probeCtx;
//   if (!ctx) return false;
//   ctx.clearRect(0, 0, 1, 1);
//   ctx.fillStyle = SENTINEL;
//   ctx.fillStyle = value; // an unparseable value is ignored and leaves the sentinel behind
//   if (ctx.fillStyle === SENTINEL) return false;
//   ctx.fillRect(0, 0, 1, 1);
//   const px = ctx.getImageData(0, 0, 1, 1).data;
//   if (px[3] === 0) return false;
//   out[0] = px[0] / 255;
//   out[1] = px[1] / 255;
//   out[2] = px[2] / 255;
//   return true;
// }

// // ---------------------------------------------------------------------------
// // Haptics (best effort)
// // ---------------------------------------------------------------------------

// const HAPTICS: Record<"arm" | "select" | "commit", number | number[]> = {
//   arm: 9,
//   select: 5,
//   commit: [6, 26, 10],
// };

// export function haptic(kind: keyof typeof HAPTICS) {
//   try {
//     navigator.vibrate?.(HAPTICS[kind]);
//   } catch {
//     /* no haptics here */
//   }
// }

import gsap from "gsap";

/* ════════════════════════════════════════════════════════════════════════════
   Shared motion helpers for the global search (GlobalSearchBar.tsx, liquid-pull.ts).

   · springTween: a real spring (Apple's duration + bounce), solved in closed form and driven by one GSAP
     tween on a proxy. It carries the finger's velocity into the motion, can be killed mid-flight, and
     never needs `linear()` easing support.
   · clip-path geometry for the sheet growing out of (and folding back into) a pill.
   · resolveColor: any CSS colour (hsl(var(--x)), oklch(), color-mix()) -> sRGB floats, for the shader.
   · haptic: best-effort vibration ticks (Android; iOS Safari has no vibrate API).
   ════════════════════════════════════════════════════════════════════════════ */

export interface Box {
  top: number;
  left: number;
  width: number;
  height: number;
}

export const reducedMotion = (): boolean =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
};

// ---------------------------------------------------------------------------
// Geometry
// ---------------------------------------------------------------------------

/** An element's box in viewport coordinates, or null when it is not on screen (nothing to grow out of). */
export function rectOf(el: Element | null): Box | null {
  if (!el) return null;
  const r = el.getBoundingClientRect();
  if (r.width === 0 || r.height === 0 || r.bottom < 0 || r.top > window.innerHeight) return null;
  return { top: r.top, left: r.left, width: r.width, height: r.height };
}

/** The sheet's open shape. Same token structure as clipFromBox, so GSAP can interpolate the two strings. */
export const CLIP_OPEN = "inset(0px 0px 0px 0px round 24px 24px 0px 0px)";

/** The sheet clipped to a pill-shaped box: its first frame when opening and its last when folding back. */
export function clipFromBox(card: DOMRect, f: Box): string {
  // rounded, so no number ever prints as 1e-14: GSAP interpolates this string number by number
  const px = (n: number) => `${Math.round(n * 100) / 100}px`;
  const rad = px(Math.min(f.width, f.height) / 2);
  return `inset(${px(f.top - card.top)} ${px(card.right - (f.left + f.width))} ${px(
    card.bottom - (f.top + f.height),
  )} ${px(f.left - card.left)} round ${rad} ${rad} ${rad} ${rad})`;
}

// ---------------------------------------------------------------------------
// Spring
//   mass 1, stiffness ω², damping ratio ζ = 1 - bounce, ω = 2π / duration (Apple's definition)
//   u(t) = e^(-ζωt) (u0 cos ωd·t + ((v0 + ζω·u0) / ωd) sin ωd·t)      u = displacement from rest
// ---------------------------------------------------------------------------

/** Displacement from rest at time t (s), for an initial displacement u0 and velocity v0 (units/s). */
export function springDisplacement(t: number, u0: number, v0: number, duration: number, bounce: number): number {
  const omega = (2 * Math.PI) / duration;
  const zeta = clamp(1 - bounce, 0, 1);
  if (zeta > 0.9999) return (u0 + (v0 + omega * u0) * t) * Math.exp(-omega * t); // critically damped
  const wd = omega * Math.sqrt(1 - zeta * zeta);
  return Math.exp(-zeta * omega * t) * (u0 * Math.cos(wd * t) + ((v0 + zeta * omega * u0) / wd) * Math.sin(wd * t));
}

/** Seconds until the envelope is under half a percent of where it started. */
export function springSettleTime(duration: number, bounce: number): number {
  const omega = (2 * Math.PI) / duration;
  const zeta = clamp(1 - bounce, 0.05, 1);
  return clamp(Math.log(200) / (zeta * omega), 0.15, 2);
}

export interface SpringOptions {
  from: number;
  to: number;
  /** units per second: the finger's velocity at release, so the motion carries on from it */
  velocity?: number;
  duration?: number;
  bounce?: number;
  delay?: number;
  onUpdate: (value: number) => void;
  onComplete?: () => void;
}

export function springTween(o: SpringOptions): gsap.core.Tween {
  const { from, to, velocity = 0, duration = 0.5, bounce = 0.25, delay = 0, onUpdate, onComplete } = o;
  const u0 = from - to;
  const total = springSettleTime(duration, bounce);
  const proxy = { t: 0 };
  return gsap.to(proxy, {
    t: total,
    duration: total,
    delay,
    ease: "none",
    onUpdate: () => onUpdate(to + springDisplacement(proxy.t, u0, velocity, duration, bounce)),
    onComplete: () => {
      onUpdate(to);
      onComplete?.();
    },
  });
}

// ---------------------------------------------------------------------------
// Colour
// ---------------------------------------------------------------------------

let probeCtx: CanvasRenderingContext2D | null = null;
const SENTINEL = "#010203";

/**
 * Resolve an element's computed colour to sRGB floats (0..1) through a 1x1 canvas, so it works for whatever
 * syntax the theme uses (hsl(var(--primary)), oklch(), color-mix()). Writes into `out`; returns false (and
 * leaves `out` alone) when the colour is missing, transparent or not understood.
 * Call it when the gesture starts, never at module load: the theme class must already be on <html>.
 */
export function resolveColor(
  el: Element | null,
  prop: "color" | "backgroundColor",
  out: [number, number, number],
): boolean {
  if (!el || typeof document === "undefined") return false;
  const value = getComputedStyle(el)[prop];
  if (!value || value === "transparent") return false;
  if (!probeCtx) {
    const c = document.createElement("canvas");
    c.width = c.height = 1;
    probeCtx = c.getContext("2d", { willReadFrequently: true });
  }
  const ctx = probeCtx;
  if (!ctx) return false;
  ctx.clearRect(0, 0, 1, 1);
  ctx.fillStyle = SENTINEL;
  ctx.fillStyle = value; // an unparseable value is ignored and leaves the sentinel behind
  if (ctx.fillStyle === SENTINEL) return false;
  ctx.fillRect(0, 0, 1, 1);
  const px = ctx.getImageData(0, 0, 1, 1).data;
  if (px[3] === 0) return false;
  out[0] = px[0] / 255;
  out[1] = px[1] / 255;
  out[2] = px[2] / 255;
  return true;
}

// ---------------------------------------------------------------------------
// Haptics (best effort)
// ---------------------------------------------------------------------------

const HAPTICS: Record<"arm" | "select" | "commit", number | number[]> = {
  arm: 9,
  select: 5,
  commit: [6, 26, 10],
};

export function haptic(kind: keyof typeof HAPTICS) {
  try {
    navigator.vibrate?.(HAPTICS[kind]);
  } catch {
    /* no haptics here */
  }
}