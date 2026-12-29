const IST_TIMEZONE = "Asia/Kolkata";

export type CountdownState =
  | { kind: "no_date" }
  | {
      kind: "upcoming";
      days: number;
      hours: number;
      minutes: number;
      seconds: number;
    }
  | { kind: "live" }
  | { kind: "completed" };

/**
 * Formats an ISO 8601 date string in Asia/Kolkata (IST).
 */
export function formatEventDateIST(isoDate: string | null): string | null {
  if (!isoDate) return null;
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return null;
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: IST_TIMEZONE,
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(parsed);
}

/**
 * Formats an ISO 8601 time string in Asia/Kolkata (IST).
 */
export function formatEventTimeIST(isoDate: string | null): string | null {
  if (!isoDate) return null;
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return null;
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: IST_TIMEZONE,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(parsed);
}

/**
 * Formats a date & time range in IST, handling missing end times cleanly.
 */
export function formatDateRangeIST(
  startIso: string | null,
  endIso: string | null,
): string | null {
  const startDate = formatEventDateIST(startIso);
  if (!startDate) return null;
  const startTime = formatEventTimeIST(startIso);
  const endDate = formatEventDateIST(endIso);
  const endTime = formatEventTimeIST(endIso);

  if (!endDate || !endTime) {
    return startTime ? `${startDate} • ${startTime} IST` : startDate;
  }

  if (startDate === endDate) {
    return `${startDate} • ${startTime} – ${endTime} IST`;
  }

  return `${startDate}, ${startTime} – ${endDate}, ${endTime} IST`;
}

/**
 * Computes the current countdown state given a target start/end ISO date and `nowMs`.
 */
export function computeCountdownState(
  startIso: string | null,
  endIso: string | null,
  nowMs: number,
): CountdownState {
  if (!startIso) {
    return { kind: "no_date" };
  }

  const startMs = Date.parse(startIso);
  if (Number.isNaN(startMs)) {
    return { kind: "no_date" };
  }

  if (nowMs < startMs) {
    const diff = Math.max(0, startMs - nowMs);
    const totalSeconds = Math.floor(diff / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return { kind: "upcoming", days, hours, minutes, seconds };
  }

  // If no explicit endDate is given, consider the event live for 6 hours after start.
  const endMs = endIso ? Date.parse(endIso) : startMs + 6 * 60 * 60 * 1000;
  if (!Number.isNaN(endMs) && nowMs <= endMs) {
    return { kind: "live" };
  }

  return { kind: "completed" };
}

function toIcsUtc(isoDate: string): string {
  const date = new Date(isoDate);
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    date.getUTCFullYear().toString() +
    pad(date.getUTCMonth() + 1) +
    pad(date.getUTCDate()) +
    "T" +
    pad(date.getUTCHours()) +
    pad(date.getUTCMinutes()) +
    pad(date.getUTCSeconds()) +
    "Z"
  );
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

/**
 * Generates an RFC 5545 `.ics` calendar file string once start date/time is confirmed.
 */
export function buildIcsContent(params: {
  title: string;
  description: string;
  startDate: string;
  endDate: string | null;
  location: string | null;
  url?: string;
}): string {
  const startMs = Date.parse(params.startDate);
  const endIso =
    params.endDate ?? new Date(startMs + 3 * 60 * 60 * 1000).toISOString();
  const uid = `gdg-agentic-ai-${startMs}@gdg-workshop.local`;
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//GDG Community//Agentic AI Workshop//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${toIcsUtc(new Date().toISOString())}`,
    `DTSTART:${toIcsUtc(params.startDate)}`,
    `DTEND:${toIcsUtc(endIso)}`,
    `SUMMARY:${escapeIcsText(params.title)}`,
    `DESCRIPTION:${escapeIcsText(params.description)}`,
  ];

  if (params.location) {
    lines.push(`LOCATION:${escapeIcsText(params.location)}`);
  }
  if (params.url) {
    lines.push(`URL:${params.url}`);
  }

  lines.push("END:VEVENT", "END:VCALENDAR");
  return lines.join("\r\n");
}

/**
 * Generates a direct "Add to Google Calendar" URL pre-filled with event details.
 */
export function buildGoogleCalendarUrl(params: {
  title: string;
  description: string;
  startDate: string;
  endDate: string | null;
  location: string | null;
}): string {
  const startMs = Date.parse(params.startDate);
  const endIso =
    params.endDate ?? new Date(startMs + 4 * 60 * 60 * 1000).toISOString();
  const query = new URLSearchParams({
    action: "TEMPLATE",
    text: params.title,
    dates: `${toIcsUtc(params.startDate)}/${toIcsUtc(endIso)}`,
    details: params.description,
    ctz: IST_TIMEZONE,
  });

  if (params.location) {
    query.set("location", params.location);
  }

  return `https://calendar.google.com/calendar/render?${query.toString()}`;
}
