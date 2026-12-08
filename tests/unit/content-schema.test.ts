import { describe, expect, it } from "vitest";
import { invitationContentSchema, type InvitationContent } from "@/lib/content/schema";
import {
  longNamesContent,
  minimalContent,
  sampleContent,
  threeEventsContent,
} from "@/lib/content/fixtures";

describe("invitationContentSchema", () => {
  it("accepts the sample", () => {
    expect(invitationContentSchema.safeParse(sampleContent).success).toBe(true);
  });

  it("fills default greeting", () => {
    const { greeting: _greeting, ...rest } = sampleContent;
    expect(invitationContentSchema.parse(rest).greeting).toBe(
      "Assalamualaikum Warahmatullahi Wabarakatuh",
    );
  });

  it("rejects 4 events", () => {
    const e = sampleContent.events[0];
    expect(
      invitationContentSchema.safeParse({ ...sampleContent, events: [e, e, e, e] }).success,
    ).toBe(false);
  });

  it("rejects endTime before startTime", () => {
    const e = { ...sampleContent.events[0], startTime: "16:00", endTime: "11:00" };
    expect(
      invitationContentSchema.safeParse({ ...sampleContent, events: [e] }).success,
    ).toBe(false);
  });

  it("all fixtures are valid", () => {
    for (const f of [longNamesContent, minimalContent, threeEventsContent]) {
      expect(invitationContentSchema.safeParse(f).success).toBe(true);
    }
  });

  it("fixtures meet their documented shape", () => {
    expect(longNamesContent.couple.groomFull.length).toBeGreaterThanOrEqual(45);
    expect(longNamesContent.couple.brideFull.length).toBeGreaterThanOrEqual(45);
    expect(longNamesContent.events[0].venue.name.length).toBeGreaterThanOrEqual(100);
    expect(threeEventsContent.events.map((e) => e.date)).toEqual([
      "2027-03-20",
      "2027-03-19",
      "2027-03-27",
    ]);
  });

  const BAD = "javascript:alert(1)";
  const withVenue = (patch: object): InvitationContent => ({
    ...sampleContent,
    events: [{ ...sampleContent.events[0], venue: { ...sampleContent.events[0].venue, ...patch } }],
  });
  const withExtras = (patch: object): InvitationContent => ({
    ...sampleContent,
    extras: { ...sampleContent.extras, ...patch },
  });

  it.each<[string, InvitationContent]>([
    ["venue.wazeUrl", withVenue({ wazeUrl: BAD })],
    ["venue.mapsUrl", withVenue({ mapsUrl: BAD })],
    ["extras.musicUrl", withExtras({ musicUrl: BAD })],
    ["extras.gallery[]", withExtras({ gallery: ["https://example.com/a.jpg", BAD] })],
    ["extras.videoUrl", withExtras({ videoUrl: BAD })],
    ["extras.salamKaut.qrImageUrl", withExtras({ salamKaut: { qrImageUrl: BAD } })],
  ])("rejects a javascript: URL in %s", (_field, content) => {
    const result = invitationContentSchema.safeParse(content);
    expect(result.success).toBe(false);
    expect(result.error?.issues.map((i) => i.message)).toContain(
      "Pautan mesti bermula dengan http:// atau https://",
    );
  });
});
