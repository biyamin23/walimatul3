import { describe, expect, it } from "vitest";
import { invitationContentSchema } from "@/lib/content/schema";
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
});
