// import { Link } from "react-router-dom";
// import { useTranslation } from "react-i18next";
// import { Facebook, Instagram, Twitter } from "lucide-react";
// import {FaFacebook} from "react-icons/fa"
// import {FiInstagram} from "react-icons/fi"
// import {FaXTwitter} from "react-icons/fa6"

// import { Button } from "@/components/ui/button";

// const QUICK_LINKS = [
//   { labelKey: "nav.home", fallback: "Home", to: "/" },
//   { labelKey: "nav.events", fallback: "Events", to: "/events" },
//   { labelKey: "nav.about", fallback: "About Us", to: "/about" },
//   { labelKey: "nav.contact", fallback: "Contact", to: "/contact" },
// ];

// export default function Footer() {
//   const { t } = useTranslation();

//   return (
//     <footer className="bg-card border-t border-border">
//       <div className="container mx-auto px-4 sm:px-6 py-12 sm:py-16">
//         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
//           <div>
//             <h3 className="font-display text-lg font-bold text-primary mb-3">
//               {t("footer.brand", "Amana Charity")}
//             </h3>
//             <p className="text-sm text-muted-foreground leading-relaxed max-w-xs mb-5">
//               {t("footer.description", "Empowering communities through transparent charity and support for those in need.")}
//             </p>
//             <div className="flex items-center gap-3">
//               {[FaFacebook, FiInstagram, FaXTwitter].map((Icon, i) => (
//                 <a
//                   key={i}
//                   href="#"
//                   aria-label="Social link"
//                   className="w-9 h-9 rounded-full border border-border flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary transition-colors"
//                 >
//                   <Icon className="w-4 h-4" />
//                 </a>
//               ))}
//             </div>
//           </div>

//           <div>
//             <h4 className="font-semibold text-sm mb-4">{t("footer.quickLinks", "Quick Links")}</h4>
//             <ul className="space-y-3">
//               {QUICK_LINKS.map((link) => (
//                 <li key={link.labelKey}>
//                   <Link to={link.to} className="text-sm text-muted-foreground hover:text-primary transition-colors">
//                     {t(link.labelKey, link.fallback)}
//                   </Link>
//                 </li>
//               ))}
//             </ul>
//           </div>

//           <div>
//             <h4 className="font-semibold text-sm mb-4">{t("footer.contactUs", "Contact Us")}</h4>
//             <ul className="space-y-3 text-sm text-muted-foreground">
//               <li>{t("footer.address1", "123 Charity Street")}</li>
//               <li>{t("footer.address2", "Addis Ababa, Ethiopia")}</li>
//               <li>{t("footer.phone", "Phone: +251 912 345 678")}</li>
//               <li>{t("footer.email", "Email: info@amanacharity.org")}</li>
//             </ul>
//           </div>

//           <div>
//             <h4 className="font-semibold text-sm mb-4">{t("footer.newsletter", "Newsletter")}</h4>
//             <p className="text-sm text-muted-foreground leading-relaxed mb-4">
//               {t("footer.newsletterDesc", "Subscribe to our newsletter for updates on our charity work and events.")}
//             </p>
//             <form onSubmit={(e) => e.preventDefault()} className="flex gap-2">
//               <input
//                 type="email"
//                 placeholder={t("footer.emailPlaceholder", "Your email")}
//                 className="flex-1 min-w-0 h-10 rounded-lg border border-border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
//               />
//               <Button type="submit" className="h-10 px-4 text-sm shrink-0">
//                 {t("footer.subscribe", "Subscribe")}
//               </Button>
//             </form>
//           </div>
//         </div>

//         <div className="mt-10 pt-6 border-t border-border text-center text-xs text-muted-foreground">
//           {t("footer.copyright", "© {{year}} Amana Charity & Edir. All rights reserved.", {
//             year: new Date().getFullYear(),
//           })}
//         </div>
//       </div>
//     </footer>
//   );
// }

import React from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { FaFacebook } from "react-icons/fa";
import { FiInstagram } from "react-icons/fi";
import { FaXTwitter } from "react-icons/fa6";
import { ArrowUpRight, ArrowUp, Send, MapPin, Phone, Mail } from "lucide-react";
import { useLenis } from "lenis/react";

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

  const scrollToTop = () => {
    if (lenis) {
      lenis.scrollTo(0, { duration: 1.2 });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <footer className="relative bg-card/85 text-foreground border-t border-border/80 overflow-hidden select-none">
      <div className="container mx-auto px-4 sm:px-8 pt-14 sm:pt-20 pb-10">
        {/* ── Top Colophon Status & Back-to-Top Bar ─────────────────────── */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-8 mb-12 border-b border-border/70">
          <div className="flex items-center gap-3">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
            </span>
            <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
              FIELD COLOPHON // ADDIS ABABA, ETHIOPIA
            </span>
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            className="group inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-border/80 bg-background/60 hover:border-primary/50 text-xs font-mono uppercase tracking-[0.16em] text-foreground transition-[border-color,background-color,color] duration-200 ease-out"
          >
            <span>Back to top</span>
            <ArrowUp className="w-3.5 h-3.5 text-primary transition-transform duration-300 group-hover:-translate-y-0.5" />
          </button>
        </div>

        {/* ── Main 12-Column Swiss Archival Grid ────────────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 pb-14 border-b border-border/70">
          {/* COL 1–4: Brand Identity & Socials */}
          <div className="lg:col-span-4 flex flex-col justify-between">
            <div>
              <div className="flex items-baseline gap-2 mb-3">
                <h3 className="font-display text-2xl font-black tracking-[-0.03em] text-foreground">
                  {t("footer.brand", "Amana Charity")}
                </h3>
              </div>

              <p className="text-sm text-muted-foreground leading-relaxed max-w-xs mb-6">
                {t(
                  "footer.description",
                  "Empowering communities through transparent charity and support for those in need."
                )}
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              {SOCIAL_LINKS.map(({ Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="w-10 h-10 rounded-full border border-border/80 bg-background/60 flex items-center justify-center text-muted-foreground hover:text-primary-foreground hover:bg-primary hover:border-primary transition-[border-color,background-color,color] duration-200 ease-out"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* COL 5–6: Numbered Quick Links */}
          <div className="lg:col-span-2">
            <h4 className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground mb-5">
              {t("footer.quickLinks", "Quick Links")}
            </h4>
            <ul className="space-y-3">
              {QUICK_LINKS.map((link) => (
                <li key={link.labelKey}>
                  <Link
                    to={link.to}
                    className="group inline-flex items-baseline gap-2.5 text-sm font-medium text-foreground/85 hover:text-primary transition-colors"
                  >
                    <span className="font-mono text-[10px] text-muted-foreground/50 group-hover:text-primary">
                      /{link.id}
                    </span>
                    <span>{t(link.labelKey, link.fallback)}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 opacity-0 -translate-x-1 translate-y-1 group-hover:opacity-100 group-hover:translate-x-0 group-hover:translate-y-0 transition-[opacity,transform] duration-200 ease-out text-primary" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* COL 7–9: Addis Ababa Field Desk Contact */}
          <div className="lg:col-span-3">
            <h4 className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground mb-5">
              {t("footer.contactUs", "Contact Us")}
            </h4>
            <ul className="space-y-3.5 text-sm text-muted-foreground">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <div>
                  <div className="text-foreground/90 font-medium">
                    {t("footer.address1", "123 Charity Street")}
                  </div>
                  <div className="font-serif italic text-xs">
                    {t("footer.address2", "Addis Ababa, Ethiopia")}
                  </div>
                </div>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-primary shrink-0" />
                <span>{t("footer.phone", "Phone: +251 912 345 678")}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-primary shrink-0" />
                <span>{t("footer.email", "Email: info@amanacharity.org")}</span>
              </li>
            </ul>
          </div>

          {/* COL 10–12: Field Dispatch Newsletter */}
          {/* <div className="lg:col-span-3">
            <h4 className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground mb-5">
              {t("footer.newsletter", "Newsletter")}
            </h4>
            <p className="text-sm text-muted-foreground leading-relaxed mb-4">
              {t(
                "footer.newsletterDesc",
                "Subscribe to our newsletter for updates on our charity work and events."
              )}
            </p>
            <form
              onSubmit={(e) => e.preventDefault()}
              className="relative flex items-center"
            >
              <input
                type="email"
                placeholder={t("footer.emailPlaceholder", "Your email")}
                className="w-full h-11 rounded-full border border-border/90 bg-background pl-4 pr-28 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors"
              />
              <button
                type="submit"
                className="absolute right-1 top-1 bottom-1 px-4 rounded-full bg-primary text-primary-foreground text-xs font-mono uppercase tracking-[0.14em] font-semibold inline-flex items-center gap-1.5 hover:shadow-glow transition-all"
              >
                <span>{t("footer.subscribe", "Subscribe")}</span>
                <Send className="w-3 h-3" />
              </button>
            </form>
          </div> */}
        </div>

        {/* ── Monumental Edge-to-Edge Wordmark Signature ────────────────── */}
        <div className="py-8 sm:py-10 border-b border-border/60 overflow-hidden">
          <div
            aria-hidden="true"
            className="font-display font-black uppercase tracking-[-0.05em] leading-[0.84] text-[clamp(3.2rem,11.5vw,10.5rem)] text-foreground/[0.07] dark:text-foreground/[0.08] text-center whitespace-nowrap select-none"
          >
            AMANA
          </div>
        </div>

        {/* ── Bottom Copyright & Legal Ledger ───────────────────────────── */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <div>
            {t(
              "footer.copyright",
              "© {{year}} Amana Charity & Edir. All rights reserved.",
              {
                year: new Date().getFullYear(),
              }
            )}
          </div>
          <div className="font-serif italic text-muted-foreground/80">
            አማና የበጎ አድራጎት ማህበር · Addis Ababa, Ethiopia
          </div>
        </div>
      </div>
    </footer>
  );
}