import { PROP_STATS } from "@/lib/nfl";

type LineLike = {
  type: "spread" | "total" | "player_prop";
  side: "home" | "away" | "over" | "under";
  number: number;
  player_name: string | null;
  stat_key: string | null;
  stat_label: string | null;
};
type GameLike = { home_team: string; away_team: string };

export function signed(n: number): string {
  if (n === 0) return "PK";
  return n > 0 ? `+${n}` : `${n}`;
}

/** "KC -3.5", "Over 47.5", "P. Mahomes over 275.5 pass yds" */
export function formatLine(line: LineLike, game: GameLike): string {
  const n = Number(line.number);
  if (line.type === "spread") {
    const team = line.side === "home" ? game.home_team : game.away_team;
    return `${team} ${signed(n)}`;
  }
  const ou = line.side === "over" ? "Over" : "Under";
  if (line.type === "total") return `${ou} ${n}`;
  const stat = PROP_STATS.find((s) => s.key === line.stat_key)?.short ?? line.stat_label ?? line.stat_key;
  return `${line.player_name} ${ou.toLowerCase()} ${n} ${stat}`;
}

/** Short label for a pick button under a market heading: "KC -3.5", "Over 47.5". */
export function formatSide(line: LineLike, game: GameLike): string {
  if (line.type === "spread") return formatLine(line, game);
  return `${line.side === "over" ? "Over" : "Under"} ${Number(line.number)}`;
}

/** Spread as people say it, from the favorite's side: "MIN -4.5", or "PK". */
export function favoriteSpread(home: string, away: string, homeSpread: number): string {
  if (homeSpread === 0) return "PK";
  return homeSpread < 0 ? `${home} ${signed(homeSpread)}` : `${away} ${signed(-homeSpread)}`;
}

export function marketTitle(line: LineLike): string {
  if (line.type === "spread") return "Spread";
  if (line.type === "total") return "Total";
  const stat = PROP_STATS.find((s) => s.key === line.stat_key)?.label ?? line.stat_label ?? line.stat_key;
  return `${line.player_name} · ${stat}`;
}

const TYPE_ORDER = { spread: 0, total: 1, player_prop: 2 } as const;
const SIDE_ORDER = { away: 0, home: 1, over: 0, under: 1 } as const;

/** Stable display order: spread, total, props (by posting time); away before home, over before under. */
export function sortLines<T extends LineLike & { created_at: string }>(lines: T[]): T[] {
  return [...lines].sort(
    (a, b) =>
      TYPE_ORDER[a.type] - TYPE_ORDER[b.type] ||
      a.created_at.localeCompare(b.created_at) ||
      SIDE_ORDER[a.side] - SIDE_ORDER[b.side],
  );
}

const PLAYOFF_ROUNDS: Record<number, string> = { 19: "Wild Card", 20: "Divisional", 21: "Conference Championship", 22: "Super Bowl" };

/** "Week 14", or the playoff round's name for weeks 19+. */
export function weekLabel(weekNumber: number): string {
  return PLAYOFF_ROUNDS[weekNumber] ?? `Week ${weekNumber}`;
}
