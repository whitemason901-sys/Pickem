"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/supabase/server";
import type { ActionState } from "@/lib/actions/leagues";
import { propActual, type BoxScore } from "@/lib/feed/espn";
import { fetchBoxScore, fetchSlate, matchFeed } from "@/lib/feed/fetch";
import { gradePropAt, gradeWithScore } from "@/lib/grading-core";

function refresh(leagueId: string) {
  revalidatePath(`/l/${leagueId}`, "layout");
}

async function loadWeek(weekId: string) {
  const ctx = await requireUser();
  const { data: week } = await ctx.supabase.from("weeks").select("id, league_id, season, week_number").eq("id", weekId).maybeSingle();
  return { ...ctx, week };
}

/** Adds the checked games from the feed to the week, each with its current spread (lock-only until starred). */
export async function importGamesAction(leagueId: string, weekId: string, _: ActionState, form: FormData): Promise<ActionState> {
  const { supabase, week } = await loadWeek(weekId);
  if (!week) return { error: "Week not found." };
  const wanted = new Set(form.getAll("event").map(String));
  if (wanted.size === 0) return { error: "Tick at least one game." };

  let feed;
  try {
    feed = await fetchSlate(week.season, week.week_number);
  } catch (e) {
    return { error: `Couldn't reach the ESPN feed (${e instanceof Error ? e.message : "error"}). Add games by hand below.` };
  }
  const { data: existing } = await supabase.from("games").select("external_id, home_team, away_team").eq("week_id", weekId);

  let games = 0;
  let spreads = 0;
  const problems: string[] = [];
  for (const f of feed) {
    if (!wanted.has(f.eventId)) continue;
    if ((existing ?? []).some((g) => matchFeed(g, [f]))) continue; // already in the week
    if (new Date(f.kickoffAt).getTime() <= Date.now()) continue;
    const { data: g, error } = await supabase
      .from("games")
      .insert({ week_id: weekId, home_team: f.home, away_team: f.away, kickoff_at: f.kickoffAt, external_id: f.eventId, source: "api" })
      .select("id")
      .single();
    if (error) {
      problems.push(`${f.away} @ ${f.home}: ${error.message}`);
      continue;
    }
    games++;
    if (f.homeSpread != null) {
      const { error: me } = await supabase.rpc("add_market", { p_game: g.id, p_type: "spread", p_number: f.homeSpread });
      if (me) problems.push(`${f.away} @ ${f.home} spread: ${me.message}`);
      else spreads++;
    }
  }
  refresh(leagueId);
  if (problems.length) return { error: `Imported ${games} game(s). Problems: ${problems.join("; ")}` };
  const noSpread = games - spreads;
  return { ok: `Imported ${games} game${games === 1 ? "" : "s"} with spreads.${noSpread ? ` ${noSpread} had no spread yet: add it by hand.` : ""} Now ★ feature your picks.` };
}

/** One tap: post the feed's total on a featured game. */
export async function addFeedTotalAction(leagueId: string, gameId: string, total: number): Promise<ActionState> {
  const { supabase } = await requireUser();
  const { error } = await supabase.rpc("add_market", { p_game: gameId, p_type: "total", p_number: total });
  if (error) return { error: error.code === "23505" ? "A total is already posted." : error.message };
  refresh(leagueId);
  return { ok: `Total ${total} posted.` };
}

/**
 * Pulls final scores (and player stats for props) for every finished game and grades.
 * Never overwrites a score you typed that disagrees with the feed, and never touches overrides.
 */
export async function syncScoresAction(leagueId: string, weekId: string): Promise<ActionState> {
  const { supabase, week } = await loadWeek(weekId);
  if (!week) return { error: "Week not found." };
  let feed;
  try {
    feed = await fetchSlate(week.season, week.week_number);
  } catch (e) {
    return { error: `Couldn't reach the ESPN feed (${e instanceof Error ? e.message : "error"}). Enter scores by hand.` };
  }

  const [{ data: games }, { data: props }, { data: openGameLines }] = await Promise.all([
    supabase.from("games").select("id, home_team, away_team, kickoff_at, home_score, away_score, external_id").eq("week_id", weekId),
    supabase.from("lines").select("game_id, market_key, player_name, stat_key").eq("week_id", weekId).eq("type", "player_prop").in("status", ["open", "needs_review"]),
    supabase.from("lines").select("game_id").eq("week_id", weekId).in("type", ["spread", "total"]).in("status", ["open", "needs_review"]),
  ]);
  const needsGrading = new Set((openGameLines ?? []).map((l) => l.game_id));

  let finals = 0;
  let lines = 0;
  let propsGraded = 0;
  let notFinal = 0;
  const notes: string[] = [];
  for (const g of games ?? []) {
    if (new Date(g.kickoff_at).getTime() > Date.now()) continue;
    const f = matchFeed(g, feed);
    if (!f || !f.completed || f.homeScore == null || f.awayScore == null) {
      notFinal++;
      continue;
    }
    const name = `${g.away_team} @ ${g.home_team}`;
    if (g.home_score != null && (g.home_score !== f.homeScore || g.away_score !== f.awayScore)) {
      notes.push(`${name}: you entered ${g.away_score}–${g.home_score}, ESPN has ${f.awayScore}–${f.homeScore}. Left yours.`);
    } else if (g.home_score == null || needsGrading.has(g.id)) {
      const r = await gradeWithScore(supabase, g.id, f.homeScore, f.awayScore, "api");
      if (r.error) {
        notes.push(`${name}: ${r.error}`);
        continue;
      }
      finals++;
      lines += r.graded;
    }

    // Props for this game, from the box score.
    const markets = new Map((props ?? []).filter((p) => p.game_id === g.id).map((p) => [p.market_key, p]));
    if (markets.size === 0) continue;
    let box: BoxScore;
    try {
      box = await fetchBoxScore(f.eventId);
    } catch {
      notes.push(`${name}: box score unavailable, grade props by hand.`);
      continue;
    }
    for (const [mk, p] of markets) {
      const actual = propActual(box, p.player_name ?? "", p.stat_key ?? "");
      if (actual == null) {
        notes.push(`${p.player_name}: not in ESPN's box score (didn't play, or name spelled differently). Grade or void by hand.`);
        continue;
      }
      const r = await gradePropAt(supabase, g.id, mk, actual, "api");
      if (r.error) notes.push(`${p.player_name}: ${r.error}`);
      else propsGraded++;
    }
  }

  refresh(leagueId);
  const head =
    finals + propsGraded === 0
      ? notFinal
        ? "No new finals yet."
        : "Nothing to update."
      : `Pulled ${finals} final score${finals === 1 ? "" : "s"}: graded ${lines} line${lines === 1 ? "" : "s"}${propsGraded ? ` and ${propsGraded} prop${propsGraded === 1 ? "" : "s"}` : ""}.`;
  const tail = notFinal && finals + propsGraded > 0 ? ` ${notFinal} started game${notFinal === 1 ? "" : "s"} not final yet.` : "";
  return notes.length ? { error: `${head}${tail} Check: ${notes.join(" ")}` } : { ok: head + tail };
}

