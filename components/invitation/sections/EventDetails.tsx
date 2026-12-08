import type { InvitationEvent } from "@/lib/content/schema";
import { googleCalendarUrl } from "@/lib/calendar";
import { formatMasaBM, formatTarikhBM } from "@/lib/time";
import { IcsButton } from "./IcsButton";
import { Schedule } from "./Schedule";
import { Venue } from "./Venue";
import { secondaryButton, sectionHeading, subHeading } from "./ui";

type Props = { event: InvitationEvent; calendarTitle: string; uid: string };

export function EventDetails({ event, calendarTitle, uid }: Props) {
  return (
    <section className="px-8 py-12 text-center">
      <h2 className={sectionHeading}>{event.title}</h2>
      <p className="mt-6 text-xl">{formatTarikhBM(event.date)}</p>
      <p className="mt-1 text-lg text-(--muted)">
        {formatMasaBM(event.startTime)} – {formatMasaBM(event.endTime)}
      </p>

      <Venue venue={event.venue} />
      <Schedule items={event.schedule} />

      <div className="mt-12">
        <h3 className={subHeading}>Tambah ke Kalendar</h3>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <a
            href={googleCalendarUrl(event, calendarTitle)}
            target="_blank"
            rel="noopener noreferrer"
            className={secondaryButton}
          >
            Google Calendar
          </a>
          <IcsButton event={event} title={calendarTitle} uid={uid} />
        </div>
      </div>
    </section>
  );
}
