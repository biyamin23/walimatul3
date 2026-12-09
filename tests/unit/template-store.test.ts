import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import type { Db } from "@/lib/db/client";
import { templates } from "@/lib/db/schema";
import { defaultTemplates } from "@/lib/templates/defaults";
import {
  getTemplateById,
  listTemplates,
  seedDefaultTemplates,
  upsertTemplate,
} from "@/lib/templates/store";
import { createTestDb } from "../helpers/db";

const melati = defaultTemplates[0];
const dahlia = { ...melati, id: "dahlia", name: "Dahlia" };

let db: Db;
beforeEach(async () => {
  db = await createTestDb();
});

describe("template store", () => {
  it("seeds the defaults idempotently, in order", async () => {
    await seedDefaultTemplates(db);
    await seedDefaultTemplates(db);
    const list = await listTemplates(db);
    expect(list.map((t) => t.id)).toEqual([
      "melati",
      "kenanga",
      "teratai",
      "cempaka",
      "mawar",
      "seroja",
      "sekolah",
    ]);
  });

  it("stores new templates as draft, hidden from the default list", async () => {
    await seedDefaultTemplates(db);
    const res = await upsertTemplate(db, dahlia);
    expect(res.ok && res.template.status).toBe("draft");
    expect((await listTemplates(db)).map((t) => t.id)).not.toContain("dahlia");
    expect((await listTemplates(db, { includeInactive: true })).map((t) => t.id)).toContain(
      "dahlia",
    );
  });

  it("lists an active template by sortOrder", async () => {
    await seedDefaultTemplates(db);
    await upsertTemplate(db, dahlia, { status: "active", sortOrder: 5 });
    expect((await listTemplates(db))[0].id).toBe("dahlia");
  });

  it("rejects unreadable colours and writes nothing", async () => {
    const res = await upsertTemplate(db, {
      ...dahlia,
      colors: { ...melati.colors, text: "#fafafa", bg: "#ffffff" },
    });
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.errors).toContain("Warna teks sukar dibaca. Pilih warna yang lebih kontras.");
    }
    expect(await listTemplates(db, { includeInactive: true })).toHaveLength(0);
  });

  it("updates an existing id in place", async () => {
    await seedDefaultTemplates(db);
    await upsertTemplate(db, { ...melati, name: "Melati Baru" }, { status: "active" });
    const list = await listTemplates(db, { includeInactive: true });
    expect(list).toHaveLength(defaultTemplates.length);
    expect(list.find((t) => t.id === "melati")?.name).toBe("Melati Baru");
  });

  it("hides hidden templates unless includeInactive", async () => {
    await upsertTemplate(db, dahlia, { status: "hidden" });
    expect(await getTemplateById(db, "dahlia")).toBeNull();
    expect((await getTemplateById(db, "dahlia", { includeInactive: true }))?.id).toBe("dahlia");
  });

  it("treats rows with an invalid definition as missing", async () => {
    await seedDefaultTemplates(db);
    await db
      .update(templates)
      .set({ definition: {} as never })
      .where(eq(templates.id, "melati"));
    expect(await getTemplateById(db, "melati")).toBeNull();
    expect(await listTemplates(db)).toHaveLength(defaultTemplates.length - 1);
  });
});
