import type { InvitationContent } from "@/lib/content/schema";
import { INVITATION_TITLE_ID } from "../effects/constants";
import { wrapAnywhere } from "./ui";

type Props = { content: InvitationContent; dateLabel: string; artwork?: string };

export function Hero({ content, dateLabel, artwork }: Props) {
  const { couple, hosts, greeting } = content;
  // The hosting family's child is named first, as on a printed kad.
  const names =
    hosts.side === "perempuan"
      ? [couple.brideShort, couple.groomShort]
      : [couple.groomShort, couple.brideShort];

  return (
    <header className="px-8 pt-16 pb-12 text-center sm:pt-20">
      {artwork && (
        // eslint-disable-next-line @next/next/no-img-element -- template artwork, decorative
        <img src={artwork} alt="" aria-hidden="true" className="mx-auto mb-8 max-h-40 w-auto" />
      )}
      <p className="text-base leading-relaxed text-(--muted) italic">{greeting}</p>
      <p className="mt-10 text-lg tracking-wide text-(--muted)">Walimatul Urus</p>
      {/* Focus lands here after the opening; it is not a tab stop. */}
      <h1
        id={INVITATION_TITLE_ID}
        tabIndex={-1}
        className="mt-4 font-(family-name:--font-display) leading-[1.05] text-(--text) outline-none"
      >
        <span className={`block text-[3.5rem] sm:text-[4rem] ${wrapAnywhere}`}>{names[0]}</span>
        <span className="my-1 block text-[2.25rem] text-(--accent)">&amp;</span>
        <span className={`block text-[3.5rem] sm:text-[4rem] ${wrapAnywhere}`}>{names[1]}</span>
      </h1>
      <p className="mt-10 text-lg">{dateLabel}</p>
    </header>
  );
}
