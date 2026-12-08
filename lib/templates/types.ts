import type { FontKey } from "./fonts";

export type { FontKey } from "./fonts";

export type TemplateTier = "basic" | "premium";
export type OpeningVariant = "envelope" | "doors" | "curtain" | "fade";
export type AmbientVariant = "petals" | "sparkle" | "leaves" | "none";

/** All values are 6-digit hex colours. */
export type ThemeTokens = {
  bg: string;
  surface: string;
  text: string;
  muted: string;
  accent: string;
  accentText: string;
};

export type TemplateDefinition = {
  id: string;
  name: string;
  tier: TemplateTier;
  colors: ThemeTokens;
  fonts: { display: FontKey; body: FontKey };
  artwork: { hero?: string; divider?: string; pattern?: string };
  opening: OpeningVariant;
  ambient: AmbientVariant;
};

export const TEMPLATE_TIERS = ["basic", "premium"] as const satisfies readonly TemplateTier[];
export const OPENING_VARIANTS = [
  "envelope",
  "doors",
  "curtain",
  "fade",
] as const satisfies readonly OpeningVariant[];
export const AMBIENT_VARIANTS = [
  "petals",
  "sparkle",
  "leaves",
  "none",
] as const satisfies readonly AmbientVariant[];
