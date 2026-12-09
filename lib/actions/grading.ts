"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/supabase/server";
import type { ActionState } from "@/lib/actions/leagues";
import { gradeLine, type Result } from "@/lib/scoring";

type Grade = { line_id: string; status: "graded" | "needs_review" | "open"; result: Result | null; actual_value?: number | null; source: "manual" | "override" };

function refresh(leagueId: string) {
  revalidatePath(`/l/${leagueId}`, "layout");
}

function parseScore(raw: FormDataEntryValue | null): number | null {
  const s = String(raw ?? "").trim();
  if (!/^\d{1,3}$/.test(s)) return null;
  return Number(s);
}

/** Final score in -> spread and total lines graded automatically (overrides are left alone). */
export async function gradeGameAction(leagueId: string, gameId: string, _: ActionState, form: FormData): Promise<ActionState> {
  const { supabase } = await requireUser();
  const home = parseScore(form.get("home_score"));
  const away = parseScore(form.get("away_score"));
  if (home === null || away === null) return { error: "Enter both scores as whole numbers." };

  const { data: lines, error: le } = await supabase
    .from("lines")
    .select("id, type, side, number, status, grade_source")
    .eq("game_id", gameId)
    .in("type", ["spread", "total"])
    .neq("status", "void");
  if (le) return { error: le.message };

  const grades: Grade[] = (lines ?? [])
    .filter((l) => l.grade_source !== "override")
    .map((l) => ({ line_id: l.id, status: "graded", result: gradeLine(l, { homeScore: home, awayScore: away }), source: "manual" }));

  const { error } = await supabase.rpc("apply_grades", { p_game: gameId, p_home: home, p_away: away, p_grades: grades });
  if (error) return { error: error.message };
  refresh(leagueId);
  const skipped = (lines ?? []).length - grades.length;
  return { ok: `Final ${away}–${home}. Graded ${grades.length} line${grades.length === 1 ? "" : "s"}${skipped ? ` (${skipped} overridden left as is)` : ""}.` };
}

/** Player's actual stat in -> both sides of the prop graded. */
export async function gradePropAction(leagueId: string, gameId: string, marketKey: string, _: ActionState, form: FormData): Promise<ActionState> {
  const { supabase } = await requireUser();
  const raw = String(form.get("actual") ?? "").trim();
  const actual = Number(raw);
  if (raw === "" || !Number.isFinite(actual) || actual < -50 || actual > 1000) return { error: "Enter the player's actual number (e.g. 287)." };

  const { data: lines, error: le } = await supabase
    .from("lines")
    .select("id, type, side, number")
    .eq("game_id", gameId)
    .eq("market_key", marketKey)
    .neq("status", "void");
  if (le) return { error: le.message };
  const grades: Grade[] = (lines ?? []).map((l) => ({
    line_id: l.id,
    status: "graded",
    result: gradeLine(l, { actualValue: actual }),
    actual_value: actual,
    source: "manual",
  }));
  const { error } = await supabase.rpc("apply_grades", { p_game: gameId, p_grades: grades });
  if (error) return { error: error.message };
  refresh(leagueId);
  return { ok: `Graded at ${actual}.` };
}

/** Commissioner sets the outcome by hand. The other side of the market gets the mirror result. */
export async function overrideMarketAction(
  leagueId: string,
  gameId: string,
  marketKey: string,
  winningLineId: string | "push",
): Promise<void> {
  const { supabase } = await requireUser();
  const { data: lines } = await supabase
    .from("lines")
    .select("id")
    .eq("game_id", gameId)
    .eq("market_key", marketKey)
    .neq("status", "void");
  const grades: Grade[] = (lines ?? []).map((l) => ({
    line_id: l.id,
    status: "graded",
    result: winningLineId === "push" ? "push" : l.id === winningLineId ? "win" : "loss",
    source: "override",
  }));
  const { error } = await supabase.rpc("apply_grades", { p_game: gameId, p_grades: grades });
  if (error) throw new Error(error.message);
  refresh(leagueId);
}

export async function finalizeWeekAction(leagueId: string, weekId: string): Promise<ActionState> {
  const { supabase } = await requireUser();
  const { error } = await supabase.rpc("finalize_week", { p_week: weekId });
  if (error) return { error: error.message };
  refresh(leagueId);
  return { ok: "Week finalized. Results are official." };
}
