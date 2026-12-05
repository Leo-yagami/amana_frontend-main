import "@/landing.css";
import HeroSection from "@/components/landing/HeroSection9";
import AboutSection from "@/components/landing/AboutSection1";
import StatsSection from "@/components/landing/StatsSection4";
import CampaignsSection from "@/components/landing/CampaignsSection1";
import PartnersSection from "@/components/landing/PartnersSection1";
import ImpactSection from "@/components/landing/ImpactSection1";
import StoriesSection from "@/components/landing/StoriesSection2";
import CTABand from "@/components/landing/CTABand1";
import { useEffect, useLayoutEffect } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger"; // 👈 missing
import gsap from "gsap";
import Navbar from "@/components/landing/Navbar";
import { Footer } from "react-day-picker";

export default function Index() {
  useLayoutEffect(() => {
    if ("scrollRestoration" in history) {
      history.scrollRestoration = "manual";
    }
    window.scrollTo(0, 0);

    // Ensure landing-theme is applied on direct cold load or hard refresh.
    // On SPA navigation TO home, ViewTransition applies this class at opacity=0
    // (before the page becomes visible) to avoid a CSS token flash.
    // The cleanup is intentionally omitted here: ViewTransition.tsx removes
    // landing-theme at opacity=0 when navigating AWAY from home.
    document.documentElement.classList.add("landing-theme");
  }, []);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    // Two rAFs guarantee all GSAP contexts + pin spacers are in the DOM
    let raf1: number;
    let raf2: number;
    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });
    });

    // Safety refresh after hero entrance settles (900ms) so synchronous layout reflow
    // never contends with the hero entrance typography animation
    const timer = setTimeout(() => {
      ScrollTrigger.refresh();
    }, 900);

    const handleLoad = () => ScrollTrigger.refresh();
    window.addEventListener("load", handleLoad);

    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      clearTimeout(timer);
      window.removeEventListener("load", handleLoad);
    };
  }, []);

  return (
    <>
      {/* <Navbar /> */}
      <main className="landing-theme min-h-screen bg-background text-foreground">
        <HeroSection />
        <AboutSection />
        <StatsSection />
        <PartnersSection />
        <CampaignsSection />
        <ImpactSection />
        <StoriesSection />
        <CTABand />
      </main>
      {/* <Footer /> */}
    </>
  );
}
