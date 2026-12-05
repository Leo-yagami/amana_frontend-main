import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { useLenis } from "lenis/react";
import gsap from "gsap";
import { useAnimationCoordinator } from "@/components/AnimationCoordinator";
import { useTranslation } from "react-i18next";
import { heroApi } from "@/services/api.service";
import type { HeroStats } from "@/types/api";
import { EDITORIAL_ASSETS } from "@/components/ui/EditorialMedia";

const SESSION_KEY = "amana-preloader-v5-shown";
const STATS_CACHE_KEY = "amana_hero_stats_cache_v1";

const STATS_TIMEOUT_MS = 3200; // network patience, not a motion setting
const IMAGE_WARM_TIMEOUT_MS = 15000; // wait until hero photos are ready — up to 15s for cold incognito loads
const MIN_DISPLAY_MS = 1600;
const FONT_GATE_MS = 700; // never let a slow font stall the whole intro

// Before paint, so the initial hidden states never flash for a frame.
const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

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
  try { return Boolean(localStorage.getItem("token")); } catch { return false; }
}

/* ───────────────────────── data ───────────────────────── */

type StatsResult = { stats: HeroStats; source: "network" | "cache" | "fallback" };

/** Last real stats we saw, if any. Better than hard-coded numbers on a charity site. */
function readCachedStats(): HeroStats | null {
  try {
    const raw = localStorage.getItem(STATS_CACHE_KEY);
    if (!raw) return null;
    const data = (JSON.parse(raw) as { data?: HeroStats } | null)?.data;
    return data && data.counters && data.progress ? data : null;
  } catch {
    return null;
  }
}

async function loadStats(): Promise<StatsResult> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const fallback = (): StatsResult => {
    const cached = readCachedStats();
    return cached
      ? { stats: cached, source: "cache" }
      : { stats: FALLBACK_HERO_STATS, source: "fallback" };
  };
  try {
    return await Promise.race([
      heroApi.getStats().then((res): StatsResult => ({ stats: res.data, source: "network" })),
      new Promise<StatsResult>((resolve) => {
        timer = setTimeout(() => resolve(fallback()), STATS_TIMEOUT_MS);
      }),
    ]);
  } catch (err) {
    console.warn("Hero stats fetch failed, using cache/fallback:", err);
    return fallback();
  } finally {
    clearTimeout(timer);
  }
}

/** Resolves immediately when fonts are already in; otherwise waits, but only up to `maxMs`. */
function fontsGate(maxMs: number) {
  const fonts = typeof document !== "undefined" ? document.fonts : undefined;
  if (!fonts || fonts.status === "loaded") return Promise.resolve();
  return new Promise<void>((resolve) => {
    const timer = setTimeout(resolve, maxMs);
    fonts.ready.then(() => {
      clearTimeout(timer);
      resolve();
    });
  });
}

/** Preloads and decodes above-the-fold hero documentary photography during preloader. */
function preloadHeroImages(timeoutMs = IMAGE_WARM_TIMEOUT_MS): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  const urls = [
    EDITORIAL_ASSETS.hero.primaryPortrait,
    EDITORIAL_ASSETS.hero.secondaryDetail,
  ].filter(Boolean);

  const loads = urls.map((src) => {
    return new Promise<void>((resolve) => {
      const img = new Image();
      let settled = false;

      const finish = () => {
        if (settled) return;
        settled = true;
        if ("decode" in img && typeof img.decode === "function") {
          img.decode().catch(() => {}).finally(() => resolve());
        } else {
          resolve();
        }
      };

      if (img.complete && img.naturalWidth > 0) {
        finish();
        return;
      }

      img.onload = finish;
      img.onerror = () => {
        console.warn("[preloader] failed to load image:", src);
        resolve(); // avoid stalling forever if an image 404s
      };
      img.src = src;
    });
  });

  return Promise.race([
    Promise.all(loads).then(() => {}),
    new Promise<void>((resolve) => setTimeout(resolve, timeoutMs)),
  ]);
}

const onIdle = (fn: () => void) => {
  if (typeof window !== "undefined" && "requestIdleCallback" in window) {
    window.requestIdleCallback(fn, { timeout: 1200 });
  } else {
    setTimeout(fn, 400);
  }
};

/**
 * Wordmark path data mapped with accurate bounding box dimensions for clip-path reveals.
 * Plus Jakarta Sans Black glyph outlines exported from Figma.
 */
const LETTER_DATA = [
  { d: "M13.6 132.15L48.88 27.85H77.72L113 132.15H89.34L82.34 110.87H44.12L37.12 132.15H13.6ZM50.14 91.97H76.32L66.24 42.69H60.36L50.14 91.97Z", x: 13.6, w: 99.4, evenodd: true },
  { d: "M123 132.15V27.85H144L178.089 73.0573L211.2 27.85H232.2V132.15H210.5V64.9402L179 105.55H176.2L144.7 63.4742V132.15H123Z", x: 123, w: 109.2, evenodd: false },
  { d: "M242.2 132.15L277.48 27.85H306.32L341.6 132.15H317.94L310.94 110.87H272.72L265.72 132.15H242.2ZM278.74 91.97H304.92L294.84 42.69H288.96L278.74 91.97Z", x: 242.2, w: 99.4, evenodd: true },
  { d: "M351.6 132.15V27.85H368.26L415.3 89.8252V27.85H437V132.15H420.2L373.3 68.7813V132.15H351.6Z", x: 351.6, w: 85.4, evenodd: false },
  { d: "M447 132.15L482.28 27.85H511.12L546.4 132.15H522.74L515.74 110.87H477.52L470.52 132.15H447ZM483.54 91.97H509.72L499.64 42.69H493.76L483.54 91.97Z", x: 447, w: 99.4, evenodd: true },
];

const STATUS_LINE_1 = "AMANA / OS";
const STATUS_LINE_2 = "INIT SEQUENCE";

export default function PreloaderV5() {
  const { t } = useTranslation();
  const uid = useId().replace(/:/g, ""); // unique clipPath ids (StrictMode / HMR safe)

  const [mounted, setMounted] = useState(() => {
    if (typeof window === "undefined") return false;
    // Never show marketing preloader on security-code, auth, or utility routes
    const path = window.location.pathname;
    if (
      path.startsWith("/security-code") ||
      path.startsWith("/login") ||
      path.startsWith("/signup") ||
      path.startsWith("/receipt") ||
      path.startsWith("/verify-donation")
    ) {
      safeSessionSet(SESSION_KEY, "1");
      return false;
    }
    if (safeSessionGet(SESSION_KEY)) return false;
    if (hasAuthToken()) {
      safeSessionSet(SESSION_KEY, "1");
      return false;
    }
    return true;
  });

  // ── Refs ──────────────────────────────────────────────────────────
  const rootRef = useRef<HTMLDivElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const ambientRef = useRef<HTMLDivElement>(null);
  const connectingRef = useRef<HTMLDivElement>(null);
  const connectingTextRef = useRef<HTMLSpanElement>(null);
  const readyTextRef = useRef<HTMLSpanElement>(null);

  // Corner bracket path refs (grey track + active for each)
  const cornerTLRef = useRef<SVGSVGElement>(null);
  const cornerBRRef = useRef<SVGSVGElement>(null);
  const greyTLRef = useRef<SVGPathElement>(null);
  const activeTLRef = useRef<SVGPathElement>(null);
  const greyBRRef = useRef<SVGPathElement>(null);
  const activeBRRef = useRef<SVGPathElement>(null);

  // Wordmark mask clip-path rects
  const maskRefs = useRef<(SVGRectElement | null)[]>([]);

  // Status typewriter refs
  const statusRef = useRef<HTMLDivElement>(null);
  const line1ContainerRef = useRef<HTMLDivElement>(null);
  const line2ContainerRef = useRef<HTMLDivElement>(null);

  // Wordmark SVG for scale animation
  const wordmarkSvgRef = useRef<SVGSVGElement>(null);

  // Latest-value refs: the intro effect depends on `mounted` only, so an unstable
  // coordinator/Lenis identity can never restart (or "flash back") a running sequence.
  const lenis = useLenis();
  const lenisRef = useRef(lenis);
  const coord = useAnimationCoordinator();
  const coordRef = useRef(coord);
  useIsoLayoutEffect(() => {
    lenisRef.current = lenis;
    coordRef.current = coord;
  });

  // Lenis arrives after the first render; stop it then without restarting the intro
  useEffect(() => {
    if (mounted && lenis) lenis.stop();
  }, [mounted, lenis]);

  useIsoLayoutEffect(() => {
    if (!mounted) return;

    const html = document.documentElement;
    const body = document.body;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const T = (s: number) => (reduced ? 0 : s); // timeline positions & staggers
    const dur = (s: number) => (reduced ? 0.01 : s); // anything that moves or draws
    const fade = (s: number) => (reduced ? 0.2 : s); // opacity only: gentle, never a hard cut

    // ── Scroll lock ───────────────────────────────────────────────
    // Reserve the scrollbar gutter while locked so the page doesn't reflow (Windows classic
    // scrollbars) when the lock lifts. `data-preloader` lets heavy loops (hero WebGL) idle.
    const prevOverflow = body.style.overflow;
    const prevGutter = html.style.getPropertyValue("scrollbar-gutter");
    html.style.setProperty("scrollbar-gutter", "stable");
    body.style.overflow = "hidden";
    html.dataset.preloader = "active";
    lenisRef.current?.stop();
    coordRef.current.claim(15000);

    let unlocked = false;
    const unlock = () => {
      if (unlocked) return;
      unlocked = true;
      body.style.overflow = prevOverflow;
      if (prevGutter) html.style.setProperty("scrollbar-gutter", prevGutter);
      else html.style.removeProperty("scrollbar-gutter");
      html.removeAttribute("data-preloader");
      lenisRef.current?.start();
    };

    let cancelled = false;
    let proceeded = false;
    let entryTl: gsap.core.Timeline | null = null;
    let idleTl: gsap.core.Timeline | null = null;
    let resolveTl: gsap.core.Timeline | null = null;
    let exitTl: gsap.core.Timeline | null = null;
    let pulseTween: gsap.core.Tween | null = null;
    let settleTimer: ReturnType<typeof setTimeout> | null = null;
    let minTimer: ReturnType<typeof setTimeout> | null = null;

    // The data & hero photography requests start now, not after fonts/entry setup.
    const statsPromise = loadStats();
    const imagesPromise = preloadHeroImages();

    // ── Gather DOM refs ───────────────────────────────────────────
    const masks = maskRefs.current.filter(Boolean) as SVGRectElement[];
    const greyBrackets = [greyTLRef.current, greyBRRef.current].filter(Boolean) as SVGPathElement[];
    const activeBrackets = [activeTLRef.current, activeBRRef.current].filter(Boolean) as SVGPathElement[];
    const allBracketPaths = [...greyBrackets, ...activeBrackets];
    const corners = [cornerTLRef.current, cornerBRRef.current];

    // ── Initial state — applied IMMEDIATELY before fontsGate so elements ──
    // are invisible from the very first paint. Without this, GSAP snaps them
    // to hidden only after the font gate resolves (up to 700ms later), causing
    // a visible flash of unstyled preloader content on cold loads.
    gsap.set(ambientRef.current, { opacity: 0, scale: reduced ? 1 : 0.94 });

    gsap.set(statusRef.current, {
      opacity: 0,
      filter: "blur(4px)",
      y: reduced ? 0 : 10,
    });

    masks.forEach((m) => {
      gsap.set(m, { attr: { width: 0 } });
    });

    allBracketPaths.forEach((p) => {
      gsap.set(p, { strokeDasharray: 100, strokeDashoffset: 100 });
    });

    gsap.set(corners, { opacity: 1 });

    gsap.set(wordmarkSvgRef.current, {
      scale: reduced ? 1 : 0.985,
      transformOrigin: "50% 50%",
    });

    gsap.set(connectingRef.current, { opacity: 0 });
    gsap.set(connectingTextRef.current, { opacity: 1, y: 0 });
    gsap.set(readyTextRef.current, { opacity: 0, y: 0 });

    // Reduced motion: the whole composition simply fades in. No drawing, no travel.
    if (reduced) gsap.set(shellRef.current, { opacity: 0 });

    const line1Chars = line1ContainerRef.current?.children;
    const line2Chars = line2ContainerRef.current?.children;
    if (line1Chars) gsap.set(line1Chars, { opacity: 0 });
    if (line2Chars) gsap.set(line2Chars, { opacity: 0 });

    // ── Teardown shared by finish + cleanup ───────────────────────
    const finish = () => {
      if (cancelled) return;
      unlock();
      safeSessionSet(SESSION_KEY, "1");
      setMounted(false);
      // Synthetic resize can freeze the main thread if fired synchronously while hero is animating.
      // We only fire it once the main thread is completely idle and hero has finished its entrance.
      onIdle(() => {
        setTimeout(() => {
          window.dispatchEvent(new Event("resize"));
        }, 1200);
      });
    };

    // ── startEntry: gated on fonts, but never for long ────────────
    const startEntry = () => {
      if (cancelled) return;

      entryTl = gsap.timeline({ defaults: { ease: "power2.out" } });

      if (reduced) {
        entryTl.to(shellRef.current, { opacity: 1, duration: 0.25, ease: "power1.out" }, 0);
      }

      // ── 1a: Corner brackets draw on ───────────────────────────
      entryTl.to(greyTLRef.current, { strokeDashoffset: 0, duration: dur(0.4) }, 0);
      entryTl.to(activeTLRef.current, { strokeDashoffset: 0, duration: dur(0.4) }, T(0.05));
      entryTl.to(greyBRRef.current, { strokeDashoffset: 0, duration: dur(0.4) }, T(0.15));
      entryTl.to(activeBRRef.current, { strokeDashoffset: 0, duration: dur(0.4) }, T(0.2));

      // ── 1b: Wordmark clip-path reveal ─────────────────────────
      entryTl.to(wordmarkSvgRef.current, {
        scale: 1,
        duration: dur(0.3),
        ease: "power2.inOut",
      }, 0);

      masks.forEach((mask, i) => {
        entryTl!.to(mask, {
          attr: { width: LETTER_DATA[i].w },
          duration: dur(0.6),
          ease: "power2.inOut",
        }, T(0.3 + i * 0.15));
      });

      // ── 1c: Status typewriter ─────────────────────────────────
      const typewriterStart = T(0.8);
      entryTl.to(statusRef.current, {
        opacity: 1,
        filter: "blur(0px)",
        y: 0,
        duration: fade(0.4),
        clearProps: "filter", // blur(0px) still forces a filter surface; drop it once settled
      }, typewriterStart);

      if (line1Chars && line1Chars.length > 0) {
        entryTl.to(line1Chars, {
          opacity: 1,
          duration: 0.01,
          stagger: dur(0.035),
        }, typewriterStart + T(0.1));
      }

      const line1End = typewriterStart + T(0.1 + STATUS_LINE_1.length * 0.035 + 0.15);
      if (line2Chars && line2Chars.length > 0) {
        entryTl.to(line2Chars, {
          opacity: 1,
          duration: 0.01,
          stagger: dur(0.035),
        }, line1End);
      }

      // ── 1d: Ambient glow ──────────────────────────────────────
      entryTl.to(ambientRef.current, {
        opacity: 1,
        scale: 1,
        duration: fade(0.9),
      }, T(1.1));

      // ── 1e: Connecting text fade in ───────────────────────────
      entryTl.to(connectingRef.current, {
        opacity: 0.6,
        duration: fade(0.4),
      }, T(1.4));

      // ── Readiness: min display time + data + hero imagery ───────
      const minDisplayTime = new Promise<void>((resolve) => {
        minTimer = setTimeout(resolve, reduced ? 10 : MIN_DISPLAY_MS);
      });

      const ready = Promise.all([minDisplayTime, statsPromise, imagesPromise]);
      let readyResult: [void, StatsResult, void] | null = null;
      ready.then((r) => { readyResult = r; });

      // ── Exit: dematerialisation ───────────────────────────────
      const startExit = (stats: HeroStats) => {
        if (cancelled) return;

        exitTl = gsap.timeline({ onComplete: finish });

        // Start the hero when the overlay is ~40% gone (root fade runs 0.25 → 0.95s).
        // The hero's own ≤350ms prep race lands the first headline motion right around there.
        exitTl.call(() => {
          html.removeAttribute("data-preloader");
          coordRef.current.triggerAnimations("reveal", stats);
        }, [], T(0.2));

        if (!reduced) {
          // Masks shrink back to 0 width (R→L wipe)
          const revMasks = [...masks].reverse();
          exitTl.to(revMasks, {
            attr: { width: 0 },
            duration: 0.4,
            stagger: 0.08,
            ease: "power2.in",
          }, 0);

          exitTl.to(wordmarkSvgRef.current, {
            y: -12,
            duration: 0.5,
            ease: "power3.in",
          }, 0);

          exitTl.to(
            [statusRef.current, cornerTLRef.current, cornerBRRef.current, connectingRef.current],
            { opacity: 0, y: -10, duration: 0.35, ease: "power2.in" },
            0.05
          );

          exitTl.to(ambientRef.current, {
            opacity: 0,
            duration: 0.4,
            ease: "power2.out",
          }, 0.1);
        }

        // Deliberately ease-in: the fade is cover for the hero's prep, so the page
        // shouldn't show through before the headline motion lands.
        exitTl.to(rootRef.current, {
          opacity: 0,
          duration: fade(0.7),
          ease: reduced ? "power1.out" : "power2.in",
        }, T(0.25));

        // Stop swallowing clicks once the overlay is mostly gone (the old `set` targeted the
        // root, but the shell is `pointer-events-auto`, so it never took effect).
        exitTl.set(shellRef.current, { pointerEvents: "none" }, T(0.7));
      };

      // ── Proceed (resolve beat → exit) ─────────────────────────
      const proceed = ({ stats, source }: StatsResult) => {
        if (cancelled || proceeded) return;
        proceeded = true;

        coordRef.current.setHeroStats(stats);
        try {
          // Only real data is cached; the hard-coded fallback must never masquerade as one.
          if (source === "network") {
            localStorage.setItem(
              STATS_CACHE_KEY,
              JSON.stringify({ data: stats, cachedAt: Date.now() })
            );
          }
          sessionStorage.setItem("amana_hero_stats_seen", "1");
        } catch {}

        // ── PHASE 3: Resolve beat ─────────────────────────────
        resolveTl = gsap.timeline();

        // Bring brackets home from wherever the idle loop left them (was a hard snap).
        resolveTl.to(allBracketPaths, {
          strokeDashoffset: 0,
          duration: dur(0.25),
          ease: "power2.out",
        }, 0);

        if (!reduced) {
          resolveTl.to(corners, { scale: 0.88, duration: 0.15, ease: "power2.out" }, 0);
          resolveTl.to(corners, { scale: 1, duration: 0.2, ease: "power3.out" }, 0.15);
        }

        // Status word: slip out, slip in. No display pop.
        resolveTl.to(connectingTextRef.current, {
          opacity: 0,
          y: reduced ? 0 : -4,
          duration: dur(0.1),
          ease: "power2.out",
        }, 0);
        resolveTl.fromTo(
          readyTextRef.current,
          { opacity: 0, y: reduced ? 0 : 4 },
          { opacity: 1, y: 0, duration: dur(0.18), ease: "power3.out" },
          dur(0.06)
        );

        resolveTl.call(() => startExit(stats), [], T(0.35));
      };

      // ── Entry onComplete: settle → idle or proceed ────────────
      entryTl.eventCallback("onComplete", () => {
        settleTimer = setTimeout(() => {
          if (cancelled) return;

          if (readyResult) {
            proceed(readyResult[1]);
            return;
          }

          // ── PHASE 2: Idle loop (skipped for reduced motion) ───
          if (!reduced) {
            idleTl = gsap.timeline({ repeat: -1, repeatDelay: 0.6 });

            idleTl.to(activeBrackets, {
              strokeDashoffset: 100,
              duration: 0.5,
              ease: "power2.inOut",
              stagger: 0.15,
            }, 0);
            idleTl.to(greyBrackets, {
              strokeDashoffset: 100,
              duration: 0.5,
              ease: "power2.inOut",
              stagger: 0.15,
            }, 0.1);

            idleTl.to(greyBrackets, {
              strokeDashoffset: 0,
              duration: 0.5,
              ease: "power2.inOut",
              stagger: 0.15,
            }, 1.2);
            idleTl.to(activeBrackets, {
              strokeDashoffset: 0,
              duration: 0.5,
              ease: "power2.inOut",
              stagger: 0.15,
            }, 1.3);

            pulseTween = gsap.to(connectingRef.current, {
              opacity: 1,
              duration: 0.8,
              ease: "power2.inOut",
              yoyo: true,
              repeat: -1,
            });
          }

          ready.then(([, result]) => {
            if (cancelled) return;
            idleTl?.kill();
            idleTl = null;
            pulseTween?.kill();
            pulseTween = null;
            proceed(result);
          });
        }, reduced ? 10 : 250);
      });
    };

    fontsGate(FONT_GATE_MS).then(startEntry);

    return () => {
      cancelled = true;
      if (settleTimer) clearTimeout(settleTimer);
      if (minTimer) clearTimeout(minTimer);
      entryTl?.kill();
      idleTl?.kill();
      pulseTween?.kill();
      resolveTl?.kill();
      exitTl?.kill();
      unlock();
    };
  }, [mounted]);

  if (!mounted) return null;

  return (
    <div
      ref={rootRef}
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-[100] flex items-center justify-center pointer-events-none overflow-hidden bg-background"
      style={{ contain: "layout paint style" }}
    >
      <span className="sr-only">{t("preloader.loading", "Loading Amana")}</span>

      <div
        ref={shellRef}
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-auto flex items-center justify-center"
      >
        {/* Ambient glow: a faint primary bloom behind the wordmark. Opacity/transform only. */}
        <div
          ref={ambientRef}
          className="absolute rounded-full pointer-events-none"
          style={{
            width: "70vmin",
            height: "70vmin",
            background: "radial-gradient(closest-side, hsl(var(--primary) / 0.1), transparent)",
            opacity: 0,
            willChange: "opacity, transform",
          }}
        />

        {/* ── Corner TL: doubled paths (Nike mechanism) ──────────── */}
        <svg
          ref={cornerTLRef}
          className="absolute will-change-transform"
          style={{
            top: "calc(2rem + env(safe-area-inset-top, 0px))",
            left: "calc(2rem + env(safe-area-inset-left, 0px))",
          }}
          width="22"
          height="22"
          viewBox="0 0 28 28"
          aria-hidden="true"
        >
          <path
            ref={greyTLRef}
            d="M 0 28 L 0 0 L 28 0"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            strokeLinecap="square"
            pathLength={100}
            className="text-foreground/15"
          />
          <path
            ref={activeTLRef}
            d="M 0 28 L 0 0 L 28 0"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="square"
            pathLength={100}
            className="text-primary"
          />
        </svg>

        {/* ── Corner BR: doubled paths (Nike mechanism) ──────────── */}
        <svg
          ref={cornerBRRef}
          className="absolute will-change-transform"
          style={{
            bottom: "calc(2rem + env(safe-area-inset-bottom, 0px))",
            right: "calc(2rem + env(safe-area-inset-right, 0px))",
          }}
          width="22"
          height="22"
          viewBox="0 0 28 28"
          aria-hidden="true"
        >
          <path
            ref={greyBRRef}
            d="M 28 0 L 28 28 L 0 28"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            strokeLinecap="square"
            pathLength={100}
            className="text-foreground/15"
          />
          <path
            ref={activeBRRef}
            d="M 28 0 L 28 28 L 0 28"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="square"
            pathLength={100}
            className="text-primary"
          />
        </svg>

        {/* ── Status readout: typewriter chars ────────────────────── */}
        <div
          ref={statusRef}
          className="absolute text-right"
          style={{
            top: "calc(2rem + env(safe-area-inset-top, 0px))",
            right: "calc(2rem + env(safe-area-inset-right, 0px))",
          }}
        >
          <div
            ref={line1ContainerRef}
            className="font-mono text-[9px] uppercase tracking-[0.3em] text-foreground/70"
          >
            {STATUS_LINE_1.split("").map((char, i) => (
              <span key={i} className="inline-block" style={{ minWidth: char === " " ? "0.35em" : undefined }}>
                {char === " " ? "\u00A0" : char}
              </span>
            ))}
          </div>
          <div
            ref={line2ContainerRef}
            className="font-mono text-[9px] uppercase tracking-[0.2em] text-foreground/50 mt-1"
          >
            {STATUS_LINE_2.split("").map((char, i) => (
              <span key={i} className="inline-block" style={{ minWidth: char === " " ? "0.35em" : undefined }}>
                {char === " " ? "\u00A0" : char}
              </span>
            ))}
          </div>
        </div>

        {/* ── Wordmark: Clip-path rect mask reveal ─────── */}
        <div className="relative z-10 flex flex-col items-center px-6">
          <svg
            ref={wordmarkSvgRef}
            className="w-[85vw] max-w-[560px] h-auto will-change-transform"
            viewBox="0 0 560 160"
            aria-hidden="true"
          >
            <defs>
              {LETTER_DATA.map((letter, i) => (
                <clipPath id={`clip-${uid}-${i}`} key={`clip-${i}`}>
                  <rect
                    ref={(el) => { maskRefs.current[i] = el; }}
                    x={letter.x}
                    y="27.85"
                    width="0"
                    height="104.3"
                  />
                </clipPath>
              ))}
            </defs>

            {LETTER_DATA.map((letter, i) => (
              <path
                key={i}
                d={letter.d}
                clipPath={`url(#clip-${uid}-${i})`}
                fillRule={letter.evenodd ? "evenodd" : "nonzero"}
                clipRule={letter.evenodd ? "evenodd" : "nonzero"}
                fill="currentColor"
                className="text-foreground"
              />
            ))}
          </svg>

          {/* Status line below wordmark. The two words share one grid cell, so swapping
              them never changes the layout; pl compensates the trailing letter-spacing. */}
          <div
            ref={connectingRef}
            className="mt-4 grid place-items-center pl-[0.25em] font-mono text-[10px] uppercase tracking-[0.25em] text-primary/60"
          >
            <span ref={connectingTextRef} style={{ gridArea: "1 / 1" }}>
              {t("preloader.connecting", "Connecting...")}
            </span>
            <span ref={readyTextRef} className="text-primary" style={{ gridArea: "1 / 1", opacity: 0 }}>
              {t("preloader.ready", "READY")}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}