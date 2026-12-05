import { describe, it, expect } from "vitest";
import { getEffectiveEventStatus, isEventLive } from "../eventStatus";

describe("eventStatus utility", () => {
  const baseTime = new Date("2026-10-22T10:00:00Z");

  it("preserves 'cancelled' status regardless of dates", () => {
    const event = {
      status: "cancelled",
      startDate: "2026-10-22T08:00:00Z",
      endDate: "2026-10-22T18:00:00Z",
    };
    expect(getEffectiveEventStatus(event, baseTime)).toBe("cancelled");
    expect(isEventLive(event, baseTime)).toBe(false);
  });

  it("returns 'completed' when endDate is in the past", () => {
    const event = {
      status: "ongoing",
      startDate: "2026-10-20T08:00:00Z",
      endDate: "2026-10-21T18:00:00Z", // yesterday
    };
    expect(getEffectiveEventStatus(event, baseTime)).toBe("completed");
    expect(isEventLive(event, baseTime)).toBe(false);
  });

  it("returns 'completed' when endDate is missing and current time is past the end of the start day", () => {
    // Event was on Oct 20. baseTime is Oct 22.
    const event = {
      status: "ongoing",
      startDate: "2026-10-20T09:00:00Z",
    };
    expect(getEffectiveEventStatus(event, baseTime)).toBe("completed");
    expect(isEventLive(event, baseTime)).toBe(false);
  });

  it("returns 'ongoing' when current time is between startDate and endDate", () => {
    const event = {
      status: "upcoming", // even if raw status is 'upcoming'
      startDate: "2026-10-22T08:00:00Z", // 2 hours ago
      endDate: "2026-10-22T18:00:00Z", // in 8 hours
    };
    expect(getEffectiveEventStatus(event, baseTime)).toBe("ongoing");
    expect(isEventLive(event, baseTime)).toBe(true);
  });

  it("returns 'ongoing' when startDate is today and no endDate is specified", () => {
    const event = {
      status: "upcoming",
      startDate: "2026-10-22T08:00:00Z", // today morning
    };
    expect(getEffectiveEventStatus(event, baseTime)).toBe("ongoing");
    expect(isEventLive(event, baseTime)).toBe(true);
  });

  it("returns 'upcoming' when startDate is in the future", () => {
    const event = {
      status: "ongoing", // even if raw status says 'ongoing'
      startDate: "2026-10-25T09:00:00Z", // in 3 days
      endDate: "2026-10-26T18:00:00Z",
    };
    expect(getEffectiveEventStatus(event, baseTime)).toBe("upcoming");
    expect(isEventLive(event, baseTime)).toBe(false);
  });

  it("supports fallback to eventDate when startDate is not set", () => {
    const liveEvent = {
      eventDate: "2026-10-22T08:00:00Z",
    };
    expect(getEffectiveEventStatus(liveEvent, baseTime)).toBe("ongoing");

    const upcomingEvent = {
      eventDate: "2026-10-28T08:00:00Z",
    };
    expect(getEffectiveEventStatus(upcomingEvent, baseTime)).toBe("upcoming");
  });

  it("falls back gracefully when dates are missing or invalid", () => {
    expect(getEffectiveEventStatus({ status: "completed" }, baseTime)).toBe("completed");
    expect(getEffectiveEventStatus({ status: "draft" }, baseTime)).toBe("draft");
    expect(getEffectiveEventStatus({}, baseTime)).toBe("upcoming");
    expect(getEffectiveEventStatus({ startDate: "invalid-date" }, baseTime)).toBe("upcoming");
  });
});
