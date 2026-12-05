// src/components/ui/FieldKit.tsx
//
// Shared primitives for the HopeBridge / Amana "field telemetry" system.
// Navbar and HeroSection import from here; every later module (Registry, Live
// Dispatch, Impact…) should too, so tokens and motion behaviour stay in one place.
//
// Provenance: everything in this file is authored code. No third-party assets.

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";

// ─────────────────────────────────────────────────────────────────────────────
// Tokens
// Tailwind classes in the modules use the literal hex values (so /opacity works
// and there is no color-vs-length ambiguity in arbitrary values). The CSS
// variables below mirror them for inline gradients/masks and future modules.
//
//   obsidian  #070B09   canvas
//   surface   #0E1512   elevated surface
//   emerald   #10B981   "live / verified" signal (and only that)
//   teal      #2DD4BF   focus rings, hover states of emerald
//   amber     #F59E0B   human-care / urgent
//   text      #F3F6F4   alabaster
//   muted     #8A9992   slate
//   hairline  rgba(255,255,255,0.07)  /  strong 0.14
// ─────────────────────────────────────────────────────────────────────────────
export const FIELD_VARS = {
  "--hb-obsidian": "#070B09",
  "--hb-surface": "#0E1512",
  "--hb-emerald": "#10B981",
  "--hb-teal": "#2DD4BF",
  "--hb-amber": "#F59E0B",
  "--hb-text": "#F3F6F4",
  "--hb-muted": "#8A9992",
  "--hb-line": "rgba(255,255,255,0.07)",
  "--hb-line-strong": "rgba(255,255,255,0.14)",
} as React.CSSProperties;

export const FIELD_COORDS = {
  lat: "09.0300° N",
  lon: "38.7400° E",
  elevation: "2,355 m",
} as const;

// ─────────────────────────────────────────────────────────────────────────────
// Shared CSS (keyframes only — everything else is Tailwind)
// ─────────────────────────────────────────────────────────────────────────────
export const FIELD_KIT_CSS = `
@keyframes hb-marquee {
  from { transform: translate3d(0, 0, 0); }
  to   { transform: translate3d(-50%, 0, 0); }
}
.hb-marquee-track {
  display: flex;
  width: max-content;
  height: 100%;
  will-change: transform;
  animation: hb-marquee var(--hb-marquee-dur, 90s) linear infinite;
  animation-direction: var(--hb-marquee-dir, normal);
}
.hb-marquee[data-paused="true"] .hb-marquee-track,
.hb-marquee[data-hover-pause="true"]:hover .hb-marquee-track {
  animation-play-state: paused;
}

@keyframes hb-ping {
  0%   { transform: scale(1);   opacity: 0.55; }
  80%, 100% { transform: scale(2.6); opacity: 0; }
}
.hb-ping { animation: hb-ping 2.4s cubic-bezier(0, 0, 0.2, 1) infinite; }

@keyframes hb-cue {
  from { transform: translateY(0); }
  to   { transform: translateY(100%); }
}
.hb-scroll-cue {
  animation: hb-cue 1.4s cubic-bezier(0.65, 0, 0.35, 1) infinite alternate;
  animation-play-state: paused;
}
.group:hover .hb-scroll-cue,
.group:focus-visible .hb-scroll-cue { animation-play-state: running; }

@media (prefers-reduced-motion: reduce) {
  .hb-marquee-track { animation: none !important; transform: none !important; }
  .hb-ping { animation: none !important; opacity: 0; }
  .hb-scroll-cue { animation: none !important; }
}
`;

/** Render once per module that uses the classes above (duplicates are harmless). */
export function FieldKitStyles() {
  return <style data-hb-field-kit="">{FIELD_KIT_CSS}</style>;
}

// ─────────────────────────────────────────────────────────────────────────────
// Reduced motion
// ─────────────────────────────────────────────────────────────────────────────
export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

// ─────────────────────────────────────────────────────────────────────────────
// Live Addis Ababa clock (EAT, UTC+3). Isolated in its own component so the
// once-a-second tick never re-renders a parent.
// ─────────────────────────────────────────────────────────────────────────────
const eatFormatter =
  typeof Intl !== "undefined"
    ? new Intl.DateTimeFormat("en-GB", {
        timeZone: "Africa/Addis_Ababa",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      })
    : null;

const readEat = (): string =>
  eatFormatter ? eatFormatter.format(new Date()).replace(/^24/, "00") : "--:--:--";

export function useEatClock(): string {
  const [time, setTime] = useState<string>(readEat);
  useEffect(() => {
    const id = window.setInterval(() => setTime(readEat()), 1000);
    return () => window.clearInterval(id);
  }, []);
  return time;
}

export function EatClock({ className = "" }: { className?: string }) {
  const time = useEatClock();
  return <span className={`tabular-nums ${className}`}>{time}</span>;
}

// ─────────────────────────────────────────────────────────────────────────────
// Status dot. `still` disables the ping ring (use sparingly — motion should
// earn its place).
// ─────────────────────────────────────────────────────────────────────────────
export function PulseDot({
  color = "#10B981",
  still = false,
  className = "",
}: {
  color?: string;
  still?: boolean;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={`relative inline-flex h-1.5 w-1.5 shrink-0 ${className}`}
    >
      {!still && (
        <span
          className="hb-ping absolute inset-0 rounded-full"
          style={{ background: color }}
        />
      )}
      <span
        className="relative h-1.5 w-1.5 rounded-full"
        style={{ background: color }}
      />
    </span>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Magnetic — pointer-fine, motion-OK devices only. The listener lives on a
// static outer box and only the inner box moves, so there is no feedback loop.
// Resets on pointerleave, window blur and tab hide.
// ─────────────────────────────────────────────────────────────────────────────
export function Magnetic({
  children,
  strength = 0.3,
  className = "",
}: {
  children: React.ReactNode;
  strength?: number;
  className?: string;
}) {
  const hitRef = useRef<HTMLSpanElement>(null);
  const moveRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const hit = hitRef.current;
    const move = moveRef.current;
    if (!hit || !move) return;

    const mq = window.matchMedia(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)"
    );
    if (!mq.matches) return;

    const xTo = gsap.quickTo(move, "x", { duration: 0.9, ease: "power3.out" });
    const yTo = gsap.quickTo(move, "y", { duration: 0.9, ease: "power3.out" });

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = hit.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * strength);
      yTo((e.clientY - (r.top + r.height / 2)) * strength);
    };
    const reset = () => {
      xTo(0);
      yTo(0);
    };

    hit.addEventListener("pointermove", onMove);
    hit.addEventListener("pointerleave", reset);
    window.addEventListener("blur", reset);
    document.addEventListener("visibilitychange", reset);

    return () => {
      hit.removeEventListener("pointermove", onMove);
      hit.removeEventListener("pointerleave", reset);
      window.removeEventListener("blur", reset);
      document.removeEventListener("visibilitychange", reset);
      gsap.killTweensOf(move);
      gsap.set(move, { x: 0, y: 0 });
    };
  }, [strength]);

  return (
    <span ref={hitRef} className={`inline-flex ${className}`}>
      <span ref={moveRef} className="inline-flex will-change-transform">
        {children}
      </span>
    </span>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Marquee — CSS-driven, constant px/s speed (measured), paused while offscreen
// or when the tab is hidden, frozen under prefers-reduced-motion. No RAF loop,
// so there is nothing to orphan on resize.
// ─────────────────────────────────────────────────────────────────────────────
export function Marquee({
  children,
  speed = 40,
  reverse = false,
  repeat = 4,
  pauseOnHover = false,
  className = "",
}: {
  children: React.ReactNode;
  /** pixels per second */
  speed?: number;
  reverse?: boolean;
  /** how many times `children` repeats inside each half (must exceed viewport width) */
  repeat?: number;
  pauseOnHover?: boolean;
  className?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const halfRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    const half = halfRef.current;
    if (!root || !track || !half) return;

    let inView = true;
    const applyPause = () => {
      root.dataset.paused = String(!inView || document.hidden);
    };
    const measure = () => {
      const w = half.scrollWidth;
      if (w > 0) track.style.setProperty("--hb-marquee-dur", `${(w / speed).toFixed(2)}s`);
    };

    const ro = new ResizeObserver(measure);
    ro.observe(half);
    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        applyPause();
      },
      { threshold: 0 }
    );
    io.observe(root);
    document.addEventListener("visibilitychange", applyPause);

    measure();
    applyPause();

    return () => {
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", applyPause);
    };
  }, [speed]);

  const copies = Array.from({ length: repeat }, (_, i) => (
    <React.Fragment key={i}>{children}</React.Fragment>
  ));

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      data-hover-pause={pauseOnHover ? "true" : "false"}
      className={`hb-marquee overflow-hidden ${className}`}
    >
      <div
        ref={trackRef}
        className="hb-marquee-track"
        style={{ "--hb-marquee-dir": reverse ? "reverse" : "normal" } as React.CSSProperties}
      >
        <div ref={halfRef} className="flex shrink-0 items-center">
          {copies}
        </div>
        <div className="flex shrink-0 items-center">{copies}</div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// GridLines — the exposed structural grid. Lines sit in the gutters of a
// 12-col (4-col on mobile) grid that uses the same max-width / padding / gap-x-8
// as the content, so type edges land on the hairlines.
// Pass `lineClass` to hook an entrance animation (scaleY from the top).
// ─────────────────────────────────────────────────────────────────────────────
export function GridLines({
  lineClass = "",
  tone = "base",
}: {
  lineClass?: string;
  tone?: "base" | "lit";
}) {
  const border = tone === "lit" ? "border-[#10B981]/50" : "border-white/[0.07]";
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <div className="mx-auto h-full max-w-[1440px] px-4 sm:px-8">
        <div className="relative grid h-full grid-cols-4 gap-x-8 lg:grid-cols-12">
          {Array.from({ length: 12 }, (_, i) => (
            <span key={i} className={`relative ${i >= 4 ? "hidden lg:block" : ""}`}>
              <span
                className={`${lineClass} absolute inset-y-0 -left-4 origin-top border-l ${border}`}
              />
            </span>
          ))}
          <span
            className={`${lineClass} absolute inset-y-0 -right-4 origin-top border-l ${border}`}
          />
        </div>
      </div>
    </div>
  );
}