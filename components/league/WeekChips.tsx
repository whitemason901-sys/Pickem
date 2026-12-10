import Link from "next/link";

/** A row of pills to switch week (and, on the scoreboard, back to the season view). */
export function WeekChips({
  items,
}: {
  items: { key: string; label: string; href: string; active: boolean }[];
}) {
  if (items.length <= 1) return null;
  return (
    <nav className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
      {items.map((i) => (
        <Link
          key={i.key}
          href={i.href}
          className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm font-semibold ${
            i.active ? "bg-neutral-100 text-neutral-950" : "bg-neutral-900 text-neutral-400"
          }`}
        >
          {i.label}
        </Link>
      ))}
    </nav>
  );
}
