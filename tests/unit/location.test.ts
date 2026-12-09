import { describe, expect, it } from "vitest";
import { mapsLink, wazeLink } from "@/lib/location";

const v = { name: "Dewan Seri Melati", address: "Jalan Abdullah, Muar" };

describe("location links", () => {
  it("builds a Waze link from name and address", () => {
    expect(wazeLink(v)).toBe(
      "https://waze.com/ul?q=Dewan%20Seri%20Melati%2C%20Jalan%20Abdullah%2C%20Muar&navigate=yes",
    );
  });
  it("prefers an explicit wazeUrl", () => {
    expect(wazeLink({ ...v, wazeUrl: "https://waze.com/ul/abc" })).toBe("https://waze.com/ul/abc");
  });
  it("builds a Google Maps link", () => {
    expect(mapsLink(v)).toBe(
      "https://www.google.com/maps/search/?api=1&query=Dewan%20Seri%20Melati%2C%20Jalan%20Abdullah%2C%20Muar",
    );
  });
  it("prefers an explicit mapsUrl", () => {
    expect(mapsLink({ ...v, mapsUrl: "https://maps.app.goo.gl/x" })).toBe("https://maps.app.goo.gl/x");
  });
  it("ignores a non-http(s) wazeUrl and builds the Waze link", () => {
    expect(wazeLink({ ...v, wazeUrl: "javascript:alert(1)" })).toBe(wazeLink(v));
    expect(wazeLink(v)).toMatch(/^https:\/\/waze\.com\/ul\?q=/);
  });
  it("ignores a non-http(s) mapsUrl and builds the Maps link", () => {
    expect(mapsLink({ ...v, mapsUrl: "javascript:alert(1)" })).toBe(mapsLink(v));
    expect(mapsLink(v)).toMatch(/^https:\/\/www\.google\.com\/maps\//);
  });
});
