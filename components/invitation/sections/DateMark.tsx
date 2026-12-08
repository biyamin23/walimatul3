import { formatTarikhBM, tarikhParts } from "@/lib/time";

const rule = "border-y border-[color-mix(in_srgb,var(--accent)_55%,transparent)]";
const caps = "text-[0.8125rem] uppercase tracking-[0.24em] pl-[0.24em]";

/**
 * The date set as a composition, as on a printed kad: the month above, then
 * HARI | 20 | TAHUN between hairlines, and an optional line (the time) below.
 * Screen readers get the plain "Sabtu, 20 Mac 2027".
 */
export function DateMark({ date, note, className = "" }: { date: string; note?: string; className?: string }) {
  const { weekday, day, month, year } = tarikhParts(date);
  return (
    <div className={`flex flex-col items-center ${className}`}>
      <p className="sr-only">
        {formatTarikhBM(date)}
        {note ? `, ${note}` : ""}
      </p>
      <div aria-hidden="true" className="flex w-full max-w-[17rem] flex-col items-center">
        <span className={`${caps} text-(--muted)`}>{month}</span>
        <div className="mt-1.5 grid w-full grid-cols-[1fr_auto_1fr] items-center gap-3">
          <span className={`${rule} ${caps} py-1.5 text-(--text)`}>{weekday}</span>
          <span className="min-w-[2ch] font-(family-name:--font-display) text-[calc(3.25rem*var(--display-scale,1))] leading-none text-(--accent) tabular-nums">
            {day}
          </span>
          <span className={`${rule} ${caps} py-1.5 text-(--text)`}>{year}</span>
        </div>
        {note && <span className="mt-2.5 text-base text-(--muted)">{note}</span>}
      </div>
    </div>
  );
}
