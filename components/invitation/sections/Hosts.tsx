import type { InvitationContent } from "@/lib/content/schema";
import { wrapAnywhere } from "./ui";

export function Hosts({ content }: { content: InvitationContent }) {
  const { couple, greeting, hosts, inviteText } = content;
  const [first, second] =
    hosts.side === "perempuan"
      ? [couple.brideFull, couple.groomFull]
      : [couple.groomFull, couple.brideFull];

  return (
    <section className="px-8 pt-10 pb-12 text-center">
      <p className="mx-auto max-w-[28ch] text-lg leading-relaxed text-(--muted) italic">{greeting}</p>
      <ul className="mt-8 space-y-1 text-lg font-medium">
        {hosts.names.map((name, i) => (
          <li key={`${i}-${name}`} className={wrapAnywhere}>
            {name}
          </li>
        ))}
      </ul>
      <p className="mx-auto mt-6 max-w-[34ch] text-base leading-relaxed text-(--muted)">
        {inviteText}
      </p>
      <p
        className={`mt-8 font-(family-name:--font-display) text-[calc(2rem*var(--display-scale,1))] leading-tight ${wrapAnywhere}`}
      >
        {first}
      </p>
      <p className="my-3 text-base text-(--accent) italic">dengan pasangannya</p>
      <p
        className={`font-(family-name:--font-display) text-[calc(2rem*var(--display-scale,1))] leading-tight ${wrapAnywhere}`}
      >
        {second}
      </p>
    </section>
  );
}
