// import { useRef } from "react";
// import { Link } from "react-router-dom";
// import { useTranslation } from "react-i18next";
// import { ArrowRight } from "lucide-react";
// import { Button } from "@/components/ui/button";
// import { useScrollReveal } from "@/hooks/useScrollReveal";

// export default function CTABand() {
//   const { t } = useTranslation();
//   const sectionRef = useRef<HTMLElement>(null);
//   useScrollReveal(sectionRef);

//   return (
//     <section ref={sectionRef} className="relative overflow-hidden gradient-hero py-14 sm:py-20">
//       <div className="container mx-auto px-4 sm:px-6 max-w-xl text-center text-primary-foreground">
//         <h2 data-reveal="up" className="font-display text-[clamp(1.5rem,4.5vw,2.5rem)] font-bold leading-[1.15] text-balance">
//           {t("cta.title", "Make a Difference Today")}
//         </h2>
//         <p data-reveal="up" data-reveal-delay="0.1" className="mt-3 text-[clamp(0.9rem,1.4vw,1.05rem)] text-primary-foreground/85 leading-relaxed">
//           {t("cta.subtitle", "Your support can transform lives. Join our mission to help those in need and create lasting change in our community.")}
//         </p>
//         <div data-reveal="up" data-reveal-delay="0.2" className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 mt-7">
//           <Link to="/payment" className="w-full sm:w-auto">
//             <Button
//               variant="secondary"
//               className="w-full sm:w-auto h-12 px-7 text-sm sm:text-base rounded-xl shadow-md bg-background text-foreground hover:bg-background/90"
//             >
//               {t("cta.primary", "Donate Now")}
//               <ArrowRight className="w-4 h-4 ml-1" />
//             </Button>
//           </Link>
//           <Link to="/contact" className="w-full sm:w-auto">
//             <Button
//               variant="outline"
//               className="w-full sm:w-auto h-12 px-7 text-sm sm:text-base rounded-xl border-[1.5px] border-primary-foreground/40 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
//             >
//               {t("cta.secondary", "Contact Us")}
//             </Button>
//           </Link>
//         </div>
//       </div>
//     </section>
//   );
// }

import React, { useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import { TransitionLink } from "@/components/ViewTransition";
import { useTranslation } from "react-i18next";
import { ArrowRight, ArrowUpRight, ShieldCheck, Sparkles } from "lucide-react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// ─────────────────────────────────────────────────────────────────────────────
// Sourced Fine Art Totems (Public Domain Sourced Provenance · Zero Religious Assets)
// Left: Leonardo da Vinci — Study of Hands (RCIN 912558, Royal Collection Trust)
// Right: Jakob Wilhelm Huber — Mountain Landscape at Sunrise (NGA 154623, National Gallery of Art)
// Sourced from public domain archives (no model-authored SVG paths)
// ─────────────────────────────────────────────────────────────────────────────

export const SOURCED_ART_HANDS =
  "https://upload.wikimedia.org/wikipedia/commons/2/26/Leonardo_da_Vinci_-_RCIN_912558%2C_A_study_of_a_woman%27s_hands_c.1490.jpg";

export const SOURCED_ART_DAWN =
  "https://upload.wikimedia.org/wikipedia/commons/4/4a/Jakob_Wilhelm_Huber%2C_A_Fortress_in_a_Mountain_Landscape_at_Sunrise%2C_1810%2C_NGA_154623.jpg";

export const CaringHandsArt = ({
  className = "w-full h-full",
}: {
  className?: string;
}) => {
  const [hasError, setHasError] = React.useState(false);

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden rounded-full ${className}`}
      style={{
        maskImage:
          "radial-gradient(circle at 50% 50%, black 28%, transparent 70%)",
        WebkitMaskImage:
          "radial-gradient(circle at 50% 50%, black 28%, transparent 70%)",
      }}
    >
      {/* Emerald Ambient Backglow */}
      <div
        className="absolute inset-0 rounded-full pointer-events-none opacity-60 dark:opacity-100"
        style={{
          background:
            "radial-gradient(circle at 50% 50%, rgba(16, 185, 129, 0.42) 0%, rgba(5, 150, 105, 0.16) 45%, transparent 75%)",
        }}
      />

      {/* Sourced Fine Art Image */}
      {!hasError ? (
        <img
          src={SOURCED_ART_HANDS}
          alt="Artistic study of cupped hands representing mutual sustenance and community care"
          loading="lazy"
          decoding="async"
          crossOrigin="anonymous"
          onError={() => setHasError(true)}
          className="w-full h-full object-cover object-center filter grayscale contrast-[1.3] brightness-105 mix-blend-multiply dark:mix-blend-screen dark:brightness-110 dark:contrast-[1.4] scale-110 transition-all duration-300"
        />
      ) : (
        /* Graceful fallback if image network request fails */
        <div className="w-full h-full rounded-full bg-emerald-500/20 blur-xl" />
      )}

      {/* Emerald Atmospheric Tint Overlays */}
      <div className="absolute inset-0 bg-gradient-to-tr from-emerald-500/30 via-emerald-400/20 to-transparent mix-blend-color pointer-events-none dark:from-emerald-500/40 dark:via-emerald-400/25" />
      <div className="absolute inset-0 bg-emerald-950/15 mix-blend-multiply pointer-events-none dark:bg-emerald-950/20" />
    </div>
  );
};

export const HighlandDawnArt = ({
  className = "w-full h-full",
}: {
  className?: string;
}) => {
  const [hasError, setHasError] = React.useState(false);

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden rounded-full ${className}`}
      style={{
        maskImage:
          "radial-gradient(circle at 50% 50%, black 28%, transparent 70%)",
        WebkitMaskImage:
          "radial-gradient(circle at 50% 50%, black 28%, transparent 70%)",
      }}
    >
      {/* Amber Ambient Backglow */}
      <div
        className="absolute inset-0 rounded-full pointer-events-none opacity-60 dark:opacity-100"
        style={{
          background:
            "radial-gradient(circle at 50% 50%, rgba(245, 158, 11, 0.38) 0%, rgba(217, 119, 6, 0.12) 45%, transparent 75%)",
        }}
      />

      {/* Sourced Fine Art Image */}
      {!hasError ? (
        <img
          src={SOURCED_ART_DAWN}
          alt="Artistic etching of highland mountain landscape at sunrise representing hope and dawn"
          loading="lazy"
          decoding="async"
          crossOrigin="anonymous"
          onError={() => setHasError(true)}
          className="w-full h-full object-cover object-center filter grayscale contrast-[1.25] brightness-105 mix-blend-multiply dark:mix-blend-screen dark:brightness-110 dark:contrast-[1.3] scale-110 transition-all duration-300"
        />
      ) : (
        /* Graceful fallback if image network request fails */
        <div className="w-full h-full rounded-full bg-amber-500/20 blur-xl" />
      )}

      {/* Amber Atmospheric Tint Overlays */}
      <div className="absolute inset-0 bg-gradient-to-bl from-amber-500/35 via-amber-400/15 to-transparent mix-blend-color pointer-events-none dark:from-amber-500/45 dark:via-amber-400/20" />
      <div className="absolute inset-0 bg-amber-950/15 mix-blend-multiply pointer-events-none dark:bg-amber-950/20" />
    </div>
  );
};

export default function CTABand() {
  const { t } = useTranslation();
  const sectionRef = useRef<HTMLElement>(null);
  const portalRef = useRef<HTMLDivElement>(null);
  const auroraRef = useRef<HTMLDivElement>(null);
  const leftTotemRef = useRef<HTMLDivElement>(null);
  const leftTotemInnerRef = useRef<HTMLDivElement>(null);
  const rightTotemRef = useRef<HTMLDivElement>(null);
  const rightTotemInnerRef = useRef<HTMLDivElement>(null);
  const btnWrapRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const btnContentRef = useRef<HTMLSpanElement>(null);

  // QuickTo references for magnetic button physics and parallax totems
  const xTo = useRef<gsap.QuickToFunc | null>(null);
  const yTo = useRef<gsap.QuickToFunc | null>(null);
  const textXTo = useRef<gsap.QuickToFunc | null>(null);
  const textYTo = useRef<gsap.QuickToFunc | null>(null);
  const auroraXTo = useRef<gsap.QuickToFunc | null>(null);
  const auroraYTo = useRef<gsap.QuickToFunc | null>(null);
  const totemLeftXTo = useRef<gsap.QuickToFunc | null>(null);
  const totemLeftYTo = useRef<gsap.QuickToFunc | null>(null);
  const totemRightXTo = useRef<gsap.QuickToFunc | null>(null);
  const totemRightYTo = useRef<gsap.QuickToFunc | null>(null);

  useGSAP(
    () => {
      if (!sectionRef.current) return;

      const prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (prefersReduced) {
        gsap.set(
          [
            portalRef.current,
            auroraRef.current,
            leftTotemRef.current,
            leftTotemInnerRef.current,
            rightTotemRef.current,
            rightTotemInnerRef.current,
            ".cta-word",
            ".cta-kicker",
            ".cta-sub",
            ".cta-actions",
            ".cta-dock",
          ],
          {
            opacity: 1,
            y: 0,
            scale: 1,
            clipPath: "none",
            filter: "none",
            rotateX: 0,
          }
        );
        return;
      }

      // QuickTo velocity tracking for magnetic button and aurora
      if (btnRef.current) {
        xTo.current = gsap.quickTo(btnRef.current, "x", {
          duration: 0.35,
          ease: "power3.out",
        });
        yTo.current = gsap.quickTo(btnRef.current, "y", {
          duration: 0.35,
          ease: "power3.out",
        });
      }

      if (btnContentRef.current) {
        textXTo.current = gsap.quickTo(btnContentRef.current, "x", {
          duration: 0.45,
          ease: "power3.out",
        });
        textYTo.current = gsap.quickTo(btnContentRef.current, "y", {
          duration: 0.45,
          ease: "power3.out",
        });
      }

      if (auroraRef.current) {
        auroraXTo.current = gsap.quickTo(auroraRef.current, "x", {
          duration: 0.9,
          ease: "power2.out",
        });
        auroraYTo.current = gsap.quickTo(auroraRef.current, "y", {
          duration: 0.9,
          ease: "power2.out",
        });
      }

      if (leftTotemRef.current) {
        totemLeftXTo.current = gsap.quickTo(leftTotemRef.current, "x", {
          duration: 1.1,
          ease: "power2.out",
        });
        totemLeftYTo.current = gsap.quickTo(leftTotemRef.current, "y", {
          duration: 1.1,
          ease: "power2.out",
        });
      }

      if (rightTotemRef.current) {
        totemRightXTo.current = gsap.quickTo(rightTotemRef.current, "x", {
          duration: 1.3,
          ease: "power2.out",
        });
        totemRightYTo.current = gsap.quickTo(rightTotemRef.current, "y", {
          duration: 1.3,
          ease: "power2.out",
        });
      }

      // ── Awwwards-Caliber Kinetic Entrance Master Timeline ───────────────
      // Promote totem layers to GPU compositing before the blur animation starts
      // so the browser doesn't re-composite mid-flight (battery/60Hz fix).
      const totemEls = [leftTotemRef.current, rightTotemRef.current].filter(Boolean);
      totemEls.forEach((el) => {
        if (el) (el as HTMLElement).style.willChange = "transform, filter";
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 78%",
          once: true,
          onEnter: () => {
            // Once the entrance is done, release will-change to free GPU memory
            setTimeout(() => {
              totemEls.forEach((el) => {
                if (el) (el as HTMLElement).style.willChange = "auto";
              });
            }, 2000);
          },
        },
      });

      // 1. Aperture portal expansion from intimate inset to full-bleed horizon
      if (portalRef.current) {
        tl.fromTo(
          portalRef.current,
          { clipPath: "inset(3.5% 4.5% 3.5% 4.5% round 32px)", scale: 0.96 },
          {
            clipPath: "inset(0% 0% 0% round 0px)",
            scale: 1,
            duration: 1.35,
            ease: "power4.out",
          }
        );
      }

      // 2. Aurora dawn bloom
      if (auroraRef.current) {
        tl.fromTo(
          auroraRef.current,
          { scale: 0.35, opacity: 0 },
          { scale: 1, opacity: 0.72, duration: 1.5, ease: "power3.out" },
          "-=1.1"
        );
      }

      // 3. Bespoke Art totems rise and awaken from the void
      const totems = [leftTotemRef.current, rightTotemRef.current].filter(
        Boolean
      );
      if (totems.length > 0) {
        tl.fromTo(
          totems,
          { y: 80, scale: 0.7, opacity: 0, filter: "blur(14px)" },
          {
            y: 0,
            scale: 1,
            opacity: (i) => (i === 0 ? 0.75 : 0.7),
            filter: "blur(0px)",
            duration: 1.5,
            stagger: 0.15,
            ease: "expo.out",
          },
          "-=1.35"
        );
      }

      // 4. 3D Masked word roll-up with perspective tilt and blur dissolve
      tl.fromTo(
        ".cta-word",
        // { y: "115%", rotateX: -35, opacity: 0, filter: "blur(6px)" },
        { y: "135%", rotateX: -35, opacity: 0, filter: "blur(6px)" },
        {
          y: "0%",
          rotateX: 0,
          opacity: 1,
          filter: "blur(0px)",
          duration: 1.15,
          stagger: 0.045,
          ease: "power4.out",
        },
        "-=1.1"
      );

      // 5. Kicker, subtitle, CTAs, and micro-dock cascade
      tl.fromTo(
        [".cta-kicker", ".cta-sub", ".cta-actions", ".cta-dock"],
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.95,
          stagger: 0.08,
          ease: "power3.out",
        },
        "-=0.7"
      );

      // 6. Continuous harmonic levitation physics on dedicated inner containers
      // Decoupled from outer pointer parallax to completely prevent GSAP transform collisions and vertical jitter
      if (leftTotemInnerRef.current) {
        gsap.to(leftTotemInnerRef.current, {
          y: -14,
          rotation: 2.5,
          duration: 7,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      }

      if (rightTotemInnerRef.current) {
        gsap.to(rightTotemInnerRef.current, {
          y: 16,
          rotation: -2.5,
          duration: 8.5,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      }
    },
    { scope: sectionRef }
  );

  // Magnetic button cursor tracking
  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      if (!btnWrapRef.current) return;

      const rect = btnWrapRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      const dx = e.clientX - centerX;
      const dy = e.clientY - centerY;

      // Displace button by 28% of cursor offset
      xTo.current?.(dx * 0.28);
      yTo.current?.(dy * 0.28);

      // Inner text parallax
      textXTo.current?.(dx * 0.12);
      textYTo.current?.(dy * 0.12);
    },
    []
  );

  const handlePointerLeave = useCallback(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    xTo.current?.(0);
    yTo.current?.(0);
    textXTo.current?.(0);
    textYTo.current?.(0);
  }, []);

  // Section-wide 3D parallax for background aurora and floating abstract totems
  const handleSectionPointerMove = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      if (!sectionRef.current) return;

      const rect = sectionRef.current.getBoundingClientRect();
      const xPercent = (e.clientX - rect.left) / rect.width - 0.5;
      const yPercent = (e.clientY - rect.top) / rect.height - 0.5;

      auroraXTo.current?.(xPercent * 55);
      auroraYTo.current?.(yPercent * 40);

      // Smooth damped parallax on outer containers (prevents vertical jitter on scroll)
      totemLeftXTo.current?.(xPercent * -24);
      totemLeftYTo.current?.(yPercent * -14);

      totemRightXTo.current?.(xPercent * 28);
      totemRightYTo.current?.(yPercent * 16);
    },
    []
  );

  const handleSectionPointerLeave = useCallback(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    auroraXTo.current?.(0);
    auroraYTo.current?.(0);
    totemLeftXTo.current?.(0);
    totemLeftYTo.current?.(0);
    totemRightXTo.current?.(0);
    totemRightYTo.current?.(0);
  }, []);

  return (
    <section
      ref={sectionRef}
      onPointerMove={handleSectionPointerMove}
      onPointerLeave={handleSectionPointerLeave}
      // className="relative py-24 sm:py-32 lg:py-40 bg-[#FAFAF8] dark:bg-[#090A0C] text-neutral-900 dark:text-neutral-100 overflow-hidden border-t border-neutral-200/80 dark:border-white/[0.08] select-none transition-colors duration-300"
      className="relative py-24 sm:py-32 lg:py-40 bg-[#F3F3F1] dark:bg-[#0E0E10] text-neutral-900 dark:text-neutral-100 overflow-hidden border-t border-neutral-200/80 dark:border-white/[0.08] select-none transition-colors duration-300"
    >
      {/* ── Aperture Portal Framing Container ───────────────────────── */}
      <div
        ref={portalRef}
        className="relative w-full will-change-[clip-path,transform]"
      >
        {/* ── Living Horizon Aurora Sphere ───────────────────────────── */}
        <div
          ref={auroraRef}
          aria-hidden="true"
          className="pointer-events-none absolute -inset-[25%] will-change-transform flex items-center justify-center opacity-80 dark:opacity-70"
        >
          <div
            className="w-[750px] h-[550px] sm:w-[1000px] sm:h-[650px] rounded-full blur-[120px]"
            style={{
              background:
                "radial-gradient(ellipse 65% 55% at 50% 50%, rgba(16, 185, 129, 0.16) 0%, rgba(245, 158, 11, 0.10) 50%, transparent 75%)",
            }}
          />
        </div>

        {/* ── Cause-Aligned Bespoke Art Totems (Left: Caring Hands | Right: Highland Dawn) ── */}
        {/* Left Floating Totem: Caring Hands of Direct Sustenance & Mutual Aid */}
        <div
          ref={leftTotemRef}
          aria-hidden="true"
          className="pointer-events-none absolute left-2 sm:left-6 lg:left-12 bottom-6 sm:bottom-10 lg:bottom-14 w-60 h-60 sm:w-72 sm:h-72 lg:w-[360px] lg:h-[360px] will-change-transform opacity-80 dark:opacity-75"
        >
          <div
            ref={leftTotemInnerRef}
            className="w-full h-full will-change-transform"
          >
            <CaringHandsArt className="w-full h-full filter drop-shadow-[0_4px_24px_rgba(16,185,129,0.22)] dark:drop-shadow-[0_0_24px_rgba(16,185,129,0.35)]" />
          </div>
        </div>

        {/* Right Floating Totem: Highland Dawn Horizon & Expanding Resonance Rings */}
        <div
          ref={rightTotemRef}
          aria-hidden="true"
          className="pointer-events-none absolute right-2 sm:right-6 lg:right-12 top-6 sm:top-10 lg:top-14 w-64 h-64 sm:w-80 sm:h-80 lg:w-[380px] lg:h-[380px] will-change-transform opacity-75 dark:opacity-70"
        >
          <div
            ref={rightTotemInnerRef}
            className="w-full h-full will-change-transform"
          >
            <HighlandDawnArt className="w-full h-full filter drop-shadow-[0_4px_28px_rgba(245,158,11,0.20)] dark:drop-shadow-[0_0_28px_rgba(245,158,11,0.3)]" />
          </div>
        </div>

        <div className="container relative z-10 mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl text-center">
          {/* Awwwards Architectural Kicker */}
          <div className="cta-kicker inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-emerald-500/[0.08] dark:bg-white/[0.04] border border-emerald-600/20 dark:border-white/10 text-emerald-800 dark:text-emerald-400 font-mono text-xs uppercase tracking-[0.24em] mb-8 backdrop-blur-md shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            {/* <span>07 — The Final Pledge · Direct Delivery</span> */}
            <span>07 — The Final Pledge</span>
          </div>

          {/* Monumental Headline with 3D Word-Mask Roll-Up Reveal */}
          <h2
            className="font-display text-[clamp(2.5rem,6.8vw,5.75rem)] font-black tracking-[-0.035em] leading-[0.96] text-neutral-900 dark:text-white text-balance"
            style={{ perspective: "1000px" }}
          >
            <span className="inline-block">
              {["Every", "contribution", "leaves", "an", "echo."].map(
                (word, idx) => (
                  // <span
                  //   key={idx}
                  //   className="overflow-hidden inline-block align-top py-1 mr-[0.25em]"
                  // >
                  <span
                    key={idx}
                    className="overflow-hidden inline-block align-top pt-[0.1em] pb-[0.22em] -mt-[0.1em] -mb-[0.22em] pl-[0.1em] pr-[0.12em] -ml-[0.1em] mr-[0.13em]"
                  >
                    <span className="cta-word inline-block will-change-transform">
                      {word}
                    </span>
                  </span>
                )
              )}
            </span>{" "}
            <span className="inline-block font-serif italic font-normal text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 via-emerald-700 to-amber-700 dark:from-emerald-300 dark:via-amber-200 dark:to-amber-100">
              {["Be", "the", "resonance."].map((word, idx) => (
                // <span
                //   key={idx}
                //   className="overflow-hidden inline-block align-top py-1 mr-[0.22em]"
                // >
                <span
                  key={idx}
                  className="overflow-hidden inline-block align-top pt-[0.1em] pb-[0.22em] -mt-[0.1em] -mb-[0.22em] pl-[0.12em] pr-[0.18em] -ml-[0.12em] mr-[0.04em]"
                >
                  <span className="cta-word inline-block will-change-transform">
                    {word}
                  </span>
                </span>
              ))}
            </span>
          </h2>

          {/* Calm Editorial Subtitle */}
          <p className="cta-sub mt-6 sm:mt-8 text-base sm:text-lg lg:text-xl text-neutral-600 dark:text-neutral-400 leading-relaxed max-w-2xl mx-auto font-light">
            {t(
              "cta.subtitle",
              "Zero bureaucratic dilution. 100% of your gift reaches verified families across Addis Ababa, documented and hand-delivered directly to the doorstep."
            )}
          </p>

          {/* Gravitational Magnetic CTAs */}
          <div className="cta-actions flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 mt-10 sm:mt-14">
            {/* Magnetic Primary CTA Wrapper */}
            <div
              ref={btnWrapRef}
              onPointerMove={handlePointerMove}
              onPointerLeave={handlePointerLeave}
              className="w-full sm:w-auto flex justify-center py-2 px-3"
            >
              <TransitionLink to="/payment" className="w-full sm:w-auto">
                <button
                  ref={btnRef}
                  type="button"
                  className="group relative w-full sm:w-auto inline-flex items-center justify-center gap-3.5 h-16 px-9 rounded-full bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-neutral-950 font-semibold text-base shadow-[0_4px_20px_rgba(5,150,105,0.28)] hover:shadow-[0_6px_28px_rgba(5,150,105,0.40)] dark:shadow-[0_0_40px_rgba(16,185,129,0.32)] dark:hover:shadow-[0_0_60px_rgba(16,185,129,0.52)] active:scale-[0.96] transition-[background-color,box-shadow] duration-200 ease-out cursor-pointer"
                >
                  <span
                    ref={btnContentRef}
                    className="inline-flex items-center gap-3 will-change-transform"
                  >
                    <span>{t("cta.primary", "Direct Your Impact")}</span>
                    <span className="w-7 h-7 rounded-full bg-white/20 dark:bg-neutral-950/15 flex items-center justify-center transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                      <ArrowUpRight className="w-4 h-4 text-white dark:text-neutral-950" />
                    </span>
                  </span>
                </button>
              </TransitionLink>
            </div>

            {/* Secondary Ghost Button */}
            <Link to="/contact" className="w-full sm:w-auto">
              <button
                type="button"
                className="group w-full sm:w-auto inline-flex items-center justify-center gap-2.5 h-16 px-8 rounded-full border border-neutral-300 dark:border-white/15 bg-white/90 dark:bg-white/[0.04] hover:bg-white dark:hover:bg-white/[0.08] hover:border-emerald-500/40 dark:hover:border-emerald-400/40 text-neutral-800 dark:text-neutral-200 hover:text-neutral-950 dark:hover:text-white font-medium text-base shadow-sm active:scale-[0.96] transition-[background-color,border-color,color] duration-200 ease-out backdrop-blur-md cursor-pointer"
              >
                <span>{t("cta.secondary", "Inspect Public Ledger")}</span>
                <ArrowRight className="w-4 h-4 text-neutral-400 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 group-hover:translate-x-1 transition-transform duration-200 ease-out" />
              </button>
            </Link>
          </div>

          {/* Bottom Verification Micro-Dock */}
          <div className="cta-dock mt-12 sm:mt-16 pt-8 border-t border-neutral-200/80 dark:border-white/[0.08] flex flex-wrap items-center justify-center gap-4 sm:gap-8 text-xs font-mono text-neutral-500 dark:text-neutral-400 uppercase tracking-widest">
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>0% Administrative Fee</span>
            </span>
            <span className="text-neutral-300 dark:text-white/20 hidden sm:inline">•</span>
            <span>Addis Ababa Municipal Edir Verified</span>
            <span className="text-neutral-300 dark:text-white/20 hidden sm:inline">•</span>
            <span>100% Direct Family Delivery</span>
          </div>
        </div>
      </div>
    </section>
  );
}
