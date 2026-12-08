/**
 * The divider between sections: a template's own divider artwork when it has
 * one, otherwise a hairline rule with a small four-petal flower in the accent.
 */
export function Ornament({
  src,
  className = "",
  color = "text-(--accent)",
}: {
  src?: string;
  className?: string;
  /** Colour class for the fallback flower; callers outside a template pass one with a fallback. */
  color?: string;
}) {
  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- template artwork, decorative
      <img
        src={src}
        alt=""
        aria-hidden="true"
        width={240}
        height={40}
        loading="lazy"
        decoding="async"
        className={`mx-auto block h-10 w-60 max-w-[72%] object-contain ${className}`}
      />
    );
  }
  return (
    <svg
      viewBox="0 0 200 24"
      aria-hidden="true"
      focusable="false"
      className={`mx-auto block h-6 w-44 ${color} ${className}`}
    >
      <g fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round">
        <path d="M4 12h74M122 12h74" opacity="0.55" />
        <path d="M100 3c3 4 3 14 0 18c-3-4-3-14 0-18Z" />
        <path d="M91 12c4-3 14-3 18 0c-4 3-14 3-18 0Z" />
      </g>
      <circle cx="100" cy="12" r="1.6" fill="currentColor" />
      <circle cx="84" cy="12" r="1.1" fill="currentColor" />
      <circle cx="116" cy="12" r="1.1" fill="currentColor" />
    </svg>
  );
}
