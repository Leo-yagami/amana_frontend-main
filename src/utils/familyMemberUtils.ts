export interface MemberRecord {
  _id?: string;
  id?: string;
  fullName: string;
  age?: number | string | null;
  ageGroup: "child" | "teen" | "adult" | string;
  gender?: string;
  relationshipToHead?: string;
  isFamilyHead?: boolean;
  isHead?: boolean;
  education?: string;
  educationStatus?: string;
  healthStatus?: string;
  occupation?: string;
  monthlyIncome?: number | string | null;
  photoUrl?: string;
  isOrphan?: boolean;
  orphanType?: string;
  memberClassification?: string;
  notes?: string;
}

export function updateMemberInList<T extends MemberRecord>(
  members: T[],
  indexOrId: number | string,
  updatedData: Partial<T>
): T[] {
  const isSettingHead = updatedData.isFamilyHead === true || updatedData.isHead === true;

  return members.map((m, idx) => {
    const isTarget =
      typeof indexOrId === "number"
        ? idx === indexOrId
        : m._id === indexOrId || m.id === indexOrId;
    if (!isTarget) {
      if (isSettingHead) {
        return { ...m, isFamilyHead: false, isHead: false };
      }
      return m;
    }
    return { ...m, ...updatedData };
  });
}

export function syncFamilyHeadWithMembers<T extends MemberRecord>(
  members: T[],
  preferredHeadName?: string
): { members: T[]; familyHead: string } {
  let headName = preferredHeadName;
  if (!headName) {
    const head = members.find((m) => m.isFamilyHead || m.isHead);
    headName = head?.fullName || members[0]?.fullName || "";
  }
  const normalizedMembers = members.map((m) => ({
    ...m,
    isFamilyHead: m.fullName === headName,
    isHead: m.fullName === headName,
  }));
  return { members: normalizedMembers, familyHead: headName };
}
