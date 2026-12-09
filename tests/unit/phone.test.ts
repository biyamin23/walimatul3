import { describe, expect, it } from "vitest";
import { toWaMeNumber } from "@/lib/phone";

describe("toWaMeNumber", () => {
  it("prefixes a local 0… number with 6", () => {
    expect(toWaMeNumber("0123456789")).toBe("60123456789");
  });
  it("leaves a 60… number unchanged", () => {
    expect(toWaMeNumber("60123456789")).toBe("60123456789");
  });
  it("strips +, spaces and dashes", () => {
    expect(toWaMeNumber("+60 12-123 4567")).toBe("60121234567");
    expect(toWaMeNumber("012-345 6789")).toBe("60123456789");
    expect(toWaMeNumber("+60 11-2345 6789")).toBe("601123456789");
  });
  it("returns null for numbers that are too short or too long", () => {
    expect(toWaMeNumber("123")).toBeNull();
    expect(toWaMeNumber("")).toBeNull();
    expect(toWaMeNumber("6012345678901234")).toBeNull();
  });
});
