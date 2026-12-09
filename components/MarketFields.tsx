"use client";

import { useState } from "react";
import { PROP_STATS } from "@/lib/nfl";

export function MarketFields({ home, away, spreadOnly = false }: { home: string; away: string; spreadOnly?: boolean }) {
  const [type, setType] = useState<"spread" | "total" | "player_prop">("spread");
  return (
    <>
      {spreadOnly && <input type="hidden" name="type" value="spread" />}
      {spreadOnly && <p className="text-xs text-neutral-500">Lock-only game: spread only. Feature it to add totals and props.</p>}
      <div className={spreadOnly ? "hidden" : "grid grid-cols-3 gap-1 rounded-lg bg-neutral-100 p-1 text-sm dark:bg-neutral-800"}>
        {(
          [
            ["spread", "Spread"],
            ["total", "Total"],
            ["player_prop", "Player prop"],
          ] as const
        ).map(([value, label]) => (
          <label
            key={value}
            className={`cursor-pointer rounded-md py-2 text-center ${type === value ? "bg-white font-semibold shadow dark:bg-neutral-700" : ""}`}
          >
            <input type="radio" name="type" value={value} checked={type === value} onChange={() => setType(value)} className="sr-only" />
            {label}
          </label>
        ))}
      </div>
      {type === "player_prop" && (
        <>
          <input name="player_name" placeholder="Player name" required className="input" />
          <select name="stat_key" required className="input" defaultValue="">
            <option value="" disabled>Stat…</option>
            {PROP_STATS.map((s) => (
              <option key={s.key} value={s.key}>{s.label}</option>
            ))}
          </select>
        </>
      )}
      <input
        name="number"
        inputMode="decimal"
        required
        placeholder={type === "spread" ? `${home} (home) spread, e.g. -3.5` : type === "total" ? "Total points, e.g. 47.5" : "Line, e.g. 64.5"}
        className="input"
      />
      <p className="text-xs text-neutral-500">
        {type === "spread"
          ? `Negative = ${home} favored. ${away} gets the opposite number. Both sides get posted.`
          : "Over and under both get posted. Half points avoid pushes."}
      </p>
    </>
  );
}
