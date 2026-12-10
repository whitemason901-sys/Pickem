import "server-only";
import { feedWeekParams, parseBoxScore, parseCalendar, parseScoreboard, type BoxScore, type FeedGame, type FeedWeek } from "./espn";

const BASE = "https://site.api.espn.com/apis/site/v2/sports/football/nfl";

async function getJson(url: string, revalidate: number): Promise<unknown> {
  const res = await fetch(url, { next: { revalidate }, signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`ESPN feed returned ${res.status}`);
  return res.json();
}

/** The week's NFL slate with odds and (for finished games) final scores. Cached 2 minutes. */
export async function fetchSlate(season: number, weekNumber: number): Promise<FeedGame[]> {
  const p = feedWeekParams(season, weekNumber);
  const json = await getJson(`${BASE}/scoreboard?dates=${p.dates}&seasontype=${p.seasontype}&week=${p.week}`, 120);
  return parseScoreboard(json);
}

/** This NFL season's calendar of weeks. Cached 6 hours. */
export async function fetchCalendar(): Promise<FeedWeek[]> {
  return parseCalendar(await getJson(`${BASE}/scoreboard`, 21600));
}

/** Box score for one finished game. Cached 10 minutes. */
export async function fetchBoxScore(eventId: string): Promise<BoxScore> {
  const json = await getJson(`${BASE}/summary?event=${encodeURIComponent(eventId)}`, 600);
  return parseBoxScore(json);
}

/** Like fetchSlate, but never throws: the feed is a convenience, manual entry always works. */
export async function trySlate(season: number, weekNumber: number): Promise<{ games: FeedGame[]; error: string | null }> {
  try {
    return { games: await fetchSlate(season, weekNumber), error: null };
  } catch (e) {
    return { games: [], error: e instanceof Error ? e.message : "ESPN feed unavailable" };
  }
}

/** Matches one of our games to the feed: by ESPN event id, else by the two teams. */
export function matchFeed<G extends { external_id: string | null; home_team: string; away_team: string }>(game: G, feed: FeedGame[]): FeedGame | undefined {
  return (
    (game.external_id ? feed.find((f) => f.eventId === game.external_id) : undefined) ??
    feed.find((f) => f.home === game.home_team && f.away === game.away_team)
  );
}
