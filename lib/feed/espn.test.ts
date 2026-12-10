import { describe, expect, it } from "vitest";
import { feedWeekParams, normalizeName, parseBoxScore, parseCalendar, parseScoreboard, propActual, weeksToPrepare } from "./espn";

const team = (abbreviation: string) => ({ abbreviation });
const event = (id: string, home: string, away: string, odds: object | null, status = { completed: false }, scores = ["0", "0"]) => ({
  id,
  date: "2026-12-13T18:00Z",
  status: { type: status },
  competitions: [
    {
      competitors: [
        { homeAway: "home", team: team(home), score: scores[0] },
        { homeAway: "away", team: team(away), score: scores[1] },
      ],
      odds: odds ? [odds] : [],
    },
  ],
});

describe("parseScoreboard", () => {
  it("home spread from the feed, signs checked against details", () => {
    const [g1, g2] = parseScoreboard({
      events: [
        event("1", "CIN", "KC", { details: "KC -2.5", spread: 2.5, overUnder: 47.5, provider: { name: "DraftKings" } }),
        event("2", "CLE", "ATL", { details: "CLE -3", spread: -3.0, overUnder: 35.5 }),
      ],
    });
    expect(g1).toMatchObject({ eventId: "1", home: "CIN", away: "KC", homeSpread: 2.5, total: 47.5, oddsProvider: "DraftKings", kickoffAt: "2026-12-13T18:00:00.000Z" });
    expect(g2).toMatchObject({ home: "CLE", homeSpread: -3, total: 35.5 });
  });
  it("maps ESPN team codes (WSH -> WAS) and skips unknown teams", () => {
    const games = parseScoreboard({ events: [event("1", "WSH", "NYG", null), event("2", "AFC", "NFC", null)] });
    expect(games.map((g) => g.home)).toEqual(["WAS"]);
    expect(games[0].homeSpread).toBeNull();
  });
  it("pick'em and odd numbers", () => {
    const [g] = parseScoreboard({ events: [event("1", "KC", "BUF", { details: "EVEN", spread: 0, overUnder: 44.25 })] });
    expect(g.homeSpread).toBe(0);
    expect(g.total).toBeNull(); // not a half point: ignored rather than guessed
  });
  it("scores only once the game is final", () => {
    const [live, done] = parseScoreboard({
      events: [event("1", "KC", "BUF", null, { completed: false }, ["14", "10"]), event("2", "LAR", "KC", null, { completed: true }, ["10", "17"])],
    });
    expect(live).toMatchObject({ completed: false, homeScore: null });
    expect(done).toMatchObject({ completed: true, homeScore: 10, awayScore: 17 });
  });
  it("survives garbage", () => {
    expect(parseScoreboard(null)).toEqual([]);
    expect(parseScoreboard({ events: [{}] })).toEqual([]);
  });
});

describe("feedWeekParams", () => {
  it("regular season vs playoffs", () => {
    expect(feedWeekParams(2026, 14)).toEqual({ dates: 2026, seasontype: 2, week: 14 });
    expect(feedWeekParams(2026, 19)).toEqual({ dates: 2026, seasontype: 3, week: 1 });
  });
});

describe("box score props", () => {
  const box = parseBoxScore({
    boxscore: {
      players: [
        {
          statistics: [
            { name: "passing", keys: ["completions/passingAttempts", "passingYards"], athletes: [{ athlete: { displayName: "Patrick Mahomes" }, stats: ["28/43", "315"] }] },
            {
              name: "rushing",
              keys: ["rushingAttempts", "rushingYards"],
              athletes: [
                { athlete: { displayName: "Kenneth Walker III" }, stats: ["20", "60"] },
                { athlete: { displayName: "Patrick Mahomes" }, stats: ["5", "26"] },
              ],
            },
            { name: "receiving", keys: ["receptions", "receivingYards"], athletes: [{ athlete: { displayName: "A.J. Brown" }, stats: ["4", "-3"] }] },
          ],
        },
      ],
    },
  });
  it("reads yards by stat", () => {
    expect(propActual(box, "Patrick Mahomes", "passing_yds")).toBe(315);
    expect(propActual(box, "patrick  mahomes", "rushing_yds")).toBe(26);
    expect(propActual(box, "AJ Brown", "receiving_yds")).toBe(-3);
  });
  it("suffixes and punctuation don't break matching", () => {
    expect(propActual(box, "Kenneth Walker", "rushing_yds")).toBe(60);
    expect(normalizeName("Amon-Ra St. Brown")).toBe("amon-ra st brown");
  });
  it("played but no row in that category = 0; not in box score = unknown", () => {
    expect(propActual(box, "Kenneth Walker III", "receiving_yds")).toBe(0);
    expect(propActual(box, "Travis Kelce", "receiving_yds")).toBeNull();
  });
});

describe("season calendar", () => {
  const json = {
    season: { year: 2026, type: 2 },
    leagues: [
      {
        calendar: [
          { label: "Preseason", value: "1", entries: [{ label: "Preseason Week 1", value: "2", startDate: "2026-08-13T07:00Z", endDate: "2026-08-20T06:59Z" }] },
          {
            label: "Regular Season",
            value: "2",
            entries: [
              { label: "Week 14", value: "14", startDate: "2026-12-09T08:00Z", endDate: "2026-12-16T07:59Z" },
              { label: "Week 15", value: "15", startDate: "2026-12-16T08:00Z", endDate: "2026-12-23T07:59Z" },
              { label: "Week 16", value: "16", startDate: "2026-12-23T08:00Z", endDate: "2026-12-30T07:59Z" },
            ],
          },
          { label: "Postseason", value: "3", entries: [{ label: "Wild Card", value: "1", startDate: "2027-01-13T08:00Z", endDate: "2027-01-20T07:59Z" }] },
          { label: "Off Season", value: "4", entries: [] },
        ],
      },
    ],
  };

  it("keeps regular season and playoffs, numbering playoffs 19+", () => {
    expect(parseCalendar(json).map((w) => w.weekNumber)).toEqual([14, 15, 16, 19]);
  });

  it("prepares this week and next, not further out", () => {
    const cal = parseCalendar(json);
    expect(weeksToPrepare(cal, new Date("2026-12-10T12:00Z")).map((w) => w.weekNumber)).toEqual([14, 15]);
    expect(weeksToPrepare(cal, new Date("2026-12-16T09:00Z")).map((w) => w.weekNumber)).toEqual([15, 16]);
  });

  it("returns nothing for a bad response", () => {
    expect(parseCalendar({})).toEqual([]);
  });
});
