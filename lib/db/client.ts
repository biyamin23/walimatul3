import type { PgliteDatabase } from "drizzle-orm/pglite";
import { drizzle as drizzlePg, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

export type Db = PostgresJsDatabase<typeof schema> | PgliteDatabase<typeof schema>;

type Connection = { db: Db; close: () => Promise<void> };

const globalForDb = globalThis as unknown as { __walimatulConn?: Promise<Connection> };

/**
 * The Postgres URL the app uses. POSTGRES_URL, set and kept in sync by the
 * Supabase integration on Vercel, wins over a hand-entered DATABASE_URL so the
 * password never has to be copied by hand. Drops the `supa` hint Supabase adds
 * to that URL, which postgres.js would otherwise send to the server as a setting.
 */
export function resolveDatabaseUrl(env: Record<string, string | undefined>): string | undefined {
  const raw = env.POSTGRES_URL?.trim() || env.DATABASE_URL?.trim();
  if (!raw) return undefined;
  try {
    const url = new URL(raw);
    url.searchParams.delete("supa");
    return url.toString();
  } catch {
    return raw;
  }
}

async function open(): Promise<Connection> {
  const url = resolveDatabaseUrl(process.env);
  if (url) {
    // Supabase's transaction pooler (port 6543) does not support prepared
    // statements, and each serverless instance should hold one connection.
    const client = postgres(url, { prepare: false, max: 1 });
    return { db: drizzlePg(client, { schema }), close: () => client.end() };
  }
  if (process.env.NODE_ENV === "production" && process.env.ALLOW_PGLITE !== "1") {
    throw new Error("DATABASE_URL belum ditetapkan");
  }
  const { openPglite } = await import("./pglite");
  return openPglite();
}

/**
 * Async because the local PGlite fallback applies migrations on first use.
 * With DATABASE_URL set, run migrations out of band (`npm run db:migrate`).
 */
export async function getDb(): Promise<Db> {
  globalForDb.__walimatulConn ??= open().catch((e) => {
    globalForDb.__walimatulConn = undefined;
    throw e;
  });
  return (await globalForDb.__walimatulConn).db;
}

/** Closes whichever client getDb() opened and clears the cache (scripts, tests). */
export async function closeDb(): Promise<void> {
  // Taken synchronously, so a getDb() that runs while we wait opens (and keeps) its own client.
  const pending = globalForDb.__walimatulConn;
  globalForDb.__walimatulConn = undefined;
  if (!pending) return;
  // A failed open() has already released what it created.
  const conn = await pending.catch(() => undefined);
  await conn?.close();
}
