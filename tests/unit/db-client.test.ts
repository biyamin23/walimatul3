import { afterEach, describe, expect, it, vi } from "vitest";
import { closeDb, getDb } from "@/lib/db/client";

describe("closeDb", () => {
  afterEach(async () => {
    await closeDb();
    vi.unstubAllEnvs();
  });

  it("clears the cache so the next getDb opens a fresh instance", async () => {
    // postgres.js connects lazily, so a placeholder URL never touches the network.
    vi.stubEnv("DATABASE_URL", "postgres://u:p@127.0.0.1:1/none");
    const first = await getDb();
    expect(await getDb()).toBe(first);
    await closeDb();
    expect(await getDb()).not.toBe(first);
  });

  it("is a no-op when nothing was opened", async () => {
    await expect(closeDb()).resolves.toBeUndefined();
  });
});
