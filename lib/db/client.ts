import { PGlite } from "@electric-sql/pglite";
import { drizzle as drizzlePglite, type PgliteDatabase } from "drizzle-orm/pglite";
import { migrate as migratePglite } from "drizzle-orm/pglite/migrator";
import { drizzle as drizzlePg, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import { mkdirSync } from "node:fs";
import path from "node:path";
import postgres from "postgres";
import * as schema from "./schema";

export type Db = PostgresJsDatabase<typeof schema> | PgliteDatabase<typeof schema>;

const MIGRATIONS = path.join(process.cwd(), "drizzle");

const globalForDb = globalThis as unknown as {
  __walimatulDb?: Promise<Db>;
  __walimatulClose?: () => Promise<void>;
};

async function open(): Promise<Db> {
  const url = process.env.DATABASE_URL;
  if (url) {
    const client = postgres(url);
    globalForDb.__walimatulClose = () => client.end();
    return drizzlePg(client, { schema });
  }
  const dir = path.join(process.cwd(), ".data", "pglite");
  mkdirSync(dir, { recursive: true });
  const pg = new PGlite(dir);
  globalForDb.__walimatulClose = () => pg.close();
  const db = drizzlePglite(pg, { schema });
  await migratePglite(db, { migrationsFolder: MIGRATIONS });
  return db;
}

/**
 * Async because the local PGlite fallback applies migrations on first use.
 * With DATABASE_URL set, run migrations out of band (`npm run db:migrate`).
 */
export function getDb(): Promise<Db> {
  globalForDb.__walimatulDb ??= open().catch((e) => {
    globalForDb.__walimatulDb = undefined;
    throw e;
  });
  return globalForDb.__walimatulDb;
}


/** Closes whichever client getDb() opened and clears the cache (scripts, tests). */
export async function closeDb(): Promise<void> {
  const pending = globalForDb.__walimatulDb;
  globalForDb.__walimatulDb = undefined;
  if (!pending) return;
  await pending.catch(() => undefined);
  const close = globalForDb.__walimatulClose;
  globalForDb.__walimatulClose = undefined;
  await close?.();
}
