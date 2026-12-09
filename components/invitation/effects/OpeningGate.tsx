"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { OpeningVariant, TemplateArtwork } from "@/lib/templates/types";
import { INVITATION_TITLE_ID } from "./constants";
import { Opening } from "./Opening";

type Props = {
  variant: OpeningVariant;
  /** The couple's short names, hosting side first. */
  names: readonly [string, string];
  guestName?: string;
  artwork?: TemplateArtwork;
  /** Show the invitation directly (tests, editor preview). */
  skip: boolean;
  children: ReactNode;
};

/** Holds the invitation behind the Opening screen, inert, until the guest opens it. */
export function OpeningGate({ variant, names, guestName, artwork, skip, children }: Props) {
  const [open, setOpen] = useState(skip);
  const openedByGuest = useRef(false);

  useEffect(() => {
    if (open && openedByGuest.current) {
      document.getElementById(INVITATION_TITLE_ID)?.focus({ preventScroll: true });
    }
  }, [open]);

  return (
    <>
      <div inert={!open}>{children}</div>
      {!open && (
        <Opening
          variant={variant}
          names={names}
          guestName={guestName}
          artwork={artwork}
          onOpen={() => {
            openedByGuest.current = true;
            setOpen(true);
          }}
        />
      )}
    </>
  );
}
