import React, { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { TibebEmblem } from "@/components/auth/TibebEmblem";
import { playFadeTransition } from "@/components/ViewTransition";
import { useAnimationCoordinator } from "@/components/AnimationCoordinator";
import { useHaptics } from "@/hooks/use-haptics";

export type AuthStage = "login" | "signup" | "forgot" | "otp";

export interface StageConfig {
  badge: string;
  caption: string;
  image: string;
  bgGradient: string; // backwards compatibility alias for dark gradient
  bgGradientDark: string;
  bgGradientLight: string;
  glowColor: string; // backwards compatibility alias for dark glow
  glowColorDark: string;
  glowColorLight: string;
  borderColor: string;
  accentColor: string;
}

export const STAGE_CONFIGS: Record<AuthStage, StageConfig> = {
  login: {
    badge: "Direct Aid · 100% Transparent",
    caption: "Every contribution reaches verified families in need with dignity.",
    image: "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/auth/1618005182384-a83a8bd57fbe-XJGe8TN1j7SYyaPRpRxXQRblcWxmJ7.jpg",
    // Light mode: luminous serene lavender & soft cyan aura
    bgGradientLight: "radial-gradient(ellipse 90% 85% at 50% 45%, #FBF8FF 0%, #F5F0FF 45%, #ECE7F8 100%)",
    // Dark mode: velvet obsidian violet, matching the purple dunes and cyan tide
    bgGradientDark: "radial-gradient(ellipse 90% 90% at 50% 50%, #1a0b2e 0%, #0d0517 55%, #05020a 100%)",
    bgGradient: "radial-gradient(ellipse 90% 90% at 50% 50%, #1a0b2e 0%, #0d0517 55%, #05020a 100%)",
    glowColorLight: "radial-gradient(circle, rgba(168, 85, 247, 0.20) 0%, rgba(6, 182, 212, 0.12) 50%, transparent 70%)",
    glowColorDark: "radial-gradient(circle, rgba(168, 85, 247, 0.42) 0%, rgba(6, 182, 212, 0.18) 50%, transparent 70%)",
    glowColor: "radial-gradient(circle, rgba(168, 85, 247, 0.42) 0%, rgba(6, 182, 212, 0.18) 50%, transparent 70%)",
    borderColor: "rgba(168, 85, 247, 0.32)",
    accentColor: "#c084fc",
  },
  signup: {
    badge: "Genesis & Community Growth",
    caption: "Join an open network of verified donors creating lasting, direct impact.",
    image: "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/auth/1633167606207-d840b5070fc2-kWBHhrTESnZwnUwhkAySsL9rWszPhv.jpg",
    // Light mode: warm ivory & champagne ambient light
    bgGradientLight: "radial-gradient(ellipse 90% 85% at 50% 45%, #FFFDF7 0%, #FEF9EE 45%, #F6EFE0 100%)",
    // Dark mode: warm golden obsidian, matching the golden starlight helix
    bgGradientDark: "radial-gradient(ellipse 90% 90% at 50% 50%, #2a1804 0%, #150a01 55%, #080300 100%)",
    bgGradient: "radial-gradient(ellipse 90% 90% at 50% 50%, #2a1804 0%, #150a01 55%, #080300 100%)",
    glowColorLight: "radial-gradient(circle, rgba(245, 158, 11, 0.22) 0%, rgba(251, 191, 36, 0.12) 50%, transparent 70%)",
    glowColorDark: "radial-gradient(circle, rgba(245, 158, 11, 0.45) 0%, rgba(251, 191, 36, 0.15) 50%, transparent 70%)",
    glowColor: "radial-gradient(circle, rgba(245, 158, 11, 0.45) 0%, rgba(251, 191, 36, 0.15) 50%, transparent 70%)",
    borderColor: "rgba(245, 158, 11, 0.30)",
    accentColor: "#fbbf24",
  },
  forgot: {
    badge: "Wayfinding & Illumination",
    caption: "Secure recovery so you never lose connection to your giving journey.",
    image: "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/auth/1634017839464-5c339ebe3cb4-PYDXMOqloc0zNNSJ48dqiGV7LzNFu7.jpg",
    // Light mode: airy crystalline azure & sapphire mist
    bgGradientLight: "radial-gradient(ellipse 90% 85% at 50% 45%, #F8FAFF 0%, #EDF4FF 45%, #E2EDFC 100%)",
    // Dark mode: deep midnight sapphire, matching the cyan and sapphire wave ripple
    bgGradientDark: "radial-gradient(ellipse 90% 90% at 50% 50%, #071f38 0%, #031020 55%, #01060e 100%)",
    bgGradient: "radial-gradient(ellipse 90% 90% at 50% 50%, #071f38 0%, #031020 55%, #01060e 100%)",
    glowColorLight: "radial-gradient(circle, rgba(6, 182, 212, 0.20) 0%, rgba(37, 99, 235, 0.12) 50%, transparent 70%)",
    glowColorDark: "radial-gradient(circle, rgba(6, 182, 212, 0.42) 0%, rgba(37, 99, 235, 0.20) 50%, transparent 70%)",
    glowColor: "radial-gradient(circle, rgba(6, 182, 212, 0.42) 0%, rgba(37, 99, 235, 0.20) 50%, transparent 70%)",
    borderColor: "rgba(6, 182, 212, 0.30)",
    accentColor: "#38bdf8",
  },
  otp: {
    badge: "Sacred Trust & Security",
    caption: "Cryptographic verification safeguarding every donor and family.",
    image: "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/auth/1618005198919-d3d4b5a92ead-TKzJsnmToeTUvGbsDbqrM5wadPPost.jpg",
    // Light mode: pearlescent iris & soft lilac canvas
    bgGradientLight: "radial-gradient(ellipse 90% 85% at 50% 45%, #FAF8FF 0%, #F3EFFE 45%, #E9E4F5 100%)",
    // Dark mode: pearlescent iris obsidian, matching the iridescent pastel lilac orb
    bgGradientDark: "radial-gradient(ellipse 90% 90% at 50% 50%, #1c1533 0%, #0d0a1b 55%, #05040d 100%)",
    bgGradient: "radial-gradient(ellipse 90% 90% at 50% 50%, #1c1533 0%, #0d0a1b 55%, #05040d 100%)",
    glowColorLight: "radial-gradient(circle, rgba(167, 139, 250, 0.20) 0%, rgba(147, 197, 253, 0.12) 50%, transparent 70%)",
    glowColorDark: "radial-gradient(circle, rgba(167, 139, 250, 0.38) 0%, rgba(147, 197, 253, 0.18) 50%, transparent 70%)",
    glowColor: "radial-gradient(circle, rgba(167, 139, 250, 0.38) 0%, rgba(147, 197, 253, 0.18) 50%, transparent 70%)",
    borderColor: "rgba(167, 139, 250, 0.28)",
    accentColor: "#e9d5ff",
  },
};

// Global cache to preload high-res abstract artwork immediately
if (typeof window !== "undefined") {
  Object.values(STAGE_CONFIGS).forEach((cfg) => {
    const img = new Image();
    img.src = cfg.image;
  });
}

interface AuthShellProps {
  children: React.ReactNode;
  stage?: AuthStage;
  activePage?: "login" | "signup";
  /** Callback when the Amana logo/emblem is tapped — used as the "go home" action */
  onLogoClick?: () => void;
}

/**
 * Editorial Neo-Design Auth Shell
 * Strict 100vh / 100svh viewport fit, zero vertical scrolling.
 * - Dynamic stage imagery & matching outer ambient gradient in BOTH Light and Dark modes.
 * - Sourced abstract fine art (zero random stock people, zero model-authored vector blobs).
 * - Two-layer GPU blur-bridge crossfade (Awwwards 60fps standard).
 * - Authentic Amana brand lockup in top-left (TibebEmblem + Wordmark + Tagline).
 */
export const AuthShell: React.FC<AuthShellProps> = ({
  children,
  stage = "login",
  activePage,
  onLogoClick,
}) => {
  const navigate = useNavigate();
  const { unclaim } = useAnimationCoordinator();
  const haptics = useHaptics();

  // Physical press-and-rebound interaction state
  const [isPressed, setIsPressed] = useState(false);
  const isNavigatingRef = useRef(false);

  const handleLogoClick = () => {
    if (isNavigatingRef.current) return;
    isNavigatingRef.current = true;

    haptics.light();
    // Phase 1: Compress down (90ms)
    setIsPressed(true);

    // Phase 2: Spring/rebound back to original proportion (100ms later)
    setTimeout(() => {
      setIsPressed(false);

      // Phase 3: Transition out once rebound has visibly completed
      setTimeout(() => {
        if (typeof onLogoClick === "function") {
          onLogoClick();
        } else {
          unclaim();
          void playFadeTransition(() => {
            navigate("/");
          });
        }
        isNavigatingRef.current = false;
      }, 140);
    }, 100);
  };

  const currentStage: AuthStage = stage || (activePage === "signup" ? "signup" : "login");
  const targetConfig = STAGE_CONFIGS[currentStage];

  // Live Dark Mode Observer (zero React lag on theme switch)
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof document !== "undefined") {
      return document.documentElement.classList.contains("dark");
    }
    return false;
  });

  useEffect(() => {
    if (typeof document === "undefined") return;

    const checkDark = () => {
      setIsDark(document.documentElement.classList.contains("dark"));
    };
    checkDark();

    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.attributeName === "class") {
          checkDark();
        }
      }
    });

    observer.observe(document.documentElement, { attributes: true });
    return () => observer.disconnect();
  }, []);

  // Emil Kowalski Design Eng: Dual-Layer Blur-Bridge Crossfade
  const [activeConfig, setActiveConfig] = useState<StageConfig>(targetConfig);
  const [outgoingConfig, setOutgoingConfig] = useState<StageConfig | null>(null);
  const [isCrossfading, setIsCrossfading] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (targetConfig.image !== activeConfig.image) {
      if (timerRef.current) clearTimeout(timerRef.current);

      // Current becomes outgoing, target becomes incoming
      setOutgoingConfig(activeConfig);
      setActiveConfig(targetConfig);
      setIsCrossfading(true);

      timerRef.current = setTimeout(() => {
        setOutgoingConfig(null);
        setIsCrossfading(false);
      }, 350);
    }
  }, [targetConfig, activeConfig]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const currentBgGradient = isDark ? activeConfig.bgGradientDark : activeConfig.bgGradientLight;
  const currentGlowColor = isDark ? activeConfig.glowColorDark : activeConfig.glowColorLight;

  return (
    <div
      className="h-screen h-svh max-h-screen w-full flex items-center justify-center p-3 sm:p-5 md:p-6 lg:p-8 xl:p-10 overflow-hidden select-none relative transition-all duration-700 ease-[cubic-bezier(0.23,1,0.32,1)]"
      style={{ background: currentBgGradient }}
    >
      {/* Dynamic Ambient Glow Aura Matching Stage Palette */}
      <div
        className="pointer-events-none absolute w-[700px] h-[700px] rounded-full blur-[160px] opacity-60 dark:opacity-35 transition-all duration-700 ease-[cubic-bezier(0.23,1,0.32,1)]"
        style={{ background: currentGlowColor }}
      />

      {/* Master Floating Rounded Card Container (Enlarged for Desktop, strictly bounded by viewport, uncolored neutral border) */}
      <div
        className="relative w-full max-w-[1060px] lg:max-w-[1140px] xl:max-w-[1220px] h-[min(680px,92vh)] bg-white dark:bg-[#0E1317] rounded-[32px] sm:rounded-[36px] shadow-[0_20px_60px_rgba(15,23,42,0.08)] dark:shadow-[0_30px_90px_rgba(0,0,0,0.65)] border border-neutral-200/90 dark:border-white/[0.08] p-3.5 sm:p-5 lg:p-6 grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-8 xl:gap-10 items-stretch overflow-hidden transition-all duration-700 ease-[cubic-bezier(0.23,1,0.32,1)]"
      >
        {/* ── Left Column: Inner Rounded Fine Art Showcase ─────────── */}
        <div className="hidden md:relative md:flex md:flex-col justify-between rounded-[24px] sm:rounded-[28px] overflow-hidden h-full min-h-[460px] bg-neutral-950 relative select-none">
          {/* Dual-layer stacked images for authentic 60fps blur-bridge crossfade */}
          {outgoingConfig && (
            <img
              src={outgoingConfig.image}
              alt={outgoingConfig.badge}
              loading="eager"
              className="absolute inset-0 w-full h-full object-cover object-center filter brightness-[0.88] contrast-[1.08] saturate-[1.05] transition-all duration-350 ease-out opacity-40 blur-[4px] scale-[1.03] z-10"
            />
          )}

          <img
            src={activeConfig.image}
            alt={activeConfig.badge}
            loading="eager"
            className={`absolute inset-0 w-full h-full object-cover object-center filter brightness-[0.88] contrast-[1.08] saturate-[1.05] transition-all duration-350 ease-out z-20 ${
              isCrossfading ? "opacity-100 blur-0 scale-100 animate-in fade-in-40 duration-350" : "opacity-100 blur-0 scale-100"
            }`}
          />

          {/* Cinematic Dark Gradient Vignettes for Brand & Caption Legibility */}
          <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-black/60 via-transparent to-black/75 z-25" />

          {/* Authentic Amana Brand Lockup at Top-Left of Art Card — interactive home badge */}
          <button
            type="button"
            onClick={handleLogoClick}
            style={{
              transform: isPressed ? "scale(0.94)" : "scale(1)",
              transition: isPressed
                ? "transform 90ms cubic-bezier(0.4, 0, 1, 1)"
                : "transform 140ms cubic-bezier(0.23, 1, 0.32, 1)",
            }}
            className="absolute top-6 left-6 sm:left-8 z-30 flex items-center gap-3 px-3.5 py-2 -ml-2 -mt-1 rounded-2xl bg-white/[0.08] hover:bg-white/[0.14] active:bg-white/[0.22] border border-white/[0.12] hover:border-white/[0.24] shadow-[0_4px_16px_rgba(0,0,0,0.25)] backdrop-blur-md text-left cursor-pointer group select-none"
            aria-label="Amana Home"
          >
            <div className="w-9 h-9 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center shadow-md text-white">
              <TibebEmblem className="w-5 h-5 text-white" />
            </div>
            <div className="flex flex-col text-white">
              <span className="font-display font-extrabold text-base tracking-tight leading-none drop-shadow-sm">
                Amana
              </span>
              <span className="text-[9px] tracking-[0.16em] uppercase text-white/70 font-medium mt-1 leading-none">
                Addis Ababa · Direct Aid
              </span>
            </div>
          </button>

          {/* Fine Art Symbolic Caption at Bottom of Art Card */}
          <div className="absolute bottom-6 left-6 sm:left-8 right-6 z-30 text-white transition-opacity duration-300">
            <span
              className="text-[10px] uppercase tracking-widest font-mono font-medium block mb-1 drop-shadow-sm transition-colors duration-300"
              style={{ color: activeConfig.accentColor }}
            >
              {activeConfig.badge}
            </span>
            <p className="text-sm sm:text-base font-medium text-white/95 leading-snug drop-shadow-md max-w-sm transition-opacity duration-300">
              {activeConfig.caption}
            </p>
          </div>
        </div>

        {/* ── Right Column: Clean, Airy Form Stage ──────────── */}
        <div className="flex-1 h-full flex flex-col justify-center px-2 sm:px-4 lg:px-8 overflow-hidden relative">
          {/* Mobile Editorial Hero Art Banner (Compact, zero vertical scroll, fills the visual emptiness on small viewports) */}
          <div className="md:hidden w-full h-16 sm:h-20 rounded-2xl overflow-hidden relative mb-2 sm:mb-2.5 flex-shrink-0 bg-neutral-950 shadow-md">
            {outgoingConfig && (
              <img
                src={outgoingConfig.image}
                alt={outgoingConfig.badge}
                loading="eager"
                className="absolute inset-0 w-full h-full object-cover object-center filter brightness-[0.88] contrast-[1.08] saturate-[1.05] transition-all duration-350 ease-out opacity-40 blur-[4px] scale-[1.03] z-10"
              />
            )}
            <img
              src={activeConfig.image}
              alt={activeConfig.badge}
              loading="eager"
              className={`absolute inset-0 w-full h-full object-cover object-center filter brightness-[0.88] contrast-[1.08] saturate-[1.05] transition-all duration-350 ease-out z-20 ${
                isCrossfading ? "opacity-100 blur-0 scale-100" : "opacity-100 blur-0 scale-100"
              }`}
            />
            {/* Cinematic Gradient Vignette */}
            <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-black/80 via-black/30 to-black/30 z-25" />

            {/* Mobile Brand Lockup + Stage Tag */}
            <div className="absolute inset-0 px-3 py-2 flex items-center justify-between z-30 text-white">
              <button
                type="button"
                onClick={handleLogoClick}
                style={{
                  transform: isPressed ? "scale(0.93)" : "scale(1)",
                  transition: isPressed
                    ? "transform 90ms cubic-bezier(0.4, 0, 1, 1)"
                    : "transform 140ms cubic-bezier(0.23, 1, 0.32, 1)",
                }}
                className="flex items-center gap-2 px-2.5 py-1.5 -ml-1 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] active:bg-white/[0.22] border border-white/[0.12] hover:border-white/[0.24] shadow-[0_2px_8px_rgba(0,0,0,0.2)] backdrop-blur-md text-left cursor-pointer group select-none"
                aria-label="Amana Home"
              >
                <div className="w-6 h-6 rounded-lg bg-white/15 border border-white/20 flex items-center justify-center shadow-sm text-white">
                  <TibebEmblem className="w-3.5 h-3.5 text-white" />
                </div>
                <div className="flex flex-col">
                  <span className="font-display font-extrabold text-xs tracking-tight text-white leading-none">
                    Amana
                  </span>
                  <span className="text-[8px] tracking-wider uppercase text-white/70 font-medium mt-0.5 leading-none">
                    Direct Aid
                  </span>
                </div>
              </button>

              <span
                className="text-[9px] uppercase tracking-wider font-mono font-medium px-2 py-0.5 rounded-full bg-black/50 backdrop-blur-md border border-white/10"
                style={{ color: activeConfig.accentColor }}
              >
                {activeConfig.badge.split("·")[0].trim()}
              </span>
            </div>
          </div>

          {/* Form Content Stage */}
          <div className="w-full flex-1 flex flex-col justify-center overflow-hidden">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};
