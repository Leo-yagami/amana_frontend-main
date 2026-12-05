/**
 * ═══════════════════════════════════════════════════════════════════════════
 * GSAP Setup — Awwwards Landing Page
 * ───────────────────────────────────────────────────────────────────────────
 * Import this module once (in Index2.tsx or SmoothScroll provider).
 * It registers all required GSAP plugins and exports shared presets.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Register core plugins
gsap.registerPlugin(ScrollTrigger);

// Attempt to register DrawSVGPlugin if available (club plugin)
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { DrawSVGPlugin } = require("gsap/DrawSVGPlugin");
  if (DrawSVGPlugin) gsap.registerPlugin(DrawSVGPlugin);
} catch {
  // DrawSVGPlugin not available — no-op
}

/* ── Shared Ease Presets ───────────────────────────────────────────────── */

/** Cinematic reveal — slow start, dramatic finish */
export const EASE_REVEAL = "power4.out";

/** Smooth scrub — used for scroll-linked animations */
export const EASE_SCRUB = "none";

/** Snappy interactions — buttons, toggles, hovers */
export const EASE_SNAP = "power2.out";

/** Elastic overshoot — subtle bounce for counters */
export const EASE_ELASTIC = "elastic.out(1, 0.4)";

/** Exit transitions */
export const EASE_EXIT = "power2.inOut";

/* ── Shared Duration Presets ───────────────────────────────────────────── */

export const DURATION = {
  /** Micro-interaction (hover feedback, toggle) */
  fast: 0.3,
  /** Standard element reveal */
  normal: 0.8,
  /** Section entrance, hero reveal */
  slow: 1.2,
  /** Cinematic sequence, full-page transition */
  glacial: 1.8,
  /** Counter number animation */
  counter: 2.0,
} as const;

/* ── Stagger Presets ───────────────────────────────────────────────────── */

export const STAGGER = {
  /** Fast stagger for list items */
  fast: 0.06,
  /** Standard stagger for cards, grid items */
  normal: 0.1,
  /** Dramatic stagger for hero text lines */
  dramatic: 0.15,
  /** Ultra-slow cinematic stagger */
  cinematic: 0.2,
} as const;

/* ── ScrollTrigger Defaults ────────────────────────────────────────────── */

export const SCROLL_DEFAULTS = {
  /** Standard section reveal trigger */
  reveal: {
    start: "top 85%",
    end: "top 20%",
    toggleActions: "play none none none" as const,
  },
  /** Pinned section scrub */
  pinned: {
    start: "top top",
    pin: true,
    scrub: 1,
    anticipatePin: 1,
  },
  /** Parallax effect */
  parallax: {
    start: "top bottom",
    end: "bottom top",
    scrub: true,
  },
} as const;

/* ── matchMedia Breakpoints ────────────────────────────────────────────── */

export const BREAKPOINTS = {
  mobile: "(max-width: 767px)",
  tablet: "(min-width: 768px) and (max-width: 1023px)",
  desktop: "(min-width: 1024px)",
  wide: "(min-width: 1440px)",
  reduced: "(prefers-reduced-motion: reduce)",
} as const;

/* ── Re-exports for convenience ────────────────────────────────────────── */

export { gsap, ScrollTrigger };
