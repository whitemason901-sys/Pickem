import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";
import type { Guess, ScoredPick, WeekInput } from "@/lib/scoring";

type Client = SupabaseClient<Database>;
type WeekRow = { id: string; status: string; tiebreaker_game_id: string | null };

/**
 * Turns DB rows into the pure scoring module's input, one entry per week.
 * RLS applies: other players' picks/locks/guesses only appear once their game has kicked off.
 * Regular picks and the Mortal Lock become one ScoredPick list (the lock with isLock = true).
 *
 * officialOnly: a week counts toward weekly wins only once the commissioner finalizes it.
 * We get that by withholding the tiebreaker total for non-final weeks, which keeps
 * weeklyResults() from declaring a winner while points still count live.
 */
export async function loadWeekInputs(supabase: Client, weeks: WeekRow[], opts: { officialOnly: boolean }): Promise<WeekInput[]> {
  if (weeks.length === 0) return [];
  const ids = weeks.map((w) => w.id);
  const tbIds = weeks.map((w) => w.tiebreaker_game_id).filter((x): x is string => !!x);

  const [{ data: picks }, { data: locks }, { data: guesses }, { data: tbGames }] = await Promise.all([
    supabase.from("picks").select("user_id, week_id, lines!inner(status, result)").in("week_id", ids),
    supabase.from("locks").select("user_id, week_id, lines!inner(status, result)").in("week_id", ids),
    supabase.from("tiebreaker_guesses").select("user_id, week_id, game_id, guessed_total").in("week_id", ids),
    tbIds.length
      ? supabase.from("games").select("id, home_score, away_score").in("id", tbIds)
      : Promise.resolve({ data: [] as { id: string; home_score: number | null; away_score: number | null }[] }),
  ]);

  return weeks.map((w) => {
    const scored: ScoredPick[] = [
      ...(picks ?? []).filter((p) => p.week_id === w.id).map((p) => ({ userId: p.user_id, isLock: false, lineStatus: p.lines.status, result: p.lines.result })),
      ...(locks ?? []).filter((k) => k.week_id === w.id).map((k) => ({ userId: k.user_id, isLock: true, lineStatus: k.lines.status, result: k.lines.result })),
    ];
    // A guess only counts if it was made on the week's current tiebreaker game.
    const g: Guess[] = (guesses ?? [])
      .filter((x) => x.week_id === w.id && x.game_id === w.tiebreaker_game_id)
      .map((x) => ({ userId: x.user_id, total: x.guessed_total }));
    const tb = (tbGames ?? []).find((x) => x.id === w.tiebreaker_game_id);
    const total = tb && tb.home_score != null && tb.away_score != null ? tb.home_score + tb.away_score : null;
    return {
      weekId: w.id,
      picks: scored,
      guesses: g,
      tiebreakerActualTotal: opts.officialOnly && w.status !== "final" ? null : total,
    };
  });
}

export function memberList(members: { user_id: string; profiles: { display_name: string } | null }[]) {
  return members.map((m) => ({ userId: m.user_id, name: m.profiles?.display_name ?? "?" }));
}

export const pct = (x: number | null) => (x == null ? "—" : `${Math.round(x * 100)}%`);
