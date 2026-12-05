import { describe, it, expect, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import {
  MobileHero,
  MobileHeroSkeleton,
  MOBILE_HERO_CSS,
} from "../MobileHero1";
import {
  computePeriodStats,
  buildSparkPoints,
  smoothPath,
  formatShortTick,
  type TrendRow,
} from "../mobileHeroUtils";

const SAMPLE_WEEK: TrendRow[] = [
  { name: "Monday", amount: 2400, monetary: 1800, inKind: 600 },
  { name: "Tuesday", amount: 3100, monetary: 2500, inKind: 600 },
  { name: "Wednesday", amount: 1800, monetary: 1200, inKind: 600 },
  { name: "Thursday", amount: 4200, monetary: 3600, inKind: 600 },
  { name: "Friday", amount: 3800, monetary: 3000, inKind: 800 },
  { name: "Saturday", amount: 5100, monetary: 4000, inKind: 1100 },
  { name: "Sunday", amount: 4600, monetary: 3700, inKind: 900 },
];

const renderHero = (overrides: Partial<Parameters<typeof MobileHero>[0]> = {}) =>
  renderToStaticMarkup(
    createElement(
      MemoryRouter,
      null,
      createElement(MobileHero, {
        firstName: "Amina",
        timeframe: "week",
        onTimeframe: () => {},
        amount: 25000,
        donors: 18,
        families: 42,
        urgent: 3,
        retention: 84,
        series: SAMPLE_WEEK,
        donateUrl: "/dashboard/donations/new",
        lastSynced: new Date("2026-12-02T10:15:00Z"),
        syncing: false,
        onSync: () => {},
        ...overrides,
      })
    )
  );

describe("MobileHero1 pure data & geometry helpers", () => {
  it("computes up, down, flat, and missing deltas accurately", () => {
    const up = computePeriodStats([
      { name: "Mon", amount: 1000, monetary: 750, inKind: 250 },
      { name: "Tue", amount: 1500, monetary: 1250, inKind: 250 },
    ]);
    expect(up.total).toBe(2500);
    expect(up.moneyPct).toBe(80);
    expect(up.change).toBe(50);
    expect(up.trend).toBe("up");

    const down = computePeriodStats([
      { name: "Mon", amount: 2000, monetary: 2000, inKind: 0 },
      { name: "Tue", amount: 1000, monetary: 1000, inKind: 0 },
    ]);
    expect(down.change).toBe(-50);
    expect(down.trend).toBe("down");

    const flat = computePeriodStats([
      { name: "Mon", amount: 1000, monetary: 500, inKind: 500 },
      { name: "Tue", amount: 1000, monetary: 500, inKind: 500 },
    ]);
    expect(flat.change).toBe(0);
    expect(flat.trend).toBe("flat");

    const zeroStart = computePeriodStats([
      { name: "Mon", amount: 0, monetary: 0, inKind: 0 },
      { name: "Tue", amount: 1000, monetary: 1000, inKind: 0 },
    ]);
    expect(zeroStart.change).toBeNull();
    expect(zeroStart.trend).toBeNull();
  });

  it("projects sparkline coordinates safely for normal, zero, and single-point series", () => {
    const pts = buildSparkPoints(SAMPLE_WEEK, 320, 76, { x: 8, top: 10, bottom: 10 });
    expect(pts).toHaveLength(7);
    expect(pts[0][0]).toBe(8);
    expect(pts[6][0]).toBe(312);
    // Max point (Saturday = 5100) sits at top padding
    expect(pts[5][1]).toBe(10);

    const flatPts = buildSparkPoints(
      [
        { name: "Mon", amount: 0, monetary: 0, inKind: 0 },
        { name: "Tue", amount: 0, monetary: 0, inKind: 0 },
      ],
      320,
      76,
      { x: 8, top: 10, bottom: 10 }
    );
    expect(flatPts[0][1]).toBe(66);
    expect(flatPts[1][1]).toBe(66);

    const singlePts = buildSparkPoints(
      [{ name: "Mon", amount: 500, monetary: 500, inKind: 0 }],
      320,
      76,
      { x: 8, top: 10, bottom: 10 }
    );
    expect(Number.isFinite(singlePts[0][0])).toBe(true);
    expect(Number.isFinite(singlePts[0][1])).toBe(true);
  });

  it("builds monotone cubic smooth paths passing directly through every point without baseline overshoot", () => {
    expect(smoothPath([])).toBe("");
    expect(smoothPath([[10, 20]])).toBe("");
    const d = smoothPath([
      [14, 10],
      [116, 42],
      [218, 66],
      [320, 66],
    ]);
    expect(d).toMatch(/^M14,10C/);
    // Passes directly through interior data points and ends cleanly on flat baseline
    expect(d).toContain("116,42");
    expect(d).toContain("218,66C252,66 286,66 320,66");
    expect(d).not.toContain("NaN");
  });

  it("formats compact x-axis tick labels for week and month timeframes", () => {
    expect(formatShortTick("Monday", "week")).toBe("Mon");
    expect(formatShortTick("Thu", "week")).toBe("Thu");
    expect(formatShortTick("Week 1", "month")).toBe("W1");
    expect(formatShortTick("Week 4", "month")).toBe("W4");
  });
});

describe("MobileHero1 rendered editorial structure & accessibility", () => {
  it("renders accessible summary, unbroken Newsreader figure, and no digit-clipping odometer columns", () => {
    const html = renderHero();
    expect(html).toContain('class="ops-mh');
    expect(html).toContain("<h1");
    expect(html).toContain("18 active donors are supporting 42 families this week.");
    expect(html).toContain("ETB 25k");
    // Must not clip serif digits inside roll columns or float uppercase K tail
    expect(html).not.toContain("mh-roll");
    expect(html).not.toContain("mh-cur-tail");
    expect(html).not.toContain("mh-gem");
  });

  it("renders legible retention open arc inline in telemetry matrix when retention is provided and omits when undefined", () => {
    const withRetention = renderHero({ retention: 84 });
    expect(withRetention).toContain("Donor retention: 84%");
    expect(withRetention).toContain("84%");
    expect(withRetention).toContain('viewBox="0 0 24 24"');
    expect(withRetention).toContain("retentionGradMobile");
    expect(withRetention).toContain("mh1-matrix");

    const withoutRetention = renderHero({ retention: undefined });
    expect(withoutRetention).not.toContain("retentionGradMobile");
  });

  it("renders scrubbable chart slider, compact ticks, and smart split disclosure (bars only when mixed)", () => {
    const mixedHtml = renderHero();
    expect(mixedHtml).toContain('role="slider"');
    expect(mixedHtml).toContain('aria-label="Giving by day"');
    expect(mixedHtml).toContain(">Mon<");
    expect(mixedHtml).toContain(">Sun<");
    expect(mixedHtml).toContain("mh1-split");
    expect(mixedHtml).toContain("% money");
    expect(mixedHtml).toContain("% in-kind");

    const monoHtml = renderHero({
      series: [
        { name: "Week 1", amount: 5000, monetary: 5000, inKind: 0 },
        { name: "Week 2", amount: 2000, monetary: 2000, inKind: 0 },
      ],
    });
    expect(monoHtml).not.toContain("mh1-split");
    expect(monoHtml).not.toContain("0% in-kind");
    expect(monoHtml).toContain("All monetary");
  });

  it("renders 2px rubric urgency callout when urgent > 0 and compact calm line when urgent === 0", () => {
    const urgentHtml = renderHero({ urgent: 3 });
    expect(urgentHtml).toContain("mh1-flag");
    expect(urgentHtml).toContain("Need someone today");
    expect(urgentHtml).toContain("/dashboard/families?urgency=critical");

    const calmHtml = renderHero({ urgent: 0 });
    expect(calmHtml).not.toContain("mh1-flag");
    expect(calmHtml).toContain("No family waiting");
    expect(calmHtml).toContain("All critical cases assigned");
  });

  it("handles empty series gracefully without rendering an uninitialized slider", () => {
    const emptyHtml = renderHero({ series: [], amount: 0 });
    expect(emptyHtml).not.toContain('role="slider"');
    expect(emptyHtml).toContain("No donations in this period yet.");
  });

  it("renders MobileHeroSkeleton with matching structural bones", () => {
    const skel = renderToStaticMarkup(createElement(MobileHeroSkeleton));
    expect(skel).toContain('class="ops-mh"');
    expect(skel).toContain('aria-hidden="true"');
    expect(skel).toContain("mh1-matrix");
    expect(skel).toContain("mh1-act");
  });

  it("renders without MobileHero1 SSR warnings and exposes syncing busy attributes", () => {
    const errSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      const html = renderHero({
        syncing: true,
        timeframe: "month",
        series: [
          { name: "Week 1", amount: 5000, monetary: 5000, inKind: 0 },
          { name: "Week 2", amount: 5000, monetary: 5000, inKind: 0 },
        ],
      });
      const ownWarnings = errSpy.mock.calls.filter((call) => {
        const text = call.map(String).join(" ");
        return text.includes("GivingSpark") || text.includes("EditorialFigure") || text.includes("RetentionMicroArc");
      });
      expect(ownWarnings).toHaveLength(0);
      expect(html).toContain('data-busy="true"');
      expect(html).toContain('aria-label="Syncing dashboard data"');
      expect(html).toContain("Flat");
      expect(html).toContain(">W1<");
      expect(html).toContain(">W2<");
    } finally {
      errSpy.mockRestore();
    }
  });
});

describe("MobileHero1 Emil Design Engineering & /animate CSS compliance", () => {
  it("preserves Dashboard5 .ops-mh breakpoint contract, resets .ops-first height below lg, and removes 38rem cap", () => {
    expect(MOBILE_HERO_CSS).toContain("@media (min-width:1024px){.ops-mh{display:none;}");
    expect(MOBILE_HERO_CSS).toContain("@media (max-width:1023.98px){");
    expect(MOBILE_HERO_CSS).toContain(".ops-first{min-height:0;}");
    expect(MOBILE_HERO_CSS).toContain(".ops-first > :not(.ops-mh){display:none;}");
    expect(MOBILE_HERO_CSS).not.toContain("max-width:38rem");
    expect(MOBILE_HERO_CSS).not.toContain("max-width: 38rem");
  });

  it("vertically centers segmented labels with quiet neutral pebble, restrains green saturation, and harmonizes mobile sections below", () => {
    expect(MOBILE_HERO_CSS).toMatch(/\.mh1-seg-btn\{[^}]*display:inline-flex;[^}]*align-items:center;[^}]*justify-content:center;/s);
    expect(MOBILE_HERO_CSS).toMatch(/\.mh1-seg-on\{[^}]*background:hsl\(var\(--foreground\) \/ \.1\);/s);
    expect(MOBILE_HERO_CSS).toMatch(/\.mh1-fig\{[^}]*color:var\(--ink\);/s);
    expect(MOBILE_HERO_CSS).toMatch(/\.mh1-split\{[^}]*max-width:10\.5rem;/s);
    expect(MOBILE_HERO_CSS).toMatch(/\.ops-mh \.mh1-cta\{[^}]*width:auto;/s);
    expect(MOBILE_HERO_CSS).toContain(".ops-page > .grid{row-gap:3rem;}");
    expect(MOBILE_HERO_CSS).toContain(".ops-list > li + li{background:none;border-top:1px solid hsl(var(--foreground) / .08);}");
  });

  it("forbids transition:all, scale(0), ease-in, rotated diamond gems, and radar ping keyframes", () => {
    expect(MOBILE_HERO_CSS).not.toMatch(/transition\s*:\s*all/i);
    expect(MOBILE_HERO_CSS).not.toMatch(/scale(X|Y)?\(0\)/i);
    expect(MOBILE_HERO_CSS).not.toMatch(/\bease-in\b(?!-out)/i);
    expect(MOBILE_HERO_CSS).not.toContain("mh-ping");
    expect(MOBILE_HERO_CSS).not.toContain("mh-gem");
  });

  it("extends codebase --ease-out and --ease-drawer tokens and keeps animations under 300ms", () => {
    expect(MOBILE_HERO_CSS).toContain("var(--ease-out");
    expect(MOBILE_HERO_CSS).toContain("var(--ease-drawer");
    expect(MOBILE_HERO_CSS).not.toContain("560ms");
    expect(MOBILE_HERO_CSS).not.toContain("900ms");
    expect(MOBILE_HERO_CSS).not.toContain("520ms");
  });

  it("gates hover motion behind (hover: hover) and (pointer: fine) and keeps gentle reduced-motion fades", () => {
    expect(MOBILE_HERO_CSS).toMatch(/@media\s*\(hover:\s*hover\)\s*and\s*\(pointer:\s*fine\)/);
    expect(MOBILE_HERO_CSS).toContain("@media (prefers-reduced-motion:reduce)");
    expect(MOBILE_HERO_CSS).not.toContain(".01ms !important");
    expect(MOBILE_HERO_CSS).toContain("transition-property:opacity,color,background-color,border-color");
  });

  it("harmonizes CTA and ink tokens with Dashboard5 (#0D9488 button, foreground hairlines, --rubric flag)", () => {
    expect(MOBILE_HERO_CSS).toContain("#0d9488");
    expect(MOBILE_HERO_CSS).toContain("hsl(var(--foreground) / .08)");
    expect(MOBILE_HERO_CSS).toContain("var(--rubric)");
  });
});
