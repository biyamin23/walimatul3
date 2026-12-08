import { describe, expect, it } from "vitest";
import { buildIcs, googleCalendarUrl } from "@/lib/calendar";
import { sampleContent } from "@/lib/content/fixtures";

const title = "Walimatul Urus Aiman & Aisyah";
const event = sampleContent.events[0];

describe("googleCalendarUrl", () => {
  it("encodes UTC dates and title", () => {
    const url = new URL(googleCalendarUrl(event, title));
    expect(url.searchParams.get("dates")).toBe("20270320T030000Z/20270320T080000Z");
    expect(url.searchParams.get("text")).toBe(title);
    expect(url.searchParams.get("details")).toBe(title);
    expect(url.searchParams.get("ctz")).toBe("Asia/Kuala_Lumpur");
  });
});

describe("buildIcs", () => {
  const now = new Date("2026-12-09T01:02:03Z");
  const ics = buildIcs(event, title, "x@walimatul.my", now);
  const lines = ics.split("\r\n");

  it("has calendar framing and CRLF endings", () => {
    expect(lines[0]).toBe("BEGIN:VCALENDAR");
    expect(lines).toContain("VERSION:2.0");
    expect(lines).toContain("PRODID:-//walimatul.my//kad//MS");
    expect(lines).toContain("BEGIN:VEVENT");
    expect(lines).toContain("END:VCALENDAR");
    expect(ics).not.toMatch(/[^\r]\n/);
  });
  it("has event fields", () => {
    expect(ics).toContain("UID:x@walimatul.my");
    expect(ics).toContain("DTSTAMP:20261209T010203Z");
    expect(ics).toContain("DTSTART:20270320T030000Z");
    expect(ics).toContain("DTEND:20270320T080000Z");
    expect(ics).toContain("SUMMARY:Walimatul Urus Aiman & Aisyah");
  });
  it("escapes commas in LOCATION", () => {
    expect(ics).toContain("LOCATION:Dewan Seri Melati\\, ");
  });
  it("escapes backslash, semicolon and newlines", () => {
    const out = buildIcs(event, "a;b\\c\nd", "u", now);
    expect(out).toContain("SUMMARY:a\\;b\\\\c\\nd");
  });
});
