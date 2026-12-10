/**
 * ESPN's public NFL feed (site.api.espn.com). Unofficial and undocumented: it can change
 * without notice, so everything here is defensive and every caller falls back to manual entry.
 * Pure parsing only (no fetching) so it can be unit tested with saved responses.
 */
import { NFL_TEAMS } from "../nfl";

export type FeedGame = {
  eventId: string;
  kickoffAt: string; // ISO UTC
  home: string; // our team code
  away: string;
  homeSpread: number | null; // e.g. -3.5 = home favored by 3.5
  total: number | null;
  oddsProvider: string | null;
  completed: boolean;
  homeScore: number | null; // only when completed
  awayScore: number | null;
};

export type BoxScore = {
  /** Normalized player name -> stats. A player listed anywhere in the box score played. */
  players: Map<string, { passing_yds: number; rushing_yds: number; receiving_yds: number }>;
};

const TEAM_ALIASES: Record<string, string> = { WSH: "WAS", LA: "LAR", JAC: "JAX" };

export function teamCode(espnAbbr: string): string | null {
  const code = TEAM_ALIASES[espnAbbr] ?? espnAbbr;
  return code in NFL_TEAMS ? code : null;
}

/** Our week numbers 1-18 are the regular season; 19+ are playoff rounds (ESPN season type 3). */
export function feedWeekParams(season: number, weekNumber: number) {
  return weekNumber <= 18
    ? { dates: season, seasontype: 2, week: weekNumber }
    : { dates: season, seasontype: 3, week: weekNumber - 18 };
}

export type FeedWeek = { season: number; weekNumber: number; label: string; start: string; end: string };

/**
 * The season calendar from any scoreboard response: regular season weeks 1-18 and the playoff
 * rounds as 19+ (matching feedWeekParams). Preseason and off-season are left out.
 */
export function parseCalendar(json: Json): FeedWeek[] {
  const season = Number(json?.season?.year);
  if (!Number.isInteger(season)) return [];
  const out: FeedWeek[] = [];
  for (const part of json?.leagues?.[0]?.calendar ?? []) {
    const type = Number(part?.value);
    if (type !== 2 && type !== 3) continue;
    for (const e of part?.entries ?? []) {
      const n = Number(e?.value);
      if (!Number.isInteger(n) || n < 1 || !e?.startDate || !e?.endDate) continue;
      out.push({ season, weekNumber: type === 2 ? n : n + 18, label: String(e.label ?? ""), start: e.startDate, end: e.endDate });
    }
  }
  return out.sort((a, b) => a.weekNumber - b.weekNumber);
}

/** Weeks to have ready: the one being played now and any starting within `aheadDays`. */
export function weeksToPrepare(calendar: FeedWeek[], now: Date, aheadDays = 8): FeedWeek[] {
  const t = now.getTime();
  return calendar.filter((w) => new Date(w.end).getTime() > t && new Date(w.start).getTime() <= t + aheadDays * 86_400_000);
}

const num = (v: unknown): number | null => {
  const n = typeof v === "string" ? Number(v.replace(/[^\d.-]/g, "")) : typeof v === "number" ? v : NaN;
  return Number.isFinite(n) ? n : null;
};

/** Spreads and totals we accept: half-point steps, sane range. Anything else is dropped. */
const halfPoint = (n: number | null, max: number) => (n != null && Math.abs(n) <= max && n * 2 === Math.round(n * 2) ? n : null);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Json = any;

export function parseScoreboard(json: Json): FeedGame[] {
  const out: FeedGame[] = [];
  for (const e of json?.events ?? []) {
    const c = e?.competitions?.[0];
    const home = c?.competitors?.find((x: Json) => x.homeAway === "home");
    const away = c?.competitors?.find((x: Json) => x.homeAway === "away");
    const h = teamCode(home?.team?.abbreviation ?? "");
    const a = teamCode(away?.team?.abbreviation ?? "");
    if (!e?.id || !e?.date || !h || !a) continue;

    const odds = c?.odds?.[0];
    let homeSpread = halfPoint(num(odds?.spread), 40);
    // Cross-check the sign against "details" ("KC -2.5"): the spread field is the home number.
    const det = typeof odds?.details === "string" ? odds.details.trim().split(/\s+/) : [];
    if (homeSpread != null && det.length === 2) {
      const fav = teamCode(det[0]);
      const favNum = num(det[1]);
      if (fav === h && favNum != null) homeSpread = favNum;
      else if (fav === a && favNum != null) homeSpread = -favNum;
    }
    if (homeSpread != null && Object.is(homeSpread, -0)) homeSpread = 0;

    const completed = e?.status?.type?.completed === true;
    out.push({
      eventId: String(e.id),
      kickoffAt: new Date(e.date).toISOString(),
      home: h,
      away: a,
      homeSpread,
      total: halfPoint(num(odds?.overUnder), 100),
      oddsProvider: odds?.provider?.name ?? null,
      completed,
      homeScore: completed ? num(home?.score) : null,
      awayScore: completed ? num(away?.score) : null,
    });
  }
  return out.sort((x, y) => x.kickoffAt.localeCompare(y.kickoffAt) || x.home.localeCompare(y.home));
}

/** "Kenneth Walker III" -> "kenneth walker"; "A.J. Brown" -> "aj brown". */
export function normalizeName(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[.'’]/g, "")
    .replace(/[^a-z\s-]/g, " ")
    .replace(/\b(jr|sr|ii|iii|iv|v)\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const STAT_KEYS = { passing: ["passingYards", "passing_yds"], rushing: ["rushingYards", "rushing_yds"], receiving: ["receivingYards", "receiving_yds"] } as const;

export function parseBoxScore(json: Json): BoxScore {
  const players: BoxScore["players"] = new Map();
  for (const team of json?.boxscore?.players ?? []) {
    for (const cat of team?.statistics ?? []) {
      const keys: string[] = cat?.keys ?? [];
      for (const a of cat?.athletes ?? []) {
        const name = a?.athlete?.displayName;
        if (!name) continue;
        const key = normalizeName(name);
        const row = players.get(key) ?? { passing_yds: 0, rushing_yds: 0, receiving_yds: 0 };
        const spec = STAT_KEYS[cat?.name as keyof typeof STAT_KEYS];
        if (spec) {
          const i = keys.indexOf(spec[0]);
          const v = i >= 0 ? num(a?.stats?.[i]) : null;
          if (v != null) row[spec[1]] = v;
        }
        players.set(key, row);
      }
    }
  }
  return { players };
}

/**
 * Actual value for a prop from the box score.
 * Found in the box score but no row in that stat category = played, 0 yards.
 * Not in the box score at all = unknown (didn't play, or name doesn't match): leave it to the commissioner.
 */
export function propActual(box: BoxScore, playerName: string, statKey: string): number | null {
  const p = box.players.get(normalizeName(playerName));
  if (!p) return null;
  if (statKey === "passing_yds" || statKey === "rushing_yds" || statKey === "receiving_yds") return p[statKey];
  return null;
}
