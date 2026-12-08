import { z } from "zod";
import { contrastRatio } from "./contrast";
import { FONT_KEYS, getFontChoice } from "./fonts";
import type { TemplateDefinition } from "./types";
import { AMBIENT_VARIANTS, OPENING_VARIANTS, TEMPLATE_TIERS } from "./types";

export const MIN_CONTRAST = 4.5;
export const CONTRAST_MESSAGE = "Warna teks sukar dibaca. Pilih warna yang lebih kontras.";

const HEX_RE = /^#[0-9a-f]{6}$/i;
const hex = z.string().regex(HEX_RE, "Warna mestilah kod hex seperti #1a2b3c");

const artworkRef = z
  .string()
  .max(500)
  .refine(
    (v) => /^https:\/\/[^\s]+$/.test(v) || /^\/templates\/[a-z0-9-]{2,40}\/[A-Za-z0-9._\/-]+$/.test(v),
    "Pautan gambar tidak sah",
  );

const percent = z.number().min(0).max(45);

/** Together top and bottom may take at most this much of the cover: the rest is for the names. */
export const MAX_COVER_MARGINS = 70;

const coverAreaSchema = z
  .object({
    top: percent,
    bottom: percent,
    side: z.number().min(0).max(30),
    monogram: z.boolean().optional(),
  })
  .refine((a) => a.top + a.bottom <= MAX_COVER_MARGINS, {
    message: "Ruang teks pada kulit kad terlalu kecil.",
    path: ["bottom"],
  });

const colorsSchema = z.object({
  bg: hex,
  surface: hex,
  text: hex,
  muted: hex,
  accent: hex,
  accentText: hex,
});

export const templateDefinitionSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9-]{2,40}$/, "ID mestilah huruf kecil, nombor atau sengkang"),
    name: z.string().min(1).max(40),
    tier: z.enum(TEMPLATE_TIERS),
    colors: colorsSchema,
    fonts: z.object({ display: z.enum(FONT_KEYS), body: z.enum(FONT_KEYS) }),
    artwork: z.object({
      cover: artworkRef.optional(),
      coverSm: artworkRef.optional(),
      coverArea: coverAreaSchema.optional(),
      /** @deprecated Superseded by `cover`; kept so stored template rows still validate. */
      hero: artworkRef.optional(),
      divider: artworkRef.optional(),
      /** @deprecated Kept so stored template rows still validate; optional body texture. */
      pattern: artworkRef.optional(),
    }),
    opening: z.enum(OPENING_VARIANTS),
    ambient: z.enum(AMBIENT_VARIANTS),
  })
  .superRefine((t, ctx) => {
    const pairs = [
      ["text", "bg"],
      ["text", "surface"],
      ["accentText", "accent"],
    ] as const;
    for (const [fg, bg] of pairs) {
      // zod still runs this refinement when a colour failed its regex; skip those.
      if (!HEX_RE.test(t.colors[fg]) || !HEX_RE.test(t.colors[bg])) continue;
      if (contrastRatio(t.colors[fg], t.colors[bg]) < MIN_CONTRAST) {
        ctx.addIssue({ code: "custom", path: ["colors", fg], message: CONTRAST_MESSAGE });
      }
    }
    const display = getFontChoice(t.fonts.display);
    if (display && display.role === "body") {
      ctx.addIssue({
        code: "custom",
        path: ["fonts", "display"],
        message: "Fon ini tidak sesuai untuk tajuk",
      });
    }
    const body = getFontChoice(t.fonts.body);
    if (body && body.role === "display") {
      ctx.addIssue({
        code: "custom",
        path: ["fonts", "body"],
        message: "Fon ini tidak sesuai untuk teks biasa",
      });
    }
  }) satisfies z.ZodType<TemplateDefinition>;
