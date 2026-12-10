/**
 * Wording for pick reminders and the commissioner's group-text nudge. Pure, so it is unit tested.
 * Kickoff slots are named from Eastern time, the way the NFL schedule talks about them.
 */

export type ReminderKind = "heads_up" | "last_call";

function eastern(iso: string): { day: string; hour: number } {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", weekday: "short", hour: "numeric", hourCycle: "h23" }).formatToParts(
    new Date(iso),
  );
  return { day: parts.find((p) => p.type === "weekday")?.value ?? "", hour: Number(parts.find((p) => p.type === "hour")?.value ?? 0) };
}

/** "TNF", "Sunday's early games", "SNF", "MNF", ... */
export function slotLabel(kickoffIso: string): string {
  const { day, hour } = eastern(kickoffIso);
  if (day === "Thu") return hour >= 19 ? "TNF" : "Thursday's early games";
  if (day === "Mon") return hour >= 19 ? "MNF" : "Monday's game";
  if (day === "Sun") {
    if (hour < 12) return "The early international game";
    if (hour < 15) return "Sunday's early games";
    if (hour < 19) return "Sunday's late games";
    return "SNF";
  }
  if (day === "Sat") return "Saturday's games";
  if (day === "Fri") return "Friday's game";
  return "Kickoff";
}

/** Minutes until kickoff, rounded up so "in 0 min" never shows. */
export function minutesUntil(kickoffIso: string, now: Date): number {
  return Math.max(1, Math.ceil((new Date(kickoffIso).getTime() - now.getTime()) / 60_000));
}

/** "45 min", "1 hr", "3 hrs", then "2 days" from 48 hours out. */
export function untilText(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  if (minutes < 48 * 60) {
    const h = Math.round(minutes / 60);
    return `${h} hr${h === 1 ? "" : "s"}`;
  }
  return `${Math.round(minutes / 1440)} days`;
}

const picks = (n: number) => `${n} pick${n === 1 ? "" : "s"}`;

export function reminderMessage(kind: ReminderKind, kickoffIso: string, picksLeft: number, now: Date): { title: string; body: string } {
  const until = untilText(minutesUntil(kickoffIso, now));
  return kind === "last_call"
    ? { title: "Mortal Lock", body: `Last call. Kickoff in ${until} and you've got ${picks(picksLeft)} left. Don't be the guy.` }
    : { title: "Mortal Lock", body: `${slotLabel(kickoffIso)} in ${until} — you've got ${picks(picksLeft)} left.` };
}

/** "Ann", "Ann and Bob", "Ann, Bob and Cy". */
export function joinNames(names: string[]): string {
  if (names.length <= 1) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

/** Group text for the commissioner to paste. */
export function nudgeText(names: string[], kickoffIso: string, now: Date, url: string): string {
  const who = joinNames(names);
  const verb = names.length === 1 ? "hasn't" : "haven't";
  return `🔒 Mortal Lock: ${who} still ${verb} picked. ${slotLabel(kickoffIso)}: kickoff in ${untilText(minutesUntil(kickoffIso, now))}. ${url}`;
}
