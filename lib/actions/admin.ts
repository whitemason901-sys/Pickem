"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/supabase/server";
import type { ActionState } from "@/lib/actions/leagues";
import { NFL_TEAMS, PROP_STATS } from "@/lib/nfl";
import { fetchSlate, matchFeed } from "@/lib/feed/fetch";

const weekPath = (leagueId: string, weekId: string) => `/l/${leagueId}/admin/weeks/${weekId}`;

function refresh(leagueId: string) {
  revalidatePath(`/l/${leagueId}`, "layout");
}

function parseHalfPoint(raw: FormDataEntryValue | null): number | null {
  const n = Number(String(raw ?? "").trim());
  if (!Number.isFinite(n) || String(raw ?? "").trim() === "") return null;
  return n;
}

export async function createWeekAction(leagueId: string, _: ActionState, form: FormData): Promise<ActionState> {
  const { supabase } = await requireUser();
  const season = Number(form.get("season"));
  const weekNumber = Number(form.get("week_number"));
  if (!Number.isInteger(season) || !Number.isInteger(weekNumber) || weekNumber < 1 || weekNumber > 22)
    return { error: "Enter a valid season and week number (1–18, playoffs 19–22)." };
  const { data, error } = await supabase
    .from("weeks")
    .insert({ league_id: leagueId, season, week_number: weekNumber })
    .select("id")
    .single();
  if (error) return { error: error.code === "23505" ? "That week already exists." : error.message };
  redirect(weekPath(leagueId, data.id));
}

export async function deleteWeekAction(leagueId: string, weekId: string) {
  const { supabase } = await requireUser();
  const { error } = await supabase.from("weeks").delete().eq("id", weekId);
  if (error) throw new Error(error.message);
  refresh(leagueId);
  redirect(`/l/${leagueId}/commish`);
}

export async function addGameAction(leagueId: string, weekId: string, _: ActionState, form: FormData): Promise<ActionState> {
  const { supabase } = await requireUser();
  const home = String(form.get("home_team") ?? "");
  const away = String(form.get("away_team") ?? "");
  const kickoff = String(form.get("kickoff_at") ?? "");
  if (!(home in NFL_TEAMS) || !(away in NFL_TEAMS)) return { error: "Pick both teams." };
  if (home === away) return { error: "Home and away must differ." };
  if (!kickoff || Number.isNaN(Date.parse(kickoff))) return { error: "Set a kickoff time." };
  const { error } = await supabase
    .from("games")
    .insert({ week_id: weekId, home_team: home, away_team: away, kickoff_at: kickoff, featured: form.get("featured") === "on" });
  if (error) return { error: error.message };
  refresh(leagueId);
  return { ok: `Added ${away} @ ${home}.` };
}

export async function updateKickoffAction(leagueId: string, gameId: string, _: ActionState, form: FormData): Promise<ActionState> {
  const { supabase } = await requireUser();
  const kickoff = String(form.get("kickoff_at") ?? "");
  if (!kickoff || Number.isNaN(Date.parse(kickoff))) return { error: "Set a kickoff time." };
  const { error, count } = await supabase.from("games").update({ kickoff_at: kickoff }, { count: "exact" }).eq("id", gameId);
  if (error) return { error: error.message };
  if (!count) return { error: "Not allowed." };
  refresh(leagueId);
  return { ok: "Kickoff updated (logged)." };
}

export async function setFeaturedAction(leagueId: string, gameId: string, featured: boolean): Promise<ActionState> {
  const { supabase } = await requireUser();
  const { error, count } = await supabase.from("games").update({ featured }, { count: "exact" }).eq("id", gameId);
  if (error) return { error: error.message };
  if (!count) return { error: "Not allowed." };
  let note = "";
  if (featured) note = await postFeedTotal(supabase, gameId);
  refresh(leagueId);
  return { ok: featured ? `Featured.${note}` : "Now lock only." };
}

export async function deleteGameAction(leagueId: string, gameId: string) {
  const { supabase } = await requireUser();
  const { error } = await supabase.from("games").delete().eq("id", gameId);
  if (error) throw new Error(error.message);
  refresh(leagueId);
}

export async function addMarketAction(leagueId: string, gameId: string, _: ActionState, form: FormData): Promise<ActionState> {
  const { supabase } = await requireUser();
  const type = String(form.get("type")) as "spread" | "total" | "player_prop";
  const number = parseHalfPoint(form.get("number"));
  if (!["spread", "total", "player_prop"].includes(type)) return { error: "Pick a market type." };
  if (number === null) return { error: "Enter the number." };

  let player: string | undefined;
  let stat: (typeof PROP_STATS)[number] | undefined;
  if (type === "player_prop") {
    player = String(form.get("player_name") ?? "").trim();
    stat = PROP_STATS.find((s) => s.key === form.get("stat_key"));
    if (!player) return { error: "Enter the player's name." };
    if (!stat) return { error: "Pick a stat." };
  }
  const { error } = await supabase.rpc("add_market", {
    p_game: gameId,
    p_type: type,
    p_number: number,
    p_player: player,
    p_stat_key: stat?.key,
    p_stat_label: stat?.label,
  });
  if (error)
    return {
      error: error.code === "23505" ? "That market is already posted. Use Replace to change its number." : error.message,
    };
  refresh(leagueId);
  return { ok: "Posted." };
}

export async function replaceMarketAction(leagueId: string, lineId: string, _: ActionState, form: FormData): Promise<ActionState> {
  const { supabase } = await requireUser();
  const number = parseHalfPoint(form.get("number"));
  if (number === null) return { error: "Enter the new number." };
  const { error } = await supabase.rpc("replace_market", { p_line: lineId, p_number: number });
  if (error) return { error: error.message };
  refresh(leagueId);
  return { ok: "Old line voided, new line posted." };
}

export async function voidMarketAction(leagueId: string, lineId: string, _: ActionState, form: FormData): Promise<ActionState> {
  const { supabase } = await requireUser();
  const reason = String(form.get("reason") ?? "").trim();
  const { error } = await supabase.rpc("void_market", { p_line: lineId, p_reason: reason });
  if (error) return { error: error.message };
  refresh(leagueId);
  return { ok: "Voided." };
}

export async function setTiebreakerAction(leagueId: string, weekId: string, _: ActionState, form: FormData): Promise<ActionState> {
  const { supabase } = await requireUser();
  const gameId = String(form.get("game_id") ?? "");
  if (!gameId) return { error: "Pick a game." };
  const { error } = await supabase.from("weeks").update({ tiebreaker_game_id: gameId }).eq("id", weekId);
  if (error) return { error: error.message };
  refresh(leagueId);
  return { ok: "Tiebreaker game set." };
}

export async function publishWeekAction(leagueId: string, weekId: string): Promise<ActionState> {
  const { supabase } = await requireUser();
  const { error } = await supabase.rpc("publish_week", { p_week: weekId });
  if (error) return { error: error.message };
  refresh(leagueId);
  return { ok: "Published. Players can see the slate." };
}

/** When a game is starred, post ESPN's over/under for it too (if it has one and no total is posted). */
async function postFeedTotal(supabase: Awaited<ReturnType<typeof requireUser>>["supabase"], gameId: string): Promise<string> {
  const { data: g } = await supabase
    .from("games")
    .select("id, home_team, away_team, external_id, kickoff_at, weeks!games_week_id_fkey(season, week_number)")
    .eq("id", gameId)
    .maybeSingle();
  if (!g?.weeks || new Date(g.kickoff_at).getTime() <= Date.now()) return "";
  const { count } = await supabase.from("lines").select("id", { count: "exact", head: true }).eq("game_id", gameId).eq("type", "total").neq("status", "void");
  if (count) return "";
  try {
    const f = matchFeed(g, await fetchSlate(g.weeks.season, g.weeks.week_number));
    if (f?.total == null) return " ESPN has no over/under for it yet: add the total by hand.";
    const { error } = await supabase.rpc("add_market", { p_game: gameId, p_type: "total", p_number: f.total });
    return error ? ` Couldn't post ESPN's total: ${error.message}` : ` Over/under ${f.total} posted from ESPN.`;
  } catch {
    return " ESPN feed unavailable: add the total by hand.";
  }
}
