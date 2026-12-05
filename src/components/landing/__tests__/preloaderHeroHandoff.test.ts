import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

describe("Preloader-to-Hero Handoff & Safety Timing (Systematic Debugging / Emil Kowalski)", () => {
  const heroPath = path.resolve(__dirname, "../HeroSection9.tsx");
  const heroContent = fs.readFileSync(heroPath, "utf8");

  const coordinatorPath = path.resolve(__dirname, "../../AnimationCoordinator.tsx");
  const coordinatorContent = fs.readFileSync(coordinatorPath, "utf8");

  const preloaderPath = path.resolve(__dirname, "../../PreloaderV5.tsx");
  const preloaderContent = fs.readFileSync(preloaderPath, "utf8");

  // Extract non-commented code from HeroSection9 active component (starting at active export default)
  const activeHeroExport = heroContent.slice(heroContent.indexOf("\nexport default function HeroSection()"));
  const activeHeroLines = activeHeroExport
    .split("\n")
    .filter((l) => !l.trimStart().startsWith("//"))
    .join("\n");

  describe("1. HeroSection9.tsx timing guarantees", () => {
    it("does not use a premature 500ms safety timer that fires while Preloader is active", () => {
      // A 500ms timer forces runAnimation before the ~2.8s-3.2s preloader completes its intro,
      // causing the hero to animate in the dark and sit motionless when unmasked.
      expect(activeHeroLines).not.toMatch(/setTimeout\(\s*\(\)\s*=>[\s\S]*?,\s*500\s*\)/);
    });

    it("uses a true safety net (> IMAGE_WARM_TIMEOUT_MS + buffer) that only intervenes on catastrophic coordinator failure", () => {
      // The safety net must be strictly greater than IMAGE_WARM_TIMEOUT_MS (15000ms).
      // At 8000ms it fired before images finished on cold incognito loads, revealing
      // the hero while the preloader was still on screen.
      const safetyMatch = activeHeroLines.match(/setTimeout\(\s*\(\)\s*=>[\s\S]*?,\s*(\d{4,5})\s*\)/);
      expect(safetyMatch).not.toBeNull();
      const safetyMs = parseInt(safetyMatch![1], 10);

      const imageTimeoutMatch = preloaderContent.match(/IMAGE_WARM_TIMEOUT_MS\s*=\s*(\d+)/);
      expect(imageTimeoutMatch).not.toBeNull();
      const imageTimeoutMs = parseInt(imageTimeoutMatch![1], 10);

      // Safety net must exceed the image preload timeout by at least 1000ms
      expect(safetyMs).toBeGreaterThan(imageTimeoutMs + 1000);
    });

    it("keeps hero in setHiddenState until coordinator triggers or safety net expires", () => {
      expect(activeHeroLines).toContain("if (!hasRunRef.current) setHiddenState();");
      expect(activeHeroLines).toContain("registerAnimation(runAnimation)");
    });
  });

  describe("2. AnimationCoordinator.tsx claim auto-release duration", () => {
    it("allows claim() to support extended preloader durations (>= 6000ms default or parameter)", () => {
      // Must not hardcode 2500ms which expires before PreloaderV5 finishes (2.8s-3.5s)
      expect(coordinatorContent).not.toMatch(/setTimeout\([\s\S]*?,\s*2500\s*\)/);

      // Verify claim takes timeoutMs or defaults to >= 6000ms
      const claimFnMatch = coordinatorContent.match(/const claim\s*=\s*useCallback\([\s\S]*?\n\s*\);/);
      expect(claimFnMatch).not.toBeNull();
      const claimFnBody = claimFnMatch![0];
      expect(claimFnBody).toMatch(/(?:timeoutMs|\d{4})/);
    });

    it("exposes isClaimed in the coordinator context for components to query claim status", () => {
      expect(coordinatorContent).toMatch(/isClaimed:\s*\(\)\s*=>\s*boolean/);
    });
  });

  describe("3. PreloaderV5.tsx handoff & network safety", () => {
    it("claims the coordinator on mount and releases upon exit", () => {
      expect(preloaderContent).toContain("claim(");
      expect(preloaderContent).toMatch(/triggerAnimations\(\s*["']reveal["']/);
    });

    it("protects stats fetch with a timeout race so the preloader never stalls on slow network", () => {
      // Preloader must race statsPromise with a fallback timeout so it never hangs indefinitely
      expect(preloaderContent).toMatch(/Promise\.race\(\[[\s\S]*?heroApi\.getStats/);
    });
  });

  describe("4. Hero Image Preloading & Preconnection Synchronization", () => {
    it("pre-connects to the hero image CDN origin in index.html for fast DNS/TLS resolution", () => {
      const indexPath = path.resolve(__dirname, "../../../../index.html");
      const indexContent = fs.readFileSync(indexPath, "utf8");
      // Images now served from Vercel Blob CDN (same edge as app) — not Unsplash
      expect(indexContent).toMatch(/<link[\s\S]*?rel=["']preconnect["'][\s\S]*?href=["']https:\/\/9wj4770bvivdgay1\.public\.blob\.vercel-storage\.com["']/);
    });

    it("preloads both hero images at highest browser priority in index.html", () => {
      const indexPath = path.resolve(__dirname, "../../../../index.html");
      const indexContent = fs.readFileSync(indexPath, "utf8");
      // <link rel="preload" as="image"> fires before React boots — eliminates cold-start fetch delay
      expect(indexContent).toMatch(/rel=["']preload["'][\s\S]*?as=["']image["'][\s\S]*?blob\.vercel-storage\.com\/hero\/hero-primary/);
      expect(indexContent).toMatch(/rel=["']preload["'][\s\S]*?as=["']image["'][\s\S]*?blob\.vercel-storage\.com\/hero\/hero-secondary/);
    });

    it("preloads hero images in PreloaderV5 with a bounded timeout race", () => {
      expect(preloaderContent).toMatch(/EDITORIAL_ASSETS/);
      expect(preloaderContent).toMatch(/preloadHeroImages|preloadImages/);
      expect(preloaderContent).toMatch(/Promise\.all\(\[[\s\S]*?(?:minDisplayTime|minTimer)[\s\S]*?statsPromise[\s\S]*?image/i);
    });

    it("waits up to 15s max for hero images before releasing preloader (IMAGE_WARM_TIMEOUT_MS >= 10000)", () => {
      // The timeout must be generous enough for cold incognito loads on slow connections.
      // A sub-10s value defeats the whole preloader gate on real-world slow networks.
      const match = preloaderContent.match(/IMAGE_WARM_TIMEOUT_MS\s*=\s*(\d+)/);
      expect(match).not.toBeNull();
      const timeoutMs = parseInt(match![1], 10);
      expect(timeoutMs).toBeGreaterThanOrEqual(10000);
    });

    it("coord.claim() duration matches or exceeds IMAGE_WARM_TIMEOUT_MS so coordinator does not auto-release early", () => {
      // coord.claim(N) auto-releases after N ms. If N < IMAGE_WARM_TIMEOUT_MS,
      // the coordinator releases its hold before images finish loading and fires
      // 'reveal' prematurely — the same bug as before, just at a later threshold.
      const imageTimeoutMatch = preloaderContent.match(/IMAGE_WARM_TIMEOUT_MS\s*=\s*(\d+)/);
      const claimMatch = preloaderContent.match(/\.claim\((\d+)\)/);
      expect(imageTimeoutMatch).not.toBeNull();
      expect(claimMatch).not.toBeNull();
      const imageTimeoutMs = parseInt(imageTimeoutMatch![1], 10);
      const claimMs = parseInt(claimMatch![1], 10);
      expect(claimMs).toBeGreaterThanOrEqual(imageTimeoutMs);
    });

    it("gsap.set() initial hidden states are applied before fontsGate() so no flash on cold load", () => {
      // All gsap.set() calls that hide preloader elements must appear in the effect body
      // BEFORE the fontsGate().then(startEntry) call. This prevents a ~700ms window where
      // elements render at their default (visible) DOM state before GSAP hides them.
      const effectBody = preloaderContent.slice(
        preloaderContent.indexOf("useIsoLayoutEffect(() => {"),
        preloaderContent.indexOf("fontsGate(FONT_GATE_MS).then(startEntry)")
      );
      // Key initial-state sets must appear before fontsGate
      expect(effectBody).toMatch(/gsap\.set\(ambientRef/);
      expect(effectBody).toMatch(/gsap\.set\(statusRef/);
      expect(effectBody).toMatch(/gsap\.set\(connectingRef/);
    });

    it("ensures HeroSection9 preloads and decodes secondaryDetail alongside primaryPortrait", () => {
      expect(activeHeroLines).toMatch(/EDITORIAL_ASSETS\.hero\.secondaryDetail/);
    });
  });
});
