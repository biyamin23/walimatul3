"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { OPEN_EVENT } from "./constants";

/**
 * Background music with a floating toggle at the card's bottom-right corner.
 * Browsers only allow sound after a tap, so with autoStart the music starts
 * inside the "Buka Kad" tap (via OPEN_EVENT); otherwise it waits for the toggle.
 */
export function MusicToggle({ src, autoStart }: { src: string; autoStart: boolean }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);

  const start = useCallback(() => {
    const el = audio.current;
    if (!el) return;
    setPlaying(true);
    el.play().catch(() => setPlaying(false));
  }, []);

  const stop = useCallback(() => {
    audio.current?.pause();
    setPlaying(false);
  }, []);

  useEffect(() => {
    if (!autoStart) return;
    window.addEventListener(OPEN_EVENT, start, { once: true });
    return () => window.removeEventListener(OPEN_EVENT, start);
  }, [autoStart, start]);

  // Stop when the guest leaves for another app; they can turn it back on.
  useEffect(() => {
    const onHide = () => {
      if (document.hidden && audio.current && !audio.current.paused) stop();
    };
    document.addEventListener("visibilitychange", onHide);
    return () => document.removeEventListener("visibilitychange", onHide);
  }, [stop]);

  return (
    <>
      <audio
        ref={audio}
        src={src}
        loop
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <button
        type="button"
        onClick={playing ? stop : start}
        aria-label={playing ? "Matikan muzik" : "Hidupkan muzik"}
        className="fixed right-[max(1rem,calc(50%-224px))] bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex size-12 items-center justify-center rounded-full border border-[color-mix(in_srgb,var(--accent)_40%,transparent)] bg-[color-mix(in_srgb,var(--surface)_92%,transparent)] text-(--accent) shadow-[0_2px_12px_color-mix(in_srgb,var(--text)_18%,transparent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--accent)"
      >
        {playing && (
          <svg
            viewBox="0 0 48 48"
            aria-hidden="true"
            className="absolute inset-0 size-full animate-[spin_8s_linear_infinite] motion-reduce:animate-none"
          >
            <circle cx="24" cy="24" r="21" fill="none" stroke="currentColor" strokeOpacity="0.45" strokeDasharray="2 5" />
          </svg>
        )}
        <svg viewBox="0 0 24 24" aria-hidden="true" className="size-6">
          <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 18V6l10-2v12" />
            <circle cx="6.5" cy="18" r="2.5" />
            <circle cx="16.5" cy="16" r="2.5" />
            {!playing && <path d="M4 4l16 16" />}
          </g>
        </svg>
      </button>
    </>
  );
}
