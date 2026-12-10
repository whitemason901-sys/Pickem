import { notFound } from "next/navigation";
import { ActionForm } from "@/components/ActionForm";
import { AppHeader } from "@/components/AppHeader";
import { LocalTime } from "@/components/LocalTime";
import { ResultBadge } from "@/components/ResultBadge";
import { voidMarketAction } from "@/lib/actions/admin";
import { syncScoresAction } from "@/lib/actions/feed";
import { finalizeWeekAction, gradeGameAction, gradePropAction, overrideMarketAction } from "@/lib/actions/grading";
import { formatSide, marketTitle, sortLines, weekLabel } from "@/lib/format";
import { loadLeague } from "@/lib/league";

const small = "btn-secondary min-h-10 px-3 text-sm";

export default async function GradePage({ params }: { params: Promise<{ leagueId: string; weekId: string }> }) {
  const { leagueId, weekId } = await params;
  const { supabase, isCommissioner } = await loadLeague(leagueId);
  if (!isCommissioner) notFound();
  const { data: week } = await supabase.from("weeks").select("*").eq("id", weekId).eq("league_id", leagueId).maybeSingle();
  if (!week || week.status === "draft") notFound();

  // Everyone's picks and locks are visible here once their game has kicked off.
  const [{ data: games }, { data: lines }, { data: picks }, { data: locks }] = await Promise.all([
    supabase.from("games").select("*").eq("week_id", weekId).order("kickoff_at"),
    supabase.from("lines").select("*").eq("week_id", weekId).order("created_at"),
    supabase.from("picks").select("game_id, market_key").eq("week_id", weekId),
    supabase.from("locks").select("game_id").eq("week_id", weekId),
  ]);
  const now = Date.now();
  // Same rule as finalize_week: only markets someone picked or locked need a result.
  const inPlay = new Set([
    ...(picks ?? []).map((p) => `${p.game_id}|${p.market_key}`),
    ...(locks ?? []).map((k) => `${k.game_id}|spread`),
  ]);
  const remaining = (lines ?? []).filter((l) => (l.status === "open" || l.status === "needs_review") && inPlay.has(`${l.game_id}|${l.market_key}`));
  const remainingMarkets = new Set(remaining.map((l) => `${l.game_id}|${l.market_key}`)).size;
  const lockCount = (gameId: string) => (locks ?? []).filter((k) => k.game_id === gameId).length;

  return (
    <>
      <AppHeader title={`Results · ${weekLabel(week.week_number)}`} back={`/l/${leagueId}/admin/weeks/${weekId}`} />
      <main className="mx-auto flex max-w-lg flex-col gap-4 p-4 pb-24">
        <section className="card flex flex-col gap-2">
          {week.status === "final" ? (
            <p className="font-semibold text-green-400">Week is final. You can still correct results; standings update automatically.</p>
          ) : (
            <>
              <p className="text-sm">
                {remainingMarkets === 0 ? "Every line has a result." : `${remainingMarkets} line${remainingMarkets === 1 ? "" : "s"} still need a result.`} Enter each final score and the spreads and totals grade themselves. Props need the player&apos;s actual number.
              </p>
              <ActionForm action={syncScoresAction.bind(null, leagueId, weekId)} submitLabel="Pull scores from ESPN">
                <p className="text-xs text-neutral-500">
                  Grabs final scores and player stats for every finished game and grades spreads, totals and props. Anything it can&apos;t match is left for you below.
                </p>
              </ActionForm>
              <ActionForm action={finalizeWeekAction.bind(null, leagueId, weekId)} submitLabel="Finalize week">
                <p className="text-xs text-neutral-500">Makes the weekly winner official. Needs every picked or locked line graded or voided, and the tiebreaker score entered.</p>
              </ActionForm>
            </>
          )}
        </section>

        {(games ?? []).map((g) => {
          const started = new Date(g.kickoff_at).getTime() <= now;
          const locked = lockCount(g.id);
          const gameLines = sortLines((lines ?? []).filter((l) => l.game_id === g.id && l.status !== "void"));
          const voided = (lines ?? []).filter((l) => l.game_id === g.id && l.status === "void");
          const markets = [...new Set(gameLines.map((l) => l.market_key))];
          return (
            <section key={g.id} className="card flex flex-col gap-3">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="text-lg font-bold">
                  {g.featured && <span className="text-amber-500">★ </span>}
                  {g.away_team} @ {g.home_team}
                  {week.tiebreaker_game_id === g.id && <span className="ml-2 text-xs font-normal text-brand">tiebreaker</span>}
                </h2>
                {g.home_score != null ? (
                  <span className="font-semibold">
                    {g.away_score}–{g.home_score} <span className="text-xs font-normal text-neutral-500">final</span>
                  </span>
                ) : (
                  <LocalTime iso={g.kickoff_at} className="text-xs text-neutral-500" />
                )}
              </div>

              {!g.featured && started && (
                <p className="text-xs text-neutral-500">
                  Lock only · {locked === 0 ? "nobody locked it, so no result needed" : `${locked} lock${locked === 1 ? "" : "s"}`}
                </p>
              )}
              {!started ? (
                <p className="text-sm text-neutral-500">Not started yet. Results open at kickoff.</p>
              ) : (
                <ActionForm
                  action={gradeGameAction.bind(null, leagueId, g.id)}
                  submitLabel={g.home_score != null ? "Update score & regrade" : "Save final score"}
                  submitClassName="btn-primary basis-full"
                  className="flex flex-wrap items-end gap-2"
                >
                  <label className="flex flex-1 flex-col gap-1 text-sm font-medium">
                    {g.away_team}
                    <input name="away_score" inputMode="numeric" pattern="[0-9]*" required defaultValue={g.away_score ?? ""} className="input text-center text-lg" />
                  </label>
                  <label className="flex flex-1 flex-col gap-1 text-sm font-medium">
                    {g.home_team}
                    <input name="home_score" inputMode="numeric" pattern="[0-9]*" required defaultValue={g.home_score ?? ""} className="input text-center text-lg" />
                  </label>
                </ActionForm>
              )}

              {markets.map((m) => {
                const sides = gameLines.filter((l) => l.market_key === m);
                const first = sides[0];
                const isProp = first.type === "player_prop";
                return (
                  <div key={m} className="rounded-lg border border-neutral-200 p-3 dark:border-neutral-800">
                    <div className="mb-1 flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-neutral-500">
                      <span>{marketTitle(first)}</span>
                      {first.grade_source === "override" && <span className="normal-case text-amber-400">overridden</span>}
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1">
                      {sides.map((l) => (
                        <span key={l.id} className="flex items-center gap-1.5 font-medium">
                          {formatSide(l, g)} <ResultBadge status={l.status} result={l.result} />
                        </span>
                      ))}
                      {isProp && first.actual_value != null && <span className="text-sm text-neutral-500">actual: {Number(first.actual_value)}</span>}
                    </div>

                    {started && isProp && (
                      <div className="mt-2 flex flex-col gap-2">
                        <ActionForm
                          action={gradePropAction.bind(null, leagueId, g.id, m)}
                          submitLabel="Grade"
                          submitClassName={small}
                          className="flex flex-wrap items-center gap-2"
                        >
                          <input name="actual" inputMode="decimal" required placeholder={`${first.player_name}'s actual ${first.stat_label?.toLowerCase() ?? ""}`} defaultValue={first.actual_value ?? ""} className="input flex-1" />
                        </ActionForm>
                        <ActionForm
                          action={voidMarketAction.bind(null, leagueId, first.id)}
                          submitLabel="Void: didn't play"
                          submitClassName={`${small} text-red-400`}
                          className="flex"
                        >
                          <input type="hidden" name="reason" value="Player did not play" />
                        </ActionForm>
                      </div>
                    )}

                    {started && (
                      <details className="mt-2 text-sm">
                        <summary className="cursor-pointer text-neutral-500">Override result</summary>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {sides.map((l) => (
                            <form key={l.id} action={overrideMarketAction.bind(null, leagueId, g.id, m, l.id)}>
                              <button className={small}>{formatSide(l, g)} won</button>
                            </form>
                          ))}
                          <form action={overrideMarketAction.bind(null, leagueId, g.id, m, "push")}>
                            <button className={small}>Push</button>
                          </form>
                        </div>
                        <p className="mt-1 text-xs text-neutral-500">Overridden lines aren&apos;t changed by later score edits. Changes are logged.</p>
                      </details>
                    )}
                  </div>
                );
              })}

              {voided.length > 0 && (
                <p className="text-xs text-neutral-500">
                  Voided: {voided.map((l) => formatSide(l, g)).join(", ")} (scores 0 for anyone who picked it)
                </p>
              )}
            </section>
          );
        })}
      </main>
    </>
  );
}
