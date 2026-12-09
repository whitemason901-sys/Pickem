import { type EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { safeNext } from "@/lib/safe-next";
import { requestOrigin } from "@/lib/request-origin";

// Magic-link landing. Handles both link formats:
// - token_hash (our email template): works even if the phone opens the link in
//   a different browser than the one that asked for it.
// - code (Supabase's default template, PKCE): works only in the same browser.
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const origin = requestOrigin(request);
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const code = searchParams.get("code");
  const next = safeNext(searchParams.get("next"));

  let failure = searchParams.get("error_description");
  const supabase = await createClient();

  if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) return NextResponse.redirect(new URL(next, origin));
    failure = error.message;
  } else if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(next, origin));
    failure = /verifier/i.test(error.message)
      ? "This link was opened in a different browser than the one you signed in from. Request a new link, then press and hold it in your email and open it in that same browser."
      : error.message;
  }

  return NextResponse.redirect(
    new URL(`/login?error=${encodeURIComponent(failure ?? "That link expired or was already used.")}`, origin),
  );
}
