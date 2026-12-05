/**
 * ═══════════════════════════════════════════════════════════════════════════
 * Index2 — Awwwards SOTD Landing Page
 * ───────────────────────────────────────────────────────────────────────────
 * This page is a COMPLETE replacement for Index1.tsx. It mounts under its
 * own route and uses the separate `.aww` design token system so no existing
 * styles are affected.
 *
 * Module queue (built one-per-turn):
 *  1. NavbarHUD        — Floating architectural HUD bar
 *  2. HeroSection10    — Cinematic dispatch portal
 *  3. MissionSection   — Magazine-spread about/mission
 *  4. WhoWeServe       — Horizontal scrollytelling chapters
 *  5. VerifiedPartners — Interactive field ledger table
 *  6. LiveCampaigns    — Multi-column operations dossier
 *  7. ImpactGrid       — Asymmetric bento telemetry
 *  8. InTheirWords     — Tactile testimonial card stack
 *  9. CTAFinale        — Monumental call-to-action finale
 * 10. Footer2          — Obsidian editorial footer
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { useEffect, lazy, Suspense } from "react";
import { ScrollTrigger } from "@/lib/gsap-setup";
import SmoothScroll from "@/components/landing/SmoothScroll";

// Import the standalone obsidian token system
import "@/styles/awwwards-tokens.css";

// Turn 2: Floating HUD
const NavbarHUD = lazy(() => import("@/components/landing/NavbarHUD"));

// Turn 3: Monumental Hero
const HeroSection10 = lazy(() => import("@/components/landing/HeroSection10"));

// Turn 4: Inversa Word-by-Word Scrub
const MissionSection = lazy(() => import("@/components/landing/MissionSection"));

// Turn 5: Exo Ape Pinned Horizontal Scrollytelling
const WhoWeServe = lazy(() => import("@/components/landing/WhoWeServe"));

// Turn 6: 3 Wide Cinematic Operations
const LiveCampaigns = lazy(() => import("@/components/landing/LiveCampaigns"));

// Turn 7: Real-Time Field Ledger & Telemetry
const ImpactGrid = lazy(() => import("@/components/landing/ImpactGrid"));

// Turn 8: Monumental CTA & Editorial Footer
const CTAFinale = lazy(() => import("@/components/landing/CTAFinale"));
const Footer2 = lazy(() => import("@/components/landing/Footer2"));

/* ── Loading Fallback ──────────────────────────────────────────────────── */

function SectionSkeleton({ label }: { label: string }) {
  return (
    <div
      className="flex items-center justify-center"
      style={{
        minHeight: "50vh",
        borderBottom: "1px solid var(--aww-border-hairline)",
      }}
    >
      <div className="text-center">
        <span
          className="aww-kicker"
          style={{ opacity: 0.4 }}
        >
          Loading
        </span>
        <p
          className="aww-mono mt-2"
          style={{
            fontSize: "var(--aww-text-sm)",
            color: "var(--aww-text-ghost)",
          }}
        >
          {label}
        </p>
      </div>
    </div>
  );
}

/* ── Page Component ────────────────────────────────────────────────────── */

export default function Index2() {
  // Refresh ScrollTrigger after all modules have mounted
  useEffect(() => {
    // Two rAFs guarantee all GSAP contexts + pin spacers are in the DOM
    const raf1 = requestAnimationFrame(() => {
      const raf2 = requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });
      // Cleanup inner rAF
      return () => cancelAnimationFrame(raf2);
    });

    return () => {
      cancelAnimationFrame(raf1);
      // Kill all ScrollTriggers created by this page on unmount
      ScrollTrigger.getAll().forEach((st) => st.kill());
    };
  }, []);

  return (
    <SmoothScroll>
      {/* .aww scopes all obsidian design tokens to this page */}
      <div className="aww" style={{ minHeight: "100dvh" }}>

        {/* ── NavbarHUD (fixed, not in flow) ── */}
        <Suspense fallback={null}><NavbarHUD /></Suspense>

        <main>
          {/* ── 01 / Hero ── */}
          <Suspense fallback={<SectionSkeleton label="HeroSection10" />}>
            <HeroSection10 />
          </Suspense>

          {/* ── 02 / Mission ── */}
          <Suspense fallback={<SectionSkeleton label="MissionSection" />}>
            <MissionSection />
          </Suspense>

          {/* ── 03 / Who We Serve ── */}
          <Suspense fallback={<SectionSkeleton label="WhoWeServe" />}>
            <WhoWeServe />
          </Suspense>

          {/* ── 04 / Live Campaigns ── */}
          <Suspense fallback={<SectionSkeleton label="LiveCampaigns" />}>
            <LiveCampaigns />
          </Suspense>

          {/* ── 05 / Impact Grid ── */}
          <Suspense fallback={<SectionSkeleton label="ImpactGrid" />}>
            <ImpactGrid />
          </Suspense>

          {/* ── 06 / CTA Finale ── */}
          <Suspense fallback={<SectionSkeleton label="CTAFinale" />}>
            <CTAFinale />
          </Suspense>
        </main>

        {/* ── Footer2 ── */}
        <Suspense fallback={null}>
          <Footer2 />
        </Suspense>
      </div>
    </SmoothScroll>
  );
}
