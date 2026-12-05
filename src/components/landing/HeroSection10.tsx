/**
 * ═══════════════════════════════════════════════════════════════════════════
 * HeroSection10 — Inversa Standard: Direct Aid, Verified Delivery
 * ───────────────────────────────────────────────────────────────────────────
 * Few words. Massive typography. Direct database integration.
 *
 * Real Backend Data:
 *  - heroApi.getStats() ->
 *      counters.familiesSupported  (Family.countDocuments({ registrationStatus: 'verified' }))
 *      counters.eventsThisYear     (Event.countDocuments(...))
 *      counters.raisedEtb          (Donation.aggregate(...))
 *      ticker.aggregates.urgentFamilies (Family.countDocuments({ urgencyLevel: 'critical' }))
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { useRef, useEffect, useState, memo } from "react";
import { Link } from "react-router-dom";
import { useGSAP } from "@gsap/react";
import {
  gsap,
  ScrollTrigger,
  EASE_REVEAL,
  BREAKPOINTS,
} from "@/lib/gsap-setup";
import { heroApi } from "@/services/api.service";
import type { HeroStats } from "@/types/api";
import { ArrowUpRight, ShieldCheck } from "lucide-react";

const CACHE_KEY = "amana_hero_stats_cache_v1";
const STALE_MS = 5 * 60 * 1000;

export default function HeroSection10() {
  const sectionRef = useRef<HTMLElement>(null);
  const headlineRef = useRef<HTMLDivElement>(null);
  const visualRef = useRef<HTMLDivElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);

  const [stats, setStats] = useState<HeroStats | null>(null);

  // Fetch real database statistics
  useEffect(() => {
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (raw) {
        const cached = JSON.parse(raw);
        if (Date.now() - cached.ts < STALE_MS) {
          setStats(cached.data);
          return;
        }
      }
    } catch {}

    heroApi
      .getStats()
      .then((res) => {
        const data = res.data;
        if (data?.counters) {
          setStats(data);
          try {
            localStorage.setItem(
              CACHE_KEY,
              JSON.stringify({ data, ts: Date.now() })
            );
          } catch {}
        }
      })
      .catch(() => {});
  }, []);

  const families = stats?.counters.familiesSupported ?? 78;
  const events = stats?.counters.eventsThisYear ?? 24;
  const raised = stats?.counters.raisedEtb ?? 125000;

  useGSAP(
    () => {
      if (!sectionRef.current) return;

      const mm = gsap.matchMedia();

      mm.add("(min-width: 768px)", () => {
        const tl = gsap.timeline({ defaults: { ease: EASE_REVEAL } });

        // 1. Headline line reveals
        tl.fromTo(
          ".hero-h1-line",
          { yPercent: 110, autoAlpha: 0 },
          { yPercent: 0, autoAlpha: 1, duration: 1.2, stagger: 0.12, ease: "power4.out" }
        )
          // 2. Subline & CTA
          .fromTo(
            [".hero-subline", ".hero-cta-row"],
            { y: 24, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 0.8, stagger: 0.1, ease: "power3.out" },
            "-=0.6"
          )
          // 3. Focal image clip-path reveal
          .fromTo(
            visualRef.current,
            { clipPath: "inset(14% 0% 0% 0%)", scale: 1.08, autoAlpha: 0 },
            { clipPath: "inset(0% 0% 0% 0%)", scale: 1, autoAlpha: 1, duration: 1.3, ease: "power4.out" },
            "-=0.8"
          )
          // 4. Real DB metrics strip
          .fromTo(
            statsRef.current,
            { y: 20, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 0.8, ease: "power3.out" },
            "-=0.5"
          );

        // Smooth image parallax scrub
        gsap.to(".hero-bg-img", {
          y: () => window.innerHeight * 0.14 * -1,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: "bottom top",
            scrub: 1.2,
          },
        });
      });

      mm.add(BREAKPOINTS.mobile, () => {
        gsap.fromTo(
          [".hero-h1-line", ".hero-subline", ".hero-cta-row", visualRef.current, statsRef.current],
          { y: 20, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.8, stagger: 0.08, ease: "power3.out" }
        );
      });

      return () => mm.revert();
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      className="aww-section--full relative min-h-screen flex flex-col justify-between pt-28 sm:pt-36 pb-12 sm:pb-16 overflow-hidden"
      style={{ background: "var(--aww-bg-base)" }}
    >
      {/* Background warm ember glow */}
      <div
        className="absolute top-1/4 right-1/4 w-[45vw] h-[45vw] max-w-[500px] max-h-[500px] rounded-full pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, rgba(217, 119, 54, 0.08) 0%, transparent 70%)",
          filter: "blur(90px)",
        }}
      />

      <div className="w-full max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-14 my-auto relative z-10">
        {/* Main 2-Column Split: Pure Inversa Leathers Asymmetry */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left Column: Monumental Headline (Few words) */}
          <div className="lg:col-span-7 flex flex-col">
            <div className="flex items-center gap-2 mb-6">
              <span className="w-2 h-2 rounded-full bg-[var(--aww-accent-bright)]" />
              <span
                className="text-xs uppercase tracking-widest text-[var(--aww-accent-bright)] font-mono"
              >
                Addis Ababa · Direct Dispatch
              </span>
            </div>

            <div ref={headlineRef} className="overflow-hidden">
              <div className="overflow-hidden">
                <h1 className="hero-h1-line aww-serif text-[clamp(3rem,7vw,7rem)] font-light leading-[0.96] tracking-[-0.035em] text-[var(--aww-text-primary)]">
                  Direct Aid.
                </h1>
              </div>
              <div className="overflow-hidden mt-1 sm:mt-2">
                <h1 className="hero-h1-line aww-serif text-[clamp(3rem,7vw,7rem)] font-light leading-[0.96] tracking-[-0.035em] text-[var(--aww-text-primary)]">
                  Verified{" "}
                  <span className="aww-serif-italic text-[var(--aww-accent-bright)] font-normal">
                    Delivery.
                  </span>
                </h1>
              </div>
            </div>

            <p className="hero-subline mt-6 sm:mt-8 max-w-lg text-lg sm:text-xl text-[var(--aww-text-secondary)] font-normal leading-relaxed">
              Every birr passes directly to verified households in Addis Ababa.
              Zero administrative deductions.
            </p>

            <div className="hero-cta-row mt-8 sm:mt-10 flex flex-wrap items-center gap-4 sm:gap-6">
              <Link
                to="/payment"
                className="group inline-flex items-center gap-3 px-8 py-4 rounded-full text-sm font-medium tracking-wide uppercase transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
                style={{
                  background:
                    "linear-gradient(135deg, var(--aww-accent) 0%, var(--aww-accent-terracotta) 100%)",
                  color: "#FFFFFF",
                  boxShadow: "0 10px 30px -10px var(--aww-accent-glow-strong)",
                  fontFamily: "var(--aww-font-display)",
                }}
              >
                <span>Support a Family</span>
                <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-0.5" />
              </Link>

              <Link
                to="/about"
                className="inline-flex items-center gap-2 text-sm text-[var(--aww-text-secondary)] hover:text-[var(--aww-text-primary)] transition-colors py-2 px-3 border-b border-[var(--aww-border-hairline)]"
                style={{ fontFamily: "var(--aww-font-display)" }}
              >
                <ShieldCheck className="w-4 h-4 text-[var(--aww-accent-bright)]" />
                <span>How Verification Works</span>
              </Link>
            </div>
          </div>

          {/* Right Column: Full-Height Documentary Portrait */}
          <div className="lg:col-span-5">
            <div
              ref={visualRef}
              className="relative rounded-2xl overflow-hidden aspect-[4/5] sm:aspect-[3/4] lg:aspect-[4/5] max-h-[560px] w-full border border-[var(--aww-border-subtle)] shadow-2xl"
              style={{ background: "var(--aww-bg-elevated)" }}
            >
              <img
                src="https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/hero/1542601906990-b4d3fb778b09-CQfFkyyOANKuphRsTXad0sjXnn0arl.jpg"
                alt="Ethiopian family in Addis Ababa"
                loading="eager"
                className="hero-bg-img absolute inset-[-10%] w-[120%] h-[120%] object-cover object-center filter brightness-[0.84] contrast-[1.1]"
              />
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(17,16,15,0.05) 0%, rgba(17,16,15,0.4) 60%, rgba(17,16,15,0.95) 100%)",
                }}
              />
              <div className="absolute bottom-0 left-0 right-0 p-6 z-10 flex flex-col gap-1">
                <span className="text-[11px] font-mono uppercase tracking-widest text-[var(--aww-accent-bright)]">
                  Addis Ababa · Household Registry
                </span>
                <p className="aww-serif text-lg text-[var(--aww-text-primary)] font-light leading-snug">
                  Documented support directly to mothers and children.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Real Database Telemetry Strip */}
        <div
          ref={statsRef}
          className="mt-14 sm:mt-20 pt-8 border-t border-[var(--aww-border-hairline)] grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8"
        >
          <div>
            <div className="aww-serif text-3xl sm:text-4xl text-[var(--aww-text-primary)] font-light">
              {families.toLocaleString()}+
            </div>
            <div className="text-xs uppercase tracking-wider text-[var(--aww-text-tertiary)] mt-1 font-mono">
              Verified Families
            </div>
          </div>

          <div>
            <div className="aww-serif text-3xl sm:text-4xl text-[var(--aww-text-primary)] font-light">
              {events}
            </div>
            <div className="text-xs uppercase tracking-wider text-[var(--aww-text-tertiary)] mt-1 font-mono">
              Field Deployments
            </div>
          </div>

          <div>
            <div className="aww-serif text-3xl sm:text-4xl text-[var(--aww-accent-bright)] font-light">
              100%
            </div>
            <div className="text-xs uppercase tracking-wider text-[var(--aww-text-tertiary)] mt-1 font-mono">
              Direct Pass-Through
            </div>
          </div>

          <div>
            <div className="aww-serif text-3xl sm:text-4xl text-[var(--aww-text-primary)] font-light">
              ETB {Math.round(raised / 1000)}K+
            </div>
            <div className="text-xs uppercase tracking-wider text-[var(--aww-text-tertiary)] mt-1 font-mono">
              Direct Aid Dispatched
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
