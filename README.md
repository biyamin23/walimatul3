# walimatul.my

Digital wedding invitations (kad kahwin digital) for Malaysian couples, shared by link on
WhatsApp. Guests open a mobile-first card in Bahasa Melayu, see the events, add them to their
calendar and RSVP. This repository holds Phase 0–1: the foundations and the guest view.

Built with Next.js 16 (App Router, Cache Components), Tailwind CSS 4, Drizzle ORM on Postgres
(Supabase in production, PGlite locally), Vitest and Playwright.

## Requirements

- Node.js 22
- No database is needed for development: with `DATABASE_URL` unset the app uses an on-disk
  PGlite database in `.data/pglite` and applies the migrations itself.

## Getting started

```bash
npm install
npm run seed   # templates + demo invitations (/k/demo0001, /aiman-aisyah)
npm run dev    # http://localhost:3000
```

Template demos are at `/demo/<templateId>` (melati, kenanga, teratai, cempaka, mawar, seroja).

## Tests

```bash
npm test        # unit and component tests (Vitest)
npm run e2e     # browser tests at 360 px (Playwright; seeds and starts the dev server)
```

## Environment variables

Copy `.env.example` to `.env.local` and fill in what you need.

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Postgres used by the app. In production: the Supabase transaction pooler (port 6543). Unset in development to use PGlite. Required in production. |
| `POSTGRES_URL` | Set automatically by the Supabase integration on Vercel. Used instead of `DATABASE_URL` when present, so the password is never copied by hand. |
| `DIRECT_URL` | Direct or session connection (Supabase port 5432), used by `npm run db:migrate`. Falls back to `DATABASE_URL`. |
| `NEXT_PUBLIC_SITE_URL` | Public origin for link previews. Falls back to Vercel's production domain, then `https://walimatul.my`. |

## Database

```bash
npm run db:generate      # new migration from lib/db/schema.ts
npm run db:migrate       # apply migrations (uses DIRECT_URL)
npm run seed:templates   # production: seed the default templates only
```

`npm run seed` also creates the demo invitations the e2e tests use; do not run it against
production.

## Design documents

- Spec: [docs/superpowers/specs/2026-12-09-walimatul-design.md](docs/superpowers/specs/2026-12-09-walimatul-design.md)
- Plan: [docs/superpowers/plans/2026-12-09-phase-0-1-foundations-guest-view.md](docs/superpowers/plans/2026-12-09-phase-0-1-foundations-guest-view.md)
