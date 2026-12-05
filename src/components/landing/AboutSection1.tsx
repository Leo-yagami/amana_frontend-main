// import { useRef } from "react";
// import { useTranslation } from "react-i18next";
// import { useScrollReveal } from "@/hooks/useScrollReveal";
// import SectionHeading from "./SectionHeading1";

// export default function AboutSection() {
//   const { t } = useTranslation();
//   const sectionRef = useRef<HTMLElement>(null);
//   useScrollReveal(sectionRef);

//   return (
//     <section
//       id="about"
//       ref={sectionRef}
//       className="relative overflow-hidden py-[clamp(5rem,10vw,9rem)]"
//     >
//       <div className="container mx-auto px-4 grid lg:grid-cols-[1fr_1.15fr] gap-16 lg:gap-24 items-center">
//         {/* Image + accent + pull-quote */}
//         <div className="relative" data-reveal="left">
//           <div className="relative rounded-2xl overflow-hidden aspect-[4/5]">
//             <img
//               src="https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/about/1509099836639-18ba1795216d-HcWTWL39FUlLtJK5Bl4YqaXuAW0wDH.jpg"
//               alt={t("about.imageAlt", "Volunteers distributing supplies in a rural community")}
//               className="w-full h-full object-cover"
//             />
//           </div>
//           <div
//             aria-hidden
//             className="absolute -bottom-6 -right-6 w-2/3 aspect-[3/2] bg-primary/15 rounded-2xl -z-10"
//           />

//           <div className="mt-6 lg:mt-0 lg:absolute lg:-bottom-10 lg:-right-10 lg:w-72 bg-card border border-border rounded-2xl p-5 shadow-lg">
//             <p className="text-sm leading-relaxed text-foreground/90">
//               {t(
//                 "about.quote",
//                 "“The well changed everything. My daughters walk to school now instead of to the river.”"
//               )}
//             </p>
//             <p className="mt-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
//               {t("about.quoteAuthor", "Fatou D. — Senegal, Water Programme")}
//             </p>
//           </div>
//         </div>

//         {/* Copy */}
//         <div data-reveal="right">
//           <SectionHeading
//             kicker={t("about.kicker", "Our Mission")}
//             title={t("about.tagline", "Hope, delivered where it's needed most.")}
//             className="!max-w-none"
//           />

//           <p className="mt-6 text-lg leading-relaxed text-muted-foreground max-w-xl">
//             {t(
//               "about.paragraph",
//               "HopeBridge exists to close the distance between generosity and need. We work directly with local partners — not layers of bureaucracy — so that what you give arrives as clean water, a classroom, a clinic visit, or a meal, not as overhead."
//             )}
//           </p>

//           <div className="mt-10 grid grid-cols-2 gap-8 max-w-sm">
//             <div data-reveal="up" data-reveal-delay="0.1">
//               <div className="font-display text-4xl font-bold text-primary leading-none">
//                 180+
//               </div>
//               <div className="mt-2 text-sm text-muted-foreground leading-snug">
//                 {t("about.stat1", "Local partner organizations on the ground")}
//               </div>
//             </div>
//             <div data-reveal="up" data-reveal-delay="0.2">
//               <div className="font-display text-4xl font-bold text-primary leading-none">
//                 12
//               </div>
//               <div className="mt-2 text-sm text-muted-foreground leading-snug">
//                 {t("about.stat2", "Years building these local partnerships")}
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </section>
//   );
// }

import React, { useRef } from "react";
import { useTranslation } from "react-i18next";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  EDITORIAL_ASSETS,
  EditorialImage,
  ClayVesselSVG,
  BotanicalBranchSVG,
} from "@/components/ui/EditorialMedia";

gsap.registerPlugin(ScrollTrigger);

export default function AboutSection() {
  const { t } = useTranslation();
  const sectionRef = useRef<HTMLElement>(null);
  const portraitWrapRef = useRef<HTMLDivElement>(null);
  const portraitImgRef = useRef<HTMLImageElement>(null);
  const quotePlateRef = useRef<HTMLDivElement>(null);
  const stat1Ref = useRef<HTMLSpanElement>(null);
  const stat2Ref = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      if (!sectionRef.current) return;

      const reduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (reduced) {
        gsap.set(".about-reveal", { y: 0, opacity: 1 });
        if (portraitWrapRef.current) {
          gsap.set(portraitWrapRef.current, { clipPath: "none", opacity: 1 });
        }
        if (portraitImgRef.current) {
          gsap.set(portraitImgRef.current, { scale: 1, yPercent: 0 });
        }
        if (quotePlateRef.current) {
          gsap.set(quotePlateRef.current, { y: 0, opacity: 1, scale: 1 });
        }
        if (stat1Ref.current) stat1Ref.current.textContent = "180+";
        if (stat2Ref.current) stat2Ref.current.textContent = "12";
        return;
      }

      // 1. Editorial Text & Hairline Stagger Reveal
      gsap.fromTo(
        ".about-reveal",
        { y: 32, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.08,
          ease: "expo.out",
          force3D: true,
          clearProps: "transform",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 78%",
            once: true,
          },
        }
      );

      // 2. Arch Portrait Unmasking + Parallax
      if (portraitWrapRef.current) {
        gsap.fromTo(
          portraitWrapRef.current,
          {
            clipPath: "inset(8% 0% 8% 0%)",
            opacity: 0,
          },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            opacity: 1,
            duration: 1.1,
            ease: "expo.out",
            force3D: true,
            clearProps: "clipPath",
            scrollTrigger: {
              trigger: portraitWrapRef.current,
              start: "top 82%",
              once: true,
            },
          }
        );
      }

      if (portraitImgRef.current && portraitWrapRef.current) {
        gsap.fromTo(
          portraitImgRef.current,
          { scale: 1.1, yPercent: -5 },
          {
            scale: 1.02,
            yPercent: 5,
            ease: "none",
            force3D: true,
            scrollTrigger: {
              trigger: portraitWrapRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: 1,
            },
          }
        );
      }

      // 3. Floating Archival Quote Plate Reveal
      if (quotePlateRef.current) {
        gsap.fromTo(
          quotePlateRef.current,
          { y: 36, opacity: 0, scale: 0.96 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.9,
            ease: "expo.out",
            force3D: true,
            clearProps: "transform",
            scrollTrigger: {
              trigger: quotePlateRef.current,
              start: "top 88%",
              once: true,
            },
          }
        );
      }

      // 4. Monumental Editorial Number Count-Up (180+ & 12)
      const animateStat = (
        el: HTMLSpanElement | null,
        target: number,
        suffix = ""
      ) => {
        if (!el) return;
        const counter = { val: 0 };
        gsap.to(counter, {
          val: target,
          duration: 1.6,
          ease: "expo.out",
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            once: true,
          },
          onUpdate: () => {
            el.textContent = `${Math.round(counter.val)}${suffix}`;
          },
        });
      };

      animateStat(stat1Ref.current, 180, "+");
      animateStat(stat2Ref.current, 12, "");
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative overflow-hidden py-20 sm:py-28 lg:py-36 bg-background text-foreground border-b border-border/60"
    >
      {/* Subtle Background Botanical Engraving Watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 top-16 opacity-[0.04] dark:opacity-[0.06] text-foreground"
      >
        <BotanicalBranchSVG className="w-[380px] h-[380px]" />
      </div>

      <div className="container mx-auto px-4 sm:px-8">
        {/* ── Top Editorial Issue Header Strip ──────────────────────────── */}
        <div className="about-reveal flex flex-wrap items-center justify-between gap-4 pb-6 mb-12 lg:mb-16 border-b border-border/70">
          <div className="flex items-center gap-3">
            <span className="font-serif italic text-lg sm:text-xl text-primary">
              01 /
            </span>
            <span className="text-xs uppercase tracking-[0.22em] font-semibold text-muted-foreground">
              {t("about.kicker", "Our Mission")}
            </span>
          </div>
          <span className="font-serif italic text-sm text-muted-foreground">
            Direct-to-Household Stewardship · Zero Bureaucracy
          </span>
        </div>

        {/* ── Main 12-Column Asymmetric Documentary Spread ──────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 xl:gap-14 items-start">
          {/* LEFT 6 COLUMNS: Film-Graded Documentary Plate + Clay Vessel Quote Card */}
          <div className="lg:col-span-6 relative">
            {/* Primary Film-Graded Portrait */}
            <div
              ref={portraitWrapRef}
              className="relative rounded-3xl overflow-hidden border border-border/80 aspect-[4/5] shadow-2xl [transform:translateZ(0)]"
            >
              <EditorialImage
                ref={portraitImgRef}
                src={EDITORIAL_ASSETS.about.matriarchPortrait}
                enableFilmGrade={false}
                alt={t(
                  "about.imageAlt",
                  "Community matriarch supported by Amana direct stewardship"
                )}
                // subcaption="Field Monograph · Direct Household Stewardship"
                // caption="Every grant arrives intact at the neighborhood level"
                containerClassName="w-full h-full"
              />
            </div>

            {/* Overlapping Hand-Crafted Testimony Plate with Bespoke Clay Vessel SVG */}
            <div
              ref={quotePlateRef}
              className="relative mt-6 lg:mt-0 lg:absolute lg:-bottom-10 lg:-right-8 xl:-right-12 lg:max-w-[360px] rounded-2xl bg-card border border-border/90 p-6 sm:p-7 shadow-2xl overflow-hidden"
            >
              {/* Custom Ethiopian Ensira Clay Water Vessel Engraving in Corner */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-5 -bottom-5 text-primary/15"
              >
                <ClayVesselSVG className="w-32 h-32" />
              </div>

              <div className="relative z-10">
                <span className="font-serif italic text-4xl leading-none text-primary block mb-2">
                  “
                </span>
                <blockquote className="font-serif italic text-lg sm:text-xl leading-snug text-foreground/95">
                  {t(
                    "about.quote",
                    "The direct support changed everything for our household. My children attend school and we have food security without waiting on broken bureaucracy."
                  ).replace(/^[\"“]|[\"”]$/g, "")}
                </blockquote>
                <div className="mt-4 pt-3 border-t border-border/60 flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                    {t(
                      "about.quoteAuthor",
                      "Almaz T. — Kirkos Sub-City, Addis Ababa"
                    )}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT 6 COLUMNS: Editorial Narrative & Monumental Archival Counters */}
          <div className="lg:col-span-6 lg:pl-6 xl:pl-10 flex flex-col justify-between">
            <div>
              {/* Mixed Display + Italic Serif Headline */}
              <h2 className="about-reveal font-display font-black tracking-[-0.03em] leading-[0.98] text-[clamp(2.25rem,4.8vw,4.25rem)] text-foreground">
                {t("about.tagline", "Hope, delivered where it's needed most.")}
              </h2>

              {/* Editorial Drop-Cap Story Paragraph */}
              <p className="about-reveal mt-6 sm:mt-8 text-base sm:text-lg xl:text-xl leading-relaxed text-muted-foreground first-letter:font-serif first-letter:italic first-letter:text-4xl first-letter:text-primary first-letter:float-left first-letter:mr-3 first-letter:leading-none">
                {t(
                  "about.paragraph",
                  "Amana exists to close the distance between generosity and need. We work directly with local neighborhood Edirs — not layers of bureaucracy — so that what you give arrives as verified direct cash and essential aid, not as administrative overhead."
                )}
              </p>
            </div>

            {/* Monumental 2-Column Archival Ledger Counters */}
            <div className="about-reveal mt-12 sm:mt-16 pt-8 border-t border-border/80 grid grid-cols-1 sm:grid-cols-2 gap-8 sm:gap-10">
              {/* Stat 1: 180+ */}
              <div className="relative pl-5 border-l-2 border-primary">
                <span className="absolute left-0 top-0 bottom-0 w-0.5 bg-primary origin-top scale-y-100" />
                <div className="flex items-baseline gap-2">
                  <span
                    ref={stat1Ref}
                    className="font-display font-black text-[clamp(3.2rem,5.5vw,4.75rem)] leading-none tracking-[-0.04em] text-foreground tabular-nums"
                  >
                    0+
                  </span>
                </div>
                <p className="mt-2.5 text-sm sm:text-base font-medium text-foreground/90 leading-snug">
                  {t(
                    "about.stat1",
                    "Local partner organizations on the ground"
                  )}
                </p>
                <span className="font-serif italic text-xs text-muted-foreground block mt-1">
                  Neighborhood Edirs & verified community stewards
                </span>
              </div>

              {/* Stat 2: 12 Years */}
              <div className="relative pl-5 border-l-2 border-accent">
                <span className="absolute left-0 top-0 bottom-0 w-0.5 bg-accent origin-top scale-y-100" />
                <div className="flex items-baseline gap-2">
                  <span
                    ref={stat2Ref}
                    className="font-display font-black text-[clamp(3.2rem,5.5vw,4.75rem)] leading-none tracking-[-0.04em] text-foreground tabular-nums"
                  >
                    0
                  </span>
                  <span className="font-serif italic text-2xl text-accent">
                    yrs
                  </span>
                </div>
                <p className="mt-2.5 text-sm sm:text-base font-medium text-foreground/90 leading-snug">
                  {t("about.stat2", "Years building these local partnerships")}
                </p>
                <span className="font-serif italic text-xs text-muted-foreground block mt-1">
                  Rooted in long-term household dignity
                </span>
              </div>
            </div>

            {/* Secondary Tactile Visual Strip + Cultural Engraving */}
            <div className="about-reveal mt-10 p-4 sm:p-5 rounded-2xl border border-border/70 bg-card/50 hover:bg-card hover:border-primary/40 transition-[background-color,border-color] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] flex items-center gap-4">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden shrink-0 border border-border">
                <EditorialImage
                  src={EDITORIAL_ASSETS.about.waterTexture}
                  enableFilmGrade={false}
                  alt="Field stewardship"
                  containerClassName="w-full h-full"
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-serif italic text-sm text-primary">
                  The Zero-Overhead Pledge
                </div>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed mt-0.5">
                  Every birr contributed goes directly to verified local
                  households, clinics, and clean water infrastructure.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
