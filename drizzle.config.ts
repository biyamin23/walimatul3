import { defineConfig } from "drizzle-kit";

// Migrations need a session/direct connection (Supabase port 5432), not the
// transaction pooler the app uses. On Vercel the Supabase integration provides
// POSTGRES_URL_NON_POOLING; locally set DIRECT_URL. Supabase's `supa` hint is
// dropped so it is not sent to the server as a setting.
function migrationUrl(): string {
  const raw = [process.env.DIRECT_URL, process.env.POSTGRES_URL_NON_POOLING, process.env.DATABASE_URL]
    .map((v) => v?.trim())
    .find(Boolean);
  if (!raw) return "postgres://localhost:5432/walimatul";
  try {
    const url = new URL(raw);
    url.searchParams.delete("supa");
    return url.toString();
  } catch {
    return raw;
  }
}

export default defineConfig({
  dialect: "postgresql",
  schema: "./lib/db/schema.ts",
  out: "./drizzle",
  dbCredentials: { url: migrationUrl() },
});
