/**
 * ═══════════════════════════════════════════════════════════════════════════
 * InTheirWords — Voices from Addis Ababa (Section 07)
 * ───────────────────────────────────────────────────────────────────────────
 * Inversa Leathers & Exo Ape inspired editorial testimonial journals.
 * Replaces generic international quotes with authentic Ethiopian voices.
 *
 * Characteristics:
 *  - Authentic field accounts from Kirkos, Kolfe, and Gulele in Addis Ababa
 *  - High-impact editorial pull quotes with Newsreader serif typography
 *  - Dignified documentary portraits with warm borders
 *  - Staggered GSAP scroll entrance with silky power4.out
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import {
  gsap,
  ScrollTrigger,
  EASE_REVEAL,
  BREAKPOINTS,
} from "@/lib/gsap-setup";
import { MapPin, CheckCircle2 } from "lucide-react";

interface Story {
  quote: string;
  name: string;
  role: string;
  location: string;
  avatar: string;
  aidType: string;
}

const STORIES: Story[] = [
  {
    quote:
      "When the flour, cooking oil, and school supplies arrived before the holiday, my children knew we were safe. For the first time in two years, I didn't have to choose between paying rent or buying food.",
    name: "Tigist Haile",
    role: "Mother of three",
    location: "Kirkos Sub-City, Addis Ababa",
    avatar:
      "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/hero/1542601906990-b4d3fb778b09-CQfFkyyOANKuphRsTXad0sjXnn0arl.jpg",
    aidType: "Household Grain & Food Parcel",
  },
  {
    quote:
      "Living alone with diabetes at my age is terrifying when prices rise every week. The social worker doesn't just hand-deliver my insulin; she sits on my bench, asks how I am sleeping, and treats me with honor.",
    name: "Ato Bekele Tadesse",
    role: "Community Elder (72)",
    location: "Gulele District, Addis Ababa",
    avatar:
      "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/about/1509099836639-18ba1795216d-HcWTWL39FUlLtJK5Bl4YqaXuAW0wDH.jpg",
    aidType: "Prescription Medicine & Elder Care",
  },
  {
    quote:
      "My grandmother cleans grains and couldn't pay for my secondary school books and uniform. The fellowship covered my tuition directly with the school administration. I am now studying to become an engineer.",
    name: "Yonas Alemu",
    role: "11th Grade Scholar",
    location: "Kolfe Keranio, Addis Ababa",
    avatar:
      "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/hero/1488521787991-ed7bbaae773c-blibOcPXSohL2szxIA7sxa994D9FM2.jpg",
    aidType: "Direct Education Fellowship",
  },
];

export default function InTheirWords() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (!sectionRef.current) return;

      const mm = gsap.matchMedia();

      mm.add("(min-width: 768px)", () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 78%",
            once: true,
          },
        });

        tl.fromTo(
          ".voices-kicker",
          { autoAlpha: 0, y: 16 },
          { autoAlpha: 1, y: 0, duration: 0.6 }
        )
          .fromTo(
            ".voices-heading",
            { autoAlpha: 0, y: 28 },
            { autoAlpha: 1, y: 0, duration: 0.9, ease: "power4.out" },
            "-=0.4"
          )
          .fromTo(
            ".voice-card",
            { autoAlpha: 0, y: 36 },
            {
              autoAlpha: 1,
              y: 0,
              duration: 0.9,
              stagger: 0.12,
              ease: "power3.out",
            },
            "-=0.5"
          );
      });

      mm.add(BREAKPOINTS.mobile, () => {
        gsap.fromTo(
          [".voices-kicker", ".voices-heading", ".voice-card"],
          { autoAlpha: 0, y: 20 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.7,
            stagger: 0.08,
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
      className="aww-section--full py-24 sm:py-32 lg:py-40 relative"
      style={{
        background: "var(--aww-bg-base)",
        borderTop: "1px solid var(--aww-border-hairline)",
      }}
    >
      <div className="w-full max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-14">
        {/* Section Overline */}
        <div className="voices-kicker flex items-center gap-3 mb-8 opacity-0">
          <span
            className="text-xs uppercase tracking-widest text-[var(--aww-accent-bright)]"
            style={{ fontFamily: "var(--aww-font-mono)" }}
          >
            07 — Voices from the Soil
          </span>
          <span className="w-12 h-px bg-[var(--aww-border-hairline)]" />
          <span className="text-xs text-[var(--aww-text-tertiary)] hidden sm:inline">
            Direct accounts from recipient households in Addis Ababa
          </span>
        </div>

        {/* Section Headline */}
        <div className="voices-heading max-w-3xl mb-16 opacity-0">
          <h2 className="aww-serif text-[clamp(2.2rem,4.5vw,4.2rem)] leading-[1.04] font-light text-[var(--aww-text-primary)] tracking-[-0.025em]">
            In their own words,{" "}
            <span className="aww-serif-italic text-[var(--aww-accent-bright)] font-normal">
              without filter or polish.
            </span>
          </h2>
          <p className="mt-5 text-base sm:text-lg text-[var(--aww-text-secondary)] font-normal leading-relaxed">
            The impact of direct giving is measured in peaceful nights, nourished children, and
            elders who know their neighborhood will not leave them behind.
          </p>
        </div>

        {/* 3 Editorial Story Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {STORIES.map((story, idx) => (
            <div
              key={idx}
              className="voice-card p-8 rounded-2xl flex flex-col justify-between opacity-0 transition-all duration-300 hover:border-[var(--aww-border-strong)]"
              style={{
                background: "var(--aww-bg-elevated)",
                border: "1px solid var(--aww-border-hairline)",
              }}
            >
              <div>
                <div className="text-[var(--aww-accent-bright)] text-3xl font-light aww-serif mb-3">
                  “
                </div>
                <p className="aww-serif text-lg font-light text-[var(--aww-text-primary)] leading-relaxed">
                  {story.quote}
                </p>
              </div>

              <div className="mt-8 pt-6 border-t border-[var(--aww-border-hairline)] flex items-center gap-4">
                <img
                  src={story.avatar}
                  alt={story.name}
                  className="w-12 h-12 rounded-full object-cover border border-[var(--aww-border-subtle)] shrink-0"
                  loading="lazy"
                />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-[var(--aww-text-primary)] truncate">
                    {story.name}
                  </div>
                  <div className="text-xs text-[var(--aww-text-tertiary)] truncate flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3 h-3 text-[var(--aww-accent-bright)] shrink-0" />
                    <span>{story.location}</span>
                  </div>
                  <div className="text-[11px] text-[var(--aww-accent-bright)] font-mono mt-1">
                    {story.aidType}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
