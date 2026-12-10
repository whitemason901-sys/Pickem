import Link from "next/link";
import { AppHeader } from "@/components/AppHeader";
import { loadLeague } from "@/lib/league";
import { loadWeekInputs, memberList, pct } from "@/lib/results";
import { seasonStandings } from "@/lib/scoring";

export default async function StandingsPage({
  params,
  searchParams,
}: {
  params: Promise<{ leagueId: string }>;
  searchParams: Promise<{ season?: string }>;
}) {
  const { leagueId } = await params;
  const { season: seasonParam } = await searchParams;
  const { supabase, user, league, members } = await loadLeague(leagueId);

  const { data: allWeeks } = await supabase
    .from("weeks")
    .select("id, season, week_number, status, tiebreaker_game_id")
    .eq("league_id", leagueId)
    .neq("status", "draft")
    .order("week_number");
  const seasons = [...new Set((allWeeks ?? []).map((w) => w.season))].sort((a, b) => b - a);
  const season = seasons.includes(Number(seasonParam)) ? Number(seasonParam) : seasons[0];
  const weeks = (allWeeks ?? []).filter((w) => w.season === season);

  // Points count as soon as lines are graded; weekly wins only once a week is finalized.
  const inputs = await loadWeekInputs(supabase, weeks, { officialOnly: true });
  const { rows } = seasonStandings(memberList(members), inputs);
  const finalWeeks = weeks.filter((w) => w.status === "final").length;

  return (
    <>
      <AppHeader title={`${league.name} standings`} back={`/l/${leagueId}`} />
      <main className="mx-auto flex max-w-lg flex-col gap-4 p-4">
        {seasons.length > 1 && (
          <nav className="flex gap-2">
            {seasons.map((s) => (
              <Link
                key={s}
                href={`/l/${leagueId}/standings?season=${s}`}
                className={`rounded-full px-3 py-1 text-sm ${s === season ? "bg-emerald-600 text-white" : "bg-neutral-200 dark:bg-neutral-800"}`}
              >
                {s}
              </Link>
            ))}
          </nav>
        )}

        {weeks.length === 0 ? (
          <div className="card text-neutral-500">No weeks played yet.</div>
        ) : (
          <>
            <p className="text-sm text-neutral-500">
              {season} season · {weeks.length} week{weeks.length === 1 ? "" : "s"} posted, {finalWeeks} final
            </p>
            <section className="card overflow-x-auto p-0">
              <table className="w-full text-sm">
                <thead className="text-left text-xs uppercase tracking-wide text-neutral-500">
                  <tr className="border-b border-neutral-200 dark:border-neutral-800">
                    <th className="py-2 pl-4 pr-1">#</th>
                    <th className="px-1">Player</th>
                    <th className="px-1 text-right">Pts</th>
                    <th className="px-1 text-right">🏆</th>
                    <th className="px-1 text-right">Hit</th>
                    <th className="py-2 pl-1 pr-4 text-right">🔒 W-L-P</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.userId} className={`border-b border-neutral-100 last:border-0 dark:border-neutral-900 ${r.userId === user.id ? "bg-emerald-50 dark:bg-emerald-950" : ""}`}>
                      <td className="py-2.5 pl-4 pr-1 text-neutral-500">{r.rank}</td>
                      <td className="px-1 font-medium">{r.name}</td>
                      <td className="px-1 text-right font-bold tabular-nums">{r.points}</td>
                      <td className="px-1 text-right tabular-nums">{r.weeklyWins}</td>
                      <td className="px-1 text-right tabular-nums text-neutral-600 dark:text-neutral-400">{pct(r.hitRate)}</td>
                      <td className="py-2.5 pl-1 pr-4 text-right tabular-nums text-neutral-600 dark:text-neutral-400">
                        {r.lockWins}-{r.lockLosses}-{r.lockPushes}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
            <p className="-mt-2 text-xs text-neutral-500">
              🏆 weekly wins (shared wins count for everyone tied, only finalized weeks). Hit = correct picks out of decided ones, pushes and voids not
              counted. Ties in points go to more weekly wins.
            </p>

            <section className="flex flex-col gap-2">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-neutral-500">Weeks</h2>
              <ul className="flex flex-col gap-2">
                {[...weeks].reverse().map((w) => (
                  <li key={w.id}>
                    <Link href={`/l/${leagueId}/week/${w.id}/results`} className="card flex items-center justify-between">
                      <span className="font-semibold">Week {w.week_number}</span>
                      <span className="text-xs uppercase text-neutral-500">{w.status === "final" ? "Final" : "In progress"}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          </>
        )}
      </main>
    </>
  );
}
