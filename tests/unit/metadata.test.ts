import { describe, expect, it } from "vitest";
import { firstVenueName, invitationDescription, invitationTitle } from "@/app/_invitation/metadata";
import { minimalContent, sampleContent, threeEventsContent } from "@/lib/content/fixtures";

describe("invitation metadata", () => {
  it("builds the title from the couple's short names", () => {
    expect(invitationTitle(sampleContent)).toBe("Walimatul Urus Aiman & Aisyah");
  });

  it("names the hosting side's child first", () => {
    expect(invitationTitle(minimalContent)).toBe("Walimatul Urus Sofea & Hafiz");
  });

  it("exposes the earliest event's venue name", () => {
    expect(firstVenueName(sampleContent)).toBe("Dewan Seri Melati, Muar");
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
