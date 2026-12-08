import type { InvitationContent } from "@/lib/content/schema";
import { formatTarikhBM, weddingDateOf } from "@/lib/time";

export function invitationTitle(c: InvitationContent): string {
  return `Walimatul Urus ${c.couple.groomShort} & ${c.couple.brideShort}`;
}

/** "<tarikh BM> · <venue of the earliest event>" */
export function invitationDescription(c: InvitationContent): string {
  const first = [...c.events].sort((a, b) =>
    `${a.date}T${a.startTime}`.localeCompare(`${b.date}T${b.startTime}`),
  )[0];
  return `${formatTarikhBM(weddingDateOf(c))} · ${first.venue.name}`;
}
