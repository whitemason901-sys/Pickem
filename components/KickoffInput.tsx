"use client";

import { useEffect, useState } from "react";

function toLocalInput(iso?: string) {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/**
 * The visible input is in the commissioner's local time; the hidden field sends UTC ISO.
 * The server never has to guess a timezone.
 */
export function KickoffInput({ name = "kickoff_at", defaultIso, id }: { name?: string; defaultIso?: string; id?: string }) {
  // Filled after mount: the server doesn't know the viewer's timezone.
  const [local, setLocal] = useState("");
  useEffect(() => setLocal(toLocalInput(defaultIso)), [defaultIso]);
  const utc = local ? new Date(local).toISOString() : "";
  return (
    <>
      <input id={id} type="datetime-local" required value={local} onChange={(e) => setLocal(e.target.value)} className="input" />
      <input type="hidden" name={name} value={utc} />
    </>
  );
}
