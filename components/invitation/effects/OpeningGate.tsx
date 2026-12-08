"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { OpeningVariant } from "@/lib/templates/types";
import { INVITATION_TITLE_ID } from "./constants";
import { Opening } from "./Opening";

type Props = {
  variant: OpeningVariant;
  coupleTitle: string;
  guestName?: string;
  artwork?: { hero?: string; pattern?: string };
  /** Show the invitation directly (tests, editor preview). */
  skip: boolean;
  children: ReactNode;
};

/** Holds the invitation behind the Opening screen, inert, until the guest opens it. */
export function OpeningGate({ variant, coupleTitle, guestName, artwork, skip, children }: Props) {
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
          coupleTitle={coupleTitle}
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
