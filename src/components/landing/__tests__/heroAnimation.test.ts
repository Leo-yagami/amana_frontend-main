import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

describe("HeroSection9 animation integrity, polish, and bug fixes (TDD)", () => {
  const filePath = path.resolve(__dirname, "../HeroSection9.tsx");
  const content = fs.readFileSync(filePath, "utf8");

  // Extract ONLY the active code block (from first non-comment import to export default function HeroSection body end)
  const lines = content.split(/\r?\n/);
  let liveStartLine = -1;
  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trimStart();
    if (!trimmed.startsWith("//") && !trimmed.startsWith("/*") && trimmed.startsWith("import React")) {
      liveStartLine = i;
      break;
    }
  }

  if (liveStartLine === -1) {
    throw new Error("Could not find live HeroSection code in file");
  }

  // Find where active code ends (before trailing comment block)
  let liveEndLine = lines.length;
  for (let i = liveStartLine + 50; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (trimmed.startsWith("// import React") || trimmed.startsWith("// export default")) {
      liveEndLine = i;
      break;
    }
  }

  const liveLines = lines.slice(liveStartLine, liveEndLine);
  const liveContent = liveLines.join("\n");

  it("has no transition-all in live code", () => {
    const matches = [...liveContent.matchAll(/transition-all/g)];
    expect(matches.length, `Found ${matches.length} transition-all occurrences in live HeroSection code`).toBe(0);
  });

  it("does not animate rounded clipPath polygon in GSAP (causes expensive CPU rasterization)", () => {
    const hasRoundClip = liveContent.match(/clipPath:[^}]*\bround\b/);
    expect(hasRoundClip, "Found expensive 'round' inside clipPath tween — move radius to CSS").toBeNull();
  });

  it("stat cell accent line uses transform scale-x instead of layout-triggering width transition", () => {
    const widthHover = liveContent.match(/group-hover:w-full/);
    expect(widthHover, "Found group-hover:w-full which triggers layout — use transform scale-x instead").toBeNull();
    expect(liveContent, "Stat cell accent line should use scale-x-[0.16] to group-hover:scale-x-100").toContain("scale-x-[0.16]");
  });

  it("interactive CTA buttons include tactile active scale feedback", () => {
    expect(liveContent, "Missing active scale feedback on CTA buttons").toContain("active:scale-");
  });

  it("supports prefers-reduced-motion in entrance choreography", () => {
    expect(liveContent, "Missing prefers-reduced-motion guard in HeroSection entrance").toContain("prefers-reduced-motion");
  });

  it("uses smooth inertial scrub and force3D on scroll parallax", () => {
    expect(liveContent, "Missing force3D on primary parallax image").toMatch(/force3D:\s*true/);
    expect(liveContent, "Parallax should use inertial scrub: 1 on both arch and polaroid").toMatch(/primaryImgRef\.current[\s\S]*?scrub:\s*1/);
  });

  it("continuous spinning SVGs include motion-reduce guard", () => {
    expect(liveContent, "Continuous spinning seal should have motion-reduce:animate-none").toContain("motion-reduce:animate-none");
  });

  it("prevents descender clipping in MaskedWords (provides vertical clearance for italic 'y')", () => {
    const hasSmallPadding = liveContent.match(/pb-1\s+-mb-1/);
    expect(hasSmallPadding, "Found pb-1 -mb-1 in MaskedWords which cuts off descenders of 'y'").toBeNull();
  });

  it("HandBrushedUnderline includes preserveAspectRatio='none' so doodle reaches the end of the word", () => {
    expect(liveContent, "HandBrushedUnderline must have preserveAspectRatio='none' to stretch full width").toContain('preserveAspectRatio="none"');
  });

  it("decouples polaroid scroll parallax to prevent downward glitch on scroll start", () => {
    const scrollsDirectPolaroidRef = liveContent.match(/gsap\.to\(\s*polaroidRef\.current\s*,\s*\{[^}]*scrollTrigger/);
    expect(scrollsDirectPolaroidRef, "ScrollTrigger directly targets polaroidRef.current, causing downward glitch on scroll").toBeNull();
  });

  it("arch entrance clears clipPath on completion to eliminate edge aliasing", () => {
    expect(liveContent, "Arch GSAP tween must clear clipPath after entrance completes").toContain('clearProps: "clipPath"');
  });

  it("rotating seal SVG uses geometricPrecision to eliminate vector aliasing during spin", () => {
    expect(liveContent, "Rotating seal SVG should specify shapeRendering and textRendering geometricPrecision").toContain('shapeRendering="geometricPrecision"');
  });

  // ── New Tests for Viewport Fit & Seal Single-SVG Architecture ──

  it("unifies rotating seal and center star in a single SVG to eliminate FOUC crosshair artifact", () => {
    // The previous implementation used an absolute child SVG without fixed width/height which expanded to 100% on load
    // The star must now be an inner path/group inside the main SVG
    const hasNestedSeparateStarSvg = liveContent.match(/DirectArrivalSeal[\s\S]*?viewBox="0 0 140 140"[\s\S]*?viewBox="0 0 32 32"/);
    expect(hasNestedSeparateStarSvg, "Found separate nested star SVG causing flash of unstyled full-size crosshair on load").toBeNull();
  });

  it("HeroSection is constrained to viewport height (h-svh or max-h-svh)", () => {
    // Must be constrained to viewport height so all content and ticker tape fit on load
    expect(liveContent, "Hero section must use h-svh or max-h-svh to fit inside viewport").toMatch(/h-svh/);
  });

  // ── Proportional Visual Hierarchy & Perspective Tests (Emil Kowalski) ──

  it("rotating seal is enlarged and positioned to touch top-left shoulder of arch frame", () => {
    expect(liveContent, "Seal should be enlarged (w-24 sm:w-28) touching arch top-left").toMatch(/ref=\{sealRef\}[\s\S]*?w-24\s+h-24\s+sm:w-28\s+sm:h-28/);
    expect(liveContent, "Seal should be positioned at top-left shoulder (-top-6 sm:-top-7 and -left-4 sm:-left-6)").toMatch(/ref=\{sealRef\}[\s\S]*?-top-[67][\s\S]*?-left-[467]/);
  });

  it("restores right arch curved border radius to rounded-t-[160px] from user specification", () => {
    expect(liveContent, "Arch container should have rounded-t-[160px] rounded-b-2xl").toMatch(/rounded-t-\[160px\]\s+rounded-b-2xl/);
  });

  it("polaroid card and fund progress card share matched visual hierarchy dimensions scaled down as accents", () => {
    // Both satellite cards flanking the arch must share visually proportional hierarchy and be scaled down
    expect(liveContent, "Polaroid and voucher cards should be balanced in width hierarchy").toMatch(/ref=\{voucherCardRef\}[\s\S]*?w-48\s+sm:w-52\s+xl:w-56/);
  });

  it("DirectArrivalSeal SVG does not hardcode fixed pixel dimensions that override responsive container", () => {
    const sealSvgDefinition = liveContent.match(/DirectArrivalSeal[\s\S]*?<svg[\s\S]*?>/);
    expect(sealSvgDefinition?.[0], "DirectArrivalSeal SVG must not hardcode width='140' or height='140'").not.toMatch(/width="140"/);
  });

  // ── Sizing Scale-Up & Live Data Fetching (TDD) ──

  it("scales up right side arch and container to fill empty hero space proportionally", () => {
    expect(liveContent, "Right side arch should have max-h-[min(68vh,620px)] and container up to 600px").toMatch(/max-h-\[min\(68vh,620px\)\]/);
  });

  it("always fetches live stats on mount without being blocked by hasSeenBefore or stale cache", () => {
    // The previous implementation had `if (hasSeenBefore && cached) return;` which prevented live database stats from loading
    expect(liveContent, "Hero fetch should not be blocked by hasSeenBefore check").not.toContain("hasSeenBefore && cached");
  });

  it("disables expensive SVG colorMatrix filter on hero arch image to preserve 60fps GPU performance", () => {
    expect(liveContent, "Hero arch image should set enableFilmGrade={false} to bypass CPU feColorMatrix filter").toMatch(/ref=\{primaryImgRef\}[\s\S]*?enableFilmGrade=\{false\}/);
  });

  // ── Typography, Descender Clearance, Doodle Separation & Ticker (TDD) ──

  it("positions HandBrushedUnderline and lines 2 & 3 matching user reference screenshot", () => {
    // Underline anchored at -bottom-2 sm:-bottom-3 hugging 'actually'
    expect(liveContent, "HandBrushedUnderline should use reference positioning -bottom-2 sm:-bottom-3").toMatch(/HandBrushedUnderline[\s\S]*?-bottom-2\s+sm:-bottom-3/);
    // Line 2 and Line 3 margins matching user reference
    expect(liveContent, "Line 2 should have my-1 sm:my-1.5").toMatch(/block my-1(?:\.5)? sm:my-1(?:\.5)?/);
  });

  it("MaskedWords container gives bottom clearance to prevent descender clipping", () => {
    expect(liveContent, "MaskedWords root span should have bottom clearance pb-4 or pb-3").toMatch(/inline-flex flex-wrap gap-x-\[0\.28em\] overflow-hidden pb-[34]/);
  });

  it("ticker items preserve exact Amharic glyph design and typography from user reference", () => {
    expect(liveContent, "TICKER_ITEMS should include Amharic glyph array from user reference").toMatch(/const glyphs = \["ቤተሰቦች", "ምሕረት", "ተስፋ", "ሰላም", "ፍቅር", "አሚን"\];/);
    expect(liveContent, "Ticker JSX should render isAmharicGlyph italic styling").toContain("isAmharicGlyph");
  });

  it("pushes stats counter grid down slightly from CTA buttons for balanced vertical rhythm", () => {
    expect(liveContent, "statsGridRef should have top margin (mt-3 sm:mt-5 or mt-4 sm:mt-6)").toMatch(/ref=\{statsGridRef\}[\s\S]*?grid grid-cols-3 gap-3\.5 sm:gap-6 max-w-lg mt-[3456]/);
  });

  it("optimizes load/reload choreography with responsive entrance speeds (no dead delay)", () => {
    // Direct load / reload must not impose 150ms dead delays
    expect(liveContent, "Direct load / reload choreography should have snappy start").toMatch(/baseDelay = isReveal \? 0\.05 : 0\.0[12]/);
  });
});
