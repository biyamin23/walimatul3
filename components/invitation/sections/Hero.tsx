import type { CSSProperties } from "react";
import { preload } from "react-dom";
import { coupleNames } from "@/lib/content/couple";
import type { InvitationContent } from "@/lib/content/schema";
import type { TemplateArtwork } from "@/lib/templates/types";
import { INVITATION_TITLE_ID } from "../effects/constants";
import {
  COVER_SIZES,
  CoverImage,
  KadFrame,
  Monogram,
  ampersand,
  coverAreaOf,
  coverSrcSet,
  eyebrow,
} from "./Cover";
import { DateMark } from "./DateMark";
import { wrapAnywhere } from "./ui";

type Props = { content: InvitationContent; date: string; artwork: TemplateArtwork };

/**
 * The hero is never shorter than the screen, nor than 16:9 of its own width,
 * so the 9:16 cover is only ever cropped at the sides and its measured text
 * area holds. `cqw` is the width of the wrapping container.
 */
const HEIGHT = "max(100svh, 177.78cqw)";

/** Script faces are set larger (--display-scale), so every template's names carry the same weight. */
const nameSize = "text-[calc(clamp(2.6rem,15cqw,3.6rem)*var(--display-scale,1))]";

function heroBox(artwork: TemplateArtwork): CSSProperties {
  const { top, bottom, side } = coverAreaOf(artwork);
  return {
    minHeight: HEIGHT,
    paddingTop: `calc(${HEIGHT} * ${top / 100})`,
    paddingBottom: `calc(${HEIGHT} * ${bottom / 100})`,
    paddingInline: `${side}%`,
  };
}

/** The cover: the template's painting with the couple's names set in its empty space. */
export function Hero({ content, date, artwork }: Props) {
  // The hosting family's child is named first, as on a printed kad.
  const names = coupleNames(content);
  const monogram = coverAreaOf(artwork).monogram ?? true;

  if (artwork.cover) {
    // The cover is the largest paint: fetch it ahead of the stylesheet-discovered work.
    preload(artwork.coverSm ?? artwork.cover, {
      as: "image",
      imageSrcSet: coverSrcSet(artwork),
      imageSizes: COVER_SIZES,
      fetchPriority: "high",
    });
  }

  return (
    <div className="@container">
      <header className="relative flex flex-col overflow-hidden text-center" style={heroBox(artwork)}>
        {artwork.cover ? <CoverImage artwork={artwork} /> : <KadFrame />}
        {/* melts the painting into the card below */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-linear-to-b from-transparent to-(--surface)"
        />
        <div className="relative my-auto flex flex-col items-center">
          <p className={eyebrow}>Walimatul Urus</p>
          {monogram && <Monogram names={names} className="mt-5" />}
          {/* Focus lands here after the opening; it is not a tab stop. */}
          <h1
            id={INVITATION_TITLE_ID}
            tabIndex={-1}
            className="mt-4 w-full font-(family-name:--font-display) leading-[1.02] text-balance text-(--text) outline-none"
          >
            <span className={`block ${nameSize} ${wrapAnywhere}`}>{names[0]}</span>
            <span className={ampersand}>&amp;</span>
            <span className={`block ${nameSize} ${wrapAnywhere}`}>{names[1]}</span>
          </h1>
          <DateMark date={date} className="mt-7 w-full" />
        </div>
      </header>
    </div>
  );
}
