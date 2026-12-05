/**
 * ═══════════════════════════════════════════════════════════════════════════
 * Contact2 — Field Coordination & Inquiries (Awwwards SOTD Standard)
 * ───────────────────────────────────────────────────────────────────────────
 * Inversa Leathers & Exo Ape inspired architectural contact monograph.
 *
 * Characteristics:
 *  - Monumental Newsreader serif headlines with italic accents
 *  - Grounded field office coordinates in Kirkos, Addis Ababa
 *  - Architectural form with obsidian styling, amber focus rings & status HUD
 *  - Hardware-accelerated GSAP ScrollTrigger reveals
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger, EASE_REVEAL, BREAKPOINTS } from "@/lib/gsap-setup";
import NavbarHUD from "@/components/landing/NavbarHUD";
import Footer2 from "@/components/landing/Footer2";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Send,
  ShieldCheck,
  CheckCircle2,
  ArrowUpRight,
} from "lucide-react";

import "@/styles/awwwards-tokens.css";

const INQUIRY_TYPES = [
  "Direct Family Sponsorship",
  "Household Verification Request",
  "Field Logistics & Volunteering",
  "Audit Ledger & Receipts",
  "General Inquiry",
];

export default function Contact2() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    inquiryType: "Direct Family Sponsorship",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  useGSAP(
    () => {
      if (!containerRef.current) return;

      const mm = gsap.matchMedia();

      mm.add("(min-width: 768px)", () => {
        // Hero entrance
        gsap.fromTo(
          ".contact-hero-item",
          { autoAlpha: 0, y: 32 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 1.0,
            stagger: 0.12,
            ease: "power4.out",
          }
        );

        // Columns entrance
        gsap.fromTo(
          [".contact-dossier-box", ".contact-form-box"],
          { autoAlpha: 0, y: 36 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.9,
            stagger: 0.15,
            ease: "power3.out",
            scrollTrigger: {
              trigger: ".contact-split-section",
              start: "top 85%",
              once: true,
            },
          }
        );
      });

      mm.add(BREAKPOINTS.mobile, () => {
        gsap.fromTo(
          [".contact-hero-item", ".contact-dossier-box", ".contact-form-box"],
          { autoAlpha: 0, y: 20 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.7,
            stagger: 0.08,
            ease: "power3.out",
          }
        );
      });

      return () => mm.revert();
    },
    { scope: containerRef }
  );

  return (
    <div className="aww min-h-screen" style={{ background: "var(--aww-bg-void)" }}>
      {/* Floating HUD Navigation */}
      <NavbarHUD />

      <main ref={containerRef} className="pt-28 sm:pt-36 lg:pt-44 pb-24 sm:pb-36">
        {/* ── Page Hero ── */}
        <section className="w-full max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-14 mb-16 sm:mb-24">
          <div className="contact-hero-item flex items-center gap-3 mb-6 opacity-0">
            <span
              className="text-xs uppercase tracking-widest text-[var(--aww-accent-bright)]"
              style={{ fontFamily: "var(--aww-font-mono)" }}
            >
              03 — Field Coordination & Inquiries
            </span>
            <span className="w-12 h-px bg-[var(--aww-border-hairline)]" />
            <span className="text-xs text-[var(--aww-text-tertiary)] hidden sm:inline">
              Direct connection with our Addis Ababa team
            </span>
          </div>

          <div className="contact-hero-item max-w-4xl opacity-0">
            <h1 className="aww-serif text-[clamp(2.6rem,6vw,5.6rem)] leading-[0.98] font-light text-[var(--aww-text-primary)] tracking-[-0.03em]">
              Direct connection.
              <br />
              <span className="aww-serif-italic text-[var(--aww-accent-bright)] font-normal">
                Talk to the field.
              </span>
            </h1>
            <p className="mt-6 text-base sm:text-xl text-[var(--aww-text-secondary)] font-normal max-w-2xl leading-relaxed">
              Have questions about our door-to-door verification protocol or wish to coordinate a
              targeted food or medical allocation in Addis Ababa? Reach our field desk directly.
            </p>
          </div>
        </section>

        {/* ── Split Dossier & Form Section ── */}
        <section className="contact-split-section w-full max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            {/* Left Column: Field Dossier (5 Cols) */}
            <div
              className="contact-dossier-box lg:col-span-5 p-8 sm:p-10 rounded-3xl space-y-8 opacity-0"
              style={{
                background: "var(--aww-bg-elevated)",
                border: "1px solid var(--aww-border-hairline)",
              }}
            >
              <div>
                <span className="text-xs uppercase font-mono tracking-widest text-[var(--aww-accent-bright)] block mb-2">
                  Headquarters
                </span>
                <h2 className="aww-serif text-2xl font-light text-[var(--aww-text-primary)]">
                  Addis Ababa Coordination Desk
                </h2>
              </div>

              <div className="space-y-6 pt-2 text-sm text-[var(--aww-text-secondary)] font-sans">
                {/* Location */}
                <div className="flex items-start gap-4">
                  <div className="p-2.5 rounded-xl bg-[var(--aww-bg-surface)] border border-[var(--aww-border-hairline)] text-[var(--aww-accent-bright)] shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <strong className="text-[var(--aww-text-primary)] block font-medium">
                      Kirkos Sub-City Office
                    </strong>
                    <span>Woreda 03, House No. 412, Addis Ababa, Ethiopia</span>
                  </div>
                </div>

                {/* Direct Phone */}
                <div className="flex items-start gap-4">
                  <div className="p-2.5 rounded-xl bg-[var(--aww-bg-surface)] border border-[var(--aww-border-hairline)] text-[var(--aww-accent-bright)] shrink-0">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <strong className="text-[var(--aww-text-primary)] block font-medium">
                      Direct Dispatch Hotline
                    </strong>
                    <span className="font-mono text-xs">+251 91 123 4567 / +251 92 987 6543</span>
                  </div>
                </div>

                {/* Email */}
                <div className="flex items-start gap-4">
                  <div className="p-2.5 rounded-xl bg-[var(--aww-bg-surface)] border border-[var(--aww-border-hairline)] text-[var(--aww-accent-bright)] shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <strong className="text-[var(--aww-text-primary)] block font-medium">
                      Verification Registry
                    </strong>
                    <span className="font-mono text-xs">registry@amana.org</span>
                  </div>
                </div>

                {/* Hours */}
                <div className="flex items-start gap-4">
                  <div className="p-2.5 rounded-xl bg-[var(--aww-bg-surface)] border border-[var(--aww-border-hairline)] text-[var(--aww-accent-bright)] shrink-0">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <strong className="text-[var(--aww-text-primary)] block font-medium">
                      Field Coordination Hours
                    </strong>
                    <span>Monday – Friday: 08:30 – 17:30 EAT</span>
                  </div>
                </div>
              </div>

              {/* Live Field Status Banner */}
              <div className="p-4 rounded-2xl bg-[var(--aww-bg-void)] border border-[var(--aww-border-hairline)] flex items-center gap-3 text-xs font-mono">
                <span className="w-2.5 h-2.5 rounded-full bg-[var(--aww-accent-acacia)] animate-pulse shrink-0" />
                <span className="text-[var(--aww-text-secondary)]">
                  Field officers currently active in Kirkos & Gulele
                </span>
              </div>

              {/* Direct Trust Badges */}
              <div className="pt-4 border-t border-[var(--aww-border-hairline)] space-y-2 text-xs font-mono text-[var(--aww-text-tertiary)]">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-[var(--aww-accent-bright)]" />
                  <span>100% Home In-Person Verification</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[var(--aww-accent-acacia)]" />
                  <span>0% Administrative Overhead Deductions</span>
                </div>
              </div>
            </div>

            {/* Right Column: Architectural Form (7 Cols) */}
            <div
              className="contact-form-box lg:col-span-7 p-8 sm:p-12 rounded-3xl opacity-0"
              style={{
                background: "var(--aww-bg-elevated)",
                border: "1px solid var(--aww-border-hairline)",
              }}
            >
              {submitted ? (
                <div className="py-16 text-center space-y-4">
                  <div className="w-14 h-14 mx-auto rounded-full bg-[var(--aww-accent-bright)]/10 text-[var(--aww-accent-bright)] border border-[var(--aww-accent-bright)]/30 flex items-center justify-center">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <h3 className="aww-serif text-3xl font-light text-[var(--aww-text-primary)]">
                    Inquiry Logged on Registry
                  </h3>
                  <p className="text-sm sm:text-base text-[var(--aww-text-secondary)] max-w-md mx-auto leading-relaxed">
                    Thank you, {form.name || "friend"}. A field coordinator will review your inquiry
                    and respond within 24 hours.
                  </p>
                  <div className="pt-6">
                    <button
                      onClick={() => {
                        setSubmitted(false);
                        setForm({
                          name: "",
                          email: "",
                          phone: "",
                          inquiryType: "Direct Family Sponsorship",
                          message: "",
                        });
                      }}
                      className="text-xs font-mono uppercase tracking-wider text-[var(--aww-accent-bright)] hover:underline"
                    >
                      Send another message
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <span className="text-xs uppercase font-mono tracking-widest text-[var(--aww-accent-bright)] block mb-1">
                      Direct Ingestion Desk
                    </span>
                    <h2 className="aww-serif text-2xl sm:text-3xl font-light text-[var(--aww-text-primary)]">
                      Submit a Coordination Request
                    </h2>
                  </div>

                  {/* Inquiry Type Chips */}
                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-[var(--aww-text-tertiary)] mb-2.5">
                      Inquiry Category
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {INQUIRY_TYPES.map((t) => {
                        const active = form.inquiryType === t;
                        return (
                          <button
                            type="button"
                            key={t}
                            onClick={() => setForm((prev) => ({ ...prev, inquiryType: t }))}
                            className="px-3.5 py-1.5 rounded-full text-xs font-mono transition-all duration-300"
                            style={{
                              background: active ? "var(--aww-accent-bright)" : "var(--aww-bg-surface)",
                              color: active ? "#FFFFFF" : "var(--aww-text-secondary)",
                              border: active
                                ? "1px solid var(--aww-accent-bright)"
                                : "1px solid var(--aww-border-hairline)",
                            }}
                          >
                            {t}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Name and Email */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-mono uppercase tracking-wider text-[var(--aww-text-tertiary)] mb-2">
                        Full Name *
                      </label>
                      <input
                        required
                        type="text"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder="Abebe Bikila"
                        className="w-full px-4 py-3 rounded-xl bg-[var(--aww-bg-surface)] text-[var(--aww-text-primary)] text-sm border border-[var(--aww-border-hairline)] focus:outline-none focus:border-[var(--aww-accent-bright)] transition-colors placeholder:text-[var(--aww-text-ghost)]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-mono uppercase tracking-wider text-[var(--aww-text-tertiary)] mb-2">
                        Email Address *
                      </label>
                      <input
                        required
                        type="email"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="abebe@example.com"
                        className="w-full px-4 py-3 rounded-xl bg-[var(--aww-bg-surface)] text-[var(--aww-text-primary)] text-sm border border-[var(--aww-border-hairline)] focus:outline-none focus:border-[var(--aww-accent-bright)] transition-colors placeholder:text-[var(--aww-text-ghost)]"
                      />
                    </div>
                  </div>

                  {/* Phone */}
                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-[var(--aww-text-tertiary)] mb-2">
                      Phone Number (Optional)
                    </label>
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="+251 91 234 5678"
                      className="w-full px-4 py-3 rounded-xl bg-[var(--aww-bg-surface)] text-[var(--aww-text-primary)] text-sm font-mono border border-[var(--aww-border-hairline)] focus:outline-none focus:border-[var(--aww-accent-bright)] transition-colors placeholder:text-[var(--aww-text-ghost)]"
                    />
                  </div>

                  {/* Message */}
                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-[var(--aww-text-tertiary)] mb-2">
                      Message / Request Details *
                    </label>
                    <textarea
                      required
                      rows={5}
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder="Please specify target sub-city, beneficiary category, or question..."
                      className="w-full px-4 py-3 rounded-xl bg-[var(--aww-bg-surface)] text-[var(--aww-text-primary)] text-sm border border-[var(--aww-border-hairline)] focus:outline-none focus:border-[var(--aww-accent-bright)] transition-colors placeholder:text-[var(--aww-text-ghost)] resize-y"
                    />
                  </div>

                  {/* Submit Button */}
                  <div className="pt-2">
                    <button
                      type="submit"
                      className="group w-full py-4 rounded-full flex items-center justify-center gap-2 text-xs font-mono uppercase tracking-wider text-white transition-all duration-300 hover:scale-[1.01] active:scale-[0.99]"
                      style={{
                        background:
                          "linear-gradient(135deg, var(--aww-accent) 0%, var(--aww-accent-terracotta) 100%)",
                        boxShadow: "0 8px 24px -6px var(--aww-accent-glow)",
                      }}
                    >
                      <span>Transmit to Field Desk</span>
                      <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* Editorial Obsidian Footer */}
      <Footer2 />
    </div>
  );
}
