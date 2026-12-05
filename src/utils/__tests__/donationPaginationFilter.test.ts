/**
 * TDD — Failing tests for the filter-then-paginate bug.
 *
 * Industry standard: filters are applied to the full dataset FIRST,
 * THEN pagination operates on the filtered result set.
 *
 * Bug: matchDonationFilters was applied per-page (per batch) AFTER
 * the backend paginated the data, so the dial showed backend page counts
 * (unfiltered total) while rendered rows were client-side filtered — empty
 * pages appeared when no records on a given page survived the filter.
 */
import { describe, it, expect } from "vitest";
import {
  computeFilteredTotalCount,
  hasActiveExtendedFilters,
  paginateFilteredRows,
} from "../donationPaginationFilter";
import type { DonationFilters } from "@/types/api";

// ── Fixtures ──────────────────────────────────────────────────────────────────

const makeDonation = (overrides: Record<string, unknown> = {}) => ({
  _id: Math.random().toString(36).slice(2),
  donorName: "Test Donor",
  donationType: "monetary",
  amount: 5000,
  status: "completed",
  receivedAt: new Date().toISOString(),
  isDeleted: false,
  ...overrides,
});

const PAGE_LIMIT = 5;

// ── hasActiveExtendedFilters ──────────────────────────────────────────────────

describe("hasActiveExtendedFilters", () => {
  it("returns false when only basic pagination filters are set", () => {
    const filters: DonationFilters = { page: 1, limit: 20, search: "alice" };
    expect(hasActiveExtendedFilters(filters)).toBe(false);
  });

  it("returns false when status and date range are the only extra filters (server-handled)", () => {
    const filters: DonationFilters = {
      page: 1,
      limit: 20,
      status: "completed",
      startDate: "2024-01-01",
      endDate: "2024-12-31",
    };
    expect(hasActiveExtendedFilters(filters)).toBe(false);
  });

  it("returns true when donationType is set", () => {
    const filters: DonationFilters = { page: 1, limit: 20, donationType: "in_kind" };
    expect(hasActiveExtendedFilters(filters)).toBe(true);
  });

  it("returns true when paymentMethod is set", () => {
    const filters: DonationFilters = { page: 1, limit: 20, paymentMethod: "bank_transfer" };
    expect(hasActiveExtendedFilters(filters)).toBe(true);
  });

  it("returns true when amountPreset is set", () => {
    const filters: DonationFilters = { page: 1, limit: 20, amountPreset: "25k_plus" };
    expect(hasActiveExtendedFilters(filters)).toBe(true);
  });

  it("returns true when minAmount is set", () => {
    const filters: DonationFilters = { page: 1, limit: 20, minAmount: 100 };
    expect(hasActiveExtendedFilters(filters)).toBe(true);
  });

  it("returns true when maxAmount is set", () => {
    const filters: DonationFilters = { page: 1, limit: 20, maxAmount: 999 };
    expect(hasActiveExtendedFilters(filters)).toBe(true);
  });

  it("returns true when classification is set", () => {
    const filters: DonationFilters = { page: 1, limit: 20, classification: "orphan" };
    expect(hasActiveExtendedFilters(filters)).toBe(true);
  });

  it("returns true when familyClassification is set", () => {
    const filters: DonationFilters = { page: 1, limit: 20, familyClassification: "orphan" };
    expect(hasActiveExtendedFilters(filters)).toBe(true);
  });

  it("returns true when allocationTarget is set", () => {
    const filters: DonationFilters = { page: 1, limit: 20, allocationTarget: "family" };
    expect(hasActiveExtendedFilters(filters)).toBe(true);
  });

  it("returns true when verificationStatus is set", () => {
    const filters: DonationFilters = { page: 1, limit: 20, verificationStatus: "verified" };
    expect(hasActiveExtendedFilters(filters)).toBe(true);
  });

  it("returns true when hasReceipt is true", () => {
    const filters: DonationFilters = { page: 1, limit: 20, hasReceipt: true };
    expect(hasActiveExtendedFilters(filters)).toBe(true);
  });

  it("returns true when deletedFilter is not active_only", () => {
    const filters: DonationFilters = { page: 1, limit: 20, deletedFilter: "include_deleted" };
    expect(hasActiveExtendedFilters(filters)).toBe(true);
  });
});

// ── computeFilteredTotalCount ─────────────────────────────────────────────────

describe("computeFilteredTotalCount", () => {
  it("returns backendTotal when no extended filters are active", () => {
    const rows = [makeDonation(), makeDonation()];
    const filters: DonationFilters = { page: 1, limit: PAGE_LIMIT };
    expect(computeFilteredTotalCount(rows, 100, filters)).toBe(100);
  });

  it("returns filteredRows.length when extended filters are active and all pages loaded", () => {
    // 3 monetary + 2 in_kind, filter = monetary only
    const rows = [
      makeDonation({ donationType: "monetary" }),
      makeDonation({ donationType: "in_kind" }),
      makeDonation({ donationType: "monetary" }),
      makeDonation({ donationType: "in_kind" }),
      makeDonation({ donationType: "monetary" }),
    ];
    const filters: DonationFilters = { page: 1, limit: 5, donationType: "monetary" };
    // All 5 rows loaded (paged mode, single page). Filtered count = 3.
    expect(computeFilteredTotalCount(rows, 50, filters)).toBe(3);
  });

  it("never returns a filtered count larger than backendTotal", () => {
    const rows = Array.from({ length: 10 }, () => makeDonation({ donationType: "monetary" }));
    const filters: DonationFilters = { page: 1, limit: 10, donationType: "monetary" };
    expect(computeFilteredTotalCount(rows, 8, filters)).toBeLessThanOrEqual(8);
  });
});

// ── paginateFilteredRows ──────────────────────────────────────────────────────

describe("paginateFilteredRows", () => {
  /**
   * THE CORE BUG SCENARIO
   *
   * Backend returns pages of 5 records each.
   * Page 1 has 5 records but none match the filter → old code rendered empty page.
   * Page 2 has 5 records, 3 match.
   *
   * Fix: apply filter FIRST across ALL loaded rows, THEN slice to the requested page.
   */
  it("filters ALL loaded rows first then paginates — no empty first page", () => {
    // Page 1 from backend: all in_kind (won't match monetary filter)
    const page1Rows = Array.from({ length: 5 }, () => makeDonation({ donationType: "in_kind" }));
    // Page 2 from backend: 3 monetary + 2 in_kind
    const page2Rows = [
      makeDonation({ donationType: "monetary", amount: 1000 }),
      makeDonation({ donationType: "in_kind" }),
      makeDonation({ donationType: "monetary", amount: 2000 }),
      makeDonation({ donationType: "in_kind" }),
      makeDonation({ donationType: "monetary", amount: 3000 }),
    ];

    const allLoadedRows = [...page1Rows, ...page2Rows];
    const filters: DonationFilters = { page: 1, limit: 3, donationType: "monetary" };

    const result = paginateFilteredRows(allLoadedRows, filters);

    // Filter leaves 3 monetary records; page 1 of limit=3 should return all 3.
    expect(result.rows).toHaveLength(3);
    expect(result.rows.every((r) => r.donationType === "monetary")).toBe(true);
    // Page 1 is NOT empty despite backend page 1 having zero matches.
    expect(result.rows.length).toBeGreaterThan(0);
  });

  it("returns correct rows for page 2 of filtered results", () => {
    const rows = Array.from({ length: 10 }, (_, i) =>
      makeDonation({ donationType: "monetary", amount: (i + 1) * 1000 })
    );
    // 10 monetary donations; filter monetary; limit=3 → page 1 = [1k,2k,3k], page 2 = [4k,5k,6k]
    const filters: DonationFilters = { page: 2, limit: 3, donationType: "monetary" };
    const result = paginateFilteredRows(rows, filters);
    expect(result.rows).toHaveLength(3);
  });

  it("returns empty rows and filteredTotal=0 when nothing matches the filter", () => {
    const rows = Array.from({ length: 5 }, () => makeDonation({ donationType: "in_kind" }));
    const filters: DonationFilters = { page: 1, limit: 5, donationType: "monetary" };
    const result = paginateFilteredRows(rows, filters);
    expect(result.rows).toHaveLength(0);
    expect(result.filteredTotal).toBe(0);
  });

  it("returns filteredTotal equal to matched record count across all loaded rows", () => {
    const rows = [
      ...Array.from({ length: 4 }, () => makeDonation({ donationType: "monetary" })),
      ...Array.from({ length: 6 }, () => makeDonation({ donationType: "in_kind" })),
    ];
    const filters: DonationFilters = { page: 1, limit: 5, donationType: "monetary" };
    const result = paginateFilteredRows(rows, filters);
    expect(result.filteredTotal).toBe(4);
  });

  it("handles no active extended filters by returning rows as-is (passthrough)", () => {
    const rows = Array.from({ length: 5 }, () => makeDonation());
    const filters: DonationFilters = { page: 1, limit: 5 };
    const result = paginateFilteredRows(rows, filters);
    // No extended filters → all rows returned, filteredTotal = null (use backend total)
    expect(result.rows).toHaveLength(5);
    expect(result.filteredTotal).toBeNull();
  });

  it("does not produce empty pages when backend page N has no matching records", () => {
    // Simulates: backend returns 3 pages of 5 records each (15 total).
    // Only records on page 3 (indices 10–14) match the filter.
    // Old bug: navigating to page 1 or 2 showed empty results.
    // Fix: filter-then-paginate always fills pages from the top.
    const rows = [
      ...Array.from({ length: 10 }, () => makeDonation({ donationType: "in_kind" })),
      ...Array.from({ length: 5 }, () => makeDonation({ donationType: "monetary" })),
    ];
    const filters: DonationFilters = { page: 1, limit: 5, donationType: "monetary" };
    const result = paginateFilteredRows(rows, filters);
    // Filter-then-paginate: 5 monetary records → page 1 gets all 5, never empty
    expect(result.rows).toHaveLength(5);
    expect(result.rows.every((r) => r.donationType === "monetary")).toBe(true);
  });
});
