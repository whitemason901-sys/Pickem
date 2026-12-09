import { notFound } from "next/navigation";
import { AppHeader } from "@/components/AppHeader";
import { PickSheet, type MyPick, type SheetGame } from "@/components/PickSheet";
import { formatLine, formatSide, sortLines } from "@/lib/format";
import { loadLeague } from "@/lib/league";

export default async function WeekPage({ params }: { params: Promise<{ leagueId: string; weekId: string }> }) {
  const { leagueId, weekId } = await params;
  const { supabase, user, members } = await loadLeague(leagueId);
  const { data: week } = await supabase.from("weeks").select("*").eq("id", weekId).eq("league_id", leagueId).maybeSingle();
  if (!week || week.status === "draft") notFound();

  // RLS: my picks always; others' only for games that have kicked off.
  const [{ data: games }, { data: lines }, { data: picks }, { data: guess }] = await Promise.all([
    supabase.from("games").select("*").eq("week_id", weekId).order("kickoff_at"),
    supabase.from("lines").select("*").eq("week_id", weekId).order("created_at"),
    supabase.from("picks").select("user_id, line_id, game_id, market_key, is_lock").eq("week_id", weekId),
    supabase.from("tiebreaker_guesses").select("guessed_total, game_id").eq("week_id", weekId).eq("user_id", user.id).maybeSingle(),
  ]);

  const now = Date.now();
  const lineById = new Map((lines ?? []).map((l) => [l.id, l]));
  const gameById = new Map((games ?? []).map((g) => [g.id, g]));
  const nameOf = new Map(members.map((m) => [m.user_id, m.profiles?.display_name ?? "?"]));

  const sheetGames: SheetGame[] = (games ?? []).map((g) => ({
    id: g.id,
    home_team: g.home_team,
    away_team: g.away_team,
    kickoff_at: g.kickoff_at,
    started: new Date(g.kickoff_at).getTime() <= now,
    lines: sortLines((lines ?? []).filter((l) => l.game_id === g.id && l.status !== "void")),
    others: (picks ?? [])
      .filter((p) => p.game_id === g.id && p.user_id !== user.id)
      .map((p) => {
        const l = lineById.get(p.line_id)!;
        return { name: nameOf.get(p.user_id) ?? "?", label: `${formatSide(l, g)}${l.type === "player_prop" ? ` (${l.player_name})` : ""}`, isLock: p.is_lock };
      })
      .sort((a, b) => a.name.localeCompare(b.name)),
  }));

  const myPicks: MyPick[] = (picks ?? [])
    .filter((p) => p.user_id === user.id)
    .map((p) => {
      const l = lineById.get(p.line_id)!;
      return { ...p, voided: l.status === "void", label: formatLine(l, gameById.get(p.game_id)!) };
    });

  const validGuess = guess && guess.game_id === week.tiebreaker_game_id ? guess.guessed_total : null;

  return (
    <>
      <AppHeader title={`Week ${week.week_number}`} back={`/l/${leagueId}`} />
      <main className="mx-auto flex max-w-lg flex-col gap-3 p-4">
        <p className="text-sm text-neutral-500">
          Pick a side on every line. Make one your 🔒 Mortal Lock: +2 if right, −1 if wrong. Each game locks at kickoff.
        </p>
        <PickSheet
          leagueId={leagueId}
          weekId={weekId}
          games={sheetGames}
          myPicks={myPicks}
          tiebreakerGameId={week.tiebreaker_game_id}
          myGuess={validGuess}
        />
      </main>
    </>
  );
}
