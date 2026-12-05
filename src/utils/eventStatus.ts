export type EffectiveEventStatus =
  | "draft"
  | "upcoming"
  | "ongoing"
  | "completed"
  | "cancelled";

export interface EventStatusInput {
  startDate?: string | Date | null;
  endDate?: string | Date | null;
  eventDate?: string | Date | null;
  status?: string | null;
}

/**
 * Helper to get the end of a given date (23:59:59.999)
 */
function getEndOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
}

/**
 * Computes the effective operational status of an event based on real-time dates:
 * - 'cancelled' is preserved.
 * - 'completed' when now > endDate (or past 23:59:59.999 of startDate if no endDate).
 * - 'ongoing' when now >= startDate and not completed.
 * - 'upcoming' when now < startDate.
 * - graceful fallback to raw status or 'upcoming' when dates are missing/invalid.
 */
export function getEffectiveEventStatus(
  event?: EventStatusInput | null,
  referenceDate: Date = new Date()
): EffectiveEventStatus {
  if (!event) return "upcoming";

  // Explicit cancellation always takes precedence
  if (event.status === "cancelled") {
    return "cancelled";
  }

  const startRaw = event.startDate || event.eventDate;
  if (!startRaw) {
    if (
      event.status &&
      ["draft", "upcoming", "ongoing", "completed", "cancelled"].includes(event.status)
    ) {
      return event.status as EffectiveEventStatus;
    }
    return "upcoming";
  }

  const startDate = new Date(startRaw);
  if (isNaN(startDate.getTime())) {
    if (
      event.status &&
      ["draft", "upcoming", "ongoing", "completed", "cancelled"].includes(event.status)
    ) {
      return event.status as EffectiveEventStatus;
    }
    return "upcoming";
  }

  const nowTime = referenceDate.getTime();

  // Determine effective end date
  let effectiveEndTime: number;
  if (event.endDate) {
    const parsedEnd = new Date(event.endDate);
    if (!isNaN(parsedEnd.getTime())) {
      effectiveEndTime = parsedEnd.getTime();
    } else {
      effectiveEndTime = getEndOfDay(startDate).getTime();
    }
  } else {
    // If no explicit endDate, default to end of start day
    effectiveEndTime = getEndOfDay(startDate).getTime();
  }

  // 1. Completed
  if (nowTime > effectiveEndTime) {
    return "completed";
  }

  // 2. Ongoing (Live)
  if (nowTime >= startDate.getTime()) {
    return "ongoing";
  }

  // 3. Upcoming (before start date)
  return "upcoming";
}

/**
 * Returns true if the event is currently active / live in real time
 */
export function isEventLive(
  event?: EventStatusInput | null,
  referenceDate: Date = new Date()
): boolean {
  return getEffectiveEventStatus(event, referenceDate) === "ongoing";
}
