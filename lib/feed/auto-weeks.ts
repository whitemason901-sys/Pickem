import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";
import { weeksToPrepare } from "./espn";
import { fetchCalendar, fetchSlate, matchFeed } from "./fetch";
import { syncTiebreaker } from "@/lib/tiebreaker";

/**
 * Keeps a league's upcoming weeks ready without the commissioner creating them:
 * the week being played now and next week exist, with every ESPN game and spread.
 * While a week is still a draft it also picks up late spreads and flexed kickoff times.
 * Runs as the commissioner (RLS applies). Never throws: setup by hand always works.
 */
export async function prepareUpcomingWeeks(supabase: SupabaseClient<Database>, leagueId: string): Promise<void> {
  try {
    const due = weeksToPrepare(await fetchCalendar(), new Date());
    for (const cw of due) {
      let { data: week } = await supabase
        .from("weeks")
        .select("id, status")
        .eq("league_id", leagueId)
        .eq("season", cw.season)
        .eq("week_number", cw.weekNumber)
        .maybeSingle();
      if (!week) {
        const ins = await supabase
          .from("weeks")
          .insert({ league_id: leagueId, season: cw.season, week_number: cw.weekNumber })
          .select("id, status")
          .single();
        week = ins.data; // null if another tab created it first; it gets filled next visit
      }
      if (week?.status === "draft") await syncDraftWeek(supabase, week.id, cw.season, cw.weekNumber);
    }
  } catch (e) {
    console.error("[auto-weeks]", leagueId, e instanceof Error ? e.message : e);
  }
}

async function syncDraftWeek(supabase: SupabaseClient<Database>, weekId: string, season: number, weekNumber: number) {
  const feed = await fetchSlate(season, weekNumber);
  const [{ data: games }, { data: spreads }] = await Promise.all([
    supabase.from("games").select("id, external_id, home_team, away_team, kickoff_at").eq("week_id", weekId),
    supabase.from("lines").select("game_id").eq("week_id", weekId).eq("type", "spread").neq("status", "void"),
  ]);
  const hasSpread = new Set((spreads ?? []).map((l) => l.game_id));
  const now = Date.now();

  for (const f of feed) {
    if (new Date(f.kickoffAt).getTime() <= now) continue;
    const mine = (games ?? []).find((g) => matchFeed(g, [f]));
    let gameId = mine?.id;
    if (!mine) {
      const { data } = await supabase
        .from("games")
        .insert({ week_id: weekId, home_team: f.home, away_team: f.away, kickoff_at: f.kickoffAt, external_id: f.eventId, source: "api" })
        .select("id")
        .single();
      gameId = data?.id;
    } else if (new Date(mine.kickoff_at).getTime() !== new Date(f.kickoffAt).getTime() && new Date(mine.kickoff_at).getTime() > now) {
      await supabase.from("games").update({ kickoff_at: f.kickoffAt }).eq("id", mine.id); // flexed game
    }
    if (gameId && !hasSpread.has(gameId) && f.homeSpread != null) {
      await supabase.rpc("add_market", { p_game: gameId, p_type: "spread", p_number: f.homeSpread });
    }
  }
  await syncTiebreaker(supabase, weekId);
}
