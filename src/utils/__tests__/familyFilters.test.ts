import { describe, it, expect } from "vitest";
import { buildFamilyQueryParams, countActiveExtendedFilters } from "../familyFilters";
import { FamilyFilters } from "@/types/api";

describe("familyFilters utility functions", () => {
  it("computes active extended filter count correctly", () => {
    const filters: FamilyFilters = {
      page: 1,
      limit: 50,
      classification: "orphan",
      housingStatus: "rent",
      subCity: "Bole",
      familySizeRange: "medium",
    };
    expect(countActiveExtendedFilters(filters)).toBe(4);
  });

  it("builds query params filtering out undefined and all values", () => {
    const filters: FamilyFilters = {
      page: 1,
      limit: 50,
      classification: "orphan",
      housingStatus: "all",
      subCity: "   ",
      familySizeRange: "large",
    };
    const params = buildFamilyQueryParams(filters);
    expect(params.classification).toBe("orphan");
    expect(params.housingStatus).toBeUndefined();
    expect(params.subCity).toBeUndefined();
    expect(params.familySizeRange).toBe("large");
  });
});
