import Link from "next/link";

export function AppHeader({ title, back }: { title: string; back?: string }) {
  return (
    <header className="sticky top-0 z-10 flex items-center gap-3 border-b border-neutral-200 bg-neutral-50/90 px-4 py-3 backdrop-blur dark:border-neutral-800 dark:bg-neutral-950/90">
      {back && (
        <Link href={back} className="-ml-1 px-1 text-xl" aria-label="Back">
          ‹
        </Link>
      )}
      <h1 className="flex-1 truncate text-lg font-bold">{title}</h1>
      <Link href="/profile" className="text-sm underline">
        Profile
      </Link>
    </header>
  );
}
