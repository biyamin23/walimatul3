export type Package = "basic" | "premium" | "eksklusif";

export type Features = {
  branding: boolean;
  countdown: boolean;
  music: boolean;
  gallery: boolean;
  galleryLimit: number;
  video: boolean;
  wishes: boolean;
  salamKaut: boolean;
  rsvpLimit: number | null;
  rsvpExport: boolean;
  guestLinks: boolean;
  maxEvents: number;
  customSlug: boolean;
};

export const PACKAGES: readonly Package[] = ["basic", "premium", "eksklusif"];

/** Prices in sen (RM x 100). */
export const PACKAGE_PRICES: Record<Package, number> = {
  basic: 99,
  premium: 4900,
  eksklusif: 7900,
};

const FEATURES: Record<Package, Features> = {
  basic: {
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
  },
  premium: {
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
  },
  eksklusif: {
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
  },
};

export function getFeatures(pkg: Package): Features {
  return { ...FEATURES[pkg] };
}
