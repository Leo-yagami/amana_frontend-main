import { describe, it, expect } from "vitest";
import {
  calculatePageRange,
  parsePaginationParams,
  formatPageWaymarkerLabel,
  generateScrubberTicks,
} from "../paginationUtils";

describe("paginationUtils", () => {
  it("calculates accurate item range for a given page and limit", () => {
    expect(calculatePageRange(1, 20, 95)).toEqual({ start: 1, end: 20, total: 95 });
    expect(calculatePageRange(2, 20, 95)).toEqual({ start: 21, end: 40, total: 95 });
    expect(calculatePageRange(5, 20, 95)).toEqual({ start: 81, end: 95, total: 95 });
    expect(calculatePageRange(1, 20, 0)).toEqual({ start: 0, end: 0, total: 0 });
  });

  it("parses URL search params safely with sensible defaults", () => {
    const params1 = new URLSearchParams("page=3&mode=paged");
    expect(parsePaginationParams(params1)).toEqual({ page: 3, mode: "paged" });

    const params2 = new URLSearchParams("page=-5&mode=invalid");
    expect(parsePaginationParams(params2)).toEqual({ page: 1, mode: "stream" });

    const params3 = new URLSearchParams("");
    expect(parsePaginationParams(params3)).toEqual({ page: 1, mode: "stream" });
  });

  it("formats waymarker labels with clean human-readable text", () => {
    expect(formatPageWaymarkerLabel(2, 20, 95, "Families")).toBe(
      "Page 2 · Showing 21–40 of 95 Families"
    );
  });

  it("generates scrubber tick markers up to total pages", () => {
    const ticks = generateScrubberTicks(5, 3);
    expect(ticks).toEqual([
      { page: 1, isActive: false },
      { page: 2, isActive: false },
      { page: 3, isActive: true },
      { page: 4, isActive: false },
      { page: 5, isActive: false },
    ]);
  });
});
