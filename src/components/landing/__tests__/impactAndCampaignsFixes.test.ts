import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

describe("ImpactSection1 and CampaignsSection1 Polish & Bug Fixes", () => {
  const impactFilePath = path.resolve(
    __dirname,
    "../ImpactSection1.tsx"
  );
  const campaignsFilePath = path.resolve(
    __dirname,
    "../CampaignsSection1.tsx"
  );

  const impactContent = fs.readFileSync(impactFilePath, "utf-8");
  const campaignsContent = fs.readFileSync(campaignsFilePath, "utf-8");

  describe("ImpactSection1 - Donation count & telemetry stability", () => {
    const helperStart = impactContent.lastIndexOf("function AnimatedMetricValue");
    const helperEnd = impactContent.lastIndexOf("export default function ImpactSection");
    const helperCode = helperStart !== -1 ? impactContent.slice(helperStart, helperEnd) : "";

    it("AnimatedMetricValue does not use invalidateOnRefresh on in-memory counter tweens", () => {
      // Counter tweens with invalidateOnRefresh on fromTo caused the donation count to glitch to $0 on scroll refresh
      expect(helperCode).toBeTruthy();
      expect(helperCode).not.toMatch(/invalidateOnRefresh\s*:/);
    });

    it("AnimatedMetricValue maintains hasAnimated ref and currentVal ref to avoid resetting to 0", () => {
      expect(helperCode).toContain("hasAnimated");
      expect(helperCode).toContain("currentVal");
    });

    it("AnimatedMetricValue handles isPast view to lock to target value without resetting", () => {
      expect(helperCode).toMatch(/rect\.bottom\s*<\s*0/);
    });

    it("Donation progress bar does not use invalidateOnRefresh on fromTo", () => {
      const activeCode = impactContent.slice(impactContent.lastIndexOf("export default function ImpactSection"));
      const barBlock = activeCode.match(/if \(barRef\.current && progressCardRef\.current\)[\s\S]*?const STATS/)?.[0] || "";
      expect(barBlock).toBeTruthy();
      expect(barBlock).not.toContain("invalidateOnRefresh");
    });
  });

  describe("CampaignsSection1 - Clean reveal with fallback placeholders", () => {
    const activeCode = campaignsContent.slice(campaignsContent.lastIndexOf("export default function CampaignsSection"));

    it("uses stable fallbackCampaigns memoization to prevent re-triggering animations on empty query completion", () => {
      expect(activeCode).toContain("fallbackCampaigns");
      expect(activeCode).toContain("return fallbackCampaigns;");
    });

    it("does not attach invalidateOnRefresh to amount or progress bar counter tweens", () => {
      const animateContentsBlock = activeCode.match(/const animateContents =[\s\S]*?ScrollTrigger\.create/)?.[0] || "";
      expect(animateContentsBlock).toBeTruthy();
      expect(animateContentsBlock).not.toContain("invalidateOnRefresh");
    });

    it("handles already in-view and past-view states cleanly for both mobile and desktop", () => {
      expect(activeCode).toContain("cardInView");
      expect(activeCode).toContain("gridInView");
      expect(activeCode).toContain("isPast");
    });

    it("uses ScrollTrigger.create onEnter for card content animation rather than direct fromTo triggers", () => {
      expect(activeCode).toContain("animateContents");
      expect(activeCode).toContain("ScrollTrigger.create");
    });
  });
});
