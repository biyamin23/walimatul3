import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import { sampleContent } from "@/lib/content/fixtures";
import type { Db } from "@/lib/db/client";
import { invitations, rsvps } from "@/lib/db/schema";
import type { Package } from "@/lib/packages/features";
import { normalizeMyPhone, submitRsvp } from "@/lib/rsvp/submit";
import { createTestDb } from "../helpers/db";

let db: Db;
beforeEach(async () => {
  db = await createTestDb();
});

const now = new Date("2027-01-01T00:00:00Z");

async function seed(
  pkg: Package,
  over: Partial<typeof invitations.$inferInsert> = {},
): Promise<string> {
  const [row] = await db
    .insert(invitations)
    .values({
      shortCode: `c${Math.random().toString(36).slice(2, 9)}`,
      templateId: "melati",
      content: sampleContent,
      package: pkg,
      status: "live",
      expiresAt: new Date("2027-06-20T15:59:59Z"),
      ...over,
    })
    .returning();
  return row.id;
}

const phoneN = (i: number) => `01${String(10000000 + i).padStart(8, "0")}`;
const input = (invitationId: string, over: Record<string, unknown> = {}) => ({
  invitationId,
  name: "Tetamu",
  attending: true,
  pax: 2,
  ...over,
});
const count = async (id: string) =>
  (await db.select().from(rsvps).where(eq(rsvps.invitationId, id))).length;

describe("normalizeMyPhone", () => {
  it("normalises Malaysian numbers", () => {
    expect(normalizeMyPhone("012-345 6789")).toBe("60123456789");
    expect(normalizeMyPhone("+60 11-2345 6789")).toBe("601123456789");
  });
  it("returns null for implausible numbers", () => {
    expect(normalizeMyPhone("123")).toBeNull();
  });
});

describe("submitRsvp", () => {
  it("basic: accepts 50 distinct phones, rejects the 51st new one", async () => {
    const id = await seed("basic");
    for (let i = 0; i < 50; i++) {
      expect(await submitRsvp(db, input(id, { phone: phoneN(i) }), now)).toEqual({ ok: true });
    }
    expect(await submitRsvp(db, input(id, { phone: phoneN(50) }), now)).toEqual({
      ok: false,
      error: "full",
      message: "Maaf, RSVP telah penuh.",
    });
    expect(await count(id)).toBe(50);
  });

  it("basic: a 51st submission reusing a phone updates that row", async () => {
    const id = await seed("basic");
    for (let i = 0; i < 50; i++) await submitRsvp(db, input(id, { phone: phoneN(i) }), now);
    const res = await submitRsvp(
      db,
      input(id, { phone: phoneN(0), name: "Nama Baru", pax: 5 }),
      now,
    );
    expect(res).toEqual({ ok: true });
    const rows = await db.select().from(rsvps).where(eq(rsvps.invitationId, id));
    expect(rows).toHaveLength(50);
    const row = rows.find((r) => r.name === "Nama Baru");
    expect(row?.pax).toBe(5);
    expect(row?.phone).toBe(normalizeMyPhone(phoneN(0)));
  });

  it("basic: rows without a phone count toward the limit and are not deduplicated", async () => {
    const id = await seed("basic");
    for (let i = 0; i < 50; i++) await submitRsvp(db, input(id), now);
    expect(await count(id)).toBe(50);
    const res = await submitRsvp(db, input(id), now);
    expect(res).toMatchObject({ ok: false, error: "full" });
  });

  it("basic: concurrent submits never exceed 50", async () => {
    const id = await seed("basic");
    await Promise.all(
      Array.from({ length: 55 }, (_, i) => submitRsvp(db, input(id, { phone: phoneN(i) }), now)),
    );
    expect(await count(id)).toBe(50);
  });

  it("premium: 60 RSVPs all succeed", async () => {
    const id = await seed("premium");
    for (let i = 0; i < 60; i++) {
      expect(await submitRsvp(db, input(id, { phone: phoneN(i) }), now)).toEqual({ ok: true });
    }
    expect(await count(id)).toBe(60);
  });

  it("rejects invalid input", async () => {
    const id = await seed("premium");
    const invalid = { ok: false, error: "invalid", message: "Sila semak maklumat anda." };
    expect(await submitRsvp(db, input(id, { pax: 0 }), now)).toEqual(invalid);
    expect(await submitRsvp(db, input(id, { pax: 11 }), now)).toEqual(invalid);
    expect(await submitRsvp(db, input(id, { name: " " }), now)).toEqual(invalid);
    expect(await submitRsvp(db, input(id, { phone: "123" }), now)).toEqual(invalid);
    expect(await submitRsvp(db, input("not-a-uuid"), now)).toEqual(invalid);
    expect(await submitRsvp(db, null, now)).toEqual(invalid);
    expect(await count(id)).toBe(0);
  });

  it("stores pax 0 when not attending", async () => {
    const id = await seed("premium");
    await submitRsvp(db, input(id, { attending: false, pax: 3 }), now);
    const [row] = await db.select().from(rsvps).where(eq(rsvps.invitationId, id));
    expect(row.attending).toBe(false);
    expect(row.pax).toBe(0);
  });

  it("expired invitation is closed; draft or unknown is not_found", async () => {
    const expired = await seed("premium", { expiresAt: new Date("2026-12-31T00:00:00Z") });
    expect(await submitRsvp(db, input(expired), now)).toEqual({
      ok: false,
      error: "closed",
      message: "RSVP telah ditutup.",
    });
    const draft = await seed("premium", { status: "draft" });
    const notFound = { ok: false, error: "not_found", message: "Kad tidak dijumpai." };
    expect(await submitRsvp(db, input(draft), now)).toEqual(notFound);
    expect(
      await submitRsvp(db, input("00000000-0000-4000-8000-000000000000"), now),
    ).toEqual(notFound);
  });
});
