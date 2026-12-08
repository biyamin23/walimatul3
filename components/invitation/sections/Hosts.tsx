import type { InvitationContent } from "@/lib/content/schema";
import { wrapAnywhere } from "./ui";

export function Hosts({ content }: { content: InvitationContent }) {
  const { couple, hosts, inviteText } = content;
  const [first, second] =
    hosts.side === "perempuan"
      ? [couple.brideFull, couple.groomFull]
      : [couple.groomFull, couple.brideFull];

  return (
    <section className="px-8 py-12 text-center">
      <ul className="space-y-1 text-lg font-medium">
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
        className={`mt-8 font-(family-name:--font-display) text-[2rem] leading-tight ${wrapAnywhere}`}
      >
        {first}
      </p>
      <p className="my-3 text-base text-(--muted) italic">dengan pasangannya</p>
      <p
        className={`font-(family-name:--font-display) text-[2rem] leading-tight ${wrapAnywhere}`}
      >
        {second}
      </p>
    </section>
  );
}
