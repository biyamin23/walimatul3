"use client";

import { motion, type Transition } from "motion/react";
import { Fragment, useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { OpeningVariant, TemplateArtwork } from "@/lib/templates/types";
import { CoverImage, KadFrame, ampersand, coverAreaOf, coverNameSize, eyebrow } from "../sections/Cover";
import { primaryButton, wrapAnywhere } from "../sections/ui";
import { OPEN_EVENT, OPEN_MS } from "./constants";
import { usePrefersReducedMotion } from "./shared";

export type OpeningProps = {
  variant: OpeningVariant;
  coupleTitle: string;
  guestName?: string;
  onOpen: () => void;
  /** Template artwork: the painted cover is the "envelope". Every variant is complete without it. */
  artwork?: TemplateArtwork;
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
 * The "Buka Kad" screen: the template's cover over the invitation, the
 * couple's names in the painting's empty space. Each variant is one coded
 * scene of at most OPEN_MS, transform and opacity only; reduced motion skips it.
 */
export function Opening({ variant, coupleTitle, guestName, onOpen, artwork = {} }: OpeningProps) {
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

  const isOpening = opening && !reduce;
  const text = (
    <TextBand artwork={artwork} opening={isOpening}>
      <div>
        <p className={eyebrow}>Walimatul Urus</p>
        <p id={titleId} className="sr-only">
          {coupleTitle}
        </p>
        {/* Set like the hero: one name per line, the "&" between in italic. */}
        <p
          aria-hidden="true"
          className={`@container mt-4 font-(family-name:--font-display) leading-[1.05] text-balance text-(--text) ${wrapAnywhere}`}
        >
          {coupleTitle.split(" & ").map((name, i) => (
            <Fragment key={i}>
              {i > 0 && <span className={ampersand}>&amp;</span>}
              <span className={`block ${coverNameSize(coupleTitle.split(" & "))}`}>{name}</span>
            </Fragment>
          ))}
        </p>
      </div>
      {guestName ? (
        <p className="text-base text-(--muted)">
          Kepada
          <span className={`mt-1 block text-xl text-(--text) ${wrapAnywhere}`}>{guestName}</span>
        </p>
      ) : null}
      {variant === "envelope" && <Seal opening={isOpening} />}
      <button ref={buttonRef} type="button" onClick={open} className={`${primaryButton} min-w-40 tracking-wide`}>
        Buka Kad
      </button>
    </TextBand>
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-50 h-dvh overflow-hidden text-center"
    >
      <Scene variant={variant} opening={isOpening} artwork={artwork} />
      {text}
    </div>
  );
}

/**
 * A 9:16 column as tall as the screen (full width on a phone), so the cover's
 * measured text area holds on every screen.
 */
const stage = "relative mx-auto h-full w-[min(100%,calc(100dvh*9/16))]";

function TextBand({ artwork, opening, children }: { artwork: TemplateArtwork; opening: boolean; children: ReactNode }) {
  const { top, bottom, side } = coverAreaOf(artwork);
  const band: CSSProperties = { top: `${top}%`, bottom: `${bottom}%`, left: `${side}%`, right: `${side}%` };
  return (
    <div className="pointer-events-none absolute inset-0 z-10">
      <div className={stage}>
        <motion.div
          {...leave(opening)}
          className="pointer-events-auto absolute flex flex-col items-center justify-center gap-7"
          style={band}
        >
          {children}
        </motion.div>
      </div>
    </div>
  );
}

/** The painted cover, or a framed plain card when the template has none. */
function Cover({ artwork }: { artwork: TemplateArtwork }) {
  return (
    <div className="absolute inset-0 overflow-hidden bg-(--surface)">
      {artwork.cover ? <CoverImage artwork={artwork} /> : <KadFrame />}
    </div>
  );
}

/** Fills the screen around the 9:16 stage on wide screens; leaves as the scene starts. */
function Backdrop({ opening, delay = 0 }: { opening: boolean; delay?: number }) {
  return (
    <motion.div
      initial={false}
      animate={opening ? { opacity: 0 } : { opacity: 1 }}
      transition={{ delay, duration: 0.3, ease }}
      className="absolute inset-0 bg-(--bg)"
    />
  );
}

type SceneProps = { opening: boolean; artwork: TemplateArtwork };

/* ── envelope: the wax seal lifts, then the cover slides up off the kad ────── */

function Seal({ opening }: { opening: boolean }) {
  return (
    <motion.div
      aria-hidden="true"
      initial={false}
      animate={opening ? { scale: 0.4, opacity: 0 } : { scale: 1, opacity: 1 }}
      transition={{ duration: 0.25, ease }}
      className="-my-2 flex size-12 items-center justify-center rounded-full bg-(--accent) text-(--accent-text) shadow-[0_2px_8px_color-mix(in_srgb,var(--text)_30%,transparent)]"
    >
      <svg viewBox="0 0 24 24" className="size-7">
        <circle cx="12" cy="12" r="10.5" fill="none" stroke="currentColor" strokeOpacity="0.5" />
        <g fill="none" stroke="currentColor" strokeWidth="1.1">
          <path d="M12 4.5c2 2.6 2 12.4 0 15c-2-2.6-2-12.4 0-15Z" />
          <path d="M4.5 12c2.6-2 12.4-2 15 0c-2.6 2-12.4 2-15 0Z" />
        </g>
      </svg>
    </motion.div>
  );
}

function EnvelopeScene({ opening, artwork }: SceneProps) {
  return (
    <motion.div
      initial={false}
      animate={opening ? { y: "-100%" } : { y: 0 }}
      transition={{ delay: 0.35, duration: 0.95, ease }}
      className="absolute inset-0 bg-(--bg) shadow-[0_12px_40px_color-mix(in_srgb,var(--text)_35%,transparent)]"
    >
      <div className={stage}>
        <Cover artwork={artwork} />
      </div>
    </motion.div>
  );
}

/* ── doors: the cover splits down the middle and swings open ─────────────── */

/** One half of the cover: the full-size painting, clipped to its own side. */
function Half({ side, artwork }: { side: "left" | "right"; artwork: TemplateArtwork }) {
  return (
    <div className="absolute inset-0 overflow-hidden">
      <div className="absolute inset-y-0 w-[200%] bg-(--surface)" style={side === "left" ? { left: 0 } : { right: 0 }}>
        {artwork.cover ? <CoverImage artwork={artwork} /> : <KadFrame />}
      </div>
    </div>
  );
}

function DoorsScene({ opening, artwork }: SceneProps) {
  return (
    <>
      <Backdrop opening={opening} />
      <div className={`${stage} [perspective:1600px]`}>
        {(["left", "right"] as const).map((side) => (
          <motion.div
            key={side}
            initial={false}
            animate={
              opening
                ? { rotateY: side === "left" ? 100 : -100, opacity: 0 }
                : { rotateY: 0, opacity: 1 }
            }
            transition={{
              rotateY: { delay: 0.2, duration: 1.0, ease },
              opacity: { delay: 0.95, duration: 0.35 },
            }}
            style={{ originX: side === "left" ? 0 : 1 }}
            className={`absolute inset-y-0 w-1/2 ${side === "left" ? "left-0" : "right-0"}`}
          >
            <Half side={side} artwork={artwork} />
          </motion.div>
        ))}
      </div>
    </>
  );
}

/* ── curtain: the cover parts like a pair of drapes, drawn to the sides ────── */

function CurtainScene({ opening, artwork }: SceneProps) {
  return (
    <>
      <Backdrop opening={opening} />
      <div className={`${stage} overflow-hidden`}>
        {(["left", "right"] as const).map((side) => (
          <motion.div
            key={side}
            initial={false}
            animate={
              opening
                ? { x: side === "left" ? "-100%" : "100%", opacity: 0.6 }
                : { x: 0, opacity: 1 }
            }
            transition={{ delay: 0.25, duration: 1.05, ease }}
            className={`absolute inset-y-0 w-1/2 ${side === "left" ? "left-0" : "right-0"}`}
          >
            <Half side={side} artwork={artwork} />
          </motion.div>
        ))}
      </div>
    </>
  );
}

/* ── fade: the cover breathes outward and dissolves ────────────────────────── */

function FadeScene({ opening, artwork }: SceneProps) {
  return (
    <motion.div
      initial={false}
      animate={opening ? { opacity: 0, scale: 1.06 } : { opacity: 1, scale: 1 }}
      transition={{ delay: 0.3, duration: 1.0, ease }}
      className="absolute inset-0 bg-(--bg)"
    >
      <div className={stage}>
        <Cover artwork={artwork} />
      </div>
    </motion.div>
  );
}

function Scene({ variant, ...props }: SceneProps & { variant: OpeningVariant }) {
  switch (variant) {
    case "envelope":
      return <EnvelopeScene {...props} />;
    case "doors":
      return <DoorsScene {...props} />;
    case "curtain":
      return <CurtainScene {...props} />;
    case "fade":
      return <FadeScene {...props} />;
  }
}
