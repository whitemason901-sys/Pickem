import { notFound } from "next/navigation";
import { AppHeader } from "@/components/AppHeader";
import { LocalTime } from "@/components/LocalTime";
import { formatSide, marketTitle, sortLines } from "@/lib/format";
import { loadLeague } from "@/lib/league";

// Slice 2: read-only slate. Picking arrives in slice 3.
export default async function WeekPage({ params }: { params: Promise<{ leagueId: string; weekId: string }> }) {
  const { leagueId, weekId } = await params;
  const { supabase } = await loadLeague(leagueId);
  const { data: week } = await supabase.from("weeks").select("*").eq("id", weekId).eq("league_id", leagueId).maybeSingle();
  if (!week || week.status === "draft") notFound();

  const [{ data: games }, { data: lines }] = await Promise.all([
    supabase.from("games").select("*").eq("week_id", weekId).order("kickoff_at"),
    supabase.from("lines").select("*").eq("week_id", weekId).neq("status", "void").order("created_at"),
  ]);
  const now = Date.now();

  return (
    <>
      <AppHeader title={`Week ${week.week_number}`} back={`/l/${leagueId}`} />
      <main className="mx-auto flex max-w-lg flex-col gap-3 p-4">
        <p className="text-sm text-neutral-500">Pick {week.picks_required}, one as your Mortal Lock. Picking opens in the next update.</p>
        {(games ?? []).map((g) => {
          const started = new Date(g.kickoff_at).getTime() <= now;
          const gameLines = sortLines((lines ?? []).filter((l) => l.game_id === g.id));
          const markets = [...new Set(gameLines.map((l) => l.market_key))];
          return (
            <section key={g.id} className={`card flex flex-col gap-2 ${started ? "opacity-60" : ""}`}>
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="font-bold">
                  {g.away_team} @ {g.home_team}
                  {week.tiebreaker_game_id === g.id && <span className="ml-2 text-xs font-normal text-emerald-600">tiebreaker</span>}
                </h2>
                {started ? (
                  <span className="text-xs font-semibold uppercase text-amber-700">Locked</span>
                ) : (
                  <LocalTime iso={g.kickoff_at} className="text-xs text-neutral-500" />
                )}
              </div>
              {markets.map((mk) => {
                const sides = gameLines.filter((l) => l.market_key === mk);
                return (
                  <div key={mk}>
                    <div className="text-xs font-semibold uppercase tracking-wide text-neutral-500">{marketTitle(sides[0])}</div>
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      {sides.map((l) => (
                        <div key={l.id} className="rounded-lg border border-neutral-200 px-3 py-2 text-sm font-medium dark:border-neutral-800">
                          {formatSide(l, g)}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </section>
          );
        })}
      </main>
    </>
  );
}
