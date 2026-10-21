import { Family } from "@/types/api";

export interface ClassificationCounts {
  orphan: number;
  disabled_disease: number;
  old_age: number;
  single_mother: number;
  mixed: number;
}

export interface MemberClassificationCounts extends ClassificationCounts {
  totalMembers: number;
}

export interface ClassificationStatsResult {
  counts: ClassificationCounts;
  memberCounts: MemberClassificationCounts;
  totalVerified: number;
  totalClassified: number;
  memberTotalClassified: number;
}

const VALID_KEYS = ["orphan", "disabled_disease", "old_age", "single_mother"] as const;

export function calculateClassificationStats(families: Family[]): ClassificationStatsResult {
  const counts: ClassificationCounts = {
    orphan: 0,
    disabled_disease: 0,
    old_age: 0,
    single_mother: 0,
    mixed: 0,
  };

  const memberCounts: MemberClassificationCounts = {
    orphan: 0,
    disabled_disease: 0,
    old_age: 0,
    single_mother: 0,
    mixed: 0,
    totalMembers: 0,
  };

  let totalVerified = 0;

  if (!families || families.length === 0) {
    return {
      counts,
      memberCounts,
      totalVerified: 0,
      totalClassified: 0,
      memberTotalClassified: 0,
    };
  }

  families.forEach((family) => {
    if (family.registrationStatus !== "verified") return;
    totalVerified++;

    // Collect valid categories from family.familyClassification
    const classSet = new Set<string>();
    if (Array.isArray(family.familyClassification)) {
      family.familyClassification.forEach((c) => {
        if (VALID_KEYS.includes(c as (typeof VALID_KEYS)[number])) {
          classSet.add(c);
        }
      });
    }

    const uniqueClasses = Array.from(classSet);

    if (uniqueClasses.length > 1) {
      counts.mixed++;
    } else if (uniqueClasses.length === 1) {
      const key = uniqueClasses[0] as keyof ClassificationCounts;
      counts[key]++;
    }

    (family.members || []).forEach((m: any) => {
      memberCounts.totalMembers++;
      const mc = m.memberClassification;
      if (mc && VALID_KEYS.includes(mc)) {
        memberCounts[mc as keyof ClassificationCounts]++;
      }
    });
  });

  const totalClassified =
    counts.orphan +
    counts.disabled_disease +
    counts.old_age +
    counts.single_mother +
    counts.mixed;

  const memberTotalClassified =
    memberCounts.orphan +
    memberCounts.disabled_disease +
    memberCounts.old_age +
    memberCounts.single_mother;

  return {
    counts,
    memberCounts,
    totalVerified,
    totalClassified,
    memberTotalClassified,
  };
}
