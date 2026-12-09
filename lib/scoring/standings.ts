import { hitRate } from "./score";
import { weeklyResults, type WeeklyResult } from "./weekly";
import type { Guess, Member, ScoredPick } from "./types";

export type WeekInput = {
  weekId: string;
  picks: ScoredPick[];
  guesses: Guess[];
  tiebreakerActualTotal: number | null;
};

export type SeasonRow = {
  userId: string;
  name: string;
  points: number;
  weeklyWins: number;
  wins: number;
  losses: number;
  pushes: number;
  hitRate: number | null;
  lockWins: number;
  lockLosses: number;
  lockPushes: number;
  rank: number;
};

/** Season table: total points, weekly wins (shared wins count for each), hit rate, lock record. */
export function seasonStandings(members: Member[], weeks: WeekInput[]): { rows: SeasonRow[]; weeks: Record<string, WeeklyResult> } {
  const byWeek: Record<string, WeeklyResult> = {};
  const acc = new Map<string, SeasonRow>(
    members.map((m) => [
      m.userId,
      { userId: m.userId, name: m.name, points: 0, weeklyWins: 0, wins: 0, losses: 0, pushes: 0, hitRate: null, lockWins: 0, lockLosses: 0, lockPushes: 0, rank: 0 },
    ]),
  );

  for (const w of weeks) {
    const res = weeklyResults(members, w.picks, w.guesses, w.tiebreakerActualTotal);
    byWeek[w.weekId] = res;
    for (const r of res.rows) {
      const s = acc.get(r.userId)!;
      s.points += r.points;
      s.wins += r.wins;
      s.losses += r.losses;
      s.pushes += r.pushes;
      if (r.lock === "win") s.lockWins++;
      else if (r.lock === "loss") s.lockLosses++;
      else if (r.lock === "push") s.lockPushes++;
      if (r.isWinner) s.weeklyWins++;
    }
  }

  const rows = [...acc.values()];
  rows.forEach((r) => (r.hitRate = hitRate(r)));
  rows.sort((a, b) => b.points - a.points || b.weeklyWins - a.weeklyWins || a.name.localeCompare(b.name));
  rows.forEach((r, i) => {
    const prev = rows[i - 1];
    r.rank = prev && prev.points === r.points && prev.weeklyWins === r.weeklyWins ? prev.rank : i + 1;
  });
  return { rows, weeks: byWeek };
}
