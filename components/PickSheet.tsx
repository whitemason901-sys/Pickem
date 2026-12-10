"use client";

import { slotLabel } from "@/lib/notify/messages";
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
type GameBase = { id: string; home_team: string; away_team: string; kickoff_at: string; started: boolean };
/** A featured game: players pick every line on it. */
export type SheetGame = GameBase & {
  lines: SheetLine[]; // non-void lines, display order
  others: { name: string; label: string }[]; // visible only after kickoff
};
/** Any game in the week: its spread is a Mortal Lock candidate. */
export type LockGame = GameBase & {
  featured: boolean;
  sides: SheetLine[]; // current (non-void) spread sides
  lockedBy: { name: string; label: string }[]; // others' locks, visible only after kickoff
};
export type MyPick = { line_id: string; game_id: string; market_key: string; voided: boolean; label: string };
export type MyLock = { line_id: string; game_id: string; voided: boolean; label: string };

const mk = (gameId: string, marketKey: string) => `${gameId}|${marketKey}`;

export function PickSheet({
  leagueId,
  weekId,
  games,
  lockGames,
  myPicks,
  myLock,
  tiebreakerGameId,
  myGuess,
}: {
  leagueId: string;
  weekId: string;
  games: SheetGame[];
  lockGames: LockGame[];
  myPicks: MyPick[];
  myLock: MyLock | null;
  tiebreakerGameId: string | null;
  myGuess: number | null;
}) {
  const router = useRouter();
  const initial = useMemo(() => {
    const sel: Record<string, string> = {};
    for (const p of myPicks) sel[mk(p.game_id, p.market_key)] = p.line_id;
    return { sel, lock: myLock?.line_id ?? null, guess: myGuess?.toString() ?? "" };
  }, [myPicks, myLock, myGuess]);

  const [sel, setSel] = useState<Record<string, string>>(initial.sel);
  const [lock, setLock] = useState<string | null>(initial.lock);
  const [guess, setGuess] = useState(initial.guess);
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ error?: string; ok?: string } | null>(null);

  const lockGameOf = (lineId: string | null) => (lineId ? lockGames.find((g) => g.sides.some((l) => l.id === lineId)) : undefined);
  // The saved lock's game has kicked off: the lock is final.
  const lockFrozen = !!myLock && (lockGames.find((g) => g.id === myLock.game_id)?.started ?? false);
  const totalMarkets = games.reduce((n, g) => n + new Set(g.lines.map((l) => l.market_key)).size, 0);
  const picked = Object.keys(sel).length;
  const dirty =
    JSON.stringify(Object.entries(sel).sort()) !== JSON.stringify(Object.entries(initial.sel).sort()) ||
    lock !== initial.lock ||
    guess !== initial.guess;
  const tbGame = lockGames.find((g) => g.id === tiebreakerGameId);
  const lockGame = lockGameOf(lock);
  const lockLine = lockGame?.sides.find((l) => l.id === lock);

  function choose(game: SheetGame, line: SheetLine) {
    if (game.started) return;
    const key = mk(game.id, line.market_key);
    const current = sel[key];
    const next = { ...sel };
    if (current === line.id) {
      delete next[key]; // tap again to clear
    } else {
      if (lock && lock === current) setLock(line.id); // your lock follows your pick to the other side
      next[key] = line.id;
    }
    setSel(next);
    setMessage(null);
  }

  function chooseLock(game: LockGame, line: SheetLine) {
    if (game.started || lockFrozen) return;
    if (lock === line.id) {
      setLock(null);
    } else {
      setLock(line.id);
      // On a featured game, the lock and your spread pick have to agree.
      const key = mk(game.id, line.market_key);
      if (game.featured && sel[key] && sel[key] !== line.id) setSel({ ...sel, [key]: line.id });
    }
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

  const pickButton = (on: boolean, disabled: boolean, solid = false) =>
    `min-h-12 rounded-xl border px-3 py-2 text-sm font-semibold ${
      on
        ? solid
          ? "border-brand bg-brand text-white"
          : "border-brand bg-brand/15 text-white"
        : "border-neutral-800 bg-neutral-950 text-neutral-200"
    } ${disabled && !on ? "opacity-40" : ""}`;

  return (
    <div className="flex flex-col gap-3 pb-32">
      {games.length === 0 && <p className="card text-sm text-neutral-500">No featured games this week.</p>}
      {games.map((g) => {
        const markets = [...new Set(g.lines.map((l) => l.market_key))];
        const voidedMine = myPicks.filter((p) => p.game_id === g.id && p.voided && sel[mk(p.game_id, p.market_key)] === p.line_id);
        return (
          <section key={g.id} className="card flex flex-col gap-3">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="font-bold">
                {g.away_team} @ {g.home_team}
                {g.id === tiebreakerGameId && <span className="ml-2 text-xs font-normal text-brand">tiebreaker</span>}
              </h2>
              {g.started ? (
                <span className="text-xs font-semibold uppercase text-amber-400">Locked</span>
              ) : (
                <LocalTime iso={g.kickoff_at} className="text-xs text-neutral-500" />
              )}
            </div>

            {voidedMine.map((p) => (
              <p key={p.line_id} className="rounded-lg bg-amber-400/10 p-2 text-sm text-amber-200">
                Your pick <s>{p.label}</s> was voided (the number changed). {g.started ? "It scores 0." : "Pick again below."}
              </p>
            ))}

            {markets.map((m) => {
              const sides = g.lines.filter((l) => l.market_key === m);
              const chosen = sel[mk(g.id, m)];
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
                          className={pickButton(on, g.started)}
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
                </div>
              );
            })}

            {g.started && g.others.length > 0 && (
              <details className="text-sm">
                <summary className="cursor-pointer text-neutral-500">Everyone&apos;s picks ({g.others.length})</summary>
                <ul className="mt-2 flex flex-col gap-1">
                  {g.others.map((o, i) => (
                    <li key={i} className="flex justify-between gap-2">
                      <span className="text-neutral-500">{o.name}</span>
                      <span className="font-medium">{o.label}</span>
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </section>
        );
      })}

      {tbGame && (
        <section className="card">
          <label className="flex items-center justify-between gap-3 text-sm">
            <span>
              <strong>Tiebreaker</strong>
              <span className="text-neutral-500"> · {slotLabel(tbGame.kickoff_at)}</span>
              <span className="block text-neutral-400">
                Total points in {tbGame.away_team} @ {tbGame.home_team}
              </span>
            </span>
            <input
              inputMode="numeric"
              pattern="[0-9]*"
              disabled={tbGame.started}
              value={guess}
              onChange={(e) => {
                setGuess(e.target.value.replace(/\D/g, "").slice(0, 3));
                setMessage(null);
              }}
              placeholder="e.g. 45"
              className="input w-24 text-center"
            />
          </label>
        </section>
      )}

      <section className="card flex flex-col gap-3" id="lock">
        <div>
          <h2 className="font-bold">🔒 Mortal Lock</h2>
          <p className="text-sm text-neutral-500">
            One extra pick on any game&apos;s spread: +2 if right, −1 if wrong. {lockFrozen && "Your lock's game has kicked off, so it's final."}
          </p>
        </div>
        {myLock?.voided && lock === myLock.line_id && (
          <p className="rounded-lg bg-amber-400/10 p-2 text-sm text-amber-200">
            Your lock <s>{myLock.label}</s> was voided (the number changed). {lockFrozen ? "It scores 0." : "Pick it again below."}
          </p>
        )}
        {lockGames.map((g) => (
          <div key={g.id} className="flex flex-col gap-1 border-t border-neutral-200 pt-3 first:border-0 first:pt-0 dark:border-neutral-800">
            <div className="flex items-baseline justify-between gap-2 text-sm">
              <span className="font-semibold">
                {g.away_team} @ {g.home_team}
              </span>
              {g.started ? (
                <span className="text-xs font-semibold uppercase text-amber-400">Locked</span>
              ) : (
                <LocalTime iso={g.kickoff_at} className="text-xs text-neutral-500" />
              )}
            </div>
            {g.sides.length === 0 ? (
              <p className="text-xs text-neutral-500">No spread posted.</p>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                {g.sides.map((l) => {
                  const on = lock === l.id;
                  const disabled = g.started || lockFrozen;
                  return (
                    <button key={l.id} type="button" disabled={disabled} onClick={() => chooseLock(g, l)} aria-pressed={on} className={pickButton(on, disabled, true)}>
                      {on && "🔒 "}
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
            )}
            {g.started && g.lockedBy.length > 0 && (
              <p className="text-xs text-neutral-500">
                Locked by {g.lockedBy.map((o) => `${o.name} (${o.label})`).join(", ")}
              </p>
            )}
          </div>
        ))}
      </section>

      <div className="fixed inset-x-0 bottom-0 z-10 border-t border-neutral-200 bg-white/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur dark:border-neutral-800 dark:bg-neutral-950/95">
        <div className="mx-auto flex max-w-lg items-center gap-3">
          <div className="flex-1 text-sm">
            <div className="font-semibold">
              {picked}/{totalMarkets} picked
            </div>
            {lockLine && lockGame ? (
              <div className="font-semibold text-brand">🔒 {formatSide(lockLine, lockGame)}</div>
            ) : (
              <a href="#lock" className="text-amber-400 underline">
                No Mortal Lock yet
              </a>
            )}
            {message?.error && <div className="text-red-400">{message.error}</div>}
          </div>
          <button onClick={save} disabled={pending || !dirty} className="btn-primary min-w-28">
            {pending ? "Saving…" : dirty || picked === 0 ? "Save picks" : message?.ok ? "Saved ✓" : "Saved"}
          </button>
        </div>
      </div>
    </div>
  );
}
