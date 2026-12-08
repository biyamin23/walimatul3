import { describe, it, expect } from "vitest";
import { toMyt, formatTarikhBM, weddingDateOf } from "@/lib/time";
import { threeEventsContent } from "@/lib/content/fixtures";

describe("time", () => {
  it("toMyt converts MYT to UTC", () => {
    expect(toMyt("2027-03-20", "11:00").toISOString()).toBe("2027-03-20T03:00:00.000Z");
  });
  it("formatTarikhBM formats in Bahasa Malaysia", () => {
    expect(formatTarikhBM("2027-03-20")).toBe("Sabtu, 20 Mac 2027");
    expect(formatTarikhBM("2027-08-01")).toBe("Ahad, 1 Ogos 2027");
  });
  it("weddingDateOf returns earliest event date", () => {
    expect(weddingDateOf(threeEventsContent)).toBe("2027-03-19");
  });
});
