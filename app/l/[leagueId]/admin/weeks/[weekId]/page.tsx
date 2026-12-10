import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm } from "@/components/ActionForm";
import { AppHeader } from "@/components/AppHeader";
import { KickoffInput } from "@/components/KickoffInput";
import { LocalTime } from "@/components/LocalTime";
import { MarketFields } from "@/components/MarketFields";
import {
  addGameAction,
  addMarketAction,
  deleteGameAction,
  deleteWeekAction,
  publishWeekAction,
  replaceMarketAction,
  setFeaturedAction,
  updateKickoffAction,
  voidMarketAction,
} from "@/lib/actions/admin";
import { addFeedTotalAction, importGamesAction } from "@/lib/actions/feed";
import { matchFeed, trySlate } from "@/lib/feed/fetch";
import { favoriteSpread, formatLine, formatSide, marketTitle, sortLines, weekLabel } from "@/lib/format";
import { loadLeague } from "@/lib/league";
import { slotLabel } from "@/lib/notify/messages";
import { syncTiebreaker } from "@/lib/tiebreaker";
import { NFL_TEAMS } from "@/lib/nfl";
import type { Database } from "@/lib/database.types";

type Line = Database["public"]["Tables"]["lines"]["Row"];

const small = "btn-secondary min-h-10 px-3 text-sm";

export default async function AdminWeekPage({ params }: { params: Promise<{ leagueId: string; weekId: string }> }) {
  const { leagueId, weekId } = await params;
  const { supabase, isCommissioner } = await loadLeague(leagueId);
  if (!isCommissioner) notFound();

  await syncTiebreaker(supabase, weekId); // drafts: keep it on the week's last game
  const { data: week } = await supabase.from("weeks").select("*").eq("id", weekId).eq("league_id", leagueId).maybeSingle();
  if (!week) notFound();
  const [{ data: games }, { data: lines }, feed] = await Promise.all([
    supabase.from("games").select("*").eq("week_id", weekId).order("kickoff_at"),
    supabase.from("lines").select("*").eq("week_id", weekId).order("created_at"),
    trySlate(week.season, week.week_number),
  ]);

  const isDraft = week.status === "draft";
  const tbGame = (games ?? []).find((g) => g.id === week.tiebreaker_game_id);
  const now = Date.now();
  const featuredIds = new Set((games ?? []).filter((g) => g.featured).map((g) => g.id));
  const openMarkets = new Set(
    (lines ?? []).filter((l) => l.status === "open" && featuredIds.has(l.game_id)).map((l) => `${l.game_id}|${l.market_key}`),
  ).size;
  // Featured games first, then the lock-only ones; each by kickoff.
  const orderedGames = [...(games ?? [])].sort((a, b) => Number(b.featured) - Number(a.featured));
  const importable = feed.games.filter(
    (f) => new Date(f.kickoffAt).getTime() > now && !(games ?? []).some((g) => matchFeed(g, [f])),
  );

  return (
    <>
      <AppHeader title={`${weekLabel(week.week_number)} · ${week.season}`} back={`/l/${leagueId}/commish`} />
      <main className="mx-auto flex max-w-lg flex-col gap-4 p-4 pb-24">
        <section className="card flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className={`rounded-full px-2 py-0.5 text-xs font-semibold uppercase ${isDraft ? "bg-amber-400/15 text-amber-300" : "bg-neutral-800 text-neutral-300"}`}>
              {week.status}
            </span>
            <span className="text-sm text-neutral-500">
              {featuredIds.size} featured · {openMarkets} lines to pick
            </span>
          </div>

          <p className="text-sm">
            <span className="font-medium">Tiebreaker: </span>
            {tbGame ? (
              <>
                {slotLabel(tbGame.kickoff_at)} · {tbGame.away_team} @ {tbGame.home_team}
              </>
            ) : (
              <span className="text-neutral-500">the week&apos;s last game, once games are added</span>
            )}
            <span className="block text-xs text-neutral-500">Always the last game of the week. Players guess its total points.</span>
          </p>

          {isDraft && (
            <>
              <ActionForm action={publishWeekAction.bind(null, leagueId, weekId)} submitLabel="Publish week">
                <p className="text-xs text-neutral-500">
                  Players can&apos;t see a draft. After publishing you can still add games, markets and void lines, but not delete them.
                </p>
                <p className="text-xs text-neutral-500">
                  ★ Featured games: players pick every line. Every other game only needs a spread, for the Mortal Lock.
                </p>
              </ActionForm>
              <form action={deleteWeekAction.bind(null, leagueId, weekId)}>
                <button className="text-sm text-red-400 underline">Delete draft week</button>
              </form>
            </>
          )}
          {!isDraft && (
            <div className="flex flex-col gap-2">
              <Link href={`/l/${leagueId}/admin/weeks/${weekId}/grade`} className="btn-primary flex items-center justify-center">
                Enter results
              </Link>
              <Link href={`/l/${leagueId}?week=${weekId}`} className="text-sm underline">
                View as a player
              </Link>
            </div>
          )}
        </section>

        <section className="card flex flex-col gap-3">
          <h2 className="font-semibold">Import from ESPN</h2>
          {feed.error ? (
            <p className="text-sm text-amber-400">ESPN feed unavailable right now ({feed.error}). Add games by hand at the bottom.</p>
          ) : importable.length === 0 ? (
            <p className="text-sm text-neutral-500">
              {feed.games.length ? "Every upcoming game is already in this week." : `ESPN has no games for ${week.season} week ${week.week_number}.`}
            </p>
          ) : (
            <ActionForm action={importGamesAction.bind(null, leagueId, weekId)} submitLabel={`Import games with spreads`}>
              <p className="text-xs text-neutral-500">
                Games come in lock-only with the current spread{feed.games[0]?.oddsProvider ? ` (${feed.games[0].oddsProvider})` : ""}. ★ Feature the ones to pick: that also posts ESPN&apos;s over/under.
              </p>
              <ul className="flex flex-col divide-y divide-neutral-200 dark:divide-neutral-800">
                {importable.map((f) => (
                  <li key={f.eventId}>
                    <label className="flex items-center gap-3 py-2 text-sm">
                      <input type="checkbox" name="event" value={f.eventId} defaultChecked className="size-5" />
                      <span className="flex-1">
                        <span className="font-semibold">{f.away} @ {f.home}</span>{" "}
                        <span className="text-neutral-500">
                          {f.homeSpread != null ? favoriteSpread(f.home, f.away, f.homeSpread) : "no spread yet"}
                          {f.total != null && ` · O/U ${f.total}`}
                        </span>
                      </span>
                      <LocalTime iso={f.kickoffAt} className="text-right text-xs text-neutral-500" />
                    </label>
                  </li>
                ))}
              </ul>
            </ActionForm>
          )}
        </section>

        {orderedGames.map((g) => {
          const gameLines = sortLines((lines ?? []).filter((l) => l.game_id === g.id));
          const open = groupByMarket(gameLines.filter((l) => l.status !== "void"));
          const voided = gameLines.filter((l) => l.status === "void");
          const started = new Date(g.kickoff_at).getTime() <= now;
          const f = feed.games.length ? matchFeed(g, feed.games) : undefined;
          const openSpread = gameLines.find((l) => l.type === "spread" && l.side === "home" && l.status === "open");
          const hasTotal = gameLines.some((l) => l.type === "total" && l.status !== "void");
          const spreadMoved = f?.homeSpread != null && openSpread && Number(openSpread.number) !== f.homeSpread;
          return (
            <section key={g.id} className="card flex flex-col gap-3">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="text-lg font-bold">
                  {g.featured && <span className="text-amber-500">★ </span>}
                  {g.away_team} @ {g.home_team}
                  {week.tiebreaker_game_id === g.id && <span className="ml-2 text-xs font-normal text-brand">tiebreaker</span>}
                </h2>
                <LocalTime iso={g.kickoff_at} className="text-right text-xs text-neutral-500" />
              </div>
              {started && <p className="text-xs font-semibold text-amber-400">Kicked off: lines are locked for picking.</p>}
              {f && !started && (f.homeSpread != null || f.total != null) && (
                <p className={`text-xs ${spreadMoved ? "font-semibold text-amber-400" : "text-neutral-500"}`}>
                  ESPN now: {f.homeSpread != null ? favoriteSpread(g.home_team, g.away_team, f.homeSpread) : "no spread"}
                  {f.total != null && ` · O/U ${f.total}`}
                  {spreadMoved && " (moved: use Change below if you want the new number)"}
                </p>
              )}
              {f?.total != null && g.featured && !started && !hasTotal && (
                <ActionForm
                  action={addFeedTotalAction.bind(null, leagueId, g.id, f.total)}
                  submitLabel={`Post total ${f.total} from ESPN`}
                  submitClassName={small}
                  className="flex"
                />
              )}
              {!started && (
                <ActionForm
                  action={setFeaturedAction.bind(null, leagueId, g.id, !g.featured)}
                  submitLabel={g.featured ? "Unfeature (lock only)" : "★ Feature this game"}
                  submitClassName={small}
                  className="flex flex-wrap items-center gap-2"
                >
                  <span className="text-xs text-neutral-500">
                    {g.featured ? "Featured: players pick every line." : "Lock only: spread for the Mortal Lock."}
                  </span>
                </ActionForm>
              )}

              {open.length === 0 && <p className="text-sm text-neutral-500">No markets yet.</p>}
              {open.map((sides) => (
                <div key={sides[0].market_key} className="rounded-lg border border-neutral-200 p-3 dark:border-neutral-800">
                  <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-neutral-500">{marketTitle(sides[0])}</div>
                  <div className="flex flex-wrap gap-x-4 font-medium">
                    {sides.map((l) => (
                      <span key={l.id}>{formatSide(l, g)}</span>
                    ))}
                  </div>
                  {sides[0].status === "open" && !started && (
                    <details className="mt-2 text-sm">
                      <summary className="cursor-pointer text-neutral-500">Change / void</summary>
                      <div className="mt-2 flex flex-col gap-3">
                        <ActionForm
                          action={replaceMarketAction.bind(null, leagueId, anchorLine(sides).id)}
                          submitLabel="Replace"
                          submitClassName={small}
                          className="flex flex-wrap items-center gap-2"
                        >
                          <label className="basis-full text-xs font-medium text-neutral-500">
                            {sides[0].type === "spread"
                              ? `New ${g.home_team} (home) spread, e.g. -4.5`
                              : "New line (applies to over and under)"}
                          </label>
                          <input name="number" inputMode="decimal" required className="input flex-1" />
                        </ActionForm>
                        <ActionForm
                          action={voidMarketAction.bind(null, leagueId, sides[0].id)}
                          submitLabel="Void"
                          submitClassName={`${small} text-red-400`}
                          className="flex flex-wrap items-center gap-2"
                        >
                          <input name="reason" placeholder="Reason (optional)" className="input flex-1" />
                        </ActionForm>
                      </div>
                    </details>
                  )}
                  {sides[0].status === "open" && started && (
                    <ActionForm
                      action={voidMarketAction.bind(null, leagueId, sides[0].id)}
                      submitLabel="Void"
                      submitClassName={`${small} mt-2 text-red-400`}
                      className="flex flex-wrap items-center gap-2"
                    >
                      <input name="reason" placeholder="Reason (optional)" className="input mt-2 flex-1" />
                    </ActionForm>
                  )}
                </div>
              ))}

              {voided.length > 0 && (
                <details className="text-sm text-neutral-500">
                  <summary className="cursor-pointer">Voided ({voided.length})</summary>
                  <ul className="mt-1">
                    {voided.map((l) => (
                      <li key={l.id}>
                        <s>{formatLine(l, g)}</s> · {l.void_reason}
                      </li>
                    ))}
                  </ul>
                </details>
              )}

              {!started && (
                <details>
                  <summary className="cursor-pointer text-sm font-semibold text-brand">+ Add market</summary>
                  <div className="mt-2">
                    <ActionForm action={addMarketAction.bind(null, leagueId, g.id)} submitLabel="Post market">
                      <MarketFields home={g.home_team} away={g.away_team} spreadOnly={!g.featured} />
                    </ActionForm>
                  </div>
                </details>
              )}

              <details>
                <summary className="cursor-pointer text-sm text-neutral-500">Kickoff{isDraft ? " / delete" : ""}</summary>
                <div className="mt-2 flex flex-col gap-3">
                  <ActionForm action={updateKickoffAction.bind(null, leagueId, g.id)} submitLabel="Save kickoff" submitClassName={small}>
                    <KickoffInput defaultIso={g.kickoff_at} />
                    <p className="text-xs text-neutral-500">Changes are logged. Picks lock at the kickoff time saved here.</p>
                  </ActionForm>
                  {isDraft && (
                    <form action={deleteGameAction.bind(null, leagueId, g.id)}>
                      <button className="text-sm text-red-400 underline">Delete game</button>
                    </form>
                  )}
                </div>
              </details>
            </section>
          );
        })}

        <section className="card">
          <h2 className="mb-3 font-semibold">Add game</h2>
          <ActionForm action={addGameAction.bind(null, leagueId, weekId)} submitLabel="Add game">
            <div className="grid grid-cols-2 gap-2">
              <TeamSelect name="away_team" label="Away" />
              <TeamSelect name="home_team" label="Home" />
            </div>
            <label className="text-sm font-medium" htmlFor="ko">Kickoff (your local time)</label>
            <KickoffInput id="ko" />
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="featured" className="size-4" />
              ★ Featured (players pick every line)
            </label>
          </ActionForm>
        </section>
      </main>
    </>
  );
}

function TeamSelect({ name, label }: { name: string; label: string }) {
  return (
    <label className="flex flex-col gap-1 text-sm font-medium">
      {label}
      <select name={name} required defaultValue="" className="input">
        <option value="" disabled>Team…</option>
        {Object.entries(NFL_TEAMS).map(([abbr, city]) => (
          <option key={abbr} value={abbr}>{abbr} · {city}</option>
        ))}
      </select>
    </label>
  );
}

/** The side a replacement number is entered for: home (spreads) or over (totals/props). */
function anchorLine(sides: Line[]): Line {
  return sides.find((l) => l.side === "home" || l.side === "over") ?? sides[0];
}

/** Groups the two sides of each market together, in posting order. */
function groupByMarket(lines: Line[]): Line[][] {
  const map = new Map<string, Line[]>();
  for (const l of lines) {
    const key = l.market_key; // only one non-void set per market can exist
    map.set(key, [...(map.get(key) ?? []), l]);
  }
  return [...map.values()];
}
