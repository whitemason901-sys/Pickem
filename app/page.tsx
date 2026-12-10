import Link from "next/link";
import { ActionForm } from "@/components/ActionForm";
import { InstallHint } from "@/components/InstallHint";
import { updateProfileAction } from "@/lib/actions/leagues";
import { AppHeader } from "@/components/AppHeader";
import { requireUser } from "@/lib/supabase/server";

export default async function Home() {
  const { supabase, user } = await requireUser();
  const { data: memberships } = await supabase
    .from("league_members")
    .select("role, leagues(id, name)")
    .eq("user_id", user.id)
    .order("joined_at");
  const { data: profile } = await supabase.from("profiles").select("display_name").eq("id", user.id).single();
  // New accounts start with the part of their email before the @. Nudge until they pick a real name.
  const defaultName = (user.email ?? "").split("@")[0].slice(0, 40);
  const needsName = !profile?.display_name || profile.display_name === defaultName;

  return (
    <>
      <AppHeader title="Mortal Lock" brand />
      <main className="mx-auto flex max-w-lg flex-col gap-4 p-4">
        <InstallHint />
        {needsName && (
          <section className="card flex flex-col gap-1">
            <h2 className="font-semibold">Pick your name</h2>
            <p className="text-sm text-neutral-500">
              Your league sees you as <span className="text-neutral-200">{profile?.display_name || "a blank name"}</span>. Choose
              what shows on the leaderboard. You can change it any time under Profile.
            </p>
            <ActionForm action={updateProfileAction} submitLabel="Save name">
              <input name="display_name" placeholder="e.g. Mason" maxLength={40} required aria-label="Display name" className="input" />
            </ActionForm>
          </section>
        )}
        <h2 className="text-sm font-semibold uppercase tracking-wide text-neutral-500">Your leagues</h2>
        {memberships?.length ? (
          <ul className="flex flex-col gap-2">
            {memberships.map((m) =>
              m.leagues ? (
                <li key={m.leagues.id}>
                  <Link href={`/l/${m.leagues.id}`} className="card flex items-center justify-between">
                    <span className="font-semibold">{m.leagues.name}</span>
                    {m.role === "commissioner" && (
                      <span className="text-xs text-brand">Commissioner</span>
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
