"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { primaryButton, sectionHeading } from "./ui";

type Status = { kind: "idle" } | { kind: "pending" } | { kind: "done" } | { kind: "error"; message: string };

const THANKS = "Terima kasih! RSVP anda telah diterima.";
const PDPA =
  "Maklumat anda hanya dikongsi dengan pengantin untuk urusan majlis ini dan akan dipadam selepas tempoh kad tamat.";

/** The answer this browser last sent, so a changed answer updates it (storage may be blocked). */
const storageKey = (invitationId: string) => `walimatul:rsvp:${invitationId}`;

function readRsvpId(invitationId: string): string | undefined {
  try {
    const raw = localStorage.getItem(storageKey(invitationId));
    const value: unknown = raw ? JSON.parse(raw) : null;
    if (value && typeof value === "object" && "rsvpId" in value && typeof value.rsvpId === "string") {
      return value.rsvpId;
    }
  } catch {
    // Storage unavailable or corrupt: submit as a new answer.
  }
  return undefined;
}

function storeRsvpId(invitationId: string, rsvpId: string) {
  try {
    localStorage.setItem(storageKey(invitationId), JSON.stringify({ rsvpId }));
  } catch {
    // Storage unavailable: the answer is saved, it just cannot be linked later.
  }
}

const field =
  "mt-2 block min-h-12 w-full rounded-md border border-[color-mix(in_srgb,var(--text)_28%,transparent)] bg-(--bg) px-3 py-2 text-base text-(--text) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--accent)";

export function Rsvp({ invitationId }: { invitationId?: string }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [attending, setAttending] = useState(true);
  const [pax, setPax] = useState(1);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [rsvpId, setRsvpId] = useState<string>();
  const confirmationRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const [focusTarget, setFocusTarget] = useState<"confirmation" | "form" | null>(null);

  useEffect(() => {
    if (focusTarget === "confirmation") confirmationRef.current?.focus();
    if (focusTarget === "form") nameRef.current?.focus();
  }, [focusTarget]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (status.kind === "pending") return;
    if (!invitationId) {
      setStatus({ kind: "error", message: "Ini kad contoh — RSVP tidak dihantar." });
      return;
    }
    setStatus({ kind: "pending" });
    const previousId = rsvpId ?? readRsvpId(invitationId);
    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          invitationId,
          name,
          ...(phone.trim() ? { phone } : {}),
          attending,
          pax: attending ? pax : 1,
          ...(previousId ? { rsvpId: previousId } : {}),
        }),
      });
      const body = (await res.json()) as { ok: boolean; rsvpId?: string; message?: string };
      if (body.ok) {
        if (body.rsvpId) {
          setRsvpId(body.rsvpId);
          storeRsvpId(invitationId, body.rsvpId);
        }
        setStatus({ kind: "done" });
        setFocusTarget("confirmation");
      } else {
        setStatus({ kind: "error", message: body.message ?? "Maaf, sila cuba lagi." });
      }
    } catch {
      setStatus({ kind: "error", message: "Maaf, sila cuba lagi." });
    }
  }

  const choice = (value: boolean, label: string) => (
    <label
      className={`flex min-h-12 flex-1 cursor-pointer items-center justify-center rounded-full border px-4 text-base has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-(--accent) ${
        attending === value
          ? "border-(--accent) bg-(--accent) text-(--accent-text)"
          : "border-[color-mix(in_srgb,var(--text)_28%,transparent)] text-(--text)"
      }`}
    >
      <input
        type="radio"
        name="attending"
        className="sr-only"
        checked={attending === value}
        onChange={() => setAttending(value)}
      />
      {label}
    </label>
  );

  if (status.kind === "done") {
    return (
      <section className="px-8 py-12 text-center">
        <h2 className={sectionHeading}>RSVP</h2>
        <div
          ref={confirmationRef}
          tabIndex={-1}
          role="status"
          className="mt-8 rounded-md border border-[color-mix(in_srgb,var(--accent)_45%,transparent)] px-6 py-8 outline-none"
        >
          <p className="text-lg">{THANKS}</p>
          <p className="mt-3 text-base text-(--muted)">
            {attending ? `Hadir · ${pax} orang` : "Tidak Hadir"}
          </p>
          <button
            type="button"
            onClick={() => {
              setStatus({ kind: "idle" });
              setFocusTarget("form");
            }}
            className="mt-6 min-h-12 rounded-full border border-(--accent) px-6 text-base text-(--text) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--accent)"
          >
            Tukar jawapan
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="px-8 py-12 text-center">
      <h2 className={sectionHeading}>RSVP</h2>
      <form onSubmit={onSubmit} className="mt-8 space-y-5 text-left">
        <label className="block text-base">
          Nama
          <input
            type="text"
            required
            minLength={2}
            maxLength={80}
            autoComplete="name"
            ref={nameRef}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={field}
          />
        </label>
        <label className="block text-base">
          No. Telefon
          <input
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className={field}
          />
        </label>
        <fieldset>
          <legend className="text-base">Kehadiran</legend>
          <div className="mt-2 flex gap-3">
            {choice(true, "Hadir")}
            {choice(false, "Tidak Hadir")}
          </div>
        </fieldset>
        {attending && (
          <label className="block text-base">
            Bilangan Tetamu
            <input
              type="number"
              min={1}
              max={10}
              value={pax}
              onChange={(e) => setPax(Number(e.target.value))}
              className={field}
            />
          </label>
        )}
        <button
          type="submit"
          disabled={status.kind === "pending"}
          className={`${primaryButton} w-full disabled:opacity-60`}
        >
          Hantar RSVP
        </button>
        <p className="text-center text-sm leading-relaxed text-(--muted)">{PDPA}</p>
        <div role="status" aria-live="polite" className="text-center text-base">
          {status.kind === "error" && <p>{status.message}</p>}
        </div>
      </form>
    </section>
  );
}
