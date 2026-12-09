import { AppHeader } from "@/components/AppHeader";
import { joinLeagueAction } from "@/lib/actions/leagues";
import { requireUser } from "@/lib/supabase/server";

export default async function JoinPage({
  params,
  searchParams,
}: {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { code } = await params;
  const { error } = await searchParams;
  const { supabase } = await requireUser();
  const { data } = await supabase.rpc("preview_invite", { p_code: code });
  const league = data?.[0];

  return (
    <>
      <AppHeader title="Join league" back="/" />
      <main className="mx-auto flex max-w-lg flex-col gap-4 p-4">
        {league ? (
          <div className="card flex flex-col gap-3">
            <p>
              You&apos;re invited to <strong>{league.name}</strong> ({league.member_count} members).
            </p>
            <form action={joinLeagueAction.bind(null, code)}>
              <button className="btn-primary w-full">Join</button>
            </form>
          </div>
        ) : (
          <p className="text-red-600">This invite link is invalid or was reset. Ask the commissioner for a new one.</p>
        )}
        {error && <p className="text-sm text-red-600">{error}</p>}
      </main>
    </>
  );
}
