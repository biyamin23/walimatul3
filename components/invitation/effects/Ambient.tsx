"use client";

import type { CSSProperties, ReactNode } from "react";
import type { AmbientVariant } from "@/lib/templates/types";
import { usePrefersReducedMotion } from "./shared";

/**
 * Seeded integer PRNG (mulberry32). Integer maths gives the same particles on
 * the server and in every browser, so the inline styles hydrate without mismatch.
 */
function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const between = (r: () => number, min: number, max: number) => Math.round((min + r() * (max - min)) * 10) / 10;

const PETAL = (
  <svg viewBox="0 0 24 24" className="block size-full" aria-hidden="true">
    <path d="M12 2c6 4 6.5 14 0 20C5.5 16 6 6 12 2Z" fill="color-mix(in srgb, var(--accent) 45%, var(--surface))" />
    <path d="M12 6v12" stroke="var(--surface)" strokeOpacity="0.6" strokeWidth="0.8" />
  </svg>
);

const SPARK = (
  <svg viewBox="0 0 24 24" className="block size-full" aria-hidden="true">
    <path d="M12 0c1 8 3 10 12 12c-9 2-11 4-12 12c-1-8-3-10-12-12c9-2 11-4 12-12Z" fill="var(--accent)" />
  </svg>
);

const LEAF = (
  <svg viewBox="0 0 24 24" className="block size-full" aria-hidden="true">
    <path d="M3 21C3 10 10 3 21 3c0 11-7 18-18 18Z" fill="color-mix(in srgb, var(--accent) 60%, var(--muted))" fillOpacity="0.7" />
    <path d="M3 21L17 7" stroke="var(--surface)" strokeOpacity="0.55" strokeWidth="0.8" />
  </svg>
);

type Particle = { key: number; outer: CSSProperties; inner: CSSProperties };

/** Falling particles: an outer span falls (linear), an inner span sways or tumbles. */
function falling(seed: number, count: number, o: { size: [number, number]; fall: [number, number]; sway: [number, number]; inner: string; opacity: number }): Particle[] {
  const r = seeded(seed);
  return Array.from({ length: count }, (_, i) => {
    const size = between(r, ...o.size);
    const fall = between(r, ...o.fall);
    const swayTime = between(r, 2.6, 4.2);
    return {
      key: i,
      outer: {
        left: `${between(r, 2, 94)}%`,
        width: `${size}px`,
        height: `${size}px`,
        opacity: o.opacity,
        animation: `ambient-fall ${fall}s linear ${-between(r, 0, fall)}s infinite`,
      },
      inner: {
        "--sway": `${between(r, ...o.sway)}px`,
        animation: `${o.inner} ${swayTime}s ease-in-out ${-between(r, 0, swayTime)}s infinite alternate`,
      } as CSSProperties,
    };
  });
}

function twinkling(seed: number, count: number): Particle[] {
  const r = seeded(seed);
  return Array.from({ length: count }, (_, i) => {
    const size = between(r, 7, 13);
    const time = between(r, 2.8, 4.8);
    return {
      key: i,
      outer: { left: `${between(r, 4, 94)}%`, top: `${between(r, 4, 94)}%`, width: `${size}px`, height: `${size}px` },
      inner: { animation: `ambient-twinkle ${time}s ease-in-out ${-between(r, 0, time)}s infinite` },
    };
  });
}

const SCENES: Record<Exclude<AmbientVariant, "none">, { particles: Particle[]; shape: ReactNode }> = {
  // Jasmine-like petals drift down, swaying and turning.
  petals: {
    particles: falling(7, 14, { size: [11, 18], fall: [11, 17], sway: [18, 44], inner: "ambient-sway", opacity: 0.75 }),
    shape: PETAL,
  },
  // Small four-point stars glint in place, one after another.
  sparkle: { particles: twinkling(11, 18), shape: SPARK },
  // Fewer, larger leaves fall slowly, flipping as they tumble.
  leaves: {
    particles: falling(23, 9, { size: [16, 24], fall: [15, 22], sway: [36, 70], inner: "ambient-tumble", opacity: 0.6 }),
    shape: LEAF,
  },
};

/**
 * A decorative layer fixed to the viewport, clipped to the 480 px card and
 * painted behind the content. Compositor-only CSS animations (transform and
 * opacity), at most 20 particles, never interactive, nothing for reduced motion.
 */
export function Ambient({ variant }: { variant: AmbientVariant }) {
  const reduce = usePrefersReducedMotion();
  if (variant === "none" || reduce) return null;
  const { particles, shape } = SCENES[variant];
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-y-0 left-1/2 w-full max-w-[480px] -translate-x-1/2 overflow-hidden motion-reduce:hidden"
    >
      {particles.map(({ key, outer, inner }) => (
        <span key={key} data-particle="" className="absolute top-0 will-change-transform" style={outer}>
          <span className="block size-full" style={inner}>
            {shape}
          </span>
        </span>
      ))}
    </div>
  );
}
