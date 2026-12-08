import type { CSSProperties } from "react";
import type { CoverArea, TemplateArtwork } from "@/lib/templates/types";

/** For templates without a painted cover: a centred band with even margins. */
export const DEFAULT_COVER_AREA: CoverArea = { top: 18, bottom: 18, side: 12 };

export const coverAreaOf = (artwork: TemplateArtwork): CoverArea =>
  artwork.coverArea ?? DEFAULT_COVER_AREA;

/** srcset for the cover: the 720 px file where it is enough, the 1080 px one for sharp phones. */
export function coverSrcSet(artwork: TemplateArtwork): string | undefined {
  if (!artwork.cover) return undefined;
  return artwork.coverSm ? `${artwork.coverSm} 720w, ${artwork.cover} 1080w` : `${artwork.cover} 1080w`;
}

/** The cover never shows wider than the 480 px card. */
export const COVER_SIZES = "(max-width: 480px) 100vw, 480px";

/**
 * The template's painted 9:16 cover, filling its (positioned) parent. Always
 * cropped from the sides only: callers keep the box at least 16:9 tall, so the
 * cover area's top and bottom percentages land where they were measured.
 */
export function CoverImage({
  artwork,
  className = "",
  style,
}: {
  artwork: TemplateArtwork;
  className?: string;
  style?: CSSProperties;
}) {
  if (!artwork.cover) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- template artwork, decorative; srcset + priority by hand
    <img
      src={artwork.coverSm ?? artwork.cover}
      srcSet={coverSrcSet(artwork)}
      sizes={COVER_SIZES}
      alt=""
      aria-hidden="true"
      fetchPriority="high"
      decoding="async"
      draggable={false}
      className={`pointer-events-none absolute inset-0 size-full object-cover object-center select-none ${className}`}
      style={style}
    />
  );
}

/** A double hairline frame, like the border of a printed kad. Stands in for missing cover art. */
export function KadFrame({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 ${className}`}>
      <div className="absolute inset-2.5 border border-[color-mix(in_srgb,var(--accent)_45%,transparent)]" />
      <div className="absolute inset-4 border border-[color-mix(in_srgb,var(--accent)_20%,transparent)]" />
    </div>
  );
}

/** Two initials in a thin double ring, the monogram moment before the full names. */
export function Monogram({ names, className = "" }: { names: [string, string]; className?: string }) {
  const initial = (s: string) => Array.from(s.trim())[0]?.toLocaleUpperCase("ms") ?? "";
  return (
    <div
      aria-hidden="true"
      className={`relative flex size-[4.5rem] items-center justify-center rounded-full border border-[color-mix(in_srgb,var(--accent)_70%,transparent)] ${className}`}
    >
      <div className="absolute inset-[3px] rounded-full border border-[color-mix(in_srgb,var(--accent)_30%,transparent)]" />
      <span className="font-(family-name:--font-display) text-[calc(1.9rem*var(--display-scale,1))] leading-none text-(--accent)">
        {initial(names[0])}
        <span className="mx-0.5 font-(family-name:--font-body) text-[0.95rem] italic">&amp;</span>
        {initial(names[1])}
      </span>
    </div>
  );
}

/** Small spaced capitals, the "THE WEDDING OF" label of a printed kad. */
export const eyebrow =
  "text-[0.8125rem] font-medium uppercase tracking-[0.32em] pl-[0.32em] text-(--accent)";

/** The "&" between the names, in the body face's italic: script ampersands are often illegible. */
export const ampersand =
  "block font-(family-name:--font-body) text-[1.6rem] leading-[1.3] font-normal italic text-(--accent)";

/**
 * Name size for the cover, stepped down when the longest word is long, so
 * "Muhammad" stays whole on a 360 px phone instead of breaking mid-word.
 * Script faces are set larger (--display-scale) so every template's names
 * carry the same weight. Literal class strings, for Tailwind's scanner.
 */
export function coverNameSize(names: readonly string[], where: "hero" | "opening" = "hero"): string {
  const longest = Math.max(0, ...names.flatMap((n) => n.split(/\s+/)).map((w) => Array.from(w).length));
  if (where === "opening") {
    // The opening also holds the guest's name and the button: a step smaller.
    if (longest <= 6) return "text-[calc(clamp(2.3rem,13cqw,3.1rem)*var(--display-scale,1))]";
    if (longest <= 8) return "text-[calc(clamp(1.8rem,10.5cqw,2.5rem)*var(--display-scale,1))]";
    return "text-[calc(clamp(1.6rem,9cqw,2.1rem)*var(--display-scale,1))]";
  }
  if (longest <= 6) return "text-[calc(clamp(2.6rem,15cqw,3.6rem)*var(--display-scale,1))]";
  if (longest <= 8) return "text-[calc(clamp(1.9rem,11cqw,2.7rem)*var(--display-scale,1))]";
  return "text-[calc(clamp(1.7rem,9.5cqw,2.3rem)*var(--display-scale,1))]";
}
