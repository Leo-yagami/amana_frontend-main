import { describe, it, expect } from "vitest";
import {
  isFamilyIncomplete,
  getEffectiveRegistrationStatus,
  canVerifyFamily,
} from "../familyStatus";

describe("familyStatus utility functions", () => {
  describe("isFamilyIncomplete", () => {
    it("returns true when familyHead is missing or whitespace only", () => {
      expect(isFamilyIncomplete({ familyHead: undefined })).toBe(true);
      expect(isFamilyIncomplete({ familyHead: null })).toBe(true);
      expect(isFamilyIncomplete({ familyHead: "" })).toBe(true);
      expect(isFamilyIncomplete({ familyHead: "   " })).toBe(true);
    });

    it("returns true when familyHead is placeholder (Unknown Head / N/A)", () => {
      expect(isFamilyIncomplete({ familyHead: "Unknown Head" })).toBe(true);
      expect(isFamilyIncomplete({ familyHead: "unknown head" })).toBe(true);
      expect(isFamilyIncomplete({ familyHead: "N/A" })).toBe(true);
      expect(isFamilyIncomplete({ familyHead: "n/a" })).toBe(true);
    });

    it("returns true when registrationStatus is incomplete regardless of head", () => {
      expect(
        isFamilyIncomplete({ familyHead: "Abebe Kebede", registrationStatus: "incomplete" })
      ).toBe(true);
    });

    it("returns false when family has a real head and is not marked incomplete", () => {
      expect(
        isFamilyIncomplete({ familyHead: "Abebe Kebede", registrationStatus: "pending" })
      ).toBe(false);
      expect(
        isFamilyIncomplete({ familyHead: "Fatima Ahmed", registrationStatus: "verified" })
      ).toBe(false);
    });
  });

  describe("getEffectiveRegistrationStatus", () => {
    it("forces status to 'incomplete' if family has no head", () => {
      expect(
        getEffectiveRegistrationStatus({ familyHead: "", registrationStatus: "pending" })
      ).toBe("incomplete");
      expect(
        getEffectiveRegistrationStatus({ familyHead: undefined, registrationStatus: "verified" })
      ).toBe("incomplete");
    });

    it("preserves status if family has a valid head", () => {
      expect(
        getEffectiveRegistrationStatus({ familyHead: "Abebe", registrationStatus: "verified" })
      ).toBe("verified");
      expect(
        getEffectiveRegistrationStatus({ familyHead: "Abebe", registrationStatus: "pending" })
      ).toBe("pending");
    });
  });

  describe("canVerifyFamily", () => {
    it("disallows verification if family is incomplete", () => {
      const res = canVerifyFamily({ familyHead: "" });
      expect(res.allowed).toBe(false);
      expect(res.reason).toContain("head");
    });

    it("allows verification if family has a valid head", () => {
      const res = canVerifyFamily({ familyHead: "Abebe Kebede", registrationStatus: "pending" });
      expect(res.allowed).toBe(true);
      expect(res.reason).toBeUndefined();
    });
  });
});
