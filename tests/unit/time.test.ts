import { describe, it, expect } from "vitest";
import { toMyt, formatTarikhBM, formatMasaBM, tarikhParts, weddingDateOf } from "@/lib/time";
import { threeEventsContent } from "@/lib/content/fixtures";

describe("time", () => {
  it("toMyt converts MYT to UTC", () => {
    expect(toMyt("2027-03-20", "11:00").toISOString()).toBe("2027-03-20T03:00:00.000Z");
  });
  it("tarikhParts splits a date for the hero composition", () => {
    expect(tarikhParts("2027-03-20")).toEqual({ weekday: "Sabtu", day: 20, month: "Mac", year: 2027 });
    expect(tarikhParts("2027-08-01")).toEqual({ weekday: "Ahad", day: 1, month: "Ogos", year: 2027 });
  });

  it("formatTarikhBM formats in Bahasa Malaysia", () => {
    expect(formatTarikhBM("2027-03-20")).toBe("Sabtu, 20 Mac 2027");
    expect(formatTarikhBM("2027-08-01")).toBe("Ahad, 1 Ogos 2027");
  });
  it("formatMasaBM gives a 12-hour time with the BM part of day", () => {
    expect(formatMasaBM("11:00")).toBe("11.00 pagi");
    expect(formatMasaBM("00:30")).toBe("12.30 pagi");
    expect(formatMasaBM("12:30")).toBe("12.30 tengah hari");
    expect(formatMasaBM("13:45")).toBe("1.45 tengah hari");
    expect(formatMasaBM("16:00")).toBe("4.00 petang");
    expect(formatMasaBM("20:15")).toBe("8.15 malam");
  });
  it("weddingDateOf returns earliest event date", () => {
    expect(weddingDateOf(threeEventsContent)).toBe("2027-03-19");
  });
});
