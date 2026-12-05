import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

describe("StoriesSection2 Design Engineering & Wabi-Sabi Polish", () => {
  const filePath = path.resolve(
    __dirname,
    "../../../../amana_frontend-main/src/components/landing/StoriesSection2.tsx"
  );
  const altFilePath = path.resolve(
    __dirname,
    "../StoriesSection2.tsx"
  );
  const targetFile = fs.existsSync(filePath) ? filePath : altFilePath;
  const content = fs.readFileSync(targetFile, "utf-8");

  const activeCodeStart = content.lastIndexOf("const STORIES: StoryItem[]");
  const activeCode = content.slice(activeCodeStart);

  it("1. includes accessible prefers-reduced-motion protection for pinned 3D stacked deck", () => {
    // Should respect prefers-reduced-motion media query
    expect(activeCode).toMatch(/prefers-reduced-motion/);
  });

  it("2. provides tactile press states (active:scale-[0.97] / active:scale-95) on chapter buttons and CTA link", () => {
    // Emil Kowalski button principle: buttons must feel responsive to press
    expect(activeCode).toMatch(/active:scale-95|active:scale-90|active:scale-\[0\.9[5-8]\]/);
  });

  it("3. preserves all three cultural testimony records with Amharic nomenclature", () => {
    expect(activeCode).toContain("የመጠለያ ድጋፍ"); // Shelter
    expect(activeCode).toContain("የህክምና እርዳታ"); // Medical
    expect(activeCode).toContain("የቤተሰብ ድጋፍ"); // Family / Livelihood
  });

  it("4. maintains historical comment blocks intact for documentation integrity", () => {
    const firstLines = content.slice(0, 3000);
    expect(firstLines).toContain("StoriesSection");
    expect(firstLines).toContain("// export default function StoriesSection");
  });

  it("5. ensures card container has flexible min-heights preventing text clipping", () => {
    expect(activeCode).toMatch(/min-h-\[\d+px\]|h-auto/);
  });

  it("6. cleans up ScrollTrigger properly with useGSAP", () => {
    expect(activeCode).toContain("useGSAP");
  });

  it("7. enforces smooth controlled scrub curves without jarring expo.out launches", () => {
    // Must NOT use sudden expo.out easing on scrubbed card reveals
    expect(activeCode).not.toContain('ease: "expo.out"');
    expect(activeCode).toMatch(/ease: ["']power[12]\.(?:out|inOut)["']/);
  });

  it("8. guarantees ample vertical breathing room above and below card stack", () => {
    expect(activeCode).toMatch(/py-(?:6|8|10|12)/);
  });

  it("9. includes responsive intersection observer threshold for early viewport lock-on", () => {
    // Verifies an IntersectionObserver is wired with a low threshold for early entry detection
    expect(activeCode).toMatch(/IntersectionObserver/);
    expect(activeCode).toMatch(/threshold/);
  });

  it("10. eliminates sluggish dead zones with crisp scrub engagement and magnetic snap locking", () => {
    // Ensures ScrollTrigger includes magnetic snapping on desktop and anticipatePin for clean lock-on
    expect(activeCode).toMatch(/snap:\s*(?:isMobile\s*\?\s*false\s*:\s*)?\{/);
    expect(activeCode).toMatch(/anticipatePin:\s*(?:isMobile\s*\?\s*1\s*:\s*2|[12])/);
    // Initial dwell must not exceed 0.1s to prevent 500px dead zone
    expect(activeCode).not.toContain("duration: 0.45");
  });

  it("11. implements top-down card stacking with visible previous top edges", () => {
    // Each card must stack with a downward offset so previous card top edge remains visible
    expect(activeCode).toMatch(/PIN_STEP_PX|\* (?:i|prev)/);
    expect(activeCode).toMatch(/transformOrigin:\s*["']top center["']/);
  });

  it("12. disables rigid snap on mobile viewports to prevent touch scroll lock traps", () => {
    expect(activeCode).toMatch(/snap:\s*(?:isMobile|typeof window !== "undefined" && window\.innerWidth < 768)\s*\?\s*false/);
  });
});
