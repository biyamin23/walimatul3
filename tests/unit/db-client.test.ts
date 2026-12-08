import { sql } from "drizzle-orm";
import { afterEach, describe, expect, it, vi } from "vitest";
import { closeDb, getDb } from "@/lib/db/client";

// postgres.js connects lazily, so a placeholder URL never touches a real server.
const PLACEHOLDER = "postgres://u:p@127.0.0.1:1/none";

/** The postgres.js error code a query fails with (ECONNREFUSED vs CONNECTION_ENDED). */
async function failureCode(db: Awaited<ReturnType<typeof getDb>>): Promise<string | undefined> {
  try {
    await db.execute(sql`select 1`);
    return undefined;
  } catch (e) {
    const err = e as { code?: string; cause?: { code?: string } };
    return err.cause?.code ?? err.code;
  }
}

describe("closeDb", () => {
  afterEach(async () => {
    await closeDb();
    vi.unstubAllEnvs();
  });

  it("clears the cache so the next getDb opens a fresh instance", async () => {
    vi.stubEnv("DATABASE_URL", PLACEHOLDER);
    const first = await getDb();
    expect(await getDb()).toBe(first);
    await closeDb();
    expect(await getDb()).not.toBe(first);
  });

  it("is a no-op when nothing was opened", async () => {
    await expect(closeDb()).resolves.toBeUndefined();
  });

  it("closes the client it was called for, not one opened while it was closing", async () => {
    vi.stubEnv("DATABASE_URL", PLACEHOLDER);
    const first = await getDb();
    const closing = closeDb();
    const second = await getDb();
    await closing;
    expect(second).not.toBe(first);
    expect(await failureCode(first)).toBe("CONNECTION_ENDED");
    expect(await failureCode(second)).not.toBe("CONNECTION_ENDED");
  }, 20_000);
});

describe("getDb in production", () => {
  afterEach(async () => {
    await closeDb();
    vi.unstubAllEnvs();
  });

  it("refuses the local PGlite fallback without DATABASE_URL", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("DATABASE_URL", "");
    vi.stubEnv("ALLOW_PGLITE", "");
    await expect(getDb()).rejects.toThrow("DATABASE_URL belum ditetapkan");
  });
});
