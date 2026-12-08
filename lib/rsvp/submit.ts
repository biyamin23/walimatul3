import { and, count, eq } from "drizzle-orm";
import { z } from "zod";
import type { Db } from "@/lib/db/client";
import { invitations, rsvps } from "@/lib/db/schema";
import { getFeatures } from "@/lib/packages/features";
import { toWaMeNumber } from "@/lib/phone";

export const rsvpInputSchema = z.object({
  invitationId: z.uuid(),
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().max(30).optional(),
  attending: z.boolean(),
  pax: z.number().int().min(1).max(10),
});

export type RsvpResult =
  | { ok: true }
  | { ok: false; error: "invalid" | "not_found" | "closed" | "full"; message: string };

/** Digits only with a 60 prefix (012… → 6012…); null unless 10–12 digits result. */
export function normalizeMyPhone(raw: string): string | null {
  return toWaMeNumber(raw);
}

const fail = (error: Exclude<RsvpResult, { ok: true }>["error"], message: string): RsvpResult => ({
  ok: false,
  error,
  message,
});
const INVALID = fail("invalid", "Sila semak maklumat anda.");

export async function submitRsvp(db: Db, input: unknown, now: Date = new Date()): Promise<RsvpResult> {
  const parsed = rsvpInputSchema.safeParse(input);
  if (!parsed.success) return INVALID;
  const { invitationId, name, attending } = parsed.data;
  const pax = attending ? parsed.data.pax : 0;

  let phone: string | null = null;
  if (parsed.data.phone) {
    phone = normalizeMyPhone(parsed.data.phone);
    if (!phone) return INVALID;
  }

  return db.transaction(async (tx): Promise<RsvpResult> => {
    // Row lock serialises concurrent submits so the count below cannot go stale.
    const [inv] = await tx
      .select()
      .from(invitations)
      .where(eq(invitations.id, invitationId))
      .for("update");
    if (!inv || inv.status !== "live" || !inv.package) {
      return fail("not_found", "Kad tidak dijumpai.");
    }
    if (!inv.expiresAt || now > inv.expiresAt) return fail("closed", "RSVP telah ditutup.");

    if (phone) {
      const [existing] = await tx
        .select({ id: rsvps.id })
        .from(rsvps)
        .where(and(eq(rsvps.invitationId, invitationId), eq(rsvps.phone, phone)));
      if (existing) {
        await tx
          .update(rsvps)
          .set({ name, attending, pax, updatedAt: now })
          .where(eq(rsvps.id, existing.id));
        return { ok: true };
      }
    }

    const limit = getFeatures(inv.package).rsvpLimit;
    if (limit !== null) {
      const [{ total }] = await tx
        .select({ total: count() })
        .from(rsvps)
        .where(eq(rsvps.invitationId, invitationId));
      if (total >= limit) return fail("full", "Maaf, RSVP telah penuh.");
    }

    await tx.insert(rsvps).values({ invitationId, name, phone, attending, pax });
    return { ok: true };
  });
}
