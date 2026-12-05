import { DonationFilters } from "@/types/api";
import { isChapaDonation, hasManualReceipt } from "./donationReceipt";

/**
 * Counts active extended filters for donations, excluding basic pagination/search.
 */
export function countActiveDonationExtendedFilters(filters: DonationFilters): number {
  let count = 0;

  if (filters.paymentMethod && filters.paymentMethod !== "all") {
    count++;
  }

  // Count amount filters (either a preset or custom min/max)
  if (
    (filters.amountPreset && filters.amountPreset !== "all") ||
    filters.minAmount !== undefined ||
    filters.maxAmount !== undefined
  ) {
    count++;
  }

  if (filters.allocationTarget && filters.allocationTarget !== "all") {
    count++;
  }

  // Classification (supports both classification and familyClassification keys)
  const hasClassification = Boolean(
    (filters.classification && filters.classification !== "all") ||
    (filters.familyClassification && filters.familyClassification !== "all")
  );
  if (hasClassification) {
    count++;
  }

  if (filters.verificationStatus && filters.verificationStatus !== "all") {
    count++;
  }

  if (filters.hasReceipt === true) {
    count++;
  }

  if (filters.donationType && filters.donationType !== "all") {
    count++;
  }

  if (filters.deletedFilter && filters.deletedFilter !== "active_only") {
    count++;
  }

  // Date range filter (counts as 1 active facet if either or both are set)
  if (filters.startDate || filters.endDate) {
    count++;
  }

  return count;
}

/**
 * Determines whether a donation has been soft-deleted.
 */
function isDonationDeleted(donation: any): boolean {
  return Boolean(
    donation.isDeleted ||
    donation.deletedAt ||
    donation.userSoftDeleted
  );
}

/**
 * Extracts and normalizes all family classification labels attached to a donation record.
 * Handles string arrays, individual strings, and nested family objects.
 */
function extractClassifications(donation: any): string[] {
  const rawValues = [
    donation.familyClassification,
    donation.classification,
    donation.family?.familyClassification,
    donation.family?.classification,
  ];
  const results: string[] = [];
  for (const val of rawValues) {
    if (!val) continue;
    if (Array.isArray(val)) {
      for (const item of val) {
        if (typeof item === "string" && item.trim()) {
          results.push(item.trim().toLowerCase());
        }
      }
    } else if (typeof val === "string" && val.trim()) {
      results.push(val.trim().toLowerCase());
    }
  }
  return results;
}

/**
 * Normalizes payment channel matching across online gateways and manual entries.
 */
function matchPaymentChannel(donation: any, targetChannel: string): boolean {
  const target = targetChannel.toLowerCase().replace(/[\s-]/g, "_");
  const rawMethod = (donation.paymentMethod || "").toLowerCase().replace(/[\s-]/g, "_");

  switch (target) {
    case "chapa":
      if (isChapaDonation(donation)) return true;
      if (rawMethod === "chapa" || rawMethod === "card") return true;
      if (donation.source === "chapa" || donation.receiptType === "chapa") return true;
      return false;

    case "telebirr":
      return rawMethod.includes("telebirr") || rawMethod.includes("tele_birr");

    case "cbe_birr":
      return (
        rawMethod === "cbe_birr" ||
        rawMethod === "cbe" ||
        rawMethod === "cbebirr" ||
        rawMethod === "cbe_bir"
      );

    case "cash":
      if (
        rawMethod === "cash" ||
        rawMethod === "manual" ||
        rawMethod === "bank_transfer" ||
        rawMethod === "bank"
      ) {
        return true;
      }
      if (donation.source === "manual" && !rawMethod.includes("telebirr") && !rawMethod.startsWith("cbe")) {
        return true;
      }
      return false;

    default:
      return rawMethod === target;
  }
}

/**
 * Determines whether a donation is verified, supporting MongoDB records where
 * verificationStatus is omitted but funds have been marked received/completed.
 */
function isDonationVerified(donation: any): boolean {
  const vStatus = (donation.verificationStatus || "").toLowerCase();
  if (vStatus === "verified") return true;
  if (vStatus === "rejected" || vStatus === "pending") return false;

  // Real MongoDB documents: received/completed donations or records with gateway/auditor proof
  if (donation.status === "received" || donation.status === "completed") return true;
  if (Boolean(donation.verifiedAt || donation.verifiedBy || donation.tx_ref)) return true;
  return false;
}

/**
 * Determines whether a donation is pending verification or settlement.
 */
function isDonationPending(donation: any): boolean {
  const vStatus = (donation.verificationStatus || "").toLowerCase();
  if (vStatus === "pending" || vStatus === "submitted") return true;
  if (vStatus === "verified" || vStatus === "rejected") return false;

  if (donation.status === "pledged" || donation.status === "pending") return true;
  return !isDonationVerified(donation);
}

/**
 * Parses a date string (YYYY-MM-DD or ISO) into a UTC millisecond timestamp
 * representing the start of that day (00:00:00.000).
 */
function parseDateStart(dateStr: string): number {
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    const [y, m, d] = dateStr.split("-").map(Number);
    return Date.UTC(y, m - 1, d, 0, 0, 0, 0);
  }
  const date = new Date(dateStr);
  return isNaN(date.getTime()) ? 0 : date.setUTCHours(0, 0, 0, 0);
}

/**
 * Parses a date string (YYYY-MM-DD or ISO) into a UTC millisecond timestamp
 * representing the end of that day (23:59:59.999).
 */
function parseDateEnd(dateStr: string): number {
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    const [y, m, d] = dateStr.split("-").map(Number);
    return Date.UTC(y, m - 1, d, 23, 59, 59, 999);
  }
  const date = new Date(dateStr);
  return isNaN(date.getTime()) ? Infinity : date.setUTCHours(23, 59, 59, 999);
}

/**
 * Evaluates whether a donation record satisfies the active extended filter criteria.
 */
export function matchDonationFilters(
  donation: any,
  filters: DonationFilters
): boolean {
  if (!donation) return false;

  // 1. Soft-deleted records visibility filter
  const isDeleted = isDonationDeleted(donation);
  if (filters.deletedFilter === "deleted_only") {
    if (!isDeleted) return false;
  } else if (filters.deletedFilter === "include_deleted") {
    // Both active and soft-deleted are permitted
  } else {
    // Default: active_only (soft-deleted records are hidden)
    if (isDeleted) return false;
  }

  // 2. Donation Type
  if (filters.donationType && filters.donationType !== "all") {
    const dType = donation.donationType || "monetary";
    if (dType !== filters.donationType) return false;
  }

  // 3. Payment Method / Channel
  if (filters.paymentMethod && filters.paymentMethod !== "all") {
    if (!matchPaymentChannel(donation, filters.paymentMethod)) {
      return false;
    }
  }

  // 4. Amount evaluation
  const amount = donation.amount !== undefined && donation.amount !== null
    ? Number(donation.amount)
    : undefined;

  const hasAmountFilter =
    (filters.amountPreset && filters.amountPreset !== "all") ||
    filters.minAmount !== undefined ||
    filters.maxAmount !== undefined;

  if (hasAmountFilter) {
    if (amount === undefined || isNaN(amount)) {
      // In-kind or non-numeric amount cannot satisfy a monetary range
      return false;
    }

    if (filters.amountPreset && filters.amountPreset !== "all") {
      switch (filters.amountPreset) {
        case "under_1k":
          if (amount >= 1000) return false;
          break;
        case "1k_5k":
          if (amount < 1000 || amount > 5000) return false;
          break;
        case "5k_25k":
          if (amount < 5000 || amount > 25000) return false;
          break;
        case "25k_plus":
          if (amount <= 25000) return false;
          break;
        default:
          break;
      }
    }

    if (filters.minAmount !== undefined && amount < filters.minAmount) {
      return false;
    }

    if (filters.maxAmount !== undefined && amount > filters.maxAmount) {
      return false;
    }
  }

  // 5. Allocation Target
  if (filters.allocationTarget && filters.allocationTarget !== "all") {
    const hasFamily = Boolean(
      donation.familyId ||
      (donation.family && (donation.family._id || donation.family.id || donation.family.familyName))
    );
    const hasEvent = Boolean(
      donation.eventId ||
      (donation.event && (donation.event._id || donation.event.id || donation.event.title))
    );
    const hasBeneficiary = Boolean(
      donation.beneficiaryId ||
      (donation.beneficiary && (donation.beneficiary._id || donation.beneficiary.id || donation.beneficiary.name))
    );

    if (filters.allocationTarget === "family" && !hasFamily) {
      return false;
    }
    if (filters.allocationTarget === "event" && !hasEvent) {
      return false;
    }
    if (filters.allocationTarget === "general" && (hasFamily || hasEvent || hasBeneficiary)) {
      return false;
    }
  }

  // 6. Beneficiary / Family Classification (supports classification and familyClassification)
  const targetClassification = (filters.classification || filters.familyClassification || "").trim().toLowerCase();
  if (targetClassification && targetClassification !== "all") {
    const recordClassifications = extractClassifications(donation);
    if (!recordClassifications.includes(targetClassification)) {
      return false;
    }
  }

  // 7. Verification Status
  if (filters.verificationStatus && filters.verificationStatus !== "all") {
    const targetStatus = filters.verificationStatus.toLowerCase();
    if (targetStatus === "verified") {
      if (!isDonationVerified(donation)) return false;
    } else if (targetStatus === "pending") {
      if (!isDonationPending(donation)) return false;
    } else {
      const status = (donation.verificationStatus || "").toLowerCase();
      if (status !== targetStatus) return false;
    }
  }

  // 8. Has Receipt
  if (filters.hasReceipt === true) {
    const hasReceipt = Boolean(
      donation.receiptUrl ||
      donation.receiptType ||
      isChapaDonation(donation) ||
      hasManualReceipt(donation)
    );
    if (!hasReceipt) return false;
  }

  // 9. Date Range (startDate and endDate)
  if (filters.startDate || filters.endDate) {
    const rawDate = donation.receivedAt || donation.createdAt || donation.date;
    if (!rawDate) return false;

    const recordTime = new Date(rawDate).getTime();
    if (isNaN(recordTime)) return false;

    if (filters.startDate) {
      const startTime = parseDateStart(filters.startDate);
      if (recordTime < startTime) return false;
    }

    if (filters.endDate) {
      const endTime = parseDateEnd(filters.endDate);
      if (recordTime > endTime) return false;
    }
  }

  return true;
}
