import { timingSafeEqual } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/lib/database.types";
import type { BoxScore, FeedGame } from "@/lib/feed/espn";
import { fetchBoxScore, fetchSlate, matchFeed } from "@/lib/feed/fetch";
import { feedGrades, type FeedLine } from "@/lib/feed/grades";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

type CronGame = {
  id: string;
  season: number;
  week_number: number;
  home_team: string;
  away_team: string;
  external_id: string | null;
  home_score: number | null;
  away_score: number | null;
  lines: FeedLine[];
};

function authorized(req: NextRequest, secret: string | undefined): secret is string {
  if (!secret || secret.length < 32) return false;
  const got = Buffer.from(req.headers.get("authorization") ?? "");
  const want = Buffer.from(`Bearer ${secret}`);
  return got.length === want.length && timingSafeEqual(got, want);
}

/**
 * Daily job (vercel.json): pulls final scores and box scores from ESPN and grades every
 * finished game that still needs it, in every league. Vercel sends CRON_SECRET as a bearer token;
 * the same secret unlocks the two narrow database functions this uses. No service-role key.
 */
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!authorized(req, secret)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const supabase = createClient<Database>(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await supabase.rpc("cron_games_to_grade", { p_secret: secret });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  const games = (data ?? []) as unknown as CronGame[];

  const slates = new Map<string, Promise<FeedGame[]>>();
  const slate = (season: number, week: number) => {
    const k = `${season}-${week}`;
    if (!slates.has(k)) slates.set(k, fetchSlate(season, week));
    return slates.get(k)!;
  };

  const report = { checked: games.length, graded: 0, lines: 0, notFinal: 0, notes: [] as string[] };
  for (const g of games) {
    const name = `${g.away_team} @ ${g.home_team}`;
    let feed: FeedGame[];
    try {
      feed = await slate(g.season, g.week_number);
    } catch (e) {
      report.notes.push(`${name}: feed unavailable (${e instanceof Error ? e.message : "error"})`);
      continue;
    }
    const f = matchFeed(g, feed);
    if (!f || !f.completed || f.homeScore == null || f.awayScore == null) {
      report.notFinal++;
      continue;
    }
    if (g.home_score != null && (g.home_score !== f.homeScore || g.away_score !== f.awayScore)) {
      report.notes.push(`${name}: entered score differs from ESPN, left alone`);
      continue;
    }
    const needsBox = g.lines.some((l) => l.type === "player_prop" && l.status !== "graded");
    let box: BoxScore | null = null;
    if (needsBox) {
      try {
        box = await fetchBoxScore(f.eventId);
      } catch {
        report.notes.push(`${name}: box score unavailable, props wait`);
      }
    }
    const { grades, unmatched } = feedGrades(g.lines, { home: f.homeScore, away: f.awayScore }, box);
    for (const p of unmatched) report.notes.push(`${name}: ${p} not in box score`);
    const { data: n, error: ae } = await supabase.rpc("cron_apply_grades", {
      p_secret: secret,
      p_game: g.id,
      p_home: f.homeScore,
      p_away: f.awayScore,
      p_grades: grades,
    });
    if (ae) {
      report.notes.push(`${name}: ${ae.message}`);
      continue;
    }
    report.graded++;
    report.lines += n ?? 0;
  }
  console.log("[cron sync-scores]", JSON.stringify(report));
  return NextResponse.json(report);
}
