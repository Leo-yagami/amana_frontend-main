/**
 * ═══════════════════════════════════════════════════════════════════════════
 * MissionSection — Inversa Pinned Word-by-Word Scrub Statement
 * ───────────────────────────────────────────────────────────────────────────
 * Advanced GSAP & Lenis scroll-scrub technology.
 *
 * Characteristics:
 *  - Section pins to the viewport for 150vh of scroll distance
 *  - Monumental statement where each word illuminates from dim gray (0.15)
 *    to pure ivory (1.0) as the user scrolls
 *  - Few words. Pure focus. Zero cognitive overload.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger, BREAKPOINTS } from "@/lib/gsap-setup";

const STATEMENT =
  "We remove all bureaucracy. 100% of your gift reaches verified families in Addis Ababa — documented and delivered straight to the door.";

export default function MissionSection() {
  const containerRef = useRef<HTMLElement>(null);
  const textRef = useRef<HTMLParagraphElement>(null);

  const words = STATEMENT.split(" ");

  useGSAP(
    () => {
      if (!containerRef.current || !textRef.current) return;

      const mm = gsap.matchMedia();

      // Desktop pinned scroll-scrub
      mm.add("(min-width: 768px)", () => {
        const wordSpans = gsap.utils.toArray<HTMLElement>(".scrub-word");

        // Set initial dim state
        gsap.set(wordSpans, { opacity: 0.15, filter: "blur(2px)" });

        // Scrub word illumination across scroll distance
        gsap.to(wordSpans, {
          opacity: 1,
          filter: "blur(0px)",
          stagger: {
            each: 0.1,
            from: "start",
          },
          ease: "none",
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top top",
            end: "+=120%",
            pin: true,
            scrub: 0.8,
            anticipatePin: 1,
          },
        });
      });

      // Mobile streamlined entrance
      mm.add(BREAKPOINTS.mobile, () => {
        gsap.fromTo(
          ".scrub-word",
          { opacity: 0.2 },
          {
            opacity: 1,
            stagger: 0.04,
            duration: 0.6,
            ease: "power2.out",
            scrollTrigger: {
              trigger: containerRef.current,
              start: "top 75%",
              once: true,
            },
          }
        );
      });

      // Reduced motion fallback
      mm.add(BREAKPOINTS.reduced, () => {
        gsap.set(".scrub-word", { opacity: 1, filter: "none", clearProps: "all" });
      });

      return () => mm.revert();
    },
    { scope: containerRef }
  );

  return (
    <section
      ref={containerRef}
      className="aww-section--full relative min-h-screen flex flex-col justify-center items-center py-24 sm:py-32 px-6 sm:px-12 lg:px-20 select-none overflow-hidden"
      style={{
        background: "var(--aww-bg-void)",
        borderTop: "1px solid var(--aww-border-hairline)",
      }}
    >
      {/* Background radial warmth */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 60% 50% at 50% 50%, rgba(217, 119, 54, 0.05) 0%, transparent 70%)",
        }}
      />

      <div className="w-full max-w-5xl mx-auto text-center relative z-10">
        <span
          className="text-xs uppercase tracking-widest text-[var(--aww-accent-bright)] font-mono block mb-8 sm:mb-12"
        >
          02 — The Amana Standard
        </span>

        {/* Monumental Pinned Scrub Statement */}
        <p
          ref={textRef}
          className="aww-serif text-[clamp(2.4rem,5vw,5.5rem)] leading-[1.08] font-light text-[var(--aww-text-primary)] tracking-[-0.03em] flex flex-wrap justify-center gap-x-[0.28em] gap-y-[0.1em]"
        >
          {words.map((word, idx) => (
            <span
              key={idx}
              className={`scrub-word transition-colors duration-200 inline-block will-change-[opacity,filter] ${
                word.includes("100%") || word.includes("delivered")
                  ? "aww-serif-italic text-[var(--aww-accent-bright)]"
                  : ""
              }`}
            >
              {word}
            </span>
          ))}
        </p>

        <span
          className="text-xs uppercase tracking-wider text-[var(--aww-text-tertiary)] font-mono block mt-12 sm:mt-16"
        >
          Scroll to continue · Addis Ababa Direct Relief
        </span>
      </div>
    </section>
  );
}
