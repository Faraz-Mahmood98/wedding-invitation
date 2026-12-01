import { describe, expect, it } from "vitest";
import type { InvitationEvent } from "./invitation";
import {
  DEFAULT_EVENT_DURATION_MINUTES,
  buildEventIcs,
  eventIcsFilename,
} from "./calendar";

const event: InvitationEvent = {
  id: "evt-baraat",
  order: 2,
  title: { en: "Baraat, Mehndi; Night", ur: "بارات" },
  date: "2027-01-01",
  startTime: "19:00",
  venueName: "Emirates Event Complex",
  address: "Main Jaranwala Road, Lahore",
  mapsUrl: null,
  hostedBy: { en: "Zaidi Family", ur: "زیدی خاندان" },
  posterImage: null,
  dressNote: "Traditional festive wear",
  seatsAllowed: null,
  rsvp: null,
};

describe("buildEventIcs", () => {
  const now = new Date("2026-12-01T10:00:00.000Z");
  const ics = buildEventIcs(event, {
    timezone: "Asia/Karachi",
    locale: "en",
    description: "Hosted by: Zaidi Family",
    now,
  });

  it("wraps a single VEVENT in a calendar", () => {
    expect(ics.startsWith("BEGIN:VCALENDAR\r\n")).toBe(true);
    expect(ics).toContain("BEGIN:VEVENT");
    expect(ics).toContain("END:VEVENT");
    expect(ics.trimEnd().endsWith("END:VCALENDAR")).toBe(true);
  });

  it("converts the wedding wall time to UTC", () => {
    // 19:00 in Asia/Karachi (UTC+5) is 14:00 UTC.
    expect(ics).toContain("DTSTART:20270101T140000Z");
    const end = new Date(
      Date.UTC(2027, 0, 1, 14 + DEFAULT_EVENT_DURATION_MINUTES / 60, 0, 0),
    );
    expect(ics).toContain(
      `DTEND:${end
        .toISOString()
        .replace(/[-:]/g, "")
        .replace(/\.\d{3}Z$/, "Z")}`,
    );
    expect(ics).toContain("DTSTAMP:20261201T100000Z");
  });

  it("escapes commas and semicolons in text fields", () => {
    expect(ics).toContain("SUMMARY:Baraat\\, Mehndi\\; Night");
    expect(ics).toContain(
      "LOCATION:Emirates Event Complex\\, Main Jaranwala Road\\, Lahore",
    );
  });

  it("falls back to the fallback timezone instead of throwing", () => {
    expect(() =>
      buildEventIcs(event, { timezone: "Mars/Olympus", locale: "en", now }),
    ).not.toThrow();
  });

  it("uses the localised title", () => {
    const urdu = buildEventIcs(event, {
      timezone: "Asia/Karachi",
      locale: "ur",
      now,
    });
    expect(urdu).toContain("SUMMARY:بارات");
  });

  it("folds long Urdu lines without breaking the octet limit", () => {
    const longEvent = {
      ...event,
      title: { en: "A".repeat(160), ur: "بارات".repeat(40) },
    };
    const output = buildEventIcs(longEvent, {
      timezone: "Asia/Karachi",
      locale: "ur",
      now,
    });

    for (const line of output.split("\r\n")) {
      expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
    }
  });
});

describe("eventIcsFilename", () => {
  it("slugifies the localised title", () => {
    expect(eventIcsFilename(event, "en")).toBe("baraat-mehndi-night.ics");
  });

  it("falls back for titles without latin characters", () => {
    expect(eventIcsFilename(event, "ur")).toBe("wedding-event.ics");
  });
});
