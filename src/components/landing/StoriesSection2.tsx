// import { useRef } from "react";
// import { useTranslation } from "react-i18next";
// import { useGSAP } from "@gsap/react";
// import gsap from "gsap";
// import { ScrollTrigger } from "gsap/ScrollTrigger";
// import SectionHeading from "./SectionHeading1";

// gsap.registerPlugin(ScrollTrigger);

// interface Story {
//   quoteKey: string;
//   quoteFallback: string;
//   name: string;
//   roleKey: string;
//   roleFallback: string;
//   avatar: string;
// }

// const STORIES: Story[] = [
//   {
//     quoteKey: "story.amara.quote",
//     quoteFallback:
//       "The school fund meant I could keep studying instead of working the fields with my brothers. I want to be a doctor for my village.",
//     name: "Amara K.",
//     roleKey: "story.amara.role",
//     roleFallback: "Kenya — Education Programme",
//     avatar:
//       "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/misc/1531123897727-8f129e1688ce-VoaSptSsPluCWFGpGnIwmgEdorp82h.jpg",
//   },
//   {
//     quoteKey: "story.rahman.quote",
//     quoteFallback:
//       "After the flood took our home, HopeBridge helped us rebuild on higher ground. Our children finally have a safe place to grow up.",
//     name: "The Rahman Family",
//     roleKey: "story.rahman.role",
//     roleFallback: "Bangladesh — Emergency Relief",
//     avatar:
//       "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/stories/1609220136736-443140cffec6-LDlfSyJtL0TNduxg9hODlubLALCbxR.jpg",
//   },
//   {
//     quoteKey: "story.maya.quote",
//     quoteFallback:
//       "The medical fund covered the heart surgery we could never have paid for ourselves. Today she's running around like any seven-year-old should.",
//     name: "Maya's Mother",
//     roleKey: "story.maya.role",
//     roleFallback: "Nepal — Healthcare Programme",
//     avatar:
//       "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/stories/1516627145497-ae6968895b74-Rg8KLJoIWE7dqvwLGjCKiZoKg0zTtO.jpg",
//   },
// ];

// // Stacking recipe: each card's pin engages a little later than the one
// // before it (offset + i * step), and every card releases together once
// // the stack's bottom clears the same viewport line (endTrigger + end).
// // Tuned originally for fixed 400px cards — retune if your breakpoints
// // push card height much past that.
// const PIN_START_OFFSET = 60;
// const PIN_START_STEP = 10;
// const PIN_END = "bottom 550";

// export default function StoriesSection() {
//   const { t } = useTranslation();
//   const sectionRef = useRef<HTMLElement>(null);
//   const wrapperRef = useRef<HTMLDivElement>(null);
//   const cardWrapperRefs = useRef<(HTMLDivElement | null)[]>([]);
//   const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

//   useGSAP(
//     () => {
//       const wrapperEl = wrapperRef.current;
//       const cardWrappers = cardWrapperRefs.current.filter(Boolean) as HTMLDivElement[];
//       const cards = cardRefs.current.filter(Boolean) as HTMLDivElement[];
//       if (!wrapperEl || cardWrappers.length === 0) return;

//       // Uncapped ticker, no lag smoothing — the scrub tracks native scroll
//       // position 1:1 every animation frame, so it scales cleanly across
//       // 60/120/144Hz instead of chasing a time-smoothed target.
//       gsap.ticker.lagSmoothing(0);

//       cardWrappers.forEach((cardWrapper, i) => {
//         const card = cards[i];
//         if (!card) return;

//         // Last card is the top of the stack — it pins but never scales/tilts.
//         const isLast = i === cardWrappers.length - 1;
//         const scale = isLast ? 1 : 0.9 + 0.025 * i;
//         const rotation = isLast ? 0 : -10;

//         gsap.to(card, {
//           scale,
//           rotationX: rotation,
//           transformOrigin: "top center",
//           ease: "none",
//           force3D: true,
//           scrollTrigger: {
//             trigger: cardWrapper,
//             start: `top ${PIN_START_OFFSET + PIN_START_STEP * i}`,
//             end: PIN_END,
//             endTrigger: wrapperEl,
//             scrub: true,
//             anticipatePin: 1,
//             fastScrollEnd: true,
//             invalidateOnRefresh: true,
//             pin: cardWrapper,
//             pinSpacing: false,
//             // markers: { indent: 100 * i, startColor: "#0ae448", endColor: "#fec5fb", fontSize: "14px" },
//             id: `story-card-${i + 1}`,
//           },
//         });
//       });

//       const resizeObserver = new ResizeObserver(() => ScrollTrigger.refresh());
//       resizeObserver.observe(wrapperEl);

//       return () => resizeObserver.disconnect();
//     },
//     { scope: sectionRef }
//   );

//   return (
//     <section id="stories" ref={sectionRef} className="py-16 sm:py-24 lg:py-32">
//       <div className="container mx-auto px-4">
//         <SectionHeading
//           align="center"
//           kicker={t("stories.kicker", "In Their Words")}
//           title={t(
//             "stories.title",
//             "Stories from the other end of a donation"
//           )}
//           className="mx-auto mb-10 sm:mb-14 lg:mb-16"
//         />

//         <div ref={wrapperRef} className="mx-auto w-full max-w-2xl">
//           {STORIES.map((story, i) => (
//             <div
//               key={story.name}
//               ref={(el) => {
//                 cardWrapperRefs.current[i] = el;
//               }}
//               className="mb-[50px] last:mb-0 w-full"
//               style={{ perspective: "500px" }}
//             >
//               <article
//                 ref={(el) => {
//                   cardRefs.current[i] = el;
//                 }}
//                 className="flex h-[360px] xs:h-[380px] sm:h-[420px] md:h-[450px] lg:h-[460px] w-full flex-col justify-between rounded-2xl sm:rounded-3xl bg-card p-5 xs:p-6 sm:p-8 lg:p-10 will-change-transform [transform:translateZ(0)]"
//                 style={{
//                   border: "1px solid hsl(var(--border))",
//                   boxShadow: `
//                     0 0 0 1px hsl(var(--border) / 0.5),
//                     0 12px 24px hsl(var(--foreground) / 0.08)
//                   `,
//                   backfaceVisibility: "hidden",
//                 }}
//               >
//                 <div>
//                   <span className="font-display text-3xl sm:text-4xl lg:text-5xl text-primary/20 mb-1 sm:mb-2 block leading-none">
//                     &ldquo;
//                   </span>
//                   <blockquote className="text-base xs:text-lg sm:text-xl lg:text-2xl leading-snug sm:leading-relaxed font-medium pb-2 sm:pb-4">
//                     {t(story.quoteKey, story.quoteFallback)}
//                   </blockquote>
//                 </div>

//                 <figcaption className="flex items-center gap-3 sm:gap-4 mb-1 sm:mb-2 pt-3 sm:pt-6 border-t border-border">
//                   <img
//                     src={story.avatar}
//                     alt={story.name}
//                     className="w-10 h-10 sm:w-14 sm:h-14 rounded-full object-cover shrink-0"
//                   />
//                   <div className="min-w-0">
//                     <div className="font-bold text-sm sm:text-base truncate">{story.name}</div>
//                     <div className="text-xs sm:text-sm text-primary truncate">
//                       {t(story.roleKey, story.roleFallback)}
//                     </div>
//                   </div>
//                 </figcaption>
//               </article>
//             </div>
//           ))}
//         </div>
//       </div>
//     </section>
//   );
// }

// import { useRef } from "react";
// import { useTranslation } from "react-i18next";
// import { useGSAP } from "@gsap/react";
// import gsap from "gsap";
// import { ScrollTrigger } from "gsap/ScrollTrigger";
// import SectionHeading from "./SectionHeading1";

// gsap.registerPlugin(ScrollTrigger);

// interface Story {
//   quoteKey: string;
//   quoteFallback: string;
//   name: string;
//   roleKey: string;
//   roleFallback: string;
//   avatar: string;
// }

// const STORIES: Story[] = [
//   {
//     quoteKey: "story.amara.quote",
//     quoteFallback:
//       "The school fund meant I could keep studying instead of working the fields with my brothers. I want to be a doctor for my village.",
//     name: "Amara K.",
//     roleKey: "story.amara.role",
//     roleFallback: "Kenya — Education Programme",
//     avatar:
//       "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/misc/1531123897727-8f129e1688ce-VoaSptSsPluCWFGpGnIwmgEdorp82h.jpg",
//   },
//   {
//     quoteKey: "story.rahman.quote",
//     quoteFallback:
//       "After the flood took our home, HopeBridge helped us rebuild on higher ground. Our children finally have a safe place to grow up.",
//     name: "The Rahman Family",
//     roleKey: "story.rahman.role",
//     roleFallback: "Bangladesh — Emergency Relief",
//     avatar:
//       "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/stories/1609220136736-443140cffec6-LDlfSyJtL0TNduxg9hODlubLALCbxR.jpg",
//   },
//   {
//     quoteKey: "story.maya.quote",
//     quoteFallback:
//       "The medical fund covered the heart surgery we could never have paid for ourselves. Today she's running around like any seven-year-old should.",
//     name: "Maya's Mother",
//     roleKey: "story.maya.role",
//     roleFallback: "Nepal — Healthcare Programme",
//     avatar:
//       "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/stories/1516627145497-ae6968895b74-Rg8KLJoIWE7dqvwLGjCKiZoKg0zTtO.jpg",
//   },
// ];

// // Percentage-based trigger points (not fixed px) so timing scales the same
// // way on a short mobile viewport as on a tall desktop one.
// //
// // PEEK_START_PERCENT: how far down the viewport a card's top edge has to be
// // before it locks into the stack and starts receding. 50 ≈ "about half the
// // card is visible" at that moment, instead of it having already scrolled
// // fully into view before its own animation even starts.
// // const PEEK_START_PERCENT = 50;

// // Extra offset per card index, so consecutive cards don't all lock in at the
// // exact same spot — this small stagger is what produces the sliver of each
// // earlier, receded card peeking out above the current one.
// // const PIN_STEP_PERCENT = 1.5;

// const GAP_BELOW_HEADER_PX = 32;
// const PIN_STEP_PX = 14;
// // const CARD_END_MULTIPLIER = 0.9;

// // Scroll budget for a card's recede animation, as a multiple of *that
// // card's own* rendered height, measured live via offsetHeight. Anchoring
// // this to each card's own start ("+=") instead of one shared end point
// // guarantees every card — including the last two — gets a full, equal
// // runway to finish scaling/rotating, regardless of screen height. That's
// // what was cutting the ending short on mobile before.
// const CARD_END_MULTIPLIER = 0.9;

// export default function StoriesSection() {
//   const { t } = useTranslation();
//   // const sectionRef = useRef<HTMLElement>(null);
//   const sectionRef = useRef<HTMLDivElement>(null);

//   const headerRef = useRef<HTMLDivElement>(null); // add this

//   const wrapperRef = useRef<HTMLDivElement>(null);
//   const cardWrapperRefs = useRef<(HTMLDivElement | null)[]>([]);
//   // const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
//   const cardRefs = useRef<(HTMLElement | null)[]>([]);
//   const indicatorRef = useRef<HTMLDivElement>(null);
//   const indicatorDotRefs = useRef<(HTMLDivElement | null)[]>([]);

//   // useGSAP(
//   //   () => {
//   //     const wrapperEl = wrapperRef.current;
//   //     const cardWrappers = cardWrapperRefs.current.filter(Boolean) as HTMLDivElement[];
//   //     const cards = cardRefs.current.filter(Boolean) as HTMLDivElement[];
//   //     if (!wrapperEl || cardWrappers.length === 0) return;

//   //     // Uncapped ticker, no lag smoothing — the scrub tracks native scroll
//   //     // position 1:1 every animation frame, so it scales cleanly across
//   //     // 60/120/144Hz instead of chasing a time-smoothed target.
//   //     gsap.ticker.lagSmoothing(0);

//   //     const cardTriggers: ScrollTrigger[] = [];
//   //     let activeDotIndex = -1;

//   //     // Active dot = the highest-index card whose own trigger has started.
//   //     // Ties the indicator to real trigger state rather than a naive
//   //     // linear split of scroll progress.
//   //     const updateActiveDot = () => {
//   //       let idx = 0;
//   //       cardTriggers.forEach((st, i) => {
//   //         if (st.progress > 0) idx = i;
//   //       });
//   //       if (idx === activeDotIndex) return;
//   //       activeDotIndex = idx;
//   //       indicatorDotRefs.current.forEach((dot, i) => {
//   //         if (!dot) return;
//   //         dot.style.transform = i === idx ? "scaleY(1.7)" : "scaleY(1)";
//   //         dot.style.backgroundColor =
//   //           i === idx ? "hsl(var(--primary))" : "hsl(var(--primary) / 0.25)";
//   //       });
//   //     };

//   //     const showIndicator = () => {
//   //       if (indicatorRef.current) {
//   //         gsap.to(indicatorRef.current, { opacity: 1, duration: 0.3, overwrite: true });
//   //       }
//   //     };
//   //     const hideIndicator = () => {
//   //       if (indicatorRef.current) {
//   //         gsap.to(indicatorRef.current, { opacity: 0, duration: 0.3, overwrite: true });
//   //       }
//   //     };

//   //     cardWrappers.forEach((cardWrapper, i) => {
//   //       const card = cards[i];
//   //       if (!card) return;

//   //       const isFirst = i === 0;
//   //       const isLast = i === cardWrappers.length - 1;
//   //       const scale = isLast ? 1 : 0.9 + 0.025 * i;
//   //       const rotation = isLast ? 0 : -10;

//   //       const tween = gsap.to(card, {
//   //         scale,
//   //         rotationX: rotation,
//   //         transformOrigin: "top center",
//   //         ease: "none",
//   //         force3D: true,
//   //         scrollTrigger: {
//   //           trigger: cardWrapper,
//   //           start: `top ${PEEK_START_PERCENT + PIN_STEP_PERCENT * i}%`,
//   //           end: () => `+=${cardWrapper.offsetHeight * CARD_END_MULTIPLIER}`,
//   //           scrub: true,
//   //           anticipatePin: 1,
//   //           fastScrollEnd: true,
//   //           invalidateOnRefresh: true,
//   //           pin: cardWrapper,
//   //           pinSpacing: false,
//   //           onUpdate: updateActiveDot,
//   //           onEnter: isFirst ? showIndicator : undefined,
//   //           onLeaveBack: isFirst ? hideIndicator : undefined,
//   //           onLeave: isLast ? hideIndicator : undefined,
//   //           onEnterBack: isLast ? showIndicator : undefined,
//   //           // markers: { indent: 100 * i, startColor: "#0ae448", endColor: "#fec5fb", fontSize: "14px" },
//   //           id: `story-card-${i + 1}`,
//   //         },
//   //       });

//   //       if (tween.scrollTrigger) cardTriggers.push(tween.scrollTrigger);
//   //     });

//   //     const resizeObserver = new ResizeObserver(() => ScrollTrigger.refresh());
//   //     resizeObserver.observe(wrapperEl);

//   //     return () => resizeObserver.disconnect();
//   //   },
//   //   { scope: sectionRef }
//   // );

// //   useGSAP(
// //   () => {
// //     const wrapperEl = wrapperRef.current;
// //     const cardWrappers = cardWrapperRefs.current.filter(Boolean) as HTMLDivElement[];
// //     const cards = cardRefs.current.filter(Boolean) as HTMLDivElement[];
// //     if (!wrapperEl || cardWrappers.length === 0) return;

// //     gsap.ticker.lagSmoothing(0);

// //     const cardTriggers: ScrollTrigger[] = [];
// //     let activeDotIndex = -1;

// //     const updateActiveDot = () => {
// //       let idx = 0;
// //       cardTriggers.forEach((st, i) => {
// //         if (st.progress > 0) idx = i;
// //       });
// //       if (idx === activeDotIndex) return;
// //       activeDotIndex = idx;
// //       indicatorDotRefs.current.forEach((dot, i) => {
// //         if (!dot) return;
// //         dot.style.transform = i === idx ? "scaleY(1.7)" : "scaleY(1)";
// //         dot.style.backgroundColor =
// //           i === idx ? "hsl(var(--primary))" : "hsl(var(--primary) / 0.25)";
// //       });
// //     };

// //     const showIndicator = () => {
// //       if (indicatorRef.current) {
// //         gsap.to(indicatorRef.current, { opacity: 1, duration: 0.3, overwrite: true });
// //       }
// //     };
// //     const hideIndicator = () => {
// //       if (indicatorRef.current) {
// //         gsap.to(indicatorRef.current, { opacity: 0, duration: 0.3, overwrite: true });
// //       }
// //     };

// //     // Where a card's pin engages: just below the sticky header's *actual*
// //     // rendered height (read live at refresh time, not assumed), plus a
// //     // flat breathing-room gap, plus this card's stagger offset.
// //     const pinStart = (i: number) => () =>
// //       `top ${(headerRef.current?.offsetHeight ?? 0) + GAP_BELOW_HEADER_PX + PIN_STEP_PX * i}px`;

// //     cardWrappers.forEach((cardWrapper, i) => {
// //       const card = cards[i];
// //       if (!card) return;

// //       const isFirst = i === 0;
// //       const isLast = i === cardWrappers.length - 1;
// //       const scale = isLast ? 1 : 0.9 + 0.025 * i;
// //       const rotation = isLast ? 0 : -10;

// //       const tween = gsap.to(card, {
// //         scale,
// //         rotationX: rotation,
// //         transformOrigin: "top center",
// //         ease: "none",
// //         force3D: true,
// //         scrollTrigger: {
// //           trigger: cardWrapper,
// //           start: pinStart(i),
// //           // Every card gets its own relative runway EXCEPT the last one:
// //           // that pin's release is anchored to the wrapper's own bottom
// //           // instead, so it can never outlive the section's actual content
// //           // and bleed into whatever comes next. Its old "+=" runway had
// //           // no ceiling tied to the DOM, so on some screens it kept the
// //           // card fixed on screen after the wrapper had already ended.
// //           ...(isLast
// //             ? { endTrigger: wrapperEl, end: "bottom top" }
// //             : { end: () => `+=${cardWrapper.offsetHeight * CARD_END_MULTIPLIER}` }),
// //           scrub: true,
// //           anticipatePin: 1,
// //           fastScrollEnd: true,
// //           invalidateOnRefresh: true,
// //           pin: cardWrapper,
// //           pinSpacing: false,
// //           onUpdate: updateActiveDot,
// //           onEnter: isFirst ? showIndicator : undefined,
// //           onLeaveBack: isFirst ? hideIndicator : undefined,
// //           onLeave: isLast ? hideIndicator : undefined,
// //           onEnterBack: isLast ? showIndicator : undefined,
// //           id: `story-card-${i + 1}`,
// //         },
// //       });

// //       if (tween.scrollTrigger) cardTriggers.push(tween.scrollTrigger);
// //     });

// //     const resizeObserver = new ResizeObserver(() => ScrollTrigger.refresh());
// //     resizeObserver.observe(wrapperEl);
// //     if (headerRef.current) resizeObserver.observe(headerRef.current); // new — header height can change independently of the wrapper

// //     return () => resizeObserver.disconnect();
// //   },
// //   { scope: sectionRef }
// // );

// useGSAP(
//     () => {
//       const wrapperEl = wrapperRef.current;
//       const cardWrappers = cardWrapperRefs.current.filter(Boolean) as HTMLDivElement[];
//       const cards = cardRefs.current.filter(Boolean) as HTMLDivElement[];
//       if (!wrapperEl || cardWrappers.length === 0) return;

//       gsap.ticker.lagSmoothing(0);

//       const cardTriggers: ScrollTrigger[] = [];
//       let activeDotIndex = -1;

//       const updateActiveDot = () => {
//         let idx = 0;
//         cardTriggers.forEach((st, i) => {
//           if (st.progress > 0) idx = i;
//         });
//         if (idx === activeDotIndex) return;
//         activeDotIndex = idx;
//         indicatorDotRefs.current.forEach((dot, i) => {
//           if (!dot) return;
//           dot.style.transform = i === idx ? "scaleY(1.7)" : "scaleY(1)";
//           dot.style.backgroundColor =
//             i === idx ? "hsl(var(--primary))" : "hsl(var(--primary) / 0.25)";
//         });
//       };

//       const showIndicator = () => {
//         if (indicatorRef.current) {
//           gsap.to(indicatorRef.current, { opacity: 1, duration: 0.3, overwrite: true });
//         }
//       };
//       const hideIndicator = () => {
//         if (indicatorRef.current) {
//           gsap.to(indicatorRef.current, { opacity: 0, duration: 0.3, overwrite: true });
//         }
//       };

//       const pinStart = (i: number) => () =>
//         `top ${(headerRef.current?.offsetHeight ?? 0) + GAP_BELOW_HEADER_PX + PIN_STEP_PX * i}px`;

//       cardWrappers.forEach((cardWrapper, i) => {
//         const card = cards[i];
//         if (!card) return;

//         const isFirst = i === 0;
//         const isLast = i === cardWrappers.length - 1;
//         const scale = isLast ? 1 : 0.9 + 0.025 * i;
//         const rotation = isLast ? 0 : -10;

//         // 1. PINNING TRIGGER
//         // Separated from the animation. This ensures EVERY card stays pinned 
//         // to the viewport (building the stack) until the very end of the wrapper section.
//         ScrollTrigger.create({
//           trigger: cardWrapper,
//           start: pinStart(i),
//           endTrigger: wrapperEl,
//           end: "bottom top", 
//           pin: cardWrapper,
//           pinSpacing: false,
//           anticipatePin: 1,
//           invalidateOnRefresh: true,
//           id: `pin-card-${i + 1}`,
//         });

//         // 2. ANIMATION TRIGGER
//         // Retains your exact scaling math. The visual scale happens over 
//         // the card's local runway, but it won't prematurely slide up anymore.
//         const tween = gsap.to(card, {
//           scale,
//           rotationX: rotation,
//           transformOrigin: "top center",
//           ease: "none",
//           force3D: true,
//           scrollTrigger: {
//             trigger: cardWrapper,
//             start: pinStart(i),
//             ...(isLast
//               ? { endTrigger: wrapperEl, end: "bottom top" }
//               : { end: () => `+=${cardWrapper.offsetHeight * CARD_END_MULTIPLIER}` }),
//             scrub: true,
//             fastScrollEnd: true,
//             invalidateOnRefresh: true,
//             onUpdate: updateActiveDot,
//             onEnter: isFirst ? showIndicator : undefined,
//             onLeaveBack: isFirst ? hideIndicator : undefined,
//             onLeave: isLast ? hideIndicator : undefined,
//             onEnterBack: isLast ? showIndicator : undefined,
//             id: `anim-card-${i + 1}`,
//           },
//         });

//         if (tween.scrollTrigger) cardTriggers.push(tween.scrollTrigger);
//       });

//       const resizeObserver = new ResizeObserver(() => ScrollTrigger.refresh());
//       resizeObserver.observe(wrapperEl);
//       if (headerRef.current) resizeObserver.observe(headerRef.current);

//       return () => resizeObserver.disconnect();
//     },
//     { scope: sectionRef }
//   );

//   return (
//     // <section id="stories" ref={sectionRef} className="relative">
//     <section id="stories" ref={sectionRef} className="relative">
//       <div className="container mx-auto px-4">
//         {/* Sticky heading — pinned to the top of the viewport for the whole
//             scroll distance of the card stack below it. */}
//         <div 
//           ref={headerRef}
//         className="sticky top-0 z-20 bg-background/90 backdrop-blur-sm pt-16 sm:pt-24 lg:pt-28 pb-6 sm:pb-8">
//           <SectionHeading
//             align="center"
//             kicker={t("stories.kicker", "In Their Words")}
//             title={t(
//               "stories.title",
//               "Stories from the other end of a donation"
//             )}
//             className="mx-auto"
//           />
//         </div>

//         <div
//           ref={wrapperRef}
//           className="relative z-10 mx-auto w-full max-w-2xl pb-16 sm:pb-24 lg:pb-32"
//         >
//           {STORIES.map((story, i) => (
//             <div
//               key={story.name}
//               ref={(el) => {
//                 cardWrapperRefs.current[i] = el;
//               }}
//               className="mb-[50px] last:mb-0 w-full"
//               style={{ perspective: "500px" }}
//             >
//               <article
//                 ref={(el) => {
//                   cardRefs.current[i] = el;
//                 }}
//                 className="flex h-[360px] xs:h-[380px] sm:h-[420px] md:h-[450px] lg:h-[460px] w-full flex-col justify-between rounded-2xl sm:rounded-3xl bg-card p-5 xs:p-6 sm:p-8 lg:p-10 will-change-transform [transform:translateZ(0)]"
//                 style={{
//                   border: "1px solid hsl(var(--border))",
//                   boxShadow: `
//                     0 0 0 1px hsl(var(--border) / 0.5),
//                     0 12px 24px hsl(var(--foreground) / 0.08)
//                   `,
//                   backfaceVisibility: "hidden",
//                 }}
//               >
//                 <div>
//                   <span className="font-display text-3xl sm:text-4xl lg:text-5xl text-primary/20 mb-1 sm:mb-2 block leading-none">
//                     &ldquo;
//                   </span>
//                   <blockquote className="text-base xs:text-lg sm:text-xl lg:text-2xl leading-snug sm:leading-relaxed font-medium pb-2 sm:pb-4">
//                     {t(story.quoteKey, story.quoteFallback)}
//                   </blockquote>
//                 </div>

//                 <figcaption className="flex items-center gap-3 sm:gap-4 mb-1 sm:mb-2 pt-3 sm:pt-6 border-t border-border">
//                   <img
//                     src={story.avatar}
//                     alt={story.name}
//                     className="w-10 h-10 sm:w-14 sm:h-14 rounded-full object-cover shrink-0"
//                   />
//                   <div className="min-w-0">
//                     <div className="font-bold text-sm sm:text-base truncate">{story.name}</div>
//                     <div className="text-xs sm:text-sm text-primary truncate">
//                       {t(story.roleKey, story.roleFallback)}
//                     </div>
//                   </div>
//                 </figcaption>
//               </article>
//             </div>
//           ))}
//         </div>
//       </div>

//       {/* Side progress indicator — replaces the old bottom dots. Fixed to
//           the viewport edge, fades in/out as the stack enters/leaves view. */}
//       <div
//         ref={indicatorRef}
//         className="fixed right-3 sm:right-6 lg:right-10 top-1/2 -translate-y-1/2 z-30 flex flex-col items-center gap-2.5 sm:gap-3 opacity-0 pointer-events-none"
//         aria-hidden="true"
//       >
//         {STORIES.map((_, i) => (
//           <div
//             key={i}
//             ref={(el) => {
//               indicatorDotRefs.current[i] = el;
//             }}
//             className="h-4 sm:h-5 w-1 sm:w-1.5 rounded-full bg-primary/25 origin-center transition-[transform,background-color] duration-300 ease-out"
//           />
//         ))}
//       </div>
//     </section>
//   );
// }

// import { useRef } from "react";
// import { useTranslation } from "react-i18next";
// import { useGSAP } from "@gsap/react";
// import gsap from "gsap";
// import { ScrollTrigger } from "gsap/ScrollTrigger";
// import SectionHeading from "./SectionHeading1";

// gsap.registerPlugin(ScrollTrigger);

// interface Story {
//   quoteKey: string;
//   quoteFallback: string;
//   name: string;
//   roleKey: string;
//   roleFallback: string;
//   avatar: string;
// }

// const STORIES: Story[] = [
//   {
//     quoteKey: "story.amara.quote",
//     quoteFallback:
//       "The school fund meant I could keep studying instead of working the fields with my brothers. I want to be a doctor for my village.",
//     name: "Amara K.",
//     roleKey: "story.amara.role",
//     roleFallback: "Kenya — Education Programme",
//     avatar:
//       "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/misc/1531123897727-8f129e1688ce-VoaSptSsPluCWFGpGnIwmgEdorp82h.jpg",
//   },
//   {
//     quoteKey: "story.rahman.quote",
//     quoteFallback:
//       "After the flood took our home, HopeBridge helped us rebuild on higher ground. Our children finally have a safe place to grow up.",
//     name: "The Rahman Family",
//     roleKey: "story.rahman.role",
//     roleFallback: "Bangladesh — Emergency Relief",
//     avatar:
//       "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/stories/1609220136736-443140cffec6-LDlfSyJtL0TNduxg9hODlubLALCbxR.jpg",
//   },
//   {
//     quoteKey: "story.maya.quote",
//     quoteFallback:
//       "The medical fund covered the heart surgery we could never have paid for ourselves. Today she's running around like any seven-year-old should.",
//     name: "Maya's Mother",
//     roleKey: "story.maya.role",
//     roleFallback: "Nepal — Healthcare Programme",
//     avatar:
//       "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/stories/1516627145497-ae6968895b74-Rg8KLJoIWE7dqvwLGjCKiZoKg0zTtO.jpg",
//   },
// ];

// const GAP_BELOW_HEADER_PX = 24;
// const PIN_STEP_PX = 14;
// const CARD_END_MULTIPLIER = 0.9;

// export default function StoriesSection() {
//   const { t } = useTranslation();
//   const sectionRef = useRef<HTMLDivElement>(null);
//   const headerRef = useRef<HTMLDivElement>(null);
//   const wrapperRef = useRef<HTMLDivElement>(null);
//   const cardWrapperRefs = useRef<(HTMLDivElement | null)[]>([]);
//   const cardRefs = useRef<(HTMLElement | null)[]>([]);
//   const indicatorRef = useRef<HTMLDivElement>(null);
//   const indicatorDotRefs = useRef<(HTMLDivElement | null)[]>([]);

//   useGSAP(
//     () => {
//       const wrapperEl = wrapperRef.current;
//       const cardWrappers = cardWrapperRefs.current.filter(Boolean) as HTMLDivElement[];
//       const cards = cardRefs.current.filter(Boolean) as HTMLDivElement[];
//       if (!wrapperEl || cardWrappers.length === 0) return;

//       gsap.ticker.lagSmoothing(0);

//       // Dynamically calculate sticky offset relative to the sticky header height
//       const updateStickyTops = () => {
//         const headerHeight = headerRef.current?.offsetHeight ?? 0;
//         cardWrappers.forEach((cardWrapper, i) => {
//           const topOffset = headerHeight + GAP_BELOW_HEADER_PX + PIN_STEP_PX * i;
//           cardWrapper.style.position = "sticky";
//           cardWrapper.style.top = `${topOffset}px`;
//         });
//       };

//       updateStickyTops();

//       const cardTriggers: ScrollTrigger[] = [];
//       let activeDotIndex = -1;

//       const updateActiveDot = () => {
//         let idx = 0;
//         cardTriggers.forEach((st, i) => {
//           if (st.progress > 0) idx = i;
//         });
//         if (idx === activeDotIndex) return;
//         activeDotIndex = idx;
//         indicatorDotRefs.current.forEach((dot, i) => {
//           if (!dot) return;
//           dot.style.transform = i === idx ? "scaleY(1.7)" : "scaleY(1)";
//           dot.style.backgroundColor =
//             i === idx ? "hsl(var(--primary))" : "hsl(var(--primary) / 0.25)";
//         });
//       };

//       const showIndicator = () => {
//         if (indicatorRef.current) {
//           gsap.to(indicatorRef.current, { opacity: 1, duration: 0.3, overwrite: true });
//         }
//       };
//       const hideIndicator = () => {
//         if (indicatorRef.current) {
//           gsap.to(indicatorRef.current, { opacity: 0, duration: 0.3, overwrite: true });
//         }
//       };

//       const pinStart = (i: number) => () =>
//         `top ${(headerRef.current?.offsetHeight ?? 0) + GAP_BELOW_HEADER_PX + PIN_STEP_PX * i}px`;

//       cardWrappers.forEach((cardWrapper, i) => {
//         const card = cards[i];
//         if (!card) return;

//         const isFirst = i === 0;
//         const isLast = i === cardWrappers.length - 1;
//         const scale = isLast ? 1 : 0.9 + 0.025 * i;
//         const rotation = isLast ? 0 : -10;

//         const tween = gsap.to(card, {
//           scale,
//           rotationX: rotation,
//           transformOrigin: "top center",
//           ease: "none",
//           force3D: true,
//           scrollTrigger: {
//             trigger: cardWrapper,
//             start: pinStart(i),
//             ...(isLast
//               ? { endTrigger: wrapperEl, end: "bottom top" }
//               : { end: () => `+=${cardWrapper.offsetHeight * CARD_END_MULTIPLIER}` }),
//             scrub: true,
//             invalidateOnRefresh: true,
//             onUpdate: updateActiveDot,
//             onEnter: isFirst ? showIndicator : undefined,
//             onLeaveBack: isFirst ? hideIndicator : undefined,
//             onLeave: isLast ? hideIndicator : undefined,
//             onEnterBack: isLast ? showIndicator : undefined,
//             id: `anim-card-${i + 1}`,
//           },
//         });

//         if (tween.scrollTrigger) cardTriggers.push(tween.scrollTrigger);
//       });

//       const resizeObserver = new ResizeObserver(() => {
//         updateStickyTops();
//         ScrollTrigger.refresh();
//       });
//       resizeObserver.observe(wrapperEl);
//       if (headerRef.current) resizeObserver.observe(headerRef.current);

//       return () => resizeObserver.disconnect();
//     },
//     { scope: sectionRef }
//   );

//   return (
//     <section id="stories" ref={sectionRef} className="relative">
//       {/* 
//         Unified Sticky Container: Header AND Cards are siblings inside wrapperRef.
//         Because they share the exact same sticky parent boundary, when wrapperRef 
//         reaches its end, the header and the stacked cards slide UP together as one unit.
//       */}
//       <div
//         ref={wrapperRef}
//         className="container mx-auto px-4 max-w-2xl pb-16 sm:pb-24 lg:pb-32"
//       >
//         {/* Sticky Header */}
//         <div
//           ref={headerRef}
//           className="sticky top-0 z-30 bg-background/90 backdrop-blur-sm pt-16 sm:pt-24 lg:pt-28 pb-6 sm:pb-8"
//         >
//           <SectionHeading
//             align="center"
//             kicker={t("stories.kicker", "In Their Words")}
//             title={t(
//               "stories.title",
//               "Stories from the other end of a donation"
//             )}
//             className="mx-auto"
//           />
//         </div>

//         {/* Stacked Cards */}
//         {STORIES.map((story, i) => (
//           <div
//             key={story.name}
//             ref={(el) => {
//               cardWrapperRefs.current[i] = el;
//             }}
//             className="mb-[50px] last:mb-0 w-full"
//             style={{
//               perspective: "500px",
//               zIndex: 10 + i, // Layer cards sequentially over each other
//             }}
//           >
//             <article
//               ref={(el) => {
//                 cardRefs.current[i] = el;
//               }}
//               className="flex h-[360px] xs:h-[380px] sm:h-[420px] md:h-[450px] lg:h-[460px] w-full flex-col justify-between rounded-2xl sm:rounded-3xl bg-card p-5 xs:p-6 sm:p-8 lg:p-10 will-change-transform [transform:translateZ(0)]"
//               style={{
//                 border: "1px solid hsl(var(--border))",
//                 boxShadow: `
//                   0 0 0 1px hsl(var(--border) / 0.5),
//                   0 12px 24px hsl(var(--foreground) / 0.08)
//                 `,
//                 backfaceVisibility: "hidden",
//               }}
//             >
//               <div>
//                 <span className="font-display text-3xl sm:text-4xl lg:text-5xl text-primary/20 mb-1 sm:mb-2 block leading-none">
//                   &ldquo;
//                 </span>
//                 <blockquote className="text-base xs:text-lg sm:text-xl lg:text-2xl leading-snug sm:leading-relaxed font-medium pb-2 sm:pb-4">
//                   {t(story.quoteKey, story.quoteFallback)}
//                 </blockquote>
//               </div>

//               <figcaption className="flex items-center gap-3 sm:gap-4 mb-1 sm:mb-2 pt-3 sm:pt-6 border-t border-border">
//                 <img
//                   src={story.avatar}
//                   alt={story.name}
//                   className="w-10 h-10 sm:w-14 sm:h-14 rounded-full object-cover shrink-0"
//                 />
//                 <div className="min-w-0">
//                   <div className="font-bold text-sm sm:text-base truncate">{story.name}</div>
//                   <div className="text-xs sm:text-sm text-primary truncate">
//                     {t(story.roleKey, story.roleFallback)}
//                   </div>
//                 </div>
//               </figcaption>
//             </article>
//           </div>
//         ))}
//       </div>

//       {/* Progress Dots Indicator */}
//       <div
//         ref={indicatorRef}
//         className="fixed right-3 sm:right-6 lg:right-10 top-1/2 -translate-y-1/2 z-40 flex flex-col items-center gap-2.5 sm:gap-3 opacity-0 pointer-events-none"
//         aria-hidden="true"
//       >
//         {STORIES.map((_, i) => (
//           <div
//             key={i}
//             ref={(el) => {
//               indicatorDotRefs.current[i] = el;
//             }}
//             className="h-4 sm:h-5 w-1 sm:w-1.5 rounded-full bg-primary/25 origin-center transition-[transform,background-color] duration-300 ease-out"
//           />
//         ))}
//       </div>
//     </section>
//   );
// }

// import { useRef } from "react";
// import { useTranslation } from "react-i18next";
// import { useGSAP } from "@gsap/react";
// import gsap from "gsap";
// import { ScrollTrigger } from "gsap/ScrollTrigger";
// import SectionHeading from "./SectionHeading1";

// gsap.registerPlugin(ScrollTrigger);

// interface Story {
//   quoteKey: string;
//   quoteFallback: string;
//   name: string;
//   roleKey: string;
//   roleFallback: string;
//   avatar: string;
// }

// const STORIES: Story[] = [
//   {
//     quoteKey: "story.amara.quote",
//     quoteFallback:
//       "The school fund meant I could keep studying instead of working the fields with my brothers. I want to be a doctor for my village.",
//     name: "Amara K.",
//     roleKey: "story.amara.role",
//     roleFallback: "Kenya — Education Programme",
//     avatar:
//       "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/misc/1531123897727-8f129e1688ce-VoaSptSsPluCWFGpGnIwmgEdorp82h.jpg",
//   },
//   {
//     quoteKey: "story.rahman.quote",
//     quoteFallback:
//       "After the flood took our home, HopeBridge helped us rebuild on higher ground. Our children finally have a safe place to grow up.",
//     name: "The Rahman Family",
//     roleKey: "story.rahman.role",
//     roleFallback: "Bangladesh — Emergency Relief",
//     avatar:
//       "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/stories/1609220136736-443140cffec6-LDlfSyJtL0TNduxg9hODlubLALCbxR.jpg",
//   },
//   {
//     quoteKey: "story.maya.quote",
//     quoteFallback:
//       "The medical fund covered the heart surgery we could never have paid for ourselves. Today she's running around like any seven-year-old should.",
//     name: "Maya's Mother",
//     roleKey: "story.maya.role",
//     roleFallback: "Nepal — Healthcare Programme",
//     avatar:
//       "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/stories/1516627145497-ae6968895b74-Rg8KLJoIWE7dqvwLGjCKiZoKg0zTtO.jpg",
//   },
// ];

// const PIN_STEP_PX = 14;

// export default function StoriesSection() {
//   const { t } = useTranslation();
//   const sectionRef = useRef<HTMLDivElement>(null);
//   const wrapperRef = useRef<HTMLDivElement>(null);
//   const cardWrapperRefs = useRef<(HTMLDivElement | null)[]>([]);
//   const cardRefs = useRef<(HTMLElement | null)[]>([]);
//   const indicatorRef = useRef<HTMLDivElement>(null);
//   const indicatorDotRefs = useRef<(HTMLDivElement | null)[]>([]);

//   useGSAP(
//     () => {
//       const wrapperEl = wrapperRef.current;
//       const cardWrappers = cardWrapperRefs.current.filter(Boolean) as HTMLDivElement[];
//       const cards = cardRefs.current.filter(Boolean) as HTMLElement[];
//       if (!wrapperEl || cardWrappers.length === 0) return;

//       gsap.ticker.lagSmoothing(0);

//       // Position cards 2+ off-screen at the start
//       cardWrappers.forEach((wrapper, i) => {
//         if (i > 0) {
//           gsap.set(wrapper, { y: window.innerHeight });
//         }
//       });

//       // Master Timeline: Pin wrapperRef while cards scrub into position
//       const tl = gsap.timeline({
//         scrollTrigger: {
//           trigger: wrapperEl,
//           start: "top top",
//           end: () => `+=${window.innerHeight * 1.5}`, // Total scroll distance for stacking
//           pin: true,
//           pinSpacing: true,
//           scrub: 0.5,
//           invalidateOnRefresh: true,
//           onUpdate: (self) => {
//             const total = cardWrappers.length;
//             const activeIdx = Math.min(Math.floor(self.progress * total), total - 1);

//             indicatorDotRefs.current.forEach((dot, i) => {
//               if (!dot) return;
//               dot.style.transform = i === activeIdx ? "scaleY(1.7)" : "scaleY(1)";
//               dot.style.backgroundColor =
//                 i === activeIdx ? "hsl(var(--primary))" : "hsl(var(--primary) / 0.25)";
//             });
//           },
//           onEnter: () => {
//             if (indicatorRef.current) {
//               gsap.to(indicatorRef.current, { opacity: 1, duration: 0.3, overwrite: true });
//             }
//           },
//           onLeave: () => {
//             if (indicatorRef.current) {
//               gsap.to(indicatorRef.current, { opacity: 0, duration: 0.3, overwrite: true });
//             }
//           },
//           onEnterBack: () => {
//             if (indicatorRef.current) {
//               gsap.to(indicatorRef.current, { opacity: 1, duration: 0.3, overwrite: true });
//             }
//           },
//           onLeaveBack: () => {
//             if (indicatorRef.current) {
//               gsap.to(indicatorRef.current, { opacity: 0, duration: 0.3, overwrite: true });
//             }
//           },
//         },
//       });

//       // Build step sequence: slide each card up while scaling down previous cards
//       cardWrappers.forEach((cardWrapper, i) => {
//         if (i === 0) return;

//         const prevCards = cards.slice(0, i);

//         // 1. Slide current card up into its stacked position
//         tl.to(
//           cardWrapper,
//           {
//             y: PIN_STEP_PX * i,
//             ease: "power1.inOut",
//             duration: 1,
//           },
//           `step-${i}`
//         );

//         // 2. Scale & rotate previous cards to create depth
//         prevCards.forEach((prevCard, prevIdx) => {
//           const depth = i - prevIdx;
//           tl.to(
//             prevCard,
//             {
//               scale: 1 - depth * 0.035,
//               rotationX: -6 * depth,
//               transformOrigin: "top center",
//               ease: "power1.inOut",
//               duration: 1,
//             },
//             `step-${i}`
//           );
//         });
//       });
//     },
//     { scope: sectionRef }
//   );

//   return (
//     <section id="stories" ref={sectionRef} className="relative">
//       {/* 
//         Parent Container: Pinned by GSAP during scroll.
//         When pinned, header and cards remain fixed together in the viewport.
//         When unpinned, the entire block scrolls away seamlessly.
//       */}
//       <div
//         ref={wrapperRef}
//         className="container mx-auto px-4 max-w-2xl min-h-screen flex flex-col justify-start pb-16 sm:pb-24 lg:pb-32"
//       >
//         {/* Header */}
//         <div className="pt-16 sm:pt-24 lg:pt-28 pb-6 sm:pb-8">
//           <SectionHeading
//             align="center"
//             kicker={t("stories.kicker", "In Their Words")}
//             title={t(
//               "stories.title",
//               "Stories from the other end of a donation"
//             )}
//             className="mx-auto"
//           />
//         </div>

//         {/* Stacked Cards Area */}
//         <div className="relative w-full">
//           {STORIES.map((story, i) => (
//             <div
//               key={story.name}
//               ref={(el) => {
//                 cardWrapperRefs.current[i] = el;
//               }}
//               className="w-full"
//               style={{
//                 perspective: "500px",
//                 position: i === 0 ? "relative" : "absolute",
//                 top: 0,
//                 left: 0,
//                 zIndex: 10 + i,
//               }}
//             >
//               <article
//                 ref={(el) => {
//                   cardRefs.current[i] = el;
//                 }}
//                 className="flex h-[360px] xs:h-[380px] sm:h-[420px] md:h-[450px] lg:h-[460px] w-full flex-col justify-between rounded-2xl sm:rounded-3xl bg-card p-5 xs:p-6 sm:p-8 lg:p-10 will-change-transform [transform:translateZ(0)]"
//                 style={{
//                   border: "1px solid hsl(var(--border))",
//                   boxShadow: `
//                     0 0 0 1px hsl(var(--border) / 0.5),
//                     0 12px 24px hsl(var(--foreground) / 0.08)
//                   `,
//                   backfaceVisibility: "hidden",
//                 }}
//               >
//                 <div>
//                   <span className="font-display text-3xl sm:text-4xl lg:text-5xl text-primary/20 mb-1 sm:mb-2 block leading-none">
//                     &ldquo;
//                   </span>
//                   <blockquote className="text-base xs:text-lg sm:text-xl lg:text-2xl leading-snug sm:leading-relaxed font-medium pb-2 sm:pb-4">
//                     {t(story.quoteKey, story.quoteFallback)}
//                   </blockquote>
//                 </div>

//                 <figcaption className="flex items-center gap-3 sm:gap-4 mb-1 sm:mb-2 pt-3 sm:pt-6 border-t border-border">
//                   <img
//                     src={story.avatar}
//                     alt={story.name}
//                     className="w-10 h-10 sm:w-14 sm:h-14 rounded-full object-cover shrink-0"
//                   />
//                   <div className="min-w-0">
//                     <div className="font-bold text-sm sm:text-base truncate">{story.name}</div>
//                     <div className="text-xs sm:text-sm text-primary truncate">
//                       {t(story.roleKey, story.roleFallback)}
//                     </div>
//                   </div>
//                 </figcaption>
//               </article>
//             </div>
//           ))}
//         </div>
//       </div>

//       {/* Progress Dots Indicator */}
//       <div
//         ref={indicatorRef}
//         className="fixed right-3 sm:right-6 lg:right-10 top-1/2 -translate-y-1/2 z-40 flex flex-col items-center gap-2.5 sm:gap-3 opacity-0 pointer-events-none"
//         aria-hidden="true"
//       >
//         {STORIES.map((_, i) => (
//           <div
//             key={i}
//             ref={(el) => {
//               indicatorDotRefs.current[i] = el;
//             }}
//             className="h-4 sm:h-5 w-1 sm:w-1.5 rounded-full bg-primary/25 origin-center transition-[transform,background-color] duration-300 ease-out"
//           />
//         ))}
//       </div>
//     </section>
//   );
// }

// import { useRef } from "react";
// import { useTranslation } from "react-i18next";
// import { useGSAP } from "@gsap/react";
// import gsap from "gsap";
// import { ScrollTrigger } from "gsap/ScrollTrigger";
// import SectionHeading from "./SectionHeading1";

// gsap.registerPlugin(ScrollTrigger);

// interface Story {
//   quoteKey: string;
//   quoteFallback: string;
//   name: string;
//   roleKey: string;
//   roleFallback: string;
//   avatar: string;
// }

// const STORIES: Story[] = [
//   {
//     quoteKey: "story.amara.quote",
//     quoteFallback:
//       "The school fund meant I could keep studying instead of working the fields with my brothers. I want to be a doctor for my village.",
//     name: "Amara K.",
//     roleKey: "story.amara.role",
//     roleFallback: "Kenya — Education Programme",
//     avatar:
//       "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/misc/1531123897727-8f129e1688ce-VoaSptSsPluCWFGpGnIwmgEdorp82h.jpg",
//   },
//   {
//     quoteKey: "story.rahman.quote",
//     quoteFallback:
//       "After the flood took our home, HopeBridge helped us rebuild on higher ground. Our children finally have a safe place to grow up.",
//     name: "The Rahman Family",
//     roleKey: "story.rahman.role",
//     roleFallback: "Bangladesh — Emergency Relief",
//     avatar:
//       "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/stories/1609220136736-443140cffec6-LDlfSyJtL0TNduxg9hODlubLALCbxR.jpg",
//   },
//   {
//     quoteKey: "story.maya.quote",
//     quoteFallback:
//       "The medical fund covered the heart surgery we could never have paid for ourselves. Today she's running around like any seven-year-old should.",
//     name: "Maya's Mother",
//     roleKey: "story.maya.role",
//     roleFallback: "Nepal — Healthcare Programme",
//     avatar:
//       "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/stories/1516627145497-ae6968895b74-Rg8KLJoIWE7dqvwLGjCKiZoKg0zTtO.jpg",
//   },
// ];

// const PIN_STEP_PX = 14;

// export default function StoriesSection() {
//   const { t } = useTranslation();
//   const sectionRef = useRef<HTMLDivElement>(null);
//   const wrapperRef = useRef<HTMLDivElement>(null);
//   const cardWrapperRefs = useRef<(HTMLDivElement | null)[]>([]);
//   const cardRefs = useRef<(HTMLElement | null)[]>([]);
//   const indicatorRef = useRef<HTMLDivElement>(null);
//   const indicatorDotRefs = useRef<(HTMLDivElement | null)[]>([]);

//   useGSAP(
//     () => {
//       const wrapperEl = wrapperRef.current;
//       const cardWrappers = cardWrapperRefs.current.filter(Boolean) as HTMLDivElement[];
//       const cards = cardRefs.current.filter(Boolean) as HTMLElement[];
//       if (!wrapperEl || cardWrappers.length === 0) return;

//       gsap.ticker.lagSmoothing(0);

//       // Master Timeline: Pin wrapperRef while cards scrub into position
//       const tl = gsap.timeline({
//         scrollTrigger: {
//           trigger: wrapperEl,
//           start: "top top",
//           // Reduce scroll distance to 1x screen height on mobile for snappier animation
//           end: () => `+=${window.innerHeight * (window.innerWidth < 640 ? 1 : 1.5)}`,
//           pin: true,
//           pinSpacing: true,
//           scrub: 0.5,
//           invalidateOnRefresh: true,
//           onUpdate: (self) => {
//             const total = cardWrappers.length;
//             const activeIdx = Math.min(Math.floor(self.progress * total), total - 1);

//             indicatorDotRefs.current.forEach((dot, i) => {
//               if (!dot) return;
//               dot.style.transform = i === activeIdx ? "scaleY(1.7)" : "scaleY(1)";
//               dot.style.backgroundColor =
//                 i === activeIdx ? "hsl(var(--primary))" : "hsl(var(--primary) / 0.25)";
//             });
//           },
//           onEnter: () => gsap.to(indicatorRef.current, { opacity: 1, duration: 0.3, overwrite: true }),
//           onLeave: () => gsap.to(indicatorRef.current, { opacity: 0, duration: 0.3, overwrite: true }),
//           onEnterBack: () => gsap.to(indicatorRef.current, { opacity: 1, duration: 0.3, overwrite: true }),
//           onLeaveBack: () => gsap.to(indicatorRef.current, { opacity: 0, duration: 0.3, overwrite: true }),
//         },
//       });

//       // Build step sequence: slide each card up while scaling down previous cards
//       cardWrappers.forEach((cardWrapper, i) => {
//         if (i === 0) return;

//         const prevCards = cards.slice(0, i);

//         // 1. Slide current card up using fromTo to calculate exact off-screen distance
//         tl.fromTo(
//           cardWrapper,
//           {
//             // Calculate exactly where the bottom of the screen is relative to the stack
//             // so the card doesn't waste time traveling through invisible space.
//             y: () => window.innerHeight - cardWrappers[0].offsetTop + 40,
//           },
//           {
//             y: PIN_STEP_PX * i,
//             ease: "power1.inOut",
//             duration: 1,
//           },
//           `step-${i}`
//         );

//         // 2. Scale & rotate previous cards to create depth
//         prevCards.forEach((prevCard, prevIdx) => {
//           const depth = i - prevIdx;
//           tl.to(
//             prevCard,
//             {
//               scale: 1 - depth * 0.035,
//               rotationX: -6 * depth,
//               transformOrigin: "top center",
//               ease: "power1.inOut",
//               duration: 1,
//             },
//             `step-${i}`
//           );
//         });
//       });
//     },
//     { scope: sectionRef }
//   );

//   return (
//     <section id="stories" ref={sectionRef} className="relative">
//       <div
//         ref={wrapperRef}
//         // ADDED 'relative' and changed to 'justify-center sm:justify-start'
//         // This centers the content vertically on mobile to evenly distribute the dead space.
//         className="relative container mx-auto px-4 max-w-2xl min-h-[100svh] sm:min-h-screen flex flex-col justify-center sm:justify-start pb-10 sm:pb-24 lg:pb-32"
//       >
//         {/* Header (Adjusted mobile top padding to balance the vertical centering) */}
//         <div className="pt-6 sm:pt-24 lg:pt-28 pb-6 sm:pb-8">
//           <SectionHeading
//             align="center"
//             kicker={t("stories.kicker", "In Their Words")}
//             title={t(
//               "stories.title",
//               "Stories from the other end of a donation"
//             )}
//             className="mx-auto"
//           />
//         </div>

//         {/* Stacked Cards Area */}
//         <div className="relative w-full">
//           {STORIES.map((story, i) => (
//             <div
//               key={story.name}
//               ref={(el) => {
//                 cardWrapperRefs.current[i] = el;
//               }}
//               className="w-full"
//               style={{
//                 perspective: "500px",
//                 position: i === 0 ? "relative" : "absolute",
//                 top: 0,
//                 left: 0,
//                 zIndex: 10 + i,
//               }}
//             >
//               <article
//                 ref={(el) => {
//                   cardRefs.current[i] = el;
//                 }}
//                 className="flex h-[360px] xs:h-[380px] sm:h-[420px] md:h-[450px] lg:h-[460px] w-full flex-col justify-between rounded-2xl sm:rounded-3xl bg-card p-5 xs:p-6 sm:p-8 lg:p-10 will-change-transform [transform:translateZ(0)]"
//                 style={{
//                   border: "1px solid hsl(var(--border))",
//                   boxShadow: `
//                     0 0 0 1px hsl(var(--border) / 0.5),
//                     0 12px 24px hsl(var(--foreground) / 0.08)
//                   `,
//                   backfaceVisibility: "hidden",
//                 }}
//               >
//                 <div>
//                   <span className="font-display text-3xl sm:text-4xl lg:text-5xl text-primary/20 mb-1 sm:mb-2 block leading-none">
//                     &ldquo;
//                   </span>
//                   <blockquote className="text-base xs:text-lg sm:text-xl lg:text-2xl leading-snug sm:leading-relaxed font-medium pb-2 sm:pb-4">
//                     {t(story.quoteKey, story.quoteFallback)}
//                   </blockquote>
//                 </div>

//                 <figcaption className="flex items-center gap-3 sm:gap-4 mb-1 sm:mb-2 pt-3 sm:pt-6 border-t border-border">
//                   <img
//                     src={story.avatar}
//                     alt={story.name}
//                     className="w-10 h-10 sm:w-14 sm:h-14 rounded-full object-cover shrink-0"
//                   />
//                   <div className="min-w-0">
//                     <div className="font-bold text-sm sm:text-base truncate">{story.name}</div>
//                     <div className="text-xs sm:text-sm text-primary truncate">
//                       {t(story.roleKey, story.roleFallback)}
//                     </div>
//                   </div>
//                 </figcaption>
//               </article>
//             </div>
//           ))}
//         </div>
//       </div>

//       {/* Progress Dots Indicator */}
//       <div
//         ref={indicatorRef}
//         className="fixed right-3 sm:right-6 lg:right-10 top-1/2 -translate-y-1/2 z-40 flex flex-col items-center gap-2.5 sm:gap-3 opacity-0 pointer-events-none"
//         aria-hidden="true"
//       >
//         {STORIES.map((_, i) => (
//           <div
//             key={i}
//             ref={(el) => {
//               indicatorDotRefs.current[i] = el;
//             }}
//             className="h-4 sm:h-5 w-1 sm:w-1.5 rounded-full bg-primary/25 origin-center transition-[transform,background-color] duration-300 ease-out"
//           />
//         ))}
//       </div>
//     </section>
//   );
// }


// import { useRef } from "react";
// import { useTranslation } from "react-i18next";
// import { useGSAP } from "@gsap/react";
// import gsap from "gsap";
// import { ScrollTrigger } from "gsap/ScrollTrigger";
// import SectionHeading from "./SectionHeading1";

// gsap.registerPlugin(ScrollTrigger);

// interface Story {
//   quoteKey: string;
//   quoteFallback: string;
//   name: string;
//   roleKey: string;
//   roleFallback: string;
//   avatar: string;
// }

// const STORIES: Story[] = [
//   {
//     quoteKey: "story.amara.quote",
//     quoteFallback:
//       "The school fund meant I could keep studying instead of working the fields with my brothers. I want to be a doctor for my village.",
//     name: "Amara K.",
//     roleKey: "story.amara.role",
//     roleFallback: "Kenya — Education Programme",
//     avatar:
//       "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/misc/1531123897727-8f129e1688ce-VoaSptSsPluCWFGpGnIwmgEdorp82h.jpg",
//   },
//   {
//     quoteKey: "story.rahman.quote",
//     quoteFallback:
//       "After the flood took our home, HopeBridge helped us rebuild on higher ground. Our children finally have a safe place to grow up.",
//     name: "The Rahman Family",
//     roleKey: "story.rahman.role",
//     roleFallback: "Bangladesh — Emergency Relief",
//     avatar:
//       "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/stories/1609220136736-443140cffec6-LDlfSyJtL0TNduxg9hODlubLALCbxR.jpg",
//   },
//   {
//     quoteKey: "story.maya.quote",
//     quoteFallback:
//       "The medical fund covered the heart surgery we could never have paid for ourselves. Today she's running around like any seven-year-old should.",
//     name: "Maya's Mother",
//     roleKey: "story.maya.role",
//     roleFallback: "Nepal — Healthcare Programme",
//     avatar:
//       "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/stories/1516627145497-ae6968895b74-Rg8KLJoIWE7dqvwLGjCKiZoKg0zTtO.jpg",
//   },
// ];

// const PIN_STEP_PX = 14;

// export default function StoriesSection() {
//   const { t } = useTranslation();
//   const sectionRef = useRef<HTMLDivElement>(null);
//   const wrapperRef = useRef<HTMLDivElement>(null);
//   const cardWrapperRefs = useRef<(HTMLDivElement | null)[]>([]);
//   const cardRefs = useRef<(HTMLElement | null)[]>([]);
//   const indicatorRef = useRef<HTMLDivElement>(null);
//   const indicatorDotRefs = useRef<(HTMLDivElement | null)[]>([]);

//   useGSAP(
//     () => {
//       const wrapperEl = wrapperRef.current;
//       const cardWrappers = cardWrapperRefs.current.filter(Boolean) as HTMLDivElement[];
//       const cards = cardRefs.current.filter(Boolean) as HTMLElement[];
//       if (!wrapperEl || cardWrappers.length === 0) return;

//       gsap.ticker.lagSmoothing(0);

//       // Position cards 2+ off-screen at the start
//       cardWrappers.forEach((wrapper, i) => {
//         if (i > 0) {
//           gsap.set(wrapper, { y: window.innerHeight });
//         }
//       });

//       // Master Timeline: Pin wrapperRef while cards scrub into position
//       const tl = gsap.timeline({
//         scrollTrigger: {
//           trigger: wrapperEl,
//           start: "top top",
//           end: () => `+=${window.innerHeight * 1.5}`, // Reverted back to original
//           pin: true,
//           pinSpacing: true,
//           scrub: 0.5,
//           invalidateOnRefresh: true,
//           onUpdate: (self) => {
//             const total = cardWrappers.length;
//             const activeIdx = Math.min(Math.floor(self.progress * total), total - 1);

//             indicatorDotRefs.current.forEach((dot, i) => {
//               if (!dot) return;
//               dot.style.transform = i === activeIdx ? "scaleY(1.7)" : "scaleY(1)";
//               dot.style.backgroundColor =
//                 i === activeIdx ? "hsl(var(--primary))" : "hsl(var(--primary) / 0.25)";
//             });
//           },
//           onEnter: () => {
//             if (indicatorRef.current) {
//               gsap.to(indicatorRef.current, { opacity: 1, duration: 0.3, overwrite: true });
//             }
//           },
//           onLeave: () => {
//             if (indicatorRef.current) {
//               gsap.to(indicatorRef.current, { opacity: 0, duration: 0.3, overwrite: true });
//             }
//           },
//           onEnterBack: () => {
//             if (indicatorRef.current) {
//               gsap.to(indicatorRef.current, { opacity: 1, duration: 0.3, overwrite: true });
//             }
//           },
//           onLeaveBack: () => {
//             if (indicatorRef.current) {
//               gsap.to(indicatorRef.current, { opacity: 0, duration: 0.3, overwrite: true });
//             }
//           },
//         },
//       });

//       // Build step sequence: slide each card up while scaling down previous cards
//       cardWrappers.forEach((cardWrapper, i) => {
//         if (i === 0) return;

//         const prevCards = cards.slice(0, i);

//         // 1. Slide current card up into its stacked position (Reverted back to tl.to)
//         tl.to(
//           cardWrapper,
//           {
//             y: PIN_STEP_PX * i,
//             ease: "power1.inOut",
//             duration: 1,
//           },
//           `step-${i}`
//         );

//         // 2. Scale & rotate previous cards to create depth
//         prevCards.forEach((prevCard, prevIdx) => {
//           const depth = i - prevIdx;
//           tl.to(
//             prevCard,
//             {
//               scale: 1 - depth * 0.035,
//               rotationX: -6 * depth,
//               transformOrigin: "top center",
//               ease: "power1.inOut",
//               duration: 1,
//             },
//             `step-${i}`
//           );
//         });
//       });
//     },
//     { scope: sectionRef }
//   );

//   return (
//     <section id="stories" ref={sectionRef} className="relative">
//       <div
//         ref={wrapperRef}
//         // Retained only the vertical centering CSS for mobile
//         className="relative container mx-auto px-4 max-w-2xl min-h-[100svh] sm:min-h-screen flex flex-col justify-center sm:justify-start pb-10 sm:pb-24 lg:pb-32"
//       >
//         {/* Header: Retained mobile padding tweaks */}
//         <div className="pt-6 sm:pt-24 lg:pt-28 pb-6 sm:pb-8">
//           <SectionHeading
//             align="center"
//             kicker={t("stories.kicker", "In Their Words")}
//             title={t(
//               "stories.title",
//               "Stories from the other end of a donation"
//             )}
//             className="mx-auto"
//           />
//         </div>

//         {/* Stacked Cards Area */}
//         <div className="relative w-full">
//           {STORIES.map((story, i) => (
//             <div
//               key={story.name}
//               ref={(el) => {
//                 cardWrapperRefs.current[i] = el;
//               }}
//               className="w-full"
//               style={{
//                 perspective: "500px",
//                 position: i === 0 ? "relative" : "absolute",
//                 top: 0,
//                 left: 0,
//                 zIndex: 10 + i,
//               }}
//             >
//               <article
//                 ref={(el) => {
//                   cardRefs.current[i] = el;
//                 }}
//                 className="flex h-[360px] xs:h-[380px] sm:h-[420px] md:h-[450px] lg:h-[460px] w-full flex-col justify-between rounded-2xl sm:rounded-3xl bg-card p-5 xs:p-6 sm:p-8 lg:p-10 will-change-transform [transform:translateZ(0)]"
//                 style={{
//                   border: "1px solid hsl(var(--border))",
//                   boxShadow: `
//                     0 0 0 1px hsl(var(--border) / 0.5),
//                     0 12px 24px hsl(var(--foreground) / 0.08)
//                   `,
//                   backfaceVisibility: "hidden",
//                 }}
//               >
//                 <div>
//                   <span className="font-display text-3xl sm:text-4xl lg:text-5xl text-primary/20 mb-1 sm:mb-2 block leading-none">
//                     &ldquo;
//                   </span>
//                   <blockquote className="text-base xs:text-lg sm:text-xl lg:text-2xl leading-snug sm:leading-relaxed font-medium pb-2 sm:pb-4">
//                     {t(story.quoteKey, story.quoteFallback)}
//                   </blockquote>
//                 </div>

//                 <figcaption className="flex items-center gap-3 sm:gap-4 mb-1 sm:mb-2 pt-3 sm:pt-6 border-t border-border">
//                   <img
//                     src={story.avatar}
//                     alt={story.name}
//                     className="w-10 h-10 sm:w-14 sm:h-14 rounded-full object-cover shrink-0"
//                   />
//                   <div className="min-w-0">
//                     <div className="font-bold text-sm sm:text-base truncate">{story.name}</div>
//                     <div className="text-xs sm:text-sm text-primary truncate">
//                       {t(story.roleKey, story.roleFallback)}
//                     </div>
//                   </div>
//                 </figcaption>
//               </article>
//             </div>
//           ))}
//         </div>
//       </div>

//       {/* Progress Dots Indicator */}
//       <div
//         ref={indicatorRef}
//         className="fixed right-3 sm:right-6 lg:right-10 top-1/2 -translate-y-1/2 z-40 flex flex-col items-center gap-2.5 sm:gap-3 opacity-0 pointer-events-none"
//         aria-hidden="true"
//       >
//         {STORIES.map((_, i) => (
//           <div
//             key={i}
//             ref={(el) => {
//               indicatorDotRefs.current[i] = el;
//             }}
//             className="h-4 sm:h-5 w-1 sm:w-1.5 rounded-full bg-primary/25 origin-center transition-[transform,background-color] duration-300 ease-out"
//           />
//         ))}
//       </div>
//     </section>
//   );
// }

import React, { useRef, useState, useCallback, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Compass, CheckCircle2, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { TransitionLink } from "@/components/ViewTransition";
import {
  EDITORIAL_ASSETS,
  EditorialImage,
  EditorialFilmFilter,
  BotanicalBranchSVG,
  ClayVesselSVG,
  HighlandSunSVG,
} from "@/components/ui/EditorialMedia";

gsap.registerPlugin(ScrollTrigger);

interface StoryItem {
  id: string;
  roman: string;
  quoteKey: string;
  quoteFallback: string;
  authorKey: string;
  authorFallback: string;
  programKey: string;
  programFallback: string;
  impactOutcome: string;
  amharicTag: string;
  avatar: string;
  Watermark: React.ComponentType<{ className?: string }>;
}

const STORIES: StoryItem[] = [
  {
    id: "flood-rebuild",
    roman: "I",
    quoteKey: "stories.item1.quote",
    quoteFallback:
      "After the flood took our home, HopeBridge helped us rebuild on higher ground. Our children finally have a safe place to grow up.",
    authorKey: "stories.item1.author",
    authorFallback: "Amina K.",
    programKey: "stories.item1.program",
    programFallback: "Eastern Province — Emergency Shelter Programme",
    impactOutcome: "Permanent elevated housing & clean water access",
    amharicTag: "የመጠለያ ድጋፍ",
    avatar: EDITORIAL_ASSETS.whoWeServe.orphan,
    Watermark: HighlandSunSVG,
  },
  {
    id: "heart-surgery",
    roman: "II",
    quoteKey: "stories.item2.quote",
    quoteFallback:
      "The medical fund covered the heart surgery we could never have paid for ourselves. Today she's running around like any seven-year-old should.",
    authorKey: "stories.item2.author",
    authorFallback: "Maya's Mother",
    programKey: "stories.item2.program",
    programFallback: "Nepal — Healthcare Programme",
    impactOutcome: "Full pediatric surgical grant & post-op care",
    amharicTag: "የህክምና እርዳታ",
    avatar: EDITORIAL_ASSETS.whoWeServe.disability,
    Watermark: BotanicalBranchSVG,
  },
  {
    id: "education-livelihood",
    roman: "III",
    quoteKey: "stories.item3.quote",
    quoteFallback:
      "With the monthly grain basket and school tuition stipend, I no longer have to choose between feeding my sons and keeping them in class.",
    authorKey: "stories.item3.author",
    authorFallback: "Tigist M.",
    programKey: "stories.item3.program",
    programFallback: "Addis Ababa — Household Stewardship",
    impactOutcome: "3 children enrolled full-time & monthly nutrition",
    amharicTag: "የቤተሰብ ድጋፍ",
    avatar: EDITORIAL_ASSETS.whoWeServe.singleMother,
    Watermark: ClayVesselSVG,
  },
];

interface StoriesSectionProps {
  /** Responsive IntersectionObserver threshold (0.0 to 1.0) for early lock-on detection */
  threshold?: number;
}

export default function StoriesSection({ threshold = 0.2 }: StoriesSectionProps = {}) {
  const { t } = useTranslation();
  const sectionRef = useRef<HTMLElement>(null);
  const pinWrapRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const stRef = useRef<ScrollTrigger | null>(null);

  const [activeIdx, setActiveIdx] = useState(0);
  const activeIdxRef = useRef(0);

  const updateActive = useCallback((idx: number) => {
    if (activeIdxRef.current !== idx) {
      activeIdxRef.current = idx;
      setActiveIdx(idx);
    }
  }, []);

  const jumpToCard = useCallback((idx: number) => {
    const st = stRef.current;
    if (!st) return;
    const progress = idx / Math.max(1, STORIES.length - 1);
    const targetY = st.start + (st.end - st.start) * progress;
    window.scrollTo({ top: targetY, behavior: "smooth" });
  }, []);

  // ── Early Viewport Intersection Observer ──────────────────────────────────
  // Safety net: Ensures that whenever the stories section is completely out of view
  // (e.g. user scrolled back up to preceding sections), the navbar is restored immediately.
  // Also synchronizes trigger layout positions right as stories enters near view.
  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl) return;

    let hasRefreshed = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) {
          window.dispatchEvent(
            new CustomEvent("force-hide-nav", { detail: { hidden: false } })
          );
        } else if (!hasRefreshed) {
          hasRefreshed = true;
          setTimeout(() => ScrollTrigger.refresh(), 150);
        }
      },
      { threshold: [0.01, threshold, 0.5, 0.8] }
    );

    observer.observe(sectionEl);
    return () => observer.disconnect();
  }, [threshold]);

  useGSAP(
    () => {
      if (!sectionRef.current) return;
      const cards = cardRefs.current.filter(Boolean) as HTMLElement[];
      if (cards.length === 0) return;

      const prefersReducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      const isMobile =
        typeof window !== "undefined" && window.innerWidth < 768;

      const PIN_STEP_PX = isMobile ? 12 : 20;

      if (prefersReducedMotion) {
        cards.forEach((card, i) => {
          gsap.set(card, {
            yPercent: 0,
            y: PIN_STEP_PX * i,
            scale: 1,
            opacity: i === 0 ? 1 : 0,
            zIndex: i === 0 ? 10 : 1,
            transformOrigin: "top center",
          });
        });
        return;
      }

      const total = cards.length;

      // Initial stacked positions: Card 0 is front-and-center; Cards 1..N wait below
      cards.forEach((card, i) => {
        if (i === 0) {
          gsap.set(card, {
            yPercent: 0,
            y: 0,
            scale: 1,
            opacity: 1,
            zIndex: 10,
            transformOrigin: "top center",
          });
        } else {
          gsap.set(card, {
            yPercent: 112,
            y: PIN_STEP_PX * i,
            scale: 0.96,
            opacity: 0,
            zIndex: 10 + i,
            transformOrigin: "top center",
          });
        }
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: () => `+=${window.innerHeight * (total - 1) * 0.9}`,
          pin: true,
          pinSpacing: true,
          scrub: 0.9,
          anticipatePin: 0, // anticipatePin: 1
          invalidateOnRefresh: true,
          snap: isMobile
            ? false
            : {
                snapTo: [0, 0.5, 1],
                duration: { min: 0.15, max: 0.35 },
                delay: 0.15,
                ease: "power1.inOut",
              },
          onEnter: () =>
            window.dispatchEvent(
              new CustomEvent("force-hide-nav", { detail: { hidden: true } })
            ),
          onLeave: () =>
            window.dispatchEvent(
              new CustomEvent("force-hide-nav", { detail: { hidden: false } })
            ),
          onEnterBack: () =>
            window.dispatchEvent(
              new CustomEvent("force-hide-nav", { detail: { hidden: true } })
            ),
          onLeaveBack: () =>
            window.dispatchEvent(
              new CustomEvent("force-hide-nav", { detail: { hidden: false } })
            ),
          onUpdate: (self) => {
            const idx = Math.min(
              total - 1,
              Math.round(self.progress * (total - 1))
            );
            updateActive(idx);
          },
        },
      });

      stRef.current = tl.scrollTrigger ?? null;

      // Crisp scrub engagement: micro-dwell prevents jitter while avoiding dead scroll zones
      tl.to({}, { duration: 0.08 });

      // Choreograph top-down card stacking: each incoming card settles at y: PIN_STEP_PX * i
      // while previous cards remain anchored at y: PIN_STEP_PX * prev with transformOrigin: "top center",
      // ensuring their top rims remain clearly visible like an archival folder deck.
      for (let i = 1; i < total; i++) {
        const stepLabel = `step-${i}`;
        tl.addLabel(stepLabel);

        // Previous cards remain anchored at their step offset and scale down towards top-center
        for (let prev = 0; prev < i; prev++) {
          const depth = i - prev;
          tl.to(
            cards[prev],
            {
              y: PIN_STEP_PX * prev,
              scale: 1 - depth * 0.035,
              opacity: Math.max(0.55, 1 - depth * 0.18),
              duration: 1,
              ease: "power2.inOut",
              transformOrigin: "top center",
            },
            stepLabel
          );
        }

        // Bring incoming card to the front, settling at y: PIN_STEP_PX * i with visible shelf above
        tl.to(
          cards[i],
          {
            yPercent: 0,
            y: PIN_STEP_PX * i,
            scale: 1,
            opacity: 1,
            duration: 1,
            ease: "power2.out",
            transformOrigin: "top center",
          },
          stepLabel
        );

        // Measured dwell buffer after card settles
        tl.to({}, { duration: 0.18 });
      }

      const timer = setTimeout(() => {
        ScrollTrigger.refresh();
      }, 150);

      return () => {
        clearTimeout(timer);
        window.dispatchEvent(
          new CustomEvent("force-hide-nav", { detail: { hidden: false } })
        );
      };
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="stories"
      ref={sectionRef}
      className="relative w-full h-svh overflow-hidden select-none bg-background text-foreground flex flex-col justify-between"
      style={{
        paddingBottom: "env(safe-area-inset-bottom, 0px)",
      }}
    >
      {/* EditorialFilmFilter is rendered once globally in lenis.tsx root */}

      <div
        ref={pinWrapRef}
        className="relative w-full flex-1 flex flex-col justify-between min-h-0"
      >
        {/* Subtle Ambient Spotlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 60% 50% at 50% 55%, hsl(var(--primary) / 0.08), transparent 70%)",
          }}
        />

        <div className="container mx-auto px-4 sm:px-8 pt-4 sm:pt-7 lg:pt-8 flex-1 flex flex-col justify-between relative z-10 min-h-0">
          {/* ── Top Editorial Header ────────────────────────────────────── */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4 pb-3 sm:pb-4 mb-3 sm:mb-6 border-b border-border/70">
              <div className="flex items-center gap-2.5 sm:gap-3">
                <Compass className="w-4 h-4 text-primary" />
                <span className="font-serif italic text-base sm:text-xl text-primary">
                  06 /
                </span>
                <span className="text-xs uppercase tracking-[0.22em] font-semibold text-primary">
                  {t("stories.kicker", "In Their Words")}
                </span>
              </div>

              <span className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-muted-foreground tabular-nums">
                TESTIMONY {String(activeIdx + 1).padStart(2, "0")} —{" "}
                {String(STORIES.length).padStart(2, "0")}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5 sm:gap-4">
              <h2 className="font-display font-black tracking-[-0.03em] leading-[0.98] text-[clamp(1.75rem,4vw,3.5rem)] text-foreground max-w-xl">
                {t(
                  "stories.title",
                  "Stories from the other end of a donation"
                )}
              </h2>

              {/* Interactive Chapter Dots / Pills */}
              <div className="flex items-center gap-2">
                {STORIES.map((st, i) => {
                  const isCurrent = activeIdx === i;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => jumpToCard(i)}
                      aria-label={`Read story ${i + 1}`}
                      className={`h-2.5 rounded-full transition-[width,background-color,box-shadow,transform] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-90 ${
                        isCurrent
                          ? "w-8 sm:w-9 bg-primary shadow-glow"
                          : "w-2.5 bg-muted-foreground/30 hover:bg-muted-foreground/60"
                      }`}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          {/* ── Center 3D Stacked Testimony Deck + Right Vertical Indicator ─ */}
          <div className="relative flex-1 flex items-center justify-center my-2 sm:my-6 lg:my-8 py-6 sm:py-8 lg:py-12">
            <div className="relative w-full max-w-4xl min-h-[330px] xs:min-h-[360px] sm:min-h-[390px] lg:min-h-[420px] h-[340px] xs:h-[370px] sm:h-[400px] lg:h-[430px]">
              {STORIES.map((story, i) => {
                const Watermark = story.Watermark;
                return (
                  <article
                    key={story.id}
                    ref={(el) => {
                      cardRefs.current[i] = el;
                    }}
                    // className="absolute inset-0 w-full h-full rounded-2xl sm:rounded-3xl border border-border/90 bg-card/95 backdrop-blur-2xl p-5 sm:p-8 lg:p-10 shadow-2xl flex flex-col justify-between overflow-hidden will-change-transform"
                    className="absolute inset-0 w-full h-full rounded-2xl sm:rounded-3xl border border-border/90 bg-card p-5 sm:p-8 lg:p-10 shadow-2xl flex flex-col justify-between overflow-hidden will-change-transform"
                  >
                    {/* Bespoke Cultural Engraving Watermark */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-6 -bottom-6 text-primary/[0.06] transition-transform duration-700 ease-out group-hover:scale-105"
                    >
                      <Watermark className="w-48 h-48 sm:w-64 sm:h-64" />
                    </div>

                    {/* Top Card Metadata Row */}
                    <div className="relative z-10 flex items-center justify-between gap-3">
                      <div className="inline-flex items-center gap-2 sm:gap-2.5">
                        <span className="font-serif italic text-xl sm:text-3xl text-primary leading-none">
                          “
                        </span>
                        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                          FIELD RECORD // {story.roman}
                        </span>
                      </div>

                      <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full bg-primary/10 border border-primary/30 text-[10px] sm:text-[11px] font-serif italic text-primary">
                        {story.amharicTag}
                      </span>
                    </div>

                    {/* Middle Pull-Quote (Proportionally Centered — Zero Dead Space) */}
                    <blockquote className="relative z-10 my-auto py-1 sm:py-2">
                      <p className="font-serif italic text-[clamp(1.1rem,2.3vw,2.15rem)] leading-[1.34] sm:leading-[1.32] text-foreground/95 max-w-3xl">
                        “{t(story.quoteKey, story.quoteFallback)}”
                      </p>
                    </blockquote>

                    {/* Bottom Recipient Attribution & Verified Outcome Bar */}
                    <div className="relative z-10 pt-3 sm:pt-5 border-t border-border/70 flex flex-wrap items-center justify-between gap-3 sm:gap-4">
                      <div className="flex items-center gap-3 sm:gap-3.5">
                        <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full overflow-hidden border border-primary/40 shrink-0 bg-muted">
                          <EditorialImage
                            src={story.avatar}
                            alt={t(story.authorKey, story.authorFallback)}
                            fallbackIndex={i}
                            containerClassName="w-full h-full"
                          />
                        </div>
                        <div>
                          <div className="font-display font-bold text-xs sm:text-base text-foreground leading-tight">
                            {t(story.authorKey, story.authorFallback)}
                          </div>
                          <div className="text-[11px] sm:text-xs font-medium text-primary mt-0.5">
                            {t(story.programKey, story.programFallback)}
                          </div>
                        </div>
                      </div>

                      <div className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-background/70 border border-border/70 text-xs text-muted-foreground">
                        <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" />
                        <span>{story.impactOutcome}</span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Right-Hand Vertical Progress Track (Matches Mobile Screenshot Rail) */}
            <div className="hidden md:flex flex-col items-center gap-2 ml-6">
              {STORIES.map((st, i) => {
                const isCurrent = activeIdx === i;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => jumpToCard(i)}
                    aria-label={`Story ${i + 1}`}
                    className={`w-1.5 rounded-full transition-[height,background-color,box-shadow,transform] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-90 ${
                      isCurrent
                        ? "h-8 bg-primary shadow-glow"
                        : "h-3 bg-muted-foreground/25 hover:bg-muted-foreground/50"
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* ── Bottom Stewardship Footnote Rail ─────────────────────────────── */}
      <div className="relative z-20 border-t border-border/70 bg-background/90 backdrop-blur-md">
        <div className="container mx-auto px-4 sm:px-8 py-3.5 sm:py-4 flex flex-col xs:flex-row xs:items-center justify-between gap-2.5 sm:gap-4 text-xs text-muted-foreground">
          <span className="font-serif italic text-muted-foreground/90 text-[11px] sm:text-xs leading-normal">
            Every story represents a verified household grant delivered without intermediaries.
          </span>
          <TransitionLink
            to="/payment"
            className="inline-flex items-center gap-1.5 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.16em] font-semibold text-primary hover:underline active:scale-[0.97] transition-transform duration-150 ease-out shrink-0"
          >
            <span>Fund the next story</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </TransitionLink>
        </div>
      </div>
    </section>
  );
}