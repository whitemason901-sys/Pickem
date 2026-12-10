import { describe, expect, it } from "vitest";
import { feedGrades, type FeedLine } from "./grades";
import { parseBoxScore } from "./espn";

const line = (id: string, over: Partial<FeedLine>): FeedLine => ({
  id, type: "spread", side: "home", number: -3.5, status: "open", grade_source: null, player_name: null, stat_key: null, ...over,
});
const box = parseBoxScore({
  boxscore: { players: [{ statistics: [{ name: "passing", keys: ["passingYards"], athletes: [{ athlete: { displayName: "Patrick Mahomes" }, stats: ["315"] }] }] }] },
});

describe("feedGrades", () => {
  const lines: FeedLine[] = [
    line("h", { side: "home", number: -3.5 }),
    line("a", { side: "away", number: 3.5 }),
    line("o", { type: "total", side: "over", number: 43.5 }),
    line("pm", { type: "player_prop", side: "over", number: 299.5, player_name: "Patrick Mahomes", stat_key: "passing_yds" }),
    line("x", { type: "player_prop", side: "over", number: 40.5, player_name: "Nobody Real", stat_key: "receiving_yds" }),
    line("ov", { type: "total", side: "under", number: 43.5, grade_source: "override", status: "graded" }),
    line("v", { side: "home", number: -7, status: "void" }),
  ];
  it("grades spreads, totals and props from the feed; reports props it can't match", () => {
    const { grades, unmatched } = feedGrades(lines, { home: 27, away: 24 }, box);
    expect(Object.fromEntries(grades.map((g) => [g.line_id, g.result]))).toEqual({ h: "loss", a: "win", o: "win", pm: "win" });
    expect(grades.find((g) => g.line_id === "pm")?.actual_value).toBe(315);
    expect(unmatched).toEqual(["Nobody Real"]);
  });
  it("skips lines already graded (re-running changes nothing)", () => {
    const done = lines.map((l) => (l.id === "h" ? { ...l, status: "graded" as const, grade_source: "api" as const } : l));
    expect(feedGrades(done, { home: 27, away: 24 }, box).grades.map((g) => g.line_id)).not.toContain("h");
  });
  it("never touches overrides or void lines", () => {
    const ids = feedGrades(lines, { home: 27, away: 24 }, box).grades.map((g) => g.line_id);
    expect(ids).not.toContain("ov");
    expect(ids).not.toContain("v");
  });
  it("without a box score, props wait and nothing is reported missing", () => {
    const r = feedGrades(lines, { home: 27, away: 24 }, null);
    expect(r.grades.map((g) => g.line_id)).toEqual(["h", "a", "o"]);
    expect(r.unmatched).toEqual([]);
  });
});
