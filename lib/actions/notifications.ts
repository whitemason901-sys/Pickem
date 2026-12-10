"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/supabase/server";
import { pushConfigured, sendPush } from "@/lib/push";
import type { ActionState } from "@/lib/actions/leagues";

export async function savePushSubscriptionAction(sub: { endpoint: string; p256dh: string; auth: string }): Promise<ActionState> {
  const { supabase } = await requireUser();
  const { error } = await supabase.rpc("save_push_subscription", { p_endpoint: sub.endpoint, p_p256dh: sub.p256dh, p_auth: sub.auth });
  if (error) return { error: error.message };
  revalidatePath("/profile");
  return { ok: "Notifications are on for this device." };
}

export async function removePushSubscriptionAction(endpoint: string): Promise<ActionState> {
  const { supabase } = await requireUser();
  const { error } = await supabase.from("push_subscriptions").delete().eq("endpoint", endpoint);
  if (error) return { error: error.message };
  revalidatePath("/profile");
  return { ok: "Notifications are off for this device." };
}

/** Sends to every device the signed-in user has turned on (RLS shows only their own). */
export async function sendTestNotificationAction(): Promise<ActionState> {
  if (!pushConfigured()) return { error: "Notifications aren't set up on the server yet." };
  const { supabase } = await requireUser();
  const { data: subs } = await supabase.from("push_subscriptions").select("endpoint, p256dh, auth");
  if (!subs?.length) return { error: "No device has notifications on yet." };
  let sent = 0;
  for (const s of subs) {
    const r = await sendPush(s, { title: "Mortal Lock", body: "Test notification. You're all set. 🔒", url: "/profile", tag: "test" });
    if (r === "sent") sent++;
    if (r === "gone") await supabase.from("push_subscriptions").delete().eq("endpoint", s.endpoint);
  }
  return sent ? { ok: `Sent to ${sent} device${sent === 1 ? "" : "s"}.` } : { error: "Couldn't reach your device. Turn notifications off and on again." };
}

export async function updateNotificationPrefsAction(_: ActionState, form: FormData): Promise<ActionState> {
  const { supabase, user } = await requireUser();
  const { error } = await supabase
    .from("profiles")
    .update({ notify_reminders: form.get("notify_reminders") === "on", notify_mentions: form.get("notify_mentions") === "on" })
    .eq("id", user.id);
  if (error) return { error: error.message };
  revalidatePath("/profile");
  return { ok: "Saved." };
}
