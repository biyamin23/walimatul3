import type { Db } from "@/lib/db/client";
import { defaultTemplates } from "@/lib/templates/defaults";
import { getTemplateById } from "@/lib/templates/store";
import type { TemplateDefinition } from "@/lib/templates/types";

/** A live invitation must always render: fall back to inactive, then to the first default. */
export async function resolveTemplate(db: Db, id: string): Promise<TemplateDefinition> {
  return (
    (await getTemplateById(db, id)) ??
    (await getTemplateById(db, id, { includeInactive: true })) ??
    defaultTemplates[0]
  );
}
