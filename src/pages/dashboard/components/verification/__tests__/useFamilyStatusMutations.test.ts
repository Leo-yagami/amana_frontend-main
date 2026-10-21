import { describe, it, expect } from "vitest";
import { buildPendingPayload } from "../useFamilyStatusMutations";
import { Family } from "@/types/api";

describe("buildPendingPayload", () => {
  it("preserves familyClassification and member classifications when reverting to pending", () => {
    const family: Partial<Family> = {
      _id: "fam-123",
      registrationStatus: "verified",
      isVerified: true,
      familyClassification: ["orphan", "single_mother"],
      members: [
        {
          fullName: "Fatima",
          ageGroup: "child",
          memberClassification: "orphan",
        } as any,
        {
          fullName: "Amina",
          ageGroup: "adult",
          memberClassification: "single_mother",
        } as any,
      ],
    };

    const payload = buildPendingPayload(family as Family);

    expect(payload.isVerified).toBe(false);
    expect(payload.registrationStatus).toBe("pending");
    expect(payload.familyClassification).toEqual(["orphan", "single_mother"]);
    expect(payload.members).toHaveLength(2);
    expect(payload.members![0].memberClassification).toBe("orphan");
    expect(payload.members![1].memberClassification).toBe("single_mother");
  });

  it("handles family with no prior classification cleanly", () => {
    const family: Partial<Family> = {
      _id: "fam-456",
      registrationStatus: "verified",
      isVerified: true,
      familyClassification: [],
      members: [
        {
          fullName: "Ahmed",
          ageGroup: "adult",
        } as any,
      ],
    };

    const payload = buildPendingPayload(family as Family);

    expect(payload.isVerified).toBe(false);
    expect(payload.registrationStatus).toBe("pending");
    expect(payload.familyClassification).toEqual([]);
    expect(payload.members![0].memberClassification).toBeNull();
  });
});
