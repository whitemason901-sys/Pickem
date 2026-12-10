import { ActionForm } from "@/components/ActionForm";
import { AppHeader } from "@/components/AppHeader";
import { updateProfileAction } from "@/lib/actions/leagues";
import { requireUser } from "@/lib/supabase/server";

export default async function ProfilePage() {
  const { supabase, user } = await requireUser();
  const { data: profile } = await supabase.from("profiles").select("display_name").eq("id", user.id).single();

  return (
    <>
      <AppHeader title="Profile" back="/" />
      <main className="mx-auto flex max-w-lg flex-col gap-6 p-4">
        <p className="text-sm text-neutral-500">Signed in as {user.email}</p>
        <ActionForm action={updateProfileAction} submitLabel="Save name">
          <label className="text-sm font-medium" htmlFor="dn">Your name (shown to your league instead of your email)</label>
          <input id="dn" name="display_name" defaultValue={profile?.display_name ?? ""} maxLength={40} required className="input" />
        </ActionForm>
        <form action="/auth/signout" method="post">
          <button className="btn-secondary w-full">Sign out</button>
        </form>
      </main>
    </>
  );
}
