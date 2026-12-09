"use client";

import { useActionState } from "react";
import type { ActionState } from "@/lib/actions/leagues";

export function ActionForm({
  action,
  children,
  submitLabel,
  className = "flex flex-col gap-3",
}: {
  action: (state: ActionState, form: FormData) => Promise<ActionState>;
  children: React.ReactNode;
  submitLabel: string;
  className?: string;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);
  return (
    <form action={formAction} className={className}>
      {children}
      <button disabled={pending} className="btn-primary">
        {pending ? "Saving…" : submitLabel}
      </button>
      {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
      {state?.ok && <p className="text-sm text-emerald-600">{state.ok}</p>}
    </form>
  );
}
