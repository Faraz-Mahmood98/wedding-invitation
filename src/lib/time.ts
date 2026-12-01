import type { Locale } from "./i18n";

/** Safe fallback for older or incomplete wedding records. */
export const DEFAULT_TIME_ZONE = "Asia/Karachi";

export function isValidTimeZone(value: string | null | undefined): boolean {
  const zone = value?.trim();
  if (!zone) return false;

  try {
    new Intl.DateTimeFormat("en-US", { timeZone: zone }).format(0);
    return true;
  } catch {
    return false;
  }
}

/** Never pass an empty or invalid IANA name to `Intl.DateTimeFormat`. */
export function safeTimeZone(value: string | null | undefined): string {
  const zone = value?.trim();
  return zone && isValidTimeZone(zone) ? zone : DEFAULT_TIME_ZONE;
}

/**
 * Offset (ms) between the wall clock in `timeZone` and UTC for a given instant.
 * Positive for zones ahead of UTC.
 */
function timeZoneOffsetMs(date: Date, timeZone: string): number {
  const dtf = new Intl.DateTimeFormat("en-US", {
    timeZone: safeTimeZone(timeZone),
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  const map: Record<string, string> = {};
  for (const part of dtf.formatToParts(date)) map[part.type] = part.value;
  const asUtc = Date.UTC(
    Number(map.year),
    Number(map.month) - 1,
    Number(map.day),
    Number(map.hour),
    Number(map.minute),
    Number(map.second),
  );
  return asUtc - date.getTime();
}

/**
 * Converts a wall-clock date + time in a named timezone to the corresponding
 * UTC `Date`. Used for the countdown and .ics generation.
 */
export function zonedWallTimeToUtc(
  dateISO: string,
  timeHHmm: string,
  timeZone: string,
): Date {
  const zone = safeTimeZone(timeZone);
  const [y, mo, d] = dateISO.slice(0, 10).split("-").map(Number);
  const [h, mi] = timeHHmm.split(":").map(Number);
  const guess = Date.UTC(y, mo - 1, d, h, mi, 0);
  // Two passes converge across DST transitions.
  const firstOffset = timeZoneOffsetMs(new Date(guess), zone);
  const secondOffset = timeZoneOffsetMs(new Date(guess - firstOffset), zone);
  return new Date(guess - secondOffset);
}

function intlLocale(locale: Locale): string {
  return locale === "ur" ? "ur-PK" : "en-GB";
}

export function formatEventDate(
  dateISO: string,
  timeZone: string,
  locale: Locale,
): string {
  const zone = safeTimeZone(timeZone);
  const noon = zonedWallTimeToUtc(dateISO, "12:00", zone);
  return new Intl.DateTimeFormat(intlLocale(locale), {
    timeZone: zone,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(noon);
}

export function formatEventShortDate(
  dateISO: string,
  timeZone: string,
  locale: Locale,
): string {
  const zone = safeTimeZone(timeZone);
  const noon = zonedWallTimeToUtc(dateISO, "12:00", zone);
  return new Intl.DateTimeFormat(intlLocale(locale), {
    timeZone: zone,
    day: "numeric",
    month: "long",
  }).format(noon);
}

export function formatEventTime(timeHHmm: string, locale: Locale): string {
  const [h, mi] = timeHHmm.split(":").map(Number);
  const base = new Date(Date.UTC(2000, 0, 1, h, mi));
  return new Intl.DateTimeFormat(locale === "ur" ? "ur-PK" : "en-US", {
    timeZone: "UTC",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(base);
}
