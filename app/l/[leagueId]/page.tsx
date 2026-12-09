import Link from "next/link";
import { AppHeader } from "@/components/AppHeader";
import { loadLeague } from "@/lib/league";

export default async function LeaguePage({ params }: { params: Promise<{ leagueId: string }> }) {
  const { leagueId } = await params;
  const { league, members, isCommissioner } = await loadLeague(leagueId);

  return (
    <>
      <AppHeader title={league.name} back="/" />
      <main className="mx-auto flex max-w-lg flex-col gap-4 p-4">
        <div className="card text-neutral-500">No week posted yet.</div>

        <section className="flex flex-col gap-2">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-neutral-500">
            Members ({members.length})
          </h2>
          <ul className="card divide-y divide-neutral-200 p-0 dark:divide-neutral-800">
            {members.map((m) => (
              <li key={m.user_id} className="flex items-center justify-between px-4 py-3">
                <span>{m.profiles?.display_name}</span>
                {m.role === "commissioner" && <span className="text-xs text-emerald-600">Commissioner</span>}
              </li>
            ))}
          </ul>
        </section>

        <p className="text-xs text-neutral-500">{league.picks_per_week} picks per week, one Mortal Lock.</p>

        {isCommissioner && (
          <Link href={`/l/${league.id}/admin`} className="btn-secondary flex items-center justify-center">
            Commissioner tools
          </Link>
        )}
      </main>
    </>
  );
}
