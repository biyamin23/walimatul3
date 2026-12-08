import type { InvitationEvent } from "@/lib/content/schema";
import { toMyt } from "@/lib/time";

/** UTC instant as compact iCalendar basic format, e.g. 20270320T030000Z. */
function utcStamp(d: Date): string {
  return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

function locationOf(event: InvitationEvent): string {
  return `${event.venue.name}, ${event.venue.address}`;
}

export function googleCalendarUrl(event: InvitationEvent, title: string): string {
  const dates = `${utcStamp(toMyt(event.date, event.startTime))}/${utcStamp(toMyt(event.date, event.endTime))}`;
  const params = new URLSearchParams({
    text: title,
    dates,
    details: title,
    location: locationOf(event),
    ctz: "Asia/Kuala_Lumpur",
  });
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&${params.toString()}`;
}

/** RFC 5545 TEXT escaping. */
function escapeText(s: string): string {
  return s
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r\n|\r|\n/g, "\\n");
}

export function buildIcs(
  event: InvitationEvent,
  title: string,
  uid: string,
  now: Date = new Date(),
): string {
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//walimatul.my//kad//MS",
    "BEGIN:VEVENT",
    `UID:${escapeText(uid)}`,
    `DTSTAMP:${utcStamp(now)}`,
    `DTSTART:${utcStamp(toMyt(event.date, event.startTime))}`,
    `DTEND:${utcStamp(toMyt(event.date, event.endTime))}`,
    `SUMMARY:${escapeText(title)}`,
    `LOCATION:${escapeText(locationOf(event))}`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
