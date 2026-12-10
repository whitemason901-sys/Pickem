import { weekLabel } from "@/lib/format";
import { SeasonStandings } from "@/components/league/SeasonStandings";
import { WeekChips } from "@/components/league/WeekChips";
import { WeekResults } from "@/components/league/WeekResults";
import { loadLeague } from "@/lib/league";

export default async function ScoreboardTab({
  params,
  searchParams,
}: {
  params: Promise<{ leagueId: string }>;
  searchParams: Promise<{ week?: string; season?: string }>;
}) {
  const { leagueId } = await params;
  const { week: weekParam, season } = await searchParams;
  const { supabase } = await loadLeague(leagueId);
  const { data: weeks } = await supabase
    .from("weeks")
    .select("id, season, week_number")
    .eq("league_id", leagueId)
    .neq("status", "draft")
    .order("season", { ascending: false })
    .order("week_number", { ascending: false });
  const week = (weeks ?? []).find((w) => w.id === weekParam);
  const base = `/l/${leagueId}/scoreboard`;

  return (
    <>
      <WeekChips
        items={[
          { key: "season", label: "Season", href: base, active: !week },
          ...(weeks ?? []).map((w) => ({ key: w.id, label: weekLabel(w.week_number), href: `${base}?week=${w.id}`, active: w.id === week?.id })),
        ]}
      />
      {week ? <WeekResults leagueId={leagueId} weekId={week.id} /> : <SeasonStandings leagueId={leagueId} seasonParam={season} />}
    </>
  );
}
