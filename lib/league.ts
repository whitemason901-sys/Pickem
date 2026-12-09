import "server-only";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/supabase/server";

/** Loads a league the caller belongs to (RLS hides others → 404). */
export async function loadLeague(leagueId: string) {
  const { supabase, user } = await requireUser();
  const { data: league } = await supabase
    .from("leagues")
    .select("id, name, picks_per_week, invite_code")
    .eq("id", leagueId)
    .maybeSingle();
  if (!league) notFound();

  const { data: members } = await supabase
    .from("league_members")
    .select("user_id, role, joined_at, profiles(display_name)")
    .eq("league_id", leagueId)
    .order("joined_at");

  const me = members?.find((m) => m.user_id === user.id);
  return {
    supabase,
    user,
    league,
    members: members ?? [],
    isCommissioner: me?.role === "commissioner",
  };
}
