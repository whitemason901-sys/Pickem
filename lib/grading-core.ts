import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";
import { gradeLine, type Result } from "@/lib/scoring";

type Client = SupabaseClient<Database>;
export type Grade = {
  line_id: string;
  status: "graded" | "needs_review" | "open";
  result: Result | null;
  actual_value?: number | null;
  source: "manual" | "override" | "api";
};

/** Saves a final score and grades the game's spreads/totals from it. Overridden lines are left alone. */
export async function gradeWithScore(
  supabase: Client,
  gameId: string,
  home: number,
  away: number,
  source: "manual" | "api",
): Promise<{ graded: number; skipped: number; error?: string }> {
  const { data: lines, error: le } = await supabase
    .from("lines")
    .select("id, type, side, number, status, grade_source")
    .eq("game_id", gameId)
    .in("type", ["spread", "total"])
    .neq("status", "void");
  if (le) return { graded: 0, skipped: 0, error: le.message };
  const grades: Grade[] = (lines ?? [])
    .filter((l) => l.grade_source !== "override")
    .map((l) => ({ line_id: l.id, status: "graded", result: gradeLine(l, { homeScore: home, awayScore: away }), source }));
  const { error } = await supabase.rpc("apply_grades", { p_game: gameId, p_home: home, p_away: away, p_grades: grades });
  if (error) return { graded: 0, skipped: 0, error: error.message };
  return { graded: grades.length, skipped: (lines ?? []).length - grades.length };
}

/** Grades both sides of one prop market at the player's actual number. */
export async function gradePropAt(supabase: Client, gameId: string, marketKey: string, actual: number, source: "manual" | "api") {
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
    source,
  }));
  const { error } = await supabase.rpc("apply_grades", { p_game: gameId, p_grades: grades });
  return { error: error?.message };
}
