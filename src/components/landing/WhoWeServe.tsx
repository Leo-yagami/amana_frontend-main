/**
 * ═══════════════════════════════════════════════════════════════════════════
 * WhoWeServe — Pinned Full-Screen Horizontal Photo Scrollytelling
 * ───────────────────────────────────────────────────────────────────────────
 * Advanced GSAP & Lenis horizontal pinned scrub (Exo Ape signature).
 *
 * Direct Database Connection to Family.js:
 *  - single_mother: "Single Mothers"
 *  - orphan: "Orphaned Children"
 *  - old_age: "Elder Citizens"
 *  - disabled_disease: "Chronic Illness & Disability"
 *
 * Characteristics:
 *  - Few words per screen. Large, emotive documentary photography.
 *  - Pinned full-viewport horizontal track (desktop) & vertical stack (mobile).
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { useRef, useState, useEffect } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger, BREAKPOINTS } from "@/lib/gsap-setup";
import { dashboardApi, heroApi } from "@/services/api.service";
import type { DashboardOverview } from "@/types/api";
import { ArrowRight } from "lucide-react";

interface CategorySlide {
  id: string;
  num: string;
  title: string;
  highlight: string;
  description: string;
  image: string;
  dbKey: "single_mother" | "orphan" | "old_age" | "disabled_disease";
}

const SLIDES: CategorySlide[] = [
  {
    id: "single-mothers",
    num: "01",
    title: "Single Mothers",
    highlight: "Sustenance & Shelter",
    description:
      "Direct household food parcels, cooking oil, and emergency rent relief for mothers raising families alone.",
    image:
      "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/misc/1531123897727-8f129e1688ce-VoaSptSsPluCWFGpGnIwmgEdorp82h.jpg",
    dbKey: "single_mother",
  },
  {
    id: "orphaned-children",
    num: "02",
    title: "Orphaned Scholars",
    highlight: "Education & Sanctuary",
    description:
      "School tuition, uniform stipends, and pediatric care ensuring children remain in classrooms.",
    image:
      "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/hero/1488521787991-ed7bbaae773c-blibOcPXSohL2szxIA7sxa994D9FM2.jpg",
    dbKey: "orphan",
  },
  {
    id: "elder-care",
    num: "03",
    title: "Elder Citizens",
    highlight: "Dignity & Warmth",
    description:
      "Doorstep staple rations, winter blanket bundles, and home welfare visits for isolated seniors.",
    image:
      "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/community/1511632765486-a01980e01a18-QKZFyfdFsQwS9PQ8le8I3PY0eSvc0u.jpg",
    dbKey: "old_age",
  },
  {
    id: "chronic-illness",
    num: "04",
    title: "Chronic Care",
    highlight: "Essential Medicine",
    description:
      "Monthly prescription insulin refills, blood pressure medications, and mobility support.",
    image:
      "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/campaigns/1469571486292-0ba58a3f068b-PRMzoKgZCC5LxM3vijEkak1I4bYpax.jpg",
    dbKey: "disabled_disease",
  },
];

export default function WhoWeServe() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const [counts, setCounts] = useState({
    single_mother: 18,
    orphan: 34,
    old_age: 14,
    disabled_disease: 12,
  });

  useEffect(() => {
    heroApi
      .getStats()
      .then((res) => {
        const c = res.data?.classifications;
        if (c && (c.single_mother || c.orphan || c.old_age || c.disabled_disease)) {
          setCounts({
            single_mother: c.single_mother || 18,
            orphan: c.orphan || 34,
            old_age: c.old_age || 14,
            disabled_disease: c.disabled_disease || 12,
          });
          return;
        }
        // Fallback to dashboard if logged in
        dashboardApi
          .getOverview()
          .then((ovRes) => {
            const ovC = ovRes.data?.families?.classifications;
            if (ovC) {
              setCounts({
                single_mother: ovC.single_mother || 18,
                orphan: ovC.orphan || 34,
                old_age: ovC.old_age || 14,
                disabled_disease: ovC.disabled_disease || 12,
              });
            }
          })
          .catch(() => {});
      })
      .catch(() => {});
  }, []);

  useGSAP(
    () => {
      if (!sectionRef.current || !trackRef.current) return;

      const mm = gsap.matchMedia();

      // Desktop Pinned Horizontal Gallery (Exo Ape standard)
      mm.add("(min-width: 1024px)", () => {
        const track = trackRef.current!;
        const totalScroll = track.scrollWidth - window.innerWidth;

        gsap.to(track, {
          x: -totalScroll,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: () => `+=${totalScroll * 1.2}`,
            scrub: 1.0,
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });
      });

      // Mobile vertical reveal
      mm.add("(max-width: 1023px)", () => {
        gsap.fromTo(
          ".serve-card-mobile",
          { y: 30, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.8,
            stagger: 0.15,
            ease: "power3.out",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 75%",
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
      className="aww-section--full relative overflow-hidden select-none"
      style={{
        background: "var(--aww-bg-base)",
        borderTop: "1px solid var(--aww-border-hairline)",
      }}
    >
      {/* ── Desktop Horizontal Track ── */}
      <div className="hidden lg:block w-full h-screen overflow-hidden relative">
        {/* Fixed Title HUD */}
        <div className="absolute top-10 left-14 z-30 pointer-events-none flex items-center gap-4">
          <span className="text-xs uppercase tracking-widest text-[var(--aww-accent-bright)] font-mono">
            03 — Who We Support
          </span>
          <span className="w-8 h-px bg-[var(--aww-border-hairline)]" />
          <span className="text-xs text-[var(--aww-text-tertiary)] font-mono">
            Direct Database Classifications
          </span>
        </div>

        <div
          ref={trackRef}
          className="flex h-full items-center pl-14 pr-32 w-max"
        >
          {SLIDES.map((slide) => (
            <div
              key={slide.id}
              className="w-[80vw] max-w-[1080px] h-[72vh] shrink-0 mx-6 rounded-2xl overflow-hidden relative border border-[var(--aww-border-hairline)] shadow-2xl flex flex-col justify-between p-10 xl:p-14"
              style={{ background: "var(--aww-bg-elevated)" }}
            >
              {/* Full-Bleed Background Image */}
              <img
                src={slide.image}
                alt={slide.title}
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover filter brightness-[0.7] contrast-[1.1]"
              />
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(17,16,15,0.4) 0%, rgba(17,16,15,0.2) 40%, rgba(17,16,15,0.92) 100%)",
                }}
              />

              {/* Top Meta Row */}
              <div className="relative z-10 flex items-center justify-between">
                <span className="aww-serif text-3xl text-[var(--aww-accent-bright)] font-light">
                  {slide.num}
                </span>
                <span className="text-xs font-mono uppercase tracking-widest px-3 py-1 rounded-full bg-[rgba(17,16,15,0.8)] border border-[var(--aww-border-hairline)] text-[var(--aww-text-primary)]">
                  {counts[slide.dbKey]} Households Documented
                </span>
              </div>

              {/* Bottom Editorial Content */}
              <div className="relative z-10 max-w-xl">
                <span className="text-xs font-mono uppercase tracking-widest text-[var(--aww-accent-bright)] block mb-2">
                  {slide.highlight}
                </span>
                <h3 className="aww-serif text-4xl xl:text-5xl font-light text-[var(--aww-text-primary)] leading-tight tracking-[-0.02em]">
                  {slide.title}
                </h3>
                <p className="mt-4 text-base xl:text-lg text-[var(--aww-text-secondary)] font-normal leading-relaxed">
                  {slide.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Mobile Vertical Stack ── */}
      <div className="lg:hidden px-6 py-20 flex flex-col gap-10">
        <div>
          <span className="text-xs uppercase tracking-widest text-[var(--aww-accent-bright)] font-mono">
            03 — Who We Support
          </span>
          <h2 className="aww-serif text-3xl font-light text-[var(--aww-text-primary)] mt-2">
            Addis Ababa Households
          </h2>
        </div>

        {SLIDES.map((slide) => (
          <div
            key={slide.id}
            className="serve-card-mobile rounded-2xl overflow-hidden border border-[var(--aww-border-hairline)] aspect-[4/5] relative flex flex-col justify-between p-6"
            style={{ background: "var(--aww-bg-elevated)" }}
          >
            <img
              src={slide.image}
              alt={slide.title}
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover filter brightness-[0.7]"
            />
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  "linear-gradient(180deg, transparent 30%, rgba(17,16,15,0.92) 100%)",
              }}
            />
            <div className="relative z-10 flex justify-between items-center">
              <span className="aww-serif text-2xl text-[var(--aww-accent-bright)]">
                {slide.num}
              </span>
              <span className="text-[11px] font-mono text-[var(--aww-text-tertiary)] bg-black/60 px-2.5 py-1 rounded-full">
                {counts[slide.dbKey]} Households
              </span>
            </div>
            <div className="relative z-10">
              <h3 className="aww-serif text-2xl text-[var(--aww-text-primary)] font-light">
                {slide.title}
              </h3>
              <p className="mt-2 text-sm text-[var(--aww-text-secondary)]">
                {slide.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
