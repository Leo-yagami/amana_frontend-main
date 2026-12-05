// import { useCallback, useEffect, useMemo, useRef, useState } from "react";
// import { Link } from "react-router-dom";
// import { useTranslation } from "react-i18next";
// import { useQuery } from "@tanstack/react-query";
// import { ArrowUpRight, ImageOff } from "lucide-react";
// import gsap from "gsap";
// import { ScrollTrigger } from "gsap/ScrollTrigger";
// import { useScrollReveal } from "@/hooks/useScrollReveal";
// import { eventApi } from "@/services/api.service";
// import SectionHeading from "./SectionHeading1";
// import type { Event } from "@/types/api";
// import { t } from "i18next";

// gsap.registerPlugin(ScrollTrigger);

// const EVENT_TYPE_LABELS: Record<string, string> = {
//   food_package: "Food Aid",
//   medical_aid: "Medical",
//   job_opportunity: "Job Support",
//   distribution: "Distribution",
//   fundraising: "Fundraising",
//   awareness: "Awareness",
//   other: "Other",
// };

// const translateEventType = (t: (k: string, f: string) => string, type: string): string =>
//   t(`events.type.${type}`, EVENT_TYPE_LABELS[type] || type);

// const STOCK_IMAGES = [
//   "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/auth/1541252260730-0412e8e2108e-ZHjWb7kSt8A7YKbj1KOev5uCGu5H0q.jpg",
//   "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/campaigns/1497486751825-1233686d5d80-eX9O9CjsQ83l8qD1DmgBMnnSzG9lvF.jpg",
//   "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/campaigns/1469571486292-0ba58a3f068b-PRMzoKgZCC5LxM3vijEkak1I4bYpax.jpg",
// ];

// interface Campaign {
//   id: string;
//   image: string;
//   tag: string;
//   title: string;
//   desc: string;
//   raised: number;
//   goal: number;
// }

// const HARDCODED_CAMPAIGNS: Campaign[] = [
//   {
//     id: "water",
//     image: STOCK_IMAGES[0],
//     tag: "Water & Sanitation",
//     title: "Clean water for Eastern Province",
//     desc: "Drilling and maintaining boreholes for 14 villages currently walking 5+ km a day for water.",
//     raised: 84200,
//     goal: 125000,
//   },
//   {
//     id: "education",
//     image: STOCK_IMAGES[1],
//     tag: "Education",
//     title: "Desks and books for 12 rural schools",
//     desc: "Replacing dirt-floor classrooms with proper furniture and a full year of textbooks.",
//     raised: 19400,
//     goal: 42000,
//   },
//   {
//     id: "relief",
//     image: STOCK_IMAGES[2],
//     tag: "Emergency Relief",
//     title: "Flood response — Bangladesh",
//     desc: "Shelter, clean water, and medical care for families displaced by seasonal flooding.",
//     raised: 56900,
//     goal: 70000,
//   },
// ];

// function mapEventToCampaign(
//   t: (k: string, f: string) => string,
//   event: Event,
//   index: number
// ): Campaign {
//   const typeLabel = translateEventType(t, event.eventType);
//   const urls = event.imageUrls?.split(",").map((u) => u.trim()).filter(Boolean);
//   return {
//     id: event._id,
//     image: urls?.[0] || STOCK_IMAGES[index % STOCK_IMAGES.length],
//     tag: typeLabel,
//     title: event.title,
//     desc: event.description || t("campaigns.eventDesc", "Join us for this {{type}} event.", { type: typeLabel.toLowerCase() }),
//     raised: event.collectedAmount || 0,
//     goal: event.targetAmount || event.collectedAmount * 2 || 50000,
//   };
// }

// const pctOf = (c: Campaign) => Math.min(100, Math.round((c.raised / c.goal) * 100));

// interface CardEls {
//   root: HTMLDivElement;
//   imgWrap: HTMLDivElement;
//   bar: HTMLDivElement;
//   amount: HTMLSpanElement;
// }

// // const canHover =
// //   typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
// // const canHover =
// //   typeof window !== "undefined" 
// const canHover =
//   typeof window !== "undefined" &&
//   window.matchMedia("(hover: hover) and (pointer: fine)").matches;

// function DonateLink({ to }: { to: string }) {
//   const { t } = useTranslation();
//   return (
//     <Link
//       to={to}
//       className="group/donate relative inline-flex items-center gap-1.5 overflow-hidden rounded-full border border-primary/30 pl-4 pr-3 py-1.5 text-sm font-semibold text-primary"
//     >
//       <span className="absolute inset-0 -z-10 origin-left scale-x-0 bg-primary transition-transform duration-[400ms] ease-out group-hover/donate:scale-x-100" />
//       <span className="relative z-10 transition-colors duration-300 group-hover/donate:text-primary-foreground">
//         {t("campaign.donate", "Donate")}
//       </span>
//       <ArrowUpRight className="relative z-10 w-4 h-4 transition-all duration-300 group-hover/donate:translate-x-0.5 group-hover/donate:-translate-y-0.5 group-hover/donate:text-primary-foreground" />
//     </Link>
//   );
// }

// function CampaignCard({
//   campaign,
//   onRegister,
// }: {
//   campaign: Campaign;
//   onRegister: (id: string, els: CardEls) => void;
// }) {
//   const [imgError, setImgError] = useState(false);
//   const rootRef = useRef<HTMLDivElement>(null);
//   const tiltRef = useRef<HTMLDivElement>(null); // new
//   const imgWrapRef = useRef<HTMLDivElement>(null);
//   const barRef = useRef<HTMLDivElement>(null);
//   const amountRef = useRef<HTMLSpanElement>(null);

//   useEffect(() => {
//     if (!rootRef.current || !imgWrapRef.current || !barRef.current || !amountRef.current) return;
//     onRegister(campaign.id, {
//       root: rootRef.current,
//       imgWrap: imgWrapRef.current,
//       bar: barRef.current,
//       amount: amountRef.current,
//     });
//   }, [campaign.id, onRegister]);

//   useEffect(() => {
//     const root = rootRef.current;
//     if (!root || !canHover) return;

//     // gsap.set(root, { transformPerspective: 800, force3D: true });
//     gsap.set(root, {
//   transformPerspective: 800,
//   transformStyle: "preserve-3d",
//   force3D: true,
// });

//     const handleMove = (e: PointerEvent) => {
//       const rect = root.getBoundingClientRect();
//       const px = (e.clientX - rect.left) / rect.width;
//       const py = (e.clientY - rect.top) / rect.height;
//       gsap.to(root, {
//         rotateY: (px - 0.5) * 10,
//         rotateX: (0.5 - py) * 10,
//         duration: 0.5,
//         ease: "power3.out",
//         overwrite: "auto",
//       });
//       gsap.to(root, {
//         "--mx": `${px * 100}%`,
//         "--my": `${py * 100}%`,
//         duration: 0.3,
//         ease: "none",
//         overwrite: "auto",
//       });
//     };
//     const handleEnter = () => {
//       gsap.to(root, { scale: 1.02, duration: 0.45, ease: "power3.out", overwrite: "auto" });
//     };
//     const handleLeave = () => {
//       gsap.to(root, { rotateX: 0, rotateY: 0, scale: 1, duration: 0.6, ease: "power3.out", overwrite: "auto" });
//     };

//     root.addEventListener("pointermove", handleMove);
//     root.addEventListener("pointerenter", handleEnter);
//     root.addEventListener("pointerleave", handleLeave);
//     return () => {
//       root.removeEventListener("pointermove", handleMove);
//       root.removeEventListener("pointerenter", handleEnter);
//       root.removeEventListener("pointerleave", handleLeave);
//     };
//   }, []);

//   // return (
//   //   <div
//   //     ref={rootRef}
//   //     style={{ "--mx": "50%", "--my": "50%" } as React.CSSProperties}
//   //     className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-shadow duration-300 hover:shadow-xl will-change-transform"
//   //   >
//   return (
//     <div
//       ref={rootRef}
//       style={{ "--mx": "50%", "--my": "50%" } as React.CSSProperties}
//       className="group relative flex flex-col rounded-2xl border border-border bg-card shadow-sm transition-shadow duration-300 hover:shadow-xl will-change-transform"
//     >
//       {canHover && (
//         <div
//           aria-hidden
//           className="pointer-events-none absolute inset-0 z-20 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
//           style={{
//             // background: "radial-gradient(circle at var(--mx) var(--my), hsl(var(--primary-foreground)/0.15), transparent 55%)",
//           }}
//         />
//       )}

//       {/* <div
//         ref={imgWrapRef}
//         className="relative overflow-hidden aspect-[16/10] bg-muted"
//       > */}
//       <div
//   ref={imgWrapRef}
//   className="relative overflow-hidden rounded-t-2xl aspect-[16/10] bg-muted"
// >
//         <div className="absolute inset-0 flex items-center justify-center">
//           <ImageOff className="w-10 h-10 text-muted-foreground/40" />
//         </div>
//         <img
//           src={campaign.image}
//           alt={campaign.title}
//           className={`relative w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 ${imgError ? "opacity-0" : ""}`}
//           onError={() => setImgError(true)}
//         />
//       </div>

//       {/* <div className="p-6 lg:p-7 flex flex-col flex-1"> */}
//       <div className="p-6 lg:p-7 flex flex-col flex-1" style={{ backfaceVisibility: "hidden" }}>
//         <span className="inline-block w-fit px-3 py-1 rounded-full text-[0.65rem] font-semibold uppercase tracking-wider bg-primary/10 text-primary mb-3">
//           {campaign.tag}
//         </span>

//         <h3 className="font-display text-xl lg:text-2xl font-bold leading-snug mb-2">
//           {campaign.title}
//         </h3>

//         <p className="text-sm text-muted-foreground leading-relaxed mb-5">
//           {campaign.desc}
//         </p>

//         <div className="mt-auto">
//           <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden mb-2">
//             <div ref={barRef} className="h-full rounded-full bg-primary" style={{ width: "0%" }} />
//           </div>
//           <div className="flex items-center justify-between gap-3 text-sm">
//             <span className="font-semibold flex items-baseline gap-1 min-w-0">
//               <span
//                 ref={amountRef}
//                 className="tabular-nums shrink-0"
//                 style={{ minWidth: "4.5ch" }}
//               >
//                 $0
//               </span>
//               <span className="text-muted-foreground font-normal truncate">
//                 {t("campaign.raisedOf", "raised of")} ${campaign.goal.toLocaleString()}
//               </span>
//             </span>
//             <DonateLink to="/payment" />
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default function CampaignsSection() {
//   const { t } = useTranslation();
//   const sectionRef = useRef<HTMLElement>(null);
//   const gridRef = useRef<HTMLDivElement>(null);
//   const cardElsRef = useRef<Record<string, CardEls>>({});
//   const [registeredCount, setRegisteredCount] = useState(0);

//   useScrollReveal(sectionRef);

//   const { data } = useQuery({
//     queryKey: ["campaigns-events"],
//     queryFn: async () => {
//       const response = await eventApi.getAll({ limit: 10 });
//       return response.data;
//     },
//     staleTime: 5 * 60 * 1000,
//     gcTime: 30 * 60 * 1000,
//   });

//   const raw = data;
//   const paginated = Array.isArray(raw) ? raw[0] : raw;
//   const apiEvents: Event[] = (paginated?.data ?? []).filter(
//     (e: Event) => e.isActive !== false && ["upcoming", "ongoing"].includes(e.status)
//   );

//   const campaigns: Campaign[] = useMemo(
//     () =>
//       apiEvents.length > 0
//         ? apiEvents.slice(0, 3).map((e, i) => mapEventToCampaign(t, e, i))
//         : HARDCODED_CAMPAIGNS.map((c) => ({
//             ...c,
//             tag: t(`campaigns.demo.${c.id}.tag`, c.tag),
//             title: t(`campaigns.demo.${c.id}.title`, c.title),
//             desc: t(`campaigns.demo.${c.id}.desc`, c.desc),
//           })),
//     [apiEvents, t]
//   );

//   const handleRegister = useCallback((id: string, els: CardEls) => {
//     if (!cardElsRef.current[id]) {
//       setRegisteredCount((n) => n + 1);
//     }
//     cardElsRef.current[id] = els;
//   }, []);

//   useEffect(() => {
//     if (registeredCount < campaigns.length || !gridRef.current || !sectionRef.current) return;

//     const ctx = gsap.context(() => {
//       const isMobileLayout = window.matchMedia("(max-width: 1023px)").matches;

//       // const entryConfigs = [
//       //   {
//       //     from: { x: -520, y: -70, rotation: -15, rotationY: 80, scale: 0.8, opacity: 0 },
//       //     start: "top 92%", mid: "top 72%", end: "top 50%", barEnd: "top 8%",
//       //   },
//       //   {
//       //     from: { x: 440, y: 60, rotation: 12, rotationY: -65, scale: 0.84, opacity: 0 },
//       //     start: "top 80%", mid: "top 60%", end: "top 40%", barEnd: "top 6%",
//       //   },
//       //   {
//       //     from: { x: -320, y: 100, rotation: 8, rotationY: 45, scale: 0.84, opacity: 0 },
//       //     start: "top 68%", mid: "top 48%", end: "top 30%", barEnd: "top 4%",
//       //   },
//       // ];

//       // const entryConfigs = [
//       //   {
//       //     from: { x: 0, y: 90, rotation: 0, rotationY: 18, scale: 0.92, opacity: 0 },
//       //     start: "top 92%", mid: "top 72%", end: "top 50%", barEnd: "top 8%",
//       //   },
//       //   {
//       //     from: { x: 0, y: 90, rotation: 0, rotationY: 18, scale: 0.92, opacity: 0 },
//       //     start: "top 80%", mid: "top 60%", end: "top 40%", barEnd: "top 6%",
//       //   },
//       //   {
//       //     from: { x: 0, y: 90, rotation: 0, rotationY: 18, scale: 0.92, opacity: 0 },
//       //     start: "top 68%", mid: "top 48%", end: "top 30%", barEnd: "top 4%",
//       //   },
//       // ];
//       const entryConfigs = [
//         {
//           from: { x: 0, y: 90, rotation: 0, rotationY: 18, scale: 0.92, opacity: 0 },
//           start: "top 92%", mid: "top 72%", end: "top 50%", barEnd: "top 35%",
//         },
//         {
//           from: { x: 0, y: 90, rotation: 0, rotationY: 18, scale: 0.92, opacity: 0 },
//           start: "top 80%", mid: "top 60%", end: "top 40%", barEnd: "top 28%",
//         },
//         {
//           from: { x: 0, y: 90, rotation: 0, rotationY: 18, scale: 0.92, opacity: 0 },
//           start: "top 68%", mid: "top 48%", end: "top 30%", barEnd: "top 20%",
//         },
//       ];

//       campaigns.forEach((campaign, i) => {
//         const els = cardElsRef.current[campaign.id];
//         if (!els) return;
//         gsap.set(els.bar, { width: "0%" });
//         els.amount.textContent = "$0";

//         if (isMobileLayout && false) {
//           gsap.set(els.root, { y: 60, opacity: 0 });
//           gsap.set(els.imgWrap, { yPercent: 0 });
//         } else {
//           const cfg = entryConfigs[i];
//           if (!cfg) return;
//           gsap.set(els.root, { ...cfg.from });
//           gsap.set(els.imgWrap, { yPercent: -12 });
//         }
//       });

//       if (isMobileLayout && false) {
//         campaigns.forEach((campaign) => {
//           const els = cardElsRef.current[campaign.id];
//           if (!els) return;
//           const pct = pctOf(campaign);

//           ScrollTrigger.create({
//             trigger: els.root,
//             start: "top 95%",
//             end: "top 65%",
//             scrub: 0.5,
//             onUpdate: (self) => {
//               const p = self.progress;
//               gsap.set(els.root, {
//                 x: gsap.utils.interpolate(-48, 0, p),
//                 opacity: p,
//               });
//               gsap.set(els.bar, {
//                 width: `${gsap.utils.interpolate(0, pct, p)}%`,
//               });
//               els.amount.textContent = `$${Math.round(
//                 gsap.utils.interpolate(0, campaign.raised, p)
//               ).toLocaleString()}`;
//             },
//           });
//         });
//       } else {
//         campaigns.forEach((campaign, i) => {
//           const els = cardElsRef.current[campaign.id];
//           if (!els) return;
//           const pct = pctOf(campaign);
//           const cfg = entryConfigs[i];
//           if (!cfg) return;
//           const counter = { val: 0 };

//           gsap.fromTo(
//             els.root,
//             { ...cfg.from },
//             {
//               x: 0, y: 0, rotation: 0, rotationY: 0, scale: 1, opacity: 1,
//               scrollTrigger: { trigger: els.root, start: cfg.start, end: cfg.end, scrub: 1.5 },
//               ease: "power2.out",
//             }
//           );

//           gsap.fromTo(
//             els.imgWrap,
//             { yPercent: -12 },
//             {
//               yPercent: 0,
//               scrollTrigger: { trigger: els.root, start: cfg.start, end: cfg.end, scrub: 1.5 },
//               ease: "sine.out",
//             }
//           );

//           gsap.fromTo(
//             els.bar,
//             { width: "0%" },
//             {
//               width: `${pct}%`,
//               scrollTrigger: { trigger: els.root, start: cfg.mid, end: cfg.barEnd, scrub: 1.5 },
//               ease: "sine.out",
//             }
//           );

//           gsap.fromTo(
//             counter,
//             { val: 0 },
//             {
//               val: campaign.raised,
//               scrollTrigger: { trigger: els.root, start: cfg.mid, end: cfg.barEnd, scrub: 1.5 },
//               ease: "sine.out",
//               onUpdate: () => {
//                 els.amount.textContent = `$${Math.round(counter.val).toLocaleString()}`;
//               },
//             }
//           );
//         });

//         ScrollTrigger.refresh();
//       }
//     });

//     return () => ctx.revert();
//   }, [registeredCount, campaigns]);

//   return (
//     <section id="campaigns" ref={sectionRef} className="py-14 sm:py-20 lg:py-24 overflow-hidden">
//       <div className="container mx-auto px-4 sm:px-6">
//         <div className="flex flex-wrap items-end justify-between gap-6 mb-10 sm:mb-14">
//           <SectionHeading
//             title={t("campaigns.title", "Where your giving goes to work right now")}
//             className="!max-w-xl"
//           />
//           <Link
//             to="/events"
//             className="hidden sm:inline-flex items-center gap-1 font-semibold text-sm text-foreground hover:text-primary transition-colors"
//             data-reveal="up"
//           >
//             {t("campaigns.viewAll", "View all campaigns")}
//             <ArrowUpRight className="w-4 h-4" />
//           </Link>
//         </div>

//         <div ref={gridRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
//           {campaigns.map((campaign) => (
//             <CampaignCard key={campaign.id} campaign={campaign} onRegister={handleRegister} />
//           ))}
//         </div>
//       </div>
//     </section>
//   );
// }

// import { useCallback, useEffect, useMemo, useRef, useState } from "react";
// import { Link } from "react-router-dom";
// import { useTranslation } from "react-i18next";
// import { useQuery } from "@tanstack/react-query";
// import { ArrowUpRight, ImageOff } from "lucide-react";
// import gsap from "gsap";
// import { ScrollTrigger } from "gsap/ScrollTrigger";
// import { useScrollReveal } from "@/hooks/useScrollReveal";
// import { eventApi } from "@/services/api.service";
// import SectionHeading from "./SectionHeading1";
// import type { Event } from "@/types/api";

// gsap.registerPlugin(ScrollTrigger);

// const EVENT_TYPE_LABELS: Record<string, string> = {
//   food_package: "Food Aid",
//   medical_aid: "Medical",
//   job_opportunity: "Job Support",
//   distribution: "Distribution",
//   fundraising: "Fundraising",
//   awareness: "Awareness",
//   other: "Other",
// };

// const translateEventType = (t: (k: string, f: string) => string, type: string): string =>
//   t(`events.type.${type}`, EVENT_TYPE_LABELS[type] || type);

// const STOCK_IMAGES = [
//   "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/auth/1541252260730-0412e8e2108e-ZHjWb7kSt8A7YKbj1KOev5uCGu5H0q.jpg",
//   "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/campaigns/1497486751825-1233686d5d80-eX9O9CjsQ83l8qD1DmgBMnnSzG9lvF.jpg",
//   "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/campaigns/1469571486292-0ba58a3f068b-PRMzoKgZCC5LxM3vijEkak1I4bYpax.jpg",
// ];

// interface Campaign {
//   id: string;
//   image: string;
//   tag: string;
//   title: string;
//   desc: string;
//   raised: number;
//   goal: number;
// }

// const HARDCODED_CAMPAIGNS: Campaign[] = [
//   {
//     id: "water",
//     image: STOCK_IMAGES[0],
//     tag: "Water & Sanitation",
//     title: "Clean water for Eastern Province",
//     desc: "Drilling and maintaining boreholes for 14 villages currently walking 5+ km a day for water.",
//     raised: 84200,
//     goal: 125000,
//   },
//   {
//     id: "education",
//     image: STOCK_IMAGES[1],
//     tag: "Education",
//     title: "Desks and books for 12 rural schools",
//     desc: "Replacing dirt-floor classrooms with proper furniture and a full year of textbooks.",
//     raised: 19400,
//     goal: 42000,
//   },
//   {
//     id: "relief",
//     image: STOCK_IMAGES[2],
//     tag: "Emergency Relief",
//     title: "Flood response — Bangladesh",
//     desc: "Shelter, clean water, and medical care for families displaced by seasonal flooding.",
//     raised: 56900,
//     goal: 70000,
//   },
// ];

// function mapEventToCampaign(
//   t: (k: string, f: string, opts?: Record<string, unknown>) => string,
//   event: Event,
//   index: number
// ): Campaign {
//   const typeLabel = translateEventType(t, event.eventType);
//   const urls = event.imageUrls?.split(",").map((u) => u.trim()).filter(Boolean);
//   return {
//     id: event._id,
//     image: urls?.[0] || STOCK_IMAGES[index % STOCK_IMAGES.length],
//     tag: typeLabel,
//     title: event.title,
//     desc: event.description || t("campaigns.eventDesc", "Join us for this {{type}} event.", { type: typeLabel.toLowerCase() }),
//     raised: event.collectedAmount || 0,
//     goal: event.targetAmount || event.collectedAmount * 2 || 50000,
//   };
// }

// const pctOf = (c: Campaign) => Math.min(100, Math.round((c.raised / c.goal) * 100));

// interface CardEls {
//   root: HTMLDivElement;
//   imgWrap: HTMLDivElement;
//   bar: HTMLDivElement;
//   amount: HTMLSpanElement;
// }

// const canHover =
//   typeof window !== "undefined" &&
//   window.matchMedia("(hover: hover) and (pointer: fine)").matches;

// // function DonateLink({ to }: { to: string }) {
// //   const { t } = useTranslation();
// //   return (
// //     <Link
// //       to={to}
// //       className="group/donate relative inline-flex items-center gap-1.5 overflow-hidden rounded-full border border-primary/30 pl-4 pr-3 py-1.5 text-sm font-semibold text-primary"
// //     >
// //       {/* <span className="absolute inset-0 -z-10 origin-left scale-x-0 bg-primary transition-transform duration-[400ms] ease-out group-hover/donate:scale-x-100" />
// //       <span className="relative z-10 transition-colors duration-300 group-hover/donate:text-primary-foreground">
// //         {t("campaign.donate", "Donate")}
// //       </span>
// //       <ArrowUpRight className="relative z-10 w-4 h-4 transition-all duration-300 group-hover/donate:translate-x-0.5 group-hover/donate:-translate-y-0.5 group-hover/donate:text-primary-foreground" /> */}
// //       <span className="relative z-10 transition-colors duration-300 group-hover/donate:text-[hsl(200_25%_14%)]">
// //   {t("campaign.donate", "Donate")}
// // </span>
// // <ArrowUpRight className="relative z-10 w-4 h-4 transition-all duration-300 group-hover/donate:translate-x-0.5 group-hover/donate:-translate-y-0.5 group-hover/donate:text-[hsl(200_25%_14%)]" />
// //     </Link>
// //   );
// // }
// // function DonateLink({ to }: { to: string }) {
// //   const { t } = useTranslation();
// //   return (
// //     <Link
// //       to={to}
// //       className="group/donate relative isolate inline-flex items-center gap-1.5 overflow-hidden rounded-full border border-primary/30 pl-4 pr-3 py-1.5 text-sm font-semibold text-primary"
// //     >
// //       <span className="absolute inset-0 -z-10 origin-left scale-x-0 bg-primary transition-transform duration-[400ms] ease-out group-hover/donate:scale-x-100" />
// //       <span className="relative z-10 transition-colors duration-300 group-hover/donate:text-primary-foreground">
// //         {t("campaign.donate", "Donate")}
// //       </span>
// //       <ArrowUpRight className="relative z-10 w-4 h-4 transition-all duration-300 group-hover/donate:translate-x-0.5 group-hover/donate:-translate-y-0.5 group-hover/donate:text-primary-foreground" />
// //     </Link>
// //   );
// // }

// function DonateLink({ to }: { to: string }) {
//   const { t } = useTranslation();
//   return (
//     <Link
//       to={to}
//       className="group/donate relative isolate inline-flex items-center gap-1.5 overflow-hidden rounded-full border-2 border-primary/30 pl-4 pr-3 py-1.5 text-sm font-semibold text-primary"
//       style={{ transformStyle: "flat" }}
//     >
//       <span className="absolute inset-0 -z-10 origin-left scale-x-0 bg-primary transition-transform duration-500 ease-[cubic-bezier(0.65,0,0.35,1)] group-hover/donate:scale-x-100" />
//       <span className="relative z-10 transition-colors duration-300 group-hover/donate:text-primary-foreground">
//         {t("campaign.donate", "Donate")}
//       </span>
//       <ArrowUpRight className="relative z-10 w-4 h-4 transition-all duration-300 group-hover/donate:translate-x-0.5 group-hover/donate:-translate-y-0.5 group-hover/donate:text-primary-foreground" />
//     </Link>
//   );
// }

// function CampaignCard({
//   campaign,
//   onRegister,
// }: {
//   campaign: Campaign;
//   onRegister: (id: string, els: CardEls) => void;
// }) {
//   const { t } = useTranslation();
//   const [imgError, setImgError] = useState(false);

//   // rootRef: target of the parent's scroll-scrubbed entry animation ONLY
//   // (x, y, rotation, rotationY, scale, opacity). Registered with the parent
//   // via onRegister exactly as before.
//   const rootRef = useRef<HTMLDivElement>(null);

//   // tiltRef: target of the pointer-driven 3D tilt ONLY (rotateX, rotateY, scale).
//   // Nested one level inside rootRef. Keeping these on separate elements means
//   // the scroll-scrubbed tween and the pointer-tilt tween never write the same
//   // transform properties on the same node in the same frame — that collision
//   // was the source of the hover+scroll text-flash glitch.
//   const tiltRef = useRef<HTMLDivElement>(null);

//   const imgWrapRef = useRef<HTMLDivElement>(null);
//   const barRef = useRef<HTMLDivElement>(null);
//   const amountRef = useRef<HTMLSpanElement>(null);

//   useEffect(() => {
//     if (!rootRef.current || !imgWrapRef.current || !barRef.current || !amountRef.current) return;
//     onRegister(campaign.id, {
//       root: rootRef.current,
//       imgWrap: imgWrapRef.current,
//       bar: barRef.current,
//       amount: amountRef.current,
//     });
//   }, [campaign.id, onRegister]);

//   useEffect(() => {
//     const tiltEl = tiltRef.current;
//     if (!tiltEl || !canHover) return;

//     gsap.set(tiltEl, {
//       transformPerspective: 800,
//       transformStyle: "preserve-3d",
//       force3D: true,
//     });

//     const handleMove = (e: PointerEvent) => {
//       const rect = tiltEl.getBoundingClientRect();
//       const px = (e.clientX - rect.left) / rect.width;
//       const py = (e.clientY - rect.top) / rect.height;
//       gsap.to(tiltEl, {
//         rotateY: (px - 0.5) * 10,
//         rotateX: (0.5 - py) * 10,
//         duration: 0.5,
//         ease: "power3.out",
//         overwrite: "auto",
//       });
//       gsap.to(tiltEl, {
//         "--mx": `${px * 100}%`,
//         "--my": `${py * 100}%`,
//         duration: 0.3,
//         ease: "none",
//         overwrite: "auto",
//       });
//     };
//     const handleEnter = () => {
//       gsap.to(tiltEl, { scale: 1.02, duration: 0.45, ease: "power3.out", overwrite: "auto" });
//     };
//     const handleLeave = () => {
//       gsap.to(tiltEl, { rotateX: 0, rotateY: 0, scale: 1, duration: 0.6, ease: "power3.out", overwrite: "auto" });
//     };

//     tiltEl.addEventListener("pointermove", handleMove);
//     tiltEl.addEventListener("pointerenter", handleEnter);
//     tiltEl.addEventListener("pointerleave", handleLeave);
//     return () => {
//       tiltEl.removeEventListener("pointermove", handleMove);
//       tiltEl.removeEventListener("pointerenter", handleEnter);
//       tiltEl.removeEventListener("pointerleave", handleLeave);
//     };
//   }, []);

//   return (
//     // Scroll-entry target only. No pointer listeners, no 3D transform of its own.
//     <div ref={rootRef} className="will-change-transform">
//       {/* Pointer-tilt target only. The scroll animation above never touches this
//           node's transform, so a mid-scrub tick and a mid-tilt tween can't collide. */}
//       <div
//         ref={tiltRef}
//         style={{ "--mx": "50%", "--my": "50%" } as React.CSSProperties}
//         className="group relative flex flex-col rounded-2xl border border-border bg-card shadow-sm transition-shadow duration-300 hover:shadow-xl"
//       >
//         {canHover && (
//           <div
//             aria-hidden
//             className="pointer-events-none absolute inset-0 z-20 rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
//             style={{
//               background:
//                 "radial-gradient(circle at var(--mx) var(--my), hsl(var(--primary-foreground)/0.15), transparent 55%)",
//             }}
//           />
//         )}

//         {/* overflow-hidden lives here (the clipping element), never on the same
//             node that receives rotateX/rotateY — combining clip + 3D rotation on
//             one element is what caused content to vanish at certain angles. */}
//         <div
//           ref={imgWrapRef}
//           className="relative overflow-hidden rounded-t-2xl aspect-[16/10] bg-muted"
//         >
//           <div className="absolute inset-0 flex items-center justify-center">
//             <ImageOff className="w-10 h-10 text-muted-foreground/40" />
//           </div>
//           <img
//             src={campaign.image}
//             alt={campaign.title}
//             loading="lazy"
//             decoding="async"
//             className={`relative w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 ${imgError ? "opacity-0" : ""}`}
//             onError={() => setImgError(true)}
//           />
//         </div>

//         <div
//           className="p-6 lg:p-7 flex flex-col flex-1 rounded-b-2xl bg-card"
//           style={{ backfaceVisibility: "hidden" }}
//         >
//           <span className="inline-block w-fit px-3 py-1 rounded-full text-[0.65rem] font-semibold uppercase tracking-wider bg-primary/10 text-primary mb-3">
//             {campaign.tag}
//           </span>

//           <h3 className="font-display text-xl lg:text-2xl font-bold leading-snug mb-2">
//             {campaign.title}
//           </h3>

//           <p className="text-sm text-muted-foreground leading-relaxed mb-5">
//             {campaign.desc}
//           </p>

//           <div className="mt-auto">
//             <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden mb-2">
//               <div ref={barRef} className="h-full rounded-full bg-primary" style={{ width: "0%" }} />
//             </div>
//             <div className="flex items-center justify-between gap-3 text-sm">
//               <span className="font-semibold flex items-baseline gap-1 min-w-0">
//                 <span
//                   ref={amountRef}
//                   className="tabular-nums shrink-0"
//                   style={{ minWidth: "4.5ch" }}
//                 >
//                   $0
//                 </span>
//                 <span className="text-muted-foreground font-normal truncate">
//                   {t("campaign.raisedOf", "raised of")} ${campaign.goal.toLocaleString()}
//                 </span>
//               </span>
//               {/* <DonateLink to="/payment" /> */}
//               <DonateLink to="/payment" />
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default function CampaignsSection() {
//   const { t } = useTranslation();
//   const sectionRef = useRef<HTMLElement>(null);
//   const gridRef = useRef<HTMLDivElement>(null);
//   const cardElsRef = useRef<Record<string, CardEls>>({});
//   // Bumped only when a card (re)mounts, so the animation effect re-runs once
//   // the DOM refs exist — no fragile counting that gets out of sync on data swaps.
//   const [registerTick, setRegisterTick] = useState(0);

//   useScrollReveal(sectionRef);

//   const { data } = useQuery({
//     queryKey: ["campaigns-events"],
//     queryFn: async () => {
//       const response = await eventApi.getAll({ limit: 10 });
//       return response.data;
//     },
//     staleTime: 5 * 60 * 1000,
//     gcTime: 30 * 60 * 1000,
//   });

//   // Memoized so `campaigns` keeps a stable reference — the animation effect
//   // below depends on it, and a new array every render used to tear down and
//   // rebuild every ScrollTrigger on each re-render.
//   const apiEvents: Event[] = useMemo(() => {
//     const paginated = Array.isArray(data) ? data[0] : data;
//     return (paginated?.data ?? []).filter(
//       (e: Event) => e.isActive !== false && ["upcoming", "ongoing"].includes(e.status)
//     );
//   }, [data]);

//   const campaigns: Campaign[] = useMemo(
//     () =>
//       apiEvents.length > 0
//         ? apiEvents.slice(0, 3).map((e, i) => mapEventToCampaign(t, e, i))
//         : HARDCODED_CAMPAIGNS.map((c) => ({
//             ...c,
//             tag: t(`campaigns.demo.${c.id}.tag`, c.tag),
//             title: t(`campaigns.demo.${c.id}.title`, c.title),
//             desc: t(`campaigns.demo.${c.id}.desc`, c.desc),
//           })),
//     [apiEvents, t]
//   );

//   const handleRegister = useCallback((id: string, els: CardEls) => {
//     cardElsRef.current[id] = els;
//     setRegisterTick((n) => n + 1);
//   }, []);

//   useEffect(() => {
//     // Wait until every current card has mounted & registered its DOM nodes.
//     // Stale entries from a previous campaign set are ignored by the id lookups.
//     const missing = campaigns.some((c) => !cardElsRef.current[c.id]);
//     if (missing || campaigns.length === 0 || !gridRef.current) return;

//     const ctx = gsap.context(() => {
//       const entryConfigs = [
//         {
//           from: { x: 0, y: 90, rotation: 0, rotationY: 18, scale: 0.92, opacity: 0 },
//           start: "top 92%", end: "top 50%",
//         },
//         {
//           from: { x: 0, y: 90, rotation: 0, rotationY: 18, scale: 0.92, opacity: 0 },
//           start: "top 80%", end: "top 40%",
//         },
//         {
//           from: { x: 0, y: 90, rotation: 0, rotationY: 18, scale: 0.92, opacity: 0 },
//           start: "top 68%", end: "top 30%",
//         },
//       ];

//       campaigns.forEach((campaign, i) => {
//         const els = cardElsRef.current[campaign.id];
//         if (!els || !els.root.isConnected) return;
//         const pct = pctOf(campaign);
//         const cfg = entryConfigs[i];
//         if (!cfg) return;
//         const counter = { val: 0 };

//         // Scroll-scrubbed entrance — the card flies in as it crosses the
//         // viewport. transformPerspective is required or rotationY squashes flat.
//         gsap.fromTo(
//           els.root,
//           { ...cfg.from, transformPerspective: 800 },
//           {
//             x: 0, y: 0, rotation: 0, rotationY: 0, scale: 1, opacity: 1,
//             scrollTrigger: {
//               trigger: els.root, start: cfg.start, end: cfg.end, scrub: 1.5,
//               invalidateOnRefresh: true,
//             },
//             ease: "power2.out",
//           }
//         );

//         gsap.fromTo(
//           els.imgWrap,
//           { yPercent: -12 },
//           {
//             yPercent: 0,
//             scrollTrigger: {
//               trigger: els.root, start: cfg.start, end: cfg.end, scrub: 1.5,
//               invalidateOnRefresh: true,
//             },
//             ease: "sine.out",
//           }
//         );

//         // Bar & amount use one-shot triggers that ALWAYS complete — a scrubbed
//         // tween ending at "top 20%" could leave the card on $0 / 0% forever if
//         // the scroll never reached it.
//         gsap.fromTo(
//           els.bar,
//           { width: "0%" },
//           {
//             width: `${pct}%`,
//             duration: 1.2,
//             ease: "power2.out",
//             scrollTrigger: {
//               trigger: els.root, start: "top 90%", once: true, invalidateOnRefresh: true,
//             },
//           }
//         );

//         gsap.fromTo(
//           counter,
//           { val: 0 },
//           {
//             val: campaign.raised,
//             duration: 1.2,
//             ease: "power2.out",
//             scrollTrigger: {
//               trigger: els.root, start: "top 90%", once: true, invalidateOnRefresh: true,
//             },
//             onUpdate: () => {
//               els.amount.textContent = `$${Math.round(counter.val).toLocaleString()}`;
//             },
//           }
//         );
//       });

//       // Re-measure once layout settles instead of synchronously inside the
//       // effect, where freshly-created triggers would be measured against a
//       // half-rendered grid.
//       requestAnimationFrame(() => ScrollTrigger.refresh());
//     });

//     return () => ctx.revert();
//   }, [campaigns, registerTick]);

//   return (
//     <section id="campaigns" ref={sectionRef} className="py-14 sm:py-20 lg:py-24 overflow-hidden">
//       <div className="container mx-auto px-4 sm:px-6">
//         <div className="flex flex-wrap items-end justify-between gap-6 mb-10 sm:mb-14">
//           <SectionHeading
//             title={t("campaigns.title", "Where your giving goes to work right now")}
//             className="!max-w-xl"
//           />
//           <Link
//             to="/events"
//             className="hidden sm:inline-flex items-center gap-1 font-semibold text-sm text-foreground hover:text-primary transition-colors"
//             data-reveal="up"
//           >
//             {t("campaigns.viewAll", "View all campaigns")}
//             <ArrowUpRight className="w-4 h-4" />
//           </Link>
//         </div>

//         <div ref={gridRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
//           {campaigns.map((campaign) => (
//             <CampaignCard key={campaign.id} campaign={campaign} onRegister={handleRegister} />
//           ))}
//         </div>
//       </div>
//     </section>
//   );
// }

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { TransitionLink } from "@/components/ViewTransition";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowUpRight,
  Compass,
  Sparkles,
  CheckCircle2,
  MapPin,
} from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { eventApi } from "@/services/api.service";
import type { Event } from "@/types/api";
import {
  EDITORIAL_ASSETS,
  EditorialImage,
  EditorialFilmFilter,
  resolveEditorialImage,
} from "@/components/ui/EditorialMedia";

gsap.registerPlugin(ScrollTrigger);

// ─────────────────────────────────────────────────────────────────────────────
// Event Type Translation & Fallback Curated Campaigns
// ─────────────────────────────────────────────────────────────────────────────
const EVENT_TYPE_LABELS: Record<string, string> = {
  food_package: "Food Aid",
  medical_aid: "Medical",
  job_opportunity: "Job Support",
  distribution: "Distribution",
  fundraising: "Fundraising",
  awareness: "Awareness",
  other: "Direct Aid",
};

const translateEventType = (
  t: (k: string, f: string) => string,
  type: string
): string => t(`events.type.${type}`, EVENT_TYPE_LABELS[type] || type);

interface Campaign {
  id: string;
  image: string;
  tag: string;
  title: string;
  desc: string;
  location: string;
  raised: number;
  goal: number;
}

const DISPATCH_LOCATIONS = [
  "Eastern Province · Borehole Sector",
  "Rural Highland Schools · Sector 02",
  "Seasonal Flood Zone · Sector 03",
];

const HARDCODED_CAMPAIGNS: Campaign[] = [
  {
    id: "water",
    image: EDITORIAL_ASSETS.campaigns[0],
    tag: "Water & Sanitation",
    title: "Clean water for Eastern Province",
    desc: "Drilling and maintaining boreholes for 14 villages currently walking 5+ km a day for water.",
    location: DISPATCH_LOCATIONS[0],
    raised: 84200,
    goal: 125000,
  },
  {
    id: "education",
    image: EDITORIAL_ASSETS.campaigns[1],
    tag: "Education",
    title: "Desks and books for 12 rural schools",
    desc: "Replacing dirt-floor classrooms with proper furniture and a full year of textbooks.",
    location: DISPATCH_LOCATIONS[1],
    raised: 19400,
    goal: 42000,
  },
  {
    id: "relief",
    image: EDITORIAL_ASSETS.campaigns[2],
    tag: "Emergency Relief",
    title: "Flood response — Bangladesh",
    desc: "Shelter, clean water, and medical care for families displaced by seasonal flooding.",
    location: DISPATCH_LOCATIONS[2],
    raised: 56900,
    goal: 70000,
  },
];

function mapEventToCampaign(
  t: (k: string, f: string, opts?: Record<string, unknown>) => string,
  event: Event,
  index: number
): Campaign {
  const typeLabel = translateEventType(t, event.eventType);
  const urls = event.imageUrls
    ?.split(",")
    .map((u) => u.trim())
    .filter(Boolean);

  // Sanitize test event uploads ("try", "event test", "Arafah Ziyarah") so ungraded
  // test images fall back to curated film-graded documentary plates
  const isTestEvent = /test|^try$|arafah/i.test(event.title || "");
  const rawCandidate = isTestEvent ? undefined : urls?.[0];

  const safeId =
    event._id ||
    (event as Event & { id?: string }).id ||
    `campaign-${index}`;

  return {
    id: String(safeId),
    image: resolveEditorialImage(
      rawCandidate,
      index,
      EDITORIAL_ASSETS.campaigns
    ),
    tag: typeLabel,
    title: event.title,
    desc:
      event.description ||
      t("campaigns.eventDesc", "Join us for this {{type}} event.", {
        type: typeLabel.toLowerCase(),
      }),
    location:
      (event as Event & { location?: string }).location ||
      // "Addis Ababa · Direct Field Dispatch",
      "Addis Ababa",
    raised: event.collectedAmount || 0,
    goal: event.targetAmount || event.collectedAmount * 2 || 50000,
  };
}

// Bar width caps at 100%, while truePct can exceed 100% for over-funded campaigns
const barPctOf = (c: Campaign) =>
  c.goal > 0 ? Math.min(100, Math.round((c.raised / c.goal) * 100)) : 0;

const truePctOf = (c: Campaign) =>
  c.goal > 0 ? Math.round((c.raised / c.goal) * 100) : 0;

interface CardEls {
  root: HTMLDivElement;
  imgWrap: HTMLDivElement;
  bar: HTMLDivElement;
  amount: HTMLSpanElement;
  pctBadge: HTMLSpanElement;
}

const canHover =
  typeof window !== "undefined" &&
  window.matchMedia("(hover: hover) and (pointer: fine)").matches;

// ─────────────────────────────────────────────────────────────────────────────
// Tactile Voucher Donate Button (Preserves Flat Transform Isolation)
// ─────────────────────────────────────────────────────────────────────────────
function DonateLink({
  to,
  isOverFunded,
}: {
  to: string;
  isOverFunded: boolean;
}) {
  const { t } = useTranslation();
  return (
    <TransitionLink
      to={to}
      className={`group/donate relative isolate inline-flex items-center gap-2 overflow-hidden rounded-full border px-4 py-2 text-xs font-mono uppercase tracking-[0.16em] font-semibold transition-all duration-300 active:scale-[0.97] shrink-0 ${
        isOverFunded
          ? "border-primary/50 bg-primary/10 text-primary"
          : "border-border/90 bg-background/80 text-foreground hover:border-primary/50"
      }`}
      style={{ transformStyle: "flat" }}
    >
      <span className="absolute inset-0 -z-10 origin-left scale-x-0 bg-primary transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/donate:scale-x-100" />
      <span className="relative z-10 transition-colors duration-300 group-hover/donate:text-primary-foreground">
        {t("campaign.donate", "Donate")}
      </span>
      <ArrowUpRight className="relative z-10 w-3.5 h-3.5 transition-transform duration-300 group-hover/donate:translate-x-0.5 group-hover/donate:-translate-y-0.5 group-hover/donate:text-primary-foreground" />
    </TransitionLink>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Individual Field Dispatch Dossier Card
// ─────────────────────────────────────────────────────────────────────────────
function CampaignCard({
  campaign,
  index,
  onRegister,
}: {
  campaign: Campaign;
  index: number;
  onRegister: (id: string, els: CardEls) => void;
}) {
  const { t } = useTranslation();

  // rootRef: Scroll-scrubbed entrance animation target ONLY
  const rootRef = useRef<HTMLDivElement>(null);
  // tiltRef: Pointer-driven 3D tilt target ONLY (nested inside rootRef so transforms never collide)
  const tiltRef = useRef<HTMLDivElement>(null);

  const imgWrapRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const amountRef = useRef<HTMLSpanElement>(null);
  const pctBadgeRef = useRef<HTMLSpanElement>(null);

  const order = String(index + 1).padStart(2, "0");
  const roman = ["I", "II", "III"][index % 3];
  const isOverFunded = campaign.raised >= campaign.goal && campaign.goal > 0;

  useEffect(() => {
    if (
      !rootRef.current ||
      !imgWrapRef.current ||
      !barRef.current ||
      !amountRef.current ||
      !pctBadgeRef.current
    )
      return;
    onRegister(campaign.id, {
      root: rootRef.current,
      imgWrap: imgWrapRef.current,
      bar: barRef.current,
      amount: amountRef.current,
      pctBadge: pctBadgeRef.current,
    });
  }, [campaign.id, onRegister]);

  useEffect(() => {
    const tiltEl = tiltRef.current;
    if (!tiltEl || !canHover) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    gsap.set(tiltEl, {
      transformPerspective: 900,
      transformStyle: "preserve-3d",
      force3D: true,
    });

    const handleMove = (e: PointerEvent) => {
      const rect = tiltEl.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      gsap.to(tiltEl, {
        rotateY: (px - 0.5) * 5,
        rotateX: (0.5 - py) * 5,
        duration: 0.5,
        ease: "power2.out",
        overwrite: "auto",
      });
    };

    const handleEnter = () => {
      gsap.to(tiltEl, {
        y: -4,
        scale: 1.01,
        duration: 0.45,
        ease: "power2.out",
        overwrite: "auto",
      });
    };

    const handleLeave = () => {
      gsap.to(tiltEl, {
        rotateX: 0,
        rotateY: 0,
        y: 0,
        scale: 1,
        duration: 0.6,
        ease: "power2.out",
        overwrite: "auto",
      });
    };

    tiltEl.addEventListener("pointermove", handleMove);
    tiltEl.addEventListener("pointerenter", handleEnter);
    tiltEl.addEventListener("pointerleave", handleLeave);
    return () => {
      tiltEl.removeEventListener("pointermove", handleMove);
      tiltEl.removeEventListener("pointerenter", handleEnter);
      tiltEl.removeEventListener("pointerleave", handleLeave);
    };
  }, []);

  return (
    <div ref={rootRef} className="campaign-card-root will-change-transform h-full">
      <article
        ref={tiltRef}
        className="group relative flex flex-col h-full rounded-3xl border border-border/80 bg-card shadow-md hover:shadow-xl hover:border-primary/40 transition-[border-color,box-shadow] duration-300 overflow-hidden"
      >
        {/* ── Top Archival Dossier Header Bar ─────────────────────────── */}
        <div className="px-5 sm:px-6 pt-5 pb-3.5 flex items-center justify-between gap-3 border-b border-border/60">
          <div className="flex items-center gap-2 min-w-0">
            {/* <span className="font-serif italic text-base text-primary font-semibold shrink-0">
              {roman}.
            </span> */}
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground truncate">
              DISPATCH // {order}
            </span>
          </div>

          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-[0.14em] font-semibold bg-primary/10 text-primary border border-primary/20 shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-primary" />
            {campaign.tag}
          </span>
        </div>

        {/* ── Film-Graded Documentary Viewport (Pure Wabi-Sabi Clarity) ── */}
        <div className="px-3 pt-3">
          <div
            ref={imgWrapRef}
            className="campaign-card-imgwrap relative overflow-hidden rounded-2xl aspect-[16/10] bg-muted border border-border/60"
          >
            <EditorialImage
              src={campaign.image}
              alt={campaign.title}
              fallbackIndex={index}
              loading="lazy"
              decoding="async"
              containerClassName="w-full h-full"
              className="relative w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
          </div>
        </div>

        {/* ── Narrative Body & Perforated Voucher Ledger ──────────────── */}
        <div
          className="p-5 sm:p-6 flex flex-col flex-1"
          style={{ backfaceVisibility: "hidden" }}
        >
          {/* Geographic Monograph Subhead */}
          <div className="flex items-center gap-1.5 text-[11px] font-mono text-muted-foreground mb-2">
            <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
            <span className="truncate">{campaign.location}</span>
          </div>

          <h3 className="font-display text-xl sm:text-2xl font-black tracking-[-0.025em] leading-[1.14] text-foreground group-hover:text-primary transition-colors duration-300 mb-2.5">
            {campaign.title}
          </h3>

          <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3 mb-6">
            {campaign.desc}
          </p>

          {/* Perforated Ticket Stub Divider */}
          <div className="mt-auto pt-5 border-t border-dashed border-border/80">
            {/* Segmented Precision Progress Track Header */}
            <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.18em] text-muted-foreground mb-2">
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                {isOverFunded
                  ? t("campaign.surpassed", "GOAL SURPASSED")
                  : t("campaign.progress", "DISPATCH PROGRESS")}
              </span>
              <div className="flex items-center gap-2">
                <span
                  ref={pctBadgeRef}
                  className="campaign-card-pct font-bold text-foreground tabular-nums tracking-wider"
                >
                  {truePctOf(campaign)}% FUNDED
                </span>
                <span className="text-border">·</span>
                <span className="text-foreground/80 tabular-nums">
                  {t("campaign.goalLabel", "TARGET: ${{goal}}", {
                    goal: campaign.goal.toLocaleString(),
                  })}
                </span>
              </div>
            </div>

            {/* GPU-Composited Progress Track using scaleX */}
            <div className="relative h-2 w-full rounded-full bg-muted/90 overflow-hidden mb-4 border border-border/40">
              <div
                ref={barRef}
                className="campaign-card-bar h-full w-full rounded-full bg-primary shadow-glow origin-left scale-x-0 will-change-transform"
              />
            </div>

            {/* Raised Readout + Magnetic Donate Voucher Trigger */}
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[10px] font-mono uppercase tracking-[0.16em] text-muted-foreground">
                  {t("campaign.raisedOf", "Direct Funds Raised")}
                </div>
                <div className="flex items-baseline gap-1.5 mt-0.5">
                  <span
                    ref={amountRef}
                    className="campaign-card-amount font-display font-black text-2xl sm:text-3xl tracking-[-0.03em] text-foreground tabular-nums leading-none"
                    style={{ minWidth: "4.5ch" }}
                  >
                    ${campaign.raised.toLocaleString()}
                  </span>
                  <span className="font-serif italic text-xs sm:text-sm text-muted-foreground truncate">
                    of ${campaign.goal.toLocaleString()}
                  </span>
                </div>
              </div>

              <DonateLink to="/payment" isOverFunded={isOverFunded} />
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main Component — Active Field Dispatch Dossiers
// ─────────────────────────────────────────────────────────────────────────────
export default function CampaignsSection() {
  const { t } = useTranslation();
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const cardElsRef = useRef<Record<string, CardEls>>({});
  const [registerTick, setRegisterTick] = useState(0);

  const { data } = useQuery({
    queryKey: ["campaigns-events"],
    queryFn: async () => {
      const response = await eventApi.getAll({ limit: 10 });
      return response.data;
    },
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
  });

  const fallbackCampaigns: Campaign[] = useMemo(
    () =>
      HARDCODED_CAMPAIGNS.map((c) => ({
        ...c,
        tag: t(`campaigns.demo.${c.id}.tag`, c.tag),
        title: t(`campaigns.demo.${c.id}.title`, c.title),
        desc: t(`campaigns.demo.${c.id}.desc`, c.desc),
      })),
    [t]
  );

  const apiEvents: Event[] = useMemo(() => {
    const paginated = Array.isArray(data) ? data[0] : data;
    return (paginated?.data ?? []).filter(
      (e: Event) =>
        e.isActive !== false && ["upcoming", "ongoing"].includes(e.status)
    );
  }, [data]);

  const campaigns: Campaign[] = useMemo(() => {
    if (apiEvents.length > 0) {
      return apiEvents.slice(0, 3).map((e, i) => mapEventToCampaign(t, e, i));
    }
    return fallbackCampaigns;
  }, [apiEvents, fallbackCampaigns, t]);

  const handleRegister = useCallback((id: string, els: CardEls) => {
    cardElsRef.current[id] = els;
  }, []);

  useEffect(() => {
    if (!gridRef.current || !sectionRef.current || campaigns.length === 0) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const isMobile =
      typeof window !== "undefined" && window.innerWidth < 1024;

    const ctx = gsap.context(() => {
      // Top Editorial Issue Header reveal
      const headerEl = sectionRef.current?.querySelector(".campaigns-header-reveal");
      const headerInView = headerEl
        ? headerEl.getBoundingClientRect().top < window.innerHeight
        : false;

      if (headerInView) {
        gsap.to(".campaigns-header-reveal", {
          y: 0,
          opacity: 1,
          duration: prefersReducedMotion ? 0.3 : 0.75,
          stagger: prefersReducedMotion ? 0 : 0.08,
          ease: "expo.out",
        });
      } else {
        gsap.fromTo(
          ".campaigns-header-reveal",
          { y: prefersReducedMotion ? 0 : 28, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: prefersReducedMotion ? 0.3 : 0.85,
            stagger: prefersReducedMotion ? 0 : 0.08,
            ease: "expo.out",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 85%",
              once: true,
            },
          }
        );
      }

      const cardEls = gsap.utils.toArray<HTMLElement>(".campaign-card-root");
      if (cardEls.length === 0) return;

      if (prefersReducedMotion) {
        cardEls.forEach((cardEl, i) => {
          const campaign = campaigns[i];
          if (!campaign) return;
          const bar = cardEl.querySelector<HTMLElement>(".campaign-card-bar");
          const amount = cardEl.querySelector<HTMLElement>(".campaign-card-amount");
          const pct = cardEl.querySelector<HTMLElement>(".campaign-card-pct");
          gsap.set(cardEl, { opacity: 1, y: 0, scale: 1 });
          if (bar) gsap.set(bar, { scaleX: barPctOf(campaign) / 100, transformOrigin: "left" });
          if (amount) amount.textContent = `$${campaign.raised.toLocaleString()}`;
          if (pct) pct.textContent = `${truePctOf(campaign)}% FUNDED`;
        });
        return;
      }

      if (isMobile) {
        // MOBILE: Independent tactile entrance per card as user scrolls to each one
        cardEls.forEach((cardEl, i) => {
          const campaign = campaigns[i];
          if (!campaign) return;
          const bar = cardEl.querySelector<HTMLElement>(".campaign-card-bar");
          const amount = cardEl.querySelector<HTMLElement>(".campaign-card-amount");
          const pct = cardEl.querySelector<HTMLElement>(".campaign-card-pct");
          const imgWrap = cardEl.querySelector<HTMLElement>(".campaign-card-imgwrap");

          const targetBar = barPctOf(campaign) / 100;
          const targetRaised = campaign.raised;
          const displayPct = truePctOf(campaign);

          const rect = cardEl.getBoundingClientRect();
          const cardInView = rect.top < window.innerHeight;
          const isPast = rect.bottom < 0;

          const animateContents = () => {
            if (bar) {
              gsap.to(bar, {
                scaleX: targetBar,
                transformOrigin: "left",
                duration: 1.35,
                ease: "expo.out",
              });
            }
            if (amount) {
              const counter = { val: 0, pct: 0 };
              gsap.to(counter, {
                val: targetRaised,
                pct: displayPct,
                duration: 1.35,
                ease: "expo.out",
                onUpdate: () => {
                  amount.textContent = `$${Math.round(counter.val).toLocaleString()}`;
                  if (pct) pct.textContent = `${Math.round(counter.pct)}% FUNDED`;
                },
                onComplete: () => {
                  amount.textContent = `$${targetRaised.toLocaleString()}`;
                  if (pct) pct.textContent = `${displayPct}% FUNDED`;
                },
              });
            }
          };

          if (isPast) {
            gsap.set(cardEl, { opacity: 1, y: 0, scale: 1 });
            if (bar) gsap.set(bar, { scaleX: targetBar, transformOrigin: "left" });
            if (amount) amount.textContent = `$${targetRaised.toLocaleString()}`;
            if (pct) pct.textContent = `${displayPct}% FUNDED`;
          } else if (cardInView) {
            gsap.to(cardEl, {
              y: 0,
              opacity: 1,
              scale: 1,
              duration: 0.65,
              ease: "expo.out",
            });
            animateContents();
          } else {
            if (amount) amount.textContent = "$0";
            if (pct) pct.textContent = "0% FUNDED";

            gsap.fromTo(
              cardEl,
              { y: 36, opacity: 0, scale: 0.98 },
              {
                y: 0,
                opacity: 1,
                scale: 1,
                duration: 0.85,
                ease: "expo.out",
                scrollTrigger: {
                  trigger: cardEl,
                  start: "top 85%",
                  once: true,
                },
              }
            );

            ScrollTrigger.create({
              trigger: cardEl,
              start: "top 85%",
              once: true,
              onEnter: animateContents,
            });
          }

          if (imgWrap) {
            gsap.fromTo(
              imgWrap,
              { yPercent: -4 },
              {
                yPercent: 4,
                ease: "none",
                scrollTrigger: {
                  trigger: cardEl,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: 1.2,
                  invalidateOnRefresh: true,
                },
              }
            );
          }
        });
      } else {
        // DESKTOP: 3-column row reveals with a crisp 0.08s stagger
        const grid = gridRef.current;
        const gridRect = grid ? grid.getBoundingClientRect() : null;
        const isPast = gridRect ? gridRect.bottom < 0 : false;
        const gridInView = gridRect ? gridRect.top < window.innerHeight : false;

        cardEls.forEach((cardEl, i) => {
          const campaign = campaigns[i];
          if (!campaign) return;
          const bar = cardEl.querySelector<HTMLElement>(".campaign-card-bar");
          const amount = cardEl.querySelector<HTMLElement>(".campaign-card-amount");
          const pct = cardEl.querySelector<HTMLElement>(".campaign-card-pct");
          const imgWrap = cardEl.querySelector<HTMLElement>(".campaign-card-imgwrap");

          const targetBar = barPctOf(campaign) / 100;
          const targetRaised = campaign.raised;
          const displayPct = truePctOf(campaign);

          const animateContents = () => {
            if (bar) {
              gsap.to(bar, {
                scaleX: targetBar,
                transformOrigin: "left",
                duration: 1.35,
                ease: "expo.out",
              });
            }
            if (amount) {
              const counter = { val: 0, pct: 0 };
              gsap.to(counter, {
                val: targetRaised,
                pct: displayPct,
                duration: 1.35,
                ease: "expo.out",
                onUpdate: () => {
                  amount.textContent = `$${Math.round(counter.val).toLocaleString()}`;
                  if (pct) pct.textContent = `${Math.round(counter.pct)}% FUNDED`;
                },
                onComplete: () => {
                  amount.textContent = `$${targetRaised.toLocaleString()}`;
                  if (pct) pct.textContent = `${displayPct}% FUNDED`;
                },
              });
            }
          };

          if (isPast) {
            gsap.set(cardEl, { opacity: 1, y: 0, scale: 1 });
            if (bar) gsap.set(bar, { scaleX: targetBar, transformOrigin: "left" });
            if (amount) amount.textContent = `$${targetRaised.toLocaleString()}`;
            if (pct) pct.textContent = `${displayPct}% FUNDED`;
          } else if (gridInView) {
            gsap.to(cardEl, {
              y: 0,
              opacity: 1,
              scale: 1,
              duration: 0.75,
              delay: i * 0.08,
              ease: "expo.out",
            });
            animateContents();
          } else {
            if (amount) amount.textContent = "$0";
            if (pct) pct.textContent = "0% FUNDED";

            gsap.fromTo(
              cardEl,
              { y: 44, opacity: 0, scale: 0.96 },
              {
                y: 0,
                opacity: 1,
                scale: 1,
                duration: 0.85,
                delay: i * 0.08,
                ease: "expo.out",
                scrollTrigger: {
                  trigger: gridRef.current,
                  start: "top 82%",
                  once: true,
                },
              }
            );

            ScrollTrigger.create({
              trigger: gridRef.current,
              start: "top 82%",
              once: true,
              onEnter: animateContents,
            });
          }

          if (imgWrap) {
            gsap.fromTo(
              imgWrap,
              { yPercent: -4 },
              {
                yPercent: 4,
                ease: "none",
                scrollTrigger: {
                  trigger: gridRef.current,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: 1.2,
                  invalidateOnRefresh: true,
                },
              }
            );
          }
        });
      }
    }, sectionRef);

    const refreshTimer = setTimeout(() => {
      ScrollTrigger.refresh();
    }, 100);

    return () => {
      clearTimeout(refreshTimer);
      ctx.revert();
    };
  }, [campaigns]);

  return (
    <section
      id="campaigns"
      ref={sectionRef}
      className="relative py-20 sm:py-28 lg:py-32 bg-background text-foreground border-b border-border/60 overflow-hidden"
    >
      <EditorialFilmFilter />

      <div className="container mx-auto px-4 sm:px-8">
        {/* ── Top Editorial Issue Header Strip ──────────────────────────── */}
        <div className="campaigns-header-reveal flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 sm:mb-12 border-b border-border/70">
          <div className="flex items-center gap-3">
            <Compass className="w-4 h-4 text-primary" />
            <span className="font-serif italic text-lg sm:text-xl text-primary">
              04 /
            </span>
            <span className="text-xs uppercase tracking-[0.22em] font-semibold text-muted-foreground">
              {t("campaigns.kicker", "Active Field Dispatches")}
            </span>
          </div>

          <span className="font-serif italic text-sm text-muted-foreground">
            100% of every contribution arrives at the designated field operation
          </span>
        </div>

        {/* ── Section Headline & View All Link ──────────────────────────── */}
        <div className="campaigns-header-reveal flex flex-wrap items-end justify-between gap-6 mb-12 sm:mb-16">
          <div>
            <h2 className="font-display font-black tracking-[-0.03em] leading-[0.98] text-[clamp(2.1rem,4.5vw,3.85rem)] text-foreground max-w-2xl">
              {t(
                "campaigns.title",
                "Where your giving goes to work right now"
              )}
            </h2>
          </div>

          <Link
            to="/events"
            className="group inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-border/80 bg-card/60 hover:bg-primary hover:text-primary-foreground hover:border-primary text-xs font-mono uppercase tracking-[0.16em] font-semibold text-foreground active:scale-[0.97] transition-all duration-300"
          >
            <span>{t("campaigns.viewAll", "View all campaigns")}</span>
            <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>

        {/* ── 3-Column Field Dispatch Dossier Grid ──────────────────────── */}
        <div
          ref={gridRef}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 xl:gap-8 items-stretch"
        >
          {campaigns.map((campaign, i) => (
            <CampaignCard
              key={campaign.id || `campaign-${i}`}
              campaign={campaign}
              index={i}
              onRegister={handleRegister}
            />
          ))}
        </div>
      </div>
    </section>
  );
}