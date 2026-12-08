"use client";

import { useEffect, useState } from "react";
import { secondaryButton } from "./ui";

export function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copied]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      // Clipboard blocked (e.g. insecure context): the number stays visible to copy by hand.
    }
  }

  return (
    <button type="button" onClick={copy} aria-label={label} className={secondaryButton}>
      <span aria-live="polite">{copied ? "Disalin" : "Salin"}</span>
    </button>
  );
}
