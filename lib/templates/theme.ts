import type { Package } from "@/lib/packages/features";
import { getFontChoice } from "./fonts";
import type { TemplateDefinition } from "./types";

/** Basic-tier templates are open to every package; premium-tier need premium or eksklusif. */
export function canUseTemplate(t: TemplateDefinition, pkg: Package): boolean {
  if (t.tier === "basic") return true;
  return pkg === "premium" || pkg === "eksklusif";
}

function fontVar(key: string): string {
  return `var(${getFontChoice(key)?.cssVar ?? `--font-${key}`})`;
}

/** CSS custom properties for a template, to spread into a style attribute. */
export function themeToCssVars(t: TemplateDefinition): Record<`--${string}`, string> {
  return {
    "--bg": t.colors.bg,
    "--surface": t.colors.surface,
    "--text": t.colors.text,
    "--muted": t.colors.muted,
    "--accent": t.colors.accent,
    "--accent-text": t.colors.accentText,
    "--font-display": fontVar(t.fonts.display),
    "--font-body": fontVar(t.fonts.body),
  };
}
