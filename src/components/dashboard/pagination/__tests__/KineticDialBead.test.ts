import { describe, it, expect } from "vitest";
import {
  computeProgressCircumference,
  formatDialPageNumeral,
  resolveBeadSpringConfig,
  resolveDisplayedPage,
  shouldSuppressScrollTracking,
  shouldKineticBeadBeInteractable,
} from "../KineticDialBead";

describe("KineticDialBead logic & mathematics", () => {
  it("formats dial page numerals with leading zero", () => {
    expect(formatDialPageNumeral(1)).toBe("01");
    expect(formatDialPageNumeral(9)).toBe("09");
    expect(formatDialPageNumeral(10)).toBe("10");
    expect(formatDialPageNumeral(42)).toBe("42");
    expect(formatDialPageNumeral(0)).toBe("01");
  });

  it("computes SVG strokeDashoffset and circumference accurately", () => {
    const { circumference, strokeDashoffset, progressRatio } = computeProgressCircumference(
      2,
      4,
      16
    );

    expect(progressRatio).toBe(0.5);
    expect(circumference).toBeCloseTo(2 * Math.PI * 16, 2);
    expect(strokeDashoffset).toBeCloseTo(circumference * 0.5, 2);
  });

  it("handles edge case when total pages is 1 or 0", () => {
    const { progressRatio, strokeDashoffset, circumference } = computeProgressCircumference(
      1,
      1,
      16
    );
    expect(progressRatio).toBe(1);
    expect(strokeDashoffset).toBe(0);

    const zeroTotal = computeProgressCircumference(1, 0, 16);
    expect(zeroTotal.progressRatio).toBe(1);
  });

  it("resolves spring configuration for resting vs expanded states", () => {
    const expanded = resolveBeadSpringConfig(true, false);
    expect(expanded.targetWidth).toBe(270);
    expect(expanded.borderRadius).toBe(24);
    expect(expanded.duration).toBe(0.32);

    const resting = resolveBeadSpringConfig(false, false);
    expect(resting.targetWidth).toBe(38);
    expect(resting.borderRadius).toBe(9999);
    expect(resting.duration).toBe(0.28);

    const reducedMotion = resolveBeadSpringConfig(true, true);
    expect(reducedMotion.duration).toBe(0);
  });

  it("resolves displayed page with optimistic jump lock to prevent glitching during smooth scroll", () => {
    // Idle state: no optimistic selection, displayed page mirrors activePage
    expect(resolveDisplayedPage(1, null)).toBe(1);
    expect(resolveDisplayedPage(3, null)).toBe(3);

    // User clicks page 5 in infinite scroll mode:
    // displayed page locks onto 5 immediately, preventing intermediate numbers (1, 2, 3, 4) from glitching
    expect(resolveDisplayedPage(1, 5)).toBe(5);
    expect(resolveDisplayedPage(2, 5)).toBe(5);
    expect(resolveDisplayedPage(3, 5)).toBe(5);
    expect(resolveDisplayedPage(4, 5)).toBe(5);
    expect(resolveDisplayedPage(5, 5)).toBe(5);
  });

  it("determines whether scroll tracking should be suppressed during programmatic page jump", () => {
    // When a programmatic dial jump to target page 5 is in flight, suppress intermediate scroll events
    expect(shouldSuppressScrollTracking(5, false)).toBe(true);

    // When no programmatic jump is in flight, track scroll naturally
    expect(shouldSuppressScrollTracking(null, false)).toBe(false);

    // If user takes over manually (wheel/touch gesture), do NOT suppress
    expect(shouldSuppressScrollTracking(5, true)).toBe(false);
  });

  it("determines that the kinetic bead should not be interactable when the mobile sidebar is active", () => {
    // When mobile sidebar is active in mobile view, bead is disabled/non-interactable
    expect(shouldKineticBeadBeInteractable(true)).toBe(false);

    // When mobile sidebar is not active, bead is fully interactable
    expect(shouldKineticBeadBeInteractable(false)).toBe(true);
  });
});
