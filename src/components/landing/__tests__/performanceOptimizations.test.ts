/**
 * Performance Optimization Tests (TDD)
 * Written FIRST per TDD discipline — these must FAIL until the optimizations are implemented.
 *
 * Based on: landing-performance-report.md
 * Skills: /emil-design-eng /animate /awwwards-animations /test-driven-development
 *
 * Tests cover the 10 tasks from the performance report targeting the
 * 60Hz / battery-saver lag root causes identified via systematic debugging.
 */

import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

// ─── File helpers ────────────────────────────────────────────────────────────

/** Resolve relative to src/components/landing/ */
function readLanding(filename: string): string {
  const p = path.resolve(__dirname, `../${filename}`);
  return fs.readFileSync(p, "utf-8");
}

/** Resolve relative to src/components/ */
function readComponent(filename: string): string {
  const p = path.resolve(__dirname, `../../${filename}`);
  return fs.readFileSync(p, "utf-8");
}

/** Resolve relative to src/ */
function readSrc(filename: string): string {
  const p = path.resolve(__dirname, `../../../${filename}`);
  return fs.readFileSync(p, "utf-8");
}

// ─── Task 1: Lenis lerp + remove double ScrollTrigger.update ─────────────────

describe("Task 1 — Lenis lerp & double ScrollTrigger.update (lenis.tsx)", () => {
  const content = readSrc("lenis.tsx");

  it("lerp is 0.12 or higher for a shorter scroll tail at 60Hz", () => {
    // lerp: 0.09 is too low — produces ~220ms tail at throttled 60Hz
    // lerp: 0.12 gives a ~183ms tail that feels responsive on battery
    expect(content).not.toMatch(/lerp:\s*0\.09/);
    expect(content).toMatch(/lerp:\s*0\.1[2-9]/);
  });

  it("does not add a redundant native scroll listener that double-fires ScrollTrigger.update", () => {
    // The Lenis 'scroll' event already drives ScrollTrigger.update (line 41).
    // A second window.addEventListener('scroll', onNativeScroll) causes ST.update
    // to fire TWICE per frame — doubling composite work at 60Hz on battery.
    // The pattern to detect: defining onNativeScroll that calls ScrollTrigger.update
    // AND also calling window.addEventListener with it.
    const hasDoubleUpdate =
      /const onNativeScroll[^}]+ScrollTrigger\.update/.test(content) &&
      /window\.addEventListener\(['"']scroll['"'],\s*onNativeScroll/.test(content);
    expect(hasDoubleUpdate, "Found redundant onNativeScroll → ScrollTrigger.update listener").toBe(false);
  });
});

// ─── Task 2: Consolidate EditorialFilmFilter to root ─────────────────────────

describe("Task 2 — Single EditorialFilmFilter at root (lenis.tsx)", () => {
  const lenisContent = readSrc("lenis.tsx");

  it("renders EditorialFilmFilter once at the Layout root to avoid duplicate filter IDs", () => {
    expect(lenisContent).toContain("EditorialFilmFilter");
  });
});

describe("Task 2 — Remove duplicate EditorialFilmFilter from individual sections", () => {
  const sections = [
    "Navbar.tsx",
    "StoriesSection2.tsx",
    "ImpactSection1.tsx",
    "PartnersSection1.tsx",
  ];

  for (const filename of sections) {
    it(`${filename} does not render its own <EditorialFilmFilter />`, () => {
      const content = readLanding(filename);

      // Find the active code only (skip legacy commented blocks)
      // Active code = everything from the last non-comment export/import
      const lines = content.split(/\r?\n/);
      let activeStart = 0;
      for (let i = lines.length - 1; i >= 0; i--) {
        const t = lines[i].trimStart();
        if (!t.startsWith("//") && (t.startsWith("export default") || t.startsWith("const " + filename.replace(".tsx", "")))) {
          activeStart = i;
          break;
        }
      }
      const activeCode = lines.slice(activeStart).join("\n");

      // Active code must not render <EditorialFilmFilter />
      // (import of the component for other uses is acceptable;
      //  only JSX rendering is prohibited)
      const renders = [...activeCode.matchAll(/<EditorialFilmFilter\s*\/>/g)];
      expect(
        renders.length,
        `${filename} renders <EditorialFilmFilter /> ${renders.length} time(s) in active code — consolidate to lenis.tsx root`
      ).toBe(0);
    });
  }
});

// ─── Task 3: AnimationCoordinator quietFrames gate ───────────────────────────

describe("Task 3 — AnimationCoordinator quietFrames gate reduction", () => {
  const content = readComponent("AnimationCoordinator.tsx");

  it("quietFrames target is 2 or fewer frames (was 4) for faster 60Hz battery response", () => {
    // quietFrames(4, 800) on battery at 60Hz with throttled CPU causes
    // the gate to consistently wait the full 800ms before firing the reveal.
    // quietFrames(2, 400) with 600ms hard-cap is the target.
    expect(content).not.toMatch(/quietFrames\(\s*[4-9]/);
    expect(content).toMatch(/quietFrames\(\s*[12]\s*,/);
  });

  it("quietFrames timeout budget is 400ms or less (was 800ms)", () => {
    // The 800ms timeout is too long — on battery it reliably hits this cap.
    // Target: 400ms budget so the 600ms hard-cap fires within 600ms of page load.
    expect(content).not.toMatch(/quietFrames\(\s*[12]\s*,\s*[5-9]\d{2}/);
    expect(content).toMatch(/quietFrames\(\s*[12]\s*,\s*[1-4]\d{2}/);
  });

  it("hard-cap fallback fires within 600ms (was 1200ms)", () => {
    // The 1200ms hard-cap is the worst-case; on battery it's the typical case.
    // Reducing to 600ms cuts perceived dead-time by half.
    expect(content).not.toMatch(/setTimeout[^;]*1[0-9]{3}\s*\)/);
    // Should have a timer ≤ 700ms
    const timers = [...content.matchAll(/setTimeout[^;]*?(\d{3,4})\s*\)/g)];
    for (const m of timers) {
      const ms = parseInt(m[1], 10);
      if (ms > 700) {
        throw new Error(`Found hard-cap timeout of ${ms}ms — reduce to ≤ 700ms`);
      }
    }
  });
});

// ─── Task 4: Bypass quietFrames on SPA navigation ────────────────────────────

describe("Task 4 — Bypass quietFrames on SPA navigation (AnimationCoordinator + ViewTransition)", () => {
  const coordinatorContent = readComponent("AnimationCoordinator.tsx");
  const viewTransitionContent = readComponent("ViewTransition.tsx");

  it("AnimationCoordinator exposes a triggerImmediate method that bypasses the quietFrames gate", () => {
    expect(coordinatorContent).toMatch(/triggerImmediate/);
  });

  it("ViewTransition uses triggerImmediate on SPA nav so the new page reveal is not gated by quietFrames", () => {
    // TransitionLink should call triggerImmediate, not triggerAnimations('reveal'),
    // so navigation reveal isn't delayed by the boot-time quietFrames check
    expect(viewTransitionContent).toContain("triggerImmediate");
  });
});

// ─── Task 5: View Transition wipe duration ───────────────────────────────────

describe("Task 5 — View Transition wipe duration (ViewTransition.tsx)", () => {
  const content = readComponent("ViewTransition.tsx");

  it("WIPE_DURATION_MS is 1000ms or less (was 1500ms)", () => {
    // 1.5s wipe is perceptually slow. Industry standard is 1s.
    // Saves 500ms perceived navigation time on every route change.
    const match = content.match(/WIPE_DURATION_MS\s*=\s*(\d+)/);
    expect(match, "WIPE_DURATION_MS not found in ViewTransition.tsx").toBeTruthy();
    const ms = parseInt(match![1], 10);
    expect(ms, `WIPE_DURATION_MS is ${ms}ms — reduce to ≤ 1000ms`).toBeLessThanOrEqual(1000);
  });
});

// ─── Task 6: Navbar will-change: transform ───────────────────────────────────

describe("Task 6 — Navbar header GPU layer promotion (Navbar.tsx)", () => {
  const content = readLanding("Navbar.tsx");
  const liveMarker = "const Navbar = () => {";
  const lines = content.split("\n");
  let liveStart = 0;
  for (let i = 0; i < lines.length; i++) {
    if (!lines[i].trimStart().startsWith("//") && lines[i].includes(liveMarker)) {
      liveStart = i;
      break;
    }
  }
  const liveContent = lines.slice(liveStart).join("\n");

  it("header element has will-change-transform for GPU layer promotion", () => {
    // Without will-change: transform the header's CSS translate-y transition
    // runs on the same compositor layer as GSAP scrub work (StatsSection4),
    // causing navbar stutter on pages with pinned horizontal scroll.
    expect(liveContent).toContain("will-change-transform");
  });
});

// ─── Task 7: CTABand reveal uses will-change guard before blur animation ─────

describe("Task 7 — CTABand1 totem blur is GPU-guarded (CTABand1.tsx)", () => {
  const content = readLanding("CTABand1.tsx");
  const activeStart = content.lastIndexOf("export default function CTABand");
  const activeCode = content.slice(activeStart);

  it("totems have willChange set to 'transform, filter' before the entrance timeline starts", () => {
    // Blur animation is intentionally restored per user request.
    // The fix: eagerly promote totem elements to their own GPU layer via willChange
    // BEFORE the ScrollTrigger fires, so the browser doesn't re-composite mid-flight.
    expect(activeCode).toMatch(/willChange\s*=\s*["']transform,\s*filter["']/);
  });

  it("will-change on CTA wrapper does not include clip-path without an active clip-path animation", () => {
    // will-change: clip-path creates a stencil buffer when clip-path isn't animated.
    // The portal element legitimately uses it (aperture clip-path GSAP tween).
    // Check the button/action wrapper specifically — it should not declare clip-path will-change.
    const btnWrapperMatch = activeCode.match(/className="[^"]*will-change-\[clip-path[^"]*"[^>]*>[^<]*donate/is);
    expect(btnWrapperMatch).toBeNull();
  });
});

// ─── Task 8: StatsSection4 — no React re-render during scrub ─────────────────

describe("Task 8 — StatsSection4 avoids React re-renders during GSAP scrub", () => {
  const content = readLanding("StatsSection4.tsx");
  const activeStart = content.lastIndexOf("export default function StatsSection4");
  const activeCode = content.slice(activeStart);

  it("onUpdate callback does not call a debounced React setState for the active card index", () => {
    // debouncedSetIdx inside onUpdate triggers a React re-render mid-scroll scrub.
    // Even debounced, React re-renders during active GSAP scrub add ~2-5ms JS/frame.
    // Fix: use a ref + direct DOM write instead.
    expect(activeCode).not.toMatch(/debouncedSetIdx/);
  });

  it("progress bar fill uses gsap.set instead of direct style.transform mutation in onUpdate", () => {
    // Direct .style.transform bypass GSAP's internal batching.
    // gsap.set() batches DOM writes within the ticker cycle.
    const hasDirectStyleMutation = /progressBarFillRef\.current\.style\.transform\s*=/.test(activeCode);
    expect(hasDirectStyleMutation, "Found direct style.transform mutation in onUpdate — use gsap.set()").toBe(false);
  });
});

// ─── Task 9: StoriesSection2 — debounce ScrollTrigger.refresh ────────────────

describe("Task 9 — StoriesSection2 debounces ScrollTrigger.refresh() calls", () => {
  const content = readLanding("StoriesSection2.tsx");
  const activeStart = content.lastIndexOf("const STORIES:");
  const activeCode = content.slice(activeStart);

  it("ScrollTrigger.refresh() inside IntersectionObserver is wrapped in setTimeout debounce", () => {
    // Calling ScrollTrigger.refresh() synchronously from an IO callback forces a
    // synchronous layout on all pinned ScrollTriggers mid-scroll — purple bars in DevTools.
    // Fix: setTimeout(() => ScrollTrigger.refresh(), 150)
    const rawRefresh = /(?<!setTimeout[^;]{0,200})ScrollTrigger\.refresh\(\)/.test(activeCode);
    // Check if any ST.refresh() call is NOT inside a setTimeout
    const allRefreshCalls = [...activeCode.matchAll(/ScrollTrigger\.refresh\(\)/g)];
    for (const match of allRefreshCalls) {
      const surrounding = activeCode.slice(Math.max(0, match.index! - 100), match.index! + 30);
      const isDebounced = /setTimeout/.test(surrounding) || /requestAnimationFrame/.test(surrounding);
      expect(isDebounced, `Found ScrollTrigger.refresh() not wrapped in setTimeout/rAF at index ${match.index}`).toBe(true);
    }
  });
});

// ─── Task 10: ImpactSection1 — GSAP context cleanup ─────────────────────────

describe("Task 10 — ImpactSection1 AnimatedMetricValue GSAP context cleanup", () => {
  const content = readLanding("ImpactSection1.tsx");
  const activeStart = content.lastIndexOf("function AnimatedMetricValue");
  const activeCode = content.slice(activeStart, activeStart + 2000);

  it("AnimatedMetricValue returns gsap.context().revert() from useEffect cleanup", () => {
    // Without cleanup, orphaned GSAP contexts accumulate on each hot-reload
    // and StrictMode double-invoke, eventually saturating the GSAP timeline.
    expect(activeCode).toMatch(/return\s*\(\s*\)\s*=>\s*ctx\.revert\(\)/);
  });
});
