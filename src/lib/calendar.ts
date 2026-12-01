import type { Locale } from "./i18n";
import type { InvitationEvent } from "./invitation";
import { zonedWallTimeToUtc } from "./time";

/** Most wedding functions run for a few hours; used for DTEND. */
export const DEFAULT_EVENT_DURATION_MINUTES = 180;

export interface EventCalendarOptions {
  timezone: string;
  locale: Locale;
  /** Optional notes placed in the event description (host, dress code, …). */
  description?: string;
  /** Injectable clock so the generated file is deterministic in tests. */
  now?: Date;
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

function toIcsUtc(date: Date): string {
  return date
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}Z$/, "Z");
}

/**
 * RFC 5545 asks for lines of at most 75 octets. Fold on character boundaries so
 * Urdu titles are never split through the middle of a multi-byte codepoint.
 */
function foldIcsLine(line: string): string {
  const encoder = new TextEncoder();
  if (encoder.encode(line).length <= 75) return line;

  const parts: string[] = [];
  let current = "";
  let bytes = 0;

  for (const char of line) {
    const charBytes = encoder.encode(char).length;
    // Keep the first line at 75 octets and continuation lines at 74 + space.
    if (bytes + charBytes > (parts.length === 0 ? 75 : 74)) {
      parts.push(current);
      current = char;
      bytes = charBytes;
    } else {
      current += char;
      bytes += charBytes;
    }
  }

  if (current) parts.push(current);
  return parts.join("\r\n ");
}

/**
 * Builds a single-event `.ics` file. Times are converted from the wedding's
 * wall-clock timezone to UTC so the file works in every calendar app without a
 * VTIMEZONE block.
 */
export function buildEventIcs(
  event: InvitationEvent,
  options: EventCalendarOptions,
): string {
  const { timezone, locale, description = "", now = new Date() } = options;
  const title = event.title[locale] || event.title.en;
  const start = zonedWallTimeToUtc(event.date, event.startTime, timezone);
  const end = new Date(start.getTime() + DEFAULT_EVENT_DURATION_MINUTES * 60_000);
  const location = [event.venueName, event.address].filter(Boolean).join(", ");
  const uid = `${event.id}@wedding-invitation`;

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Wedding Invitation//Wedding Invitation//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${escapeIcsText(uid)}`,
    `DTSTAMP:${toIcsUtc(now)}`,
    `DTSTART:${toIcsUtc(start)}`,
    `DTEND:${toIcsUtc(end)}`,
    `SUMMARY:${escapeIcsText(title)}`,
    `LOCATION:${escapeIcsText(location)}`,
    `DESCRIPTION:${escapeIcsText(description)}`,
    "STATUS:CONFIRMED",
    "TRANSP:OPAQUE",
    "BEGIN:VALARM",
    "TRIGGER:-PT2H",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escapeIcsText(title)}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  return `${lines.map(foldIcsLine).join("\r\n")}\r\n`;
}

/** Safe, human-readable filename for the downloaded calendar file. */
export function eventIcsFilename(event: InvitationEvent, locale: Locale): string {
  const base = (event.title[locale] || event.title.en)
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .toLowerCase()
    .slice(0, 60);

  return `${base || "wedding-event"}.ics`;
}
