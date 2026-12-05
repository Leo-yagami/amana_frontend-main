import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import { normalizeSupportHistoryList } from "@/utils/supportHistory";
import type { PaginatedResponse, SupportHistory } from "@/types/api";
import * as FamilyVerificationModule from "../components/verification/FamilyVerificationModal";

describe("FamilyProfile1 & BatchVerificationWizardModal regression suite", () => {
  const familyProfileCode = fs.readFileSync(
    path.resolve(__dirname, "../FamilyProfile1.tsx"),
    "utf-8"
  );
  const batchWizardCode = fs.readFileSync(
    path.resolve(__dirname, "../components/verification/BatchVerificationWizardModal.tsx"),
    "utf-8"
  );

  describe("normalizeSupportHistoryList", () => {
    const sampleItem: SupportHistory = {
      id: "sup-1",
      targetType: "family",
      supportType: "financial",
      supportDate: "2026-10-12T00:00:00.000Z",
      amountValue: 2500,
      currency: "ETB",
      createdAt: "2026-10-12T00:00:00.000Z",
      updatedAt: "2026-10-12T00:00:00.000Z",
    };

    it("returns direct backend SupportHistory arrays as-is (including Mongo _id)", () => {
      const result = normalizeSupportHistoryList([{ ...sampleItem, _id: "mongo-sup-1" }]);
      expect(result).toHaveLength(1);
      expect(result[0]._id).toBe("mongo-sup-1");
      expect(result[0].id).toBe("sup-1");
    });

    it("unwraps PaginatedResponse<SupportHistory> envelopes", () => {
      const envelope: PaginatedResponse<SupportHistory> = {
        data: [sampleItem],
        pagination: { total: 1, page: 1, limit: 50, totalPages: 1 },
      };
      const result = normalizeSupportHistoryList(envelope);
      expect(result).toHaveLength(1);
      expect(result[0].supportType).toBe("financial");
    });

    it("falls back safely to empty array on nullish or malformed payloads", () => {
      expect(normalizeSupportHistoryList(null)).toEqual([]);
      expect(normalizeSupportHistoryList(undefined)).toEqual([]);
      expect(normalizeSupportHistoryList({} as unknown as PaginatedResponse<SupportHistory>)).toEqual([]);
    });
  });

  describe("FamilyVerificationModal ESM exports & BatchVerificationWizardModal sheet layout", () => {
    it("exports SheetHandle, CLASSIFICATION_OPTIONS, and default component at runtime", () => {
      expect(typeof FamilyVerificationModule.SheetHandle).toBe("function");
      expect(Array.isArray(FamilyVerificationModule.CLASSIFICATION_OPTIONS)).toBe(true);
      expect(FamilyVerificationModule.CLASSIFICATION_OPTIONS).toHaveLength(4);
      expect(FamilyVerificationModule.default).toBeDefined();
    });

    it("positions BatchVerificationWizardModal via flex alignment without offset left/top/translate overrides", () => {
      expect(batchWizardCode).toContain("self-end");
      expect(batchWizardCode).toContain("sm:self-center");
      expect(batchWizardCode).not.toContain("sm:left-[50%]");
      expect(batchWizardCode).not.toContain("sm:top-[50%]");
      expect(batchWizardCode).not.toContain("sm:translate-x-[-50%]");
      expect(batchWizardCode).not.toContain("sm:translate-y-[-50%]");
    });
  });

  describe("FamilyProfile1 runtime safety & permissions", () => {
    it("passes evaluated boolean canEditRecord(family.createdBy) to MemberProfileModal", () => {
      expect(familyProfileCode).toContain("canEdit={canEditRecord(family.createdBy)}");
      expect(familyProfileCode).not.toMatch(/canEdit=\{canEditRecord\}/);
    });

    it("normalizes supportHistoryApi.getAll responses cleanly", () => {
      expect(familyProfileCode).toContain("normalizeSupportHistoryList(response.data)");
    });

    it("gates mobile dock overflow edit actions behind canEditRecord(family.createdBy)", () => {
      const dockIdx = familyProfileCode.indexOf("Mobile bottom dock");
      const dockEndIdx = familyProfileCode.indexOf("── Modals", dockIdx);
      expect(dockIdx).toBeGreaterThan(-1);
      expect(dockEndIdx).toBeGreaterThan(dockIdx);
      const dockSection = familyProfileCode.slice(dockIdx, dockEndIdx);
      expect(dockSection).toContain("canEditRecord(family.createdBy)");
      expect(dockSection).toContain("No Edit Access");
    });
  });
});
