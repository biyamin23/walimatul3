import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { mkdirSync } from "node:fs";
import path from "node:path";
import * as schema from "./schema";

/**
 * Local-development fallback: an on-disk PGlite under .data/pglite with the
 * committed migrations applied. Loaded with import() only when DATABASE_URL
 * is unset, and excluded from production file tracing (next.config.ts).
 */
export async function openPglite() {
  const dir = path.join(process.cwd(), ".data", "pglite");
  mkdirSync(dir, { recursive: true });
  const pg = new PGlite(dir);
  const close = () => pg.close();
  try {
    const db = drizzle(pg, { schema });
    await migrate(db, { migrationsFolder: path.join(process.cwd(), "drizzle") });
    return { db, close };
  } catch (e) {
    // Nothing else holds this instance, so release it before giving up.
    await close().catch(() => undefined);
    throw e;
  }
}
