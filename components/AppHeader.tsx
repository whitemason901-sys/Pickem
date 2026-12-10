import Link from "next/link";

export function AppHeader({ title, back, brand }: { title: string; back?: string; brand?: boolean }) {
  if (brand) {
    return (
      <header className="sticky top-0 z-10 grid grid-cols-[1fr_auto_1fr] items-center border-b border-white/5 bg-neutral-950/90 px-4 py-4 backdrop-blur">
        <span />
        <h1 className="text-3xl font-extrabold tracking-tight">
          Mortal <span className="text-brand">Lock</span>
        </h1>
        <Link href="/profile" className="justify-self-end text-sm font-medium text-neutral-400">
          Profile
        </Link>
      </header>
    );
  }
  return (
    <header className="sticky top-0 z-10 flex items-center gap-3 border-b border-white/5 bg-neutral-50/90 px-4 py-3 backdrop-blur dark:border-neutral-800 dark:bg-neutral-950/90">
      {back && (
        <Link href={back} className="-ml-1 px-1 text-xl" aria-label="Back">
          ‹
        </Link>
      )}
      <h1 className="flex-1 truncate text-lg font-bold">{title}</h1>
      <Link href="/profile" className="text-sm font-medium text-neutral-400">
        Profile
      </Link>
    </header>
  );
}
