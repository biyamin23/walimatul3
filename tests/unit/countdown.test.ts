import { describe, it, expect } from "vitest";
import { getCountdown } from "@/lib/countdown";

describe("getCountdown", () => {
  it("splits remaining time", () => {
    expect(getCountdown(new Date("2027-03-20T03:00:00Z"), new Date("2027-03-18T01:59:30Z")))
      .toEqual({ days: 2, hours: 1, minutes: 0, seconds: 30, done: false });
  });
  it("is done after target", () => {
    const r = getCountdown(new Date("2027-03-20T03:00:00Z"), new Date("2027-03-21T00:00:00Z"));
    expect(r).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 0, done: true });
  });
});
