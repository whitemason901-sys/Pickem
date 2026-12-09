import { SCORING } from "./config";
import type { ScoredPick } from "./types";

/** Points for one pick, or null if it isn't decided yet (line still open / needs review). */
export function scorePick(pick: Pick<ScoredPick, "isLock" | "lineStatus" | "result">): number | null {
  if (pick.lineStatus === "void") return SCORING.void;
  if (pick.lineStatus !== "graded" || pick.result == null) return null;
  switch (pick.result) {
    case "push":
      return SCORING.push;
    case "win":
      return pick.isLock ? SCORING.lockCorrect : SCORING.correct;
    case "loss":
      return pick.isLock ? SCORING.lockIncorrect : SCORING.incorrect;
  }
}

export type PickTally = {
  points: number;
  wins: number;
  losses: number;
  pushes: number;
  voids: number;
  pending: number;
  lock: "win" | "loss" | "push" | "void" | "pending" | null;
};

export function tallyPicks(picks: Pick<ScoredPick, "isLock" | "lineStatus" | "result">[]): PickTally {
  const t: PickTally = { points: 0, wins: 0, losses: 0, pushes: 0, voids: 0, pending: 0, lock: null };
  for (const p of picks) {
    const pts = scorePick(p);
    let outcome: "win" | "loss" | "push" | "void" | "pending";
    if (p.lineStatus === "void") outcome = "void";
    else if (pts === null) outcome = "pending";
    else outcome = p.result!;
    if (pts !== null) t.points += pts;
    if (outcome === "win") t.wins++;
    else if (outcome === "loss") t.losses++;
    else if (outcome === "push") t.pushes++;
    else if (outcome === "void") t.voids++;
    else t.pending++;
    if (p.isLock) t.lock = outcome;
  }
  return t;
}

/** Correct / graded non-push picks. null when nothing has been decided. */
export function hitRate(t: Pick<PickTally, "wins" | "losses">): number | null {
  const d = t.wins + t.losses;
  return d === 0 ? null : t.wins / d;
}
