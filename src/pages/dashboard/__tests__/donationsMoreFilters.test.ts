import { describe, it, expect } from "vitest";
import {
  countActiveDonationExtendedFilters,
  matchDonationFilters,
} from "@/utils/donationFilters";
import { DonationFilters } from "@/types/api";

describe("Donation Extended Filters Logic", () => {
  describe("countActiveDonationExtendedFilters", () => {
    it("returns 0 when no extended filters are active", () => {
      const filters: DonationFilters = {
        page: 1,
        limit: 20,
        search: "",
        status: "all",
      };
      expect(countActiveDonationExtendedFilters(filters)).toBe(0);
    });

    it("counts each active extended facet correctly", () => {
      const filters: DonationFilters = {
        page: 1,
        limit: 20,
        search: "test",
        status: "completed",
        paymentMethod: "chapa",
        amountPreset: "1k_5k",
        allocationTarget: "family",
        classification: "orphan",
        verificationStatus: "verified",
        hasReceipt: true,
      };
      // 6 extended filters: paymentMethod, amountPreset, allocationTarget, classification, verificationStatus, hasReceipt
      expect(countActiveDonationExtendedFilters(filters)).toBe(6);
    });

    it("counts custom min/max as a single amount facet if both or either set", () => {
      const filtersWithMin: DonationFilters = { minAmount: 500 };
      expect(countActiveDonationExtendedFilters(filtersWithMin)).toBe(1);

      const filtersWithBoth: DonationFilters = { minAmount: 500, maxAmount: 2000 };
      expect(countActiveDonationExtendedFilters(filtersWithBoth)).toBe(1);
    });

    it("counts date range as a single facet if startDate, endDate, or both are set", () => {
      expect(countActiveDonationExtendedFilters({ startDate: "2026-01-01" })).toBe(1);
      expect(countActiveDonationExtendedFilters({ endDate: "2026-01-31" })).toBe(1);
      expect(countActiveDonationExtendedFilters({ startDate: "2026-01-01", endDate: "2026-01-31" })).toBe(1);
    });

    it("counts familyClassification if set instead of classification", () => {
      expect(countActiveDonationExtendedFilters({ familyClassification: "orphan" })).toBe(1);
      expect(countActiveDonationExtendedFilters({ familyClassification: "all" })).toBe(0);
    });
  });

  describe("matchDonationFilters", () => {
    const mockDonations = [
      {
        _id: "don-1",
        donorName: "Abebe Kebede",
        amount: 2500,
        currency: "ETB",
        donationType: "monetary",
        paymentMethod: "chapa",
        status: "completed",
        familyId: "fam-1",
        family: { id: "fam-1", familyName: "Kebede Family" },
        familyClassification: "orphan",
        verificationStatus: "verified",
        receiptUrl: "https://amana.org/receipts/r1.pdf",
      },
      {
        _id: "don-2",
        donorName: "Sara Tesfaye",
        amount: 500,
        currency: "ETB",
        donationType: "monetary",
        paymentMethod: "telebirr",
        status: "pending",
        eventId: "event-1",
        event: { id: "event-1", title: "Ramadan Campaign" },
        verificationStatus: "pending",
      },
      {
        _id: "don-3",
        donorName: "Anonymous",
        amount: 50000,
        currency: "ETB",
        donationType: "monetary",
        paymentMethod: "cbe_birr",
        status: "completed",
        verificationStatus: "verified",
        receiptUrl: "https://amana.org/receipts/r3.pdf",
      },
      {
        _id: "don-4",
        donorName: "Dawit Haile",
        donationType: "in_kind",
        description: "50kg Teff bags",
        paymentMethod: "cash",
        status: "completed",
        familyId: "fam-2",
        familyClassification: "single_mother",
        verificationStatus: "verified",
      },
    ];

    it("filters by payment method accurately", () => {
      const filtered = mockDonations.filter((d) =>
        matchDonationFilters(d, { paymentMethod: "chapa" })
      );
      expect(filtered.map((d) => d._id)).toEqual(["don-1"]);

      const telebirr = mockDonations.filter((d) =>
        matchDonationFilters(d, { paymentMethod: "telebirr" })
      );
      expect(telebirr.map((d) => d._id)).toEqual(["don-2"]);
    });

    it("filters by amount presets (<1k, 1k-5k, 5k-25k, 25k+)", () => {
      const under1k = mockDonations.filter((d) =>
        matchDonationFilters(d, { amountPreset: "under_1k" })
      );
      expect(under1k.map((d) => d._id)).toEqual(["don-2"]);

      const mid = mockDonations.filter((d) =>
        matchDonationFilters(d, { amountPreset: "1k_5k" })
      );
      expect(mid.map((d) => d._id)).toEqual(["don-1"]);

      const high = mockDonations.filter((d) =>
        matchDonationFilters(d, { amountPreset: "25k_plus" })
      );
      expect(high.map((d) => d._id)).toEqual(["don-3"]);
    });

    it("filters by custom min and max amount", () => {
      const range = mockDonations.filter((d) =>
        matchDonationFilters(d, { minAmount: 1000, maxAmount: 10000 })
      );
      expect(range.map((d) => d._id)).toEqual(["don-1"]);
    });

    it("filters by allocation target (family, event, general)", () => {
      const familyTarget = mockDonations.filter((d) =>
        matchDonationFilters(d, { allocationTarget: "family" })
      );
      expect(familyTarget.map((d) => d._id)).toEqual(["don-1", "don-4"]);

      const eventTarget = mockDonations.filter((d) =>
        matchDonationFilters(d, { allocationTarget: "event" })
      );
      expect(eventTarget.map((d) => d._id)).toEqual(["don-2"]);

      const generalTarget = mockDonations.filter((d) =>
        matchDonationFilters(d, { allocationTarget: "general" })
      );
      expect(generalTarget.map((d) => d._id)).toEqual(["don-3"]);
    });

    it("filters by family classification", () => {
      const orphanDonations = mockDonations.filter((d) =>
        matchDonationFilters(d, { classification: "orphan" })
      );
      expect(orphanDonations.map((d) => d._id)).toEqual(["don-1"]);

      const singleMotherDonations = mockDonations.filter((d) =>
        matchDonationFilters(d, { classification: "single_mother" })
      );
      expect(singleMotherDonations.map((d) => d._id)).toEqual(["don-4"]);
    });

    it("filters by verification and receipt status", () => {
      const withReceipt = mockDonations.filter((d) =>
        matchDonationFilters(d, { hasReceipt: true })
      );
      expect(withReceipt.map((d) => d._id)).toEqual(["don-1", "don-3"]);

      const pendingVerify = mockDonations.filter((d) =>
        matchDonationFilters(d, { verificationStatus: "pending" })
      );
      expect(pendingVerify.map((d) => d._id)).toEqual(["don-2"]);
    });

    it("handles in-kind donations properly without error when amount is undefined", () => {
      const inKindOnly = mockDonations.filter((d) =>
        matchDonationFilters(d, { donationType: "in_kind" })
      );
      expect(inKindOnly.map((d) => d._id)).toEqual(["don-4"]);

      // Min amount filter shouldn't match in-kind item
      const minFiltered = mockDonations.filter((d) =>
        matchDonationFilters(d, { minAmount: 100 })
      );
      expect(minFiltered.find((d) => d._id === "don-4")).toBeUndefined();
    });

    it("hides soft-deleted donations by default (active_only)", () => {
      const items = [
        { _id: "live-1", amount: 100, isDeleted: false },
        { _id: "dead-1", amount: 200, isDeleted: true },
        { _id: "live-2", amount: 300 },
      ];

      const defaultFiltered = items.filter((d) => matchDonationFilters(d, {}));
      expect(defaultFiltered.map((d) => d._id)).toEqual(["live-1", "live-2"]);

      const activeOnlyExplicit = items.filter((d) =>
        matchDonationFilters(d, { deletedFilter: "active_only" })
      );
      expect(activeOnlyExplicit.map((d) => d._id)).toEqual(["live-1", "live-2"]);
    });

    it("includes soft-deleted donations when deletedFilter is include_deleted", () => {
      const items = [
        { _id: "live-1", amount: 100, isDeleted: false },
        { _id: "dead-1", amount: 200, isDeleted: true },
        { _id: "live-2", amount: 300 },
      ];

      const includeDeleted = items.filter((d) =>
        matchDonationFilters(d, { deletedFilter: "include_deleted" })
      );
      expect(includeDeleted.map((d) => d._id)).toEqual(["live-1", "dead-1", "live-2"]);
    });

    it("returns only soft-deleted donations when deletedFilter is deleted_only", () => {
      const items = [
        { _id: "live-1", amount: 100, isDeleted: false },
        { _id: "dead-1", amount: 200, isDeleted: true },
        { _id: "live-2", amount: 300 },
      ];

      const deletedOnly = items.filter((d) =>
        matchDonationFilters(d, { deletedFilter: "deleted_only" })
      );
      expect(deletedOnly.map((d) => d._id)).toEqual(["dead-1"]);
    });

    it("counts deletedFilter in active extended filter count when not active_only", () => {
      expect(countActiveDonationExtendedFilters({ deletedFilter: "active_only" })).toBe(0);
      expect(countActiveDonationExtendedFilters({ deletedFilter: "include_deleted" })).toBe(1);
      expect(countActiveDonationExtendedFilters({ deletedFilter: "deleted_only" })).toBe(1);
    });

    describe("Real-world MongoDB record normalization & edge cases", () => {
      it("matches classification when stored as an array of strings on MongoDB record", () => {
        const donationWithArray = {
          _id: "mongo-1",
          amount: 1000,
          familyClassification: ["orphan", "single_mother"],
        };
        expect(matchDonationFilters(donationWithArray, { classification: "orphan" })).toBe(true);
        expect(matchDonationFilters(donationWithArray, { classification: "single_mother" })).toBe(true);
        expect(matchDonationFilters(donationWithArray, { classification: "old_age" })).toBe(false);
      });

      it("matches classification when located on nested family object", () => {
        const donationNestedArray = {
          _id: "mongo-2",
          family: {
            familyName: "Ali Family",
            familyClassification: ["disabled_disease"],
          },
        };
        const donationNestedString = {
          _id: "mongo-3",
          family: {
            familyName: "Bekele Family",
            classification: "old_age",
          },
        };

        expect(matchDonationFilters(donationNestedArray, { classification: "disabled_disease" })).toBe(true);
        expect(matchDonationFilters(donationNestedString, { classification: "old_age" })).toBe(true);
        expect(matchDonationFilters(donationNestedString, { classification: "orphan" })).toBe(false);
      });

      it("supports filtering by filters.familyClassification key", () => {
        const donation = {
          _id: "mongo-4",
          familyClassification: ["orphan"],
        };
        expect(matchDonationFilters(donation, { familyClassification: "orphan" })).toBe(true);
        expect(matchDonationFilters(donation, { familyClassification: "disabled_disease" })).toBe(false);
      });

      it("normalizes online Chapa donations via source === 'chapa' or tx_ref", () => {
        const onlineChapaSource = {
          _id: "chapa-1",
          source: "chapa",
          paymentMethod: "", // empty or omitted
        };
        const onlineChapaCard = {
          _id: "chapa-2",
          source: "chapa",
          paymentMethod: "card",
        };
        const onlineChapaTxRef = {
          _id: "chapa-3",
          tx_ref: "tx-abc-123456",
          paymentMethod: "",
        };

        expect(matchDonationFilters(onlineChapaSource, { paymentMethod: "chapa" })).toBe(true);
        expect(matchDonationFilters(onlineChapaCard, { paymentMethod: "chapa" })).toBe(true);
        expect(matchDonationFilters(onlineChapaTxRef, { paymentMethod: "chapa" })).toBe(true);
      });

      it("normalizes Cash / Manual donations with source === 'manual' or bank_transfer", () => {
        const manualBank = {
          _id: "manual-1",
          paymentMethod: "bank_transfer",
        };
        const manualSource = {
          _id: "manual-2",
          source: "manual",
          paymentMethod: "",
        };
        const explicitCash = {
          _id: "manual-3",
          paymentMethod: "cash",
        };

        expect(matchDonationFilters(manualBank, { paymentMethod: "cash" })).toBe(true);
        expect(matchDonationFilters(manualSource, { paymentMethod: "cash" })).toBe(true);
        expect(matchDonationFilters(explicitCash, { paymentMethod: "cash" })).toBe(true);
      });

      it("normalizes CBE Birr aliases (cbe, cbebirr, cbe_birr)", () => {
        const cbe1 = { _id: "cbe-1", paymentMethod: "cbe" };
        const cbe2 = { _id: "cbe-2", paymentMethod: "cbebirr" };
        const cbe3 = { _id: "cbe-3", paymentMethod: "cbe_birr" };
        const other = { _id: "tele-1", paymentMethod: "telebirr" };

        expect(matchDonationFilters(cbe1, { paymentMethod: "cbe_birr" })).toBe(true);
        expect(matchDonationFilters(cbe2, { paymentMethod: "cbe_birr" })).toBe(true);
        expect(matchDonationFilters(cbe3, { paymentMethod: "cbe_birr" })).toBe(true);
        expect(matchDonationFilters(other, { paymentMethod: "cbe_birr" })).toBe(false);
      });

      it("infers verified status on real MongoDB records where verificationStatus is undefined", () => {
        const receivedDonation = {
          _id: "status-received",
          status: "received",
          // verificationStatus is undefined
        };
        const completedDonation = {
          _id: "status-completed",
          status: "completed",
        };
        const verifiedTimestamp = {
          _id: "verified-timestamp",
          verifiedAt: "2026-03-01T12:00:00Z",
        };
        const pendingStatus = {
          _id: "status-pledged",
          status: "pledged",
        };

        expect(matchDonationFilters(receivedDonation, { verificationStatus: "verified" })).toBe(true);
        expect(matchDonationFilters(completedDonation, { verificationStatus: "verified" })).toBe(true);
        expect(matchDonationFilters(verifiedTimestamp, { verificationStatus: "verified" })).toBe(true);
        expect(matchDonationFilters(pendingStatus, { verificationStatus: "verified" })).toBe(false);
      });

      it("infers pending status on real MongoDB records when status is pledged or pending", () => {
        const pledgedDonation = {
          _id: "status-pledged",
          status: "pledged",
        };
        const pendingDonation = {
          _id: "status-pending",
          status: "pending",
        };
        const verifiedRecord = {
          _id: "status-verified",
          status: "received",
          verificationStatus: "verified",
        };

        expect(matchDonationFilters(pledgedDonation, { verificationStatus: "pending" })).toBe(true);
        expect(matchDonationFilters(pendingDonation, { verificationStatus: "pending" })).toBe(true);
        expect(matchDonationFilters(verifiedRecord, { verificationStatus: "pending" })).toBe(false);
      });

      it("identifies receipt ready donations via isChapaDonation or receiptUrl", () => {
        const onlineChapa = {
          _id: "receipt-chapa",
          tx_ref: "tx-receipt-test-1",
        };
        const manualWithUrl = {
          _id: "receipt-manual",
          receiptUrl: "https://amana.org/receipts/proof.jpg",
        };
        const noReceipt = {
          _id: "no-receipt",
          status: "pledged",
        };

        expect(matchDonationFilters(onlineChapa, { hasReceipt: true })).toBe(true);
        expect(matchDonationFilters(manualWithUrl, { hasReceipt: true })).toBe(true);
        expect(matchDonationFilters(noReceipt, { hasReceipt: true })).toBe(false);
      });

      it("strictly excludes beneficiary donations when allocationTarget is general", () => {
        const pureGeneral = {
          _id: "gen-1",
          amount: 500,
        };
        const beneficiaryAssignedId = {
          _id: "ben-1",
          beneficiaryId: "b-123",
        };
        const beneficiaryAssignedObj = {
          _id: "ben-2",
          beneficiary: { name: "Fatima" },
        };

        expect(matchDonationFilters(pureGeneral, { allocationTarget: "general" })).toBe(true);
        expect(matchDonationFilters(beneficiaryAssignedId, { allocationTarget: "general" })).toBe(false);
        expect(matchDonationFilters(beneficiaryAssignedObj, { allocationTarget: "general" })).toBe(false);
      });

      it("filters records within date range using receivedAt or createdAt", () => {
        const marchDonation = {
          _id: "d-march",
          receivedAt: "2026-03-15T14:30:00.000Z",
        };
        const febDonation = {
          _id: "d-feb",
          createdAt: "2026-02-20T10:00:00.000Z",
        };
        const aprilDonation = {
          _id: "d-april",
          receivedAt: "2026-04-05T08:00:00.000Z",
        };

        const marchRange = {
          startDate: "2026-03-01",
          endDate: "2026-03-31",
        };

        expect(matchDonationFilters(marchDonation, marchRange)).toBe(true);
        expect(matchDonationFilters(febDonation, marchRange)).toBe(false);
        expect(matchDonationFilters(aprilDonation, marchRange)).toBe(false);

        // Single bound tests
        expect(matchDonationFilters(marchDonation, { startDate: "2026-03-01" })).toBe(true);
        expect(matchDonationFilters(febDonation, { startDate: "2026-03-01" })).toBe(false);
        expect(matchDonationFilters(marchDonation, { endDate: "2026-03-31" })).toBe(true);
        expect(matchDonationFilters(aprilDonation, { endDate: "2026-03-31" })).toBe(false);
      });

      it("detects soft deletions via deletedAt timestamp or userSoftDeleted flag", () => {
        const live = { _id: "live-real", amount: 100 };
        const deletedByTimestamp = {
          _id: "del-ts",
          amount: 200,
          deletedAt: "2026-02-01T10:00:00Z",
        };
        const deletedByFlag = {
          _id: "del-flag",
          amount: 300,
          userSoftDeleted: true,
        };

        // Default active_only hides both
        expect(matchDonationFilters(live, {})).toBe(true);
        expect(matchDonationFilters(deletedByTimestamp, {})).toBe(false);
        expect(matchDonationFilters(deletedByFlag, {})).toBe(false);

        // deleted_only shows both
        expect(matchDonationFilters(live, { deletedFilter: "deleted_only" })).toBe(false);
        expect(matchDonationFilters(deletedByTimestamp, { deletedFilter: "deleted_only" })).toBe(true);
        expect(matchDonationFilters(deletedByFlag, { deletedFilter: "deleted_only" })).toBe(true);

        // include_deleted shows all
        expect(matchDonationFilters(live, { deletedFilter: "include_deleted" })).toBe(true);
        expect(matchDonationFilters(deletedByTimestamp, { deletedFilter: "include_deleted" })).toBe(true);
        expect(matchDonationFilters(deletedByFlag, { deletedFilter: "include_deleted" })).toBe(true);
      });
    });
  });
});
