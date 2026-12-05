import React from "react";
import ReactDOMServer from "react-dom/server";
import { describe, it, expect } from "vitest";
import {
  computeHoldStrokeDashoffset,
  getHoldSentinelStatus,
  resolveEffectiveHoldProgress,
  shouldTripSentinelTimeout,
  HoldToLoadSentinel,
} from "../HoldToLoadSentinel";

describe("HoldToLoadSentinel helpers", () => {
  it("computes stroke dashoffset accurately for progress boundaries", () => {
    const radius = 14;
    const circumference = 2 * Math.PI * radius;

    // 0% progress
    const zero = computeHoldStrokeDashoffset(0, radius);
    expect(zero.circumference).toBeCloseTo(circumference, 2);
    expect(zero.strokeDashoffset).toBeCloseTo(circumference, 2);
    expect(zero.clampedProgress).toBe(0);

    // 50% progress
    const half = computeHoldStrokeDashoffset(0.5, radius);
    expect(half.strokeDashoffset).toBeCloseTo(circumference / 2, 2);
    expect(half.clampedProgress).toBe(0.5);

    // 100% progress
    const full = computeHoldStrokeDashoffset(1, radius);
    expect(full.strokeDashoffset).toBeCloseTo(0, 2);
    expect(full.clampedProgress).toBe(1);

    // Out of bounds progress clamping
    const overflow = computeHoldStrokeDashoffset(1.5, radius);
    expect(overflow.clampedProgress).toBe(1);
    expect(overflow.strokeDashoffset).toBeCloseTo(0, 2);

    const underflow = computeHoldStrokeDashoffset(-0.5, radius);
    expect(underflow.clampedProgress).toBe(0);
    expect(underflow.strokeDashoffset).toBeCloseTo(circumference, 2);
  });

  it("determines sentinel status states correctly", () => {
    // When activePage >= totalPages, status is complete
    expect(getHoldSentinelStatus(5, 5, false, 0)).toBe("complete");
    expect(getHoldSentinelStatus(6, 5, false, 0.5)).toBe("complete");

    // When loading more, status is loading
    expect(getHoldSentinelStatus(1, 5, true, 0)).toBe("loading");
    expect(getHoldSentinelStatus(2, 5, true, 0.8)).toBe("loading");

    // When progress > 0 and not loading, status is holding
    expect(getHoldSentinelStatus(1, 5, false, 0.25)).toBe("holding");

    // When idle
    expect(getHoldSentinelStatus(1, 5, false, 0)).toBe("idle");

    // When hasError is true, status is error (Rose state)
    expect(getHoldSentinelStatus(1, 5, true, 0, true)).toBe("error");

    // When offline while loading, status immediately trips to error (Rose state)
    expect(getHoldSentinelStatus(1, 5, true, 0, false, true)).toBe("error");
    expect(getHoldSentinelStatus(1, 5, false, 0, false, true)).toBe("idle");
  });

  it("trips circuit breaker timeout when in-flight load exceeds threshold", () => {
    expect(shouldTripSentinelTimeout(true, 10001, 10000)).toBe(true);
    expect(shouldTripSentinelTimeout(true, 9999, 10000)).toBe(false);
    expect(shouldTripSentinelTimeout(false, 15000, 10000)).toBe(false);
  });

  it("differentiates click vs scroll-hold effective progress during loading", () => {
    // On click: progress was 0 and was NOT triggered by scroll-hold.
    // The spinner arc and laser must NOT fill to 100% (progress stays 0).
    expect(resolveEffectiveHoldProgress(0, true, false)).toBe(0);

    // On scroll-hold: user held down to 100% (or triggeredByHold is true).
    // The ring stays full (progress = 1) while loading.
    expect(resolveEffectiveHoldProgress(1, true, true)).toBe(1);

    // When not loading, effective progress tracks actual hold progress
    expect(resolveEffectiveHoldProgress(0.42, false, false)).toBe(0.42);
    expect(resolveEffectiveHoldProgress(0, false, false)).toBe(0);
  });

  it("renders click-triggered loading state without filling the determinate arc or laser", () => {
    // When loading is triggered by click (not hold), the sentinel should render with:
    // 1) data-status="loading"
    // 2) "Fetching page 02" title
    // 3) "SYNC" badge
    // 4) stroke-dashoffset = circumference (empty, NOT full 0) so no 75ms fill animation occurs
    // 5) laser fill scaleX(0) (NOT scaleX(1))
    const html = ReactDOMServer.renderToString(
      React.createElement(HoldToLoadSentinel, {
        activePage: 1,
        totalPages: 5,
        totalCount: 50,
        resourceName: "records",
        isLoadingMore: true,
        onLoadMore: () => {},
      })
    );

    expect(html).toContain('data-status="loading"');
    expect(html).toContain("Fetching page");
    expect(html).toContain("02");
    expect(html).toContain("SYNC");
    expect(html).not.toContain("Keep holding");
    expect(html).not.toContain('>100%<');

    const radius = 14;
    const circumference = 2 * Math.PI * radius;
    // The stroke-dashoffset on the .hls-arc circle must be circumference (empty), not 0
    expect(html).toContain(`stroke-dashoffset="${circumference}"`);
    // The laser fill must be scaleX(0), not scaleX(1)
    expect(html).toContain("scaleX(0)");
    expect(html).not.toContain("scaleX(1)");
  });

  it("renders mobile-safe responsive structure with un-clipped sync badge", () => {
    const html = ReactDOMServer.renderToString(
      React.createElement(HoldToLoadSentinel, {
        activePage: 1,
        totalPages: 5,
        totalCount: 50,
        resourceName: "records",
        isLoadingMore: true,
        onLoadMore: () => {},
      })
    );

    // Badge must not shrink or get clipped
    expect(html).toContain("hls-badge");
    expect(html).toContain("shrink-0");

    // Root and capsule must be bounded to full width on mobile
    expect(html).toContain("w-full");
    expect(html).toContain("max-w-full");
    expect(html).toContain("px-3 sm:px-5");
  });

  it("renders Rose error state when offline while loading", () => {
    const html = ReactDOMServer.renderToString(
      React.createElement(HoldToLoadSentinel, {
        activePage: 1,
        totalPages: 5,
        totalCount: 50,
        resourceName: "records",
        isLoadingMore: true,
        onLoadMore: () => {},
        isOffline: true,
      })
    );

    expect(html).toContain('data-status="error"');
    expect(html).toContain("load page");
    expect(html).toContain("Check your connection · tap to retry");
    expect(html).toContain("RETRY");
  });

  it("renders Rose error state when in-flight load exceeds circuit breaker timeout", () => {
    const html = ReactDOMServer.renderToString(
      React.createElement(HoldToLoadSentinel, {
        activePage: 1,
        totalPages: 5,
        totalCount: 50,
        resourceName: "records",
        isLoadingMore: true,
        onLoadMore: () => {},
        loadingSince: Date.now() - 9000,
        timeoutMs: 8000,
      })
    );

    expect(html).toContain('data-status="error"');
    expect(html).toContain("load page");
    expect(html).toContain("Check your connection · tap to retry");
    expect(html).toContain("RETRY");
  });
});
