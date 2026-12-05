/**
 * ═══════════════════════════════════════════════════════════════════════════
 * NavbarHUD — Floating Architectural HUD Navigation
 * ───────────────────────────────────────────────────────────────────────────
 * Awwwards SOTD-grade navigation for the v2 landing page.
 *
 * Architecture:
 *  ┌──────────────────────────────────────────────────────────────────────┐
 *  │  [AMANA]                                  [STATUS] [MENU] [DONATE]  │
 *  └──────────────────────────────────────────────────────────────────────┘
 *
 * Features:
 *  • Floating glass-obsidian bar with hairline borders
 *  • Full-screen obsidian overlay menu with staggered GSAP reveals
 *  • Monospaced telemetry status pill (live / operational)
 *  • Magnetic hover effects on CTAs
 *  • Hide-on-scroll-down, reveal-on-scroll-up with GSAP
 *  • gsap.matchMedia() for mobile/desktop parity
 *  • Proper gsap.context() cleanup
 *
 * This is a NEW file — does NOT touch the existing Navbar.tsx.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import {
  useState,
  useEffect,
  useRef,
  useCallback,
  memo,
  type CSSProperties,
} from "react";
import { Link } from "react-router-dom";
import { TransitionLink } from "@/components/ViewTransition";
import { useGSAP } from "@gsap/react";
import { useLenis } from "lenis/react";
import { gsap, ScrollTrigger, EASE_REVEAL, DURATION, STAGGER } from "@/lib/gsap-setup";

/* ── Types ─────────────────────────────────────────────────────────────── */

interface NavLink {
  id: string;
  label: string;
  to: string;
  description: string;
}

/* ── Data ──────────────────────────────────────────────────────────────── */

const NAV_LINKS: NavLink[] = [
  { id: "01", label: "Direct Aid", to: "/v2", description: "Direct humanitarian delivery in Addis Ababa" },
  { id: "02", label: "Live Missions", to: "/events2", description: "Active food, medicine & shelter deployments" },
  { id: "03", label: "Our Protocol", to: "/about2", description: "100% direct delivery & radical transparency" },
  { id: "04", label: "Field Team", to: "/contact2", description: "Connect with our local coordinators" },
];

/* ── Shared Styles ─────────────────────────────────────────────────────── */

const HUD_HEIGHT = "3.75rem"; // 60px
const HUD_INSET = "var(--aww-space-4)"; // 16px from edges

const barStyle: CSSProperties = {
  position: "fixed",
  top: HUD_INSET,
  left: HUD_INSET,
  right: HUD_INSET,
  height: HUD_HEIGHT,
  zIndex: 500,
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  paddingInline: "var(--aww-space-6)",
  background: "rgba(17, 16, 15, 0.82)",
  backdropFilter: "blur(24px) saturate(1.4)",
  WebkitBackdropFilter: "blur(24px) saturate(1.4)",
  border: "1px solid var(--aww-border-hairline)",
  borderRadius: "var(--aww-radius-full)",
  willChange: "transform, opacity",
  transition: "background 0.4s ease, border-color 0.4s ease",
};

/* ── Status Pill ───────────────────────────────────────────────────────── */

const StatusPill = memo(function StatusPill() {
  return (
    <div
      className="hidden md:flex items-center gap-2.5 px-3 py-1 rounded-full"
      style={{
        background: "rgba(245, 242, 236, 0.04)",
        border: "1px solid var(--aww-border-hairline)",
        fontSize: "var(--aww-text-xs)",
        color: "var(--aww-text-secondary)",
        letterSpacing: "var(--aww-tracking-wider)",
        textTransform: "uppercase",
        fontFamily: "var(--aww-font-mono)",
      }}
    >
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: "50%",
          background: "var(--aww-accent-bright)",
          boxShadow: "0 0 8px var(--aww-accent-glow-strong)",
        }}
      />
      <span>Addis Ababa · Direct Dispatch Active</span>
    </div>
  );
});

/* ── Menu Icon (Hamburger ↔ X) ─────────────────────────────────────────── */

const MenuIcon = memo(function MenuIcon({ isOpen }: { isOpen: boolean }) {
  const topRef = useRef<HTMLSpanElement>(null);
  const botRef = useRef<HTMLSpanElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  useGSAP(() => {
    if (!topRef.current || !botRef.current) return;
    tlRef.current = gsap
      .timeline({ paused: true })
      .to(topRef.current, {
        y: 4,
        rotate: 45,
        duration: 0.5,
        ease: "back.out(1.7)",
        force3D: true,
      }, 0)
      .to(botRef.current, {
        y: -4,
        rotate: -45,
        duration: 0.5,
        ease: "back.out(1.7)",
        force3D: true,
      }, 0);
  });

  useEffect(() => {
    if (!tlRef.current) return;
    isOpen ? tlRef.current.play() : tlRef.current.reverse();
  }, [isOpen]);

  const lineStyle: CSSProperties = {
    display: "block",
    width: 20,
    height: 1.5,
    borderRadius: 2,
    background: "var(--aww-text-primary)",
    transformOrigin: "center",
  };

  return (
    <span
      className="flex flex-col items-center justify-center gap-[6px]"
      style={{ width: 20, height: 20 }}
    >
      <span ref={topRef} style={lineStyle} />
      <span ref={botRef} style={lineStyle} />
    </span>
  );
});

/* ── Magnetic Button Wrapper ───────────────────────────────────────────── */

function MagneticWrap({
  children,
  strength = 0.3,
  className = "",
}: {
  children: React.ReactNode;
  strength?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  const onMove = useCallback(
    (e: React.MouseEvent) => {
      if (!ref.current || window.matchMedia("(max-width: 767px)").matches) return;
      const rect = ref.current.getBoundingClientRect();
      const x = (e.clientX - rect.left - rect.width / 2) * strength;
      const y = (e.clientY - rect.top - rect.height / 2) * strength;
      gsap.to(ref.current, { x, y, duration: 0.4, ease: "power3.out" });
    },
    [strength]
  );

  const onLeave = useCallback(() => {
    if (!ref.current) return;
    gsap.to(ref.current, { x: 0, y: 0, duration: 0.6, ease: "elastic.out(1, 0.4)" });
  }, []);

  return (
    <div
      ref={ref}
      className={className}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={{ willChange: "transform" }}
    >
      {children}
    </div>
  );
}

/* ── Full-Screen Overlay Menu ──────────────────────────────────────────── */

function OverlayMenu({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const lenis = useLenis();

  // Build GSAP timeline
  useGSAP(
    () => {
      if (!overlayRef.current) return;
      const ctx = gsap.context(() => {
        tlRef.current = gsap
          .timeline({ paused: true })
          // Overlay wipe
          .to(overlayRef.current, {
            clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
            duration: 0.9,
            ease: "expo.inOut",
            force3D: true,
          })
          // Stagger link reveals
          .from(
            ".hud-menu-link",
            {
              y: 80,
              opacity: 0,
              rotateX: -15,
              duration: DURATION.normal,
              stagger: STAGGER.dramatic,
              ease: EASE_REVEAL,
              force3D: true,
            },
            "-=0.45"
          )
          // Footer elements
          .from(
            ".hud-menu-footer > *",
            {
              y: 30,
              opacity: 0,
              duration: 0.6,
              stagger: STAGGER.fast,
              ease: "power3.out",
              force3D: true,
            },
            "-=0.5"
          );
      }, overlayRef);

      return () => ctx.revert();
    },
    { scope: overlayRef }
  );

  // Play/reverse on open/close
  useEffect(() => {
    if (!tlRef.current) return;
    isOpen ? tlRef.current.play() : tlRef.current.reverse();
  }, [isOpen]);

  // Lock body scroll + pause Lenis
  useEffect(() => {
    if (isOpen) {
      lenis?.stop();
      document.documentElement.style.overflow = "hidden";
      document.body.style.overflow = "hidden";
      document.body.style.touchAction = "none";
    } else {
      lenis?.start();
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
      document.body.style.touchAction = "";
    }
    return () => {
      lenis?.start();
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
      document.body.style.touchAction = "";
    };
  }, [isOpen, lenis]);

  return (
    <div
      ref={overlayRef}
      data-lenis-prevent="true"
      className={isOpen ? "pointer-events-auto" : "pointer-events-none"}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 490,
        background: "var(--aww-bg-void)",
        clipPath: "polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)",
        willChange: "clip-path",
        transform: "translateZ(0)",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Nav links — centered */}
      <div
        className="flex-1 flex flex-col justify-center"
        style={{
          paddingInline: "var(--aww-section-px)",
          paddingTop: "calc(3.5rem + var(--aww-space-16))",
          gap: "var(--aww-space-2)",
        }}
      >
        {NAV_LINKS.map((link, i) => (
          <Link
            key={link.id}
            to={link.to}
            onClick={onClose}
            className="hud-menu-link group"
            style={{
              display: "flex",
              alignItems: "baseline",
              gap: "var(--aww-space-6)",
              paddingBlock: "var(--aww-space-4)",
              borderBottom: "1px solid var(--aww-border-hairline)",
              textDecoration: "none",
              backfaceVisibility: "hidden",
              transform: "translateZ(0)",
            }}
          >
            {/* Number */}
            <span
              className="aww-mono"
              style={{
                fontSize: "var(--aww-text-sm)",
                color: "var(--aww-text-ghost)",
                minWidth: "2.5rem",
                transition: "color 0.3s ease",
              }}
            >
              {link.id}
            </span>

            {/* Label */}
            <span
              style={{
                fontFamily: "var(--aww-font-display)",
                fontSize: "clamp(2.5rem, 1rem + 5vw, 5.5rem)",
                fontWeight: 700,
                lineHeight: "var(--aww-leading-tight)",
                letterSpacing: "var(--aww-tracking-tight)",
                color: "var(--aww-text-primary)",
                textTransform: "uppercase",
                transition: "color 0.3s ease",
              }}
            >
              <span className="group-hover:aww-text-gradient" style={{
                transition: "inherit",
              }}>
                {link.label}
              </span>
            </span>

            {/* Description — desktop only */}
            <span
              className="hidden lg:inline-block aww-mono"
              style={{
                fontSize: "var(--aww-text-xs)",
                color: "var(--aww-text-ghost)",
                marginLeft: "auto",
                letterSpacing: "var(--aww-tracking-wider)",
                textTransform: "uppercase",
                opacity: 0.6,
                transition: "opacity 0.3s ease",
              }}
            >
              {link.description}
            </span>
          </Link>
        ))}
      </div>

      {/* Footer */}
      <div
        className="hud-menu-footer"
        style={{
          paddingInline: "var(--aww-section-px)",
          paddingBottom: "calc(var(--aww-space-8) + env(safe-area-inset-bottom, 0px))",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderTop: "1px solid var(--aww-border-hairline)",
          paddingTop: "var(--aww-space-6)",
        }}
      >
        <div className="flex items-center gap-6">
          <span
            className="aww-mono"
            style={{
              fontSize: "var(--aww-text-xs)",
              color: "var(--aww-text-ghost)",
              letterSpacing: "var(--aww-tracking-wider)",
              textTransform: "uppercase",
            }}
          >
            Addis Ababa, Ethiopia
          </span>
          <span
            className="aww-mono hidden sm:inline"
            style={{
              fontSize: "var(--aww-text-xs)",
              color: "var(--aww-text-ghost)",
              letterSpacing: "var(--aww-tracking-wider)",
              textTransform: "uppercase",
            }}
          >
            9°N · 38°E
          </span>
        </div>

        <TransitionLink
          to="/dashboard"
          onClick={onClose}
          className="group flex items-center gap-2"
          style={{ textDecoration: "none" }}
        >
          <span
            className="aww-mono"
            style={{
              fontSize: "var(--aww-text-xs)",
              color: "var(--aww-text-tertiary)",
              letterSpacing: "var(--aww-tracking-wider)",
              textTransform: "uppercase",
              transition: "color 0.3s ease",
            }}
          >
            Admin
          </span>
          <svg
            width="14"
            height="14"
            viewBox="0 0 14 14"
            fill="none"
            style={{ color: "var(--aww-accent-dim)", transition: "transform 0.3s ease" }}
            className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          >
            <path
              d="M3 11L11 3M11 3H5M11 3V9"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </TransitionLink>
      </div>
    </div>
  );
}

/* ── Main NavbarHUD Component ──────────────────────────────────────────── */

export default function NavbarHUD() {
  const [menuOpen, setMenuOpen] = useState(false);
  const barRef = useRef<HTMLElement>(null);
  const lastScrollY = useRef(0);
  const isVisibleRef = useRef(true);

  // ── Scroll-linked hide/show ─────────────────────────────────────────
  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (menuOpen) return; // Don't hide when menu is open
      if (ticking) return;
      ticking = true;

      requestAnimationFrame(() => {
        const currentY = window.scrollY;
        const delta = currentY - lastScrollY.current;
        const bar = barRef.current;

        if (!bar) {
          ticking = false;
          return;
        }

        // Hide on scroll down past threshold
        if (currentY > 120 && delta > 8) {
          if (isVisibleRef.current) {
            gsap.to(bar, {
              y: "-130%",
              duration: 0.5,
              ease: "power3.inOut",
              force3D: true,
            });
            isVisibleRef.current = false;
          }
        }
        // Show on scroll up
        else if (delta < -6 || currentY <= 120) {
          if (!isVisibleRef.current) {
            gsap.to(bar, {
              y: 0,
              duration: 0.5,
              ease: "power3.out",
              force3D: true,
            });
            isVisibleRef.current = true;
          }
        }

        lastScrollY.current = currentY;
        ticking = false;
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [menuOpen]);

  // ── Force-show bar when menu opens ──────────────────────────────────
  useEffect(() => {
    if (menuOpen && barRef.current && !isVisibleRef.current) {
      gsap.to(barRef.current, { y: 0, duration: 0.4, ease: "power3.out" });
      isVisibleRef.current = true;
    }
  }, [menuOpen]);

  // ── Entrance animation ──────────────────────────────────────────────
  useGSAP(() => {
    if (!barRef.current) return;

    // Initial hidden state
    gsap.set(barRef.current, { y: -30, opacity: 0 });

    // Reveal after brief delay
    gsap.to(barRef.current, {
      y: 0,
      opacity: 1,
      duration: DURATION.slow,
      delay: 0.3,
      ease: EASE_REVEAL,
      force3D: true,
    });
  });

  const toggleMenu = useCallback(() => {
    setMenuOpen((prev) => !prev);
  }, []);

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
  }, []);

  return (
    <>
      {/* ── HUD Bar ──────────────────────────────────────────────────── */}
      <nav
        ref={barRef}
        style={{
          ...barStyle,
          borderColor: menuOpen
            ? "var(--aww-border-default)"
            : "var(--aww-border-subtle)",
        }}
        role="navigation"
        aria-label="Main navigation"
      >
        {/* Left: Logo */}
        <Link
          to="/v2"
          onClick={closeMenu}
          className="flex items-center gap-2.5 group"
          style={{
            textDecoration: "none",
            position: "relative",
            zIndex: 510,
          }}
        >
          {/* Emerald mark */}
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: "var(--aww-radius-md)",
              background: "linear-gradient(135deg, var(--aww-accent) 0%, var(--aww-accent-teal) 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transition: "box-shadow 0.4s ease",
              boxShadow: "0 0 0 transparent",
            }}
            className="group-hover:aww-glow"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
              <path
                d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"
                fill="var(--aww-bg-void)"
                stroke="var(--aww-bg-void)"
                strokeWidth="2"
              />
            </svg>
          </div>

          {/* Wordmark */}
          <span
            style={{
              fontFamily: "var(--aww-font-display)",
              fontSize: "var(--aww-text-base)",
              fontWeight: 700,
              color: "var(--aww-text-primary)",
              letterSpacing: "var(--aww-tracking-wide)",
              textTransform: "uppercase",
            }}
          >
            Amana
          </span>
        </Link>

        {/* Right: Controls cluster */}
        <div className="flex items-center gap-1 md:gap-2">
          {/* Status pill — desktop only */}
          <StatusPill />

          {/* Divider */}
          <span
            className="hidden md:block"
            style={{
              width: 1,
              height: 16,
              background: "var(--aww-border-default)",
              marginInline: "var(--aww-space-2)",
            }}
          />

          {/* Menu toggle */}
          <MagneticWrap>
            <button
              onClick={toggleMenu}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              className="flex items-center gap-2.5"
              style={{
                padding: "var(--aww-space-2) var(--aww-space-3)",
                borderRadius: "var(--aww-radius-full)",
                border: "1px solid transparent",
                background: "transparent",
                cursor: "pointer",
                transition: "border-color 0.3s ease, background 0.3s ease",
                position: "relative",
                zIndex: 510,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "var(--aww-border-default)";
                e.currentTarget.style.background = "var(--aww-bg-surface)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "transparent";
                e.currentTarget.style.background = "transparent";
              }}
            >
              <MenuIcon isOpen={menuOpen} />
              <span
                className="aww-mono hidden sm:inline"
                style={{
                  fontSize: "var(--aww-text-xs)",
                  letterSpacing: "var(--aww-tracking-widest)",
                  textTransform: "uppercase",
                  color: "var(--aww-text-secondary)",
                  minWidth: "2.8rem",
                }}
              >
                {menuOpen ? "Close" : "Menu"}
              </span>
            </button>
          </MagneticWrap>

          {/* Donate CTA */}
          <MagneticWrap strength={0.2}>
            <TransitionLink
              to="/payment"
              onClick={closeMenu}
              className="group flex items-center gap-2"
              style={{
                padding: "var(--aww-space-2) var(--aww-space-4)",
                borderRadius: "var(--aww-radius-full)",
                background: "var(--aww-accent)",
                color: "var(--aww-text-inverse)",
                textDecoration: "none",
                transition: "background 0.3s ease, box-shadow 0.3s ease",
                position: "relative",
                zIndex: 510,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "var(--aww-accent-bright)";
                e.currentTarget.style.boxShadow = "0 0 24px var(--aww-accent-glow-strong)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "var(--aww-accent)";
                e.currentTarget.style.boxShadow = "none";
              }}
            >
              <span
                className="aww-mono"
                style={{
                  fontSize: "var(--aww-text-xs)",
                  fontWeight: 600,
                  letterSpacing: "var(--aww-tracking-wider)",
                  textTransform: "uppercase",
                }}
              >
                Donate
              </span>
              <svg
                width="12"
                height="12"
                viewBox="0 0 14 14"
                fill="none"
                className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              >
                <path
                  d="M3 11L11 3M11 3H5M11 3V9"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </TransitionLink>
          </MagneticWrap>
        </div>
      </nav>

      {/* ── Full-screen Overlay ───────────────────────────────────────── */}
      <OverlayMenu isOpen={menuOpen} onClose={closeMenu} />

      {/* ── Keyframes (injected once) ─────────────────────────────────── */}
      <style>{`
        @keyframes pulse-dot {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(0.85); }
        }

        .group:hover .group-hover\\:aww-text-gradient {
          background: linear-gradient(135deg, var(--aww-accent) 0%, var(--aww-accent-teal) 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .group:hover .group-hover\\:aww-glow {
          box-shadow: 0 0 20px var(--aww-accent-glow-strong),
                      0 0 40px var(--aww-accent-glow);
        }
      `}</style>
    </>
  );
}
