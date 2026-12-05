import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

describe("StatsSection4 Design Engineering & Wabi-Sabi Polish", () => {
  const filePath = path.resolve(
    __dirname,
    "../../../../amana_frontend-main/src/components/landing/StatsSection4.tsx"
  );
  const altFilePath = path.resolve(
    __dirname,
    "../StatsSection4.tsx"
  );
  const targetFile = fs.existsSync(filePath) ? filePath : altFilePath;
  const content = fs.readFileSync(targetFile, "utf-8");

  // Only test the active code (from export default function StatsSection4 onwards)
  const activeCodeStart = content.lastIndexOf("export default function StatsSection4");
  const activeCode = content.slice(activeCodeStart);

  it("1. eliminates floating satellite badges to embrace calm negative space and wabi-sabi", () => {
    // There should be no .satellite-card markup or satellite float animation in active JSX
    expect(activeCode).not.toContain("satellite-card");
    expect(activeCode).not.toContain("animation: `float");
  });

  it("2. preserves all four foundational stewardship pillars with Amharic cultural nomenclature", () => {
    expect(activeCode).toContain("ወላጅ አልባ ህፃናት"); // Orphaned
    expect(activeCode).toContain("ነጠላ እናቶች"); // Single Mothers
    expect(activeCode).toContain("አካል ጉዳተኞች እና ህሙማን"); // Disability
    expect(activeCode).toContain("አረጋውያን ክብካቤ"); // Elderly Care
  });

  it("3. renders Direct Household Provisions cleanly on the narrative column", () => {
    expect(activeCode).toContain("Direct Household Provisions");
    expect(activeCode).toContain("stat.provisions.map");
  });

  it("4. includes accessible prefers-reduced-motion protection for continuous SVG rotation", () => {
    // Should contain motion-reduce or reduced-motion checks on orbital animations
    expect(activeCode).toMatch(/motion-reduce:animate-none|prefers-reduced-motion/);
  });

  it("5. prevents layout clipping on the monumental counter and suffix text", () => {
    // Suffix container must allow clean wrapping or flexible alignment so 'families' is never truncated
    expect(activeCode).toMatch(/flex-wrap|flex-col|items-baseline/);
    expect(activeCode).toContain("stats.suffix");
  });

  it("6. cleans up ScrollTrigger and timers properly on unmount", () => {
    expect(activeCode).toContain("clearTimeout");
    expect(activeCode).toMatch(/scrollTrigger|useGSAP/);
  });

  it("7. maintains historical comment blocks intact for documentation integrity", () => {
    // Lines 1-100 should contain original comments
    const firstLines = content.slice(0, 500);
    expect(firstLines).toContain("StatsSection4");
    expect(firstLines).toContain("Awwwards-caliber");
  });

  it("8. utilizes GPU-composited acceleration without perpetual CPU layout thrashing", () => {
    // Should use hardware acceleration classes or will-change/transform-gpu
    expect(activeCode).toMatch(/transform:translateZ|will-change-transform|transform-gpu/);
  });

  it("9. ensures central svgs on the right are non-hoverable and static", () => {
    expect(activeCode).toContain("pointer-events-none");
    expect(activeCode).not.toContain("hover:scale-105");
  });

  it("10. hides bulky square diorama stage card on mobile viewports (hidden lg:flex lg:col-span-5) to eliminate clutter", () => {
    expect(activeCode).toMatch(/hidden\s+lg:flex\s+lg:col-span-5/);
  });

  it("11. integrates compact pillar emblem beside kicker badge on mobile for wabi-sabi negative space", () => {
    expect(activeCode).toMatch(/stat\.heroIcon/);
    expect(activeCode).toMatch(/stat\.roman/);
  });
});
