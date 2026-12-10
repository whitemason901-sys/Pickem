import { NextResponse, type NextRequest } from "next/server";
import { cronAuthorized, cronClient } from "@/lib/cron-auth";
import { reminderMessage, type ReminderKind } from "@/lib/notify/messages";
import { pushConfigured, sendPush, type PushTarget } from "@/lib/push";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

type Due = {
  user_id: string;
  week_id: string;
  league_id: string;
  league_name: string;
  week_number: number;
  slot: string;
  kind: ReminderKind;
  picks_left: number;
  subscriptions: PushTarget[] | null;
};

/**
 * Pick reminders, run every 15 minutes by .github/workflows/reminders.yml.
 * The database decides who is due (and logs it, so nothing sends twice); this sends the pushes
 * and forgets devices the push service says are gone.
 */
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!cronAuthorized(req, secret)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  // Check before asking for due reminders: asking claims them.
  if (!pushConfigured()) return NextResponse.json({ error: "push not configured: set the VAPID_* env vars" }, { status: 500 });

  const supabase = cronClient();
  const { data, error } = await supabase.rpc("cron_due_reminders", { p_secret: secret });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  const due = (data ?? []) as unknown as Due[];

  const now = new Date();
  const report = { due: due.length, sent: 0, gone: 0, failed: 0 };
  await Promise.all(
    due.flatMap((r) => {
      const { title, body } = reminderMessage(r.kind, r.slot, r.picks_left, now);
      const payload = { title, body, url: `/l/${r.league_id}?week=${r.week_id}`, tag: `reminder-${r.week_id}` };
      return (r.subscriptions ?? []).map(async (sub) => {
        const result = await sendPush(sub, payload);
        report[result]++;
        if (result === "gone") await supabase.rpc("cron_drop_push_subscription", { p_secret: secret, p_endpoint: sub.endpoint });
      });
    }),
  );
  console.log("[cron reminders]", JSON.stringify(report));
  return NextResponse.json(report);
}
