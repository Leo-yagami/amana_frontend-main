export type RegistrationStatus = "incomplete" | "pending" | "verified" | "rejected";

export interface FamilyStatusInput {
  familyHead?: string | null;
  registrationStatus?: string | null;
  [key: string]: any;
}

/**
 * Determines whether a family is incomplete due to missing a valid family head
 * or explicit incomplete registration status.
 */
export function isFamilyIncomplete(family?: FamilyStatusInput | null): boolean {
  if (!family) return true;

  if (family.registrationStatus === "incomplete") {
    return true;
  }

  const head = family.familyHead;
  if (!head || typeof head !== "string") {
    return true;
  }

  const trimmed = head.trim();
  if (trimmed === "") {
    return true;
  }

  const lower = trimmed.toLowerCase();
  if (lower === "unknown head" || lower === "unknown" || lower === "n/a" || lower === "none" || lower === "-") {
    return true;
  }

  return false;
}

/**
 * Returns the effective registration status of a family.
 * If the family has no valid head, it is guaranteed to return "incomplete".
 */
export function getEffectiveRegistrationStatus(
  family?: FamilyStatusInput | null
): RegistrationStatus {
  if (isFamilyIncomplete(family)) {
    return "incomplete";
  }

  const status = family?.registrationStatus as RegistrationStatus | undefined;
  if (status && ["verified", "pending", "rejected", "incomplete"].includes(status)) {
    return status;
  }

  return "pending";
}

/**
 * Checks whether a family meets prerequisites for verification.
 * A family cannot be verified without a family head.
 */
export function canVerifyFamily(
  family?: FamilyStatusInput | null
): { allowed: boolean; reason?: string } {
  if (isFamilyIncomplete(family)) {
    return {
      allowed: false,
      reason: "Family has no family head assigned. Please edit the family to add a head first.",
    };
  }

  return { allowed: true };
}
