import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

describe("Navbar animation integrity and layout (TDD)", () => {
  const filePath = path.resolve(__dirname, "../Navbar.tsx");
  const content = fs.readFileSync(filePath, "utf8");

  const liveMarker = "const Navbar = () => {";
  const lines = content.split("\n");
  let liveStartLine = -1;
  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trimStart();
    if (!trimmed.startsWith("//") && trimmed.startsWith(liveMarker)) {
      liveStartLine = i;
      break;
    }
  }

  if (liveStartLine === -1) {
    throw new Error("Could not find live Navbar component in file");
  }

  const exportMarker = "\nexport default Navbar;";
  const fromLive = lines.slice(liveStartLine).join("\n");
  const exportIdx = fromLive.indexOf(exportMarker);
  const liveContent = exportIdx >= 0 ? fromLive.slice(0, exportIdx) : fromLive;

  it("has no transition-all in live code", () => {
    const matches = [...liveContent.matchAll(/transition-all/g)];
    expect(matches.length, `Found ${matches.length} transition-all occurrences in live Navbar code`).toBe(0);
  });

  it("does not animate h-0/h-44 height classes (use scaleY instead)", () => {
    const h0 = [...liveContent.matchAll(/\bh-0\b/g)];
    const h44 = [...liveContent.matchAll(/\bh-44\b/g)];
    expect(h0.length + h44.length, "Found h-0 or h-44 height animation classes — use scaleY instead").toBe(0);
  });

  it("does not animate max-h-0/max-h-20 (use opacity+translateY instead)", () => {
    const maxHeightAnim = [...liveContent.matchAll(/max-h-0|max-h-20/g)];
    expect(maxHeightAnim.length, "Found max-h animation — use opacity+translateY instead").toBe(0);
  });

  it("does not animate width via inline style binding", () => {
    const widthStyle = liveContent.match(/width:\s*isOpen\s*\?/);
    expect(widthStyle, "Found inline width animation (use scaleX transform instead)").toBeNull();
  });

  it("uses prefers-reduced-motion guard in GSAP animation block", () => {
    expect(liveContent, "Missing prefers-reduced-motion guard").toContain("prefers-reduced-motion");
  });

  it("uses force3D on GSAP tweens for GPU promotion", () => {
    expect(liveContent, "Missing force3D on GSAP tween").toContain("force3D");
  });

  it("does not use bare built-in ease-out on transform transitions", () => {
    const weakEaseMatches = [...liveContent.matchAll(/transition-transform[^"'`]*\bease-out\b(?!\s*\[)/g)];
    expect(weakEaseMatches.length, "Found weak built-in ease-out on a transform transition — use cubic-bezier").toBe(0);
  });

  it("does not use sluggish round polygon in clipPath tween (causes CPU rasterization)", () => {
    const hasRoundClip = liveContent.match(/clipPath:[^}]*\bround\b/);
    expect(hasRoundClip, "Found expensive 'round' inside clipPath tween — move radius to CSS").toBeNull();
  });

  it("does not use sluggish expo.inOut for sheet reveal entrance", () => {
    const hasExpoInOut = liveContent.match(/clipPath:[^}]*ease:\s*["']expo\.inOut["']/);
    expect(hasExpoInOut, "Found expo.inOut on sheet reveal — use fast-start ease-out like power3.out").toBeNull();
  });

  it("uses asymmetrical exit timing via timeScale for snappy dismissal", () => {
    expect(liveContent, "Missing timeScale acceleration on menu exit").toContain("timeScale");
  });

  it("fits at the top of the page and uses compact tailored height", () => {
    // Fits at top of page (isNavVisible true on top / currentY <= 30)
    expect(liveContent, "Navbar should be visible at top of page").toContain("currentY <= 30");
    // Compact height: reduced from h-[4.5rem] to h-14 sm:h-[3.75rem]
    expect(liveContent, "Navbar height should be compact (h-[3.75rem])").toContain("sm:h-[3.75rem]");
  });

  it("deactivates backdrop and curtain sheet from compositor when closed (visibility/invisible guard)", () => {
    // When menu is closed, sheet and backdrop must be marked invisible/visibility:hidden
    // so browser compositor completely skips multi-pass backdrop-blur on every scroll frame
    const hasBackdropInvisible = liveContent.includes("isOpen ? \"pointer-events-auto opacity-100\" : \"pointer-events-none opacity-0 invisible\"") ||
      liveContent.includes("isOpen ? \"pointer-events-auto visible\" : \"pointer-events-none invisible\"") ||
      liveContent.includes("invisible");
    expect(hasBackdropInvisible, "Backdrop or sheet should be marked invisible when menu is closed to eliminate phantom GPU blur passes").toBe(true);
  });

  it("does not use nested backdrop-blur on the menu trigger button", () => {
    // Menu trigger button should not have backdrop-blur when already inside a glassmorphic header
    const buttonWithBlur = liveContent.match(/<button[^>]*backdrop-blur/);
    expect(buttonWithBlur, "Found nested backdrop-blur on menu button — causes compositor pipeline stalls").toBeNull();
  });

  it("uses hardware promotion translateZ for isolated glassmorphic backdrop layer", () => {
    // Hardware accelerated glassmorphic layer
    const hasHardwarePromo = liveContent.includes("translateZ(0)") || liveContent.includes("translate3d") || liveContent.includes("transform-gpu");
    expect(hasHardwarePromo, "Navbar glass backdrop should use GPU promotion (translateZ(0) or transform-gpu)").toBe(true);
  });

  it("does not swap blur kernel radii on scroll (keeps blur stable, transitions opacity)", () => {
    // Toggling backdrop-blur-sm vs backdrop-blur-xl during scroll forces GPU shader recompilation
    const swapsBlurKernel = liveContent.includes("backdrop-blur-xl") && liveContent.includes("backdrop-blur-sm");
    expect(swapsBlurKernel, "Navbar should not dynamically toggle between backdrop-blur-sm and backdrop-blur-xl on scroll").toBe(false);
  });
});
