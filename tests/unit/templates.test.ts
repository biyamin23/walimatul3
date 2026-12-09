import { describe, expect, it } from "vitest";
import { contrastRatio } from "@/lib/templates/contrast";
import { defaultTemplates } from "@/lib/templates/defaults";
import { FONT_CHOICES } from "@/lib/templates/fonts";
import { MAX_COVER_MARGINS, templateDefinitionSchema } from "@/lib/templates/schema";
import { canUseTemplate, themeToCssVars } from "@/lib/templates/theme";

const melati = defaultTemplates[0];

describe("defaultTemplates", () => {
  it("has seven uniquely named launch templates, three basic first", () => {
    expect(defaultTemplates).toHaveLength(7);
    expect(defaultTemplates.filter((t) => t.tier === "basic").map((t) => t.id)).toEqual([
      "melati",
      "kenanga",
      "teratai",
    ]);
    expect(defaultTemplates.filter((t) => t.tier === "premium").map((t) => t.id)).toEqual([
      "cempaka",
      "mawar",
      "seroja",
      "sekolah",
    ]);
    expect(new Set(defaultTemplates.map((t) => t.id)).size).toBe(7);
  });

  it("every template passes the schema", () => {
    for (const t of defaultTemplates) {
      const r = templateDefinitionSchema.safeParse(t);
      expect(r.success, `${t.id}: ${JSON.stringify(r.error)}`).toBe(true);
    }
  });

  it("uses every opening variant", () => {
    expect(new Set(defaultTemplates.map((t) => t.opening))).toEqual(
      new Set(["envelope", "doors", "curtain", "fade"]),
    );
  });

  it("has distinct palettes", () => {
    expect(new Set(defaultTemplates.map((t) => t.colors.bg)).size).toBe(7);
    expect(new Set(defaultTemplates.map((t) => t.colors.accent)).size).toBe(7);
  });
});

describe("templateDefinitionSchema", () => {
  it("rejects unreadable text colour with the Malay message", () => {
    const unreadable = { ...melati, colors: { ...melati.colors, text: "#eeeeee", bg: "#ffffff" } };
    const r = templateDefinitionSchema.safeParse(unreadable);
    expect(r.success).toBe(false);
    expect(JSON.stringify(r.error)).toContain("Warna teks sukar dibaca");
  });

  it("rejects text unreadable on the surface", () => {
    const r = templateDefinitionSchema.safeParse({
      ...melati,
      colors: { ...melati.colors, surface: melati.colors.text },
    });
    expect(r.success).toBe(false);
    expect(JSON.stringify(r.error)).toContain(
      "Warna teks sukar dibaca. Pilih warna yang lebih kontras.",
    );
  });

  it("rejects button text unreadable on the accent", () => {
    const r = templateDefinitionSchema.safeParse({
      ...melati,
      colors: { ...melati.colors, accentText: melati.colors.accent },
    });
    expect(r.success).toBe(false);
    expect(JSON.stringify(r.error)).toContain("Warna teks sukar dibaca");
  });

  it("rejects a bad id, unknown font, unknown opening and non-hex colour", () => {
    expect(templateDefinitionSchema.safeParse({ ...melati, id: "Bad Id!" }).success).toBe(false);
    expect(
      templateDefinitionSchema.safeParse({
        ...melati,
        fonts: { ...melati.fonts, display: "comic-sans" },
      }).success,
    ).toBe(false);
    expect(templateDefinitionSchema.safeParse({ ...melati, opening: "explode" }).success).toBe(
      false,
    );
    expect(
      templateDefinitionSchema.safeParse({ ...melati, colors: { ...melati.colors, bg: "white" } })
        .success,
    ).toBe(false);
  });

  it("checks font roles", () => {
    const displayOnly = FONT_CHOICES.find((f) => f.role === "display")!;
    const bodyOnly = FONT_CHOICES.find((f) => f.role === "body")!;
    expect(
      templateDefinitionSchema.safeParse({
        ...melati,
        fonts: { ...melati.fonts, body: displayOnly.key },
      }).success,
    ).toBe(false);
    expect(
      templateDefinitionSchema.safeParse({
        ...melati,
        fonts: { ...melati.fonts, display: bodyOnly.key },
      }).success,
    ).toBe(false);
  });

  it("accepts artwork URLs or /templates/<id>/ paths only", () => {
    expect(
      templateDefinitionSchema.safeParse({
        ...melati,
        artwork: { hero: "/templates/melati/hero.webp", divider: "https://cdn.example.com/d.svg" },
      }).success,
    ).toBe(true);
    expect(
      templateDefinitionSchema.safeParse({ ...melati, artwork: { hero: "javascript:alert(1)" } })
        .success,
    ).toBe(false);
  });
});

describe("cover artwork", () => {
  it("every launch template has a cover pair, a divider and a text area under /templates/<id>/", () => {
    for (const t of defaultTemplates) {
      expect(t.artwork.cover).toBe(`/templates/${t.id}/cover.webp`);
      expect(t.artwork.coverSm).toBe(`/templates/${t.id}/cover-sm.webp`);
      expect(t.artwork.divider).toBe(`/templates/${t.id}/divider.svg`);
      const a = t.artwork.coverArea!;
      expect(a.top + a.bottom).toBeLessThanOrEqual(MAX_COVER_MARGINS);
    }
  });

  it("rejects a cover area that leaves no room for text", () => {
    const withArea = (coverArea: object) =>
      templateDefinitionSchema.safeParse({ ...melati, artwork: { ...melati.artwork, coverArea } });
    // Each margin is within its own cap, but together they leave a 20% band.
    const r = withArea({ top: 40, bottom: 40, side: 10 });
    expect(r.success).toBe(false);
    expect(JSON.stringify(r.error)).toContain("Ruang teks pada kulit kad terlalu kecil.");
    expect(withArea({ top: 35, bottom: 35, side: 10 }).success).toBe(true);
    expect(withArea({ top: 60, bottom: 0, side: 10 }).success).toBe(false);
  });

  it("rejects a non-https, non-template cover URL", () => {
    expect(
      templateDefinitionSchema.safeParse({ ...melati, artwork: { cover: "javascript:alert(1)" } }).success,
    ).toBe(false);
  });
});

describe("FONT_CHOICES", () => {
  it("has 8 to 10 unique fonts with matching css variables", () => {
    expect(FONT_CHOICES.length).toBeGreaterThanOrEqual(8);
    expect(FONT_CHOICES.length).toBeLessThanOrEqual(10);
    expect(new Set(FONT_CHOICES.map((f) => f.key)).size).toBe(FONT_CHOICES.length);
    for (const f of FONT_CHOICES) expect(f.cssVar).toBe(`--font-${f.key}`);
  });
});

describe("canUseTemplate", () => {
  it("gates premium templates", () => {
    const mawar = defaultTemplates.find((t) => t.id === "mawar")!;
    expect(canUseTemplate(mawar, "basic")).toBe(false);
    expect(canUseTemplate(mawar, "premium")).toBe(true);
    expect(canUseTemplate(mawar, "eksklusif")).toBe(true);
    expect(canUseTemplate(melati, "basic")).toBe(true);
    expect(canUseTemplate(melati, "eksklusif")).toBe(true);
  });
});

describe("themeToCssVars", () => {
  it("maps colours and fonts to CSS variables", () => {
    const vars = themeToCssVars(melati);
    expect(vars["--bg"]).toBe(melati.colors.bg);
    expect(vars["--accent-text"]).toBe(melati.colors.accentText);
    expect(vars["--font-display"]).toMatch(/^var\(--font-/);
    expect(vars["--font-body"]).toBe(`var(--font-${melati.fonts.body})`);
    expect(Object.keys(vars).sort()).toEqual(
      [
        "--accent",
        "--accent-text",
        "--bg",
        "--font-body",
        "--font-display",
        "--muted",
        "--surface",
        "--text",
      ].sort(),
    );
  });
});

describe("contrastRatio", () => {
  it("follows WCAG 2.1", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 0);
    expect(contrastRatio("#ffffff", "#000000")).toBeCloseTo(21, 0);
    expect(contrastRatio("#777777", "#ffffff")).toBeCloseTo(4.48, 2);
    expect(contrastRatio("#abcdef", "#ABCDEF")).toBe(1);
  });
});
