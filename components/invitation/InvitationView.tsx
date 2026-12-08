import { Fragment, type CSSProperties, type ReactNode } from "react";
import type { InvitationContent } from "@/lib/content/schema";
import type { Features } from "@/lib/packages/features";
import { themeToCssVars } from "@/lib/templates/theme";
import type { TemplateDefinition } from "@/lib/templates/types";
import { formatTarikhBM, weddingDateOf } from "@/lib/time";
import { youtubeEmbedUrl } from "@/lib/youtube";
import { Branding } from "./sections/Branding";
import { Contacts } from "./sections/Contacts";
import { EventDetails } from "./sections/EventDetails";
import { Gallery } from "./sections/Gallery";
import { Hero } from "./sections/Hero";
import { Hosts } from "./sections/Hosts";
import { Ornament } from "./sections/Ornament";
import { SalamKaut, hasSalamKaut } from "./sections/SalamKaut";
import { Video } from "./sections/Video";

export type InvitationViewProps = {
  content: InvitationContent;
  template: TemplateDefinition;
  features: Features;
  invitationId?: string;
  /** Skip the opening screen (demo/preview/tests). No effect until Task 9 adds Opening. */
  skipOpening?: boolean;
};

const chronological = (a: InvitationContent["events"][number], b: typeof a) =>
  `${a.date}T${a.startTime}`.localeCompare(`${b.date}T${b.startTime}`);

/** The guest-facing invitation: a printed kad kahwin laid out for a phone. */
export function InvitationView({ content, template, features, invitationId }: InvitationViewProps) {
  const { couple, extras } = content;
  const calendarTitle = `Walimatul Urus ${couple.groomShort} & ${couple.brideShort}`;
  const uidBase = invitationId ?? "demo";
  // Guests read events in date order; packages cap how many are shown.
  const events = [...content.events].sort(chronological).slice(0, features.maxEvents);
  const photos = features.gallery ? extras.gallery.slice(0, features.galleryLimit) : [];
  const videoEmbed = features.video && extras.videoUrl ? youtubeEmbedUrl(extras.videoUrl) : null;

  // Sections in reading order; each present section is separated by an ornament.
  const sections: { key: string; node: ReactNode }[] = [
    { key: "hosts", node: <Hosts content={content} /> },
    ...events.map((event) => ({
      key: `event-${event.id}`,
      node: (
        <EventDetails
          event={event}
          calendarTitle={calendarTitle}
          uid={`${uidBase}-${event.id}@walimatul.my`}
        />
      ),
    })),
  ];

  // ── Slot: Task 9 inserts Countdown here (and mounts Opening, Ambient and
  // MusicToggle around <main>); Task 10 inserts Rsvp after it. ──

  if (content.contacts.length > 0) {
    sections.push({ key: "contacts", node: <Contacts contacts={content.contacts} /> });
  }
  if (photos.length > 0) {
    sections.push({ key: "gallery", node: <Gallery photos={photos} /> });
  }
  if (videoEmbed) {
    sections.push({ key: "video", node: <Video embedUrl={videoEmbed} /> });
  }
  if (features.salamKaut && hasSalamKaut(extras.salamKaut)) {
    sections.push({ key: "salam-kaut", node: <SalamKaut data={extras.salamKaut} /> });
  }

  const divider = template.artwork.divider;

  return (
    <div
      style={themeToCssVars(template) as CSSProperties}
      className="min-h-dvh overflow-x-clip bg-(--bg) font-(family-name:--font-body) text-base text-(--text) sm:px-6 sm:py-10"
    >
      <main className="relative mx-auto w-full max-w-[480px] bg-(--surface) sm:rounded-md sm:shadow-[0_2px_48px_color-mix(in_srgb,var(--text)_10%,transparent)]">
        {/* A double hairline frame, like the border of a printed kad. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2.5 border border-[color-mix(in_srgb,var(--accent)_45%,transparent)] sm:rounded-sm"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-4 border border-[color-mix(in_srgb,var(--accent)_20%,transparent)]"
        />
        <div className="relative">
          <Hero
            content={content}
            dateLabel={formatTarikhBM(weddingDateOf({ ...content, events }))}
            artwork={template.artwork.hero}
          />
          {sections.map(({ key, node }) => (
            <Fragment key={key}>
              <Ornament src={divider} />
              {node}
            </Fragment>
          ))}
          {features.branding ? <Branding /> : <div className="h-8" />}
        </div>
      </main>
    </div>
  );
}
