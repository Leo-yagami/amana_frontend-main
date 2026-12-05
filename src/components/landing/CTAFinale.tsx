/**
 * ═══════════════════════════════════════════════════════════════════════════
 * CTAFinale — Close the Distance (Section 08)
 * ───────────────────────────────────────────────────────────────────────────
 * Inversa Leathers & Exo Ape inspired monumental closing invitation.
 *
 * Characteristics:
 *  - Monumental Newsreader serif typography with italic flourishes
 *  - Poetic, profound invitation rooted in Addis Ababa direct aid
 *  - Magnetic action button with warm sunset amber glow
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { useRef } from "react";
import { Link } from "react-router-dom";
import { useGSAP } from "@gsap/react";
import {
  gsap,
  ScrollTrigger,
  EASE_REVEAL,
  BREAKPOINTS,
} from "@/lib/gsap-setup";
import { ArrowUpRight, Heart, ShieldCheck } from "lucide-react";

export default function CTAFinale() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (!sectionRef.current) return;

      const mm = gsap.matchMedia();

      mm.add("(min-width: 768px)", () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 75%",
            once: true,
          },
        });

        tl.fromTo(
          ".cta-kicker",
          { y: 16, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.6 }
        )
          .fromTo(
            ".cta-monumental-text",
            { y: 32, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 1.0, ease: "power4.out" },
            "-=0.4"
          )
          .fromTo(
            ".cta-body",
            { y: 20, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 0.7, ease: "power3.out" },
            "-=0.5"
          )
          .fromTo(
            ".cta-actions",
            { y: 24, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 0.8, ease: "power3.out" },
            "-=0.4"
          );
      });

      mm.add(BREAKPOINTS.mobile, () => {
        gsap.fromTo(
          [".cta-kicker", ".cta-monumental-text", ".cta-body", ".cta-actions"],
          { y: 20, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.7,
            stagger: 0.1,
            ease: "power3.out",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 85%",
              once: true,
            },
          }
        );
      });

      return () => mm.revert();
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      className="aww-section--full relative overflow-hidden py-28 sm:py-36 lg:py-48"
      style={{
        background:
          "linear-gradient(180deg, var(--aww-bg-base) 0%, var(--aww-bg-void) 100%)",
        borderTop: "1px solid var(--aww-border-hairline)",
      }}
    >
      {/* Background warm ember ambient */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[70vw] h-[70vw] max-w-[700px] max-h-[700px] rounded-full pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, rgba(217, 119, 54, 0.08) 0%, transparent 70%)",
          filter: "blur(90px)",
        }}
      />

      <div className="w-full max-w-[1200px] mx-auto px-6 sm:px-10 text-center relative z-10 flex flex-col items-center">
        {/* Kicker */}
        <div className="cta-kicker flex items-center gap-2 mb-8 opacity-0">
          <span className="w-2 h-2 rounded-full bg-[var(--aww-accent-bright)]" />
          <span
            className="text-xs uppercase tracking-widest text-[var(--aww-accent-bright)]"
            style={{ fontFamily: "var(--aww-font-mono)" }}
          >
            Direct Giving · No Bureaucracy
          </span>
        </div>

        {/* Monumental Headline */}
        <div className="cta-monumental-text max-w-4xl opacity-0">
          <h2 className="aww-serif text-[clamp(2.8rem,6.5vw,5.8rem)] leading-[0.98] font-light text-[var(--aww-text-primary)] tracking-[-0.03em]">
            Close the distance.
            <br />
            <span className="aww-serif-italic text-[var(--aww-accent-bright)] font-normal">
              Make giving direct.
            </span>
          </h2>
        </div>

        {/* Subtitle — Few Words */}
        <p className="cta-body mt-6 max-w-lg text-base sm:text-lg text-[var(--aww-text-secondary)] font-normal leading-relaxed opacity-0">
          Direct allocations to verified households across Addis Ababa.
          Recorded on the ledger, confirmed at the doorstep.
        </p>

        {/* Action Buttons */}
        <div className="cta-actions mt-10 sm:mt-12 flex flex-wrap items-center justify-center gap-5 sm:gap-6 opacity-0">
          <Link
            to="/payment"
            className="group relative inline-flex items-center gap-3 px-9 py-4 rounded-full text-sm font-medium tracking-wide uppercase transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
            style={{
              background:
                "linear-gradient(135deg, var(--aww-accent) 0%, var(--aww-accent-terracotta) 100%)",
              color: "#FFFFFF",
              boxShadow: "0 10px 30px -10px var(--aww-accent-glow-strong)",
              fontFamily: "var(--aww-font-display)",
            }}
          >
            <span>Sponsor a Household Today</span>
            <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-0.5" />
          </Link>

          <Link
            to="/events2"
            className="inline-flex items-center gap-2 px-7 py-4 rounded-full text-sm text-[var(--aww-text-secondary)] hover:text-[var(--aww-text-primary)] transition-all duration-300 border border-[var(--aww-border-default)] hover:border-[var(--aww-text-primary)]"
            style={{ fontFamily: "var(--aww-font-display)" }}
          >
            <span>Explore Active Missions</span>
          </Link>
        </div>

        {/* Micro Trust Indicators */}
        <div className="mt-14 pt-8 border-t border-[var(--aww-border-hairline)] flex flex-wrap items-center justify-center gap-8 text-xs text-[var(--aww-text-tertiary)] font-mono">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[var(--aww-accent-bright)]" />
            <span>Direct Delivery Verified</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--aww-accent-bright)]" />
            <span>0% Administrative Deduction</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--aww-accent-bright)]" />
            <span>Photographic Receipts</span>
          </div>
        </div>
      </div>
    </section>
  );
}
