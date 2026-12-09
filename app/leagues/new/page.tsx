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
          <label className="text-sm font-medium" htmlFor="ppw">Picks per week</label>
          <input id="ppw" name="picks_per_week" type="number" min={1} max={10} defaultValue={5} className="input" />
          <p className="text-xs text-neutral-500">You&apos;ll be the commissioner. Bragging rights only, no money.</p>
        </ActionForm>
      </main>
    </>
  );
}
