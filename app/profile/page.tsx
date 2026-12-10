import { ActionForm } from "@/components/ActionForm";
import { AppHeader } from "@/components/AppHeader";
import { NotificationSettings } from "@/components/NotificationSettings";
import { updateProfileAction } from "@/lib/actions/leagues";
import { updateNotificationPrefsAction } from "@/lib/actions/notifications";
import { requireUser } from "@/lib/supabase/server";

export default async function ProfilePage() {
  const { supabase, user } = await requireUser();
  const { data: full } = await supabase.from("profiles").select("display_name, notify_reminders, notify_mentions").eq("id", user.id).maybeSingle();
  // Until the reminders migration is run the settings columns don't exist: still show the name.
  const profile = full ?? (await supabase.from("profiles").select("display_name").eq("id", user.id).maybeSingle()).data;
  const prefs = full ?? { notify_reminders: true, notify_mentions: true };

  return (
    <>
      <AppHeader title="Profile" back="/" />
      <main className="mx-auto flex max-w-lg flex-col gap-4 p-4">
        <p className="text-sm text-neutral-500">Signed in as {user.email}</p>
        <section className="card">
          <ActionForm action={updateProfileAction} submitLabel="Save name">
            <label className="text-sm font-medium" htmlFor="dn">Your name (shown to your league instead of your email)</label>
            <input id="dn" name="display_name" defaultValue={profile?.display_name ?? ""} maxLength={40} required className="input" />
          </ActionForm>
        </section>

        <section className="card flex flex-col gap-3">
          <div>
            <h2 className="font-semibold">Notifications</h2>
            <p className="text-sm text-neutral-500">Reminders 3 hours and 1 hour before a kickoff you haven&apos;t picked. Set per device.</p>
          </div>
          <NotificationSettings />
          <ActionForm action={updateNotificationPrefsAction} submitLabel="Save" submitClassName="btn-secondary" className="flex flex-col gap-3 border-t border-white/5 pt-3">
            <label className="flex items-center justify-between gap-3 text-sm">
              Pick reminders
              <input type="checkbox" name="notify_reminders" defaultChecked={prefs.notify_reminders} className="h-5 w-5 accent-[#e5484d]" />
            </label>
            <label className="flex items-center justify-between gap-3 text-sm">
              Chat mentions
              <input type="checkbox" name="notify_mentions" defaultChecked={prefs.notify_mentions} className="h-5 w-5 accent-[#e5484d]" />
            </label>
          </ActionForm>
        </section>

        <form action="/auth/signout" method="post">
          <button className="btn-secondary w-full">Sign out</button>
        </form>
      </main>
    </>
  );
}
