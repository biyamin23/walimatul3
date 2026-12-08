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

/**
 * Where a cover painting leaves room for text, as percentages of the 9:16
 * cover: clear space below `top`, above `bottom` (both from the edges) and
 * inside `side` on the left and right.
 */
export type CoverArea = {
  top: number;
  bottom: number;
  side: number;
  /** Draw the couple's initials above the names (off when the art has its own medallion). */
  monogram?: boolean;
};

export type TemplateArtwork = {
  /** 9:16 painted cover (1080×1920), the first screen and the opening. */
  cover?: string;
  /** The same cover at 720×1280, for phones with a lower pixel ratio. */
  coverSm?: string;
  coverArea?: CoverArea;
  /** @deprecated Superseded by `cover`; kept so stored template rows still validate. */
  hero?: string;
  divider?: string;
  /** @deprecated Optional tiling texture under the card body; kept so stored template rows still validate. */
  pattern?: string;
};

export type TemplateDefinition = {
  id: string;
  name: string;
  tier: TemplateTier;
  colors: ThemeTokens;
  fonts: { display: FontKey; body: FontKey };
  artwork: TemplateArtwork;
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
