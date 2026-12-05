// /**
//  * ═══════════════════════════════════════════════════════════════════════════
//  * Footer2 — Obsidian Editorial Footer
//  * ───────────────────────────────────────────────────────────────────────────
//  * Awwwards-grade footer with 4-column grid, social links, newsletter,
//  * coordinates telemetry, and staggered scroll reveals.
//  * ═══════════════════════════════════════════════════════════════════════════
//  */

// import { useRef } from "react";
// import { Link } from "react-router-dom";
// import { useGSAP } from "@gsap/react";
// import { gsap, BREAKPOINTS } from "@/lib/gsap-setup";

// /* ── Data ──────────────────────────────────────────────────────────────── */

// const QUICK_LINKS = [
//   { label: "Home", to: "/v2" },
//   { label: "Events", to: "/events2" },
//   { label: "About Us", to: "/about2" },
//   { label: "Contact", to: "/contact2" },
// ];

// const SOCIAL_LINKS = [
//   { label: "Facebook", href: "#", icon: "Fb" },
//   { label: "Instagram", href: "#", icon: "Ig" },
//   { label: "X / Twitter", href: "#", icon: "X" },
// ];

// /* ── Component ─────────────────────────────────────────────────────────── */

// export default function Footer2() {
//   const footerRef = useRef<HTMLElement>(null);

//   useGSAP(
//     () => {
//       if (!footerRef.current) return;
//       const mm = gsap.matchMedia();
//       mm.add(
//         {
//           all: "(min-width: 1px)",
//           reduced: BREAKPOINTS.reduced,
//         },
//         (context) => {
//           const { reduced } = context.conditions!;
//           if (reduced) {
//             gsap.set(".footer-col", { autoAlpha: 1, clearProps: "all" });
//             return;
//           }

//           gsap.fromTo(
//             ".footer-col",
//             { y: 30, autoAlpha: 0 },
//             {
//               y: 0,
//               autoAlpha: 1,
//               duration: 0.8,
//               stagger: 0.1,
//               ease: "power3.out",
//               scrollTrigger: {
//                 trigger: footerRef.current,
//                 start: "top 90%",
//                 once: true,
//               },
//             }
//           );
//         }
//       );
//       return () => mm.revert();
//     },
//     { scope: footerRef }
//   );

//   return (
//     <footer
//       ref={footerRef}
//       className="aww-hairline-t"
//       style={{ background: "var(--aww-bg-void)" }}
//     >
//       <div
//         className="aww-section"
//         style={{ paddingBlock: "var(--aww-space-16) var(--aww-space-8)" }}
//       >
//         {/* Main Grid */}
//         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8">
//           {/* Col 1: Brand */}
//           <div className="footer-col" style={{ opacity: 0 }}>
//             <div className="flex items-center gap-2.5 mb-4">
//               <div
//                 style={{
//                   width: 28,
//                   height: 28,
//                   borderRadius: "var(--aww-radius-md)",
//                   background:
//                     "linear-gradient(135deg, var(--aww-accent) 0%, var(--aww-accent-terracotta) 100%)",
//                   display: "flex",
//                   alignItems: "center",
//                   justifyContent: "center",
//                 }}
//               >
//                 <span
//                   style={{
//                     color: "#FFFFFF",
//                     fontFamily: "var(--aww-font-serif)",
//                     fontSize: "var(--aww-text-base)",
//                     fontWeight: 600,
//                   }}
//                 >
//                   A
//                 </span>
//               </div>
//               <span
//                 className="aww-serif font-light text-2xl tracking-tight"
//                 style={{ color: "var(--aww-text-primary)" }}
//               >
//                 AMANA
//               </span>
//             </div>
//             <p
//               style={{
//                 fontSize: "var(--aww-text-sm)",
//                 color: "var(--aww-text-secondary)",
//                 lineHeight: "var(--aww-leading-relaxed)",
//                 maxWidth: "18rem",
//               }}
//             >
//               Direct humanitarian aid platform rooted in Addis Ababa. Zero
//               administrative overhead deductions. 100% verified doorstep delivery.
//             </p>

//             {/* Social links */}
//             <div
//               className="flex items-center gap-3"
//               style={{ marginTop: "var(--aww-space-5)" }}
//             >
//               {SOCIAL_LINKS.map((link) => (
//                 <a
//                   key={link.label}
//                   href={link.href}
//                   aria-label={link.label}
//                   className="aww-mono"
//                   style={{
//                     width: 36,
//                     height: 36,
//                     borderRadius: "var(--aww-radius-full)",
//                     border: "1px solid var(--aww-border-subtle)",
//                     display: "flex",
//                     alignItems: "center",
//                     justifyContent: "center",
//                     fontSize: "var(--aww-text-xs)",
//                     color: "var(--aww-text-ghost)",
//                     textDecoration: "none",
//                     transition: "color 0.3s ease, border-color 0.3s ease",
//                   }}
//                   onMouseEnter={(e) => {
//                     e.currentTarget.style.color = "var(--aww-accent)";
//                     e.currentTarget.style.borderColor = "var(--aww-accent-dim)";
//                   }}
//                   onMouseLeave={(e) => {
//                     e.currentTarget.style.color = "var(--aww-text-ghost)";
//                     e.currentTarget.style.borderColor =
//                       "var(--aww-border-subtle)";
//                   }}
//                 >
//                   {link.icon}
//                 </a>
//               ))}
//             </div>
//           </div>

//           {/* Col 2: Quick Links */}
//           <div className="footer-col" style={{ opacity: 0 }}>
//             <h4
//               className="aww-mono"
//               style={{
//                 fontSize: "var(--aww-text-xs)",
//                 letterSpacing: "var(--aww-tracking-widest)",
//                 textTransform: "uppercase",
//                 color: "var(--aww-text-tertiary)",
//                 marginBottom: "var(--aww-space-5)",
//               }}
//             >
//               Navigation
//             </h4>
//             <ul style={{ display: "flex", flexDirection: "column", gap: "var(--aww-space-3)" }}>
//               {QUICK_LINKS.map((link) => (
//                 <li key={link.to}>
//                   <Link
//                     to={link.to}
//                     style={{
//                       fontSize: "var(--aww-text-sm)",
//                       color: "var(--aww-text-ghost)",
//                       textDecoration: "none",
//                       transition: "color 0.3s ease",
//                     }}
//                     onMouseEnter={(e) => {
//                       e.currentTarget.style.color = "var(--aww-accent)";
//                     }}
//                     onMouseLeave={(e) => {
//                       e.currentTarget.style.color = "var(--aww-text-ghost)";
//                     }}
//                   >
//                     {link.label}
//                   </Link>
//                 </li>
//               ))}
//             </ul>
//           </div>

//           {/* Col 3: Contact */}
//           <div className="footer-col" style={{ opacity: 0 }}>
//             <h4
//               className="aww-mono"
//               style={{
//                 fontSize: "var(--aww-text-xs)",
//                 letterSpacing: "var(--aww-tracking-widest)",
//                 textTransform: "uppercase",
//                 color: "var(--aww-text-tertiary)",
//                 marginBottom: "var(--aww-space-5)",
//               }}
//             >
//               Contact
//             </h4>
//             <ul
//               style={{
//                 display: "flex",
//                 flexDirection: "column",
//                 gap: "var(--aww-space-3)",
//                 fontSize: "var(--aww-text-sm)",
//                 color: "var(--aww-text-ghost)",
//               }}
//             >
//               <li>123 Charity Street</li>
//               <li>Addis Ababa, Ethiopia</li>
//               <li>+251 912 345 678</li>
//               <li>info@amanacharity.org</li>
//             </ul>
//           </div>

//           {/* Col 4: Newsletter */}
//           <div className="footer-col" style={{ opacity: 0 }}>
//             <h4
//               className="aww-mono"
//               style={{
//                 fontSize: "var(--aww-text-xs)",
//                 letterSpacing: "var(--aww-tracking-widest)",
//                 textTransform: "uppercase",
//                 color: "var(--aww-text-tertiary)",
//                 marginBottom: "var(--aww-space-5)",
//               }}
//             >
//               Newsletter
//             </h4>
//             <p
//               style={{
//                 fontSize: "var(--aww-text-sm)",
//                 color: "var(--aww-text-ghost)",
//                 lineHeight: "var(--aww-leading-relaxed)",
//                 marginBottom: "var(--aww-space-4)",
//               }}
//             >
//               Subscribe for field updates and impact reports.
//             </p>
//             <form
//               onSubmit={(e) => e.preventDefault()}
//               className="flex gap-2"
//             >
//               <input
//                 type="email"
//                 placeholder="Your email"
//                 aria-label="Email for newsletter"
//                 style={{
//                   flex: 1,
//                   minWidth: 0,
//                   height: 40,
//                   borderRadius: "var(--aww-radius-full)",
//                   border: "1px solid var(--aww-border-subtle)",
//                   background: "var(--aww-bg-elevated)",
//                   padding: "0 var(--aww-space-4)",
//                   fontSize: "var(--aww-text-sm)",
//                   color: "var(--aww-text-primary)",
//                   outline: "none",
//                   transition: "border-color 0.3s ease",
//                 }}
//                 onFocus={(e) => {
//                   e.currentTarget.style.borderColor = "var(--aww-accent-dim)";
//                 }}
//                 onBlur={(e) => {
//                   e.currentTarget.style.borderColor = "var(--aww-border-subtle)";
//                 }}
//               />
//               <button
//                 type="submit"
//                 style={{
//                   height: 40,
//                   padding: "0 var(--aww-space-4)",
//                   borderRadius: "var(--aww-radius-full)",
//                   border: "none",
//                   background: "var(--aww-accent)",
//                   color: "var(--aww-text-inverse)",
//                   fontFamily: "var(--aww-font-mono)",
//                   fontSize: "var(--aww-text-xs)",
//                   fontWeight: 600,
//                   letterSpacing: "var(--aww-tracking-wider)",
//                   textTransform: "uppercase",
//                   cursor: "pointer",
//                   transition: "background 0.3s ease",
//                   whiteSpace: "nowrap",
//                 }}
//                 onMouseEnter={(e) => {
//                   e.currentTarget.style.background = "var(--aww-accent-bright)";
//                 }}
//                 onMouseLeave={(e) => {
//                   e.currentTarget.style.background = "var(--aww-accent)";
//                 }}
//               >
//                 Join
//               </button>
//             </form>
//           </div>
//         </div>

//         {/* Bottom bar */}
//         <div
//           className="flex flex-col sm:flex-row items-center justify-between gap-4"
//           style={{
//             marginTop: "var(--aww-space-12)",
//             paddingTop: "var(--aww-space-6)",
//             borderTop: "1px solid var(--aww-border-hairline)",
//           }}
//         >
//           <span
//             className="aww-mono"
//             style={{
//               fontSize: "var(--aww-text-xs)",
//               color: "var(--aww-text-ghost)",
//               letterSpacing: "var(--aww-tracking-wider)",
//             }}
//           >
//             {"© " + new Date().getFullYear() + " Amana Charity & Edir. All rights reserved."}
//           </span>

//           <span
//             className="aww-mono"
//             style={{
//               fontSize: "var(--aww-text-xs)",
//               color: "var(--aww-text-ghost)",
//               letterSpacing: "var(--aww-tracking-wider)",
//               textTransform: "uppercase",
//             }}
//           >
//             9.0°N · 38.7°E · Addis Ababa
//           </span>
//         </div>
//       </div>
//     </footer>
//   );
// }


import React, { useRef, useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { FaFacebook } from "react-icons/fa";
import { FiInstagram } from "react-icons/fi";
import { FaXTwitter } from "react-icons/fa6";
import {
  ArrowUpRight,
  ArrowUp,
  Send,
  MapPin,
  Phone,
  Mail,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLenis } from "lenis/react";

gsap.registerPlugin(ScrollTrigger);

const QUICK_LINKS = [
  { id: "01", labelKey: "nav.home", fallback: "Home", to: "/" },
  { id: "02", labelKey: "nav.events", fallback: "Events", to: "/events" },
  { id: "03", labelKey: "nav.about", fallback: "About Us", to: "/about" },
  { id: "04", labelKey: "nav.contact", fallback: "Contact", to: "/contact" },
];

const SOCIAL_LINKS = [
  { Icon: FaFacebook, label: "Facebook", href: "#" },
  { Icon: FiInstagram, label: "Instagram", href: "#" },
  { Icon: FaXTwitter, label: "X (Twitter)", href: "#" },
];

export default function Footer() {
  const { t } = useTranslation();
  const lenis = useLenis();
  const footerRef = useRef<HTMLElement>(null);
  const [timeStr, setTimeStr] = useState("12:00:00");
  const [email, setEmail] = useState("");
  const [isSubscribed, setIsSubscribed] = useState(false);

  // Live Addis Ababa (EAT, UTC+3) Telemetry Clock
  useEffect(() => {
    const updateTime = () => {
      try {
        const now = new Date();
        const formatter = new Intl.DateTimeFormat("en-GB", {
          timeZone: "Africa/Addis_Ababa",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        });
        setTimeStr(formatter.format(now));
      } catch {
        // Fallback for environments lacking IANA timezone data
        const d = new Date();
        const utc = d.getTime() + d.getTimezoneOffset() * 60000;
        const eat = new Date(utc + 3600000 * 3);
        setTimeStr(eat.toTimeString().split(" ")[0]);
      }
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Smooth back-to-top handler
  const scrollToTop = () => {
    if (lenis) {
      lenis.scrollTo(0, { duration: 1.4 });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes("@")) return;
    setIsSubscribed(true);
    setTimeout(() => {
      setEmail("");
      setIsSubscribed(false);
    }, 4000);
  };

  // GSAP ScrollTrigger Staggered Entrance
  useGSAP(
    () => {
      if (!footerRef.current) return;

      const prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (prefersReduced) {
        gsap.set(
          [
            ".footer-telemetry",
            ".footer-col",
            ".footer-wordmark",
            ".footer-bottom",
          ],
          {
            opacity: 1,
            y: 0,
            clearProps: "all",
          }
        );
        return;
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: footerRef.current,
          start: "top 85%",
          once: true,
        },
      });

      // 1. Top status bar reveal
      tl.fromTo(
        ".footer-telemetry",
        { y: 18, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.75, ease: "power3.out" }
      );

      // 2. 4-column Swiss archival grid stagger
      tl.fromTo(
        ".footer-col",
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.08,
          ease: "power3.out",
        },
        "-=0.5"
      );

      // 3. Monumental AMANA signature roll-up
      tl.fromTo(
        ".footer-wordmark",
        { yPercent: 35, opacity: 0, filter: "blur(6px)" },
        {
          yPercent: 0,
          opacity: 1,
          filter: "blur(0px)",
          duration: 1.15,
          ease: "power4.out",
        },
        "-=0.6"
      );

      // 4. Bottom legal ledger
      tl.fromTo(
        ".footer-bottom",
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.75, ease: "power2.out" },
        "-=0.5"
      );
    },
    { scope: footerRef }
  );

  return (
    <footer
      ref={footerRef}
      className="relative bg-[#090A0C] text-neutral-100 border-t border-white/[0.08] overflow-hidden select-none"
    >
      {/* ── Atmospheric Ambient Optical Glows ────────────────────────────── */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="absolute -top-40 left-[15%] w-[600px] h-[350px] rounded-full blur-[140px] opacity-60"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(16, 185, 129, 0.12) 0%, transparent 70%)",
          }}
        />
        <div
          className="absolute -bottom-20 right-[10%] w-[500px] h-[300px] rounded-full blur-[130px] opacity-40"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(245, 158, 11, 0.08) 0%, transparent 70%)",
          }}
        />
      </div>

      <div className="container relative z-10 mx-auto px-4 sm:px-8 pt-14 sm:pt-20 pb-10">
        {/* ── Top Colophon Status & Live Addis Ababa Telemetry ─────────────── */}
        <div className="footer-telemetry flex flex-wrap items-center justify-between gap-4 pb-8 mb-12 border-b border-white/[0.08]">
          <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs font-mono tracking-wider">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <span className="text-emerald-400 font-semibold uppercase tracking-[0.22em] text-[11px]">
              FIELD DESK // ADDIS ABABA
            </span>
            <span className="text-white/20 hidden sm:inline">|</span>
            <span className="text-neutral-400 hidden sm:inline text-[11px]">
              09°01'N 38°44'E
            </span>
            <span className="text-white/20 hidden sm:inline">|</span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/[0.04] border border-white/10 text-neutral-300 tabular-nums text-[11px]">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span>{timeStr} EAT</span>
            </span>
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            className="group inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/10 bg-white/[0.03] hover:bg-white/[0.08] hover:border-emerald-400/40 text-xs font-mono uppercase tracking-[0.16em] text-neutral-300 hover:text-white active:scale-[0.96] transition-all duration-300 backdrop-blur-md cursor-pointer"
          >
            <span>Back to top</span>
            <ArrowUp className="w-3.5 h-3.5 text-emerald-400 transition-transform duration-300 group-hover:-translate-y-0.5" />
          </button>
        </div>

        {/* ── Main 12-Column Swiss Archival Grid ────────────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 pb-14 border-b border-white/[0.08]">
          {/* COL 1–4: Brand Identity & Social Links */}
          <div className="footer-col lg:col-span-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2.5 mb-3">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                <h3 className="font-display text-2xl font-black tracking-[-0.03em] text-white">
                  {t("footer.brand", "Amana Charity")}
                </h3>
              </div>

              <p className="text-sm text-neutral-400 leading-relaxed max-w-sm mb-6 font-light">
                {t(
                  "footer.description",
                  "Direct mutual aid with 0% bureaucratic deduction. 100% of every gift goes directly to verified families across Addis Ababa."
                )}
              </p>

              {/* Legal & Agency Registration Verification Badge */}
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.03] border border-white/10 text-[11px] font-mono text-neutral-400 mb-6">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Addis Ababa Charities Agency No. 4182</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 pt-2">
              {SOCIAL_LINKS.map(({ Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="w-10 h-10 rounded-full border border-white/10 bg-white/[0.03] flex items-center justify-center text-neutral-400 hover:text-white hover:bg-emerald-500/20 hover:border-emerald-400/40 active:scale-95 transition-all duration-300 cursor-pointer"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* COL 5–6: Numbered Swiss Quick Links */}
          <div className="footer-col lg:col-span-2">
            <h4 className="font-mono text-[11px] uppercase tracking-[0.22em] text-emerald-400 mb-5 font-semibold">
              {t("footer.quickLinks", "Index // Navigation")}
            </h4>
            <ul className="space-y-3">
              {QUICK_LINKS.map((link) => (
                <li key={link.labelKey}>
                  <Link
                    to={link.to}
                    className="group inline-flex items-baseline gap-2.5 text-sm font-medium text-neutral-300 hover:text-white transition-colors"
                  >
                    <span className="font-mono text-[10px] text-neutral-500 group-hover:text-emerald-400 transition-colors">
                      /{link.id}
                    </span>
                    <span>{t(link.labelKey, link.fallback)}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 opacity-0 -translate-x-1 translate-y-1 group-hover:opacity-100 group-hover:translate-x-0 group-hover:translate-y-0 transition-all duration-300 text-emerald-400" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* COL 7–9: Field Desk Dispatch Location & Direct Reach */}
          <div className="footer-col lg:col-span-3">
            <h4 className="font-mono text-[11px] uppercase tracking-[0.22em] text-emerald-400 mb-5 font-semibold">
              {t("footer.contactUs", "Addis Ababa Desk")}
            </h4>
            <ul className="space-y-3.5 text-sm text-neutral-300 font-light">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <div className="text-white font-medium">
                    {t("footer.address1", "Bole Sub-City, Woreda 03")}
                  </div>
                  <div className="font-serif italic text-xs text-neutral-400 mt-0.5">
                    {t("footer.address2", "Addis Ababa, Ethiopia")}
                  </div>
                </div>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="text-neutral-300 font-mono text-xs">
                  {t("footer.phone", "+251 911 234 567")}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="text-neutral-300 font-mono text-xs">
                  {t("footer.email", "dispatch@amanacharity.org")}
                </span>
              </li>
            </ul>
          </div>

          {/* COL 10–12: Field Dispatch Newsletter */}
          <div className="footer-col lg:col-span-3">
            <h4 className="font-mono text-[11px] uppercase tracking-[0.22em] text-emerald-400 mb-5 font-semibold">
              {t("footer.newsletter", "Field Dispatches")}
            </h4>
            <p className="text-sm text-neutral-400 leading-relaxed mb-4 font-light">
              {t(
                "footer.newsletterDesc",
                "Receive monthly audit receipts and field documentation directly from the doorstep in Addis Ababa."
              )}
            </p>

            <form onSubmit={handleSubscribe} className="relative flex flex-col gap-2">
              <div className="relative flex items-center">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t("footer.emailPlaceholder", "Enter donor email")}
                  disabled={isSubscribed}
                  className="w-full h-12 rounded-full border border-white/10 bg-white/[0.04] pl-4 pr-32 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-emerald-400/60 focus:bg-white/[0.06] transition-all"
                />
                <button
                  type="submit"
                  disabled={isSubscribed}
                  className="absolute right-1 top-1 bottom-1 px-4 rounded-full bg-emerald-500 hover:bg-emerald-400 text-neutral-950 text-xs font-mono uppercase tracking-[0.14em] font-semibold inline-flex items-center gap-1.5 shadow-[0_0_20px_rgba(16,185,129,0.3)] active:scale-[0.96] transition-all cursor-pointer"
                >
                  {isSubscribed ? (
                    <>
                      <span>Joined</span>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    </>
                  ) : (
                    <>
                      <span>{t("footer.subscribe", "Join")}</span>
                      <Send className="w-3 h-3" />
                    </>
                  )}
                </button>
              </div>
              {isSubscribed && (
                <span className="text-emerald-400 text-xs font-mono pl-3 flex items-center gap-1.5 animate-fadeIn">
                  <Sparkles className="w-3 h-3" />
                  <span>Subscribed to Addis Ababa ledger dispatches</span>
                </span>
              )}
            </form>
          </div>
        </div>

        {/* ── Monumental Edge-to-Edge Wordmark Signature ────────────────── */}
        <div className="footer-wordmark py-10 sm:py-14 border-b border-white/[0.08] overflow-hidden">
          <div
            aria-hidden="true"
            className="font-display font-black uppercase tracking-[-0.05em] leading-[0.8] text-[clamp(4.2rem,14vw,12.5rem)] text-white/[0.07] text-center whitespace-nowrap select-none will-change-transform"
          >
            AMANA
          </div>
        </div>

        {/* ── Bottom Legal Ledger & Municipal Verification ─────────────── */}
        <div className="footer-bottom pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-neutral-400 uppercase tracking-widest">
          <div>
            {t(
              "footer.copyright",
              "© {{year}} Amana Charity & Edir. All rights reserved.",
              {
                year: new Date().getFullYear(),
              }
            )}
          </div>
          <div className="font-serif italic capitalize tracking-normal text-neutral-400/80 text-sm">
            አማና የበጎ አድራጎትና የዕድር ማህበር · Addis Ababa, Ethiopia
          </div>
        </div>
      </div>
    </footer>
  );
}