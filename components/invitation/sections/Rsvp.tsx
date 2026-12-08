"use client";

import { useState, type FormEvent } from "react";
import { primaryButton, sectionHeading } from "./ui";

type Status = { kind: "idle" } | { kind: "pending" } | { kind: "done" | "error"; message: string };

const field =
  "mt-2 block min-h-12 w-full rounded-md border border-[color-mix(in_srgb,var(--text)_28%,transparent)] bg-(--bg) px-3 py-2 text-base text-(--text) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--accent)";

export function Rsvp({ invitationId }: { invitationId?: string }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [attending, setAttending] = useState(true);
  const [pax, setPax] = useState(1);
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (status.kind === "pending") return;
    if (!invitationId) {
      setStatus({ kind: "error", message: "Ini kad contoh — RSVP tidak dihantar." });
      return;
    }
    setStatus({ kind: "pending" });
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
        }),
      });
      const body = (await res.json()) as { ok: boolean; message?: string };
      setStatus(
        body.ok
          ? { kind: "done", message: "Terima kasih! RSVP anda telah diterima." }
          : { kind: "error", message: body.message ?? "Maaf, sila cuba lagi." },
      );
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
        <div role="status" aria-live="polite" className="text-center text-base">
          {(status.kind === "done" || status.kind === "error") && <p>{status.message}</p>}
        </div>
      </form>
    </section>
  );
}
