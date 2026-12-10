import { slotLabel, minutesUntil, untilText } from "@/lib/notify/messages";

export type WhoHasntPicked = { slot: string; games: number; players: { user_id: string; name: string }[] } | null;

/** Names of members with no pick yet for the next kickoff. Never shows what anyone picked. */
export function StillToPick({ data, meId }: { data: WhoHasntPicked; meId: string }) {
  if (!data?.players.length) return null;
  return (
    <section className="card flex flex-col gap-2 py-3" aria-label="Still hasn't picked">
      <p className="text-sm">
        <span className="font-semibold">Still hasn&apos;t picked</span>
        <span className="text-neutral-500">
          {" "}
          · {slotLabel(data.slot)} in {untilText(minutesUntil(data.slot, new Date()))}
        </span>
      </p>
      <ul className="flex flex-wrap gap-1.5">
        {data.players.map((p) => (
          <li
            key={p.user_id}
            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${p.user_id === meId ? "bg-brand/15 text-brand-soft" : "bg-neutral-800 text-neutral-300"}`}
          >
            {p.user_id === meId ? "You" : p.name}
          </li>
        ))}
      </ul>
    </section>
  );
}
