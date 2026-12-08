import { describe, expect, it } from "vitest";
import { invitationDescription, invitationTitle } from "@/app/_invitation/metadata";
import { sampleContent, threeEventsContent } from "@/lib/content/fixtures";

describe("invitation metadata", () => {
  it("builds the title from the couple's short names", () => {
    expect(invitationTitle(sampleContent)).toBe("Walimatul Urus Aiman & Aisyah");
  });

  it("builds the description from the date and venue", () => {
    expect(invitationDescription(sampleContent)).toBe("Sabtu, 20 Mac 2027 · Dewan Seri Melati, Muar");
  });

  it("uses the earliest event's venue", () => {
    const earliest = [...threeEventsContent.events].sort((a, b) =>
      `${a.date}T${a.startTime}`.localeCompare(`${b.date}T${b.startTime}`),
    )[0];
    expect(invitationDescription(threeEventsContent)).toContain(earliest.venue.name);
  });
});
