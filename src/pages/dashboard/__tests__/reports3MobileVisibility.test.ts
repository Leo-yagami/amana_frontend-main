import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

describe("Reports3 mobile visibility & /emil-design-eng safeguards", () => {
  const reportsCode = fs.readFileSync(
    path.resolve(__dirname, "../Reports3.tsx"),
    "utf-8"
  );

  it("never traps below-fold or async sections at opacity 0 via window-bound ScrollTrigger", () => {
    expect(reportsCode).not.toContain("gsap/ScrollTrigger");
    expect(reportsCode).not.toContain("scrollTrigger:");
    expect(reportsCode).toContain("gsap.matchMedia()");
    expect(reportsCode).toContain('clearProps: "opacity,transform"');
    expect(reportsCode).toContain("duration: 0.24");
  });

  it("reveals SegmentBar widths inside the <main> scroll container and under reduced motion", () => {
    expect(reportsCode).toContain('window.matchMedia("(prefers-reduced-motion: reduce)").matches');
    expect(reportsCode).toContain('el.closest("main")');
    expect(reportsCode).not.toContain("duration-[1200ms]");
    expect(reportsCode).not.toContain("setUrgencyVisible(true)");
  });

  it("keeps mobile header range tabs scrollable and Refresh button unclipped with min-w-0 and shrink-0", () => {
    expect(reportsCode).toContain("overflow-x-auto");
    expect(reportsCode).toContain("whitespace-nowrap shrink-0");
    expect(reportsCode).toContain('aria-label="Refresh data"');
    expect(reportsCode).toMatch(/form-btn-cancel[\s\S]{0,120}shrink-0/);
  });

  it("does not clip donut breakdown legends inside fixed h-44 / height={176} boxes", () => {
    expect(reportsCode).not.toContain("height={176}");
    expect(reportsCode).not.toMatch(/className="h-44 flex flex-col min-h-0"/);
  });

  it("prevents YAxis tick wrapping and oversized left axis gutter in AreaChart", () => {
    expect(reportsCode).toContain('style: { fontSize: "10px" }');
    expect(reportsCode).toContain("ETB\\u00A0");
    expect(reportsCode).toContain("tickSize={0}");
    expect(reportsCode).toContain("width={54}");
  });

  it("follows /emil-design-eng rules: zero transition-all, GPU-only SegmentBar transforms, crisp <=300ms transitions, and accessible interactive rows", () => {
    const donutCode = fs.readFileSync(
      path.resolve(__dirname, "../../../components/charts/AnalyticsDonutChart.tsx"),
      "utf-8"
    );

    expect(reportsCode).not.toContain("transition-all");
    expect(reportsCode).not.toContain("transition-[width]");
    expect(reportsCode).toContain("scaleX(1)");
    expect(reportsCode).toContain("scaleX(0)");
    expect(reportsCode).toContain("transition-transform duration-[260ms]");
    expect(reportsCode).toContain("event-tab-pill");
    expect(reportsCode).toContain("event-interactive-row");
    expect(reportsCode).toContain('role="button"');
    expect(reportsCode).toContain("tabIndex={0}");
    expect(reportsCode).toContain("tabular-nums");
    expect(reportsCode).toContain("env(safe-area-inset-bottom)");
    expect(donutCode).toContain("[@media(hover:hover)_and_(pointer:fine)]:hover:bg-muted/40");
  });
});
