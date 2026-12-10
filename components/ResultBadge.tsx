const STYLES: Record<string, string> = {
  win: "bg-green-500/15 text-green-400",
  loss: "bg-red-500/15 text-red-400",
  push: "bg-neutral-700 text-neutral-200",
  void: "bg-neutral-800 text-neutral-500 line-through",
  needs_review: "bg-amber-400/15 text-amber-300",
  open: "bg-neutral-800 text-neutral-500",
};
const LABELS: Record<string, string> = { win: "W", loss: "L", push: "Push", void: "Void", needs_review: "Review", open: "—" };

export function ResultBadge({ status, result }: { status: string; result: string | null }) {
  const key = status === "graded" && result ? result : status;
  return <span className={`rounded px-1.5 py-0.5 text-xs font-bold ${STYLES[key] ?? STYLES.open}`}>{LABELS[key] ?? key}</span>;
}
