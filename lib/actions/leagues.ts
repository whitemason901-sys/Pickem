"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/supabase/server";

export type ActionState = { error?: string; ok?: string } | undefined;

export async function createLeagueAction(_: ActionState, form: FormData): Promise<ActionState> {
  const { supabase } = await requireUser();
  const name = String(form.get("name") ?? "").trim();
  if (!name) return { error: "Give the league a name." };

  const { data, error } = await supabase.rpc("create_league", { p_name: name });
  if (error) return { error: error.message };
  redirect(`/l/${data}`);
}

export async function joinLeagueAction(code: string) {
  const { supabase } = await requireUser();
  const { data, error } = await supabase.rpc("join_league", { p_code: code });
  if (error) redirect(`/join/${encodeURIComponent(code)}?error=${encodeURIComponent(error.message)}`);
  redirect(`/l/${data}`);
}

export async function updateLeagueAction(leagueId: string, _: ActionState, form: FormData): Promise<ActionState> {
  const { supabase } = await requireUser();
  const name = String(form.get("name") ?? "").trim();
  if (!name) return { error: "Name can't be empty." };
  const { error, count } = await supabase
    .from("leagues")
    .update({ name }, { count: "exact" })
    .eq("id", leagueId);
  if (error) return { error: error.message };
  if (!count) return { error: "Only the commissioner can change settings." };
  revalidatePath(`/l/${leagueId}`, "layout");
  return { ok: "Saved." };
}

export async function rotateInviteAction(leagueId: string) {
  const { supabase } = await requireUser();
  await supabase.rpc("rotate_invite_code", { p_league: leagueId });
  revalidatePath(`/l/${leagueId}`, "layout");
}

export async function setRoleAction(leagueId: string, userId: string, role: "commissioner" | "player") {
  const { supabase } = await requireUser();
  const { error } = await supabase
    .from("league_members")
    .update({ role })
    .eq("league_id", leagueId)
    .eq("user_id", userId);
  if (error) throw new Error(error.message);
  revalidatePath(`/l/${leagueId}`, "layout");
}

/** Deletes the league and everything in it. The database checks the role and the typed name. */
export async function deleteLeagueAction(leagueId: string, _: ActionState, form: FormData): Promise<ActionState> {
  const { supabase } = await requireUser();
  const { error } = await supabase.rpc("delete_league", {
    p_league: leagueId,
    p_confirm_name: String(form.get("confirm_name") ?? "").trim(),
  });
  if (error) return { error: error.message };
  revalidatePath("/", "layout");
  redirect("/");
}

export async function removeMemberAction(leagueId: string, userId: string) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase
    .from("league_members")
    .delete()
    .eq("league_id", leagueId)
    .eq("user_id", userId);
  if (error) throw new Error(error.message);
  if (userId === user.id) redirect("/");
  revalidatePath(`/l/${leagueId}`, "layout");
}

export async function updateProfileAction(_: ActionState, form: FormData): Promise<ActionState> {
  const { supabase, user } = await requireUser();
  const name = String(form.get("display_name") ?? "").trim();
  if (!name || name.length > 40) return { error: "Name must be 1–40 characters." };
  const { error } = await supabase.from("profiles").update({ display_name: name }).eq("id", user.id);
  if (error) return { error: error.message };
  revalidatePath("/", "layout");
  return { ok: "Saved." };
}
