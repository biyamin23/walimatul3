import type { InvitationEvent } from "@/lib/content/schema";
import { formatMasaBM } from "@/lib/time";
import { subHeading } from "./ui";

export function Schedule({ items }: { items: InvitationEvent["schedule"] }) {
  if (items.length === 0) return null;
  return (
    <div className="mt-12">
      <h3 className={subHeading}>Aturcara Majlis</h3>
      <ol className="mx-auto mt-6 max-w-[18rem] border-l border-[color-mix(in_srgb,var(--accent)_45%,transparent)] text-left">
        {items.map((item, i) => (
          <li key={`${i}-${item.time}`} className="relative pb-6 pl-6 last:pb-0">
            <span
              aria-hidden="true"
              className="absolute top-[0.45rem] -left-[5px] size-[9px] rounded-full bg-(--accent)"
            />
            <p className="text-base text-(--muted) tabular-nums">{formatMasaBM(item.time)}</p>
            <p className="text-lg leading-snug [overflow-wrap:anywhere]">{item.label}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
