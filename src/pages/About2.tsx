/**
 * ═══════════════════════════════════════════════════════════════════════════
 * About2 — The Amana Direct Aid Protocol (Awwwards SOTD Standard)
 * ───────────────────────────────────────────────────────────────────────────
 * Inversa Leathers & Exo Ape inspired high-concept editorial monograph.
 *
 * Characteristics:
 *  - Monumental Newsreader serif headlines with italic accents
 *  - Spacious negative space and deep volcanic obsidian palette
 *  - Grounded 100% in Addis Ababa community reality and verified models
 *  - Dynamic telemetry metrics fetched from public hero-stats endpoint
 *  - GSAP ScrollTrigger hardware-accelerated parallax and clip-path wipes
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { useRef, useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger, EASE_REVEAL, BREAKPOINTS } from "@/lib/gsap-setup";
import { heroApi } from "@/services/api.service";
import type { HeroStats } from "@/types/api";
import NavbarHUD from "@/components/landing/NavbarHUD";
import Footer2 from "@/components/landing/Footer2";
import CTAFinale from "@/components/landing/CTAFinale";

import "@/styles/awwwards-tokens.css";

const PROTOCOL_STEPS = [
  {
    step: "01",
    phase: "ASSESSMENT",
    title: "In-Person Doorstep Investigation",
    subtitle: "Kirkos · Gulele · Kolfe · Addis Ketema",
    description:
      "Our field team never operates through spreadsheets or hearsay. Trained social workers conduct comprehensive home visits, recording living conditions, family heads, dependents, and acute health diagnoses directly into our database.",
    tag: "Physical Verification",
  },
  {
    step: "02",
    phase: "CLASSIFICATION",
    title: "Vulnerability Need Categorization",
    subtitle: "Single Mothers · Orphans · Elders · Chronic Illness",
    description:
      "Every assessed household is mapped to specific vulnerability classifications defined in our database. Urgent families with critical nutritional or medication needs are immediately placed into our prioritized dispatch queue.",
    tag: "Targeted Aid Pipeline",
  },
  {
    step: "03",
    phase: "FULFILLMENT",
    title: "Direct Doorstep Handover",
    subtitle: "Grain · Prescription Insulin · School Tuition",
    description:
      "We purchase bulk teff, wheat flour, and cooking oil directly from verified local suppliers or settle hospital dispensary prescriptions. Aid packages are delivered right to the doorstep without bureaucratic delays.",
    tag: "Zero Middleman Cut",
  },
  {
    step: "04",
    phase: "AUDIT LEDGER",
    title: "Photographic & Ledger Audit",
    subtitle: "Cryptographic Receipt · Real-Time Delivery Stream",
    description:
      "Every fulfilled delivery is logged with recipient family code (e.g. FAM-024), woreda coordinates, and signed field receipts. Donors can verify the direct chain of custody from donation to doorstep.",
    tag: "Full Public Audit",
  },
];

export default function About2() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [stats, setStats] = useState<HeroStats | null>(null);

  useEffect(() => {
    heroApi
      .getStats()
      .then((res) => {
        if (res.data?.counters) {
          setStats(res.data);
        }
      })
      .catch(() => {});
  }, []);

  const families = stats?.counters.familiesSupported ?? 78;
  const events = stats?.counters.eventsThisYear ?? 24;
  const raised = stats?.counters.raisedEtb ?? 125000;

  useGSAP(
    () => {
      if (!containerRef.current) return;

      const mm = gsap.matchMedia();

      mm.add("(min-width: 768px)", () => {
        // Hero typography reveal
        gsap.fromTo(
          ".about-hero-elem",
          { autoAlpha: 0, y: 36 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 1.1,
            stagger: 0.12,
            ease: "power4.out",
          }
        );

        // Protocol cards wipe reveal
        const steps = gsap.utils.toArray<HTMLElement>(".about-step-card");
        steps.forEach((card, idx) => {
          gsap.fromTo(
            card,
            { clipPath: "inset(14% 0% 0% 0%)", autoAlpha: 0, y: 36 },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              autoAlpha: 1,
              y: 0,
              duration: 1.0,
              ease: "power3.out",
              scrollTrigger: {
                trigger: card,
                start: "top 85%",
                once: true,
              },
            }
          );
        });

        // Parallax image
        const img = document.querySelector<HTMLElement>(".about-parallax-portrait");
        if (img) {
          gsap.fromTo(
            img,
            { yPercent: -8 },
            {
              yPercent: 8,
              ease: "none",
              scrollTrigger: {
                trigger: img,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            }
          );
        }
      });

      mm.add(BREAKPOINTS.mobile, () => {
        gsap.fromTo(
          [".about-hero-elem", ".about-step-card"],
          { autoAlpha: 0, y: 20 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.7,
            stagger: 0.08,
            ease: "power3.out",
          }
        );
      });

      return () => mm.revert();
    },
    { scope: containerRef }
  );

  return (
    <div className="aww min-h-screen" style={{ background: "var(--aww-bg-void)" }}>
      {/* Floating HUD Navigation */}
      <NavbarHUD />

      <main ref={containerRef} className="pt-28 sm:pt-36 lg:pt-44">
        {/* ── Page Hero ── */}
        <section className="w-full max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-14 mb-20 sm:mb-28">
          <div className="about-hero-elem flex items-center gap-3 mb-6 opacity-0">
            <span
              className="text-xs uppercase tracking-widest text-[var(--aww-accent-bright)]"
              style={{ fontFamily: "var(--aww-font-mono)" }}
            >
              02 — The Amana Aid Protocol
            </span>
            <span className="w-12 h-px bg-[var(--aww-border-hairline)]" />
            <span className="text-xs text-[var(--aww-text-tertiary)] hidden sm:inline">
              Radical transparency rooted in Addis Ababa
            </span>
          </div>

          <div className="about-hero-elem max-w-4xl opacity-0">
            <h1 className="aww-serif text-[clamp(2.6rem,6.2vw,5.8rem)] leading-[0.98] font-light text-[var(--aww-text-primary)] tracking-[-0.03em]">
              Radical transparency.
              <br />
              <span className="aww-serif-italic text-[var(--aww-accent-bright)] font-normal">
                Zero intermediaries.
              </span>
            </h1>
            <p className="mt-6 text-base sm:text-xl text-[var(--aww-text-secondary)] font-normal max-w-2xl leading-relaxed">
              Amana is built on a single conviction: direct humanitarian aid should reach verified
              families with 100% fidelity, zero administrative overhead deductions, and verifiable doorstep proof.
            </p>
          </div>

          {/* Documentary Photo Spread */}
          <div className="about-hero-elem mt-12 sm:mt-16 relative aspect-[16/9] sm:aspect-[21/9] rounded-3xl overflow-hidden bg-[var(--aww-bg-surface)] border border-[var(--aww-border-hairline)] opacity-0">
            <img
              src="https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/hero/1488521787991-ed7bbaae773c-blibOcPXSohL2szxIA7sxa994D9FM2.jpg"
              alt="Amana Field Worker in Addis Ababa"
              className="about-parallax-portrait w-full h-[120%] object-cover object-center absolute -top-[10%] left-0"
            />
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  "linear-gradient(180deg, rgba(10, 9, 8, 0.2) 0%, rgba(10, 9, 8, 0.7) 100%)",
              }}
            />
            <div className="absolute bottom-6 left-6 right-6 flex items-center justify-between text-xs font-mono text-[var(--aww-text-primary)] z-10">
              <span className="bg-[var(--aww-bg-void)]/85 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-[var(--aww-border-hairline)]">
                Kirkos Sub-City · Direct Food Allocation Mission
              </span>
              <span className="hidden sm:inline bg-[var(--aww-bg-void)]/85 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-[var(--aww-border-hairline)] text-[var(--aww-accent-bright)]">
                Doorstep Handover Verified
              </span>
            </div>
          </div>
        </section>

        {/* ── The 4-Step Direct Protocol ── */}
        <section className="w-full max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-14 mb-24 sm:mb-36">
          <div className="max-w-3xl mb-14 sm:mb-20">
            <span className="text-xs uppercase tracking-widest text-[var(--aww-accent-bright)] font-mono block mb-2">
              The Delivery Chain
            </span>
            <h2 className="aww-serif text-[clamp(2.2rem,4.5vw,4.2rem)] font-light text-[var(--aww-text-primary)] leading-[1.04]">
              How every birr travels from donor to doorstep.
            </h2>
          </div>

          <div className="space-y-8 sm:space-y-10">
            {PROTOCOL_STEPS.map((step) => (
              <div
                key={step.step}
                className="about-step-card p-8 sm:p-12 rounded-3xl opacity-0"
                style={{
                  background: "var(--aww-bg-elevated)",
                  border: "1px solid var(--aww-border-hairline)",
                }}
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  {/* Step Number & Tag */}
                  <div className="lg:col-span-3 flex lg:flex-col justify-between items-baseline lg:items-start gap-4">
                    <span className="aww-serif text-5xl sm:text-6xl text-[var(--aww-accent-bright)] font-light">
                      {step.step}
                    </span>
                    <span className="aww-mono text-[11px] uppercase tracking-wider px-3 py-1 rounded-full bg-[var(--aww-bg-surface)] text-[var(--aww-text-secondary)] border border-[var(--aww-border-hairline)]">
                      {step.tag}
                    </span>
                  </div>

                  {/* Step Detail */}
                  <div className="lg:col-span-9 space-y-4">
                    <div>
                      <span className="text-xs uppercase tracking-widest font-mono text-[var(--aww-text-tertiary)] block mb-1">
                        Phase {step.phase} · {step.subtitle}
                      </span>
                      <h3 className="aww-serif text-2xl sm:text-3xl font-light text-[var(--aww-text-primary)]">
                        {step.title}
                      </h3>
                    </div>
                    <p className="text-base sm:text-lg text-[var(--aww-text-secondary)] font-normal leading-relaxed max-w-3xl">
                      {step.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── Live Field Footprint Telemetry ── */}
        <section
          className="w-full py-20 sm:py-28 relative border-y border-[var(--aww-border-hairline)]"
          style={{ background: "var(--aww-bg-base)" }}
        >
          <div className="w-full max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-14">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <span className="text-xs uppercase tracking-widest text-[var(--aww-accent-bright)] font-mono block mb-2">
                Field Telemetry
              </span>
              <h2 className="aww-serif text-3xl sm:text-4xl font-light text-[var(--aww-text-primary)]">
                Addis Ababa Operations at a Glance
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
              <div className="p-8 rounded-2xl bg-[var(--aww-bg-elevated)] border border-[var(--aww-border-hairline)]">
                <span className="text-xs font-mono uppercase tracking-wider text-[var(--aww-text-tertiary)] block mb-2">
                  VERIFIED RECIPIENT FAMILIES
                </span>
                <span className="aww-serif text-5xl text-[var(--aww-text-primary)] font-light block mb-2">
                  {families}+
                </span>
                <p className="text-xs text-[var(--aww-text-secondary)]">
                  Single mothers, orphans, and isolated elders verified by field officers.
                </p>
              </div>

              <div className="p-8 rounded-2xl bg-[var(--aww-bg-elevated)] border border-[var(--aww-border-hairline)]">
                <span className="text-xs font-mono uppercase tracking-wider text-[var(--aww-text-tertiary)] block mb-2">
                  ACTIVE MISSIONS COMPLETED
                </span>
                <span className="aww-serif text-5xl text-[var(--aww-accent-bright)] font-light block mb-2">
                  {events}
                </span>
                <p className="text-xs text-[var(--aww-text-secondary)]">
                  Food distributions, pediatric clinics, and emergency shelter handovers.
                </p>
              </div>

              <div className="p-8 rounded-2xl bg-[var(--aww-bg-elevated)] border border-[var(--aww-border-hairline)]">
                <span className="text-xs font-mono uppercase tracking-wider text-[var(--aww-text-tertiary)] block mb-2">
                  DIRECT FUNDS DISBURSED
                </span>
                <span className="aww-serif text-5xl text-[var(--aww-text-primary)] font-light block mb-2">
                  ETB {(raised / 1000).toFixed(0)}K
                </span>
                <p className="text-xs text-[var(--aww-text-secondary)]">
                  100% converted into nutritional grain, insulin, and educational fees.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ── Monumental CTA Finale ── */}
        <CTAFinale />
      </main>

      {/* Editorial Obsidian Footer */}
      <Footer2 />
    </div>
  );
}
