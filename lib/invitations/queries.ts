import { eq } from "drizzle-orm";
import { coupleTitle } from "@/lib/content/couple";
import { invitationContentSchema, type InvitationContent } from "@/lib/content/schema";
import type { Db } from "@/lib/db/client";
import { invitations } from "@/lib/db/schema";
import type { Package } from "@/lib/packages/features";

export type LiveInvitation = {
  id: string;
  shortCode: string;
  slug: string | null;
  templateId: string;
  package: Package;
  content: InvitationContent;
  expiresAt: Date;
};

export type InvitationLookup =
  | { kind: "live"; invitation: LiveInvitation }
  | { kind: "expired"; coupleTitle: string }
  | { kind: "not_found" };

const NOT_FOUND: InvitationLookup = { kind: "not_found" };

export async function findInvitation(
  db: Db,
  by: { code: string } | { slug: string },
  now: Date = new Date(),
): Promise<InvitationLookup> {
  const where = "code" in by ? eq(invitations.shortCode, by.code) : eq(invitations.slug, by.slug);
  const [row] = await db.select().from(invitations).where(where).limit(1);
  if (!row || row.status !== "live" || !row.package || !row.expiresAt) return NOT_FOUND;

  const content = invitationContentSchema.safeParse(row.content);
  if (!content.success) return NOT_FOUND;

  if (now > row.expiresAt) {
    if (row.package === "basic") return NOT_FOUND;
    return { kind: "expired", coupleTitle: coupleTitle(content.data) };
  }
  return {
    kind: "live",
    invitation: {
      id: row.id,
      shortCode: row.shortCode,
      slug: row.slug,
      templateId: row.templateId,
      package: row.package,
      content: content.data,
      expiresAt: row.expiresAt,
    },
  };
}
