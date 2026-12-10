import Link from "next/link";
import { LeagueTabs } from "@/components/league/LeagueTabs";
import { prepareUpcomingWeeks } from "@/lib/feed/auto-weeks";
import { loadLeague } from "@/lib/league";
import { commishTasks } from "@/lib/tasks";

export default async function LeagueTabsLayout({
  params,
  children,
}: {
  params: Promise<{ leagueId: string }>;
  children: React.ReactNode;
}) {
  const { leagueId } = await params;
  const { supabase, league, isCommissioner } = await loadLeague(leagueId);
  // Commissioners can write weeks, so their visit sets up the coming weeks from ESPN.
  if (isCommissioner) await prepareUpcomingWeeks(supabase, leagueId);
  const tasks = isCommissioner ? await commishTasks(supabase, leagueId) : [];

  return (
    <>
      <header className="sticky top-0 z-10 border-b border-white/5 bg-neutral-950/90 backdrop-blur">
        <div className="mx-auto flex max-w-lg items-center gap-3 px-4 pb-2 pt-3">
          <Link href="/" className="-ml-1 px-1 text-2xl leading-none text-neutral-300" aria-label="All leagues">
            ‹
          </Link>
          <h1 className="flex-1 truncate text-lg font-bold">{league.name}</h1>
          <Link href="/profile" className="text-sm font-medium text-neutral-400">
            Profile
          </Link>
        </div>
        <div className="mx-auto max-w-lg">
          <LeagueTabs leagueId={leagueId} commish={isCommissioner} taskCount={tasks.length} />
        </div>
      </header>
      <main className="mx-auto flex max-w-lg flex-col gap-4 p-4">{children}</main>
    </>
  );
}
