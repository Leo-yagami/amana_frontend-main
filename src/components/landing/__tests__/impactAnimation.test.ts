import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

describe("ImpactSection1 Design Engineering & Wabi-Sabi Polish", () => {
  const filePath = path.resolve(
    __dirname,
    "../../../../amana_frontend-main/src/components/landing/ImpactSection1.tsx"
  );
  const altFilePath = path.resolve(
    __dirname,
    "../ImpactSection1.tsx"
  );
  const targetFile = fs.existsSync(filePath) ? filePath : altFilePath;
  const content = fs.readFileSync(targetFile, "utf-8");

  // Only test active implementation code (from export default function ImpactSection onwards)
  const activeCodeStart = content.lastIndexOf("export default function ImpactSection");
  const activeCode = content.slice(activeCodeStart);

  it("1. uses GPU-composited scaleX transform on donation progress bar instead of layout-thrashing width", () => {
    // Emil Kowalski rule: only animate transform and opacity
    // Progress bar must use scaleX with origin-left rather than layout-thrashing width
    expect(activeCode).toContain("scaleX");
    expect(activeCode).not.toMatch(/barRef\.current,\s*\{\s*width:\s*["']0%["']/);
  });

  it("2. includes accessible prefers-reduced-motion protection for entrances and gauges", () => {
    // Should respect prefers-reduced-motion media query
    expect(content).toMatch(/prefers-reduced-motion/);
  });

  it("3. provides tactile press states (active:scale-[0.97]) on interactive contribution triggers", () => {
    // Emil Kowalski button principle: buttons must feel responsive to press
    expect(activeCode).toMatch(/active:scale-\[0\.9[5-8]\]|active:scale-95|active:scale-98/);
  });

  it("4. avoids continuous subtree style invalidation on mousemove", () => {
    // Bento cells must not mutate inheritable CSS variables on parent cards during mousemove
    expect(activeCode).not.toContain('setProperty("--mx"');
    expect(activeCode).not.toContain('"--mx":');
  });

  it("5. eliminates visual clutter between redundant dual progress tracks for serene wabi-sabi negative space", () => {
    // Harmonized progress indicator without competing dual tracks
    expect(activeCode).not.toMatch(/impact-tick-seg.*h-full/);
  });

  it("6. preserves all three foundational stewardship telemetry pillars with Amharic cultural nomenclature", () => {
    expect(activeCode).toContain("የተደገፉ ቤተሰቦች"); // Families Supported
    expect(activeCode).toContain("የተከናወኑ መርሐግብሮች"); // Events Organized
    expect(activeCode).toContain("በመጠባበቅ ላይ ያሉ"); // Pending Requests
  });

  it("7. maintains historical comment blocks intact for documentation integrity", () => {
    const firstLines = content.slice(0, 2500);
    expect(firstLines).toContain("ImpactSection");
    expect(firstLines).toContain("// export default function ImpactSection");
  });

  it("8. cleans up ScrollTrigger and GSAP animations properly on unmount", () => {
    expect(activeCode).toMatch(/useGSAP|ctx\.revert/);
  });

  it("9. triggers bento cells independently on mobile viewports for fluid scroll flow", () => {
    expect(activeCode).toContain("isMobile");
    expect(activeCode).toMatch(/trigger:\s*cell/);
  });

  it("10. resilient to upstream pin-spacers using invalidateOnRefresh", () => {
    expect(activeCode).toContain("invalidateOnRefresh");
  });
});
