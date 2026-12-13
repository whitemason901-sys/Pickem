import { NextResponse } from "next/server";
import { forms, isInquiryKind, validate, type Values } from "@/lib/inquiry";

/**
 * Receives every form on the site.
 *
 * Delivery is deliberately not faked. Set INQUIRY_WEBHOOK_URL to any endpoint
 * that accepts a JSON POST (a CRM webhook, Zapier/Make, Formspree, a
 * serverless email sender…) and submissions are forwarded there. Until it is
 * set, this returns 503 and the form tells the visitor plainly that nothing
 * was sent, with the phone number and email to use instead.
 */
export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }

  const { kind, values, context } = body as { kind: unknown; values: unknown; context?: unknown };
  if (!isInquiryKind(kind) || typeof values !== "object" || values === null) {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }

  // Keep only known fields, as strings.
  const clean: Values = {};
  for (const f of forms[kind]) {
    const v = (values as Record<string, unknown>)[f.name];
    if (typeof v === "string") clean[f.name] = v.trim();
  }

  // Honeypot: bots fill the hidden "company" field. Pretend success, drop it.
  if (typeof (values as Record<string, unknown>).company === "string" && (values as Record<string, string>).company) {
    return NextResponse.json({ ok: true });
  }

  const errors = validate(kind, clean);
  if (Object.keys(errors).length) {
    return NextResponse.json({ error: "invalid", errors }, { status: 422 });
  }

  const webhook = process.env.INQUIRY_WEBHOOK_URL;
  if (!webhook) {
    return NextResponse.json({ error: "not_configured" }, { status: 503 });
  }

  try {
    const res = await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind,
        values: clean,
        context: typeof context === "string" ? context.slice(0, 200) : undefined,
        receivedAt: new Date().toISOString(),
      }),
    });
    if (!res.ok) throw new Error(`Webhook responded ${res.status}`);
  } catch (err) {
    console.error("Inquiry delivery failed", err);
    return NextResponse.json({ error: "delivery_failed" }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
