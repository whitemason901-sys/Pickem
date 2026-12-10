import { describe, expect, it } from "vitest";
import { lastGameOfWeek } from "./tiebreaker";

const g = (id: string, kickoff_at: string, status = "scheduled") => ({ id, kickoff_at, status });

describe("tiebreaker game", () => {
  it("is Monday night", () => {
    const games = [g("tnf", "2026-12-18T01:15:00Z"), g("sun", "2026-12-20T18:00:00Z"), g("snf", "2026-12-21T01:20:00Z"), g("mnf", "2026-12-22T01:15:00Z")];
    expect(lastGameOfWeek(games)?.id).toBe("mnf");
  });
  it("is the late game of a Monday doubleheader", () => {
    expect(lastGameOfWeek([g("mnf1", "2026-12-22T00:00:00Z"), g("mnf2", "2026-12-22T03:00:00Z")])?.id).toBe("mnf2");
  });
  it("is the last game when there is no Monday game (Week 18, playoffs)", () => {
    expect(lastGameOfWeek([g("sat", "2027-01-09T21:30:00Z"), g("snf", "2027-01-11T01:20:00Z")])?.id).toBe("snf");
  });
  it("skips postponed and canceled games", () => {
    expect(lastGameOfWeek([g("sun", "2026-12-20T18:00:00Z"), g("mnf", "2026-12-22T01:15:00Z", "postponed")])?.id).toBe("sun");
  });
  it("picks one deterministically when two share a kickoff, and nothing for no games", () => {
    expect(lastGameOfWeek([g("a", "2026-12-22T01:15:00Z"), g("b", "2026-12-22T01:15:00Z")])?.id).toBe("b");
    expect(lastGameOfWeek([])).toBeUndefined();
  });
});
