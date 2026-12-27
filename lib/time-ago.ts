const MINUTE = 60;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

type Unit = "minute" | "hour" | "day" | "week" | "month" | "year";

function formatAgo(value: number, unit: Unit) {
  // Zomato-style wording: "a week ago", "a month ago", "a year ago".
  if (value === 1 && (unit === "week" || unit === "month" || unit === "year")) {
    return `a ${unit} ago`;
  }

  return `${value} ${unit}${value === 1 ? "" : "s"} ago`;
}

/**
 * Turns an ISO timestamp into a human-friendly relative label.
 * This runs only on the backend so the frontend receives finished text to print.
 */
export function formatTimeAgo(isoDate: string, now: number = Date.now()): string {
  const elapsedSeconds = Math.max(
    0,
    Math.floor((now - new Date(isoDate).getTime()) / 1000),
  );

  if (elapsedSeconds < MINUTE) {
    return "just now";
  }

  if (elapsedSeconds < HOUR) {
    return formatAgo(Math.floor(elapsedSeconds / MINUTE), "minute");
  }

  if (elapsedSeconds < DAY) {
    return formatAgo(Math.floor(elapsedSeconds / HOUR), "hour");
  }

  const days = Math.floor(elapsedSeconds / DAY);

  if (days < 7) {
    return formatAgo(days, "day");
  }

  if (days < 30) {
    return formatAgo(Math.floor(days / 7), "week");
  }

  if (days < 365) {
    return formatAgo(Math.floor(days / 30), "month");
  }

  return formatAgo(Math.floor(days / 365), "year");
}
