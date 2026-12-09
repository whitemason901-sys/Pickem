"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { LocalTime } from "@/components/LocalTime";
import { ResultBadge } from "@/components/ResultBadge";
import { formatSide, marketTitle } from "@/lib/format";
import { savePicksAction } from "@/lib/actions/picks";

export type SheetLine = {
  id: string;
  game_id: string;
  type: "spread" | "total" | "player_prop";
  side: "home" | "away" | "over" | "under";
  number: number;
  player_name: string | null;
  stat_key: string | null;
  stat_label: string | null;
  market_key: string;
  status: "open" | "graded" | "void" | "needs_review";
  result: "win" | "loss" | "push" | null;
  created_at: string;
};
export type SheetGame = {
  id: string;
  home_team: string;
  away_team: string;
  kickoff_at: string;
  started: boolean;
  lines: SheetLine[]; // non-void lines, display order
  others: { name: string; label: string; isLock: boolean }[]; // visible only after kickoff
};
export type MyPick = { line_id: string; is_lock: boolean; game_id: string; market_key: string; voided: boolean; label: string };

const mk = (gameId: string, marketKey: string) => `${gameId}|${marketKey}`;

export function PickSheet({
  leagueId,
  weekId,
  games,
  myPicks,
  tiebreakerGameId,
  myGuess,
}: {
  leagueId: string;
  weekId: string;
  games: SheetGame[];
  myPicks: MyPick[];
  tiebreakerGameId: string | null;
  myGuess: number | null;
}) {
  const router = useRouter();
  const initial = useMemo(() => {
    const sel: Record<string, string> = {};
    for (const p of myPicks) sel[mk(p.game_id, p.market_key)] = p.line_id;
    return { sel, lock: myPicks.find((p) => p.is_lock)?.line_id ?? null, guess: myGuess?.toString() ?? "" };
  }, [myPicks, myGuess]);

  const [sel, setSel] = useState<Record<string, string>>(initial.sel);
  const [lock, setLock] = useState<string | null>(initial.lock);
  const [guess, setGuess] = useState(initial.guess);
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ error?: string; ok?: string } | null>(null);

  const startedIds = new Set(games.filter((g) => g.started).map((g) => g.id));
  const lockGameStarted = lock ? myPicks.some((p) => p.line_id === lock && startedIds.has(p.game_id)) : false;
  const totalMarkets = games.reduce((n, g) => n + new Set(g.lines.map((l) => l.market_key)).size, 0);
  const picked = Object.keys(sel).length;
  const dirty =
    JSON.stringify(Object.entries(sel).sort()) !== JSON.stringify(Object.entries(initial.sel).sort()) ||
    lock !== initial.lock ||
    guess !== initial.guess;
  const tbGame = games.find((g) => g.id === tiebreakerGameId);

  function choose(game: SheetGame, line: SheetLine) {
    if (game.started) return;
    const key = mk(game.id, line.market_key);
    const current = sel[key];
    const next = { ...sel };
    if (current === line.id) {
      delete next[key]; // tap again to clear
      if (lock === line.id) setLock(null);
    } else {
      if (lock && lock === current) setLock(line.id); // lock follows the switched side
      next[key] = line.id;
    }
    setSel(next);
    setMessage(null);
  }

  function save() {
    const guessNum = guess.trim() === "" ? null : Number(guess);
    startTransition(async () => {
      const res = await savePicksAction(leagueId, weekId, Object.values(sel), lock, tbGame?.started ? null : guessNum);
      if (res.error) setMessage({ error: res.error });
      else {
        setMessage({ ok: "Saved" });
        router.refresh();
      }
    });
  }

  return (
    <div className="flex flex-col gap-3 pb-32">
      {games.map((g) => {
        const markets = [...new Set(g.lines.map((l) => l.market_key))];
        const voidedMine = myPicks.filter((p) => p.game_id === g.id && p.voided && sel[mk(p.game_id, p.market_key)] === p.line_id);
        return (
          <section key={g.id} className="card flex flex-col gap-3">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="font-bold">
                {g.away_team} @ {g.home_team}
                {g.id === tiebreakerGameId && <span className="ml-2 text-xs font-normal text-emerald-600">tiebreaker</span>}
              </h2>
              {g.started ? (
                <span className="text-xs font-semibold uppercase text-amber-700">🔒 Locked</span>
              ) : (
                <LocalTime iso={g.kickoff_at} className="text-xs text-neutral-500" />
              )}
            </div>

            {voidedMine.map((p) => (
              <p key={p.line_id} className="rounded-lg bg-amber-50 p-2 text-sm text-amber-800 dark:bg-amber-950 dark:text-amber-200">
                Your pick <s>{p.label}</s> was voided (the number changed).{" "}
                {g.started ? "It scores 0." : "Pick again below."}
              </p>
            ))}

            {markets.map((m) => {
              const sides = g.lines.filter((l) => l.market_key === m);
              const chosen = sel[mk(g.id, m)];
              const chosenIsHere = sides.some((l) => l.id === chosen);
              return (
                <div key={m}>
                  <div className="text-xs font-semibold uppercase tracking-wide text-neutral-500">{marketTitle(sides[0])}</div>
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    {sides.map((l) => {
                      const on = chosen === l.id;
                      return (
                        <button
                          key={l.id}
                          type="button"
                          disabled={g.started}
                          onClick={() => choose(g, l)}
                          aria-pressed={on}
                          className={`min-h-12 rounded-lg border px-3 py-2 text-sm font-semibold transition ${
                            on
                              ? "border-emerald-600 bg-emerald-600 text-white"
                              : "border-neutral-300 bg-white dark:border-neutral-700 dark:bg-neutral-900"
                          } ${g.started && !on ? "opacity-40" : ""}`}
                        >
                          {lock === l.id && "🔒 "}
                          {formatSide(l, g)}
                          {on && l.status !== "open" && (
                            <span className="ml-1.5 inline-block align-middle">
                              <ResultBadge status={l.status} result={l.result} />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                  {chosenIsHere && !g.started && (
                    <button
                      type="button"
                      disabled={lockGameStarted && lock !== chosen}
                      onClick={() => setLock(lock === chosen ? null : chosen)}
                      className={`mt-1 text-xs font-semibold ${lock === chosen ? "text-emerald-700" : "text-neutral-500 underline"} disabled:no-underline disabled:opacity-50`}
                    >
                      {lock === chosen ? "🔒 Mortal Lock (tap to remove)" : lockGameStarted ? "Your lock is in a started game" : "Make this my Mortal Lock"}
                    </button>
                  )}
                </div>
              );
            })}

            {g.id === tiebreakerGameId && (
              <label className="flex items-center justify-between gap-3 rounded-lg bg-neutral-100 p-3 text-sm dark:bg-neutral-800">
                <span>
                  <strong>Tiebreaker:</strong> total points in this game
                </span>
                <input
                  inputMode="numeric"
                  pattern="[0-9]*"
                  disabled={g.started}
                  value={guess}
                  onChange={(e) => {
                    setGuess(e.target.value.replace(/\D/g, "").slice(0, 3));
                    setMessage(null);
                  }}
                  placeholder="e.g. 45"
                  className="input w-24 text-center"
                />
              </label>
            )}

            {g.started && g.others.length > 0 && (
              <details className="text-sm">
                <summary className="cursor-pointer text-neutral-500">Everyone&apos;s picks ({g.others.length})</summary>
                <ul className="mt-2 flex flex-col gap-1">
                  {g.others.map((o, i) => (
                    <li key={i} className="flex justify-between gap-2">
                      <span className="text-neutral-500">{o.name}</span>
                      <span className="font-medium">
                        {o.isLock && "🔒 "}
                        {o.label}
                      </span>
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </section>
        );
      })}

      <div className="fixed inset-x-0 bottom-0 z-10 border-t border-neutral-200 bg-white/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur dark:border-neutral-800 dark:bg-neutral-950/95">
        <div className="mx-auto flex max-w-lg items-center gap-3">
          <div className="flex-1 text-sm">
            <div className="font-semibold">
              {picked}/{totalMarkets} picked
            </div>
            <div className={lock ? "text-emerald-700" : "text-amber-700"}>{lock ? "🔒 Lock set" : "No Mortal Lock yet"}</div>
            {message?.error && <div className="text-red-600">{message.error}</div>}
          </div>
          <button onClick={save} disabled={pending || !dirty} className="btn-primary min-w-28">
            {pending ? "Saving…" : dirty || picked === 0 ? "Save picks" : message?.ok ? "Saved ✓" : "Saved"}
          </button>
        </div>
      </div>
    </div>
  );
}
