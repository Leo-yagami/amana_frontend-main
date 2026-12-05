import { describe, it, expect } from "vitest";
import { isChapaDonation, hasManualReceipt, resolveReceiptUrl } from "../donationReceipt";

describe("donationReceipt utility", () => {
  describe("isChapaDonation", () => {
    it("returns true when source is chapa", () => {
      expect(isChapaDonation({ source: "chapa" })).toBe(true);
    });

    it("returns true when receiptType is chapa and source is not manual", () => {
      expect(isChapaDonation({ receiptType: "chapa" })).toBe(true);
    });

    it("returns true when tx_ref is present and source is not manual", () => {
      expect(isChapaDonation({ tx_ref: "tx-chapa-123" })).toBe(true);
    });

    it("returns false for manual donations even if receiptUrl is an absolute http/https url", () => {
      expect(
        isChapaDonation({
          source: "manual",
          receiptUrl: "https://my-blob-storage.com/receipts/bank_slip.png",
          donationReference: "REF-987654",
        })
      ).toBe(false);
    });

    it("returns false when source is manual even if tx_ref or receiptType is ambiguous", () => {
      expect(
        isChapaDonation({
          source: "manual",
          receiptType: "manual",
          receiptUrl: "http://localhost:3000/uploads/receipts/receipt.pdf",
        })
      ).toBe(false);
    });

    it("returns false for null or undefined donation objects", () => {
      expect(isChapaDonation(null)).toBe(false);
      expect(isChapaDonation(undefined)).toBe(false);
    });
  });

  describe("hasManualReceipt", () => {
    it("returns true when a manual donation has a receiptUrl (absolute or relative)", () => {
      expect(
        hasManualReceipt({
          source: "manual",
          receiptUrl: "https://res.cloudinary.com/demo/image/upload/sample.jpg",
        })
      ).toBe(true);

      expect(
        hasManualReceipt({
          source: "manual",
          receiptUrl: "/uploads/receipts/doc.pdf",
        })
      ).toBe(true);
    });

    it("returns false when donation has no receiptUrl", () => {
      expect(
        hasManualReceipt({
          source: "manual",
          receiptUrl: "",
        })
      ).toBe(false);

      expect(
        hasManualReceipt({
          source: "manual",
          receiptUrl: null,
        })
      ).toBe(false);
    });

    it("returns false for chapa donations", () => {
      expect(
        hasManualReceipt({
          source: "chapa",
          receiptType: "chapa",
          receiptUrl: "https://checkout.chapa.co/receipt",
        })
      ).toBe(false);
    });
  });

  describe("resolveReceiptUrl", () => {
    it("returns absolute URLs untouched", () => {
      const url = "https://public.blob.vercel-storage.com/receipt-123.jpg";
      expect(resolveReceiptUrl(url, "http://localhost:3000")).toBe(url);
    });

    it("joins relative URLs with apiUrl without double slashes", () => {
      expect(resolveReceiptUrl("/uploads/receipts/file.pdf", "http://localhost:3000")).toBe(
        "http://localhost:3000/uploads/receipts/file.pdf"
      );

      expect(resolveReceiptUrl("uploads/receipts/file.pdf", "http://localhost:3000/")).toBe(
        "http://localhost:3000/uploads/receipts/file.pdf"
      );
    });

    it("returns empty string when receiptUrl is null or empty", () => {
      expect(resolveReceiptUrl("", "http://localhost:3000")).toBe("");
      expect(resolveReceiptUrl(null, "http://localhost:3000")).toBe("");
      expect(resolveReceiptUrl(undefined, "http://localhost:3000")).toBe("");
    });
  });
});
