import { redirect } from "next/navigation";

export default async function OldStandingsPage({ params }: { params: Promise<{ leagueId: string }> }) {
  const { leagueId } = await params;
  redirect(`/l/${leagueId}/scoreboard`);
}
