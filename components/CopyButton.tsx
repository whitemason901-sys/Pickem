"use client";

import { useState } from "react";

/** share: offer the phone's share sheet first (links). Off = clipboard only (texts to paste). */
export function CopyButton({ text, label = "Copy", share = true }: { text: string; label?: string; share?: boolean }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="btn-secondary"
      onClick={async () => {
        if (share && navigator.share) {
          try {
            await navigator.share({ url: text });
            return;
          } catch {
            /* user cancelled or share unsupported: fall through to copy */
          }
        }
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
    >
      {copied ? "Copied" : label}
    </button>
  );
}
