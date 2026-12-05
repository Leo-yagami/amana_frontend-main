// /**
//  * Donor thank-you button state machine helpers.
//  *
//  * Extracted as pure functions so they are trivially unit-testable
//  * without rendering any React component.
//  */

// import type { TopDonor } from "@/types/api";

// export type ThankyState = "idle" | "sending" | "sent";

// export const THANKED_STORAGE_KEY = "amana_thanked_donors";

// /**
//  * Normalise a raw donor id (may be a MongoDB ObjectId object or string)
//  * to a plain string suitable for Set membership checks.
//  */
// export function normaliseDonorId(
//   _id: unknown,
//   id: unknown,
//   fallback: number | string = ""
// ): string {
//   return String(_id || id || fallback);
// }

// /**
//  * Derive the visual button state for a single donor.
//  *
//  * Rules:
//  * 1. "sending" while HTTP request is in flight.
//  * 2. "idle" if a new badge was earned AFTER the last thank-you.
//  * 3. "sent" if in local session thankedSet or within 30-day monthly cooldown.
//  * 4. "idle" on annual anniversary or when cooldown has expired.
//  */
// export function deriveThankyState(
//   donor: TopDonor | string,
//   thankedSet: Set<string>,
//   thankingSet: Set<string>
// ): ThankyState {
//   const isObj = typeof donor === "object" && donor !== null;
//   const donorId = isObj ? normaliseDonorId(donor._id, donor.id) : String(donor || "");

//   if (thankingSet.has(donorId)) return "sending";

//   const now = Date.now();
//   const monthMs = 30 * 24 * 60 * 60 * 1000;

//   const lastThankStr = isObj ? donor.lastThankedAt : null;
//   const lastThank = lastThankStr ? new Date(lastThankStr) : null;

//   // New badge earned after last thank-you?
//   const badges = isObj && Array.isArray(donor.badges) ? donor.badges : [];
//   const hasNewBadge = badges.some((b) => {
//     if (!lastThank) return true;
//     return new Date(b.earnedAt).getTime() > lastThank.getTime();
//   });

//   // If a new badge was earned after last thank-you, unlock to idle so user can thank them
//   if (hasNewBadge && (thankedSet.has(donorId) || lastThank)) {
//     return "idle";
//   }

//   // If already thanked in session, return "sent"
//   if (thankedSet.has(donorId)) return "sent";

//   // If within 30-day monthly cooldown and no new badge, stay "sent"
//   if (lastThank && now - lastThank.getTime() < monthMs && !hasNewBadge) {
//     return "sent";
//   }

//   // Anniversary check: yearly multiples from first donation
//   const firstDonated = isObj ? donor.firstDonatedAt : null;
//   if (firstDonated) {
//     const elapsed = now - new Date(firstDonated).getTime();
//     const monthsSinceFirst = Math.floor(elapsed / monthMs);
//     const isAnniversary = monthsSinceFirst > 0 && monthsSinceFirst % 12 === 0;
//     if (isAnniversary && !lastThank) {
//       return "idle";
//     }
//   }

//   return "idle";
// }

// let memoryFallback: Record<string, string> = {};

// function getStorage() {
//   try {
//     if (typeof window !== "undefined" && window.sessionStorage) {
//       return window.sessionStorage;
//     }
//     if (typeof sessionStorage !== "undefined") {
//       return sessionStorage;
//     }
//   } catch {
//     // fallback
//   }
//   return {
//     getItem: (key: string) => memoryFallback[key] ?? null,
//     setItem: (key: string, val: string) => {
//       memoryFallback[key] = val;
//     },
//     clear: () => {
//       memoryFallback = {};
//     },
//   };
// }

// /** Reset in-memory storage (useful for isolated unit tests). */
// export function _resetMemoryStorage(): void {
//   memoryFallback = {};
// }

// /**
//  * Persist a Set<string> of thanked donor ids to sessionStorage.
//  * Silently swallows quota / security errors.
//  */
// export function persistThankedIds(ids: Set<string>): void {
//   if (ids.size === 0) return;
//   try {
//     getStorage().setItem(THANKED_STORAGE_KEY, JSON.stringify([...ids]));
//   } catch {
//     /* ignore — private-browsing, storage quota, etc. */
//   }
// }

// /**
//  * Restore thanked donor ids from sessionStorage.
//  * Returns an empty Set if nothing is stored or parsing fails.
//  */
// export function restoreThankedIds(): Set<string> {
//   try {
//     const raw = getStorage().getItem(THANKED_STORAGE_KEY);
//     if (!raw) return new Set();
//     const parsed = JSON.parse(raw);
//     if (!Array.isArray(parsed)) return new Set();
//     return new Set(parsed.filter((x): x is string => typeof x === "string"));
//   } catch {
//     return new Set();
//   }
// }

/**
 * Donor thank-you button state machine helpers.
 * Pure functions, trivially unit-testable.
 */

import type { TopDonor } from "@/types/api";

export type ThankyState = "idle" | "sending" | "sent";
/** donorId -> epoch ms of the thank-you sent from this browser */
export type ThankedMap = Map<string, number>;

// v2: value format changed from string[] to Record<string, number>
export const THANKED_STORAGE_KEY = "amana_thanked_donors_v2";

const MONTH_MS = 30 * 24 * 60 * 60 * 1000;

export function normaliseDonorId(
  _id: unknown,
  id: unknown,
  fallback: number | string = ""
): string {
  return String(_id || id || fallback);
}

const toMs = (v: unknown): number => {
  if (!v) return 0;
  const t = new Date(v as string).getTime();
  return Number.isNaN(t) ? 0 : t;
};

/**
 * Rules:
 * 1. "sending" while the request is in flight.
 * 2. Effective last thank-you = latest of server `lastThankedAt` and the local timestamp.
 * 3. Never thanked → "idle".
 * 4. Badge earned after the last thank-you → "idle".
 * 5. Thanked within 30 days → "sent", otherwise "idle".
 */
export function deriveThankyState(
  donor: TopDonor | string,
  thanked: ThankedMap,
  thanking: Set<string>
): ThankyState {
  const isObj = typeof donor === "object" && donor !== null;
  const donorId = isObj ? normaliseDonorId(donor._id, donor.id) : String(donor || "");

  if (thanking.has(donorId)) return "sending";

  const serverMs = isObj ? toMs(donor.lastThankedAt) : 0;
  const lastMs = Math.max(serverMs, thanked.get(donorId) ?? 0);
  if (!lastMs) return "idle";

  const badges = isObj && Array.isArray(donor.badges) ? donor.badges : [];
  if (badges.some((b) => toMs(b.earnedAt) > lastMs)) return "idle";

  return Date.now() - lastMs < MONTH_MS ? "sent" : "idle";
}

let memoryFallback: Record<string, string> = {};

function getStorage() {
  try {
    if (typeof window !== "undefined" && window.sessionStorage) {
      return window.sessionStorage;
    }
  } catch {
    // fallback
  }
  return {
    getItem: (key: string) => memoryFallback[key] ?? null,
    setItem: (key: string, val: string) => {
      memoryFallback[key] = val;
    },
  };
}

/** Reset in-memory storage (isolated unit tests). */
export function _resetMemoryStorage(): void {
  memoryFallback = {};
}

export function persistThankedIds(map: ThankedMap): void {
  if (map.size === 0) return;
  try {
    getStorage().setItem(THANKED_STORAGE_KEY, JSON.stringify(Object.fromEntries(map)));
  } catch {
    /* private browsing, quota, etc. */
  }
}

export function restoreThankedIds(): ThankedMap {
  try {
    const raw = getStorage().getItem(THANKED_STORAGE_KEY);
    if (!raw) return new Map();
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return new Map();
    return new Map(
      Object.entries(parsed).filter(
        (e): e is [string, number] => typeof e[1] === "number"
      )
    );
  } catch {
    return new Map();
  }
}