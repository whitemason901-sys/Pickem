"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { ChevronDown, Check } from "lucide-react";
import { forms, validate, type Errors, type InquiryKind, type Values } from "@/lib/inquiry";
import { site } from "@/content/site";

type Status =
  | { state: "idle" }
  | { state: "sending" }
  | { state: "sent" }
  | { state: "unavailable" }
  | { state: "failed" };

// Error red is the one colour outside the brand palette: errors must read as errors.
const inputBase =
  "peer w-full rounded-lg border bg-clarity px-4 pb-2.5 pt-6 text-[1rem] text-integrity outline-none transition-colors duration-200 placeholder:text-integrity/45 focus:border-depth focus:ring-4 focus:ring-precision/50";

export function InquiryForm({
  kind,
  submitLabel = "Send message",
  context,
}: {
  kind: InquiryKind;
  submitLabel?: string;
  /** Extra context sent with the inquiry, e.g. the listing address. */
  context?: string;
}) {
  const fields = forms[kind];
  const uid = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>({ state: "idle" });

  const read = (): Values => {
    const data = new FormData(formRef.current!);
    const v: Values = {};
    data.forEach((value, key) => (v[key] = String(value)));
    return v;
  };

  const focusFirstError = (errs: Errors) => {
    const first = fields.find((f) => errs[f.name]);
    if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first.name}"]`)?.focus();
  };

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const values = read();
    const errs = validate(kind, values);
    setErrors(errs);
    if (Object.keys(errs).length) {
      focusFirstError(errs);
      return;
    }
    setStatus({ state: "sending" });
    try {
      const res = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, values, context }),
      });
      if (res.ok) {
        setStatus({ state: "sent" });
        formRef.current?.reset();
        return;
      }
      const body = await res.json().catch(() => ({}));
      if (res.status === 422 && body.errors) {
        setErrors(body.errors);
        setStatus({ state: "idle" });
        focusFirstError(body.errors);
      } else if (res.status === 503) {
        setStatus({ state: "unavailable" });
      } else {
        setStatus({ state: "failed" });
      }
    } catch {
      setStatus({ state: "failed" });
    }
  }

  const clearError = (name: string) => {
    if (!errors[name]) return;
    setErrors((prev) => {
      const next = { ...prev };
      delete next[name];
      return next;
    });
  };

  if (status.state === "sent") {
    return (
      <div role="status" className="border-y-2 border-integrity px-8 py-12 text-center">
        <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-depth text-clarity">
          <Check aria-hidden className="size-5" />
        </span>
        <p className="display mt-6 text-[2rem]">Thank you. We’ve received your note.</p>
        <p className="mx-auto mt-3 max-w-sm text-integrity/75">Someone from our team will be in touch within one business day.</p>
      </div>
    );
  }

  return (
    <form ref={formRef} noValidate onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2" aria-describedby={`${uid}-status`}>
      {fields.map((f) => {
        const id = `${uid}-${f.name}`;
        const err = errors[f.name];
        const describedBy = err ? `${id}-error` : undefined;
        const border = err ? "border-[#b4533c]" : "border-integrity/15 hover:border-depth/50";
        const label = (
          <label
            htmlFor={id}
            className="pointer-events-none absolute left-4 top-2 text-[0.72rem] font-medium text-integrity/75"
          >
            {f.label}
            {f.required && <span aria-hidden className="text-depth"> *</span>}
          </label>
        );
        return (
          <div key={f.name} className={f.wide || f.type === "textarea" ? "sm:col-span-2" : ""}>
            <div className="relative">
              {f.type === "textarea" ? (
                <textarea
                  id={id}
                  name={f.name}
                  rows={5}
                  required={f.required}
                  aria-invalid={!!err}
                  aria-describedby={describedBy}
                  onInput={() => clearError(f.name)}
                  className={`${inputBase} ${border} resize-y pt-7`}
                />
              ) : f.type === "select" ? (
                <>
                  <select
                    id={id}
                    name={f.name}
                    required={f.required}
                    defaultValue=""
                    aria-invalid={!!err}
                    aria-describedby={describedBy}
                    onChange={() => clearError(f.name)}
                    className={`${inputBase} ${border} appearance-none pr-10`}
                  >
                    <option value="" disabled>Select…</option>
                    {f.options!.map((o) => <option key={o}>{o}</option>)}
                  </select>
                  <ChevronDown aria-hidden className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-integrity/75" />
                </>
              ) : (
                <input
                  id={id}
                  name={f.name}
                  type={f.type}
                  required={f.required}
                  autoComplete={f.autoComplete}
                  placeholder={f.placeholder}
                  aria-invalid={!!err}
                  aria-describedby={describedBy}
                  onInput={() => clearError(f.name)}
                  className={`${inputBase} ${border}`}
                />
              )}
              {label}
            </div>
            {err && (
              <p id={`${id}-error`} className="mt-1.5 pl-1 text-[0.8rem] text-[#9c4330]">
                {err}
              </p>
            )}
          </div>
        );
      })}

      {/* Honeypot, hidden from people and assistive tech */}
      <div aria-hidden className="absolute -left-[9999px] h-0 overflow-hidden">
        <label>Company<input type="text" name="company" tabIndex={-1} autoComplete="off" /></label>
      </div>

      <div className="mt-3 flex flex-col gap-5 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[0.85rem] text-integrity/75">
          <span aria-hidden className="text-depth">*</span> Required. We never share your details.
        </p>
        <button
          type="submit"
          disabled={status.state === "sending"}
          className="inline-flex items-center justify-center rounded-full bg-depth px-7 py-3 text-[0.95rem] font-medium text-clarity transition-colors duration-300 hover:bg-integrity disabled:opacity-60"
        >
          {status.state === "sending" ? "Sending…" : submitLabel}
        </button>
      </div>

      <div id={`${uid}-status`} role="status" aria-live="polite" className="sm:col-span-2">
        {status.state === "unavailable" && (
          <div className="border-l-4 border-depth bg-serenity/40 px-5 py-4 text-[0.9rem] leading-relaxed text-integrity">
            <strong className="font-semibold">Your message was not sent.</strong> Online inquiries aren’t connected yet.
            Please call us at <a className="underline" href={site.phoneHref}>{site.phone}</a> or email{" "}
            <a className="underline" href={`mailto:${site.email}`}>{site.email}</a>. Your details are still in the form.
          </div>
        )}
        {status.state === "failed" && (
          <div className="border-l-4 border-depth bg-serenity/40 px-5 py-4 text-[0.9rem] leading-relaxed text-integrity">
            <strong className="font-semibold">Something went wrong and your message was not sent.</strong> Please try again, or
            reach us at <a className="underline" href={site.phoneHref}>{site.phone}</a>.
          </div>
        )}
      </div>
    </form>
  );
}
