import { describe, it, expect } from "vitest";
import {
  calculateTotalPages,
  clampPage,
  resolveInitialMode,
  createPaginationUrlParams,
} from "../useHybridPagination";

describe("useHybridPagination helpers", () => {
  it("calculates total pages correctly with a minimum of 1", () => {
    expect(calculateTotalPages(100, 20)).toBe(5);
    expect(calculateTotalPages(95, 20)).toBe(5);
    expect(calculateTotalPages(21, 20)).toBe(2);
    expect(calculateTotalPages(20, 20)).toBe(1);
    expect(calculateTotalPages(0, 20)).toBe(1);
    expect(calculateTotalPages(10, 0)).toBe(1);
  });

  it("clamps target page safely between 1 and totalPages", () => {
    expect(clampPage(3, 5)).toBe(3);
    expect(clampPage(0, 5)).toBe(1);
    expect(clampPage(-10, 5)).toBe(1);
    expect(clampPage(10, 5)).toBe(5);
    expect(clampPage(1, 1)).toBe(1);
  });

  it("resolves pagination mode safely", () => {
    expect(resolveInitialMode("paged", "stream")).toBe("paged");
    expect(resolveInitialMode("stream", "paged")).toBe("stream");
    expect(resolveInitialMode(null, "paged")).toBe("paged");
    expect(resolveInitialMode(null, undefined)).toBe("stream");
    expect(resolveInitialMode("invalid" as any, "stream")).toBe("stream");
  });

  it("updates URLSearchParams with page and mode while preserving other params", () => {
    const existing = new URLSearchParams("search=test&urgency=critical");
    const updated = createPaginationUrlParams(existing, { page: 3, mode: "paged" });

    expect(updated.get("search")).toBe("test");
    expect(updated.get("urgency")).toBe("critical");
    expect(updated.get("page")).toBe("3");
    expect(updated.get("mode")).toBe("paged");
  });
});
