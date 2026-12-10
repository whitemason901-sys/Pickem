import Link from "next/link";
import { notFound } from "next/navigation";
import { AppHeader } from "@/components/AppHeader";
import { ResultBadge } from "@/components/ResultBadge";
import { formatLine } from "@/lib/format";
import { loadLeague } from "@/lib/league";
import { loadWeekInputs, memberList } from "@/lib/results";
import { weeklyResults, type PickTally } from "@/lib/scoring";

const LOCK_TEXT: Record<NonNullable<PickTally["lock"]>, string> = {
  win: "+2",
  loss: "−1",
  push: "push",
  void: "void",
  pending: "live",
};

export default async function WeekResultsPage({ params }: { params: Promise<{ leagueId: string; weekId: string }> }) {
  const { leagueId, weekId } = await params;
  const { supabase, user, members } = await loadLeague(leagueId);
  const { data: week } = await supabase.from("weeks").select("*").eq("id", weekId).eq("league_id", leagueId).maybeSingle();
  if (!week || week.status === "draft") notFound();

  // RLS: other players' picks appear as each game kicks off.
  const [[input], { data: games }, { data: lines }, { data: picks }, { data: locks }] = await Promise.all([
    loadWeekInputs(supabase, [week], { officialOnly: false }),
    supabase.from("games").select("*").eq("week_id", weekId).order("kickoff_at"),
    supabase.from("lines").select("*").eq("week_id", weekId),
    supabase.from("picks").select("user_id, line_id").eq("week_id", weekId),
    supabase.from("locks").select("user_id, line_id").eq("week_id", weekId),
  ]);
  const res = weeklyResults(memberList(members), input.picks, input.guesses, input.tiebreakerActualTotal);
  const isFinal = week.status === "final";
  const tbGame = (games ?? []).find((g) => g.id === week.tiebreaker_game_id);
  const gameById = new Map((games ?? []).map((g) => [g.id, g]));
  const lineById = new Map((lines ?? []).map((l) => [l.id, l]));
  const gameOrder = new Map((games ?? []).map((g, i) => [g.id, i]));

  const cardOf = (userId: string) =>
    [
      ...(locks ?? []).filter((k) => k.user_id === userId).map((k) => ({ ...k, lock: true })),
      ...(picks ?? []).filter((p) => p.user_id === userId).map((p) => ({ ...p, lock: false })),
    ]
      .map((p) => {
        const l = lineById.get(p.line_id)!;
        return { key: `${p.lock}-${p.line_id}`, lock: p.lock, line: l, label: formatLine(l, gameById.get(l.game_id)!), order: gameOrder.get(l.game_id) ?? 0 };
      })
      .sort((a, b) => Number(b.lock) - Number(a.lock) || a.order - b.order);

  return (
    <>
      <AppHeader title={`Week ${week.week_number} results`} back={`/l/${leagueId}`} />
      <main className="mx-auto flex max-w-lg flex-col gap-4 p-4">
        <section className="card flex flex-col gap-1">
          {isFinal ? (
            res.winners.length ? (
              <p className="text-lg font-bold">
                🏆 {res.rows.filter((r) => r.isWinner).map((r) => r.name).join(" & ")}
                {res.winners.length > 1 && <span className="ml-2 text-sm font-normal text-neutral-500">shared win</span>}
              </p>
            ) : (
              <p className="font-semibold">No winner this week.</p>
            )
          ) : (
            <p className="font-semibold">In progress: standings update as games are graded.</p>
          )}
          {tbGame && (
            <p className="text-sm text-neutral-500">
              Tiebreaker: {tbGame.away_team} @ {tbGame.home_team}
              {input.tiebreakerActualTotal != null ? `, ${input.tiebreakerActualTotal} total points` : ""}
            </p>
          )}
          {!isFinal && <p className="text-xs text-neutral-500">Everyone&apos;s picks show up here as each game kicks off.</p>}
        </section>

        <section className="card overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase tracking-wide text-neutral-500">
              <tr className="border-b border-neutral-200 dark:border-neutral-800">
                <th className="py-2 pl-4 pr-1">#</th>
                <th className="px-1">Player</th>
                <th className="px-1 text-right">Pts</th>
                <th className="px-1 text-right">W-L-P</th>
                <th className="px-1 text-right">🔒</th>
                <th className="py-2 pl-1 pr-4 text-right">TB</th>
              </tr>
            </thead>
            <tbody>
              {res.rows.map((r) => (
                <tr key={r.userId} className={`border-b border-neutral-100 last:border-0 dark:border-neutral-900 ${r.userId === user.id ? "bg-emerald-50 dark:bg-emerald-950" : ""}`}>
                  <td className="py-2.5 pl-4 pr-1 text-neutral-500">{r.rank}</td>
                  <td className="px-1 font-medium">
                    {isFinal && r.isWinner && "🏆 "}
                    {r.name}
                  </td>
                  <td className="px-1 text-right font-bold tabular-nums">{r.points}</td>
                  <td className="px-1 text-right tabular-nums text-neutral-600 dark:text-neutral-400">
                    {r.wins}-{r.losses}-{r.pushes}
                  </td>
                  <td className="px-1 text-right">{r.lock ? LOCK_TEXT[r.lock] : "—"}</td>
                  <td className="py-2.5 pl-1 pr-4 text-right tabular-nums text-neutral-600 dark:text-neutral-400">
                    {r.guess ?? "—"}
                    {r.guessDiff != null && <span className="text-xs text-neutral-400"> ({r.guessDiff})</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <p className="-mt-2 text-xs text-neutral-500">
          Ties go to the tiebreaker guess closest to the real total (off by in brackets). Still tied = shared win.
        </p>

        <section className="flex flex-col gap-2">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-neutral-500">Picks</h2>
          {res.rows.map((r) => {
            const card = cardOf(r.userId);
            return (
              <details key={r.userId} className="card" open={r.userId === user.id}>
                <summary className="cursor-pointer font-semibold">
                  {r.name} <span className="font-normal text-neutral-500">· {card.length ? `${card.length} shown` : "nothing to show yet"}</span>
                </summary>
                <ul className="mt-2 flex flex-col gap-1.5 text-sm">
                  {card.map((p) => (
                    <li key={p.key} className="flex items-center justify-between gap-2">
                      <span className={p.lock ? "font-semibold" : ""}>
                        {p.lock && "🔒 "}
                        {p.label}
                      </span>
                      <ResultBadge status={p.line.status} result={p.line.result} />
                    </li>
                  ))}
                </ul>
              </details>
            );
          })}
        </section>

        <Link href={`/l/${leagueId}/week/${weekId}`} className="btn-secondary flex items-center justify-center">
          Back to my picks
        </Link>
      </main>
    </>
  );
}
