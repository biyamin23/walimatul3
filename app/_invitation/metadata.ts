import { coupleTitle } from "@/lib/content/couple";
import type { InvitationContent } from "@/lib/content/schema";
import { formatTarikhBM, weddingDateOf } from "@/lib/time";

export function invitationTitle(c: InvitationContent): string {
  return `Walimatul Urus ${coupleTitle(c)}`;
}

/** Venue name of the earliest event. */
export function firstVenueName(c: InvitationContent): string {
  const first = [...c.events].sort((a, b) =>
    `${a.date}T${a.startTime}`.localeCompare(`${b.date}T${b.startTime}`),
  )[0];
  return first.venue.name;
}

/** "<tarikh BM> · <venue of the earliest event>" */
export function invitationDescription(c: InvitationContent): string {
  return `${formatTarikhBM(weddingDateOf(c))} · ${firstVenueName(c)}`;
}
