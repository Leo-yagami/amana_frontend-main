// ═══════════════════════════════════════════════════════════════════════════
// HISTORICAL ARCHIVE (Original Implementation)
// ───────────────────────────────────────────────────────────────────────────
// Preserved for documentation integrity.
// ═══════════════════════════════════════════════════════════════════════════
// *
//  * ═══════════════════════════════════════════════════════════════════════════
//  * HISTORICAL ARCHIVE: About.tsx (Original Implementation)
//  * ───────────────────────────────────────────────────────────────────────────
//  * Preserved for documentation integrity.
//  * ═══════════════════════════════════════════════════════════════════════════
//  
// 
// import { useRef } from "react";
// import { useTranslation } from "react-i18next";
// import { Link } from "react-router-dom";
// import { Lock, Smile, Users } from "lucide-react";
// import Navbar from "@/components/landing/Navbar";
// import Footer from "@/components/landing/Footer1";
// import PageHero from "@/components/landing/PageHero";
// import SectionHeading from "@/components/landing/SectionHeading1";
// import { Button } from "@/components/ui/button";
// import Copy from "@/components/Copy";
// import { useScrollReveal } from "@/hooks/useScrollReveal";
// 
// const VALUES = [
//   {
//     icon: Lock,
//     titleKey: "about.values.transparency.title",
//     titleFallback: "Transparency",
//     descKey: "about.values.transparency.desc",
//     descFallback: "We maintain complete openness in our operations, finances, and decision-making processes.",
//   },
//   {
//     icon: Smile,
//     titleKey: "about.values.compassion.title",
//     titleFallback: "Compassion",
//     descKey: "about.values.compassion.desc",
//     descFallback: "We approach our work with empathy and respect for the dignity of those we serve.",
//   },
//   {
//     icon: Users,
//     titleKey: "about.values.community.title",
//     titleFallback: "Community",
//     descKey: "about.values.community.desc",
//     descFallback: "We believe in the power of communities working together to solve shared challenges.",
//   },
// ];
// 
// export default function About() {
//   const { t } = useTranslation();
//   const mainRef = useRef<HTMLElement>(null);
//   useScrollReveal(mainRef);
// 
//   return (
//     <>
//       { <Navbar /> }
//       <main ref={mainRef}>
//         <PageHero
//           title={t("about.title", "About Amana Charity & Edir")}
//           description={t("about.description", "Working together to create lasting change and improve lives in our community.")}
          // descReveal={false}
//         />
// 
//         <section className="py-12 sm:py-16 lg:py-20 overflow-hidden">
//           <div className="container mx-auto px-4 sm:px-6 space-y-16 sm:space-y-20">
//             { Mission }
//             <div className="grid sm:grid-cols-2 gap-8 sm:gap-12 items-center">
//               <div>
//                 <Copy>
//                   <h2 className="font-display text-[clamp(1.5rem,4vw,2.25rem)] font-bold text-primary mb-4">
//                     {t("about.mission.title", "Our Mission")}
//                   </h2>
//                 </Copy>
//                 <Copy delay={0.1}>
//                   <p className="text-sm sm:text-base text-muted-foreground leading-relaxed mb-4">
//                     {t("about.mission.p1", "Amana Charity & Edir works to alleviate suffering and provide support to the most vulnerable members of our community through transparent, accountable, and impactful aid programs.")}
//                   </p>
//                 </Copy>
//                 <Copy delay={0.2}>
//                   <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
//                     {t("about.mission.p2", "We believe that everyone deserves access to basic necessities, healthcare, and opportunities to improve their lives, regardless of their circumstances.")}
//                   </p>
//                 </Copy>
//               </div>
//               <div data-reveal="right" className="rounded-2xl overflow-hidden aspect-[4/3]">
//                 <img
//                   src="https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/hero/1488521787991-ed7bbaae773c-blibOcPXSohL2szxIA7sxa994D9FM2.jpg"
//                   alt={t("about.mission.imageAlt", "Volunteers distributing aid")}
//                   className="w-full h-full object-cover"
//                 />
//               </div>
//             </div>
// 
//             { Vision }
//             <div className="grid sm:grid-cols-2 gap-8 sm:gap-12 items-center">
//               <div data-reveal="left" className="order-2 sm:order-1 rounded-2xl overflow-hidden aspect-[4/3]">
//                 <img
//                   src="https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/about/1509099836639-18ba1795216d-HcWTWL39FUlLtJK5Bl4YqaXuAW0wDH.jpg"
//                   alt={t("about.vision.imageAlt", "Community members supporting one another")}
//                   className="w-full h-full object-cover"
//                 />
//               </div>
//               <div className="order-1 sm:order-2">
//                 <Copy>
//                   <h2 className="font-display text-[clamp(1.5rem,4vw,2.25rem)] font-bold text-primary mb-4">
//                     {t("about.vision.title", "Our Vision")}
//                   </h2>
//                 </Copy>
//                 <Copy delay={0.1}>
//                   <p className="text-sm sm:text-base text-muted-foreground leading-relaxed mb-4">
//                     {t("about.vision.p1", "We envision a society where all community members have their basic needs met, with equal access to healthcare, education, and economic opportunities.")}
//                   </p>
//                 </Copy>
//                 <Copy delay={0.2}>
//                   <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
//                     {t("about.vision.p2", "Through our community-centered approach, we aim to build resilient neighborhoods where people support each other and grow together.")}
//                   </p>
//                 </Copy>
//               </div>
//             </div>
//           </div>
//         </section>
// 
//         { Core Values }
//         <section className="py-12 sm:py-16 lg:py-20 bg-secondary/30">
//           <div className="container mx-auto px-4 sm:px-6">
//             <SectionHeading align="center" title={t("about.values.title", "Our Core Values")} className="mb-10 sm:mb-12" />
//             <div className="grid sm:grid-cols-3 gap-5 sm:gap-6">
//               {VALUES.map((v, i) => {
//                 const Icon = v.icon;
//                 return (
//                   <div
//                     key={v.titleKey}
//                     className="rounded-2xl border border-border bg-card shadow-sm p-7 text-center"
//                   >
//                     <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center mx-auto mb-4">
//                       <Icon className="w-6 h-6 text-primary-foreground" />
//                     </div>
//                     <Copy delay={i * 0.08}>
//                       <h3 className="font-semibold text-base mb-2">{t(v.titleKey, v.titleFallback)}</h3>
//                     </Copy>
//                     <Copy delay={i * 0.08 + 0.05}>
//                       <p className="text-sm text-muted-foreground leading-relaxed">{t(v.descKey, v.descFallback)}</p>
//                     </Copy>
//                   </div>
//                 );
//               })}
//             </div>
//           </div>
//         </section>
// 
//         { CTA — Our Team section intentionally omitted per your instruction }
//         <section className="py-12 sm:py-16 gradient-hero">
//           <div className="container mx-auto px-4 sm:px-6 max-w-xl text-center text-primary-foreground">
//             <Copy>
//               <h2 className="font-display text-[clamp(1.5rem,4.5vw,2.25rem)] font-bold leading-[1.15] text-balance">
//                 {t("about.cta.title", "Join Our Mission")}
//               </h2>
//             </Copy>
//             <Copy delay={0.1}>
//               <p className="mt-3 text-sm sm:text-base text-primary-foreground/85 leading-relaxed">
//                 {t("about.cta.subtitle", "Whether through donations, volunteering, or spreading awareness, your support makes a meaningful difference in the lives of those we serve.")}
//               </p>
//             </Copy>
//             <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-6">
//               <Link to="/contact" className="w-full sm:w-auto">
//                 <Button
//                   variant="outline"
//                   className="w-full sm:w-auto h-12 px-7 text-sm rounded-xl border-[1.5px] border-primary-foreground/40 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
//                 >
//                   {t("about.cta.secondary", "Contact Us")}
//                 </Button>
//               </Link>
//               <Link to="/payment" className="w-full sm:w-auto">
//                 <Button className="w-full sm:w-auto h-12 px-7 text-sm rounded-xl shadow-md bg-background text-foreground hover:bg-background/90">
//                   {t("about.cta.primary", "Donate Now")}
//                 </Button>
//               </Link>
//             </div>
//           </div>
//         </section>
//       </main>
//       { <Footer /> }
//     </>
//   );
// }
// 
// 
// 

// import React, { useEffect, useRef, useState } from "react";
// import { useTranslation } from "react-i18next";
// import { Link } from "react-router-dom";
// import { useGSAP } from "@gsap/react";
// import gsap from "gsap";
// import { ScrollTrigger } from "gsap/ScrollTrigger";
// import {
//   Compass,
//   Clock,
//   ShieldCheck,
//   HeartHandshake,
//   FileCheck2,
//   Users2,
//   Building2,
//   CheckCircle2,
//   ArrowUpRight,
//   Sparkles,
//   MapPin,
//   Scale,
//   Award,
// } from "lucide-react";
// import {
//   EDITORIAL_ASSETS,
//   EditorialImage,
//   EditorialFilmFilter,
//   BotanicalBranchSVG,
//   HighlandSunSVG,
//   ClayVesselSVG,
//   TibebEmblem,
// } from "@/components/ui/EditorialMedia";

// gsap.registerPlugin(ScrollTrigger);

// /**
//  * The 4 Communal Pillars of Edir Governance
//  * Deeply grounded in centuries-old Ethiopian highland traditions of mutual solidarity.
//  */
// interface CommunalPillar {
//   number: string;
//   amharicTitle: string;
//   title: string;
//   tagline: string;
//   description: string;
//   icon: React.ComponentType<{ className?: string }>;
//   svgEngraving: "clay" | "sun" | "branch";
// }

// const COMMUNAL_PILLARS: CommunalPillar[] = [
//   {
//     number: "01",
//     amharicTitle: "ቀጥታ ድጋፍ",
//     title: "Direct-Aid Delivery",
//     tagline: "Zero Intermediary Leakage",
//     description:
//       "Public contributions bypass bureaucratic siphon and marketing deductions. Aid is converted directly into staple grains, clean reservoir access, life-saving medicines, and school fees handed directly to verified households at their doorstep.",
//     icon: HeartHandshake,
//     svgEngraving: "clay",
//   },
//   {
//     number: "02",
//     amharicTitle: "የእድር አመራር",
//     title: "Communal Edir Governance",
//     tagline: "Highland Solidarity Council",
//     description:
//       "Rooted in Ethiopia's venerated Edir (እድር) mutual-support institutions. Decisions are not made in distant corporate boardrooms, but through elder-guided neighborhood assemblies across Kirkos, Gulele, Kolfe, and Addis Ketema.",
//     icon: Users2,
//     svgEngraving: "sun",
//   },
//   {
//     number: "03",
//     amharicTitle: "ግልጽ የሂሳብ መዝገብ",
//     title: "Verifiable Public Transparency",
//     tagline: "Cryptographic & Physical Audit",
//     description:
//       "Every single Ethiopian Birr disbursed is matched to signed field receipts, bank transfer serial numbers, and dispensary vouchers. Registered under ACSO No. 4182 with fully open public bookkeeping ledgers.",
//     icon: FileCheck2,
//     svgEngraving: "branch",
//   },
//   {
//     number: "04",
//     amharicTitle: "የሰብዓዊ ክብር ጥበቃ",
//     title: "Sacred Human Dignity",
//     tagline: "Respect Above Spectacle",
//     description:
//       "We strictly ban sensationalist or degrading charity photography. Every recipient is a dignified neighbor, mother, father, or elder. Deliveries occur quietly without coercive publicity stunts or exploitative media.",
//     icon: Scale,
//     svgEngraving: "clay",
//   },
// ];

// const HISTORICAL_TIMELINE = [
//   {
//     year: "2018",
//     title: "The Neighborhood Inception",
//     amharic: "የአካባቢ እድር መነሻ",
//     desc: "A small assembly of ten Addis Ababa families formalize an emergency mutual-relief fund to cover emergency medical operations and funeral costs for destitute households in Kirkos Sub-City.",
//   },
//   {
//     year: "2020",
//     title: "Crisis Resilience Protocol",
//     amharic: "የድንገተኛ ድጋፍ ፕሮቶኮል",
//     desc: "In response to escalating regional economic shocks, the network expands to daily staple grain door-to-door distribution, feeding over 300 vulnerable single mothers and orphaned children.",
//   },
//   {
//     year: "2022",
//     title: "Formal ACSO Registration",
//     amharic: "ህጋዊ ምዝገባ",
//     desc: "Amana is officially chartered and registered with the Ethiopian Civil Society Organizations Agency under Registration No. 4182 as a verified humanitarian institution.",
//   },
//   {
//     year: "2026",
//     title: "Direct Digital-To-Doorstep Ledger",
//     amharic: "ዲጂታል ግልጽነት",
//     desc: "Launch of open-audit public ledger technology connecting global diaspora supporters directly with verified grassroots doorstep deliveries across highland communities.",
//   },
// ];

// export default function About() {
//   const { t } = useTranslation();
//   const pageRef = useRef<HTMLDivElement>(null);
//   const [currentTime, setCurrentTime] = useState<string>("");

//   // Live Addis Ababa (UTC+3) telemetry clock
//   useEffect(() => {
//     const updateTime = () => {
//       const now = new Date();
//       const eatTime = new Intl.DateTimeFormat("en-US", {
//         timeZone: "Africa/Addis_Ababa",
//         hour: "2-digit",
//         minute: "2-digit",
//         second: "2-digit",
//         hour12: false,
//       }).format(now);
//       setCurrentTime(eatTime);
//     };
//     updateTime();
//     const interval = setInterval(updateTime, 1000);
//     return () => clearInterval(interval);
//   }, []);

//   // GSAP scroll entrance animation
//   useGSAP(
//     () => {
//       const prefersReduced = window.matchMedia(
//         "(prefers-reduced-motion: reduce)"
//       ).matches;
//       if (prefersReduced) return;

//       const elements = gsap.utils.toArray<HTMLElement>(".reveal-editorial");
//       elements.forEach((el) => {
//         gsap.fromTo(
//           el,
//           { opacity: 0, y: 32 },
//           {
//             opacity: 1,
//             y: 0,
//             duration: 0.9,
//             ease: "power3.out",
//             scrollTrigger: {
//               trigger: el,
//               start: "top 88%",
//               toggleActions: "play none none none",
//             },
//           }
//         );
//       });
//     },
//     { scope: pageRef }
//   );

//   return (
//     <div className="landing-theme min-h-screen bg-background text-foreground relative selection:bg-primary/20 selection:text-primary">
//       <EditorialFilmFilter />

//       <main ref={pageRef} className="pt-24 sm:pt-28 pb-20 sm:pb-28">
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16 sm:space-y-24">
          
//           {/* 1. MUNICIPAL & FOUNDATION TELEMETRY BAR */}
//           <section className="reveal-editorial border-b border-border/80 pb-6">
//             <div className="flex flex-wrap items-center justify-between gap-4 text-xs font-mono tracking-wider uppercase text-muted-foreground">
//               <div className="flex items-center gap-3">
//                 <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
//                 <span className="text-foreground font-semibold">
//                   መስራች ራዕይ · Amana Foundation
//                 </span>
//                 <span className="text-border">|</span>
//                 <span className="flex items-center gap-1">
//                   <Compass className="w-3.5 h-3.5 text-primary" />
//                   <span>09°01'N 38°44'E · Addis Ababa, Ethiopia</span>
//                 </span>
//               </div>

//               <div className="flex items-center gap-6">
//                 <span className="flex items-center gap-1.5">
//                   <Clock className="w-3.5 h-3.5 text-primary" />
//                   <span>EAT (UTC+3): {currentTime || "12:00:00"}</span>
//                 </span>
//                 <span className="hidden sm:inline-block px-2.5 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 text-[10px] font-semibold">
//                   ACSO Reg. No. 4182
//                 </span>
//               </div>
//             </div>
//           </section>

//           {/* 2. ARCHITECTURAL HERO & THE AMANA CHARTER */}
//           <section className="reveal-editorial relative space-y-8 max-w-4xl">
//             {/* Cultural background engraving */}
//             <div className="absolute -top-12 -right-8 sm:-right-24 w-44 sm:w-64 h-44 sm:h-64 opacity-15 pointer-events-none text-primary">
//               <HighlandSunSVG className="w-full h-full" />
//             </div>

//             <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full border border-primary/25 bg-primary/5 text-primary text-xs font-mono uppercase tracking-[0.2em]">
//               <TibebEmblem className="w-3 h-3 text-primary" />
//               <span>01 / HISTORICAL FOUNDATION · መስራች ራዕይ</span>
//             </div>

//             <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-normal tracking-tight text-foreground leading-[1.08] text-balance">
//               Rooted in the Soil of Solidarity:{" "}
//               <span className="italic font-serif text-primary">The Amana Charter</span>
//             </h1>

//             <p className="text-base sm:text-lg md:text-xl text-muted-foreground leading-relaxed font-light max-w-3xl">
//               In Ethiopia, no family walks through mourning, famine, or sickness alone. 
//               For generations, our highland communities organized through <span className="text-foreground font-medium">እድር (Edir)</span> — 
//               venerated grassroots solidarity covenants built on absolute mutual dignity. 
//               <span className="text-foreground font-medium"> Amana Charity & Edir (አማና)</span> modernizes this sacred social contract into an auditable, 
//               direct-aid delivery network operating directly from our Addis Ababa field headquarters.
//             </p>
//           </section>

//           {/* 3. DOCUMENTARY PHOTOGRAPHIC DIPTYCH */}
//           <section className="reveal-editorial grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-8 items-stretch">
//             {/* Primary Portrait Plate */}
//             <div className="md:col-span-7 relative group rounded-3xl overflow-hidden border border-border/80 bg-card/40 backdrop-blur-sm shadow-xl min-h-[380px] sm:min-h-[460px]">
//               <EditorialImage
//                 src={EDITORIAL_ASSETS.about.matriarchPortrait}
//                 alt="Ethiopian highland matriarch portrait"
//                 className="w-full h-full object-cover grayscale-[0.1] contrast-[1.05] group-hover:scale-105 transition-transform duration-700 ease-out"
//                 fallbackCategory="portrait"
//               />
//               <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
//               <div className="absolute bottom-6 left-6 right-6 space-y-2 text-white">
//                 <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-[11px] font-mono tracking-wider uppercase text-amber-200">
//                   <TibebEmblem className="w-3 h-3 text-amber-300" />
//                   <span>Maternal Stewardship · Woreda 03</span>
//                 </div>
//                 <p className="text-sm font-light text-zinc-200 leading-snug">
//                   "Solidarity is not a gift handed down from above. It is a debt we owe to our ancestors and neighbors."
//                 </p>
//               </div>
//             </div>

//             {/* Secondary Monograph & Provenance Card */}
//             <div className="md:col-span-5 flex flex-col justify-between rounded-3xl p-6 sm:p-8 border border-white/[0.08] bg-card/90 backdrop-blur-2xl relative overflow-hidden shadow-2xl">
//               <div className="absolute -bottom-8 -right-8 w-40 h-40 opacity-10 pointer-events-none text-primary">
//                 <ClayVesselSVG className="w-full h-full" />
//               </div>

//               <div className="space-y-6 relative z-10">
//                 <div className="flex items-center justify-between border-b border-border/70 pb-4">
//                   <span className="text-xs font-mono uppercase tracking-widest text-muted-foreground">
//                     Institutional Registry
//                   </span>
//                   <span className="text-xs font-mono text-emerald-500 font-semibold flex items-center gap-1">
//                     <ShieldCheck className="w-3.5 h-3.5" />
//                     Verified NGO
//                   </span>
//                 </div>

//                 <div className="space-y-3">
//                   <h3 className="font-serif text-2xl text-foreground font-normal">
//                     The Edir Philosophy Reborn
//                   </h3>
//                   <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
//                     Traditional charity often treats recipients as passive statistics. 
//                     Amana views every mother, father, orphan, and elder as rightful community members with an inherent entitlement to communal care, respect, and nutritional security.
//                   </p>
//                 </div>

//                 <div className="p-4 rounded-2xl bg-secondary/50 border border-border/60 space-y-2">
//                   <div className="flex items-center gap-2 text-xs font-medium text-foreground">
//                     <Award className="w-4 h-4 text-primary shrink-0" />
//                     <span>ACSO Proclamation No. 1113/2019</span>
//                   </div>
//                   <p className="text-[11px] text-muted-foreground leading-normal">
//                     Registered with the Ethiopian Civil Society Organizations Agency under Registration No. 4182 as a non-profit humanitarian association.
//                   </p>
//                 </div>
//               </div>

//               {/* Water Texture Vignette */}
//               <div className="relative mt-6 rounded-2xl overflow-hidden h-32 border border-border/60">
//                 <EditorialImage
//                   src={EDITORIAL_ASSETS.about.waterTexture}
//                   alt="Highland spring clean water stewardship"
//                   className="w-full h-full object-cover"
//                   fallbackCategory="atmosphere"
//                 />
//                 <div className="absolute inset-0 bg-primary/20 mix-blend-overlay" />
//                 <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex items-end p-3">
//                   <span className="text-[10px] font-mono text-zinc-300 uppercase tracking-widest">
//                     Living Water & Community Wells
//                   </span>
//                 </div>
//               </div>
//             </div>
//           </section>

//           {/* 4. THE 4 COMMUNAL PILLARS OF EDIR GOVERNANCE */}
//           <section className="reveal-editorial space-y-10">
//             <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-border/80 pb-6">
//               <div className="space-y-3 max-w-2xl">
//                 <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.2em] text-primary">
//                   <TibebEmblem className="w-3.5 h-3.5" />
//                   <span>COMMUNAL PILLARS · የእድር መርሆዎች</span>
//                 </div>
//                 <h2 className="font-serif text-3xl sm:text-4xl text-foreground font-normal tracking-tight">
//                   The Four Pillars of Edir Governance
//                 </h2>
//               </div>
//               <p className="text-xs sm:text-sm text-muted-foreground max-w-md font-light leading-relaxed">
//                 Operating under rigorous communal stewardship to guarantee every single donation produces verifiable physical impact.
//               </p>
//             </div>

//             <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
//               {COMMUNAL_PILLARS.map((pillar) => {
//                 const Icon = pillar.icon;
//                 return (
//                   <article
//                     key={pillar.number}
//                     className="group relative rounded-3xl border border-white/[0.08] bg-card/90 backdrop-blur-2xl p-7 sm:p-9 shadow-lg hover:border-primary/40 hover:shadow-glow transition-all duration-300 flex flex-col justify-between"
//                   >
//                     {/* Background SVG Watermark */}
//                     <div className="absolute -top-4 -right-4 w-32 h-32 opacity-5 pointer-events-none text-primary group-hover:opacity-10 transition-opacity">
//                       {pillar.svgEngraving === "clay" && <ClayVesselSVG className="w-full h-full" />}
//                       {pillar.svgEngraving === "sun" && <HighlandSunSVG className="w-full h-full" />}
//                       {pillar.svgEngraving === "branch" && <BotanicalBranchSVG className="w-full h-full" />}
//                     </div>

//                     <div className="space-y-5 relative z-10">
//                       <div className="flex items-center justify-between">
//                         <span className="font-mono text-3xl sm:text-4xl font-light text-primary/70 group-hover:text-primary transition-colors">
//                           {pillar.number}
//                         </span>
//                         <div className="w-11 h-11 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary group-hover:scale-105 transition-transform">
//                           <Icon className="w-5 h-5" />
//                         </div>
//                       </div>

//                       <div className="space-y-1.5">
//                         <div className="text-[11px] font-mono uppercase tracking-wider text-primary font-semibold">
//                           {pillar.amharicTitle} · {pillar.tagline}
//                         </div>
//                         <h3 className="font-serif text-2xl font-normal text-foreground">
//                           {pillar.title}
//                         </h3>
//                       </div>

//                       <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed font-light">
//                         {pillar.description}
//                       </p>
//                     </div>

//                     <div className="relative z-10 pt-6 mt-6 border-t border-border/70 flex items-center justify-between text-xs font-mono text-muted-foreground">
//                       <span className="flex items-center gap-1.5">
//                         <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
//                         <span>Enforced Protocol</span>
//                       </span>
//                       <span className="text-primary font-medium tracking-wider">
//                         AMANA STANDARD
//                       </span>
//                     </div>
//                   </article>
//                 );
//               })}
//             </div>
//           </section>

//           {/* 5. HISTORICAL TIMELINE & EVOLUTION */}
//           <section className="reveal-editorial space-y-10 rounded-3xl border border-white/[0.08] bg-card/80 backdrop-blur-xl p-8 sm:p-12 relative overflow-hidden">
//             <div className="absolute -bottom-16 -left-16 w-56 h-56 opacity-5 pointer-events-none text-primary">
//               <BotanicalBranchSVG className="w-full h-full" />
//             </div>

//             <div className="space-y-3 relative z-10 max-w-xl">
//               <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.2em] text-primary">
//                 <TibebEmblem className="w-3.5 h-3.5" />
//                 <span>ARCHIVAL TRAJECTORY · ታሪካዊ ጉዞ</span>
//               </div>
//               <h2 className="font-serif text-3xl sm:text-4xl text-foreground font-normal tracking-tight">
//                 From Grassroots Edir to Direct-Aid Network
//               </h2>
//             </div>

//             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 relative z-10">
//               {HISTORICAL_TIMELINE.map((item, idx) => (
//                 <div
//                   key={item.year}
//                   className="rounded-2xl border border-border/70 bg-background/50 p-6 space-y-4 hover:border-primary/40 transition-colors"
//                 >
//                   <div className="flex items-center justify-between">
//                     <span className="font-mono text-xl font-bold text-primary">
//                       {item.year}
//                     </span>
//                     <span className="text-[11px] font-mono text-muted-foreground">
//                       PHASE 0{idx + 1}
//                     </span>
//                   </div>
//                   <div className="space-y-1">
//                     <h4 className="font-serif text-base font-semibold text-foreground">
//                       {item.title}
//                     </h4>
//                     <p className="text-[11px] font-mono text-primary/80">
//                       {item.amharic}
//                     </p>
//                   </div>
//                   <p className="text-xs text-muted-foreground leading-relaxed">
//                     {item.desc}
//                   </p>
//                 </div>
//               ))}
//             </div>
//           </section>

//           {/* 6. TACTILE MONUMENTAL CTA BANNER */}
//           <section className="reveal-editorial rounded-3xl border border-primary/30 bg-gradient-to-br from-primary/10 via-card to-background p-8 sm:p-14 text-center relative overflow-hidden shadow-2xl">
//             <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-64 h-64 opacity-10 pointer-events-none text-primary">
//               <HighlandSunSVG className="w-full h-full" />
//             </div>

//             <div className="relative z-10 max-w-2xl mx-auto space-y-6">
//               <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/20 text-primary text-xs font-mono tracking-widest uppercase">
//                 <Sparkles className="w-3.5 h-3.5" />
//                 <span>STAND IN SOLIDARITY · አብረውን ይቁሙ</span>
//               </div>

//               <h2 className="font-serif text-3xl sm:text-5xl font-normal text-foreground tracking-tight text-balance">
//                 Join the Sacred Covenant of Direct Community Aid
//               </h2>

//               <p className="text-sm sm:text-base text-muted-foreground leading-relaxed font-light">
//                 Whether sponsoring a vulnerable household with monthly teff and medicine or backing clean water infrastructure, 
//                 your commitment reaches verified doorstep recipients in Addis Ababa without intermediary cuts.
//               </p>

//               <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
//                 <Link
//                   to="/payment"
//                   className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-primary text-primary-foreground font-mono text-xs uppercase tracking-[0.16em] font-bold shadow-lg hover:shadow-glow active:scale-[0.97] transition-all"
//                 >
//                   <span>Donate to Verified Families</span>
//                   <ArrowUpRight className="w-4 h-4" />
//                 </Link>

//                 <Link
//                   to="/contact"
//                   className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl border border-border bg-card/70 hover:bg-card text-foreground font-mono text-xs uppercase tracking-[0.16em] font-semibold active:scale-[0.97] transition-all"
//                 >
//                   <span>Connect With Field Team</span>
//                 </Link>
//               </div>

//               <div className="pt-4 text-[11px] font-mono text-muted-foreground flex items-center justify-center gap-2">
//                 <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
//                 <span>Registered Ethiopian Charity No. 4182 · Tax Verifiable</span>
//               </div>
//             </div>
//           </section>

//         </div>
//       </main>
//     </div>
//   );
// }

import React, { useRef } from "react";
import { Link } from "react-router-dom";
import { TransitionLink } from "@/components/ViewTransition";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import {
  EDITORIAL_ASSETS,
  EditorialImage,
  EditorialFilmFilter,
} from "@/components/ui/EditorialMedia";

gsap.registerPlugin(ScrollTrigger);

const PRINCIPLES = [
  {
    title: "Direct delivery",
    body: "Gifts become grain, medicine, clean water and school fees, handed to verified households at their door. Nothing is deducted for marketing.",
  },
  {
    title: "Edir governance",
    body: "Decisions are made by elder-guided neighborhood assemblies in Kirkos, Gulele, Kolfe and Addis Ketema, not in a distant boardroom.",
  },
  {
    title: "Open books",
    body: "Every birr is matched to a signed field receipt, a bank transfer serial or a dispensary voucher, and the ledger is public.",
  },
  {
    title: "Dignity first",
    body: "No degrading charity photography and no publicity stunts. Every recipient is a neighbor, a mother, a father or an elder.",
  },
];

const MILESTONES = [
  {
    year: "2018",
    title: "Ten families, one fund",
    body: "An assembly of ten Addis Ababa families starts an emergency fund for medical operations and funerals in Kirkos Sub-City.",
  },
  {
    year: "2020",
    title: "Door-to-door grain",
    body: "The network grows into daily staple distribution, feeding over 300 single mothers and orphaned children.",
  },
  {
    year: "2022",
    title: "Registered",
    body: "Chartered with the Ethiopian Civil Society Organizations Agency (ACSO) under Registration No. 4182.",
  },
  {
    year: "2026",
    title: "The public ledger",
    body: "An open-audit ledger connects diaspora supporters directly to verified doorstep deliveries.",
  },
];

/** Amharic runs: correct language tag, and never tracked or uppercased by a parent */
const Am = ({ children }: { children: React.ReactNode }) => (
  <span lang="am" className="font-sans normal-case tracking-normal">
    {children}
  </span>
);

const EYEBROW = "text-xs font-mono uppercase tracking-[0.2em] text-primary";

const BTN =
  "inline-flex items-center justify-center gap-2 min-h-[48px] px-7 rounded-xl font-mono text-xs uppercase tracking-[0.16em] active:scale-[0.97] transition-[transform,box-shadow,background-color] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export default function About() {
  const pageRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      // Reduced motion: render the final state immediately (nothing is hidden)
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const q = gsap.utils.selector(pageRef);

      // 1. Section content: one batched, staggered reveal (3 ScrollTriggers' worth of work in one)
      const items = q(".reveal") as HTMLElement[];
      gsap.set(items, { opacity: 0, y: 24 });
      ScrollTrigger.batch(items, {
        start: "top 90%",
        once: true,
        interval: 0.1,
        batchMax: 4,
        onEnter: (batch) =>
          gsap.to(batch, {
            opacity: 1,
            y: 0,
            duration: 0.8,
            stagger: 0.08,
            ease: "power3.out",
            overwrite: true,
            clearProps: "transform",
          }),
      });

      // 2. The one authored moment: the portrait unmasks and settles
      const photo = q(".about-photo")[0] as HTMLElement | undefined;
      if (photo) {
        gsap.set(".about-photo-clip", { clipPath: "inset(6% 0% 6% 0%)" });
        gsap.set(".about-photo-img", { scale: 1.06 });
        ScrollTrigger.create({
          trigger: photo,
          start: "top 85%",
          once: true,
          onEnter: () => {
            gsap.to(".about-photo-clip", {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: 1.1,
              ease: "expo.out",
              clearProps: "clipPath",
            });
            gsap.to(".about-photo-img", { scale: 1, duration: 1.4, ease: "expo.out" });
          },
        });
      }

      // 3. Timeline: the rule draws, the years follow
      const tl = q(".tl")[0] as HTMLElement | undefined;
      if (tl) {
        gsap.set(".tl-rule", { scaleX: 0 });
        gsap.set(".tl-item", { opacity: 0, y: 16 });
        ScrollTrigger.create({
          trigger: tl,
          start: "top 85%",
          once: true,
          onEnter: () => {
            gsap.to(".tl-rule", { scaleX: 1, duration: 1.2, ease: "expo.out" });
            gsap.to(".tl-item", {
              opacity: 1,
              y: 0,
              duration: 0.7,
              stagger: 0.09,
              delay: 0.1,
              ease: "power3.out",
              clearProps: "transform",
            });
          },
        });
      }
    },
    { scope: pageRef }
  );

  return (
    <div className="landing-theme min-h-screen bg-background text-foreground relative overflow-x-clip selection:bg-primary/20 selection:text-primary">
      <EditorialFilmFilter />

      <main ref={pageRef} className="pt-28 sm:pt-32 pb-24 sm:pb-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20 sm:space-y-28">
          {/* ── 1. Hero ─────────────────────────────────────────────────── */}
          <section className="reveal max-w-4xl space-y-6">
            <p className={EYEBROW}>
              About Amana · <Am>መስራች ራዕይ</Am>
            </p>

            <h1 className="font-serif text-[clamp(2.4rem,5.6vw,4.75rem)] font-normal tracking-[-0.02em] leading-[1.05] text-foreground text-balance">
              Built on <em className="font-serif italic text-primary">Edir</em>, the way
              Ethiopia has always cared for its own.
            </h1>

            <p className="max-w-2xl text-base sm:text-lg text-muted-foreground leading-relaxed text-pretty">
              For generations, Ethiopian families have faced loss together through{" "}
              <span className="text-foreground font-medium">
                Edir <Am>(እድር)</Am>
              </span>
              , neighborhood covenants of mutual care. Amana carries that covenant into a
              direct-aid network run from our Addis Ababa field office, where every birr is
              traced to a named household.
            </p>
          </section>

          {/* ── 2. One photograph, one principle ───────────────────────── */}
          <figure className="reveal about-photo space-y-5">
            <div className="relative overflow-hidden rounded-3xl border border-border/70 bg-card aspect-[4/5] sm:aspect-[16/10] lg:aspect-[21/9]">
              <div className="about-photo-clip absolute inset-0">
                <div className="about-photo-img w-full h-full">
                  <EditorialImage
                    src={EDITORIAL_ASSETS.about.matriarchPortrait}
                    alt="Ethiopian highland matriarch portrait"
                    containerClassName="w-full h-full"
                    className="w-full h-full object-cover object-[50%_30%]"
                    // fallbackCategory="portrait"
                  />
                </div>
              </div>
            </div>

            <figcaption className="grid gap-2 md:grid-cols-12 md:gap-8">
              <span className="md:col-span-3 text-xs font-mono uppercase tracking-[0.2em] text-muted-foreground">
                Our principle
              </span>
              <blockquote className="md:col-span-9 font-serif italic text-xl sm:text-2xl leading-snug text-foreground text-balance">
                Solidarity is not a gift handed down from above. It is a debt we owe to our
                ancestors and neighbors.
              </blockquote>
            </figcaption>
          </figure>

          {/* ── 3. How we work ─────────────────────────────────────────── */}
          <section aria-labelledby="how-we-work" className="space-y-10">
            <div className="reveal max-w-2xl space-y-3">
              <p className={EYEBROW}>
                How we work · <Am>የእድር መርሆዎች</Am>
              </p>
              <h2
                id="how-we-work"
                className="font-serif text-3xl sm:text-4xl font-normal tracking-[-0.015em] text-foreground text-balance"
              >
                Four commitments behind every gift.
              </h2>
            </div>

            <ol className="border-b border-border/70">
              {PRINCIPLES.map((p, i) => (
                <li
                  key={p.title}
                  className="reveal grid gap-x-8 gap-y-2 border-t border-border/70 py-7 sm:py-9 md:grid-cols-12 md:items-baseline"
                >
                  <span className="md:col-span-1 font-mono text-xs text-primary tabular-nums">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="md:col-span-4 font-serif text-2xl font-normal text-foreground">
                    {p.title}
                  </h3>
                  <p className="md:col-span-7 text-sm sm:text-base text-muted-foreground leading-relaxed text-pretty">
                    {p.body}
                  </p>
                </li>
              ))}
            </ol>
          </section>

          {/* ── 4. Timeline ────────────────────────────────────────────── */}
          <section aria-labelledby="our-story" className="space-y-12">
            <div className="reveal max-w-2xl space-y-3">
              <p className={EYEBROW}>
                Our story · <Am>ታሪካዊ ጉዞ</Am>
              </p>
              <h2
                id="our-story"
                className="font-serif text-3xl sm:text-4xl font-normal tracking-[-0.015em] text-foreground text-balance"
              >
                From ten families to a public ledger.
              </h2>
            </div>

            <div className="relative">
              <span
                aria-hidden="true"
                className="tl-rule hidden lg:block absolute inset-x-0 top-0 h-px bg-border origin-left"
              />
              <ol className="tl grid gap-10 border-l border-border/70 pl-6 lg:grid-cols-4 lg:gap-8 lg:border-l-0 lg:pl-0">
                {MILESTONES.map((m) => (
                  <li key={m.year} className="tl-item relative lg:pt-8">
                    <span
                      aria-hidden="true"
                      className="absolute -left-[29px] top-2 h-[9px] w-[9px] rounded-full bg-primary ring-4 ring-background lg:left-0 lg:-top-[4.5px]"
                    />
                    <p className="font-mono text-sm font-semibold text-primary tabular-nums">
                      {m.year}
                    </p>
                    <h3 className="mt-2 font-serif text-xl font-normal text-foreground">
                      {m.title}
                    </h3>
                    <p className="mt-2 text-sm text-muted-foreground leading-relaxed text-pretty">
                      {m.body}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          {/* ── 5. Close ───────────────────────────────────────────────── */}
          <section className="reveal grid gap-8 border-t border-border/70 pt-14 sm:pt-20 lg:grid-cols-12 lg:items-end">
            <h2 className="lg:col-span-7 font-serif text-3xl sm:text-5xl font-normal tracking-[-0.02em] leading-[1.08] text-foreground text-balance">
              Every birr is traced to a named household.
            </h2>

            <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col xl:flex-row gap-3">
              <TransitionLink
                to="/payment"
                className={`${BTN} bg-primary text-primary-foreground font-bold shadow-md [@media(hover:hover)]:hover:shadow-glow`}
              >
                <span>Donate to verified families</span>
                <ArrowUpRight className="w-4 h-4" />
              </TransitionLink>
              <Link
                to="/contact"
                className={`${BTN} border border-border/80 text-foreground font-semibold [@media(hover:hover)]:hover:bg-foreground/[0.04]`}
              >
                <span>Talk to the field team</span>
              </Link>
            </div>

            <p className="lg:col-span-12 text-xs font-mono text-muted-foreground">
              Registered Ethiopian charity · ACSO No. 4182
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}