import { DonationFilters } from "@/types/api";
import { matchDonationFilters } from "./donationFilters";

/**
 * Returns true when any "extended" filter is active — i.e. a filter that the
 * backend might not fully honour and that therefore requires a client-side pass.
 *
 * Basic filters (search, status, startDate, endDate, page, limit, donorId,
 * eventId, familyId) are considered server-authoritative; they always produce
 * a correct `pagination.total` from the backend and do NOT trigger client-side
 * re-pagination.
 */
export function hasActiveExtendedFilters(filters: DonationFilters): boolean {
  if (filters.donationType && filters.donationType !== "all") return true;
  if (filters.paymentMethod && filters.paymentMethod !== "all") return true;
  if (filters.amountPreset && filters.amountPreset !== "all") return true;
  if (filters.minAmount !== undefined) return true;
  if (filters.maxAmount !== undefined) return true;
  if (filters.classification && filters.classification !== "all") return true;
  if (filters.familyClassification && filters.familyClassification !== "all") return true;
  if (filters.allocationTarget && filters.allocationTarget !== "all") return true;
  if (filters.verificationStatus && filters.verificationStatus !== "all") return true;
  if (filters.hasReceipt === true) return true;
  if (filters.deletedFilter && filters.deletedFilter !== "active_only") return true;
  return false;
}

/**
 * Computes the effective total record count for pagination.
 *
 * Industry-standard behaviour: filters reduce the dataset, then pagination
 * operates on the filtered set.  When extended (client-side) filters are
 * active, the backend's `pagination.total` reflects the unfiltered count and
 * is therefore NOT suitable as the pagination denominator.  Instead we count
 * how many of the already-loaded rows survive the filter.
 *
 * @param loadedRows   All rows fetched so far (may span multiple pages).
 * @param backendTotal The total returned by the backend for the current query.
 * @param filters      The active filter set.
 * @returns The number to use as the authoritative total for page-count maths.
 */
export function computeFilteredTotalCount(
  loadedRows: any[],
  backendTotal: number,
  filters: DonationFilters
): number {
  if (!hasActiveExtendedFilters(filters)) {
    return backendTotal;
  }
  const filtered = loadedRows.filter((d) => matchDonationFilters(d, filters));
  // Never report more than what the backend knows about
  return Math.min(filtered.length, backendTotal);
}

/**
 * Filter-then-paginate: applies client-side filters to ALL loaded rows first,
 * then slices the result for the requested page.
 *
 * This is the industry standard: the pagination widget operates on the
 * filtered dataset, so page 1 is always the first N matching records —
 * regardless of which backend page they originally came from.
 *
 * @param allLoadedRows  Every row fetched so far, deduplicated across pages.
 * @param filters        Active filter + pagination params.
 * @returns              `{ rows, filteredTotal }` where `filteredTotal` is
 *                       null when no extended filters are active (use the
 *                       backend total for pagination) or the count of records
 *                       that survived the client-side filter.
 */
export function paginateFilteredRows(
  allLoadedRows: any[],
  filters: DonationFilters
): { rows: any[]; filteredTotal: number | null } {
  const page = Math.max(1, filters.page ?? 1);
  const limit = Math.max(1, filters.limit ?? 20);

  if (!hasActiveExtendedFilters(filters)) {
    // No extended filters: the caller is free to use the backend-paginated
    // data directly.  Return rows as-is and signal "use backend total".
    return { rows: allLoadedRows, filteredTotal: null };
  }

  // Filter the entire loaded dataset first
  const filtered = allLoadedRows.filter((d) => matchDonationFilters(d, filters));

  // Then slice the filtered list for the requested virtual page
  const start = (page - 1) * limit;
  const end = start + limit;
  const rows = filtered.slice(start, end);

  return { rows, filteredTotal: filtered.length };
}
