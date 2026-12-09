export const NFL_TEAMS: Record<string, string> = {
  ARI: "Arizona", ATL: "Atlanta", BAL: "Baltimore", BUF: "Buffalo", CAR: "Carolina", CHI: "Chicago",
  CIN: "Cincinnati", CLE: "Cleveland", DAL: "Dallas", DEN: "Denver", DET: "Detroit", GB: "Green Bay",
  HOU: "Houston", IND: "Indianapolis", JAX: "Jacksonville", KC: "Kansas City", LAC: "LA Chargers",
  LAR: "LA Rams", LV: "Las Vegas", MIA: "Miami", MIN: "Minnesota", NE: "New England", NO: "New Orleans",
  NYG: "NY Giants", NYJ: "NY Jets", PHI: "Philadelphia", PIT: "Pittsburgh", SEA: "Seattle", SF: "San Francisco",
  TB: "Tampa Bay", TEN: "Tennessee", WAS: "Washington",
};

/** Prop markets allowed for manual entry (anytime TD deliberately excluded). */
export const PROP_STATS = [
  { key: "passing_yds", label: "Passing yards", short: "pass yds" },
  { key: "rushing_yds", label: "Rushing yards", short: "rush yds" },
  { key: "receiving_yds", label: "Receiving yards", short: "rec yds" },
] as const;

/** NFL seasons run Sept–Feb; Jan/Feb games belong to the previous year's season. */
export function currentSeason(now = new Date()): number {
  return now.getUTCMonth() < 6 ? now.getUTCFullYear() - 1 : now.getUTCFullYear();
}
