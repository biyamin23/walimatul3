import type { TemplateDefinition } from "./types";

/**
 * The six launch templates. Seed data for the templates table (Task 7), not a
 * runtime registry: the app reads templates from the database so the owner can
 * add more from the admin screen. Artwork is supplied later by the owner.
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
    artwork: {},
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
    artwork: {},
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
    artwork: {},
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
    artwork: {},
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
    artwork: {},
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
    artwork: {},
    opening: "doors",
    ambient: "sparkle",
  },
];
