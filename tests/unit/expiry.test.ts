import { describe, it, expect } from "vitest";
import { computeExpiresAt } from "@/lib/packages/expiry";

describe("computeExpiresAt", () => {
  it("basic is +30 days at 23:59:59 MYT", () => {
    expect(computeExpiresAt("basic", "2027-03-20").toISOString()).toBe("2027-04-19T15:59:59.000Z");
  });
  it("premium is +3 months", () => {
    expect(computeExpiresAt("premium", "2027-03-20").toISOString()).toBe("2027-06-20T15:59:59.000Z");
  });
  it("eksklusif is +12 months", () => {
    expect(computeExpiresAt("eksklusif", "2027-03-20").toISOString()).toBe("2028-03-20T15:59:59.000Z");
  });
  it("clamps month end", () => {
    expect(computeExpiresAt("premium", "2027-01-31").toISOString()).toBe("2027-04-30T15:59:59.000Z");
  });
});
