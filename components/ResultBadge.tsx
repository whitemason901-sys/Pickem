const STYLES: Record<string, string> = {
  win: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-100",
  loss: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100",
  push: "bg-neutral-200 text-neutral-700 dark:bg-neutral-700 dark:text-neutral-100",
  void: "bg-neutral-200 text-neutral-500 line-through dark:bg-neutral-800",
  needs_review: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-100",
  open: "bg-neutral-100 text-neutral-500 dark:bg-neutral-800",
};
const LABELS: Record<string, string> = { win: "W", loss: "L", push: "Push", void: "Void", needs_review: "Review", open: "—" };

export function ResultBadge({ status, result }: { status: string; result: string | null }) {
  const key = status === "graded" && result ? result : status;
  return <span className={`rounded px-1.5 py-0.5 text-xs font-bold ${STYLES[key] ?? STYLES.open}`}>{LABELS[key] ?? key}</span>;
}
