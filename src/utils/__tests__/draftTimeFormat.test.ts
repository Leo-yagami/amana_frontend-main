import { describe, it, expect } from "vitest";
import { formatDraftTime } from "../draftTimeFormat";

describe("formatDraftTime", () => {
  const baseNow = new Date("2026-11-15T15:30:00.000Z");

  it("returns time string for same-day drafts (the current format)", () => {
    const todaySameTime = new Date("2026-11-15T14:01:00.000Z");
    const formatted = formatDraftTime(todaySameTime, baseNow);
    // Should be a time like 02:01 PM or 14:01 depending on locale
    expect(formatted).toMatch(/\d{1,2}:\d{2}/);
  });

  it("returns 'yesterday' for drafts from 1 calendar day ago", () => {
    const yesterday = new Date("2026-11-14T10:00:00.000Z");
    expect(formatDraftTime(yesterday, baseNow)).toBe("yesterday");
  });

  it("returns 'x days ago' for drafts from 2 to 6 days ago", () => {
    const threeDaysAgo = new Date("2026-11-12T10:00:00.000Z");
    expect(formatDraftTime(threeDaysAgo, baseNow)).toBe("3 days ago");

    const sixDaysAgo = new Date("2026-11-09T10:00:00.000Z");
    expect(formatDraftTime(sixDaysAgo, baseNow)).toBe("6 days ago");
  });

  it("returns 'x weeks ago' for drafts from 1 to 4 weeks ago", () => {
    const oneWeekAgo = new Date("2026-11-08T10:00:00.000Z");
    expect(formatDraftTime(oneWeekAgo, baseNow)).toBe("1 week ago");

    const twoWeeksAgo = new Date("2026-11-01T10:00:00.000Z");
    expect(formatDraftTime(twoWeeksAgo, baseNow)).toBe("2 weeks ago");

    const threeWeeksAgo = new Date("2026-10-25T10:00:00.000Z");
    expect(formatDraftTime(threeWeeksAgo, baseNow)).toBe("3 weeks ago");
  });

  it("returns 'x months ago' for drafts older than a month", () => {
    const oneMonthAgo = new Date("2026-10-15T10:00:00.000Z");
    expect(formatDraftTime(oneMonthAgo, baseNow)).toBe("1 month ago");

    const twoMonthsAgo = new Date("2026-09-15T10:00:00.000Z");
    expect(formatDraftTime(twoMonthsAgo, baseNow)).toBe("2 months ago");
  });
});
