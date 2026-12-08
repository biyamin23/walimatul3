"use client";

import { useSyncExternalStore } from "react";
import { getCountdown } from "@/lib/countdown";
import { sectionHeading } from "./ui";

function subscribe(onTick: () => void) {
  const id = setInterval(onTick, 1000);
  return () => clearInterval(id);
}
/** Whole seconds, so the snapshot is stable between ticks. */
const nowInSeconds = () => Math.floor(Date.now() / 1000);
/** No clock on the server: render placeholders, then count once mounted. */
const noClock = () => null;

const pad = (n: number) => String(n).padStart(2, "0");

export function Countdown({ target }: { target: Date }) {
  const now = useSyncExternalStore(subscribe, nowInSeconds, noClock);
  const left = now === null ? null : getCountdown(target, new Date(now * 1000));

  const units: [string, string][] = [
    [left ? String(left.days) : "–", "Hari"],
    [left ? pad(left.hours) : "–", "Jam"],
    [left ? pad(left.minutes) : "–", "Minit"],
    [left ? pad(left.seconds) : "–", "Saat"],
  ];

  return (
    <section className="px-8 py-12 text-center">
      <h2 className={sectionHeading}>Menghitung Hari</h2>
      {left?.done ? (
        <p className="mt-6 text-lg text-(--muted)">Majlis sedang/telah berlangsung</p>
      ) : (
        <div
          role="timer"
          className="mx-auto mt-8 grid max-w-xs grid-cols-4 divide-x divide-[color-mix(in_srgb,var(--accent)_30%,transparent)]"
        >
          {units.map(([value, label]) => (
            <div key={label} className="flex flex-col items-center px-1">
              <span className="font-(family-name:--font-display) text-[2.5rem] leading-none text-(--text) tabular-nums">
                {value}
              </span>
              <span className="mt-2 text-base text-(--muted)">{label}</span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
