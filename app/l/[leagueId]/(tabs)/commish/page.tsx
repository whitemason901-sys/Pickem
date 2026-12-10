import Link from "next/link";
import { notFound } from "next/navigation";
import { CommishTools } from "@/components/league/CommishTools";
import { loadLeague } from "@/lib/league";
import { commishTasks } from "@/lib/tasks";

export default async function CommishTab({ params }: { params: Promise<{ leagueId: string }> }) {
  const { leagueId } = await params;
  const { supabase, isCommissioner } = await loadLeague(leagueId);
  if (!isCommissioner) notFound();
  const tasks = await commishTasks(supabase, leagueId);

  return (
    <>
      <section className="card flex flex-col gap-2">
        <h2 className="font-semibold">To do</h2>
        {tasks.length ? (
          <ul className="flex flex-col">
            {tasks.map((t) => (
              <li key={t.key}>
                <Link href={t.href} className="-mx-2 flex items-center gap-3 rounded-lg px-2 py-2.5 hover:bg-neutral-800">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-brand" />
                  <span className="flex-1">{t.text}</span>
                  <span className="text-neutral-500">›</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-neutral-500">Nothing waiting on you.</p>
        )}
      </section>
      <CommishTools leagueId={leagueId} />
    </>
  );
}
