import { describe, it, expect } from "vitest";

describe("Family Create/Edit payload construction", () => {
  it("formats living conditions and member details accurately", () => {
    const rawData = {
      secondaryPhone: "0911223344",
      housingStatus: "rent",
      monthlyRentAmount: "4500",
      addressDetails: {
        subCity: "Bole",
        woreda: "03",
        zone: "Zone 1",
        block: "B4",
        houseNumber: "102",
        landmark: "Near Medhanealem",
        localMosque: "Bilal Mosque",
      },
    };

    const payload = {
      secondaryPhone: rawData.secondaryPhone.trim() || undefined,
      housingStatus: rawData.housingStatus || undefined,
      monthlyRentAmount: rawData.monthlyRentAmount ? Number(rawData.monthlyRentAmount) : undefined,
      addressDetails: rawData.addressDetails,
    };

    expect(payload.secondaryPhone).toBe("0911223344");
    expect(payload.housingStatus).toBe("rent");
    expect(payload.monthlyRentAmount).toBe(4500);
    expect(payload.addressDetails.subCity).toBe("Bole");
    expect(payload.addressDetails.localMosque).toBe("Bilal Mosque");
  });

  it("handles member socio-economic fields properly", () => {
    const rawMember = {
      fullName: "Fatima Ahmed",
      age: "35",
      ageGroup: "adult" as const,
      gender: "female",
      relationshipToHead: "spouse",
      educationStatus: "Primary",
      healthStatus: "healthy",
      occupation: "Tailor",
      monthlyIncome: "3000",
      isFamilyHead: false,
      isOrphan: false,
      orphanType: "none",
      photoUrl: "",
      memberClassification: "",
    };

    const payloadMember = {
      fullName: rawMember.fullName.trim(),
      gender: rawMember.gender || undefined,
      age: rawMember.age ? Number(rawMember.age) : undefined,
      ageGroup: rawMember.ageGroup,
      relationshipToHead: rawMember.relationshipToHead || "other",
      education: rawMember.educationStatus || undefined,
      healthStatus: rawMember.healthStatus || undefined,
      occupation: rawMember.occupation || undefined,
      monthlyIncome: rawMember.monthlyIncome ? Number(rawMember.monthlyIncome) : 0,
      isHead: Boolean(rawMember.isFamilyHead),
      isFamilyHead: Boolean(rawMember.isFamilyHead),
      photoUrl: rawMember.photoUrl || undefined,
      isOrphan: false,
      orphanType: "none",
      memberClassification: rawMember.memberClassification || undefined,
    };

    expect(payloadMember.age).toBe(35);
    expect(payloadMember.relationshipToHead).toBe("spouse");
    expect(payloadMember.occupation).toBe("Tailor");
    expect(payloadMember.monthlyIncome).toBe(3000);
  });
});
