import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";

type G = { id: string; kickoff_at: string; status?: string | null };

/**
 * The tiebreaker is always the week's last game: Monday night (the late game of a doubleheader),
 * or the last game of weeks without one (Week 18, playoffs). Postponed/canceled games don't count.
 */
export function lastGameOfWeek<T extends G>(games: T[]): T | undefined {
  return games
    .filter((g) => g.status !== "postponed" && g.status !== "canceled")
    .reduce<T | undefined>((last, g) => {
      if (!last) return g;
      const d = new Date(g.kickoff_at).getTime() - new Date(last.kickoff_at).getTime();
      return d > 0 || (d === 0 && g.id > last.id) ? g : last;
    }, undefined);
}

/**
 * Keeps a draft week's tiebreaker on its last game as games are added or flexed.
 * Published weeks are left alone: guesses are tied to the game players saw.
 */
export async function syncTiebreaker(supabase: SupabaseClient<Database>, weekId: string): Promise<void> {
  const [{ data: week }, { data: games }] = await Promise.all([
    supabase.from("weeks").select("status, tiebreaker_game_id").eq("id", weekId).maybeSingle(),
    supabase.from("games").select("id, kickoff_at, status").eq("week_id", weekId),
  ]);
  if (week?.status !== "draft") return;
  const last = lastGameOfWeek(games ?? []);
  if (!last || last.id === week.tiebreaker_game_id || new Date(last.kickoff_at).getTime() <= Date.now()) return;
  const { error } = await supabase.from("weeks").update({ tiebreaker_game_id: last.id }).eq("id", weekId);
  if (error) console.error("[tiebreaker]", weekId, error.message);
}
