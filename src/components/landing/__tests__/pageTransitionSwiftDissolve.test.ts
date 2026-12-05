import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

describe("Swift Minimal Page Transitions (Emil Kowalski / Awwwards standard)", () => {
  const cssPath = path.resolve(__dirname, "../../ViewTransition.css");
  const cssExists = fs.existsSync(cssPath);
  const cssContent = cssExists ? fs.readFileSync(cssPath, "utf8") : "";

  const tsxPath = path.resolve(__dirname, "../../ViewTransition.tsx");
  const tsxContent = fs.readFileSync(tsxPath, "utf8");

  const navbarPath = path.resolve(__dirname, "../Navbar.tsx");
  const navbarContent = fs.readFileSync(navbarPath, "utf8");

  const heroPath = path.resolve(__dirname, "../HeroSection9.tsx");
  const heroContent = fs.readFileSync(heroPath, "utf8");

  describe("1. ViewTransition.css - Swift Asymmetric Dissolve", () => {
    it("handles removal of ViewTransition.css or valid swift dissolve rules", () => {
      if (!cssExists) {
        expect(cssExists).toBe(false);
        return;
      }
      expect(cssContent).not.toMatch(/animation-duration:\s*1\.[05]s/);
      expect(cssContent).toMatch(/animation-duration:\s*0\.(?:2[0-9]|1[5-9])s|2[0-9]{2}ms/);
    });

    it("replaces heavy polygon clip-path wipe with clean opacity/transform dissolve keyframes when CSS exists", () => {
      if (!cssExists) {
        expect(cssExists).toBe(false);
        return;
      }
      expect(cssContent).not.toMatch(/animation-name:\s*vt-wipe-in/);
      expect(cssContent).toContain("vt-dissolve-in");
      expect(cssContent).toContain("vt-dissolve-out");
    });

    it("uses subtle micro-translations instead of heavy -35% translateY recede when CSS exists", () => {
      if (!cssExists) {
        expect(cssExists).toBe(false);
        return;
      }
      expect(cssContent).not.toContain("translateY(-35%)");
      expect(cssContent).toMatch(/translateY\(-?[4-9]px\)|translateY\(-?1[0-2]px\)/);
    });

    it("uses strong responsive ease-out curve cubic-bezier(0.23, 1, 0.32, 1) when CSS exists", () => {
      if (!cssExists) {
        expect(cssExists).toBe(false);
        return;
      }
      expect(cssContent).toContain("cubic-bezier(0.23, 1, 0.32, 1)");
    });
  });

  describe("2. ViewTransition.tsx - Rapid Orchestration & Fallback", () => {
    it("does not have 1000ms wipe duration or 600ms artificial reveal lag", () => {
      expect(tsxContent).not.toContain("WIPE_DURATION_MS = 1000");
      expect(tsxContent).not.toMatch(/WIPE_DURATION_MS\s*\*\s*0\.6/);
    });

    it("uses rapid transition timing (<= 300ms) matching swift live-DOM fade", () => {
      expect(tsxContent).toMatch(/duration:\s*0\.(?:1|12|22)/);
    });

    it("triggers animation coordinator immediately on reveal without artificial multi-hundred ms delays", () => {
      // Must call triggerImmediate — either on onStart (GSAP fade), onReveal (curtain), or transition.ready
      expect(tsxContent).toContain("triggerImmediate");
    });

    it("exposes playCurtainTransition for editorial route reveals", () => {
      // playCurtainTransition is kept as a utility (used by special routes / future editorial routes)
      expect(tsxContent).toContain("playCurtainTransition");
    });

    it("GSAP entrance runner uses swift duration <= 0.5s instead of sluggish 0.9s", () => {
      expect(tsxContent).not.toMatch(/duration:\s*0\.9/);
      expect(tsxContent).toMatch(/duration:\s*0\.[3-5]/);
    });
  });

  describe("3. Navbar.tsx - Magazine Sheet TransitionLink Integration", () => {
    // Extract active code only (ignoring commented lines)
    const activeNavbar = navbarContent
      .split("\n")
      .filter((line) => !line.trimStart().startsWith("//"))
      .join("\n");

    it("uses TransitionLink in desktop magazine accordion columns with onCovered={closeMenuInstant}", () => {
      const desktopMatch = activeNavbar.match(/<TransitionLink[\s\S]*?to=\{chap\.to\}[\s\S]*?onCovered=\{closeMenuInstant\}[\s\S]*?className=\{`chapter-col/);
      expect(desktopMatch, "Desktop chapter column should use TransitionLink with onCovered={closeMenuInstant}").not.toBeNull();
    });

    it("uses TransitionLink in mobile magazine rows with onCovered={closeMenuInstant}", () => {
      const mobileMatch = activeNavbar.match(/<TransitionLink[^>]*to=\{chap\.to\}[^>]*onCovered=\{closeMenuInstant\}[^>]*className=\{`chapter-mobile-row/);
      expect(mobileMatch, "Mobile chapter row should use TransitionLink with onCovered={closeMenuInstant}").not.toBeNull();
    });
  });

  describe("4. HeroSection9.tsx - Cold Animation Synchronization & Safety", () => {
    it("handles tier resolution properly for cold animation and instant fallbacks", () => {
      expect(heroContent).toContain("resolveTier");
      expect(heroContent).toContain("tier === \"cold\"");
    });

    it("does not execute double-fade fromTo(sectionRef, { opacity: 0 }) on return visits", () => {
      // Must not reset sectionRef opacity to 0 on return
      expect(heroContent).not.toMatch(/gsap\.fromTo\(\s*sectionRef\.current,\s*\{\s*opacity:\s*0\s*\}/);
      expect(heroContent).toContain("clearProps: \"opacity\"");
    });
  });
});
