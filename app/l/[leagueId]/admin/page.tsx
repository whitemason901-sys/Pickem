import { redirect } from "next/navigation";

export default async function OldAdminPage({ params }: { params: Promise<{ leagueId: string }> }) {
  const { leagueId } = await params;
  redirect(`/l/${leagueId}/commish`);
}
