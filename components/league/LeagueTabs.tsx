"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function LeagueTabs({ leagueId, commish, taskCount }: { leagueId: string; commish: boolean; taskCount: number }) {
  const path = usePathname();
  const base = `/l/${leagueId}`;
  const tabs = [
    { href: base, label: "Picks", active: path === base },
    { href: `${base}/scoreboard`, label: "Scoreboard", active: path.startsWith(`${base}/scoreboard`) },
    ...(commish ? [{ href: `${base}/commish`, label: "Commish", active: path.startsWith(`${base}/commish`), badge: taskCount }] : []),
  ];
  return (
    <nav className="flex justify-around">
      {tabs.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          className={`relative px-2 pb-2.5 pt-1 text-sm font-bold uppercase tracking-wider ${t.active ? "text-white" : "text-neutral-500"}`}
        >
          {t.label}
          {"badge" in t && t.badge ? (
            <span className="absolute -right-3 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 text-xs font-bold text-white">
              {t.badge}
            </span>
          ) : null}
          {t.active && <span className="absolute inset-x-1 bottom-0 h-0.5 rounded-full bg-brand" />}
        </Link>
      ))}
    </nav>
  );
}
