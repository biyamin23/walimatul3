import type { InvitationContent } from "./schema";

/** The couple's short names, the hosting family's child first, as on a printed kad. */
export function coupleNames(c: Pick<InvitationContent, "couple" | "hosts">): [string, string] {
  const { groomShort, brideShort } = c.couple;
  return c.hosts.side === "perempuan" ? [brideShort, groomShort] : [groomShort, brideShort];
}

/** "Aiman & Aisyah" (groom's side hosting) or "Sofea & Hafiz" (bride's side hosting). */
export function coupleTitle(c: Pick<InvitationContent, "couple" | "hosts">): string {
  return coupleNames(c).join(" & ");
}
