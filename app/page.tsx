import Link from "next/link";
import { AppHeader } from "@/components/AppHeader";
import { requireUser } from "@/lib/supabase/server";

export default async function Home() {
  const { supabase, user } = await requireUser();
  const { data: memberships } = await supabase
    .from("league_members")
    .select("role, leagues(id, name)")
    .eq("user_id", user.id)
    .order("joined_at");

  return (
    <>
      <AppHeader title="Mortal Lock" />
      <main className="mx-auto flex max-w-lg flex-col gap-4 p-4">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-neutral-500">Your leagues</h2>
        {memberships?.length ? (
          <ul className="flex flex-col gap-2">
            {memberships.map((m) =>
              m.leagues ? (
                <li key={m.leagues.id}>
                  <Link href={`/l/${m.leagues.id}`} className="card flex items-center justify-between">
                    <span className="font-semibold">{m.leagues.name}</span>
                    {m.role === "commissioner" && (
                      <span className="text-xs text-emerald-600">Commissioner</span>
                    )}
                  </Link>
                </li>
              ) : null,
            )}
          </ul>
        ) : (
          <p className="text-neutral-500">
            You&apos;re not in a league yet. Open an invite link from a friend, or start one.
          </p>
        )}
        <Link href="/leagues/new" className="btn-primary flex items-center justify-center">
          Start a league
        </Link>
      </main>
    </>
  );
}
