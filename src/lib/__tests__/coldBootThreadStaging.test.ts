import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

describe("Cold Boot Thread Staging & Theme Token Sync (TDD)", () => {
  const index1Path = path.resolve(__dirname, "../../pages/Index1.tsx");
  const index1Content = fs.readFileSync(index1Path, "utf8");

  const coordinatorPath = path.resolve(__dirname, "../../components/AnimationCoordinator.tsx");
  const coordinatorContent = fs.readFileSync(coordinatorPath, "utf8");

  const heroPath = path.resolve(__dirname, "../../components/landing/HeroSection9.tsx");
  const heroContent = fs.readFileSync(heroPath, "utf8");

  describe("1. Zero-FOUC Theme Token Sync (Index1.tsx)", () => {
    it("adds landing-theme inside useLayoutEffect so Frame 0 paints with correct tokens", () => {
      // Find useLayoutEffect block in Index1.tsx
      const layoutEffectMatch = index1Content.match(/useLayoutEffect\s*\(\s*\(\)\s*=>\s*\{([\s\S]*?)\}\s*,\s*\[\]\s*\)/);
      expect(layoutEffectMatch).not.toBeNull();
      const layoutEffectBody = layoutEffectMatch![1];

      // landing-theme must be inside useLayoutEffect, NOT deferred to post-paint useEffect
      expect(layoutEffectBody).toContain('classList.add("landing-theme")');
      expect(layoutEffectBody).toContain('classList.remove("landing-theme")');
    });

    it("schedules safety ScrollTrigger.refresh() past the hero entrance window (>= 800ms)", () => {
      // The safety timer in Index1 should not fire at 400ms, which collides with hero entrance
      const timerMatch = index1Content.match(/setTimeout\s*\(\s*\(\)\s*=>\s*\{[\s\S]*?ScrollTrigger\.refresh\(\);[\s\S]*?\},\s*(\d+)\)/);
      expect(timerMatch).not.toBeNull();
      const delay = parseInt(timerMatch![1], 10);
      expect(delay).toBeGreaterThanOrEqual(800);
    });
  });

  describe("2. Font Readiness & Thread Settling Gate (AnimationCoordinator.tsx)", () => {
    it("checks document.fonts.ready in direct boot sequence before triggering reveal", () => {
      // Find the auto-trigger effect at the bottom of AnimationCoordinator
      const activeCoordinatorBlock = coordinatorContent.slice(coordinatorContent.lastIndexOf("useEffect(() => {"));
      expect(activeCoordinatorBlock).toContain("document.fonts");
      expect(activeCoordinatorBlock).toContain("quietFrames");
      expect(activeCoordinatorBlock).toContain('doTrigger("reveal")');
    });
  });

  describe("3. Staged Element Entry & Counter De-confliction (HeroSection9.tsx)", () => {
    it("stages animateCounters with a dedicated delay so text node updates do not contend with word staggers", () => {
      // Find the active un-commented HeroSection export
      const activeExportMatch = heroContent.match(/\nexport default function HeroSection\(\)/);
      expect(activeExportMatch).not.toBeNull();
      const activeHeroSection = heroContent.slice(activeExportMatch!.index);

      const tlCallMatch = activeHeroSection.match(/tl\.call\(\s*\(\)\s*=>\s*\{[\s\S]*?animateCounters\(([^)]*)\)[\s\S]*?\}/);
      expect(tlCallMatch).not.toBeNull();
      const delayArg = tlCallMatch![1].trim();

      // Delay argument should exist and be timed after words (referencing isReveal ? 0.22 : 0.08)
      expect(delayArg.length).toBeGreaterThan(0);
      expect(delayArg).toContain("isReveal");
    });
  });
});
