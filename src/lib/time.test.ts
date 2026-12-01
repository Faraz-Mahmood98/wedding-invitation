import { describe, expect, it } from "vitest";
import {
  DEFAULT_TIME_ZONE,
  formatEventDate,
  formatEventShortDate,
  safeTimeZone,
  zonedWallTimeToUtc,
} from "./time";

describe("safeTimeZone", () => {
  it("keeps valid IANA zones and trims whitespace", () => {
    expect(safeTimeZone("Asia/Karachi")).toBe("Asia/Karachi");
    expect(safeTimeZone("  Europe/London  ")).toBe("Europe/London");
  });

  it("falls back for blank, missing, or invalid values", () => {
    expect(safeTimeZone("")).toBe(DEFAULT_TIME_ZONE);
    expect(safeTimeZone("   ")).toBe(DEFAULT_TIME_ZONE);
    expect(safeTimeZone(null)).toBe(DEFAULT_TIME_ZONE);
    expect(safeTimeZone(undefined)).toBe(DEFAULT_TIME_ZONE);
    expect(safeTimeZone("Mars/Olympus")).toBe(DEFAULT_TIME_ZONE);
  });
});

describe("formatting with an invalid timezone", () => {
  const date = "2026-12-04";

  it("does not throw and matches the fallback zone", () => {
    expect(() => formatEventDate(date, "", "en")).not.toThrow();
    expect(formatEventDate(date, "", "en")).toBe(
      formatEventDate(date, DEFAULT_TIME_ZONE, "en"),
    );
    expect(formatEventShortDate(date, "Not/AZone", "en")).toBe(
      formatEventShortDate(date, DEFAULT_TIME_ZONE, "en"),
    );
  });

  it("converts wall time using the fallback zone", () => {
    expect(zonedWallTimeToUtc(date, "19:30", "").getTime()).toBe(
      zonedWallTimeToUtc(date, "19:30", DEFAULT_TIME_ZONE).getTime(),
    );
  });
});
