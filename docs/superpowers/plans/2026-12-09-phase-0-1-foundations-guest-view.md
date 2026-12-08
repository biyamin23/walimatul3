# walimatul.my Phase 0–1: Foundations, Templates & Guest View — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A deployed Next.js app that renders a live wedding invitation from the database in any of 6 animated templates, with package-gated sections, Waze/Maps/calendar links, working RSVP and WhatsApp link previews.

**Architecture:** Next.js App Router renders invitations on the server from a Postgres row (`invitations.content` is validated JSON). A template is data (theme tokens + opening/ambient effect names) applied to one shared set of section components, so new templates need no new pages. Package rules (features, expiry) live in pure functions used by both pages and API routes.

**Tech Stack:** Next.js 15 (App Router, TypeScript), Tailwind CSS 4, Drizzle ORM + Postgres (Supabase hosted), PGlite for tests, Zod, date-fns, `motion` (animations), Vitest + Testing Library, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-09-walimatul-design.md`

## Global Constraints

- Interface and invitation text in Bahasa Melayu.
- Packages: `basic` RM0.99, `premium` RM49, `eksklusif` RM79.
- Basic: RSVP up to 50 guests; walimatul.my branding shown; no countdown, music, gallery, ucapan, salam kaut; 1 event; link `walimatul.my/k/<code>`.
- Premium: unlimited RSVP, branding removed, countdown, music, gallery (20 photos), salam kaut, ucapan, 1 event, custom link `walimatul.my/<slug>`.
- Eksklusif: everything in Premium plus video, gallery 40 photos, up to 3 events, personal guest links.
- Live until: Basic 30 days after the wedding date (then deleted); Premium 3 months after the event; Eksklusif 12 months after the event.
- All dates and times are Malaysia time (`Asia/Kuala_Lumpur`, UTC+8, no DST); servers run in UTC.
- 6 launch templates: 3 `basic` tier, 3 `premium` tier.
- **Mobile-first:** every component is written for a 360 px-wide phone first (base styles = phone), then enhanced with `sm:`/`md:`/`lg:` breakpoints; no horizontal scroll at 360 px; tap targets at least 44×44 px; body text at least 16 px.
- **Templates are database rows**, validated by `templateDefinitionSchema`; the 6 launch templates are seeded. The owner's admin screen for adding templates is built in Plan 6 on top of `upsertTemplate`.
- Owner-supplied AI artwork goes in `public/templates/<templateId>/`; until supplied, templates use CSS/SVG placeholders.

## Review Focus

1. **Very long names** (e.g. "Nur Aisyah Humaira binti Mohd Khairul Anuar") must wrap on a 360 px screen, never overflow. → Task 12 E2E with `?sample=long`.
2. **Missing optional fields** (no contacts, no aturcara, no Waze link, no music) hide their section entirely; no empty headings, no crash. → Task 8 test with `minimalContent`.
3. **RSVP abuse:** the 51st Basic RSVP is refused with a clear message; the same phone submitting twice updates, not duplicates; pax outside 1–10 refused. → Task 10 tests.
4. **Dead links:** unknown code, a draft, an expired Premium (thank-you page) and an expired Basic (not found) never show a 500. → Task 7 and Task 11 tests.
5. **Timezone:** a 11:00 MYT wedding must be 03:00Z in calendar links and countdowns, even on a UTC server. → Task 4 and Task 5 tests.

---

## File Structure

```
app/
  layout.tsx, globals.css, page.tsx            placeholder home
  k/[code]/page.tsx, k/[code]/opengraph-image.tsx
  [slug]/page.tsx, [slug]/opengraph-image.tsx
  demo/[templateId]/page.tsx
  api/rsvp/route.ts
  _invitation/render.tsx                       shared lookup → page / thank-you / notFound
  _invitation/metadata.ts                      generateMetadata + OG image helpers
components/invitation/
  InvitationView.tsx                           assembles sections
  sections/{Hero,Hosts,EventDetails,Schedule,Venue,Contacts,Countdown,Gallery,SalamKaut,Rsvp,Branding,ThankYou}.tsx
  effects/{Opening,Ambient,MusicToggle}.tsx
lib/
  content/schema.ts, content/fixtures.ts
  packages/features.ts, packages/expiry.ts
  time.ts, location.ts, calendar.ts, countdown.ts
  templates/types.ts, templates/registry.ts, templates/contrast.ts
  db/schema.ts, db/client.ts
  invitations/queries.ts
  rsvp/submit.ts
scripts/seed.ts
tests/
  helpers/db.ts
  unit/*.test.ts, components/*.test.tsx, e2e/*.spec.ts
drizzle/                                        generated migrations
```

---

### Task 1: Project scaffold

**Files:**
- Create: Next.js app at repo root, `vitest.config.ts`, `playwright.config.ts`, `.gitignore`, `.env.example`, `tests/unit/smoke.test.ts`

**Interfaces:**
- Produces: `npm test` (Vitest), `npm run e2e` (Playwright), `npm run dev`.

- [ ] **Step 1:** `git init`; run `npx create-next-app@latest . --ts --tailwind --app --eslint --no-src-dir --import-alias "@/*" --use-npm` (keep existing `docs/` and `.claude/`).
- [ ] **Step 2:** Install: `npm i drizzle-orm postgres zod date-fns motion` and `npm i -D drizzle-kit @electric-sql/pglite cross-env vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/jest-dom @playwright/test tsx`.
- [ ] **Step 3:** Vitest config: jsdom environment for `tests/components/**`, node for `tests/unit/**`, `@` alias, setup file importing `@testing-library/jest-dom/vitest`. Scripts: `"test": "vitest run"`, `"e2e": "playwright test"`, `"db:generate": "drizzle-kit generate"`, `"db:migrate": "drizzle-kit migrate"`, `"seed": "tsx scripts/seed.ts"`.
- [ ] **Step 4:** Playwright config: `testDir: tests/e2e`, `webServer: npm run dev` on port 3000, one project `mobile` with viewport `{ width: 360, height: 740 }`, `isMobile: true`.
- [ ] **Step 5:** Smoke test `expect(1 + 1).toBe(2)`; run `npm test` → PASS.
- [ ] **Step 6:** `.env.example` with `DATABASE_URL=` and `NEXT_PUBLIC_SITE_URL=http://localhost:3000`. `.gitignore` includes `.env*` except `.env.example`.
- [ ] **Step 7:** Commit `chore: scaffold Next.js app with test tooling`.

---

### Task 2: Invitation content schema and fixtures

**Files:**
- Create: `lib/content/schema.ts`, `lib/content/fixtures.ts`
- Test: `tests/unit/content-schema.test.ts`

**Interfaces:**
- Produces:
  - `invitationContentSchema` (Zod) and `type InvitationContent = z.infer<typeof invitationContentSchema>`
  - `type InvitationEvent`, `type Venue`
  - fixtures `sampleContent`, `longNamesContent`, `minimalContent`, `threeEventsContent` (all `InvitationContent`)

Shape (field names are fixed; limits are fixed):

```ts
Venue        = { name: string(1..120); address: string(1..300); wazeUrl?: url; mapsUrl?: url }
ScheduleItem = { time: "HH:mm"; label: string(1..80) }
InvitationEvent = {
  id: string; title: string(1..60) default "Majlis Perkahwinan";
  date: "YYYY-MM-DD"; startTime: "HH:mm"; endTime: "HH:mm";   // refine: endTime > startTime
  venue: Venue; schedule: ScheduleItem[] (max 12, default [])
}
InvitationContent = {
  greeting: string default "Assalamualaikum Warahmatullahi Wabarakatuh";
  couple: { groomShort, groomFull, brideShort, brideFull: string(1..80) };
  hosts: { names: string[] (1..4, each 1..100); side: "lelaki" | "perempuan" };
  inviteText: string(1..400) default "Dengan segala hormatnya kami mempersilakan Dato' | Datin | Tuan | Puan | Encik | Cik seisi keluarga ke majlis perkahwinan anakanda kami";
  events: InvitationEvent[] (1..3);
  contacts: { name: string(1..60); relation?: string(..40); phone: string }[] (max 4, default []);
  extras: {
    musicUrl?: url; gallery: url[] (max 40, default []); videoUrl?: url;
    salamKaut?: { qrImageUrl?: url; bankName?: string; accountName?: string; accountNumber?: string }
  }
}
```

- [ ] **Step 1: Write failing tests**

```ts
it("accepts the sample", () => expect(invitationContentSchema.safeParse(sampleContent).success).toBe(true));
it("fills default greeting", () => {
  const { greeting, ...rest } = sampleContent;
  expect(invitationContentSchema.parse(rest).greeting).toBe("Assalamualaikum Warahmatullahi Wabarakatuh");
});
it("rejects 4 events", () => {
  const e = sampleContent.events[0];
  expect(invitationContentSchema.safeParse({ ...sampleContent, events: [e, e, e, e] }).success).toBe(false);
});
it("rejects endTime before startTime", () => {
  const e = { ...sampleContent.events[0], startTime: "16:00", endTime: "11:00" };
  expect(invitationContentSchema.safeParse({ ...sampleContent, events: [e] }).success).toBe(false);
});
it("all fixtures are valid", () => {
  for (const f of [longNamesContent, minimalContent, threeEventsContent])
    expect(invitationContentSchema.safeParse(f).success).toBe(true);
});
```

- [ ] **Step 2:** `npx vitest run tests/unit/content-schema.test.ts` → FAIL (module not found).
- [ ] **Step 3:** Implement schema and fixtures. `sampleContent`: groom "Aiman" / "Muhammad Aiman bin Rahman", bride "Aisyah" / "Nur Aisyah binti Ismail", one event on `2027-03-20` 11:00–16:00 at "Dewan Seri Melati, Muar", 3 schedule items, 2 contacts, 6 gallery placeholder URLs, music URL, salam kaut with bank details. `minimalContent`: one event, no schedule, no contacts, empty extras, no Waze/Maps URLs. `longNamesContent`: full names ≥ 45 characters, venue name ≥ 100 characters. `threeEventsContent`: "Majlis Akad Nikah" `2027-03-19`, "Majlis Bersanding" `2027-03-20`, "Majlis Bertandang" `2027-03-27` (deliberately stored in the order sanding, nikah, bertandang so "earliest" is not just "first").
- [ ] **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat: invitation content schema and fixtures`.

---

### Task 3: Package features

**Files:**
- Create: `lib/packages/features.ts`
- Test: `tests/unit/features.test.ts`

**Interfaces:**
- Produces: `type Package = "basic" | "premium" | "eksklusif"`; `type Features = { branding: boolean; countdown: boolean; music: boolean; gallery: boolean; galleryLimit: number; video: boolean; wishes: boolean; salamKaut: boolean; rsvpLimit: number | null; rsvpExport: boolean; guestLinks: boolean; maxEvents: number; customSlug: boolean }`; `getFeatures(pkg: Package): Features`; `PACKAGE_PRICES: Record<Package, number>` (sen: 99, 4900, 7900).

- [ ] **Step 1: Write failing tests** asserting the full object for each package:
  - basic → `{ branding: true, countdown: false, music: false, gallery: false, galleryLimit: 0, video: false, wishes: false, salamKaut: false, rsvpLimit: 50, rsvpExport: false, guestLinks: false, maxEvents: 1, customSlug: false }`
  - premium → `{ branding: false, countdown: true, music: true, gallery: true, galleryLimit: 20, video: false, wishes: true, salamKaut: true, rsvpLimit: null, rsvpExport: true, guestLinks: false, maxEvents: 1, customSlug: true }`
  - eksklusif → premium with `galleryLimit: 40, video: true, guestLinks: true, maxEvents: 3`
  - `PACKAGE_PRICES` equals `{ basic: 99, premium: 4900, eksklusif: 7900 }`
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement as a constant table.
- [ ] **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat: package feature table`.

---

### Task 4: Malaysia time, expiry and countdown

**Files:**
- Create: `lib/time.ts`, `lib/packages/expiry.ts`, `lib/countdown.ts`
- Test: `tests/unit/time.test.ts`, `tests/unit/expiry.test.ts`, `tests/unit/countdown.test.ts`

**Interfaces:**
- Produces:
  - `toMyt(date: string, time: string): Date` — `new Date(\`${date}T${time}:00+08:00\`)`
  - `formatTarikhBM(date: string): string` — e.g. `"Sabtu, 20 Mac 2027"`
  - `weddingDateOf(content: InvitationContent): string` — earliest event date
  - `computeExpiresAt(pkg: Package, weddingDate: string): Date` — 23:59:59 MYT on wedding date + 30 days (basic), + 3 months (premium), + 12 months (eksklusif); month adds clamp to month end (date-fns `addMonths`)
  - `getCountdown(target: Date, now: Date): { days: number; hours: number; minutes: number; seconds: number; done: boolean }`

- [ ] **Step 1: Write failing tests**

```ts
expect(toMyt("2027-03-20", "11:00").toISOString()).toBe("2027-03-20T03:00:00.000Z");
expect(formatTarikhBM("2027-03-20")).toBe("Sabtu, 20 Mac 2027");
expect(formatTarikhBM("2027-08-01")).toBe("Ahad, 1 Ogos 2027");
expect(weddingDateOf(threeEventsContent)).toBe("2027-03-19");
expect(computeExpiresAt("basic", "2027-03-20").toISOString()).toBe("2027-04-19T15:59:59.000Z");
expect(computeExpiresAt("premium", "2027-03-20").toISOString()).toBe("2027-06-20T15:59:59.000Z");
expect(computeExpiresAt("eksklusif", "2027-03-20").toISOString()).toBe("2028-03-20T15:59:59.000Z");
expect(computeExpiresAt("premium", "2027-01-31").toISOString()).toBe("2027-04-30T15:59:59.000Z");
expect(getCountdown(new Date("2027-03-20T03:00:00Z"), new Date("2027-03-18T01:59:30Z")))
  .toEqual({ days: 2, hours: 1, minutes: 0, seconds: 30, done: false });
expect(getCountdown(new Date("2027-03-20T03:00:00Z"), new Date("2027-03-21T00:00:00Z")).done).toBe(true);
```

- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement. BM day names: Ahad, Isnin, Selasa, Rabu, Khamis, Jumaat, Sabtu. Month names: Januari, Februari, Mac, April, Mei, Jun, Julai, Ogos, September, Oktober, November, Disember. Compute weekday from the MYT date, not the server's local date.
- [ ] **Step 4:** Run with `TZ=UTC` and with `TZ=America/New_York` (`npx cross-env TZ=... vitest run tests/unit`) → PASS both.
- [ ] **Step 5:** Commit `feat: MYT time helpers, package expiry, countdown`.

---

### Task 5: Location and calendar links

**Files:**
- Create: `lib/location.ts`, `lib/calendar.ts`
- Test: `tests/unit/location.test.ts`, `tests/unit/calendar.test.ts`

**Interfaces:**
- Consumes: `Venue`, `InvitationEvent` (Task 2), `toMyt` (Task 4)
- Produces: `wazeLink(venue: Venue): string`, `mapsLink(venue: Venue): string`, `googleCalendarUrl(event: InvitationEvent, title: string): string`, `buildIcs(event: InvitationEvent, title: string, uid: string): string`

- [ ] **Step 1: Write failing tests**

```ts
const v = { name: "Dewan Seri Melati", address: "Jalan Abdullah, Muar" };
expect(wazeLink(v)).toBe("https://waze.com/ul?q=Dewan%20Seri%20Melati%2C%20Jalan%20Abdullah%2C%20Muar&navigate=yes");
expect(wazeLink({ ...v, wazeUrl: "https://waze.com/ul/abc" })).toBe("https://waze.com/ul/abc");
expect(mapsLink(v)).toBe("https://www.google.com/maps/search/?api=1&query=Dewan%20Seri%20Melati%2C%20Jalan%20Abdullah%2C%20Muar");
const url = new URL(googleCalendarUrl(sampleContent.events[0], "Walimatul Urus Aiman & Aisyah"));
expect(url.searchParams.get("dates")).toBe("20270320T030000Z/20270320T080000Z");
expect(url.searchParams.get("text")).toBe("Walimatul Urus Aiman & Aisyah");
const ics = buildIcs(sampleContent.events[0], "Walimatul Urus Aiman & Aisyah", "x@walimatul.my");
expect(ics).toContain("DTSTART:20270320T030000Z");
expect(ics).toContain("DTEND:20270320T080000Z");
expect(ics.split("\r\n")[0]).toBe("BEGIN:VCALENDAR");
```

- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement. Calendar base `https://calendar.google.com/calendar/render?action=TEMPLATE`, `location` = `"<name>, <address>"`. ICS lines joined with `\r\n`, commas/semicolons in text escaped.
- [ ] **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat: waze, maps and calendar links`.

---

### Task 6: Template definitions, validation and the six launch themes

**Files:**
- Create: `lib/templates/types.ts`, `lib/templates/schema.ts`, `lib/templates/fonts.ts`, `lib/templates/defaults.ts`, `lib/templates/theme.ts`, `lib/templates/contrast.ts`
- Test: `tests/unit/templates.test.ts`

**Interfaces:**
- Produces:

```ts
type TemplateTier = "basic" | "premium";
type OpeningVariant = "envelope" | "doors" | "curtain" | "fade";
type AmbientVariant = "petals" | "sparkle" | "leaves" | "none";
type ThemeTokens = { bg: string; surface: string; text: string; muted: string; accent: string; accentText: string }; // hex
type FontKey = (typeof FONT_CHOICES)[number]["key"];
type TemplateDefinition = {
  id: string;            // slug, /^[a-z0-9-]{2,40}$/
  name: string;          // 1..40
  tier: TemplateTier;
  colors: ThemeTokens;   // each /^#[0-9a-f]{6}$/i
  fonts: { display: FontKey; body: FontKey };
  artwork: { hero?: string; divider?: string; pattern?: string }; // URL or /templates/<id>/... path
  opening: OpeningVariant; ambient: AmbientVariant;
};
// fonts.ts — every font an admin may pick; all are preloaded in app/layout.tsx via next/font/google
// as CSS variables, because next/font cannot load fonts chosen at runtime.
FONT_CHOICES: readonly { key: string; label: string; cssVar: `--font-${string}`; role: "display" | "body" | "both" }[]
templateDefinitionSchema: ZodType<TemplateDefinition>  // also refines: contrast(text,bg) ≥ 4.5,
  // contrast(text,surface) ≥ 4.5, contrast(accentText,accent) ≥ 4.5, display font role ∈ {display,both},
  // body font role ∈ {body,both}; failure message for contrast: "Warna teks sukar dibaca. Pilih warna yang lebih kontras."
defaultTemplates: TemplateDefinition[]   // the 6 launch templates (seed data, not a runtime registry)
canUseTemplate(t: TemplateDefinition, pkg: Package): boolean  // basic tier: all packages; premium tier: premium & eksklusif
themeToCssVars(t: TemplateDefinition): Record<`--${string}`, string>
  // --bg, --surface, --text, --muted, --accent, --accent-text, --font-display, --font-body (var() of the chosen fonts)
contrastRatio(a: string, b: string): number    // WCAG 2.1
```

Template ids and tiers (names are Malay flowers): `melati`, `kenanga`, `teratai` (basic); `cempaka`, `mawar`, `seroja` (premium). Each uses a different opening variant where possible. `FONT_CHOICES` holds 8–10 fonts (script, serif and sans options; all support Latin; at least one display font suits Jawi/Arabic-style headings is optional, not required).

- [ ] **Step 1: Write failing tests**

```ts
expect(defaultTemplates).toHaveLength(6);
expect(defaultTemplates.filter(t => t.tier === "basic").map(t => t.id)).toEqual(["melati", "kenanga", "teratai"]);
expect(new Set(defaultTemplates.map(t => t.id)).size).toBe(6);
for (const t of defaultTemplates) expect(templateDefinitionSchema.safeParse(t).success).toBe(true);
const melati = defaultTemplates[0];
const unreadable = { ...melati, colors: { ...melati.colors, text: "#eeeeee", bg: "#ffffff" } };
const r = templateDefinitionSchema.safeParse(unreadable);
expect(r.success).toBe(false);
expect(JSON.stringify(r.error)).toContain("Warna teks sukar dibaca");
expect(templateDefinitionSchema.safeParse({ ...melati, id: "Bad Id!" }).success).toBe(false);
expect(templateDefinitionSchema.safeParse({ ...melati, fonts: { ...melati.fonts, display: "comic-sans" } }).success).toBe(false);
expect(templateDefinitionSchema.safeParse({ ...melati, opening: "explode" }).success).toBe(false);
expect(canUseTemplate(defaultTemplates.find(t => t.id === "mawar")!, "basic")).toBe(false);
expect(canUseTemplate(melati, "eksklusif")).toBe(true);
expect(themeToCssVars(melati)["--font-display"]).toMatch(/^var\(--font-/);
expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 0);
```

- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement. Choose palettes and font pairs with the `frontend-design` skill: six clearly different moods (e.g. soft sage, dusty rose, ivory & gold, deep emerald, navy & champagne, terracotta). Register every `FONT_CHOICES` font with `next/font/google` in `app/layout.tsx` (`display: "swap"`, subset `latin`, `preload: false` so pages download only the fonts they use) and expose each as its `cssVar` on `<html>`.
- [ ] **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat: template definitions, validation and six launch themes`.

---

### Task 7: Database schema, template store and invitation lookup

**Files:**
- Create: `lib/db/schema.ts`, `lib/db/client.ts`, `drizzle.config.ts`, `tests/helpers/db.ts`, `lib/templates/store.ts`, `lib/invitations/queries.ts`
- Test: `tests/unit/template-store.test.ts`, `tests/unit/invitation-queries.test.ts`

**Interfaces:**
- Consumes: `InvitationContent`, `Package`, `computeExpiresAt`, `TemplateDefinition`, `templateDefinitionSchema`, `defaultTemplates`
- Produces:

```ts
// tables
templates: { id: text pk /* TemplateDefinition.id */; definition: jsonb notNull /* full TemplateDefinition */;
  status: text notNull default "draft" /* "draft" | "active" | "hidden" */; sortOrder: integer notNull default 0;
  createdAt, updatedAt: timestamptz defaultNow }
type TemplateStatus = "draft" | "active" | "hidden"
type StoredTemplate = TemplateDefinition & { status: TemplateStatus; sortOrder: number }
upsertTemplate(db: Db, input: unknown, opts?: { status?: TemplateStatus; sortOrder?: number })
  : Promise<{ ok: true; template: StoredTemplate } | { ok: false; errors: string[] }>   // validates with templateDefinitionSchema
listTemplates(db: Db, opts?: { includeInactive?: boolean }): Promise<StoredTemplate[]>  // default: active only, by sortOrder then name
getTemplateById(db: Db, id: string, opts?: { includeInactive?: boolean }): Promise<StoredTemplate | null>
  // default: active only (hidden/draft → null); rows whose definition fails the schema → null, never throw
seedDefaultTemplates(db: Db): Promise<void>  // upserts defaultTemplates as active, sortOrder 10,20,…; idempotent
invitations: { id: uuid pk defaultRandom; shortCode: varchar(8) unique notNull; slug: varchar(60) unique null;
  templateId: text notNull; package: text null /* Package */; status: text notNull default "draft"
  /* "draft" | "pending_payment" | "pending_review" | "live" */;
  content: jsonb notNull; weddingDate: date null; publishedAt: timestamptz null; expiresAt: timestamptz null;
  createdAt, updatedAt: timestamptz defaultNow }
rsvps: { id: uuid pk; invitationId: uuid fk → invitations.id on delete cascade; name: varchar(80);
  phone: varchar(20) null; attending: boolean; pax: integer; createdAt; updatedAt;
  unique(invitationId, phone) }
type Db = PostgresJsDatabase<typeof schema> | PgliteDatabase<typeof schema>
getDb(): Db                              // postgres-js on DATABASE_URL, cached; when DATABASE_URL is unset
                                         // (local dev, e2e), PGlite persisted at .data/pglite with migrations applied
createTestDb(): Promise<Db>              // PGlite in memory + run drizzle/ migrations
type LiveInvitation = { id: string; shortCode: string; slug: string | null; templateId: string;
  package: Package; content: InvitationContent; expiresAt: Date }
type InvitationLookup =
  | { kind: "live"; invitation: LiveInvitation }
  | { kind: "expired"; coupleTitle: string }
  | { kind: "not_found" }
findInvitation(db: Db, by: { code: string } | { slug: string }, now?: Date): Promise<InvitationLookup>
```

Rules for `findInvitation`: no row, status ≠ `live`, or content failing schema → `not_found`; `live` and `now > expiresAt` → `expired` for premium/eksklusif, `not_found` for basic (its data is due for deletion); otherwise `live`. `coupleTitle` = `"<groomShort> & <brideShort>"`.

An invitation whose template is hidden or deleted still renders: `findInvitation` does not check template status (the route falls back to `getTemplateById(db, id, { includeInactive: true })`, then to `defaultTemplates[0]`).

- [ ] **Step 1a: Write failing template-store tests** (`createTestDb()` each):
  - `seedDefaultTemplates` twice → `listTemplates` returns 6, ids in order `melati, kenanga, teratai, cempaka, mawar, seroja`
  - `upsertTemplate(db, { ...melati, id: "dahlia", name: "Dahlia" })` → ok, status `"draft"`; not in `listTemplates(db)`; in `listTemplates(db, { includeInactive: true })`
  - same call with `{ status: "active", sortOrder: 5 }` → listed first
  - `upsertTemplate` with unreadable colours → `{ ok: false }` and `errors` contains `"Warna teks sukar dibaca. Pilih warna yang lebih kontras."`; nothing written
  - upsert existing id with a new name → updated in place (still 6 rows)
  - hidden template → `getTemplateById(db, id)` null; with `includeInactive` → found
  - a row whose `definition` is `{}` → `getTemplateById` returns null, `listTemplates` skips it
- [ ] **Step 1b: Write failing invitation-lookup tests** (each test seeds rows via `createTestDb()`):
  - live premium found by slug `aiman-aisyah` → `kind: "live"`, `invitation.content.couple.groomShort === "Aiman"`
  - live basic found by code `demo0001` → `kind: "live"`
  - unknown code → `not_found`
  - `draft` row by code → `not_found`
  - premium with `expiresAt` 2027-06-20T15:59:59Z, `now` 2027-06-21 → `{ kind: "expired", coupleTitle: "Aiman & Aisyah" }`
  - basic past `expiresAt` → `not_found`
  - row whose content is `{}` → `not_found` (no throw)
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Write the Drizzle schema, run `npm run db:generate` to create `drizzle/0000_*.sql`, implement `createTestDb` (PGlite + `migrate` from `drizzle-orm/pglite/migrator`), `getDb`, the template store and `findInvitation`.
- [ ] **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat: database schema, template store and invitation lookup`.

---

### Task 8: Guest view sections

**Files:**
- Create: `components/invitation/InvitationView.tsx`, `components/invitation/sections/{Hero,Hosts,EventDetails,Schedule,Venue,Contacts,Gallery,Video,SalamKaut,Branding,ThankYou}.tsx`
- Test: `tests/components/invitation-view.test.tsx`

**Interfaces:**
- Consumes: Tasks 2–6
- Produces: `InvitationView(props: { content: InvitationContent; template: TemplateDefinition; features: Features; invitationId?: string; skipOpening?: boolean })` and `ThankYou(props: { coupleTitle: string })`.

Section rules: Hero (greeting, couple names in display font); Hosts (names, invite text); EventDetails per event — only the first `features.maxEvents` events render — with BM date, time range, "Tambah ke Kalendar" (Google link + `.ics` download); Schedule heading "Aturcara Majlis" only if schedule non-empty; Venue with "Waze" and "Google Maps" buttons; Contacts heading "Hubungi" only if contacts non-empty, `tel:` and `https://wa.me/6…` links; Gallery only if `features.gallery` and photos exist, max `features.galleryLimit`; Video (YouTube embed via `youtube-nocookie.com`) only if `features.video` and `videoUrl` exists; SalamKaut heading "Salam Kaut" only if `features.salamKaut` and data exists; Branding "Dibuat dengan walimatul.my" only if `features.branding`. The view sets `themeToCssVars(template)` on its root; sections use only those variables.

- [ ] **Step 1: Write failing tests** (render with `skipOpening`):
  - sample + premium → shows "Aiman", "Sabtu, 20 Mac 2027", "Aturcara Majlis", "Hubungi", "Salam Kaut"; no "Dibuat dengan walimatul.my"
  - sample + basic → shows "Dibuat dengan walimatul.my"; no "Salam Kaut"; no gallery images
  - minimal + premium → no "Aturcara Majlis", no "Hubungi", no "Salam Kaut"; Waze link `href` starts with `https://waze.com/ul?q=`
  - threeEvents + premium → 1 event title rendered; + eksklusif → all 3 titles rendered
  - sample + premium with gallery of 30 URLs → 20 images
  - sample with `videoUrl` + premium → no video iframe; + eksklusif → iframe with `youtube-nocookie.com` src
  - root element style contains `--accent`
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement the sections, mobile-first, long words wrap (`overflow-wrap: anywhere` on names and venue).
- [ ] **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat: invitation guest view sections`.

---

### Task 9: Opening animation, ambient effects, countdown and music

**Files:**
- Create: `components/invitation/effects/{Opening,Ambient,MusicToggle}.tsx`, `components/invitation/sections/Countdown.tsx`
- Modify: `components/invitation/InvitationView.tsx`
- Test: `tests/components/effects.test.tsx`

**Interfaces:**
- Consumes: `OpeningVariant`, `AmbientVariant`, `getCountdown`, `toMyt`, `Features`
- Produces: `Opening(props: { variant: OpeningVariant; coupleTitle: string; guestName?: string; onOpen: () => void })`; `Ambient(props: { variant: AmbientVariant })`; `MusicToggle(props: { src: string; autoStart: boolean })`; `Countdown(props: { target: Date })`.

Behaviour: the invitation is covered by the Opening screen showing the couple's names and a **"Buka Kad"** button; clicking plays the variant's animation (≤ 1.5 s, using `motion`) then reveals the invitation and calls `onOpen`. Music starts on that click (browsers block autoplay without a user gesture) when `features.music` and `musicUrl` exist; a floating toggle mutes/unmutes. Ambient effects run behind content, max 20 particles, pointer-events none. With `prefers-reduced-motion: reduce`, Opening reveals instantly and Ambient renders nothing. Countdown labels: "Hari", "Jam", "Minit", "Saat"; when done shows "Majlis sedang/telah berlangsung".

- [ ] **Step 1: Write failing tests**
  - Opening shows "Aiman & Aisyah" and button "Buka Kad"; clicking calls `onOpen` (fake timers advanced 1.5 s)
  - with `matchMedia('(prefers-reduced-motion: reduce)')` mocked true, clicking calls `onOpen` immediately and `Ambient` renders no particles
  - InvitationView with basic features renders no "Hari" label; premium renders "Hari"
  - MusicToggle: `HTMLMediaElement.prototype.play` mocked; not called before Opening click, called once after
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement. One coded animation per `OpeningVariant` and `AmbientVariant`; artwork from `template.artwork` when present, CSS/SVG otherwise.
- [ ] **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat: opening animations, ambient effects, countdown, music`.

---

### Task 10: RSVP

**Files:**
- Create: `lib/rsvp/submit.ts`, `app/api/rsvp/route.ts`, `components/invitation/sections/Rsvp.tsx`
- Modify: `components/invitation/InvitationView.tsx`
- Test: `tests/unit/rsvp.test.ts`, `tests/components/rsvp-form.test.tsx`

**Interfaces:**
- Consumes: `Db`, `invitations`, `rsvps`, `getFeatures`
- Produces:

```ts
rsvpInputSchema: z.object({ invitationId: uuid; name: string trimmed 2..80; phone?: string; attending: boolean; pax: int 1..10 })
type RsvpResult = { ok: true } | { ok: false; error: "invalid" | "not_found" | "closed" | "full"; message: string }
submitRsvp(db: Db, input: unknown, now?: Date): Promise<RsvpResult>
normalizeMyPhone(raw: string): string | null   // digits only, "60" prefix; 01x… → 601x…; null if not 10–12 digits after normalising
```

Rules: invalid input → `invalid` "Sila semak maklumat anda."; invitation missing/not live → `not_found` "Kad tidak dijumpai."; past `expiresAt` → `closed` "RSVP telah ditutup."; basic with 50 existing rows and no matching phone → `full` "Maaf, RSVP telah penuh."; phone present and already used for this invitation → update that row (does not count toward the limit). `attending: false` stores `pax: 0`. API: 200 / 400 / 404 / 410 / 409 for ok / invalid / not_found / closed / full, body = the result.

- [ ] **Step 1: Write failing tests**

```ts
expect(normalizeMyPhone("012-345 6789")).toBe("60123456789");
expect(normalizeMyPhone("+60 11-2345 6789")).toBe("601123456789");
expect(normalizeMyPhone("123")).toBeNull();
// with createTestDb + live basic invitation:
// 50 RSVPs with distinct phones → ok; 51st new phone → { ok:false, error:"full", message:"Maaf, RSVP telah penuh." }
// 51st reusing an existing phone → ok, row count still 50, row updated
// premium: 60 RSVPs → all ok
// pax 0 with attending true → invalid; pax 11 → invalid; name " " → invalid
// attending false, pax 3 → stored pax 0
// expired premium → closed; draft → not_found
```

  Form test: fills "Nama", picks "Hadir", pax 2, submits → `fetch` called once with JSON body; button disabled while pending; shows "Terima kasih! RSVP anda telah diterima." on 200 and the server message on 409.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement. Count-and-insert in one transaction to avoid going past 50 under concurrent submits.
- [ ] **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat: guest RSVP with package limits`.

---

### Task 11: Invitation routes and link previews

**Files:**
- Create: `app/_invitation/render.tsx`, `app/_invitation/metadata.ts`, `app/k/[code]/page.tsx`, `app/k/[code]/opengraph-image.tsx`, `app/[slug]/page.tsx`, `app/[slug]/opengraph-image.tsx`, `app/demo/[templateId]/page.tsx`, `app/not-found.tsx`, `scripts/seed.ts`
- Test: `tests/unit/metadata.test.ts`, `tests/e2e/routes.spec.ts`

**Interfaces:**
- Consumes: `findInvitation`, `InvitationView`, `ThankYou`, `getTemplateById`, `defaultTemplates`, `getFeatures`, fixtures
- Produces: `invitationTitle(c: InvitationContent): string` → `"Walimatul Urus Aiman & Aisyah"`; `invitationDescription(c): string` → `"<formatTarikhBM(weddingDateOf(c))> · <earliest event's venue.name>"`, e.g. `"Sabtu, 20 Mac 2027 · Dewan Seri Melati, Muar"`; `renderInvitation(lookup: InvitationLookup): JSX.Element` (live → view, expired → `ThankYou`, not_found → `notFound()`).

Routes: `/k/[code]` and `/[slug]` look up by code/slug. `/demo/[templateId]?sample=long|minimal|three` loads the template with `getTemplateById` (active only; unknown, draft or hidden → not found; `?preview=1` includes drafts so the owner can preview a new template before activating it in Plan 6) and renders the fixture with eksklusif features; demo pages are `noindex`. OG image 1200×630 with couple names, BM date and template colours/artwork. Not-found page text: "Kad tidak dijumpai" with a link to the home page. Seed script runs `seedDefaultTemplates`, then inserts live basic `demo0001` (template `melati`) and live premium slug `aiman-aisyah` (template `mawar`), with `expiresAt` from `computeExpiresAt`.

- [ ] **Step 1: Write failing tests**
  - unit: `invitationTitle(sampleContent)` = `"Walimatul Urus Aiman & Aisyah"`; `invitationDescription(sampleContent)` = `"Sabtu, 20 Mac 2027 · Dewan Seri Melati, Muar"`
  - e2e (after `npm run seed` with `DATABASE_URL` unset, i.e. local PGlite): `/aiman-aisyah` returns 200 and contains `<meta property="og:title" content="Walimatul Urus Aiman &amp; Aisyah">`; `/k/demo0001` shows "Dibuat dengan walimatul.my" after clicking "Buka Kad"; `/k/nope1234` returns 404 with "Kad tidak dijumpai"; `/demo/zzz` returns 404; `/aiman-aisyah/opengraph-image` returns `image/png`
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement routes, metadata (`generateMetadata`), OG images (`next/og` `ImageResponse`), seed script.
- [ ] **Step 4:** Run `npm test` and `npm run e2e` → PASS.
- [ ] **Step 5:** Commit `feat: invitation routes, link previews, seed data`.

---

### Task 12: Mobile quality pass across all templates

**Files:**
- Test: `tests/e2e/templates-mobile.spec.ts`

- [ ] **Step 1: Write the test.** For each of the 6 template ids and each sample (`default`, `long`, `minimal`, `three`) at 360×740: open `/demo/<id>?sample=<s>`, click "Buka Kad", scroll to bottom, assert `document.documentElement.scrollWidth <= 360`, no console errors, couple names visible. Also with `reducedMotion: "reduce"` the invitation is visible within 300 ms of clicking.
- [ ] **Step 2:** Run `npm run e2e` → fix any overflow or errors until PASS.
- [ ] **Step 3:** Capture a screenshot of each template (`tests/e2e/__screenshots__/`) for the owner to review.
- [ ] **Step 4:** Commit `test: mobile checks for all templates`.

---

### Task 13: Deploy

Owner steps are marked **(owner)**: they need the owner's own accounts.

- [ ] **Step 1 (owner):** Create a Supabase project (region Singapore) and a Vercel project linked to the repo; put `DATABASE_URL` (Supabase pooled connection string) and `NEXT_PUBLIC_SITE_URL` in Vercel env vars.
- [ ] **Step 2:** Run `npm run db:migrate` and `npm run seed` against Supabase.
- [ ] **Step 3:** Deploy a preview; open `/aiman-aisyah` on a real phone; paste the link in WhatsApp and confirm the preview card shows names, date and artwork.
- [ ] **Step 4 (owner):** Point walimatul.my DNS to Vercel when ready.
- [ ] **Step 5:** Commit any config changes `chore: deployment config`.

---

## Roadmap: the plans that follow

Each is written when the previous phase is done, from the code as it then stands.

| Plan | Phase | Builds |
|---|---|---|
| 2 | Editor (25 Dec – 3 Jan) | Template gallery, step-by-step editor with live preview, auto-saved drafts behind a private draft link |
| 3 | Submit & pay (4–10 Jan) | Orders and `WM-xxxx` codes, payment page with TnG QR, receipt upload to storage, owner's Telegram bot (✅/❌, `/reset`), publish on approval, passcode on the order page, email delivery |
| 4 | Couple dashboard (11–17 Jan) | Passcode login with lockout, edit after publish, RSVP list, share tools, passcode recovery |
| 5 | Package features (18–31 Jan) | Ucapan, Excel export, custom slug, video, multiple events editing, personal guest links, upgrades (pay the difference) |
| 6 | Admin & automation (1–7 Feb) | Mobile-first admin panel with owner login; **Templat** screen (add/edit with colour pickers, font list, artwork upload to storage, opening/ambient pickers, live phone preview via `/demo/<id>?preview=1`, Draft/Active/Hidden, reorder) on top of `upsertTemplate`; expiry reminder emails, auto-expiry, Basic deletion and guest-data deletion jobs |
| 7 | Launch (8–10 Feb) | Landing page with live demos, pricing page, privacy policy (PDPA) |
