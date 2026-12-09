import type { CoverArea, TemplateArtwork, TemplateDefinition } from "./types";

/**
 * Each launch template's files under public/templates/<id>/: the owner's painted
 * cover (two sizes) and a hand-drawn SVG section divider. `area` is where that
 * painting leaves room for the names, measured on the cover itself.
 */
function artworkFor(id: string, area: CoverArea): TemplateArtwork {
  const dir = `/templates/${id}`;
  return {
    cover: `${dir}/cover.webp`,
    coverSm: `${dir}/cover-sm.webp`,
    coverArea: area,
    divider: `${dir}/divider.svg`,
  };
}

/**
 * The launch templates. Seed data for the templates table (Task 7), not a
 * runtime registry: the app reads templates from the database so the owner can
 * add more from the admin screen.
 */
export const defaultTemplates: TemplateDefinition[] = [
  {
    // Jasmine: pale sage and ivory, a handwritten script over a bookish serif.
    id: "melati",
    name: "Melati",
    tier: "basic",
    colors: {
      bg: "#f4f6f0",
      surface: "#fbfcf8",
      text: "#2e3a2c",
      muted: "#56634f",
      accent: "#4f6b4a",
      accentText: "#fbfcf8",
    },
    fonts: { display: "italianno", body: "eb-garamond" },
    artwork: artworkFor("melati", { top: 20, bottom: 22, side: 20 }),
    opening: "envelope",
    ambient: "petals",
  },
  {
    // Ylang-ylang: buttery yellow and olive, calm inscriptional caps with a clean sans.
    id: "kenanga",
    name: "Kenanga",
    tier: "basic",
    colors: {
      bg: "#f7f2dc",
      surface: "#fffbea",
      text: "#34311a",
      muted: "#5f5a35",
      accent: "#6b6418",
      accentText: "#fffbea",
    },
    fonts: { display: "marcellus", body: "jost" },
    artwork: artworkFor("kenanga", { top: 36, bottom: 8, side: 14 }),
    opening: "fade",
    ambient: "leaves",
  },
  {
    // Water lily: misty lilac and ink violet, a soft modern serif pairing.
    id: "teratai",
    name: "Teratai",
    tier: "basic",
    colors: {
      bg: "#eeedf5",
      surface: "#f9f8fc",
      text: "#2f2b45",
      muted: "#5a5573",
      accent: "#5e5590",
      accentText: "#ffffff",
    },
    fonts: { display: "fraunces", body: "spectral" },
    artwork: artworkFor("teratai", { top: 6, bottom: 40, side: 16 }),
    opening: "curtain",
    ambient: "none",
  },
  {
    // Champak: ivory and antique songket gold, formal copperplate script.
    id: "cempaka",
    name: "Cempaka",
    tier: "premium",
    colors: {
      bg: "#fbf6ea",
      surface: "#fffdf7",
      text: "#3a2a12",
      muted: "#6b5631",
      accent: "#8a6516",
      accentText: "#fffdf7",
    },
    fonts: { display: "pinyon-script", body: "cormorant-garamond" },
    artwork: artworkFor("cempaka", { top: 20, bottom: 20, side: 17 }),
    opening: "doors",
    ambient: "sparkle",
  },
  {
    // Rose: deep burgundy with blush, high-contrast Didone for an evening reception.
    id: "mawar",
    name: "Mawar",
    tier: "premium",
    colors: {
      bg: "#3b1220",
      surface: "#4a1a2a",
      text: "#f7e4e1",
      muted: "#d9b3b0",
      accent: "#e9b7ac",
      accentText: "#3b1220",
    },
    fonts: { display: "bodoni-moda", body: "eb-garamond" },
    artwork: artworkFor("mawar", { top: 25, bottom: 22, side: 19 }),
    opening: "envelope",
    ambient: "petals",
  },
  {
    // Sacred lotus: midnight navy and champagne, Naskh-rooted Amiri throughout.
    id: "seroja",
    name: "Seroja",
    tier: "premium",
    colors: {
      bg: "#132038",
      surface: "#1b2b48",
      text: "#f3ead7",
      muted: "#c9bfa8",
      accent: "#e3cb98",
      accentText: "#132038",
    },
    fonts: { display: "amiri", body: "amiri" },
    artwork: artworkFor("seroja", { top: 28, bottom: 18, side: 18, monogram: false }),
    opening: "doors",
    ambient: "sparkle",
  },
  {
    // School days: chalkboard green and chalk white, a soft rounded serif over a clean sans.
    id: "sekolah",
    name: "Sekolah",
    tier: "premium",
    colors: {
      bg: "#34473a",
      surface: "#3d5143",
      text: "#f3eee2",
      muted: "#ccd3c4",
      accent: "#f0c9b8",
      accentText: "#2a3a2f",
    },
    fonts: { display: "fraunces", body: "jost" },
    artwork: artworkFor("sekolah", { top: 22, bottom: 18, side: 17 }),
    opening: "fade",
    ambient: "sparkle",
  },
];
