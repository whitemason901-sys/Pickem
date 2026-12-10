import "server-only";
import { weekLabel } from "@/lib/format";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";

export type CommishTask = { key: string; text: string; href: string };

// Give the daily score pull (and the commissioner) a few hours after kickoff before nagging.
const GRACE_MS = 4 * 60 * 60 * 1000;

/** Things a commissioner still has to do, newest week first. */
export async function commishTasks(supabase: SupabaseClient<Database>, leagueId: string): Promise<CommishTask[]> {
  const { data: weeks } = await supabase
    .from("weeks")
    .select("id, week_number, status")
    .eq("league_id", leagueId)
    .neq("status", "final")
    .order("season", { ascending: false })
    .order("week_number", { ascending: false });
  if (!weeks?.length) return [];

  const ids = weeks.map((w) => w.id);
  const [{ data: games }, { data: lines }] = await Promise.all([
    supabase.from("games").select("id, week_id, away_team, home_team, kickoff_at, home_score, status").in("week_id", ids),
    supabase.from("lines").select("game_id, status").in("week_id", ids).in("status", ["open", "needs_review"]),
  ]);
  const unsettled = new Set((lines ?? []).map((l) => l.game_id));
  const now = Date.now();
  const tasks: CommishTask[] = [];

  for (const w of weeks) {
    const base = `/l/${leagueId}/admin/weeks/${w.id}`;
    const wg = (games ?? []).filter((g) => g.week_id === w.id && g.status !== "postponed" && g.status !== "canceled");
    if (w.status === "draft") {
      // A skipped week stops nagging once its games are all under way.
      const stillPlayable = wg.length === 0 || wg.some((g) => new Date(g.kickoff_at).getTime() > now);
      if (stillPlayable) tasks.push({ key: `pub-${w.id}`, text: `${weekLabel(w.week_number)} is ready: ★ your games and publish`, href: base });
      continue;
    }
    const needGrading = wg.filter(
      (g) => new Date(g.kickoff_at).getTime() + GRACE_MS <= now && (g.home_score == null || unsettled.has(g.id)),
    );
    if (needGrading.length) {
      const names = needGrading.map((g) => `${g.away_team} @ ${g.home_team}`);
      tasks.push({
        key: `grade-${w.id}`,
        text: `${weekLabel(w.week_number)}: grade ${names.length === 1 ? names[0] : `${names.length} games`}`,
        href: `${base}/grade`,
      });
      continue;
    }
    const allDone = wg.length > 0 && wg.every((g) => g.home_score != null && !unsettled.has(g.id));
    if (allDone) tasks.push({ key: `fin-${w.id}`, text: `Finalize ${weekLabel(w.week_number)} to crown the winner`, href: `${base}/grade` });
  }
  return tasks;
}
