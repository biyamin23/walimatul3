import { defineConfig } from "drizzle-kit";

// Migrations need a direct/session connection (Supabase port 5432); the app
// itself uses DATABASE_URL (the transaction pooler, port 6543).
const url =
  process.env.DIRECT_URL || process.env.DATABASE_URL || "postgres://localhost:5432/walimatul";

export default defineConfig({
  dialect: "postgresql",
  schema: "./lib/db/schema.ts",
  out: "./drizzle",
  dbCredentials: { url },
});
