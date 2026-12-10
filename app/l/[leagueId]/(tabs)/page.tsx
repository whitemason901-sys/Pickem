import { weekLabel } from "@/lib/format";
import { WeekChips } from "@/components/league/WeekChips";
import { WeekPicks } from "@/components/league/WeekPicks";
import { loadLeague } from "@/lib/league";

export default async function PicksTab({
  params,
  searchParams,
}: {
  params: Promise<{ leagueId: string }>;
  searchParams: Promise<{ week?: string }>;
}) {
  const { leagueId } = await params;
  const { week: weekParam } = await searchParams;
  const { supabase } = await loadLeague(leagueId);
  const { data: weeks } = await supabase
    .from("weeks")
    .select("id, season, week_number, status")
    .eq("league_id", leagueId)
    .neq("status", "draft")
    .order("season", { ascending: false })
    .order("week_number", { ascending: false });

  if (!weeks?.length) {
    return <div className="card text-neutral-500">No week posted yet. Your commissioner will post the games.</div>;
  }
  // Default to the week that's open for picks, else the latest.
  const week = weeks.find((w) => w.id === weekParam) ?? weeks.find((w) => w.status === "published") ?? weeks[0];

  return (
    <>
      <WeekChips
        items={weeks.map((w) => ({
          key: w.id,
          label: weekLabel(w.week_number),
          href: `/l/${leagueId}?week=${w.id}`,
          active: w.id === week.id,
        }))}
      />
      <WeekPicks leagueId={leagueId} weekId={week.id} />
    </>
  );
}
