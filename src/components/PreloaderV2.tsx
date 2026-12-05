import React, { useEffect, useRef, useState, useMemo } from "react";
import { useLenis } from "lenis/react";
import gsap from "gsap";
import { useAnimationCoordinator } from "@/components/AnimationCoordinator";
import { useTranslation } from "react-i18next";
import { heroApi } from "@/services/api.service";
import type { HeroStats } from "@/types/api";

const SESSION_KEY = "amana-preloader-v2-shown";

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

export default function PreloaderV2() {
  const { t } = useTranslation();
  
  // State to manage if the preloader should mount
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
  const containerRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLDivElement>(null);
  const lettersRef = useRef<HTMLSpanElement[]>([]);
  const statusRef = useRef<HTMLDivElement>(null);
  const cornerTLRef = useRef<SVGSVGElement>(null);
  const cornerBRRef = useRef<SVGSVGElement>(null);
  const arcOuterRef = useRef<SVGCircleElement>(null);
  const arcInnerRef = useRef<SVGCircleElement>(null);
  const irisMaskRef = useRef<HTMLDivElement>(null);

  const lenis = useLenis();
  const { triggerAnimations, claim, setHeroStats } = useAnimationCoordinator();

  // Split word into letters for staggered animation
  const word = t("brand.amana", "Amana");
  const letters = useMemo(() => word.split(""), [word]);

  // Resolve CSS custom properties to concrete colors.
  // GSAP's color parser cannot handle `hsl(var(--x))` syntax and crashes in splitColor.
  const readColor = (name: string, fallback: string) => {
    if (typeof window === "undefined") return fallback;
    const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return raw ? `hsl(${raw})` : fallback;
  };
  const bgColor = readColor("--background", "#ffffff");
  const fgColor = readColor("--foreground", "#000000");
  const primaryColor = readColor("--primary", "#0f766e");

    useEffect(() => {
    if (!mounted) return;

    claim();
    lenis?.stop();
    document.body.style.overflow = "hidden";

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dur = (seconds: number) => (prefersReducedMotion ? 0.01 : seconds);

    // Initial setup
    gsap.set(rootRef.current, { backgroundColor: "rgba(0,0,0,0)" });
    gsap.set(irisMaskRef.current, { 
      clipPath: "circle(100% at 50% 50%)", 
      backgroundColor: bgColor 
    });
    
    gsap.set(lettersRef.current, { 
      yPercent: 120, 
      opacity: 0, 
      rotateX: -45,
      filter: "blur(8px)",
      transformOrigin: "center bottom"
    });
    
    gsap.set([statusRef.current, cornerTLRef.current, cornerBRRef.current], { 
      opacity: 0,
      filter: "blur(4px)" 
    });

    const outerLen = arcOuterRef.current?.getTotalLength() || 2 * Math.PI * 270;
    const innerLen = arcInnerRef.current?.getTotalLength() || 2 * Math.PI * 210;

    gsap.set(arcOuterRef.current, {
      strokeDasharray: outerLen,
      strokeDashoffset: outerLen,
      opacity: 0.15,
      rotation: -90,
      transformOrigin: "50% 50%",
    });
    
    gsap.set(arcInnerRef.current, {
      strokeDasharray: innerLen,
      strokeDashoffset: innerLen,
      opacity: 0.2,
      rotation: 90,
      transformOrigin: "50% 50%",
    });

    const tl = gsap.timeline();

    // 1. Arc draws
    tl.to(arcOuterRef.current, {
      strokeDashoffset: outerLen * 0.2, // Leave a gap
      rotation: 180,
      duration: dur(1.8),
      ease: "power3.inOut",
    }, 0.1)
    .to(arcInnerRef.current, {
      strokeDashoffset: innerLen * 0.4,
      rotation: -180,
      duration: dur(1.6),
      ease: "power3.inOut",
    }, 0.2);

    // 2. Letters stagger reveal (Kinetic typography)
    tl.to(lettersRef.current, {
      yPercent: 0,
      opacity: 1,
      rotateX: 0,
      filter: "blur(0px)",
      duration: dur(1.1),
      stagger: 0.04,
      ease: "expo.out",
      clearProps: "filter,transform",
    }, 0.4);

    // 3. Ornaments fade in
    tl.to([statusRef.current, cornerTLRef.current, cornerBRRef.current], {
      opacity: 0.35,
      filter: "blur(0px)",
      duration: dur(0.8),
      ease: "power2.out",
    }, 0.6);

    // Fetch Stats
    const statsPromise = heroApi
      .getStats()
      .then((res) => res.data)
      .catch((err) => {
        console.warn("Hero stats fetch failed, using fallback:", err);
        return FALLBACK_HERO_STATS;
      });

    const readyGates = Promise.all([
      document.fonts ? document.fonts.ready : Promise.resolve(),
      new Promise<void>((resolve) => setTimeout(resolve, dur(1800) === 0.01 ? 10 : 1800)), // Minimum display time
    ]);

    const ready = Promise.all([readyGates, statsPromise]);

    tl.eventCallback("onComplete", () => {
      // Pulse animation while waiting for stats if taking long
      const pulseTl = prefersReducedMotion ? null : gsap.timeline({ repeat: -1, yoyo: true });
      if (pulseTl) {
        pulseTl.to(arcOuterRef.current, { opacity: 0.3, duration: 1, ease: "sine.inOut" })
               .to(arcInnerRef.current, { opacity: 0.4, duration: 1, ease: "sine.inOut" }, 0);
      }

      ready.then(([, stats]) => {
        pulseTl?.kill();
        setHeroStats(stats);

        try {
          localStorage.setItem("amana_hero_stats_cache_v1", JSON.stringify({ data: stats, cachedAt: Date.now() }));
          sessionStorage.setItem("amana_hero_stats_seen", "1");
        } catch {}

        // Exit Animation: Iris Out (Radial wipe)
        const exitTl = gsap.timeline({
          delay: dur(0.1),
          onComplete: () => {
            document.body.style.overflow = "";
            lenis?.start();
            safeSessionSet(SESSION_KEY, "1");
            setMounted(false);
          },
        });

        // Spin arcs faster and contract before explosion
        exitTl.to([arcOuterRef.current, arcInnerRef.current], {
          strokeDashoffset: outerLen,
          scale: 0.8,
          opacity: 0,
          duration: dur(0.6),
          ease: "power2.in",
        }, 0);

        // Disperse letters upwards slightly
        exitTl.to(lettersRef.current, {
          yPercent: -40,
          opacity: 0,
          filter: "blur(6px)",
          duration: dur(0.5),
          stagger: 0.02,
          ease: "power3.in",
        }, 0);

        // Fade out ornaments
        exitTl.to([statusRef.current, cornerTLRef.current, cornerBRRef.current], {
          opacity: 0,
          duration: dur(0.4),
          ease: "power2.in"
        }, 0);

        // Iris out effect (Clip path circle expanding from center to nothing, revealing content behind)
        exitTl.to(irisMaskRef.current, {
          clipPath: "circle(0% at 50% 50%)",
          duration: dur(1.2),
          ease: "expo.inOut",
        }, 0.2);

        // Trigger hero reveal exactly as the iris starts opening wide
        exitTl.call(() => { 
          triggerAnimations("reveal", stats); 
        }, [], dur(0.6));
      });
    });

    return () => { tl.kill(); };
  }, [mounted, claim, lenis, triggerAnimations, setHeroStats, letters.length]);

  if (!mounted) return null;

  return (
    <div
      ref={rootRef}
      role="status"
      aria-live="polite"
      aria-label={t("preloader.loading", "Loading Amana")}
      className="fixed inset-0 z-[100] flex items-center justify-center pointer-events-none"
    >
      {/* 
        Instead of moving the container up, we shrink a clip-path circle.
        This gives a feeling of the camera "aperture" opening to reveal the site,
        which aligns perfectly with the dynamic / organic feeling of HeroSection9.
      */}
      <div 
        ref={irisMaskRef} 
        className="absolute inset-0 w-full h-full pointer-events-auto will-change-[clip-path]"
      >
        
        {/* Corner Brackets */}
        <svg ref={cornerTLRef} className="absolute top-8 left-8 md:mix-blend-overlay" width="22" height="22" viewBox="0 0 28 28" aria-hidden="true">
          <path d="M 0 28 L 0 0 L 28 0" fill="none" stroke="currentColor" strokeWidth="1" className="text-foreground" />
        </svg>
        <svg ref={cornerBRRef} className="absolute bottom-8 right-8 md:mix-blend-overlay" width="22" height="22" viewBox="0 0 28 28" aria-hidden="true">
          <path d="M 28 0 L 28 28 L 0 28" fill="none" stroke="currentColor" strokeWidth="1" className="text-foreground" />
        </svg>

        {/* Top Right Status Text */}
        <div ref={statusRef} className="absolute top-8 right-8 text-right md:mix-blend-overlay">
          <div className="font-mono text-[9px] uppercase tracking-[0.3em] text-foreground/70">
            AMANA / OS
          </div>
          <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-foreground/40 mt-1">
            INIT SEQUENCE
          </div>
        </div>

        {/* Concentric Arc Geometry */}
        <div className="absolute inset-0 w-full h-full pointer-events-none flex items-center justify-center overflow-hidden">
          <svg
            className="w-[120vw] max-w-[600px] aspect-square opacity-80"
            viewBox="0 0 600 600"
            aria-hidden="true"
          >
            <circle
              ref={arcOuterRef}
              cx="300"
              cy="300"
              r="270"
              fill="none"
              stroke={primaryColor}
              strokeWidth="0.8"
            />
            <circle
              ref={arcInnerRef}
              cx="300"
              cy="300"
              r="210"
              fill="none"
              stroke={fgColor}
              strokeWidth="0.8"
            />
          </svg>
        </div>

        {/* Main Brand Word */}
        <div ref={containerRef} className="relative z-10 flex flex-col items-center px-6">
          <div className="overflow-hidden py-4 px-2" style={{ perspective: "1000px" }}>
            <div 
              ref={wordRef}
              className="flex justify-center font-display font-black text-[clamp(2.5rem,10vw,6.5rem)] leading-none tracking-[-0.04em] text-foreground"
            >
              {letters.map((char, i) => (
                <span
                  key={i}
                  ref={(el) => {
                    if (el) lettersRef.current[i] = el;
                  }}
                  className="inline-block will-change-transform"
                >
                  {/* Preserve spaces properly */}
                  {char === " " ? "\u00A0" : char}
                </span>
              ))}
            </div>
          </div>
          
          <div className="absolute top-full mt-4 font-mono text-[10px] uppercase tracking-[0.25em] text-primary/60">
            Connecting...
          </div>
        </div>
      </div>
    </div>
  );
}
