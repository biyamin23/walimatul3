/**
 * Every font an admin may pick for a template. All are registered (preload: false) in
 * app/layout.tsx via next/font/google and exposed as CSS variables on <html>,
 * because next/font cannot load fonts chosen at runtime. Adding a font here
 * means adding it to app/layout.tsx too.
 */
export const FONT_CHOICES = [
  { key: "cormorant-garamond", label: "Cormorant Garamond", cssVar: "--font-cormorant-garamond", role: "both" },
  { key: "pinyon-script", label: "Pinyon Script", cssVar: "--font-pinyon-script", role: "display", scale: 1.1 },
  { key: "italianno", label: "Italianno", cssVar: "--font-italianno", role: "display", scale: 1.4 },
  { key: "amiri", label: "Amiri", cssVar: "--font-amiri", role: "both" },
  { key: "marcellus", label: "Marcellus", cssVar: "--font-marcellus", role: "display" },
  { key: "bodoni-moda", label: "Bodoni Moda", cssVar: "--font-bodoni-moda", role: "display", scale: 0.92 },
  { key: "fraunces", label: "Fraunces", cssVar: "--font-fraunces", role: "display" },
  { key: "eb-garamond", label: "EB Garamond", cssVar: "--font-eb-garamond", role: "both" },
  { key: "jost", label: "Jost", cssVar: "--font-jost", role: "body" },
  { key: "spectral", label: "Spectral", cssVar: "--font-spectral", role: "body" },
] as const satisfies readonly {
  key: string;
  label: string;
  cssVar: `--font-${string}`;
  role: "display" | "body" | "both";
  /** Script faces with a small x-height are drawn this much larger, so names match in presence. */
  scale?: number;
}[];

export type FontChoice = (typeof FONT_CHOICES)[number];
export type FontKey = FontChoice["key"];
export type FontRole = FontChoice["role"];

export const FONT_KEYS = FONT_CHOICES.map((f) => f.key) as [FontKey, ...FontKey[]];

export function getFontChoice(key: string): FontChoice | undefined {
  return FONT_CHOICES.find((f) => f.key === key);
}

/** How much larger than the base size this display face should be set (1 for most). */
export function displayScale(key: string): number {
  const f = getFontChoice(key);
  return f && "scale" in f ? f.scale : 1;
}
