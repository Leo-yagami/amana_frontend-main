export interface DonationReceiptLike {
  source?: string | null;
  receiptType?: string | null;
  receiptUrl?: string | null;
  tx_ref?: string | null;
  donationReference?: string | null;
}

/**
 * Returns true if the donation is an online Chapa donation.
 * Crucially, manual staff donations (source === 'manual') are NEVER Chapa,
 * even if their receiptUrl happens to be an absolute URL (e.g. Vercel Blob / S3 / Cloudinary).
 */
export function isChapaDonation(donation: DonationReceiptLike | null | undefined): boolean {
  if (!donation) return false;
  if (donation.source === "manual") return false;
  if (donation.source === "chapa") return true;
  if (donation.receiptType === "chapa") return true;
  if (Boolean(donation.tx_ref && String(donation.tx_ref).trim().length > 0)) return true;
  return false;
}

/**
 * Returns true if a manual donation has an uploaded receipt file available.
 */
export function hasManualReceipt(donation: DonationReceiptLike | null | undefined): boolean {
  if (!donation) return false;
  if (isChapaDonation(donation)) return false;
  return Boolean(donation.receiptUrl && String(donation.receiptUrl).trim().length > 0);
}

/**
 * Resolves an uploaded receipt URL to a full browsable URL.
 * If the URL is already absolute (starts with http:// or https://), it is returned directly.
 * If relative (e.g. /uploads/receipts/xyz.pdf), it is prefixed with apiUrl.
 */
export function resolveReceiptUrl(receiptUrl: string | null | undefined, apiUrl = ""): string {
  if (!receiptUrl || !String(receiptUrl).trim()) return "";
  const trimmed = String(receiptUrl).trim();
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  const cleanApi = apiUrl.replace(/\/+$/, "");
  const cleanPath = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return `${cleanApi}${cleanPath}`;
}
