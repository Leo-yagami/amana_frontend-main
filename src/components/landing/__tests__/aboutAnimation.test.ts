import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

describe("AboutSection1 animation integrity, polish, and performance (TDD)", () => {
  const filePath = path.resolve(__dirname, "../AboutSection1.tsx");
  const content = fs.readFileSync(filePath, "utf8");

  // Extract ONLY live code (starting from first non-comment import)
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
    throw new Error("Could not find live AboutSection code in file");
  }

  const liveContent = lines.slice(liveStartLine).join("\n");

  it("has no layout-triggering transition-all in live code", () => {
    const matches = [...liveContent.matchAll(/transition-all/g)];
    expect(matches.length, `Found ${matches.length} transition-all occurrences in live AboutSection code`).toBe(0);
  });

  it("does not animate rounded clipPath polygon in GSAP (causes expensive CPU rasterization)", () => {
    const hasRoundClip = liveContent.match(/clipPath:[^}]*\bround\b/);
    expect(hasRoundClip, "Found expensive 'round' inside clipPath tween — move radius to CSS").toBeNull();
  });

  it("clears clipPath on portrait entrance completion to eliminate edge aliasing", () => {
    expect(liveContent, "Portrait GSAP tween must clear clipPath after entrance completes").toContain('clearProps: "clipPath"');
  });

  it("uses smooth inertial scrub and force3D on scroll parallax", () => {
    expect(liveContent, "Missing force3D on portrait parallax image").toMatch(/portraitImgRef[\s\S]*?force3D:\s*true/);
    expect(liveContent, "Parallax should use inertial scrub: 1").toMatch(/portraitImgRef[\s\S]*?scrub:\s*1/);
  });

  it("supports prefers-reduced-motion in entrance choreography", () => {
    expect(liveContent, "Missing prefers-reduced-motion guard in AboutSection").toContain("prefers-reduced-motion");
  });

  it("initial stat counters avoid FOUC flash by starting at 0 before count-up", () => {
    // Initial HTML should be 0+ / 0 (not 180+ / 12) so user doesn't see a snap back to 0 when scroll triggered
    expect(liveContent, "stat1Ref element should initialize to 0+ to prevent FOUC").toMatch(/ref=\{stat1Ref\}[^>]*>\s*0\+/);
    expect(liveContent, "stat2Ref element should initialize to 0 to prevent FOUC").toMatch(/ref=\{stat2Ref\}[^>]*>\s*0/);
  });

  it("removes imperceptible backdrop-blur on 95%+ opaque quote plate to save GPU framebuffer readbacks", () => {
    const quoteWithBlur = liveContent.match(/ref=\{quotePlateRef\}[^>]*?backdrop-blur/);
    expect(quoteWithBlur, "Found backdrop-blur on quotePlateRef which forces redundant framebuffer readbacks").toBeNull();
  });

  it("does not mount duplicate EditorialFilmFilter to prevent duplicate SVG filter IDs", () => {
    const hasDuplicateFilter = liveContent.match(/<EditorialFilmFilter\s*\/>/);
    expect(hasDuplicateFilter, "Found duplicate EditorialFilmFilter causing duplicate SVG IDs in DOM").toBeNull();
  });
});
