/**
 * Turns a game's lines + ESPN's final score (+ box score) into grades. Pure, so it's unit tested.
 * Used by the daily automatic pull. Overrides and void lines are never touched.
 */
import { gradeLine, type Result } from "../scoring";
import { propActual, type BoxScore } from "./espn";

export type FeedLine = {
  id: string;
  type: "spread" | "total" | "player_prop";
  side: "home" | "away" | "over" | "under";
  number: number;
  status: "open" | "graded" | "void" | "needs_review";
  grade_source: "api" | "manual" | "override" | null;
  player_name: string | null;
  stat_key: string | null;
};
export type FeedGrade = { line_id: string; status: "graded"; result: Result; actual_value?: number };

export function feedGrades(
  lines: FeedLine[],
  score: { home: number; away: number },
  box: BoxScore | null,
): { grades: FeedGrade[]; unmatched: string[] } {
  const grades: FeedGrade[] = [];
  const unmatched = new Set<string>();
  for (const l of lines) {
    // Already decided (by an earlier pull or by hand) or overridden: leave it.
    if (l.status === "void" || l.status === "graded" || l.grade_source === "override") continue;
    if (l.type === "spread" || l.type === "total") {
      const r = gradeLine(l, { homeScore: score.home, awayScore: score.away });
      if (r) grades.push({ line_id: l.id, status: "graded", result: r });
      continue;
    }
    // Props need the box score.
    if (!box) continue;
    const actual = propActual(box, l.player_name ?? "", l.stat_key ?? "");
    if (actual == null) {
      unmatched.add(l.player_name ?? "?");
      continue;
    }
    const r = gradeLine(l, { actualValue: actual });
    if (r) grades.push({ line_id: l.id, status: "graded", result: r, actual_value: actual });
  }
  return { grades, unmatched: [...unmatched] };
}
