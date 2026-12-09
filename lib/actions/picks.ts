"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/supabase/server";

export async function savePicksAction(
  leagueId: string,
  weekId: string,
  lineIds: string[],
  lockId: string | null,
  tiebreaker: number | null,
): Promise<{ error?: string; ok?: boolean }> {
  const { supabase } = await requireUser();
  if (tiebreaker !== null && (!Number.isInteger(tiebreaker) || tiebreaker < 0 || tiebreaker > 200))
    return { error: "Tiebreaker must be a whole number of points (0–200)." };

  const { error } = await supabase.rpc("save_picks", {
    p_week: weekId,
    p_line_ids: lineIds,
    p_lock: lockId ?? undefined,
    p_tiebreaker: tiebreaker ?? undefined,
  });
  if (error) {
    if (error.code === "23505") return { error: "You can only pick one side of each line." };
    return { error: error.message };
  }
  revalidatePath(`/l/${leagueId}/week/${weekId}`);
  return { ok: true };
}
