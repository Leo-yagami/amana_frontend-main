import { describe, it, expect } from "vitest";
import { updateMemberInList, syncFamilyHeadWithMembers } from "../familyMemberUtils";

describe("familyMemberUtils", () => {
  const sampleMembers = [
    { fullName: "Amina", ageGroup: "adult", isFamilyHead: true, gender: "female" },
    { fullName: "Ismael", ageGroup: "child", isFamilyHead: false, gender: "male" },
  ];

  it("updates target member by index while preserving others", () => {
    const updated = updateMemberInList(sampleMembers, 1, {
      fullName: "Ismael Ahmed",
      ageGroup: "child",
      isFamilyHead: false,
      gender: "male",
      age: 10,
    });
    expect(updated[1].fullName).toBe("Ismael Ahmed");
    expect(updated[1].age).toBe(10);
    expect(updated[0].fullName).toBe("Amina");
  });

  it("updates familyHead when member is marked as head", () => {
    const updated = updateMemberInList(sampleMembers, 1, {
      fullName: "Ismael",
      ageGroup: "adult",
      isFamilyHead: true,
      gender: "male",
    });
    const { members, familyHead } = syncFamilyHeadWithMembers(updated);
    expect(familyHead).toBe("Ismael");
    expect(members[0].isFamilyHead).toBe(false);
    expect(members[1].isFamilyHead).toBe(true);
  });
});
