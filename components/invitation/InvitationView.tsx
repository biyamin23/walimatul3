import { Fragment, type CSSProperties, type ReactNode } from "react";
import { coupleNames, coupleTitle as titleOf } from "@/lib/content/couple";
import type { InvitationContent } from "@/lib/content/schema";
import type { Features } from "@/lib/packages/features";
import { displayScale } from "@/lib/templates/fonts";
import { themeToCssVars } from "@/lib/templates/theme";
import type { TemplateDefinition } from "@/lib/templates/types";
import { toMyt, weddingDateOf } from "@/lib/time";
import { youtubeEmbedUrl } from "@/lib/youtube";
import { Ambient } from "./effects/Ambient";
import { MusicToggle } from "./effects/MusicToggle";
import { OpeningGate } from "./effects/OpeningGate";
import { Branding } from "./sections/Branding";
import { Contacts } from "./sections/Contacts";
import { KadFrame } from "./sections/Cover";
import { Countdown } from "./sections/Countdown";
import { EventDetails } from "./sections/EventDetails";
import { Gallery } from "./sections/Gallery";
import { Hero } from "./sections/Hero";
import { Hosts } from "./sections/Hosts";
import { Ornament } from "./sections/Ornament";
import { Rsvp } from "./sections/Rsvp";
import { SalamKaut, hasSalamKaut } from "./sections/SalamKaut";
import { Video } from "./sections/Video";

export type InvitationViewProps = {
  content: InvitationContent;
  template: TemplateDefinition;
  features: Features;
  invitationId?: string;
  /** Show the invitation directly, with no "Buka Kad" screen (editor preview, tests). */
  skipOpening?: boolean;
  /** "Kepada …" on the opening screen, when the link names a guest. */
  guestName?: string;
};

/** A faint wash of the accent at the top and foot of the card, so it reads as paper, not a flat fill. */
function paper(pattern?: string): CSSProperties {
  return {
    backgroundImage: [
      "radial-gradient(120% 38rem at 50% 0%, color-mix(in srgb, var(--accent) 7%, transparent), transparent 70%)",
      "radial-gradient(120% 30rem at 50% 100%, color-mix(in srgb, var(--accent) 8%, transparent), transparent 70%)",
      // A template's own tiling texture, when it has one, under the wash.
      ...(pattern ? [`url(${JSON.stringify(pattern)})`] : []),
    ].join(", "),
  };
}

const chronological = (a: InvitationContent["events"][number], b: typeof a) =>
  `${a.date}T${a.startTime}`.localeCompare(`${b.date}T${b.startTime}`);

/** The guest-facing invitation: a printed kad kahwin laid out for a phone. */
export function InvitationView({
  content,
  template,
  features,
  invitationId,
  skipOpening = false,
  guestName,
}: InvitationViewProps) {
  const { extras } = content;
  // As in the Hero, the hosting side's child is named first.
  const coupleTitle = titleOf(content);
  const musicUrl = features.music ? extras.musicUrl : undefined;
  const calendarTitle = `Walimatul Urus ${coupleTitle}`;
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

  // Counts down to the first event shown.
  if (features.countdown && events.length > 0) {
    const first = events[0];
    sections.push({
      key: "countdown",
      node: <Countdown target={toMyt(first.date, first.startTime)} />,
    });
  }

  sections.push({ key: "rsvp", node: <Rsvp invitationId={invitationId} /> });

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
      style={
        {
          ...themeToCssVars(template),
          "--display-scale": String(displayScale(template.fonts.display)),
        } as CSSProperties
      }
      className="min-h-dvh overflow-x-clip bg-(--bg) font-(family-name:--font-body) text-base text-(--text) sm:px-6 sm:py-10"
    >
      <OpeningGate
        variant={template.opening}
        names={coupleNames(content)}
        guestName={guestName}
        artwork={template.artwork}
        skip={skipOpening}
      >
        <main className="relative mx-auto w-full max-w-[480px] overflow-hidden bg-(--surface) sm:rounded-md sm:shadow-[0_2px_48px_color-mix(in_srgb,var(--text)_10%,transparent)]">
          <Ambient variant={template.ambient} />
          <div className="relative">
            <Hero
              content={content}
              date={weddingDateOf({ ...content, events })}
              artwork={template.artwork}
            />
            {/* The card body: a soft wash of the accent at its ends, framed like a printed kad. */}
            <div className="relative" style={paper(template.artwork.pattern)}>
              <KadFrame className="top-0" />
              {sections.map(({ key, node }, i) => (
                <Fragment key={key}>
                  {i > 0 && <Ornament src={divider} />}
                  {node}
                </Fragment>
              ))}
              <Ornament src={divider} className="mt-4" />
              {features.branding ? <Branding /> : <div className={musicUrl ? "h-24" : "h-12"} />}
            </div>
          </div>
        </main>
        {musicUrl && <MusicToggle src={musicUrl} autoStart={!skipOpening} />}
      </OpeningGate>
    </div>
  );
}
