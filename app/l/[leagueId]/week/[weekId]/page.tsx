import { redirect } from "next/navigation";

export default async function OldWeekPage({ params }: { params: Promise<{ leagueId: string; weekId: string }> }) {
  const { leagueId, weekId } = await params;
  redirect(`/l/${leagueId}?week=${weekId}`);
}
