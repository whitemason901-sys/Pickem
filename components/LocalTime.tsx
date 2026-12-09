"use client";

import { useEffect, useState } from "react";

/** Renders a UTC timestamp in the viewer's own timezone (client-side only, to avoid server-TZ output). */
export function LocalTime({ iso, className }: { iso: string; className?: string }) {
  const [text, setText] = useState<string | null>(null);
  useEffect(() => {
    setText(
      new Date(iso).toLocaleString(undefined, {
        weekday: "short",
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
        timeZoneName: "short",
      }),
    );
  }, [iso]);
  return (
    <time dateTime={iso} className={className}>
      {text ?? " "}
    </time>
  );
}
