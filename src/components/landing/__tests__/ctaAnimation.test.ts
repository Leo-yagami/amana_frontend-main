import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

describe("CTABand1 Awwwards Living Horizon Redesign", () => {
  const filePath = path.resolve(
    __dirname,
    "../../../../amana_frontend-main/src/components/landing/CTABand1.tsx"
  );
  const altFilePath = path.resolve(__dirname, "../CTABand1.tsx");
  const targetFile = fs.existsSync(filePath) ? filePath : altFilePath;
  const content = fs.readFileSync(targetFile, "utf-8");

  const activeCodeStart = content.lastIndexOf("export const CaringHandsArt");
  const activeCode = activeCodeStart !== -1 ? content.slice(activeCodeStart) : content.slice(content.lastIndexOf("export default function CTABand"));

  it("1. includes accessible prefers-reduced-motion protection", () => {
    expect(activeCode).toMatch(/prefers-reduced-motion/);
  });

  it("2. implements magnetic button physics using gsap.quickTo or pointer coordinates", () => {
    expect(activeCode).toMatch(/quickTo|onPointerMove|handlePointerMove/);
  });

  it("3. provides tactile physical press response (active:scale-[0.96] or active:scale-95)", () => {
    expect(activeCode).toMatch(/active:scale-\[0\.9[5-8]\]|active:scale-95/);
  });

  it("4. features Awwwards monumental typography with italic serif resonance styling", () => {
    expect(activeCode).toMatch(/font-serif|italic/);
    expect(activeCode).toMatch(/resonance|echo|Pledge|Make a Difference/i);
  });

  it("5. renders the living aurora horizon layer with reactive pointer tracking", () => {
    expect(activeCode).toMatch(/aurora|radial-gradient/i);
  });

  it("6. preserves historical commented code at top for documentation integrity", () => {
    const headerLines = content.slice(0, 1000);
    expect(headerLines).toContain("// export default function CTABand()");
    expect(headerLines).toContain("// import { useRef } from \"react\";");
  });

  it("7. features transparency micro-dock proof points", () => {
    expect(activeCode).toMatch(/0%|Addis Ababa|Stewardship|Direct|Ledger/i);
  });

  it("8. implements bespoke cause-aligned art totems and removes overused ClayVesselSVG and HighlandSunSVG", () => {
    // Must NOT contain overused legacy SVGs
    expect(activeCode).not.toContain("ClayVesselSVG");
    expect(activeCode).not.toContain("HighlandSunSVG");
    // Must feature the two cause-aligned art totems: Caring Hands and Highland Dawn
    expect(activeCode).toMatch(/CaringHandsArt|caring-hands/i);
    expect(activeCode).toMatch(/HighlandDawnArt|highland-dawn/i);
    // Must source art from external URLs (not handcrafted SVG illustration paths)
    expect(activeCode).toMatch(/SOURCED_ART_HANDS|wikimedia|unsplash/i);
    expect(activeCode).toMatch(/SOURCED_ART_DAWN|wikimedia|unsplash/i);
    expect(activeCode).toContain("<img");
  });

  it("9. features an Awwwards-caliber kinetic entrance animation with 3D word roll-up and floating totems", () => {
    // Must feature 3D word roll-up with overflow masks and kinetic timeline
    expect(activeCode).toMatch(/rotateX|word-wrap|overflow-hidden/);
    expect(activeCode).toMatch(/timeline|tl|stagger/i);
  });

  it("10. matches section color palette (emerald & golden amber) with seamless atmospheric aura blending", () => {
    // Must feature glowing emerald and warm golden amber gradients
    expect(activeCode).toMatch(/emerald/i);
    expect(activeCode).toMatch(/amber/i);
    // Must use feathered radial glow and filters for seamless void integration
    expect(activeCode).toMatch(/radial-gradient|blur/);
  });

  it("11. decouples floating levitation from pointer parallax using nested inner ref containers to prevent GSAP collision", () => {
    // Must use dedicated inner container refs for continuous levitation
    expect(activeCode).toMatch(/leftTotemInnerRef/);
    expect(activeCode).toMatch(/rightTotemInnerRef/);
    // levitation loop must target inner refs, not outer quickTo target
    expect(activeCode).toMatch(/gsap\.to\(leftTotemInnerRef\.current/);
    expect(activeCode).toMatch(/gsap\.to\(rightTotemInnerRef\.current/);
  });

  it("12. eliminates hard knife-edge clipping by avoiding negative top/bottom offsets and ensuring safe feathering", () => {
    // Must NOT push totems outside parent overflow-hidden with negative top or bottom
    expect(activeCode).not.toMatch(/-top-(?:1[0-6]|[4-8])/);
    expect(activeCode).not.toMatch(/-bottom-(?:1[0-6]|[4-8])/);
    // Feathered mask must fade to transparent within safe bounds
    expect(activeCode).toMatch(/transparent (?:6[5-9]|7[0-2])%/);
  });
});
