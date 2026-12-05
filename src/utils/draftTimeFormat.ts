/**
 * Formats a draft timestamp into intelligent, human-friendly relative or calendar time.
 *
 * Rules:
 * - Within the same day: current format (e.g. "02:01 PM")
 * - 1 calendar day ago: "yesterday"
 * - 2 to 6 days ago: "X days ago"
 * - 7 to 29 days ago (weeks): "X weeks ago" (rounded)
 * - 30+ days ago (months): "X months ago" (rounded)
 */
export function formatDraftTime(date: Date, now: Date = new Date()): string {
  if (!date || isNaN(date.getTime())) return "";

  // Calendar day calculation (normalized to midnight in local time)
  const targetMidnight = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate()
  ).getTime();

  const nowMidnight = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  ).getTime();

  const calendarDiffDays = Math.round(
    (nowMidnight - targetMidnight) / (1000 * 60 * 60 * 24)
  );

  // Same calendar day
  if (calendarDiffDays <= 0) {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }

  // Exactly 1 calendar day ago
  if (calendarDiffDays === 1) {
    return "yesterday";
  }

  // 2 to 6 days ago
  if (calendarDiffDays < 7) {
    return `${calendarDiffDays} days ago`;
  }

  // Weeks (7 to 29 days)
  const weeks = Math.round(calendarDiffDays / 7);
  if (calendarDiffDays < 30) {
    return `${weeks} ${weeks === 1 ? "week" : "weeks"} ago`;
  }

  // Months (30+ days)
  const months = Math.max(1, Math.round(calendarDiffDays / 30));
  return `${months} ${months === 1 ? "month" : "months"} ago`;
}
