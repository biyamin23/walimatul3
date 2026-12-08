import { beforeEach, describe, expect, it } from "vitest";
import { minimalContent, sampleContent } from "@/lib/content/fixtures";
import type { Db } from "@/lib/db/client";
import { invitations } from "@/lib/db/schema";
import { findInvitation } from "@/lib/invitations/queries";
import { createTestDb } from "../helpers/db";

let db: Db;
beforeEach(async () => {
  db = await createTestDb();
});

const base = {
  templateId: "melati",
  content: sampleContent,
  status: "live" as const,
  expiresAt: new Date("2027-06-20T15:59:59Z"),
};
const now = new Date("2027-01-01T00:00:00Z");

describe("findInvitation", () => {
  it("finds a live premium invitation by slug", async () => {
    await db
      .insert(invitations)
      .values({ ...base, shortCode: "abcd1234", slug: "aiman-aisyah", package: "premium" });
    const res = await findInvitation(db, { slug: "aiman-aisyah" }, now);
    expect(res.kind).toBe("live");
    if (res.kind === "live") expect(res.invitation.content.couple.groomShort).toBe("Aiman");
  });

  it("finds a live basic invitation by code", async () => {
    await db.insert(invitations).values({ ...base, shortCode: "demo0001", package: "basic" });
    expect((await findInvitation(db, { code: "demo0001" }, now)).kind).toBe("live");
  });

  it("returns not_found for unknown codes", async () => {
    expect(await findInvitation(db, { code: "nope0000" }, now)).toEqual({ kind: "not_found" });
  });

  it("returns not_found for non-live rows", async () => {
    await db
      .insert(invitations)
      .values({ ...base, shortCode: "draft001", package: "premium", status: "draft" });
    expect((await findInvitation(db, { code: "draft001" }, now)).kind).toBe("not_found");
  });

  it("returns expired for premium past expiry", async () => {
    await db.insert(invitations).values({ ...base, shortCode: "prem0001", package: "premium" });
    expect(
      await findInvitation(db, { code: "prem0001" }, new Date("2027-06-21T00:00:00Z")),
    ).toEqual({ kind: "expired", coupleTitle: "Aiman & Aisyah" });
  });

  it("expired coupleTitle names the hosting side's child first", async () => {
    await db
      .insert(invitations)
      .values({ ...base, content: minimalContent, shortCode: "prem0002", package: "premium" });
    expect(
      await findInvitation(db, { code: "prem0002" }, new Date("2027-06-21T00:00:00Z")),
    ).toEqual({ kind: "expired", coupleTitle: "Sofea & Hafiz" });
  });

  it("returns not_found for basic past expiry", async () => {
    await db.insert(invitations).values({ ...base, shortCode: "basc0001", package: "basic" });
    expect(
      (await findInvitation(db, { code: "basc0001" }, new Date("2027-06-21T00:00:00Z"))).kind,
    ).toBe("not_found");
  });

  it("returns not_found for invalid content without throwing", async () => {
    await db
      .insert(invitations)
      .values({ ...base, shortCode: "bad00001", package: "premium", content: {} as never });
    expect((await findInvitation(db, { code: "bad00001" }, now)).kind).toBe("not_found");
  });
});
