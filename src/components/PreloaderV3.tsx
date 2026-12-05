import React, { useEffect, useRef, useState } from "react";
import { useLenis } from "lenis/react";
import gsap from "gsap";
import { useAnimationCoordinator } from "@/components/AnimationCoordinator";
import { useTranslation } from "react-i18next";
import { heroApi } from "@/services/api.service";
import type { HeroStats } from "@/types/api";

const SESSION_KEY = "amana-preloader-v3-shown";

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

/**
 * There is exactly ONE "Amana" wordmark in this component — an SVG <text>
 * element set in the site's real `font-display`/`font-black` CSS (so it
 * renders pixel-identical to the HTML wordmark used elsewhere, not an
 * approximation). It is revealed via a clip-path wipe rather than being
 * fake-drawn as hand-built vector strokes: browsers don't expose a way to
 * extract true stroke-path data from arbitrary rendered text without the
 * actual font file, which isn't available here, so a literal per-letter
 * DrawSVG stroke isn't achievable without either guessing at geometry
 * (which is what produced the mismatched double-wordmark bug this
 * replaces) or shipping a second, different-looking letterform system.
 * A clip-path wipe is a genuine progressive "draw" reveal that uses the
 * real font, with zero risk of a second/duplicate text layer since only
 * one <text> element exists.
 */

export default function PreloaderV3() {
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
  const containerRef = useRef<HTMLDivElement>(null);
  const wordmarkTextRef = useRef<SVGTextElement>(null);
  const wipeRectRef = useRef<SVGRectElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const cornerTLRef = useRef<SVGSVGElement>(null);
  const cornerBRRef = useRef<SVGSVGElement>(null);
  const vignetteRef = useRef<HTMLDivElement>(null);
  const maskRef = useRef<HTMLDivElement>(null);

  const lenis = useLenis();
  const { triggerAnimations, claim, setHeroStats } = useAnimationCoordinator();

  const word = t("brand.amana", "Amana");

  // No JS color computation here at all — bgColor/primaryColor used to be
  // read via getComputedStyle() during render and then pushed onto the
  // DOM imperatively via GSAP. That read could run before the page's
  // dark/light theme class had finished applying to <html>, and the
  // GSAP-set background only landed after first paint — together those
  // were exactly the "flashes light before dark" and "background missing
  // for a moment" bugs. Fix: let CSS (`bg-background`, `hsl(var(--primary))`)
  // resolve the correct value at paint time, every time, with no JS
  // read/write race possible.

  useEffect(() => {
    if (!mounted) return;

    claim();
    lenis?.stop();
    document.body.style.overflow = "hidden";

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dur = (seconds: number) => (prefersReducedMotion ? 0.01 : seconds);

    // No gsap.set() on rootRef's background here — bg-background (a
    // Tailwind class already on the JSX below) resolves the correct
    // themed color at first paint, every time, with nothing for JS to
    // race against.
    gsap.set(vignetteRef.current, { opacity: 0, scale: 1.1 });

    gsap.set([statusRef.current, cornerTLRef.current, cornerBRRef.current], {
      opacity: 0,
      filter: "blur(4px)",
      y: prefersReducedMotion ? 0 : 10,
    });

    // Keep the wordmark invisible and the wipe fully closed until fonts
    // are confirmed loaded — see the startEntry() gate below. Setting
    // opacity 0 here (rather than leaving default) prevents a flash of
    // fallback-font text at the wrong width before the real font swaps in.
    gsap.set(wordmarkTextRef.current, { opacity: 0 });

    let cancelled = false;
    let tl: gsap.core.Timeline | null = null;

    // The wipe rect's target width can't be a fixed guess — actual
    // rendered text width depends on the real font-display face's glyph
    // widths at whatever size the clamp() resolves to on this screen,
    // which isn't knowable ahead of time and, critically, isn't reliable
    // until the real @font-face has actually finished loading (before
    // that, the browser may be painting a fallback system font with
    // different metrics, which would make getBBox() measure the wrong
    // width entirely). So the whole entry animation — not just the stats/
    // exit handoff further down — waits on document.fonts.ready first.
    const startEntry = () => {
      if (cancelled || !wordmarkTextRef.current || !wipeRectRef.current) return;

      const textBBox = wordmarkTextRef.current.getBBox();
      const wipeTargetWidth = textBBox.width + 24;
      const wipeStartX = textBBox.x - 12;

      gsap.set(wipeRectRef.current, { attr: { x: wipeStartX, width: 0 } });
      gsap.set(wordmarkTextRef.current, {
        opacity: 1,
        scale: 0.985,
        transformOrigin: "50% 50%",
      });

      tl = gsap.timeline({ defaults: { ease: "expo.out" } });

      // Anticipation: a small compress-then-release before the wipe
      // begins — power2.inOut, matching the codebase's real easing
      // fingerprint (no elastic/back anywhere else at section level).
      tl.to(wordmarkTextRef.current, {
        scale: 1,
        duration: dur(0.3),
        ease: "power2.inOut",
      }, 0);

      // The single reveal: one <text> element, real font, real weight,
      // clip-path wipes it into view left-to-right. One motion idea.
      const wipeDuration = dur(0.85);
      tl.to(wipeRectRef.current, {
        attr: { width: wipeTargetWidth },
        duration: wipeDuration,
        ease: "power2.out",
      }, 0.25);

      const wipeEnd = 0.25 + wipeDuration;

      tl.to(vignetteRef.current, {
        opacity: 0.3,
        scale: 1,
        duration: dur(0.9),
        ease: "power2.out",
      }, wipeEnd - 0.3);

      tl.to([statusRef.current, cornerTLRef.current, cornerBRRef.current], {
        opacity: 0.38,
        filter: "blur(0px)",
        y: 0,
        duration: dur(0.8),
        stagger: 0.04,
        ease: "power2.out",
      }, wipeEnd + 0.1);

      const statsPromise = heroApi
        .getStats()
        .then((res) => res.data)
        .catch((err) => {
          console.warn("Hero stats fetch failed, using fallback:", err);
          return FALLBACK_HERO_STATS;
        });

      const minDisplayTime = new Promise<void>((resolve) =>
        setTimeout(resolve, dur(1600) === 0.01 ? 10 : 1600)
      );

      const ready = Promise.all([minDisplayTime, statsPromise]);

      tl.eventCallback("onComplete", () => {
        ready.then(([, stats]) => {
          setHeroStats(stats);

          try {
            localStorage.setItem("amana_hero_stats_cache_v1", JSON.stringify({ data: stats, cachedAt: Date.now() }));
            sessionStorage.setItem("amana_hero_stats_seen", "1");
          } catch {}

          // Exit overlaps directly into Hero's own reveal rather than
          // finishing fully first: triggerAnimations("reveal", stats) is
          // called partway through this timeline, not after it — Hero's
          // runAnimation starts its eyebrow at baseDelay=0.05 with
          // expo.out, so there's a genuine handoff window, not a hard cut.
          const exitTl = gsap.timeline({
            onComplete: () => {
              document.body.style.overflow = "";
              lenis?.start();
              safeSessionSet(SESSION_KEY, "1");
              setMounted(false);
            },
          });

          exitTl.to(wordmarkTextRef.current, {
            y: -18,
            opacity: 0,
            duration: dur(0.5),
            ease: "power3.in",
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

          // Whole preloader wipes up and out — expo.inOut, matching every
          // wipe/overlay transition elsewhere in this codebase (Navbar's
          // desktop and mobile overlays both use expo.inOut for their
          // clip-path transitions; this keeps the exit mechanism
          // consistent with the rest of the site rather than inventing a
          // new one).
          exitTl.to(maskRef.current, {
            yPercent: -100,
            duration: dur(0.85),
            ease: "expo.inOut",
          }, 0.15);

          // Fire Hero's reveal before the exit timeline fully completes —
          // the overlap is the point, not a bug.
          exitTl.call(() => {
            triggerAnimations("reveal", stats);
          }, [], dur(0.4));
        });
      });
    };

    if (document.fonts) {
      document.fonts.ready.then(startEntry);
    } else {
      startEntry();
    }

    return () => {
      cancelled = true;
      tl?.kill();
      // If the effect tears down before the exit timeline's onComplete
      // ever runs (unmounted mid font-wait, fast navigation, or React
      // StrictMode's dev-mode double-invoke), the only place that resets
      // scroll lock and Lenis is that onComplete — which never fires in
      // that case. Without this, overflow:hidden and Lenis-stopped could
      // persist indefinitely. Always release them on cleanup; if the
      // normal exit path already ran, these are harmless no-ops.
      document.body.style.overflow = "";
      lenis?.start();
    };
  }, [mounted, claim, lenis, triggerAnimations, setHeroStats, word]);

  if (!mounted) return null;

  return (
    <div
      ref={rootRef}
      role="status"
      aria-live="polite"
      aria-label={t("preloader.loading", "Loading Amana")}
      className="fixed inset-0 z-[100] flex items-center justify-center pointer-events-none overflow-hidden bg-background"
    >
      <div ref={maskRef} className="absolute inset-0 w-full h-full pointer-events-auto flex items-center justify-center">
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

        <div ref={containerRef} className="relative z-10 flex flex-col items-center px-6">
          {/* The one and only "Amana" wordmark. It's an SVG <text> using
              the site's real font-display / font-black classes (applied
              via the className prop below — SVG text does inherit CSS
              font properties from ancestors/its own class list), so it
              renders with the exact font and weight used everywhere else
              on the site. A clip-path rect wipes it into view left to
              right — a real progressive reveal, with no second text layer
              anywhere for it to conflict with. */}
          <svg
            className="w-[85vw] max-w-[560px] h-auto"
            viewBox="0 0 560 160"
            aria-hidden="true"
          >
            <defs>
              <clipPath id="amana-wipe-clip">
                <rect ref={wipeRectRef} x="0" y="0" width="0" height="160" />
              </clipPath>
            </defs>
            <text
              ref={wordmarkTextRef}
              x="50%"
              y="50%"
              dy="0.35em"
              textAnchor="middle"
              className="font-display font-black"
              style={{ fontSize: "clamp(2.5rem, 10vw, 6.5rem)", fill: "hsl(var(--foreground))" }}
              clipPath="url(#amana-wipe-clip)"
            >
              {word}
            </text>
          </svg>

          <div className="mt-4 font-mono text-[10px] uppercase tracking-[0.25em] text-primary/60">
            Connecting...
          </div>
        </div>
      </div>
    </div>
  );
}