import { tallyPicks, type PickTally } from "./score";
import type { Guess, Member, ScoredPick } from "./types";

export type WeeklyRow = PickTally & {
  userId: string;
  name: string;
  guess: number | null;
  guessDiff: number | null; // |guess - actual| once the tiebreaker game is final
  rank: number;
  isWinner: boolean;
};

export type WeeklyResult = {
  rows: WeeklyRow[];
  /** True once every pick is decided and the tiebreaker total is known. */
  decided: boolean;
  winners: string[]; // userIds; more than one = shared win
};

/**
 * Weekly standings.
 * Winner = most points. Tie -> closest tiebreaker guess to the actual combined score.
 * No guess loses the tiebreak. Still tied -> shared win. Players with no picks can't win.
 * Winners are only declared once the week is decided (no pending picks, tiebreaker total known).
 */
export function weeklyResults(
  members: Member[],
  picks: ScoredPick[],
  guesses: Guess[],
  tiebreakerActualTotal: number | null,
): WeeklyResult {
  const rows: WeeklyRow[] = members.map((m) => {
    const t = tallyPicks(picks.filter((p) => p.userId === m.userId));
    const g = guesses.find((x) => x.userId === m.userId)?.total ?? null;
    return {
      ...t,
      userId: m.userId,
      name: m.name,
      guess: g,
      guessDiff: g != null && tiebreakerActualTotal != null ? Math.abs(g - tiebreakerActualTotal) : null,
      rank: 0,
      isWinner: false,
    };
  });

  const played = (r: WeeklyRow) => r.wins + r.losses + r.pushes + r.voids + r.pending > 0;
  const tbKey = (r: WeeklyRow) => (r.guessDiff == null ? Number.POSITIVE_INFINITY : r.guessDiff);

  rows.sort(
    (a, b) =>
      Number(played(b)) - Number(played(a)) ||
      b.points - a.points ||
      tbKey(a) - tbKey(b) ||
      a.name.localeCompare(b.name),
  );

  // Rank: same points and same tiebreak distance share a rank.
  rows.forEach((r, i) => {
    const prev = rows[i - 1];
    r.rank = prev && prev.points === r.points && tbKey(prev) === tbKey(r) && played(prev) === played(r) ? prev.rank : i + 1;
  });

  const decided = tiebreakerActualTotal != null && rows.every((r) => r.pending === 0);
  let winners: string[] = [];
  const contenders = rows.filter(played);
  if (decided && contenders.length) {
    const top = contenders[0].points;
    const tied = contenders.filter((r) => r.points === top);
    const best = Math.min(...tied.map(tbKey));
    winners = tied.filter((r) => tbKey(r) === best).map((r) => r.userId);
    rows.forEach((r) => (r.isWinner = winners.includes(r.userId)));
  }
  return { rows, decided, winners };
}
