import { eq } from "drizzle-orm";
import { sampleContent } from "@/lib/content/fixtures";
import { closeDb, getDb } from "@/lib/db/client";
import { invitations } from "@/lib/db/schema";
import { computeExpiresAt } from "@/lib/packages/expiry";
import type { Package } from "@/lib/packages/features";
import { seedDefaultTemplates } from "@/lib/templates/store";
import { weddingDateOf } from "@/lib/time";

const demos: { shortCode: string; slug: string | null; templateId: string; package: Package }[] = [
  { shortCode: "demo0001", slug: null, templateId: "melati", package: "basic" },
  { shortCode: "aiman001", slug: "aiman-aisyah", templateId: "mawar", package: "premium" },
];

// `npm run seed:templates` (production) passes --templates-only: no demo invitations.
const templatesOnly = process.argv.includes("--templates-only");

async function main() {
  const db = await getDb();
  await seedDefaultTemplates(db);
  if (templatesOnly) {
    console.log("Seeded templates.");
    return;
  }
  const weddingDate = weddingDateOf(sampleContent);
  for (const d of demos) {
    const values = {
      ...d,
      status: "live" as const,
      content: sampleContent,
      weddingDate,
      publishedAt: new Date(),
      expiresAt: computeExpiresAt(d.package, weddingDate),
    };
    const [existing] = await db
      .select({ id: invitations.id })
      .from(invitations)
      .where(eq(invitations.shortCode, d.shortCode))
      .limit(1);
    if (existing) {
      await db.update(invitations).set(values).where(eq(invitations.id, existing.id));
    } else {
      await db.insert(invitations).values(values);
    }
  }
  console.log("Seeded templates and demo invitations.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() =>
    closeDb().catch((e) => {
      console.error(e);
      process.exitCode = 1;
    }),
  );
