import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CopyButton } from "@/components/CopyButton";
import { CommishTools } from "@/components/league/CommishTools";
import type { WhoHasntPicked } from "@/components/league/StillToPick";
import { joinNames, minutesUntil, nudgeText, slotLabel, untilText } from "@/lib/notify/messages";
import { loadLeague } from "@/lib/league";
import { commishTasks } from "@/lib/tasks";

export default async function CommishTab({ params }: { params: Promise<{ leagueId: string }> }) {
  const { leagueId } = await params;
  const { supabase, isCommissioner } = await loadLeague(leagueId);
  if (!isCommissioner) notFound();
  const tasks = await commishTasks(supabase, leagueId);

  // Nudge: whoever hasn't picked the soonest kickoff across open weeks.
  const { data: open } = await supabase.from("weeks").select("id").eq("league_id", leagueId).eq("status", "published");
  const waiting = (await Promise.all((open ?? []).map(async (w) => (await supabase.rpc("who_hasnt_picked", { p_week: w.id })).data as WhoHasntPicked)))
    .filter((d): d is NonNullable<WhoHasntPicked> => !!d?.players.length)
    .sort((a, b) => a.slot.localeCompare(b.slot))[0];
  const h = await headers();
  const leagueUrl = `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}/l/${leagueId}`;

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
      {waiting && (
        <section className="card flex flex-col gap-2">
          <h2 className="font-semibold">Nudge</h2>
          <p className="text-sm text-neutral-400">
            {joinNames(waiting.players.map((p) => p.name))} {waiting.players.length === 1 ? "hasn't" : "haven't"} picked. {slotLabel(waiting.slot)}:
            kickoff in {untilText(minutesUntil(waiting.slot, new Date()))}.
          </p>
          <CopyButton text={nudgeText(waiting.players.map((p) => p.name), waiting.slot, new Date(), leagueUrl)} label="Copy group text" share={false} />
          <p className="text-xs text-neutral-500">Copies a message to paste in your group chat.</p>
        </section>
      )}
      <CommishTools leagueId={leagueId} />
    </>
  );
}
