import { describe, expect, it } from "vitest";
import {
  PACKAGES,
  PACKAGE_PRICES,
  getFeatures,
} from "@/lib/packages/features";

describe("getFeatures", () => {
  it("basic", () => {
    expect(getFeatures("basic")).toEqual({
      branding: true,
      countdown: false,
      music: false,
      gallery: false,
      galleryLimit: 0,
      video: false,
      wishes: false,
      salamKaut: false,
      rsvpLimit: 50,
      rsvpExport: false,
      guestLinks: false,
      maxEvents: 1,
      customSlug: false,
    });
  });

  it("premium", () => {
    expect(getFeatures("premium")).toEqual({
      branding: false,
      countdown: true,
      music: true,
      gallery: true,
      galleryLimit: 20,
      video: false,
      wishes: true,
      salamKaut: true,
      rsvpLimit: null,
      rsvpExport: true,
      guestLinks: false,
      maxEvents: 1,
      customSlug: true,
    });
  });

  it("eksklusif", () => {
    expect(getFeatures("eksklusif")).toEqual({
      branding: false,
      countdown: true,
      music: true,
      gallery: true,
      galleryLimit: 40,
      video: true,
      wishes: true,
      salamKaut: true,
      rsvpLimit: null,
      rsvpExport: true,
      guestLinks: true,
      maxEvents: 3,
      customSlug: true,
    });
  });
});

describe("PACKAGE_PRICES", () => {
  it("is in sen", () => {
    expect(PACKAGE_PRICES).toEqual({ basic: 99, premium: 4900, eksklusif: 7900 });
  });
});

describe("PACKAGES", () => {
  it("lists the three packages in order", () => {
    expect(PACKAGES).toEqual(["basic", "premium", "eksklusif"]);
  });
});
