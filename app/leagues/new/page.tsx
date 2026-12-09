import { ActionForm } from "@/components/ActionForm";
import { AppHeader } from "@/components/AppHeader";
import { createLeagueAction } from "@/lib/actions/leagues";

export default function NewLeague() {
  return (
    <>
      <AppHeader title="New league" back="/" />
      <main className="mx-auto max-w-lg p-4">
        <ActionForm action={createLeagueAction} submitLabel="Create league">
          <label className="text-sm font-medium" htmlFor="name">League name</label>
          <input id="name" name="name" required maxLength={60} className="input" />
          <p className="text-xs text-neutral-500">You&apos;ll be the commissioner. Bragging rights only, no money.</p>
        </ActionForm>
      </main>
    </>
  );
}
