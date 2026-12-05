// ═══════════════════════════════════════════════════════════════════════════
// HISTORICAL ARCHIVE (Original Implementation)
// ───────────────────────────────────────────────────────────────────────────
// Preserved for documentation integrity.
// ═══════════════════════════════════════════════════════════════════════════
// *
//  * ═══════════════════════════════════════════════════════════════════════════
//  * HISTORICAL ARCHIVE: Contact.tsx (Original Implementation)
//  * ───────────────────────────────────────────────────────────────────────────
//  * Preserved for documentation integrity.
//  * ═══════════════════════════════════════════════════════════════════════════
//  
// 
// import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
// import { useTranslation } from "react-i18next";
// import { Mail, MapPin, Phone } from "lucide-react";
// import Navbar from "@/components/landing/Navbar";
// import Footer from "@/components/landing/Footer1";
// import PageHero from "@/components/landing/PageHero";
// import { Button } from "@/components/ui/button";
// import Copy from "@/components/Copy";
// import { useScrollReveal } from "@/hooks/useScrollReveal";
// 
// const HOURS = [
//   { dayKey: "contact.hours.weekday", dayFallback: "Monday - Friday", time: "9:00 AM - 5:00 PM" },
//   { dayKey: "contact.hours.saturday", dayFallback: "Saturday", time: "10:00 AM - 2:00 PM" },
//   { dayKey: "contact.hours.sunday", dayFallback: "Sunday", time: "Closed" },
// ];
// 
// export default function Contact() {
//   const { t } = useTranslation();
//   const mainRef = useRef<HTMLElement>(null);
//   useScrollReveal(mainRef);
// 
//   const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
//   const [submitted, setSubmitted] = useState(false);
// 
//   const handleChange = (field: keyof typeof form) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
//     setForm((prev) => ({ ...prev, [field]: e.target.value }));
// 
//   const handleSubmit = (e: FormEvent) => {
//     e.preventDefault();
    // TODO: wire this up to your backend / email service
//     setSubmitted(true);
//   };
// 
//   return (
//     <>
//       { <Navbar /> }
//       <main ref={mainRef}>
//         <PageHero
//           title={t("contact.title", "Contact Us")}
//           description={t("contact.description", "Have questions about our charity work or want to get involved? Reach out to us using the form below.")}
          // titleReveal={false}
          // descReveal={false}
//         />
// 
//         <section className="py-12 sm:py-16 lg:py-20 overflow-hidden">
//           <div className="container mx-auto px-4 sm:px-6 grid lg:grid-cols-2 gap-6 sm:gap-8">
//             { Form }
//             <div data-reveal="left" className="rounded-2xl border border-border bg-card shadow-sm p-6 sm:p-8">
//               {submitted ? (
//                 <div className="text-center py-10">
//                   <p className="font-display text-lg font-bold text-primary mb-2">
//                     {t("contact.success.title", "Message sent")}
//                   </p>
//                   <p className="text-sm text-muted-foreground">
//                     {t("contact.success.body", "Thanks for reaching out — we'll get back to you soon.")}
//                   </p>
//                 </div>
//               ) : (
//                 <form onSubmit={handleSubmit} className="space-y-5">
//                   <div>
//                     <label className="block text-sm font-medium mb-1.5">{t("contact.form.name", "Full Name")}</label>
//                     <input
//                       required
//                       value={form.name}
//                       onChange={handleChange("name")}
//                       placeholder={t("contact.form.namePlaceholder", "Your name")}
//                       className="w-full h-11 rounded-lg border border-border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
//                     />
//                   </div>
//                   <div>
//                     <label className="block text-sm font-medium mb-1.5">{t("contact.form.email", "Email")}</label>
//                     <input
//                       required
//                       type="email"
//                       value={form.email}
//                       onChange={handleChange("email")}
//                       placeholder={t("contact.form.emailPlaceholder", "your@email.com")}
//                       className="w-full h-11 rounded-lg border border-border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
//                     />
//                   </div>
//                   <div>
//                     <label className="block text-sm font-medium mb-1.5">{t("contact.form.phone", "Phone Number")}</label>
//                     <input
//                       value={form.phone}
//                       onChange={handleChange("phone")}
//                       placeholder={t("contact.form.phonePlaceholder", "+251 91 234 5678")}
//                       className="w-full h-11 rounded-lg border border-border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
//                     />
//                   </div>
//                   <div>
//                     <label className="block text-sm font-medium mb-1.5">{t("contact.form.message", "Message")}</label>
//                     <textarea
//                       required
//                       rows={5}
//                       value={form.message}
//                       onChange={handleChange("message")}
//                       placeholder={t("contact.form.messagePlaceholder", "How can we help you?")}
//                       className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm resize-y focus:outline-none focus:ring-2 focus:ring-ring"
//                     />
//                   </div>
//                   <Button type="submit" className="w-full h-12 rounded-xl text-sm sm:text-base">
//                     {t("contact.form.submit", "Send Message")}
//                   </Button>
//                 </form>
//               )}
//             </div>
// 
//             { Get in touch + hours }
//             <div className="space-y-6">
//               <div className="rounded-2xl border border-border bg-card shadow-sm p-6 sm:p-8">
//                 <Copy>
//                   <h2 className="font-display text-lg font-bold text-primary mb-5">{t("contact.getInTouch", "Get in Touch")}</h2>
//                 </Copy>
//                 <div className="space-y-5">
//                   <div className="flex items-start gap-3">
//                     <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
//                       <MapPin className="w-5 h-5 text-primary" />
//                     </div>
//                     <div>
//                       <Copy delay={0}>
//                         <div className="font-semibold text-sm">{t("contact.location.title", "Our Location")}</div>
//                       </Copy>
//                       <Copy delay={0.05}>
//                         <div className="text-sm text-muted-foreground">
//                           {t("contact.location.value", "123 Charity Street, Addis Ababa, Ethiopia")}
//                         </div>
//                       </Copy>
//                     </div>
//                   </div>
//                   <div className="flex items-start gap-3">
//                     <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
//                       <Phone className="w-5 h-5 text-primary" />
//                     </div>
//                     <div>
//                       <Copy delay={0.1}>
//                         <div className="font-semibold text-sm">{t("contact.phone.title", "Phone Number")}</div>
//                       </Copy>
//                       <Copy delay={0.15}>
//                         <div className="text-sm text-muted-foreground">{t("contact.phone.value", "+251 912 345 678")}</div>
//                       </Copy>
//                     </div>
//                   </div>
//                   <div className="flex items-start gap-3">
//                     <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
//                       <Mail className="w-5 h-5 text-primary" />
//                     </div>
//                     <div>
//                       <Copy delay={0.2}>
//                         <div className="font-semibold text-sm">{t("contact.email.title", "Email")}</div>
//                       </Copy>
//                       <Copy delay={0.25}>
//                         <div className="text-sm text-muted-foreground">{t("contact.email.value", "info@amanacharity.org")}</div>
//                       </Copy>
//                     </div>
//                   </div>
//                 </div>
//               </div>
// 
//               <div className="rounded-2xl border border-border bg-card shadow-sm p-6 sm:p-8">
//                 <Copy>
//                   <h2 className="font-display text-lg font-bold text-primary mb-4">{t("contact.hours.title", "Our Hours")}</h2>
//                 </Copy>
//                 <ul className="space-y-2.5 text-sm">
//                   {HOURS.map((h) => (
//                     <li key={h.dayKey} className="flex items-center justify-between">
//                       <span className="text-foreground/80">{t(h.dayKey, h.dayFallback)}</span>
//                       <span className="text-muted-foreground">{h.time}</span>
//                     </li>
//                   ))}
//                 </ul>
//               </div>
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

// import React, { useState, useEffect, useRef, type FormEvent, type ChangeEvent } from "react";
// import { useTranslation } from "react-i18next";
// import { Link } from "react-router-dom";
// import { useGSAP } from "@gsap/react";
// import gsap from "gsap";
// import { ScrollTrigger } from "gsap/ScrollTrigger";
// import { contactApi } from "@/services/api.service";
// import { useToast } from "@/hooks/use-toast";
// import { useHaptics } from "@/hooks/use-haptics";
// import {
//   Compass,
//   Clock,
//   MapPin,
//   Phone,
//   Mail,
//   Send,
//   ShieldCheck,
//   CheckCircle2,
//   ArrowUpRight,
//   Sparkles,
//   Building2,
//   FileCheck2,
//   AlertCircle,
//   HelpCircle,
// } from "lucide-react";
// import {
//   EditorialFilmFilter,
//   BotanicalBranchSVG,
//   HighlandSunSVG,
//   ClayVesselSVG,
//   TibebEmblem,
// } from "@/components/ui/EditorialMedia";

// gsap.registerPlugin(ScrollTrigger);

// interface InquirySubject {
//   id: string;
//   label: string;
//   amharic: string;
// }

// const SUBJECTS: InquirySubject[] = [
//   { id: "referral", label: "Direct Family Referral", amharic: "ቀጥታ የቤተሰብ ጥቆማ" },
//   { id: "urgent", label: "Urgent Emergency Aid", amharic: "አስቸኳይ ድጋፍ" },
//   { id: "wire", label: "Bank Wire / Receipt Verification", amharic: "የባንክ ደረሰኝ ማረጋገጫ" },
//   { id: "partnership", label: "Community Edir Partnership", amharic: "የእድር አጋርነት" },
//   { id: "general", label: "General Inquiry", amharic: "አጠቃላይ ጥያቄ" },
// ];

// const OPERATING_HOURS = [
//   { day: "Monday – Friday", time: "08:30 – 17:30 EAT", note: "Full Field Staff On-Site" },
//   { day: "Saturday", time: "09:00 – 13:30 EAT", note: "Direct Doorstep Deliveries" },
//   { day: "Sunday", time: "Closed", note: "Emergency Hotline Standby" },
// ];

// export default function Contact() {
//   const { t } = useTranslation();
//   const { toast } = useToast();
//   const haptics = useHaptics();
//   const pageRef = useRef<HTMLDivElement>(null);
//   const [currentTime, setCurrentTime] = useState<string>("");

//   // Form State
//   const [selectedSubject, setSelectedSubject] = useState<string>("referral");
//   const [form, setForm] = useState({
//     name: "",
//     email: "",
//     phone: "",
//     subcity: "Kirkos",
//     message: "",
//   });
//   const [referenceCode, setReferenceCode] = useState<string>("");
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [submitted, setSubmitted] = useState(false);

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
//           { opacity: 0, y: 30 },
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

//   const handleChange =
//     (field: keyof typeof form) =>
//     (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
//       setForm((prev) => ({ ...prev, [field]: e.target.value }));
//     };

//   const handleSubmit = async (e: FormEvent) => {
//     e.preventDefault();
//     if (isSubmitting) return;

//     setIsSubmitting(true);
//     try {
//       const resolvedSubject =
//         SUBJECTS.find((s) => s.id === selectedSubject)?.label || selectedSubject;

//       const response = await contactApi.sendDispatch({
//         name: form.name.trim(),
//         email: form.email.trim(),
//         phone: form.phone.trim(),
//         subcity: form.subcity.trim(),
//         subject: resolvedSubject,
//         message: form.message.trim(),
//       });

//       if (response.data?.success) {
//         setReferenceCode(response.data.referenceCode);
//         setSubmitted(true);
//         haptics.success();
//         toast({
//           title: "Dispatch Transmitted",
//           description: `Reference ${response.data.referenceCode} logged with field coordination.`,
//         });
//       } else {
//         throw new Error(response.data?.message || "Failed to transmit dispatch");
//       }
//     } catch (error: any) {
//       console.error("Failed to submit contact dispatch:", error);
//       haptics.error();
//       const errorMsg =
//         error.response?.data?.error ||
//         error.message ||
//         "Failed to send dispatch. Please try again or reach out by phone.";
//       toast({
//         title: "Transmission Failed",
//         description: errorMsg,
//         variant: "destructive",
//       });
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   return (
//     <div className="landing-theme min-h-screen bg-background text-foreground relative selection:bg-primary/20 selection:text-primary">
//       <EditorialFilmFilter />

//       <main ref={pageRef} className="pt-24 sm:pt-28 pb-20 sm:pb-28">
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14 sm:space-y-20">
          
//           {/* 1. MUNICIPAL DISPATCH TELEMETRY BAR */}
//           <section className="reveal-editorial border-b border-border/80 pb-6">
//             <div className="flex flex-wrap items-center justify-between gap-4 text-xs font-mono tracking-wider uppercase text-muted-foreground">
//               <div className="flex items-center gap-3">
//                 <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
//                 <span className="text-foreground font-semibold">
//                   ቀጥታ ግንኙነት · DIRECT DISPATCH
//                 </span>
//                 <span className="text-border">|</span>
//                 <span className="flex items-center gap-1">
//                   <Compass className="w-3.5 h-3.5 text-primary" />
//                   <span>09°01'N 38°44'E · Kirkos Sub-City, Addis Ababa</span>
//                 </span>
//               </div>

//               <div className="flex items-center gap-6">
//                 <span className="flex items-center gap-1.5">
//                   <Clock className="w-3.5 h-3.5 text-primary" />
//                   <span>EAT (UTC+3): {currentTime || "12:00:00"}</span>
//                 </span>
//                 <span className="hidden sm:inline-block px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-semibold">
//                   Field Dispatch Active
//                 </span>
//               </div>
//             </div>
//           </section>

//           {/* 2. MONUMENTAL EDITORIAL HERO */}
//           <section className="reveal-editorial relative space-y-6 max-w-4xl">
//             {/* Cultural background engraving */}
//             <div className="absolute -top-10 -right-12 w-48 h-48 opacity-10 pointer-events-none text-primary">
//               <BotanicalBranchSVG className="w-full h-full" />
//             </div>

//             <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full border border-primary/25 bg-primary/5 text-primary text-xs font-mono uppercase tracking-[0.2em]">
//               <TibebEmblem className="w-3 h-3 text-primary" />
//               <span>03 / DIRECT DISPATCH · ቀጥታ ግንኙነት</span>
//             </div>

//             <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-normal tracking-tight text-foreground leading-[1.08] text-balance">
//               Open Channels to Our{" "}
//               <span className="italic font-serif text-primary">Field Headquarters</span>
//             </h1>

//             <p className="text-base sm:text-lg md:text-xl text-muted-foreground leading-relaxed font-light max-w-3xl">
//               Whether referring an acute vulnerable household in your woreda, verifying an international bank wire receipt, or joining our grassroots highland volunteer logistics network — every dispatch receives direct attention from our Addis Ababa team.
//             </p>
//           </section>

//           {/* 3. SPLIT DISPATCH INTERFACE */}
//           <section className="reveal-editorial grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
//             {/* LEFT COLUMN: HIGH-POLISH TACTILE FORM */}
//             <div className="lg:col-span-7 rounded-3xl border border-white/[0.08] bg-card/90 backdrop-blur-2xl p-7 sm:p-10 shadow-2xl relative overflow-hidden">
//               <div className="absolute -top-12 -right-12 w-40 h-40 opacity-5 pointer-events-none text-primary">
//                 <ClayVesselSVG className="w-full h-full" />
//               </div>

//               {submitted ? (
//                 <div className="py-16 text-center space-y-6 relative z-10">
//                   <div className="w-16 h-16 rounded-3xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto text-emerald-400">
//                     <CheckCircle2 className="w-8 h-8" />
//                   </div>

//                   <div className="space-y-2 max-w-md mx-auto">
//                     <h3 className="font-serif text-2xl sm:text-3xl font-normal text-foreground">
//                       Dispatch Inscription Logged
//                     </h3>
//                     <p className="text-sm text-muted-foreground leading-relaxed">
//                       Your dispatch report has been registered into our field coordination queue. A dedicated social worker or verification officer will respond within 4 business hours.
//                     </p>
//                   </div>

//                   <div className="p-4 rounded-2xl bg-secondary/40 border border-border/70 max-w-md mx-auto text-xs font-mono text-muted-foreground flex items-center justify-center gap-2 text-center">
//                     <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
//                     <span>
//                       Reference:{" "}
//                       <span className="whitespace-nowrap font-bold text-foreground inline-block">
//                         {referenceCode || "DISP-PENDING"}
//                       </span>{" "}
//                       · Verified Channel
//                     </span>
//                   </div>

//                   <button
//                     type="button"
//                     onClick={() => {
//                       setSubmitted(false);
//                       setReferenceCode("");
//                       setForm({ name: "", email: "", phone: "", subcity: "Kirkos", message: "" });
//                     }}
//                     className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl border border-border bg-card/60 hover:bg-card text-foreground font-mono text-xs uppercase tracking-wider active:scale-[0.97] transition-all"
//                   >
//                     <span>Send Another Dispatch</span>
//                   </button>
//                 </div>
//               ) : (
//                 <form onSubmit={handleSubmit} className="space-y-7 relative z-10">
                  
//                   {/* Subject Selector Ledger */}
//                   <div className="space-y-3">
//                     <label className="text-xs font-mono uppercase tracking-wider text-muted-foreground flex items-center justify-between">
//                       <span>Dispatch Classification · የስራ ዘርፍ</span>
//                       <span className="text-primary font-semibold text-[11px]">Select One</span>
//                     </label>

//                     <div className="flex flex-wrap gap-2">
//                       {SUBJECTS.map((subj) => {
//                         const isSelected = selectedSubject === subj.id;
//                         return (
//                           <button
//                             key={subj.id}
//                             type="button"
//                             onClick={() => setSelectedSubject(subj.id)}
//                             className={`px-3.5 py-2 rounded-xl text-xs font-mono transition-all border active:scale-[0.97] ${
//                               isSelected
//                                 ? "bg-primary text-primary-foreground border-primary font-semibold shadow-sm"
//                                 : "bg-secondary/40 border-border/70 text-muted-foreground hover:border-primary/40 hover:text-foreground"
//                             }`}
//                           >
//                             <span>{subj.label}</span>
//                           </button>
//                         );
//                       })}
//                     </div>
//                   </div>

//                   {/* Form Inputs Grid */}
//                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
//                     <div className="space-y-2">
//                       <label className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
//                         Full Name · ስም
//                       </label>
//                       <input
//                         required
//                         type="text"
//                         value={form.name}
//                         onChange={handleChange("name")}
//                         placeholder="e.g. Almaz Bekele"
//                         className="w-full h-12 px-4 rounded-xl bg-background/70 border border-border/80 text-foreground text-sm placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/60 transition-all"
//                       />
//                     </div>

//                     <div className="space-y-2">
//                       <label className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
//                         Direct Phone · ስልክ ቁጥር
//                       </label>
//                       <input
//                         required
//                         type="tel"
//                         value={form.phone}
//                         onChange={handleChange("phone")}
//                         placeholder="+251 91 123 4567"
//                         className="w-full h-12 px-4 rounded-xl bg-background/70 border border-border/80 text-foreground text-sm placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/60 transition-all font-mono"
//                       />
//                     </div>
//                   </div>

//                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
//                     <div className="space-y-2">
//                       <label className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
//                         Email Address · ኢሜይል
//                       </label>
//                       <input
//                         required
//                         type="email"
//                         value={form.email}
//                         onChange={handleChange("email")}
//                         placeholder="you@domain.org"
//                         className="w-full h-12 px-4 rounded-xl bg-background/70 border border-border/80 text-foreground text-sm placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/60 transition-all"
//                       />
//                     </div>

//                     <div className="space-y-2">
//                       <label className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
//                         Sub-City / Woreda · ክፍለ ከተማ
//                       </label>
//                       <select
//                         value={form.subcity}
//                         onChange={handleChange("subcity")}
//                         className="w-full h-12 px-3 rounded-xl bg-background/70 border border-border/80 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/60 transition-all"
//                       >
//                         <option value="Kirkos">Kirkos Sub-City (ቂርቆስ)</option>
//                         <option value="Gulele">Gulele Sub-City (ጉለሌ)</option>
//                         <option value="Kolfe">Kolfe Keranio Sub-City (ኮልፌ)</option>
//                         <option value="Addis Ketema">Addis Ketema (አዲስ ከተማ)</option>
//                         <option value="Yeka">Yeka Sub-City (የካ)</option>
//                         <option value="Bole">Bole Sub-City (ቦሌ)</option>
//                         <option value="International">International Diaspora</option>
//                       </select>
//                     </div>
//                   </div>

//                   <div className="space-y-2">
//                     <label className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
//                       Dispatch Monograph / Details · ዝርዝር መረጃ
//                     </label>
//                     <textarea
//                       required
//                       rows={5}
//                       value={form.message}
//                       onChange={handleChange("message")}
//                       placeholder="Please provide specific household coordinates, emergency medicine requirements, or wire transfer reference codes..."
//                       className="w-full p-4 rounded-xl bg-background/70 border border-border/80 text-foreground text-sm placeholder:text-muted-foreground/60 resize-y focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/60 transition-all"
//                     />
//                   </div>

//                   <button
//                     type="submit"
//                     disabled={isSubmitting}
//                     className="w-full h-13 py-3.5 rounded-xl bg-primary text-primary-foreground font-mono text-xs uppercase tracking-[0.16em] font-bold shadow-lg hover:shadow-glow active:scale-[0.97] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
//                   >
//                     {isSubmitting ? (
//                       <span className="inline-flex items-center gap-2">
//                         <span className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
//                         <span>Transmitting Dispatch...</span>
//                       </span>
//                     ) : (
//                       <>
//                         <span>Submit Official Dispatch</span>
//                         <Send className="w-3.5 h-3.5" />
//                       </>
//                     )}
//                   </button>

//                   <div className="pt-2 text-[11px] font-mono text-muted-foreground/80 flex items-center justify-center gap-2">
//                     <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
//                     <span>Protected by ACSO Civil Society Data Privacy Protocols</span>
//                   </div>
//                 </form>
//               )}
//             </div>

//             {/* RIGHT COLUMN: DIRECT COORDINATES & REGISTRY DOSSIER */}
//             <div className="lg:col-span-5 space-y-6">
              
//               {/* Field Office Card */}
//               <div className="rounded-3xl border border-white/[0.08] bg-card/90 backdrop-blur-2xl p-7 sm:p-8 shadow-xl relative overflow-hidden space-y-6">
//                 <div className="flex items-center justify-between border-b border-border/70 pb-4">
//                   <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-primary font-semibold">
//                     <Building2 className="w-4 h-4" />
//                     <span>FIELD HEADQUARTERS</span>
//                   </div>
//                   <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
//                     Woreda 03
//                   </span>
//                 </div>

//                 <div className="space-y-4">
//                   <div className="flex items-start gap-3.5">
//                     <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0 mt-0.5">
//                       <MapPin className="w-4 h-4" />
//                     </div>
//                     <div className="space-y-1">
//                       <div className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
//                         Physical Office Address
//                       </div>
//                       <p className="text-sm text-foreground font-medium">
//                         Kirkos Sub-City, Woreda 03, House 412
//                       </p>
//                       <p className="text-xs text-muted-foreground">
//                         Beside Olympia & Meskel Flower Corridor, Addis Ababa, Ethiopia
//                       </p>
//                     </div>
//                   </div>

//                   <div className="flex items-start gap-3.5">
//                     <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0 mt-0.5">
//                       <Phone className="w-4 h-4" />
//                     </div>
//                     <div className="space-y-1">
//                       <div className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
//                         Direct Lines & Emergency
//                       </div>
//                       <p className="text-sm font-mono text-foreground">
//                         +251 911 234 567 <span className="text-xs text-muted-foreground">(Emergency Hotline)</span>
//                       </p>
//                       <p className="text-xs font-mono text-muted-foreground">
//                         +251 115 543 210 (Wire Audits & General)
//                       </p>
//                     </div>
//                   </div>

//                   <div className="flex items-start gap-3.5">
//                     <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0 mt-0.5">
//                       <Mail className="w-4 h-4" />
//                     </div>
//                     <div className="space-y-1">
//                       <div className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
//                         Official Inscription Email
//                       </div>
//                       <p className="text-sm font-mono text-primary">
//                         dispatch@amanacharity.org
//                       </p>
//                       <p className="text-xs text-muted-foreground">
//                         audits@amanacharity.org (Receipt Verifications)
//                       </p>
//                     </div>
//                   </div>
//                 </div>

//                 {/* ACSO Stamp */}
//                 <div className="p-4 rounded-2xl bg-secondary/40 border border-border/70 space-y-1.5 text-xs">
//                   <div className="font-semibold text-foreground flex items-center gap-1.5 font-mono text-[11px]">
//                     <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
//                     <span>ACSO Registration Certificate No. 4182</span>
//                   </div>
//                   <p className="text-[11px] text-muted-foreground leading-normal">
//                     Authorized mutual-aid charity and direct humanitarian operator under Federal Democratic Republic of Ethiopia statutory standards.
//                   </p>
//                 </div>
//               </div>

//               {/* Operating Hours Ledger */}
//               <div className="rounded-3xl border border-white/[0.08] bg-card/90 backdrop-blur-2xl p-7 sm:p-8 shadow-xl space-y-5">
//                 <div className="flex items-center justify-between border-b border-border/70 pb-4">
//                   <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-foreground font-semibold">
//                     <Clock className="w-4 h-4 text-primary" />
//                     <span>HOURS OF OPERATION</span>
//                   </div>
//                   <span className="text-[11px] font-mono text-muted-foreground">
//                     EAT (UTC+3)
//                   </span>
//                 </div>

//                 <div className="space-y-3">
//                   {OPERATING_HOURS.map((h) => (
//                     <div
//                       key={h.day}
//                       className="flex items-start justify-between gap-3 text-xs border-b border-border/40 pb-2.5 last:border-0 last:pb-0"
//                     >
//                       <div>
//                         <div className="font-medium text-foreground">{h.day}</div>
//                         <div className="text-[10px] font-mono text-muted-foreground">{h.note}</div>
//                       </div>
//                       <div className="font-mono text-primary font-semibold text-right">
//                         {h.time}
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               </div>

//               {/* Urgent Family Referral Banner */}
//               <div className="rounded-3xl border border-amber-500/20 bg-amber-500/5 p-6 space-y-3">
//                 <div className="flex items-center gap-2 text-amber-400 font-mono text-xs font-semibold uppercase tracking-wider">
//                   <AlertCircle className="w-4 h-4" />
//                   <span>Immediate Life-Safety Referral</span>
//                 </div>
//                 <p className="text-xs text-muted-foreground leading-relaxed">
//                   If referring an elder without shelter or an infant requiring acute malnutrition intervention, please bypass the web form and call our 24/7 Field Coordinator line directly at <span className="font-mono text-foreground font-medium">+251 911 234 567</span>.
//                 </p>
//               </div>

//             </div>
//           </section>

//         </div>
//       </main>
//     </div>
//   );
// }

import React, {
  useState,
  useEffect,
  useRef,
  type FormEvent,
  type ChangeEvent,
  type ReactNode,
} from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { contactApi } from "@/services/api.service";
import { useToast } from "@/hooks/use-toast";
import { useHaptics } from "@/hooks/use-haptics";
import {
  Compass,
  Clock,
  MapPin,
  Phone,
  Mail,
  Send,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Building2,
  ChevronDown,
  type LucideIcon,
} from "lucide-react";
import {
  EditorialFilmFilter,
  BotanicalBranchSVG,
  ClayVesselSVG,
  TibebEmblem,
} from "@/components/ui/EditorialMedia";

gsap.registerPlugin(ScrollTrigger);

/* ------------------------------------------------------------------ */
/* Data                                                                */
/* ------------------------------------------------------------------ */

interface InquirySubject {
  id: string;
  label: string;
  amharic: string;
}

const SUBJECTS: InquirySubject[] = [
  { id: "referral", label: "Direct Family Referral", amharic: "ቀጥታ የቤተሰብ ጥቆማ" },
  { id: "urgent", label: "Urgent Emergency Aid", amharic: "አስቸኳይ ድጋፍ" },
  { id: "wire", label: "Bank Wire / Receipt Verification", amharic: "የባንክ ደረሰኝ ማረጋገጫ" },
  { id: "partnership", label: "Community Edir Partnership", amharic: "የእድር አጋርነት" },
  { id: "general", label: "General Inquiry", amharic: "አጠቃላይ ጥያቄ" },
];

const OPERATING_HOURS = [
  { day: "Monday – Friday", time: "08:30 – 17:30 EAT", note: "Full Field Staff On-Site", closed: false },
  { day: "Saturday", time: "09:00 – 13:30 EAT", note: "Direct Doorstep Deliveries", closed: false },
  { day: "Sunday", time: "Closed", note: "Emergency Hotline Standby", closed: true },
];

const HOTLINE = "+251 911 234 567";
const telHref = (n: string) => `tel:${n.replace(/\s/g, "")}`;

/* ------------------------------------------------------------------ */
/* Shared styles + tiny helpers                                        */
/* ------------------------------------------------------------------ */

const EASE_OUT = "power4.out"; // ≈ cubic-bezier(0.23, 1, 0.32, 1)

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const labelClass =
  "block text-xs font-mono uppercase tracking-wider text-muted-foreground";

// 16px on mobile stops iOS Safari zooming the viewport on focus; 14px from sm up.
const fieldClass =
  "w-full rounded-xl bg-background/70 border border-border/80 text-foreground text-base sm:text-sm " +
  "placeholder:text-muted-foreground/60 transition-[border-color,box-shadow] duration-150 ease-out " +
  "focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/60 " +
  "[&:user-invalid]:border-destructive/60 disabled:opacity-70 disabled:cursor-not-allowed";

const linkClass =
  "underline-offset-4 transition-colors duration-150 active:opacity-70 " +
  "[@media(hover:hover)]:hover:underline";

// Mono is Latin-only and uppercase/tracking mangle Ge'ez; opt Amharic out of both.
const Am = ({ children }: { children: ReactNode }) => (
  <span lang="am" className="font-sans normal-case tracking-normal">
    {children}
  </span>
);

/* Formatter built once. en-GB, because en-US + hour12:false can render midnight as "24:00:00". */
const eatFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Africa/Addis_Ababa",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

/* Isolated so the once-a-second tick re-renders one <span>, not the whole page + form. */
function EatClock() {
  const [time, setTime] = useState(() => eatFormatter.format(new Date()));

  useEffect(() => {
    let timeout: number;
    const tick = () => setTime(eatFormatter.format(new Date()));
    // Align to the next second boundary so the display never skips or doubles a second.
    const schedule = () => {
      timeout = window.setTimeout(() => {
        tick();
        schedule();
      }, 1000 - (Date.now() % 1000));
    };
    schedule();
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearTimeout(timeout);
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);

  return <span className="tabular-nums">{time}</span>;
}

function Field({
  id,
  label,
  am,
  children,
}: {
  id: string;
  label: string;
  am: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className={labelClass}>
        {label} · <Am>{am}</Am>
      </label>
      {children}
    </div>
  );
}

function ContactRow({
  icon: Icon,
  label,
  children,
}: {
  icon: LucideIcon;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-start gap-3.5">
      <div
        aria-hidden
        className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0 mt-0.5"
      >
        <Icon className="w-4 h-4" />
      </div>
      <div className="space-y-1 min-w-0">
        <div className={labelClass}>{label}</div>
        {children}
      </div>
    </div>
  );
}

function UrgentReferral({ className = "" }: { className?: string }) {
  return (
    <aside
      data-reveal
      className={`rounded-3xl border border-amber-500/25 bg-amber-500/5 p-6 space-y-3 ${className}`}
    >
      <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400 font-mono text-xs font-semibold uppercase tracking-wider">
        <AlertCircle className="w-4 h-4" aria-hidden />
        <span>Immediate Life-Safety Referral</span>
      </div>
      <p className="text-xs text-muted-foreground leading-relaxed">
        If referring an elder without shelter or an infant requiring acute malnutrition
        intervention, please bypass the web form and call our 24/7 Field Coordinator line
        directly at{" "}
        <a
          href={telHref(HOTLINE)}
          className="font-mono text-foreground font-medium whitespace-nowrap underline underline-offset-4 decoration-foreground/30 transition-colors duration-150 active:opacity-70 [@media(hover:hover)]:hover:decoration-foreground"
        >
          {HOTLINE}
        </a>
        .
      </p>
    </aside>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function Contact() {
  const { toast } = useToast();
  const haptics = useHaptics();
  const pageRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const successHeadingRef = useRef<HTMLHeadingElement>(null);

  // Form state
  const [selectedSubject, setSelectedSubject] = useState<string>("referral");
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    subcity: "Kirkos",
    message: "",
  });
  const [referenceCode, setReferenceCode] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  // Holds the card at its form height so swapping to the shorter success panel doesn't yank the page.
  const [lockedHeight, setLockedHeight] = useState<number | undefined>();

  // Scroll reveal: one batched trigger so elements entering together stagger (60-70ms),
  // instead of one tween + one ScrollTrigger per element all landing at once.
  useGSAP(
    () => {
      const reduce = prefersReducedMotion();
      const targets = gsap.utils
        .toArray<HTMLElement>("[data-reveal]")
        // The mobile/desktop copy of the urgent banner is display:none on one breakpoint; leave it alone.
        .filter((el) => el.getClientRects().length > 0);

      gsap.set(targets, { autoAlpha: 0, y: reduce ? 0 : 24 });

      ScrollTrigger.batch(targets, {
        start: "top 90%",
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, {
            autoAlpha: 1,
            y: 0,
            duration: reduce ? 0.3 : 0.7,
            ease: EASE_OUT,
            stagger: 0.07,
            // A lingering transform would create a stacking context on every card.
            clearProps: "transform",
          }),
      });

      // Serif/mono webfonts shift layout when they land; re-measure trigger positions.
      document.fonts?.ready.then(() => ScrollTrigger.refresh());
    },
    { scope: pageRef }
  );

  // Success panel entrance + move focus to its heading for keyboard / screen-reader users.
  useGSAP(
    () => {
      if (!submitted || !successRef.current) return;
      gsap.fromTo(
        successRef.current,
        { autoAlpha: 0, y: prefersReducedMotion() ? 0 : 8 },
        { autoAlpha: 1, y: 0, duration: 0.3, ease: EASE_OUT, clearProps: "transform" }
      );
      successHeadingRef.current?.focus({ preventScroll: true });
    },
    { dependencies: [submitted], scope: pageRef }
  );

  const handleChange =
    (field: keyof typeof form) =>
    (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      setForm((prev) => ({ ...prev, [field]: e.target.value }));
    };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    try {
      const resolvedSubject =
        SUBJECTS.find((s) => s.id === selectedSubject)?.label || selectedSubject;

      const response = await contactApi.sendDispatch({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        subcity: form.subcity.trim(),
        subject: resolvedSubject,
        message: form.message.trim(),
      });

      if (response.data?.success) {
        setLockedHeight(cardRef.current?.offsetHeight);
        setReferenceCode(response.data.referenceCode);
        setSubmitted(true);
        haptics.success();
      } else {
        throw new Error(response.data?.message || "Failed to transmit dispatch");
      }
    } catch (error: any) {
      console.error("Failed to submit contact dispatch:", error);
      haptics.error();
      const errorMsg =
        error.response?.data?.error ||
        error.message ||
        "Failed to send dispatch. Please try again or reach out by phone.";
      toast({
        title: "Transmission Failed",
        description: errorMsg,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setSubmitted(false);
    setReferenceCode("");
    setLockedHeight(undefined);
    setForm({ name: "", email: "", phone: "", subcity: "Kirkos", message: "" });
  };

  return (
    <div className="landing-theme min-h-[100dvh] bg-background text-foreground relative selection:bg-primary/20 selection:text-primary">
      <EditorialFilmFilter />

      {/* overflow-x-clip: the decorative engraving bleeds past the gutter on small screens */}
      <main ref={pageRef} className="pt-24 sm:pt-28 pb-20 sm:pb-28 overflow-x-clip">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14 sm:space-y-20">
          {/* 1. TELEMETRY BAR */}
          <section data-reveal className="border-b border-border/80 pb-6">
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 text-xs font-mono tracking-wider uppercase text-muted-foreground">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                <span className="flex items-center gap-2.5">
                  <span
                    aria-hidden
                    className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse motion-reduce:animate-none"
                  />
                  <span className="text-foreground font-semibold">
                    <Am>ቀጥታ ግንኙነት</Am> · DIRECT DISPATCH
                  </span>
                </span>
                <span aria-hidden className="hidden sm:block h-3 w-px bg-border" />
                <span className="flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5 text-primary shrink-0" aria-hidden />
                  <span>09°01′N 38°44′E · Kirkos Sub-City, Addis Ababa</span>
                </span>
              </div>

              <div className="flex items-center gap-6">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-primary" aria-hidden />
                  <span>
                    EAT (UTC+3): <EatClock />
                  </span>
                </span>
                <span className="hidden sm:inline-block px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 text-[11px] font-semibold">
                  Field Dispatch Active
                </span>
              </div>
            </div>
          </section>

          {/* 2. HERO */}
          <section data-reveal className="relative space-y-6 max-w-4xl">
            <div
              aria-hidden
              className="absolute -top-10 -right-12 w-48 h-48 opacity-10 pointer-events-none text-primary"
            >
              <BotanicalBranchSVG className="w-full h-full" />
            </div>

            <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full border border-primary/25 bg-primary/5 text-primary text-xs font-mono uppercase tracking-[0.2em]">
              <TibebEmblem className="w-3 h-3 text-primary" />
              <span>
                03 / DIRECT DISPATCH · <Am>ቀጥታ ግንኙነት</Am>
              </span>
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-normal tracking-tight text-foreground leading-[1.08] text-balance">
              Open Channels to Our{" "}
              <span className="italic text-primary">Field Headquarters</span>
            </h1>

            <p className="text-base sm:text-lg md:text-xl text-muted-foreground leading-relaxed font-light max-w-3xl">
              Whether referring an acute vulnerable household in your woreda, verifying an
              international bank wire receipt, or joining our grassroots highland volunteer
              logistics network — every dispatch receives direct attention from our Addis
              Ababa team.
            </p>
          </section>

          {/* 3. SPLIT DISPATCH INTERFACE */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Life-safety first on small screens: nobody in an emergency should scroll past a form to find a phone number */}
            <UrgentReferral className="lg:hidden" />

            {/* LEFT: FORM */}
            <div
              ref={cardRef}
              data-reveal
              style={{ minHeight: lockedHeight }}
              className="lg:col-span-7 flex flex-col rounded-3xl border border-border/60 bg-card p-7 sm:p-10 shadow-2xl relative overflow-hidden"
            >
              <div
                aria-hidden
                className="absolute -top-12 -right-12 w-40 h-40 opacity-5 pointer-events-none text-primary"
              >
                <ClayVesselSVG className="w-full h-full" />
              </div>

              {submitted ? (
                <div
                  ref={successRef}
                  className="flex-1 flex flex-col justify-center py-10 text-center space-y-6 relative z-10"
                >
                  <div className="w-16 h-16 rounded-3xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="w-8 h-8" aria-hidden />
                  </div>

                  <div className="space-y-2 max-w-md mx-auto">
                    <h3
                      ref={successHeadingRef}
                      tabIndex={-1}
                      className="font-serif text-2xl sm:text-3xl font-normal text-foreground outline-none"
                    >
                      Dispatch Inscription Logged
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      Your dispatch report has been registered into our field coordination
                      queue. A dedicated social worker or verification officer will respond
                      within 4 business hours.
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-secondary/40 border border-border/70 max-w-md mx-auto text-xs font-mono text-muted-foreground flex items-center justify-center gap-2 text-center">
                    <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" aria-hidden />
                    <span>
                      Reference:{" "}
                      <span className="whitespace-nowrap font-bold text-foreground inline-block select-all">
                        {referenceCode || "DISP-PENDING"}
                      </span>{" "}
                      · Verified Channel
                    </span>
                  </div>

                  <div>
                    <button
                      type="button"
                      onClick={resetForm}
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl border border-border bg-card/60 text-foreground font-mono text-xs uppercase tracking-wider transition-[background-color,transform] duration-150 ease-out active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2 focus-visible:ring-offset-card [@media(hover:hover)]:hover:bg-card"
                    >
                      Send Another Dispatch
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  aria-busy={isSubmitting}
                  className="relative z-10"
                >
                  {/* Disabling the fieldset locks every control during submit natively */}
                  <fieldset disabled={isSubmitting} className="min-w-0 space-y-7">
                    {/* Subject selector. Real radios: arrow-key nav, form semantics, no JS. */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span id="subject-label" className={labelClass}>
                          Dispatch Classification · <Am>የስራ ዘርፍ</Am>
                        </span>
                        <span
                          aria-hidden
                          className="text-primary font-mono font-semibold text-[11px] uppercase tracking-wider"
                        >
                          Select One
                        </span>
                      </div>

                      <div
                        role="radiogroup"
                        aria-labelledby="subject-label"
                        className="flex flex-wrap gap-2"
                      >
                        {SUBJECTS.map((subj) => {
                          const isSelected = selectedSubject === subj.id;
                          return (
                            <label key={subj.id} className="relative cursor-pointer select-none">
                              <input
                                type="radio"
                                name="subject"
                                value={subj.id}
                                checked={isSelected}
                                onChange={() => setSelectedSubject(subj.id)}
                                className="peer sr-only"
                              />
                              <span
                                className={`block px-3.5 py-2 rounded-xl text-xs font-mono border transition-[background-color,border-color,color,transform] duration-150 ease-out active:scale-[0.97] peer-disabled:opacity-70 peer-focus-visible:ring-2 peer-focus-visible:ring-primary/50 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-card ${
                                  isSelected
                                    ? "bg-primary text-primary-foreground border-primary shadow-sm"
                                    : "bg-secondary/40 border-border/70 text-muted-foreground [@media(hover:hover)]:hover:border-primary/40 [@media(hover:hover)]:hover:text-foreground"
                                }`}
                              >
                                {subj.label}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </div>

                    {/* Inputs */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <Field id="contact-name" label="Full Name" am="ስም">
                        <input
                          id="contact-name"
                          name="name"
                          required
                          type="text"
                          autoComplete="name"
                          value={form.name}
                          onChange={handleChange("name")}
                          placeholder="e.g. Almaz Bekele"
                          className={`${fieldClass} h-12 px-4`}
                        />
                      </Field>

                      <Field id="contact-phone" label="Direct Phone" am="ስልክ ቁጥር">
                        <input
                          id="contact-phone"
                          name="phone"
                          required
                          type="tel"
                          inputMode="tel"
                          autoComplete="tel"
                          value={form.phone}
                          onChange={handleChange("phone")}
                          placeholder="+251 91 123 4567"
                          className={`${fieldClass} h-12 px-4 font-mono`}
                        />
                      </Field>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <Field id="contact-email" label="Email Address" am="ኢሜይል">
                        <input
                          id="contact-email"
                          name="email"
                          required
                          type="email"
                          autoComplete="email"
                          value={form.email}
                          onChange={handleChange("email")}
                          placeholder="you@domain.org"
                          className={`${fieldClass} h-12 px-4`}
                        />
                      </Field>

                      <Field id="contact-subcity" label="Sub-City / Woreda" am="ክፍለ ከተማ">
                        <div className="relative">
                          <select
                            id="contact-subcity"
                            name="subcity"
                            value={form.subcity}
                            onChange={handleChange("subcity")}
                            className={`${fieldClass} h-12 pl-4 pr-10 appearance-none cursor-pointer [&_option]:bg-card [&_option]:text-foreground`}
                          >
                            <option value="Kirkos">Kirkos Sub-City (ቂርቆስ)</option>
                            <option value="Gulele">Gulele Sub-City (ጉለሌ)</option>
                            <option value="Kolfe">Kolfe Keranio Sub-City (ኮልፌ)</option>
                            <option value="Addis Ketema">Addis Ketema (አዲስ ከተማ)</option>
                            <option value="Yeka">Yeka Sub-City (የካ)</option>
                            <option value="Bole">Bole Sub-City (ቦሌ)</option>
                            <option value="International">International Diaspora</option>
                          </select>
                          <ChevronDown
                            aria-hidden
                            className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground"
                          />
                        </div>
                      </Field>
                    </div>

                    <Field id="contact-message" label="Dispatch Monograph / Details" am="ዝርዝር መረጃ">
                      <textarea
                        id="contact-message"
                        name="message"
                        required
                        rows={5}
                        value={form.message}
                        onChange={handleChange("message")}
                        placeholder="Please provide specific household coordinates, emergency medicine requirements, or wire transfer reference codes…"
                        className={`${fieldClass} p-4 resize-y min-h-[8rem]`}
                      />
                    </Field>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full h-14 rounded-xl bg-primary text-primary-foreground font-mono text-xs uppercase tracking-[0.16em] font-bold shadow-lg transition-[transform,box-shadow,opacity] duration-150 ease-out active:scale-[0.97] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2 focus-visible:ring-offset-card [@media(hover:hover)]:hover:shadow-glow"
                    >
                      {isSubmitting ? (
                        <span className="inline-flex items-center gap-2">
                          <span
                            aria-hidden
                            className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin"
                          />
                          <span>Transmitting Dispatch…</span>
                        </span>
                      ) : (
                        <>
                          <span>Submit Official Dispatch</span>
                          <Send className="w-3.5 h-3.5" aria-hidden />
                        </>
                      )}
                    </button>

                    <div className="text-[11px] font-mono text-muted-foreground/80 flex items-center justify-center gap-2">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" aria-hidden />
                      <span>Protected by ACSO Civil Society Data Privacy Protocols</span>
                    </div>
                  </fieldset>
                </form>
              )}
            </div>

            {/* RIGHT: COORDINATES */}
            <div className="lg:col-span-5 space-y-6">
              {/* Field Office */}
              <div
                data-reveal
                className="rounded-3xl border border-border/60 bg-card p-7 sm:p-8 shadow-xl relative overflow-hidden space-y-6"
              >
                <div className="flex items-center justify-between border-b border-border/70 pb-4">
                  <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-foreground font-semibold">
                    <Building2 className="w-4 h-4 text-primary" aria-hidden />
                    <span>Field Headquarters</span>
                  </div>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
                    Woreda 03
                  </span>
                </div>

                <div className="space-y-4">
                  <ContactRow icon={MapPin} label="Physical Office Address">
                    <p className="text-sm text-foreground font-medium">
                      Kirkos Sub-City, Woreda 03, House 412
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Beside Olympia &amp; Meskel Flower Corridor, Addis Ababa, Ethiopia
                    </p>
                  </ContactRow>

                  <ContactRow icon={Phone} label="Direct Lines & Emergency">
                    <p className="text-sm font-mono text-foreground">
                      <a href={telHref(HOTLINE)} className={`whitespace-nowrap ${linkClass}`}>
                        {HOTLINE}
                      </a>{" "}
                      <span className="text-xs text-muted-foreground">(Emergency Hotline)</span>
                    </p>
                    <p className="text-xs font-mono text-muted-foreground">
                      <a href={telHref("+251 115 543 210")} className={`whitespace-nowrap ${linkClass}`}>
                        +251 115 543 210
                      </a>{" "}
                      (Wire Audits &amp; General)
                    </p>
                  </ContactRow>

                  <ContactRow icon={Mail} label="Official Inscription Email">
                    <p className="text-sm font-mono text-primary break-words">
                      <a href="mailto:dispatch@amanacharity.org" className={linkClass}>
                        dispatch@amanacharity.org
                      </a>
                    </p>
                    <p className="text-xs text-muted-foreground break-words">
                      <a href="mailto:audits@amanacharity.org" className={linkClass}>
                        audits@amanacharity.org
                      </a>{" "}
                      (Receipt Verifications)
                    </p>
                  </ContactRow>
                </div>

                {/* ACSO stamp */}
                <div className="p-4 rounded-2xl bg-secondary/40 border border-border/70 space-y-1.5 text-xs">
                  <div className="font-semibold text-foreground flex items-center gap-1.5 font-mono text-[11px]">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" aria-hidden />
                    <span>ACSO Registration Certificate No. 4182</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground leading-normal">
                    Authorized mutual-aid charity and direct humanitarian operator under
                    Federal Democratic Republic of Ethiopia statutory standards.
                  </p>
                </div>
              </div>

              {/* Hours */}
              <div
                data-reveal
                className="rounded-3xl border border-border/60 bg-card p-7 sm:p-8 shadow-xl space-y-5"
              >
                <div className="flex items-center justify-between border-b border-border/70 pb-4">
                  <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-foreground font-semibold">
                    <Clock className="w-4 h-4 text-primary" aria-hidden />
                    <span>Hours of Operation</span>
                  </div>
                  <span className="text-[11px] font-mono text-muted-foreground">EAT (UTC+3)</span>
                </div>

                <div className="space-y-3">
                  {OPERATING_HOURS.map((h) => (
                    <div
                      key={h.day}
                      className="flex items-start justify-between gap-3 text-xs border-b border-border/40 pb-2.5 last:border-0 last:pb-0"
                    >
                      <div>
                        <div className="font-medium text-foreground">{h.day}</div>
                        <div className="text-[11px] font-mono text-muted-foreground">{h.note}</div>
                      </div>
                      <div
                        className={`font-mono font-semibold text-right tabular-nums whitespace-nowrap ${
                          h.closed ? "text-muted-foreground" : "text-primary"
                        }`}
                      >
                        {h.time}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Life-safety referral (desktop position) */}
              <UrgentReferral className="hidden lg:block" />
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}