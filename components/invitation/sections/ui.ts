/** Shared class strings for the guest view. Colours come only from the template's CSS variables. */

const button =
  "inline-flex min-h-12 min-w-11 items-center justify-center gap-2 rounded-full px-5 py-2 text-base leading-tight text-center transition-[opacity,background-color] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--accent)";

export const primaryButton = `${button} bg-(--accent) font-medium text-(--accent-text) hover:opacity-90`;

export const secondaryButton = `${button} border border-[color-mix(in_srgb,var(--text)_28%,transparent)] text-(--text) hover:bg-(--bg)`;

export const sectionHeading =
  "font-(family-name:--font-display) text-[calc(2.25rem*var(--display-scale,1))] leading-tight text-(--text) [overflow-wrap:anywhere]";

export const subHeading = "font-(family-name:--font-display) text-[calc(1.75rem*var(--display-scale,1))] leading-snug text-(--text)";

/** Long Malay names and venue names have no natural break points on a 360 px phone. */
export const wrapAnywhere = "min-w-0 [overflow-wrap:anywhere]";
