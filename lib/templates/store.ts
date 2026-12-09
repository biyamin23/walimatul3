import { and, asc, eq, sql } from "drizzle-orm";
import type { Db } from "@/lib/db/client";
import { templates, type TemplateStatus } from "@/lib/db/schema";
import { defaultTemplates } from "./defaults";
import { templateDefinitionSchema } from "./schema";
import type { TemplateDefinition } from "./types";

export type { TemplateStatus } from "@/lib/db/schema";
export type StoredTemplate = TemplateDefinition & { status: TemplateStatus; sortOrder: number };

type Row = typeof templates.$inferSelect;

function toStored(row: Row): StoredTemplate | null {
  const parsed = templateDefinitionSchema.safeParse(row.definition);
  if (!parsed.success) return null;
  return { ...parsed.data, status: row.status, sortOrder: row.sortOrder };
}

export async function upsertTemplate(
  db: Db,
  input: unknown,
  opts: { status?: TemplateStatus; sortOrder?: number } = {},
): Promise<{ ok: true; template: StoredTemplate } | { ok: false; errors: string[] }> {
  const parsed = templateDefinitionSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, errors: [...new Set(parsed.error.issues.map((i) => i.message))] };
  }
  const def = parsed.data;
  // On update, only overwrite status/sortOrder when explicitly given.
  const set: Partial<typeof templates.$inferInsert> = { definition: def, updatedAt: new Date() };
  if (opts.status !== undefined) set.status = opts.status;
  if (opts.sortOrder !== undefined) set.sortOrder = opts.sortOrder;
  const [row] = await db
    .insert(templates)
    .values({ id: def.id, definition: def, status: opts.status, sortOrder: opts.sortOrder })
    .onConflictDoUpdate({ target: templates.id, set })
    .returning();
  return { ok: true, template: { ...def, status: row.status, sortOrder: row.sortOrder } };
}

export async function listTemplates(
  db: Db,
  opts: { includeInactive?: boolean } = {},
): Promise<StoredTemplate[]> {
  const rows = await db
    .select()
    .from(templates)
    .where(opts.includeInactive ? undefined : eq(templates.status, "active"))
    .orderBy(asc(templates.sortOrder), asc(sql`${templates.definition}->>'name'`));
  return rows.map(toStored).filter((t): t is StoredTemplate => t !== null);
}

export async function getTemplateById(
  db: Db,
  id: string,
  opts: { includeInactive?: boolean } = {},
): Promise<StoredTemplate | null> {
  const [row] = await db
    .select()
    .from(templates)
    .where(
      opts.includeInactive
        ? eq(templates.id, id)
        : and(eq(templates.id, id), eq(templates.status, "active")),
    )
    .limit(1);
  return row ? toStored(row) : null;
}

export async function seedDefaultTemplates(db: Db): Promise<void> {
  for (const [i, def] of defaultTemplates.entries()) {
    const res = await upsertTemplate(db, def, { status: "active", sortOrder: (i + 1) * 10 });
    if (!res.ok) throw new Error(`Default template ${def.id} is invalid: ${res.errors.join("; ")}`);
  }
}
