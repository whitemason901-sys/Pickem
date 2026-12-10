import { weekLabel } from "@/lib/format";
import { headers } from "next/headers";
import { ActionForm } from "@/components/ActionForm";
import { CopyButton } from "@/components/CopyButton";
import {
  deleteLeagueAction,
  removeMemberAction,
  rotateInviteAction,
  setRoleAction,
  updateLeagueAction,
} from "@/lib/actions/leagues";
import { loadLeague } from "@/lib/league";
import { createWeekAction } from "@/lib/actions/admin";
import { currentSeason } from "@/lib/nfl";
import Link from "next/link";

/** Commissioner tools (Commish tab). Caller checks the role. */
export async function CommishTools({ leagueId }: { leagueId: string }) {
  const { supabase, league, members, user } = await loadLeague(leagueId);
  const { data: weeks } = await supabase
    .from("weeks")
    .select("id, season, week_number, status")
    .eq("league_id", leagueId)
    .order("season", { ascending: false })
    .order("week_number", { ascending: false });
  const nextWeek = (weeks?.[0]?.week_number ?? 0) + 1;

  const h = await headers();
  const origin = `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;
  const inviteUrl = `${origin}/join/${league.invite_code}`;

  return (
    <div className="flex flex-col gap-4">
        <section className="card flex flex-col gap-3">
          <h2 className="font-semibold">Weeks</h2>
          {weeks?.length ? (
            <ul className="flex flex-col gap-1">
              {weeks.map((w) => (
                <li key={w.id}>
                  <Link href={`/l/${league.id}/admin/weeks/${w.id}`} className="flex justify-between rounded-lg px-2 py-2 hover:bg-neutral-800">
                    <span>{weekLabel(w.week_number)} · {w.season}</span>
                    <span className="text-xs uppercase text-neutral-500">{w.status}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-neutral-500">No weeks yet.</p>
          )}
          <p className="text-xs text-neutral-500">
            Each week sets itself up from ESPN about a week ahead, with every game and spread. You just ★ games and publish.
          </p>
          <details>
            <summary className="cursor-pointer text-sm text-neutral-400">Add a week by hand</summary>
            <ActionForm action={createWeekAction.bind(null, league.id)} submitLabel="Create week" className="mt-2 grid grid-cols-2 gap-2">
              <input name="season" type="number" defaultValue={currentSeason()} aria-label="Season" className="input" />
              <input name="week_number" type="number" min={1} max={22} defaultValue={Math.min(nextWeek, 22)} aria-label="Week number" className="input" />
            </ActionForm>
          </details>
        </section>

        <section className="card flex flex-col gap-3">
          <h2 className="font-semibold">Invite link</h2>
          <code className="break-all rounded-lg bg-neutral-950 p-2 text-sm">{inviteUrl}</code>
          <div className="grid grid-cols-2 gap-2">
            <CopyButton text={inviteUrl} label="Share" />
            <form action={rotateInviteAction.bind(null, league.id)}>
              <button className="btn-secondary w-full">Reset link</button>
            </form>
          </div>
          <p className="text-xs text-neutral-500">Resetting kills the old link. Existing members stay.</p>
        </section>

        <section className="card">
          <h2 className="mb-3 font-semibold">Settings</h2>
          <ActionForm action={updateLeagueAction.bind(null, league.id)} submitLabel="Save settings">
            <label className="text-sm font-medium" htmlFor="name">Name</label>
            <input id="name" name="name" defaultValue={league.name} maxLength={60} required className="input" />
          </ActionForm>
        </section>

        <section className="card p-0">
          <h2 className="px-4 pt-4 font-semibold">Members</h2>
          <ul className="divide-y divide-neutral-200 dark:divide-neutral-800">
            {members.map((m) => (
              <li key={m.user_id} className="flex flex-wrap items-center gap-2 px-4 py-3">
                <span className="flex-1">
                  {m.profiles?.display_name}
                  {m.user_id === user.id && " (you)"}
                </span>
                <form
                  action={setRoleAction.bind(
                    null,
                    league.id,
                    m.user_id,
                    m.role === "commissioner" ? "player" : "commissioner",
                  )}
                >
                  <button className="text-sm underline">
                    {m.role === "commissioner" ? "Make player" : "Make commissioner"}
                  </button>
                </form>
                {m.user_id !== user.id && (
                  <form action={removeMemberAction.bind(null, league.id, m.user_id)}>
                    <button className="text-sm text-red-400 underline">Remove</button>
                  </form>
                )}
              </li>
            ))}
          </ul>
        </section>

        <details className="card border-red-500/30">
          <summary className="cursor-pointer font-semibold text-red-400">Delete league</summary>
          <p className="mt-2 text-sm text-neutral-400">
            This permanently deletes {league.name} for everyone: every week, pick and result. It can&apos;t be undone. Members keep
            their accounts.
          </p>
          <ActionForm
            action={deleteLeagueAction.bind(null, league.id)}
            submitLabel="Delete league forever"
            submitClassName="min-h-12 rounded-xl border border-red-500/60 px-4 font-semibold text-red-400 active:bg-red-500/10 disabled:opacity-40"
            className="mt-3 flex flex-col gap-2"
          >
            <label className="text-sm" htmlFor="confirm_name">
              Type <span className="font-semibold text-neutral-100">{league.name}</span> to confirm
            </label>
            <input id="confirm_name" name="confirm_name" autoComplete="off" required className="input" />
          </ActionForm>
        </details>
    </div>
  );
}
