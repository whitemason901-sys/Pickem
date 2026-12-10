import { describe, expect, it } from "vitest";
import { joinNames, minutesUntil, nudgeText, reminderMessage, slotLabel, untilText } from "./messages";

// 2026 season, Eastern Standard Time (UTC-5).
const TNF = "2026-12-18T01:15:00Z"; // Thu Dec 17, 8:15 PM ET
const SUN_EARLY = "2026-12-20T18:00:00Z"; // Sun 1:00 PM ET
const SUN_LATE = "2026-12-20T21:25:00Z"; // Sun 4:25 PM ET
const SNF = "2026-12-21T01:20:00Z"; // Sun 8:20 PM ET
const MNF = "2026-12-22T01:15:00Z"; // Mon 8:15 PM ET
const LONDON = "2026-10-11T13:30:00Z"; // Sun 9:30 AM ET (EDT)
const SAT = "2026-12-19T21:30:00Z"; // Sat 4:30 PM ET

describe("slot labels", () => {
  it("names the standard windows in Eastern time", () => {
    expect([TNF, SUN_EARLY, SUN_LATE, SNF, MNF, LONDON, SAT].map(slotLabel)).toEqual([
      "TNF",
      "Sunday's early games",
      "Sunday's late games",
      "SNF",
      "MNF",
      "The early international game",
      "Saturday's games",
    ]);
  });
});

describe("time until kickoff", () => {
  it("rounds up minutes and never shows zero", () => {
    expect(minutesUntil(TNF, new Date("2026-12-18T00:30:01Z"))).toBe(45);
    expect(minutesUntil(TNF, new Date("2026-12-18T01:15:00Z"))).toBe(1);
  });
  it("switches to hours at 60 minutes", () => {
    expect([45, 59, 60, 89, 90, 170, 180].map(untilText)).toEqual(["45 min", "59 min", "1 hr", "1 hr", "2 hrs", "3 hrs", "3 hrs"]);
  });
  it("switches to days from 48 hours out", () => {
    expect([47 * 60, 48 * 60, 178 * 60].map(untilText)).toEqual(["47 hrs", "2 days", "7 days"]);
  });
});

describe("reminder wording", () => {
  it("heads-up names the slot", () => {
    expect(reminderMessage("heads_up", TNF, 4, new Date("2026-12-17T22:15:00Z")).body).toBe("TNF in 3 hrs — you've got 4 picks left.");
  });
  it("last call", () => {
    expect(reminderMessage("last_call", TNF, 2, new Date("2026-12-18T00:30:00Z")).body).toBe(
      "Last call. Kickoff in 45 min and you've got 2 picks left. Don't be the guy.",
    );
  });
  it("singular pick", () => {
    expect(reminderMessage("last_call", TNF, 1, new Date("2026-12-18T00:30:00Z")).body).toContain("1 pick left");
  });
});

describe("nudge text", () => {
  it("joins names naturally", () => {
    expect([[], ["Ann"], ["Ann", "Bob"], ["Ann", "Bob", "Cy"]].map(joinNames)).toEqual(["", "Ann", "Ann and Bob", "Ann, Bob and Cy"]);
  });
  it("reads like a text", () => {
    expect(nudgeText(["Bob", "Cy"], SUN_EARLY, new Date("2026-12-20T15:00:00Z"), "https://x.test/l/1")).toBe(
      "🔒 Mortal Lock: Bob and Cy still haven't picked. Sunday's early games: kickoff in 3 hrs. https://x.test/l/1",
    );
    expect(nudgeText(["Bob"], TNF, new Date("2026-12-18T00:30:00Z"), "u")).toContain("Bob still hasn't picked");
  });
});
