import { describe, expect, it } from "vitest";
import { gradeLine, gradeOverUnder, gradeSpread } from "./grade";
import { hitRate, scorePick, tallyPicks } from "./score";
import { weeklyResults } from "./weekly";
import { seasonStandings } from "./standings";
import type { ScoredPick } from "./types";

const g = (r: "win" | "loss" | "push", isLock = false, userId = "a"): ScoredPick => ({ userId, isLock, lineStatus: "graded", result: r });
const v = (isLock = false, userId = "a"): ScoredPick => ({ userId, isLock, lineStatus: "void", result: null });
const pending = (isLock = false, userId = "a"): ScoredPick => ({ userId, isLock, lineStatus: "open", result: null });

describe("gradeSpread / spread lines", () => {
  // KC 27, BUF 24 (KC by 3)
  const game = { homeScore: 27, awayScore: 24 };
  it("favorite covers / fails to cover on half points", () => {
    expect(gradeLine({ type: "spread", side: "home", number: -2.5 }, game)).toBe("win");
    expect(gradeLine({ type: "spread", side: "home", number: -3.5 }, game)).toBe("loss");
    expect(gradeLine({ type: "spread", side: "away", number: 3.5 }, game)).toBe("win");
    expect(gradeLine({ type: "spread", side: "away", number: 2.5 }, game)).toBe("loss");
  });
  it("whole-number spread lands exactly: push for both sides", () => {
    expect(gradeLine({ type: "spread", side: "home", number: -3 }, game)).toBe("push");
    expect(gradeLine({ type: "spread", side: "away", number: 3 }, game)).toBe("push");
  });
  it("pick'em (0) and underdog winning outright", () => {
    expect(gradeSpread(20, 20, 0)).toBe("push");
    expect(gradeLine({ type: "spread", side: "away", number: 6.5 }, { homeScore: 17, awayScore: 21 })).toBe("win");
  });
  it("returns null until scores exist", () => {
    expect(gradeLine({ type: "spread", side: "home", number: -3 }, { homeScore: null, awayScore: 10 })).toBeNull();
  });
});

describe("totals and props", () => {
  it("total over/under/push", () => {
    expect(gradeLine({ type: "total", side: "over", number: 47.5 }, { homeScore: 27, awayScore: 24 })).toBe("win"); // 51
    expect(gradeLine({ type: "total", side: "under", number: 47.5 }, { homeScore: 27, awayScore: 24 })).toBe("loss");
    expect(gradeLine({ type: "total", side: "over", number: 51 }, { homeScore: 27, awayScore: 24 })).toBe("push");
    expect(gradeLine({ type: "total", side: "under", number: 51 }, { homeScore: 27, awayScore: 24 })).toBe("push");
  });
  it("prop graded on actual stat; null without it", () => {
    expect(gradeLine({ type: "player_prop", side: "over", number: 275.5 }, { actualValue: 276 })).toBe("win");
    expect(gradeLine({ type: "player_prop", side: "under", number: 275.5 }, { actualValue: 276 })).toBe("loss");
    expect(gradeLine({ type: "player_prop", side: "over", number: 64 }, { actualValue: 64 })).toBe("push");
    expect(gradeLine({ type: "player_prop", side: "over", number: 64 }, { homeScore: 30, awayScore: 3 })).toBeNull();
  });
  it("numeric strings from the database are handled", () => {
    expect(gradeOverUnder(48, Number("47.5"), "over")).toBe("win");
    expect(gradeLine({ type: "total", side: "over", number: "47.5" as unknown as number }, { homeScore: 24, awayScore: 24 })).toBe("win");
  });
});

describe("scorePick", () => {
  it("regular picks: +1 / 0", () => {
    expect(scorePick(g("win"))).toBe(1);
    expect(scorePick(g("loss"))).toBe(0);
  });
  it("Mortal Lock: +2 / -1", () => {
    expect(scorePick(g("win", true))).toBe(2);
    expect(scorePick(g("loss", true))).toBe(-1);
  });
  it("push = 0 with no penalty, even as the lock", () => {
    expect(scorePick(g("push"))).toBe(0);
    expect(scorePick(g("push", true))).toBe(0);
  });
  it("void = 0 with no penalty, even as the lock", () => {
    expect(scorePick(v())).toBe(0);
    expect(scorePick(v(true))).toBe(0);
  });
  it("undecided picks score null", () => {
    expect(scorePick(pending())).toBeNull();
    expect(scorePick({ isLock: false, lineStatus: "needs_review", result: null })).toBeNull();
  });
});

describe("tallyPicks / hitRate", () => {
  it("counts a mixed card", () => {
    const t = tallyPicks([g("win", true), g("win"), g("loss"), g("push"), v(), pending()]);
    expect(t).toMatchObject({ points: 3, wins: 2, losses: 1, pushes: 1, voids: 1, pending: 1, lock: "win" });
    expect(hitRate(t)).toBeCloseTo(2 / 3);
  });
  it("the lock is an extra pick: same side as a regular pick scores both (+1 and +2)", () => {
    expect(tallyPicks([g("win"), g("win", true)])).toMatchObject({ points: 3, wins: 2, lock: "win" });
    expect(tallyPicks([g("loss"), g("loss", true)])).toMatchObject({ points: -1, losses: 2, lock: "loss" });
  });
  it("lock loss drags the total negative", () => {
    expect(tallyPicks([g("loss", true), g("loss")]).points).toBe(-1);
  });
  it("hit rate ignores pushes and voids; null with nothing decided", () => {
    expect(hitRate(tallyPicks([g("push"), v()]))).toBeNull();
  });
});

describe("weeklyResults tiebreaker", () => {
  const members = [
    { userId: "a", name: "Ann" },
    { userId: "b", name: "Bob" },
    { userId: "c", name: "Cy" },
  ];
  it("highest points wins outright", () => {
    const r = weeklyResults(members, [g("win", false, "a"), g("win", false, "a"), g("win", false, "b"), g("loss", false, "c")], [], 45);
    expect(r.winners).toEqual(["a"]);
  });
  it("tie broken by closest guess to actual total", () => {
    const picks = [g("win", false, "a"), g("win", false, "b"), g("loss", false, "c")];
    const r = weeklyResults(members, picks, [{ userId: "a", total: 40 }, { userId: "b", total: 48 }], 47);
    expect(r.winners).toEqual(["b"]);
    expect(r.rows[0].userId).toBe("b");
  });
  it("guess over or under counts the same (absolute distance); equal distance = shared win", () => {
    const picks = [g("win", false, "a"), g("win", false, "b")];
    const r = weeklyResults(members, picks, [{ userId: "a", total: 44 }, { userId: "b", total: 50 }], 47);
    expect(r.winners.sort()).toEqual(["a", "b"]);
    expect(r.rows[0].rank).toBe(1);
    expect(r.rows[1].rank).toBe(1);
  });
  it("no guess loses the tiebreak", () => {
    const picks = [g("win", false, "a"), g("win", false, "b")];
    const r = weeklyResults(members, picks, [{ userId: "b", total: 99 }], 47);
    expect(r.winners).toEqual(["b"]);
  });
  it("tied and neither guessed: shared win", () => {
    const r = weeklyResults(members, [g("win", false, "a"), g("win", false, "b")], [], 47);
    expect(r.winners.sort()).toEqual(["a", "b"]);
  });
  it("no winner until decided (pending pick or unknown tiebreaker total)", () => {
    expect(weeklyResults(members, [g("win", false, "a"), pending(false, "b")], [], 47).winners).toEqual([]);
    expect(weeklyResults(members, [g("win", false, "a")], [], null).decided).toBe(false);
  });
  it("players with no picks can't win, even if everyone else scored 0 or less", () => {
    const r = weeklyResults(members, [g("loss", true, "a")], [], 47);
    expect(r.winners).toEqual(["a"]);
    expect(r.rows.at(-1)!.points).toBe(0);
  });
  it("lock push and void never cost points in the weekly total", () => {
    const r = weeklyResults(members, [g("push", true, "a"), g("win", false, "a"), v(true, "b"), g("win", false, "b")], [], 40);
    expect(r.rows.find((x) => x.userId === "a")!.points).toBe(1);
    expect(r.rows.find((x) => x.userId === "b")!.points).toBe(1);
  });
});

describe("seasonStandings", () => {
  it("sums points, weekly wins (shared counts for each), hit rate, lock record", () => {
    const members = [
      { userId: "a", name: "Ann" },
      { userId: "b", name: "Bob" },
    ];
    const s = seasonStandings(members, [
      { weekId: "w1", picks: [g("win", true, "a"), g("loss", false, "a"), g("win", false, "b")], guesses: [], tiebreakerActualTotal: 40 },
      { weekId: "w2", picks: [g("win", false, "a"), g("win", false, "b"), g("push", true, "b")], guesses: [], tiebreakerActualTotal: 40 },
    ]);
    const a = s.rows.find((r) => r.userId === "a")!;
    const b = s.rows.find((r) => r.userId === "b")!;
    expect(a).toMatchObject({ points: 3, weeklyWins: 2, wins: 2, losses: 1, lockWins: 1 });
    expect(b).toMatchObject({ points: 2, weeklyWins: 1, wins: 2, losses: 0, lockPushes: 1 });
    expect(a.hitRate).toBeCloseTo(2 / 3);
    expect(s.rows[0].userId).toBe("a");
  });
});
