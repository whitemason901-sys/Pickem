import Link from "next/link";
import { AppHeader } from "@/components/AppHeader";
import { loadLeague } from "@/lib/league";

export default async function LeaguePage({ params }: { params: Promise<{ leagueId: string }> }) {
  const { leagueId } = await params;
  const { supabase, league, members, isCommissioner } = await loadLeague(leagueId);
  // RLS returns only published/final weeks to players (drafts too for commissioners).
  const { data: weeks } = await supabase
    .from("weeks")
    .select("id, season, week_number, status")
    .eq("league_id", leagueId)
    .neq("status", "draft")
    .order("season", { ascending: false })
    .order("week_number", { ascending: false });

  // The week to pick: the newest published (not yet final) week.
  const openWeek = weeks?.find((w) => w.status === "published");

  return (
    <>
      <AppHeader title={league.name} back="/" />
      <main className="mx-auto flex max-w-lg flex-col gap-4 p-4">
        {openWeek && (
          <Link href={`/l/${league.id}/week/${openWeek.id}`} className="btn-primary flex items-center justify-center">
            Make your Week {openWeek.week_number} picks
          </Link>
        )}
        <Link href={`/l/${league.id}/standings`} className="btn-secondary flex items-center justify-between">
          Season standings <span className="text-neutral-500">›</span>
        </Link>
        {weeks?.length ? (
          <ul className="flex flex-col gap-2">
            {weeks.map((w, i) => (
              <li key={w.id} className={`card flex items-center justify-between gap-2 ${i === 0 ? "border-brand/60" : ""}`}>
                <Link href={`/l/${league.id}/week/${w.id}`} className="flex flex-1 items-baseline gap-2">
                  <span className="font-semibold">Week {w.week_number}</span>
                  <span className="text-xs uppercase text-neutral-500">{w.status === "final" ? "Final" : i === 0 ? "This week" : ""}</span>
                </Link>
                <Link href={`/l/${league.id}/week/${w.id}/results`} className="text-sm font-semibold text-brand">
                  Results
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="card text-neutral-500">No week posted yet.</div>
        )}

        <section className="flex flex-col gap-2">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-neutral-500">
            Members ({members.length})
          </h2>
          <ul className="card divide-y divide-neutral-200 p-0 dark:divide-neutral-800">
            {members.map((m) => (
              <li key={m.user_id} className="flex items-center justify-between px-4 py-3">
                <span>{m.profiles?.display_name}</span>
                {m.role === "commissioner" && <span className="text-xs text-brand">Commissioner</span>}
              </li>
            ))}
          </ul>
        </section>

        <p className="text-xs text-neutral-500">Pick a side on every featured line each week, plus one Mortal Lock on any game&apos;s spread.</p>

        {isCommissioner && (
          <Link href={`/l/${league.id}/admin`} className="btn-secondary flex items-center justify-center">
            Commissioner tools
          </Link>
        )}
      </main>
    </>
  );
}
