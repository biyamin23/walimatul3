"use client";

import { motion, type Transition } from "motion/react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import type { OpeningVariant } from "@/lib/templates/types";
import { Ornament } from "../sections/Ornament";
import { primaryButton, wrapAnywhere } from "../sections/ui";
import { OPEN_EVENT, OPEN_MS } from "./constants";
import { patternStyle, usePrefersReducedMotion } from "./shared";

export type OpeningProps = {
  variant: OpeningVariant;
  coupleTitle: string;
  guestName?: string;
  onOpen: () => void;
  /** Template artwork, layered in when present; every variant is complete without it. */
  artwork?: { hero?: string; pattern?: string };
};

/** A slow-in, slow-out curve, like a hand opening paper. */
const ease = [0.65, 0, 0.35, 1] as const;

/** Names and button leave first, so the scene's own motion carries the reveal. */
const leave = (opening: boolean) => ({
  initial: false as const,
  animate: opening ? { opacity: 0, y: -12 } : { opacity: 1, y: 0 },
  transition: { duration: 0.3, ease } satisfies Transition,
});

/**
 * The "Buka Kad" screen: a full-viewport cover over the invitation. Each
 * variant is one coded scene of at most OPEN_MS; reduced motion skips it.
 */
export function Opening({ variant, coupleTitle, guestName, onOpen, artwork }: OpeningProps) {
  const reduce = usePrefersReducedMotion();
  const [opening, setOpening] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const titleId = useId();

  useEffect(() => {
    buttonRef.current?.focus({ preventScroll: true });
    const { body } = document;
    const previous = body.style.overflow;
    body.style.overflow = "hidden";
    return () => {
      body.style.overflow = previous;
      clearTimeout(timer.current);
    };
  }, []);

  function open() {
    if (opening) return;
    setOpening(true);
    // Synchronous, so listeners (music) still run inside the guest's tap.
    window.dispatchEvent(new Event(OPEN_EVENT));
    if (reduce) onOpen();
    else timer.current = setTimeout(onOpen, OPEN_MS);
  }

  const parts: SceneParts = {
    opening: opening && !reduce,
    title: (
      <>
        <p className="text-lg tracking-wide text-(--muted)">Walimatul Urus</p>
        <p
          id={titleId}
          className={`mt-3 font-(family-name:--font-display) text-[2.75rem] leading-[1.1] text-balance text-(--text) ${wrapAnywhere}`}
        >
          {coupleTitle}
        </p>
      </>
    ),
    guest: guestName ? (
      <p className="text-base text-(--muted)">
        Kepada
        <span className={`mt-1 block text-xl text-(--text) ${wrapAnywhere}`}>{guestName}</span>
      </p>
    ) : null,
    button: (
      <button ref={buttonRef} type="button" onClick={open} className={`${primaryButton} min-w-40 tracking-wide`}>
        Buka Kad
      </button>
    ),
    artwork: artwork ?? {},
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-50 h-dvh overflow-hidden text-center"
    >
      <Scene variant={variant} {...parts} />
    </div>
  );
}

type SceneParts = {
  opening: boolean;
  title: ReactNode;
  guest: ReactNode;
  button: ReactNode;
  artwork: { hero?: string; pattern?: string };
};

function Pattern({ src, className = "opacity-15" }: { src?: string; className?: string }) {
  if (!src) return null;
  return <div aria-hidden="true" className={`absolute inset-0 bg-repeat ${className}`} style={patternStyle(src)} />;
}

/* ── envelope: the seal lifts, the flap swings up, the kad slides out ─────── */

function EnvelopeScene({ opening, title, guest, button, artwork }: SceneParts) {
  const tint = (pct: number) => `color-mix(in srgb, var(--accent) ${pct}%, var(--surface))`;
  return (
    <motion.div
      initial={false}
      animate={opening ? { opacity: 0 } : { opacity: 1 }}
      transition={{ delay: 1.0, duration: 0.4, ease }}
      className="absolute inset-0 flex flex-col items-center justify-center gap-9 bg-(--bg) px-6 py-10"
    >
      <Pattern src={artwork.pattern} className="opacity-10" />
      <motion.div {...leave(opening)} className="relative w-full max-w-md">
        {title}
      </motion.div>

      <motion.div
        initial={false}
        animate={opening ? { scale: 1.04 } : { scale: 1 }}
        transition={{ delay: 0.6, duration: 0.8, ease }}
        className="relative aspect-[10/7] w-[min(18rem,78vw)] [perspective:800px]"
      >
        {/* back of the envelope */}
        <div className="absolute inset-0 rounded-[3px]" style={{ background: tint(18) }} />
        {/* the kad inside */}
        <motion.div
          initial={false}
          animate={opening ? { y: "-58%" } : { y: 0 }}
          transition={{ delay: 0.6, duration: 0.5, ease }}
          className="absolute inset-x-[8%] top-[5%] z-10 flex h-[88%] items-start justify-center rounded-[2px] border border-[color-mix(in_srgb,var(--accent)_35%,transparent)] bg-(--surface) pt-[9%]"
        >
          <Ornament className="w-28 text-(--accent)" />
        </motion.div>
        {/* front pocket, with its V cut where the flap closes */}
        <svg
          viewBox="0 0 100 70"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="absolute inset-0 z-20 h-full w-full"
        >
          <path d="M0 0 L50 40 L100 0 V70 H0 Z" style={{ fill: tint(26) }} />
          <path
            d="M0 70 L44 36 M100 70 L56 36"
            fill="none"
            stroke="var(--accent)"
            strokeOpacity="0.25"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        {guest && (
          <motion.div {...leave(opening)} className="absolute inset-x-4 bottom-[7%] z-20">
            {guest}
          </motion.div>
        )}
        {/* the flap: in front while closed, behind the kad once it is open */}
        <motion.div
          initial={false}
          animate={
            opening
              ? { rotateX: 180, transitionEnd: { zIndex: 5 } }
              : { rotateX: 0, zIndex: 30 }
          }
          transition={{ delay: 0.15, duration: 0.45, ease }}
          style={{ originY: 0, zIndex: 30 }}
          className="absolute inset-x-0 top-0 h-[60%]"
        >
          <svg viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true" className="h-full w-full">
            <path
              d="M0 0 H100 L50 58 Z"
              style={{ fill: tint(34) }}
              stroke="var(--accent)"
              strokeOpacity="0.3"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        </motion.div>
        {/* wax seal on the flap's tip */}
        <div className="absolute top-[58%] left-1/2 z-40 -translate-x-1/2 -translate-y-1/2">
          <motion.div
            initial={false}
            animate={opening ? { scale: 0.4, opacity: 0 } : { scale: 1, opacity: 1 }}
            transition={{ duration: 0.25, ease }}
            className="flex size-14 items-center justify-center rounded-full bg-(--accent) text-(--accent-text) shadow-[0_2px_6px_color-mix(in_srgb,var(--text)_25%,transparent)]"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" className="size-8">
              <circle cx="12" cy="12" r="10.5" fill="none" stroke="currentColor" strokeOpacity="0.5" />
              <g fill="none" stroke="currentColor" strokeWidth="1.1">
                <path d="M12 4.5c2 2.6 2 12.4 0 15c-2-2.6-2-12.4 0-15Z" />
                <path d="M4.5 12c2.6-2 12.4-2 15 0c-2.6 2-12.4 2-15 0Z" />
              </g>
            </svg>
          </motion.div>
        </div>
      </motion.div>

      <motion.div {...leave(opening)} className="relative">
        {button}
      </motion.div>
    </motion.div>
  );
}

/* ── doors: a pair of carved doors swings inward onto the kad ─────────────── */

function Door({ side, opening, pattern }: { side: "left" | "right"; opening: boolean; pattern?: string }) {
  const left = side === "left";
  return (
    <motion.div
      initial={false}
      animate={
        opening ? { rotateY: left ? 100 : -100, opacity: 0 } : { rotateY: 0, opacity: 1 }
      }
      transition={{
        rotateY: { delay: 0.2, duration: 1.0, ease },
        opacity: { delay: 0.95, duration: 0.35 },
      }}
      style={{ originX: left ? 0 : 1 }}
      className={`absolute inset-y-0 w-1/2 overflow-hidden bg-(--surface) ${
        left
          ? "left-0 border-r border-[color-mix(in_srgb,var(--accent)_45%,transparent)]"
          : "right-0"
      }`}
    >
      <Pattern src={pattern} className="opacity-15" />
      {/* one pointed arch drawn across both doors, split down the seam */}
      <svg
        viewBox="0 0 200 300"
        preserveAspectRatio="none"
        aria-hidden="true"
        className={`absolute inset-y-[4%] h-[92%] w-[200%] text-(--accent) ${left ? "left-0" : "right-0"}`}
      >
        <g fill="none" stroke="currentColor" vectorEffect="non-scaling-stroke">
          <path d="M16 300 V112 Q16 52 100 14 Q184 52 184 112 V300" strokeOpacity="0.55" vectorEffect="non-scaling-stroke" />
          <path d="M26 300 V116 Q26 62 100 28 Q174 62 174 116 V300" strokeOpacity="0.25" vectorEffect="non-scaling-stroke" />
          <path d="M16 236 H184" strokeOpacity="0.2" vectorEffect="non-scaling-stroke" />
        </g>
      </svg>
      {/* door pull, by the seam */}
      <span
        aria-hidden="true"
        className={`absolute top-[62%] size-3 rounded-full border border-(--accent) bg-(--surface) ${
          left ? "right-3" : "left-3"
        }`}
      />
    </motion.div>
  );
}

function DoorsScene({ opening, title, guest, button, artwork }: SceneParts) {
  return (
    <div className="absolute inset-0 [perspective:1600px]">
      <Door side="left" opening={opening} pattern={artwork.pattern} />
      <Door side="right" opening={opening} pattern={artwork.pattern} />
      <motion.div
        {...leave(opening)}
        className="absolute inset-0 z-10 flex flex-col items-center justify-center px-6"
      >
        {/* a plain plate over the seam keeps the names unbroken */}
        <div className="flex w-full max-w-sm flex-col items-center gap-8 bg-(--surface) px-6 py-8">
          <div>{title}</div>
          {guest}
          {button}
        </div>
      </motion.div>
    </div>
  );
}

/* ── curtain: two drapes gather to the sides, the pelmet lifts ─────────────── */

const drapeStyle = {
  backgroundImage: [
    "linear-gradient(to bottom, transparent 65%, color-mix(in srgb, var(--text) 18%, transparent))",
    "repeating-linear-gradient(90deg, var(--accent) 0 6px, color-mix(in srgb, var(--accent) 70%, var(--text)) 18px, var(--accent) 30px, color-mix(in srgb, var(--accent) 78%, var(--surface)) 40px, var(--accent) 48px)",
  ].join(", "),
};

function Drape({ side, opening }: { side: "left" | "right"; opening: boolean }) {
  const left = side === "left";
  return (
    <motion.div
      initial={false}
      animate={opening ? { scaleX: 0.14, opacity: 0 } : { scaleX: 1, opacity: 1 }}
      transition={{
        scaleX: { delay: 0.2, duration: 1.0, ease },
        opacity: { delay: 1.05, duration: 0.3 },
      }}
      style={{ ...drapeStyle, originX: left ? 0 : 1 }}
      className={`absolute inset-y-0 w-[51%] ${left ? "left-0" : "right-0"}`}
    />
  );
}

function CurtainScene({ opening, title, guest, button, artwork }: SceneParts) {
  const deep = "color-mix(in srgb, var(--accent) 75%, var(--text))";
  return (
    <div className="absolute inset-0">
      <Drape side="left" opening={opening} />
      <Drape side="right" opening={opening} />
      {/* pelmet with a scalloped hem */}
      <motion.div
        initial={false}
        animate={opening ? { y: "-110%" } : { y: 0 }}
        transition={{ delay: 0.85, duration: 0.45, ease }}
        aria-hidden="true"
        className="absolute inset-x-0 top-0 z-10"
      >
        <div className="h-9" style={{ background: deep }} />
        <div
          className="h-4"
          style={{ background: `radial-gradient(circle at 50% 0, ${deep} 70%, transparent 72%) 0 0 / 2.5rem 1rem repeat-x` }}
        />
      </motion.div>
      <motion.div
        {...leave(opening)}
        className="absolute inset-0 z-20 flex items-center justify-center px-6"
      >
        <div className="relative flex w-full max-w-sm flex-col items-center gap-8 overflow-hidden rounded-[2px] bg-(--surface) px-6 py-9 shadow-[0_8px_30px_color-mix(in_srgb,var(--text)_30%,transparent)]">
          <Pattern src={artwork.pattern} className="opacity-10" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-2 border border-[color-mix(in_srgb,var(--accent)_40%,transparent)]"
          />
          <div className="relative">{title}</div>
          {guest && <div className="relative">{guest}</div>}
          <div className="relative">{button}</div>
        </div>
      </motion.div>
    </div>
  );
}

/* ── fade: the kad's frame breathes outward and the cover dissolves ────────── */

function FadeScene({ opening, title, guest, button, artwork }: SceneParts) {
  return (
    <motion.div
      initial={false}
      animate={opening ? { opacity: 0 } : { opacity: 1 }}
      transition={{ delay: 0.5, duration: 0.85, ease }}
      className="absolute inset-0 bg-(--surface)"
    >
      <Pattern src={artwork.pattern} className="opacity-10" />
      <motion.div
        initial={false}
        animate={opening ? { scale: 1.08 } : { scale: 1 }}
        transition={{ delay: 0.15, duration: 1.2, ease }}
        aria-hidden="true"
        className="absolute inset-0"
      >
        <div className="absolute inset-2.5 border border-[color-mix(in_srgb,var(--accent)_45%,transparent)]" />
        <div className="absolute inset-4 border border-[color-mix(in_srgb,var(--accent)_20%,transparent)]" />
      </motion.div>
      <motion.div
        {...leave(opening)}
        className="relative flex h-full flex-col items-center justify-center gap-8 px-10"
      >
        {artwork.hero && (
          // eslint-disable-next-line @next/next/no-img-element -- template artwork, decorative
          <img src={artwork.hero} alt="" aria-hidden="true" className="max-h-32 w-auto" />
        )}
        <div>{title}</div>
        <Ornament className="text-(--accent)" />
        {guest}
        {button}
      </motion.div>
    </motion.div>
  );
}

function Scene({ variant, ...parts }: SceneParts & { variant: OpeningVariant }) {
  switch (variant) {
    case "envelope":
      return <EnvelopeScene {...parts} />;
    case "doors":
      return <DoorsScene {...parts} />;
    case "curtain":
      return <CurtainScene {...parts} />;
    case "fade":
      return <FadeScene {...parts} />;
  }
}
