"use client";

import type { InvitationEvent } from "@/lib/content/schema";
import { buildIcs } from "@/lib/calendar";
import { secondaryButton } from "./ui";

type Props = { event: InvitationEvent; title: string; uid: string };

/** Builds the .ics file in the browser on tap: no server round trip. */
export function IcsButton({ event, title, uid }: Props) {
  function download() {
    const blob = new Blob([buildIcs(event, title, uid)], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${event.id}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    // Some mobile browsers read the blob after click() returns.
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  }

  return (
    <button type="button" onClick={download} className={secondaryButton}>
      Kalendar telefon (.ics)
    </button>
  );
}
