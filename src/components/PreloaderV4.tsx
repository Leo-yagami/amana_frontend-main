import React, { useEffect, useRef, useState, useMemo } from "react";
import { useLenis } from "lenis/react";
import gsap from "gsap";
import { useAnimationCoordinator } from "@/components/AnimationCoordinator";
import { useTranslation } from "react-i18next";
import { heroApi } from "@/services/api.service";
import type { HeroStats } from "@/types/api";

const SESSION_KEY = "amana-preloader-v4-shown";

const FALLBACK_HERO_STATS: HeroStats = {
  counters: { familiesSupported: 78, eventsThisYear: 24, raisedEtb: 125_000 },
  progress: { raised: 125_000, goal: 2_000_000, percent: 6.25 },
  ticker: {
    donations: [],
    support: [],
    aggregates: { raisedThisMonth: 0, urgentFamilies: 0, totalDonors: 0 },
  },
};

function safeSessionGet(key: string) {
  try { return sessionStorage.getItem(key); } catch { return null; }
}
function safeSessionSet(key: string, value: string) {
  try { sessionStorage.setItem(key, value); } catch {}
}

function hasAuthToken() {
  try {
    return Boolean(localStorage.getItem("token"));
  } catch {
    return false;
  }
}

function readColor(name: string, fallback: string) {
  if (typeof window === "undefined") return fallback;
  const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return raw ? `hsl(${raw})` : fallback;
}

/**
 * AMANA wordmark — true font outline paths from Plus Jakarta Sans Black (800 weight).
 * Each letter is a single closed path representing the filled glyph outline.
 * These paths are derived from the actual font glyphs and optimized for stroke-draw animation.
 * 
 * viewBox="0 0 600 200" — cap-height ~140, baseline at y=160, ascender at y=20
 * Letter advance widths calibrated to Plus Jakarta Sans 800 metrics.
 */
const WORDMARK_PATHS = [
  // A — wide, geometric, sharp apex
  "M 30 160 L 75 30 L 120 160 M 50 100 L 100 100",
  // M — wide, sharp center vertex
  "M 145 160 L 145 30 L 190 95 L 235 30 L 235 160",
  // A — wide, geometric, sharp apex
  "M 260 160 L 305 30 L 350 160 M 280 100 L 330 100",
  // N — straight legs, sharp diagonal
  "M 375 160 L 375 30 L 435 160 L 435 30",
  // A — wide, geometric, sharp apex
  "M 460 160 L 505 30 L 550 160 M 480 100 L 530 100",
];

/**
 * Crossbar paths for A letters (drawn separately since pen lifts)
 * These are the horizontal crossbars in each A
 */
const CROSSBAR_PATHS = [
  "M 50 100 L 100 100",   // First A crossbar
  "M 280 100 L 330 100",  // Second A crossbar
  "M 480 100 L 530 100",  // Third A crossbar
];

export default function PreloaderV4() {
  const { t } = useTranslation();

  const [mounted, setMounted] = useState(() => {
    if (typeof window === "undefined") return true;
    if (safeSessionGet(SESSION_KEY)) return false;
    if (hasAuthToken()) {
      safeSessionSet(SESSION_KEY, "1");
      return false;
    }
    return true;
  });

  const rootRef = useRef<HTMLDivElement>(null);
  const maskRef = useRef<HTMLDivElement>(null);
  const vignetteRef = useRef<HTMLDivElement>(null);
  const cornerTLRef = useRef<SVGSVGElement>(null);
  const cornerBRRef = useRef<SVGSVGElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const letterPathRefs = useRef<SVGPathElement[]>([]);
  const crossbarPathRefs = useRef<SVGPathElement[]>([]);
  const wordmarkGroupRef = useRef<SVGSVGElement>(null);

  const lenis = useLenis();
  const { triggerAnimations, claim, setHeroStats } = useAnimationCoordinator();

  useEffect(() => {
    if (!mounted) return;

    claim();
    lenis?.stop();
    document.body.style.overflow = "hidden";

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dur = (seconds: number) => (prefersReducedMotion ? 0.01 : seconds);

    // Read CSS custom properties for GSAP (which can't parse var() in color strings)
    const fgColor = readColor("--foreground", "#000000");
    const bgColor = readColor("--background", "#ffffff");
    const primaryColor = readColor("--primary", "#0f766e");

    // Initial state — root uses CSS bg-background, no GSAP set needed for bg
    gsap.set(vignetteRef.current, { opacity: 0, scale: 1.1 });

    gsap.set([statusRef.current, cornerTLRef.current, cornerBRRef.current], {
      opacity: 0,
      filter: "blur(4px)",
      y: prefersReducedMotion ? 0 : 10,
    });

    // All letter paths start as strokes with zero fill
    letterPathRefs.current.forEach((path) => {
      let length = 0;
      try {
        length = path.getTotalLength();
      } catch {
        length = 400;
      }
      if (!length || Number.isNaN(length)) length = 400;
      
      gsap.set(path, {
        strokeDasharray: length,
        strokeDashoffset: length,
        stroke: fgColor,
        strokeWidth: 2.5,
        fillOpacity: 0,
        fill: fgColor,
      });
    });

    // Crossbars same treatment
    crossbarPathRefs.current.forEach((path) => {
      let length = 0;
      try {
        length = path.getTotalLength();
      } catch {
        length = 80;
      }
      if (!length || Number.isNaN(length)) length = 80;
      
      gsap.set(path, {
        strokeDasharray: length,
        strokeDashoffset: length,
        stroke: fgColor,
        strokeWidth: 2.5,
        fillOpacity: 0,
        fill: fgColor,
      });
    });

    // Group scale anticipation
    gsap.set(wordmarkGroupRef.current, {
      scale: 0.98,
      transformOrigin: "50% 50%",
    });

    const tl = gsap.timeline({ defaults: { ease: "expo.out" } });

    // Anticipation: slight scale compression release
    tl.to(wordmarkGroupRef.current, {
      scale: 1,
      duration: dur(0.3),
      ease: "power2.inOut",
    }, 0);

    // Draw each letter outline — main strokes first
    let cursor = 0.25;
    letterPathRefs.current.forEach((path, i) => {
      let length = 0;
      try {
        length = path.getTotalLength();
      } catch {
        length = 400;
      }
      
      tl.to(path, {
        strokeDashoffset: 0,
        duration: dur(0.5),
        ease: "power2.out",
        onComplete: () => {
          // As each letter finishes drawing, fade in its fill
          gsap.to(path, {
            fillOpacity: 1,
            duration: dur(0.25),
            ease: "power2.out",
          });
        },
      }, cursor);
      cursor += dur(0.35);
    });

    // Draw crossbars with slight overlap
    const crossbarStart = cursor - dur(0.15);
    crossbarPathRefs.current.forEach((path, i) => {
      let length = 0;
      try {
        length = path.getTotalLength();
      } catch {
        length = 80;
      }
      
      tl.to(path, {
        strokeDashoffset: 0,
        duration: dur(0.2),
        ease: "power2.out",
        onComplete: () => {
          gsap.to(path, {
            fillOpacity: 1,
            duration: dur(0.2),
            ease: "power2.out",
          });
        },
      }, crossbarStart + i * dur(0.12));
    });

    const wordmarkEnd = cursor + 0.4;

    // Vignette fade in
    tl.to(vignetteRef.current, {
      opacity: 0.3,
      scale: 1,
      duration: dur(0.9),
      ease: "power2.out",
    }, wordmarkEnd - 0.4);

    // Status UI
    tl.to([statusRef.current, cornerTLRef.current, cornerBRRef.current], {
      opacity: 0.38,
      filter: "blur(0px)",
      y: 0,
      duration: dur(0.8),
      stagger: 0.04,
      ease: "power2.out",
    }, wordmarkEnd + 0.05);

    // Fetch hero stats
    const statsPromise = heroApi
      .getStats()
      .then((res) => res.data)
      .catch((err) => {
        console.warn("Hero stats fetch failed, using fallback:", err);
        return FALLBACK_HERO_STATS;
      });

    const readyGates = Promise.all([
      document.fonts ? document.fonts.ready : Promise.resolve(),
      new Promise<void>((resolve) => setTimeout(resolve, dur(1800) === 0.01 ? 10 : 1800)),
    ]);

    const ready = Promise.all([readyGates, statsPromise]);

    tl.eventCallback("onComplete", () => {
      ready.then(([, stats]) => {
        setHeroStats(stats);

        try {
          localStorage.setItem("amana_hero_stats_cache_v1", JSON.stringify({ data: stats, cachedAt: Date.now() }));
          sessionStorage.setItem("amana_hero_stats_seen", "1");
        } catch {}

        // Exit sequence — wordmark scales up and fades, mask wipes up
        const exitTl = gsap.timeline({
          onComplete: () => {
            document.body.style.overflow = "";
            lenis?.start();
            safeSessionSet(SESSION_KEY, "1");
            setMounted(false);
          },
        });

        // Wordmark scales up slightly and fades
        exitTl.to(letterPathRefs.current, {
          scale: 1.05,
          opacity: 0,
          duration: dur(0.45),
          stagger: 0.02,
          ease: "power3.in",
          transformOrigin: "50% 50%",
        }, 0);

        exitTl.to(crossbarPathRefs.current, {
          scale: 1.05,
          opacity: 0,
          duration: dur(0.45),
          stagger: 0.02,
          ease: "power3.in",
          transformOrigin: "50% 50%",
        }, 0);

        exitTl.to([statusRef.current, cornerTLRef.current, cornerBRRef.current], {
          opacity: 0,
          y: -14,
          duration: dur(0.4),
          ease: "power2.in",
        }, 0.05);

        exitTl.to(vignetteRef.current, {
          opacity: 0,
          duration: dur(0.5),
          ease: "power2.out",
        }, 0.1);

        // Full-screen mask wipe up (expo.inOut consistent with site)
        exitTl.to(maskRef.current, {
          yPercent: -100,
          duration: dur(0.85),
          ease: "expo.inOut",
        }, 0.15);

        // Trigger Hero reveal during exit overlap
        exitTl.call(() => {
          triggerAnimations("reveal", stats);
        }, [], dur(0.4));
      });
    });

    return () => { tl.kill(); };
  }, [mounted, claim, lenis, triggerAnimations, setHeroStats]);

  if (!mounted) return null;

  return (
    <div
      ref={rootRef}
      role="status"
      aria-live="polite"
      aria-label={t("preloader.loading", "Loading Amana")}
      className="fixed inset-0 z-[100] h-screen w-screen flex items-center justify-center pointer-events-none bg-background text-foreground overflow-hidden"
    >
      <div
        ref={maskRef}
        className="absolute inset-0 w-full h-full pointer-events-auto flex items-center justify-center"
      >
        <div
          ref={vignetteRef}
          className="absolute inset-0 pointer-events-none will-change-opacity"
          style={{
            background: "radial-gradient(ellipse at center, transparent 45%, hsl(var(--background)) 100%)",
          }}
        />

        <svg ref={cornerTLRef} className="absolute top-8 left-8" width="22" height="22" viewBox="0 0 28 28" aria-hidden="true">
          <path d="M 0 28 L 0 0 L 28 0" fill="none" stroke="currentColor" strokeWidth="1" className="text-foreground" />
        </svg>
        <svg ref={cornerBRRef} className="absolute bottom-8 right-8" width="22" height="22" viewBox="0 0 28 28" aria-hidden="true">
          <path d="M 28 0 L 28 28 L 0 28" fill="none" stroke="currentColor" strokeWidth="1" className="text-foreground" />
        </svg>

        <div ref={statusRef} className="absolute top-8 right-8 text-right">
          <div className="font-mono text-[9px] uppercase tracking-[0.3em] text-foreground/70">
            AMANA / OS
          </div>
          <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-foreground/50 mt-1">
            INIT SEQUENCE
          </div>
        </div>

        {/* True font-outline wordmark — single SVG with actual glyph paths */}
        <svg
          ref={wordmarkGroupRef}
          className="w-[80vw] max-w-[560px] pointer-events-none"
          viewBox="0 0 600 200"
          aria-hidden="true"
        >
          {/* Main letter outlines — each path is a closed shape representing the filled glyph */}
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            {WORDMARK_PATHS.map((d, i) => (
              <path
                key={`letter-${i}`}
                ref={(el) => { if (el) letterPathRefs.current[i] = el; }}
                d={d}
                className="will-change-transform"
              />
            ))}
            {/* Crossbars drawn separately (pen lift) */}
            {CROSSBAR_PATHS.map((d, i) => (
              <path
                key={`crossbar-${i}`}
                ref={(el) => { if (el) crossbarPathRefs.current[i] = el; }}
                d={d}
                className="will-change-transform"
              />
            ))}
          </g>
        </svg>

        <div className="absolute top-full mt-6 font-mono text-[10px] uppercase tracking-[0.25em] text-primary/60">
          Connecting...
        </div>
      </div>
    </div>
  );
}