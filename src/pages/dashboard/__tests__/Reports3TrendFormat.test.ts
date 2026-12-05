import { describe, it, expect } from "vitest";
import { formatDonationTrendData } from "../Reports3";

describe("formatDonationTrendData", () => {
  it("preserves monthly labels when range is 3m, 6m, or 1y", () => {
    const monthlyTrends = {
      labels: ["Jan", "Feb", "Mar"],
      values: [1000, 2000, 3000],
    };
    const result = formatDonationTrendData(monthlyTrends, "3m");
    expect(result).toEqual([
      { label: "Jan", amount: 1000 },
      { label: "Feb", amount: 2000 },
      { label: "Mar", amount: 3000 },
    ]);
  });

  it("formats 4 data points as Week 1 to Week 4 when range is month", () => {
    const monthlyTrends = {
      labels: ["2026-01-01", "2026-01-08", "2026-01-15", "2026-01-22"],
      values: [1200, 1500, 1800, 2100],
    };
    const result = formatDonationTrendData(monthlyTrends, "month");
    expect(result).toEqual([
      { label: "Week 1", amount: 1200 },
      { label: "Week 2", amount: 1500 },
      { label: "Week 3", amount: 1800 },
      { label: "Week 4", amount: 2100 },
    ]);
  });

  it("preserves existing Week labels when range is month", () => {
    const monthlyTrends = {
      labels: ["Week 1", "Week 2", "Week 3", "Week 4"],
      values: [100, 200, 300, 400],
    };
    const result = formatDonationTrendData(monthlyTrends, "month");
    expect(result).toEqual([
      { label: "Week 1", amount: 100 },
      { label: "Week 2", amount: 200 },
      { label: "Week 3", amount: 300 },
      { label: "Week 4", amount: 400 },
    ]);
  });

  it("aggregates 28 daily points into 4 weekly buckets when range is month", () => {
    const values = Array(28).fill(100);
    const labels = Array(28).fill("").map((_, i) => `Day ${i + 1}`);
    const monthlyTrends = { labels, values };
    const result = formatDonationTrendData(monthlyTrends, "month");
    expect(result).toEqual([
      { label: "Week 1", amount: 700 },
      { label: "Week 2", amount: 700 },
      { label: "Week 3", amount: 700 },
      { label: "Week 4", amount: 700 },
    ]);
  });

  it("aggregates 31 daily points into 4 weekly buckets when range is month", () => {
    const values = Array(31).fill(10);
    const labels = Array(31).fill("").map((_, i) => `Day ${i + 1}`);
    const monthlyTrends = { labels, values };
    const result = formatDonationTrendData(monthlyTrends, "month");
    expect(result).toHaveLength(4);
    expect(result[0]).toEqual({ label: "Week 1", amount: 70 });
    expect(result[1]).toEqual({ label: "Week 2", amount: 70 });
    expect(result[2]).toEqual({ label: "Week 3", amount: 70 });
    expect(result[3]).toEqual({ label: "Week 4", amount: 100 }); // remaining 10 days
  });

  it("returns empty array when monthlyTrends is undefined or empty", () => {
    expect(formatDonationTrendData(undefined, "month")).toEqual([]);
    expect(formatDonationTrendData({ labels: [], values: [] }, "month")).toEqual([]);
  });
});
