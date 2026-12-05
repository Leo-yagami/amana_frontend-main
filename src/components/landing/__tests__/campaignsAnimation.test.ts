import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

describe("CampaignsSection1 Design Engineering & Wabi-Sabi Polish", () => {
  const filePath = path.resolve(
    __dirname,
    "../../../../amana_frontend-main/src/components/landing/CampaignsSection1.tsx"
  );
  const altFilePath = path.resolve(
    __dirname,
    "../CampaignsSection1.tsx"
  );
  const targetFile = fs.existsSync(filePath) ? filePath : altFilePath;
  const content = fs.readFileSync(targetFile, "utf-8");

  // Only test active implementation code (from export default function CampaignsSection onwards)
  const activeCodeStart = content.lastIndexOf("export default function CampaignsSection");
  const activeCode = content.slice(activeCodeStart);
  // Also grab the active CampaignCard component definition above it
  const cardStart = content.lastIndexOf("function CampaignCard(");
  const activeCardCode = cardStart !== -1 ? content.slice(cardStart, activeCodeStart) : "";

  it("1. eliminates floating telemetry pills over documentary photography for calm wabi-sabi negative space", () => {
    // There should be no floating badges or sparkles overlaid on the image viewport
    expect(activeCardCode).not.toContain("Sparkles");
    expect(activeCardCode).not.toContain("absolute top-3 right-3");
  });

  it("2. uses GPU-composited scaleX transform on progress bar instead of layout-thrashing width", () => {
    // Emil Kowalski rule: only animate transform and opacity
    // Progress bar must use scaleX with origin-left rather than layout-thrashing width animation
    expect(activeCode).toContain("scaleX");
    expect(activeCode).not.toMatch(/els\.bar,\s*\{\s*width:\s*["']0%["']/);
  });

  it("3. includes accessible prefers-reduced-motion protection for entrance and 3D tilt", () => {
    // Should respect prefers-reduced-motion media query
    expect(content).toMatch(/prefers-reduced-motion/);
  });

  it("4. provides tactile press states (active:scale-[0.97]) on interactive buttons and vouchers", () => {
    // Emil Kowalski rule: buttons must feel responsive on :active
    expect(content).toMatch(/active:scale-\[0\.9[5-8]\]|active:scale-95|active:scale-98/);
  });

  it("5. cleans up GSAP Context and ScrollTrigger instances properly on unmount", () => {
    expect(activeCode).toContain("ctx.revert()");
  });

  it("6. maintains historical comment blocks intact for documentation integrity", () => {
    // Top of file must contain historical code comments
    const firstLines = content.slice(0, 800);
    expect(firstLines).toContain("EVENT_TYPE_LABELS");
    expect(firstLines).toContain("useScrollReveal");
    // Historical commented component should exist
    expect(content).toContain("// export default function CampaignsSection");
  });

  it("7. avoids continuous subtree style invalidation on pointer move", () => {
    // Tilt calculations must not mutate inheritable CSS variables on parent cards during mousemove
    expect(activeCardCode).not.toContain('setProperty("--mx"');
    expect(activeCardCode).not.toContain('"--mx":');
  });

  it("8. integrates funding telemetry organically into editorial ticket stub rather than floating clutter", () => {
    // Target and progress percentage are cleanly situated in the card typography
    expect(activeCardCode).toContain("DISPATCH PROGRESS");
  });

  it("9. eliminates premature narrow 92% scrub in favor of tactile spring entrance", () => {
    // Avoids card 0 scrubbing to completion before user arrives
    expect(activeCode).not.toContain('start: "top 92%"');
    expect(activeCode).toMatch(/start:\s*["']top 8[25]%["']/);
  });

  it("10. provides responsive mobile trigger handling with pin-spacer resilience", () => {
    expect(activeCode).toContain("isMobile");
    expect(activeCode).toContain("invalidateOnRefresh");
  });
});
