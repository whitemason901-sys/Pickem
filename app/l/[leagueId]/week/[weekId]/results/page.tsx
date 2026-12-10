import { redirect } from "next/navigation";

export default async function OldResultsPage({ params }: { params: Promise<{ leagueId: string; weekId: string }> }) {
  const { leagueId, weekId } = await params;
  redirect(`/l/${leagueId}/scoreboard?week=${weekId}`);
}
