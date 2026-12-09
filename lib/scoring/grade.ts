import type { GradableLine, Result } from "./types";

function compare(value: number, line: number): Result {
  if (value > line) return "win";
  if (value < line) return "loss";
  return "push";
}

/** Spread from the picked side's view: side score + number vs opponent score. */
export function gradeSpread(sideScore: number, oppScore: number, number: number): Result {
  return compare(sideScore + number, oppScore);
}

/** Over/under on a total or a player stat. */
export function gradeOverUnder(actual: number, number: number, side: "over" | "under"): Result {
  const r = compare(actual, number);
  if (r === "push") return "push";
  const overWins = r === "win";
  return (side === "over") === overWins ? "win" : "loss";
}

/**
 * Grades one line. Game lines need the final score; props need the player's actual stat.
 * Returns null when the input needed isn't there yet.
 */
export function gradeLine(
  line: GradableLine,
  input: { homeScore?: number | null; awayScore?: number | null; actualValue?: number | null },
): Result | null {
  const { homeScore, awayScore, actualValue } = input;
  const n = Number(line.number);
  switch (line.type) {
    case "spread": {
      if (homeScore == null || awayScore == null) return null;
      if (line.side === "home") return gradeSpread(homeScore, awayScore, n);
      if (line.side === "away") return gradeSpread(awayScore, homeScore, n);
      throw new Error(`Spread line can't have side ${line.side}`);
    }
    case "total": {
      if (homeScore == null || awayScore == null) return null;
      if (line.side !== "over" && line.side !== "under") throw new Error(`Total line can't have side ${line.side}`);
      return gradeOverUnder(homeScore + awayScore, n, line.side);
    }
    case "player_prop": {
      if (actualValue == null) return null;
      if (line.side !== "over" && line.side !== "under") throw new Error(`Prop line can't have side ${line.side}`);
      return gradeOverUnder(actualValue, n, line.side);
    }
  }
}
