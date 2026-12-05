/**
 * Pure geometry, statistics, and tick-formatting helpers for MobileHero1.
 */
export type Timeframe = "week" | "month";
export type TrendRow = { name: string; amount: number; monetary: number; inKind: number };

export type PeriodStats = {
  total: number;
  monetary: number;
  inKind: number;
  moneyPct: number;
  change: number | null;
  trend: "up" | "down" | "flat" | null;
};

export const SPARK_H = 76;
export const SPARK_PAD = { x: 14, top: 10, bottom: 10 };

/** Computes aggregate totals, money/in-kind split, and endpoint delta for a series. */
export function computePeriodStats(series: TrendRow[]): PeriodStats {
  const monetary = series.reduce((s, r) => s + (r.monetary || 0), 0);
  const inKind = series.reduce((s, r) => s + (r.inKind || 0), 0);
  const total = series.reduce((s, r) => s + (r.amount || 0), 0);
  const splitSum = monetary + inKind;
  const moneyPct = splitSum > 0 ? Math.round((monetary / splitSum) * 100) : 100;

  const first = series[0];
  const last = series[series.length - 1];
  const hasDelta = series.length > 1 && total > 0 && (first?.amount || 0) > 0;
  const change = hasDelta ? Math.round(((last.amount - first.amount) / first.amount) * 100) : null;
  const trend = change === null ? null : change > 0 ? "up" : change < 0 ? "down" : "flat";

  return { total, monetary, inKind, moneyPct, change, trend };
}

/** Projects TrendRow values into deterministic SVG [x, y] coordinates. */
export function buildSparkPoints(
  rows: TrendRow[],
  width: number,
  height: number,
  pad: { x: number; top: number; bottom: number } = SPARK_PAD
): [number, number][] {
  if (!rows.length) return [];
  const max = Math.max(...rows.map((r) => r.amount || 0));
  const innerW = Math.max(1, width - pad.x * 2);
  const innerH = Math.max(1, height - pad.top - pad.bottom);
  const span = Math.max(1, rows.length - 1);

  return rows.map((r, i) => {
    const x = rows.length === 1 ? width / 2 : pad.x + (i / span) * innerW;
    const y = max > 0 ? pad.top + (1 - (r.amount || 0) / max) * innerH : height - pad.bottom;
    return [x, y];
  });
}

const roundCoord = (n: number) => Math.round(n * 10) / 10;

/**
 * Fritsch-Carlson monotone cubic Hermite spline.
 * Passes strictly through every vertex (no detached dots) and never overshoots flat baselines.
 */
export function smoothPath(points: [number, number][]): string {
  const n = points.length;
  if (n < 2) return "";
  if (n === 2) {
    return `M${roundCoord(points[0][0])},${roundCoord(points[0][1])}L${roundCoord(points[1][0])},${roundCoord(points[1][1])}`;
  }

  const dx: number[] = [];
  const dy: number[] = [];
  const slopes: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    const xDiff = points[i + 1][0] - points[i][0];
    const yDiff = points[i + 1][1] - points[i][1];
    dx.push(xDiff);
    dy.push(yDiff);
    slopes.push(xDiff !== 0 ? yDiff / xDiff : 0);
  }

  const m = new Array<number>(n).fill(0);
  m[0] = slopes[0];
  m[n - 1] = slopes[n - 2];

  for (let i = 1; i < n - 1; i++) {
    const s0 = slopes[i - 1];
    const s1 = slopes[i];
    if (s0 * s1 <= 0) {
      m[i] = 0;
    } else {
      const w1 = 2 * dx[i] + dx[i - 1];
      const w2 = dx[i] + 2 * dx[i - 1];
      m[i] = (w1 + w2) / (w1 / s0 + w2 / s1);
    }
  }

  for (let i = 0; i < n - 1; i++) {
    const s = slopes[i];
    if (s === 0) {
      m[i] = 0;
      m[i + 1] = 0;
    } else {
      const a = m[i] / s;
      const b = m[i + 1] / s;
      const sq = a * a + b * b;
      if (sq > 9) {
        const tau = 3 / Math.sqrt(sq);
        m[i] = tau * a * s;
        m[i + 1] = tau * b * s;
      }
    }
  }

  let d = `M${roundCoord(points[0][0])},${roundCoord(points[0][1])}`;
  for (let i = 0; i < n - 1; i++) {
    const x0 = points[i][0];
    const y0 = points[i][1];
    const x1 = points[i + 1][0];
    const y1 = points[i + 1][1];
    const seg = dx[i] / 3;
    const cx1 = roundCoord(x0 + seg);
    const cy1 = roundCoord(y0 + m[i] * seg);
    const cx2 = roundCoord(x1 - seg);
    const cy2 = roundCoord(y1 - m[i + 1] * seg);
    d += `C${cx1},${cy1} ${cx2},${cy2} ${roundCoord(x1)},${roundCoord(y1)}`;
  }
  return d;
}

/** Formats concise x-axis tick labels so 7 daily columns never collide on 320px phones. */
export function formatShortTick(name: string, timeframe: Timeframe): string {
  const clean = name.trim();
  if (!clean) return "—";
  if (timeframe === "month") {
    const weekMatch = /^week\s*(\d+)/i.exec(clean);
    if (weekMatch) return `W${weekMatch[1]}`;
  }
  return clean.length > 3 ? clean.slice(0, 3) : clean;
}
