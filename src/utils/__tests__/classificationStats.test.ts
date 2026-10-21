import { describe, it, expect } from "vitest";
import { calculateClassificationStats } from "../classificationStats";
import { Family } from "@/types/api";

describe("calculateClassificationStats", () => {
  it("counts single category families under their respective key", () => {
    const families = [
      {
        _id: "1",
        registrationStatus: "verified",
        familyClassification: ["orphan"],
        members: [{ memberClassification: "orphan" }],
      },
      {
        _id: "2",
        registrationStatus: "verified",
        familyClassification: ["single_mother"],
        members: [{ memberClassification: "single_mother" }],
      },
      {
        _id: "3",
        registrationStatus: "verified",
        familyClassification: ["disabled_disease"],
        members: [{ memberClassification: "disabled_disease" }],
      },
      {
        _id: "4",
        registrationStatus: "verified",
        familyClassification: ["old_age"],
        members: [{ memberClassification: "old_age" }],
      },
    ] as unknown as Family[];

    const result = calculateClassificationStats(families);
    expect(result.counts.orphan).toBe(1);
    expect(result.counts.single_mother).toBe(1);
    expect(result.counts.disabled_disease).toBe(1);
    expect(result.counts.old_age).toBe(1);
    expect(result.counts.mixed).toBe(0);
    expect(result.totalVerified).toBe(4);
    expect(result.totalClassified).toBe(4);
    expect(result.memberCounts.orphan).toBe(1);
    expect(result.memberCounts.single_mother).toBe(1);
    expect(result.memberCounts.disabled_disease).toBe(1);
    expect(result.memberCounts.old_age).toBe(1);
    expect(result.memberCounts.totalMembers).toBe(4);
    expect(result.memberTotalClassified).toBe(4);
  });

  it("counts families with 2+ classifications strictly under mixed", () => {
    const families = [
      {
        _id: "1",
        registrationStatus: "verified",
        familyClassification: ["orphan", "single_mother"],
        members: [
          { memberClassification: "orphan" },
          { memberClassification: "single_mother" },
        ],
      },
    ] as unknown as Family[];

    const result = calculateClassificationStats(families);
    expect(result.counts.mixed).toBe(1);
    expect(result.counts.orphan).toBe(0);
    expect(result.counts.single_mother).toBe(0);
    expect(result.totalVerified).toBe(1);
    expect(result.totalClassified).toBe(1);
    expect(result.memberCounts.orphan).toBe(1);
    expect(result.memberCounts.single_mother).toBe(1);
    expect(result.memberCounts.totalMembers).toBe(2);
    expect(result.memberTotalClassified).toBe(2);
  });

  it("does not count pending, incomplete, or rejected families in classification stats", () => {
    const families = [
      {
        _id: "1",
        registrationStatus: "pending",
        familyClassification: ["orphan"],
        members: [{ memberClassification: "orphan" }],
      },
      {
        _id: "2",
        registrationStatus: "incomplete",
        familyClassification: ["single_mother"],
        members: [{ memberClassification: "single_mother" }],
      },
      {
        _id: "3",
        registrationStatus: "verified",
        familyClassification: [],
        members: [{ fullName: "John Doe" }],
      },
    ] as unknown as Family[];

    const result = calculateClassificationStats(families);
    expect(result.counts.orphan).toBe(0);
    expect(result.counts.single_mother).toBe(0);
    expect(result.counts.mixed).toBe(0);
    expect(result.totalVerified).toBe(1);
    expect(result.totalClassified).toBe(0);
    expect(result.memberTotalClassified).toBe(0);
    expect(result.memberCounts.totalMembers).toBe(1);
  });

  it("never defaults verified families without classification to orphan", () => {
    const families = [
      {
        _id: "1",
        registrationStatus: "verified",
        familyClassification: [],
        members: [],
      },
    ] as unknown as Family[];

    const result = calculateClassificationStats(families);
    expect(result.counts.orphan).toBe(0);
    expect(result.totalVerified).toBe(1);
    expect(result.totalClassified).toBe(0);
  });

  it("handles empty or undefined families cleanly", () => {
    const result = calculateClassificationStats([]);
    expect(result.totalVerified).toBe(0);
    expect(result.totalClassified).toBe(0);
    expect(result.memberTotalClassified).toBe(0);
    expect(result.counts.orphan).toBe(0);
  });
});
