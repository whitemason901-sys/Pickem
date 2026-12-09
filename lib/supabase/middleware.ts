import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const PUBLIC_PATHS = ["/login", "/auth"];

export async function updateSession(request: NextRequest) {
  // A sign-in link can land on any page with ?code= or ?token_hash= attached
  // (Supabase falls back to the Site URL if the requested redirect isn't allowed).
  // Send it to /auth/confirm so the sign-in completes instead of being dropped.
  const params = request.nextUrl.searchParams;
  if (
    request.nextUrl.pathname !== "/auth/confirm" &&
    (params.has("code") || params.has("token_hash") || params.has("error_description"))
  ) {
    const target = request.nextUrl.clone();
    const back = request.nextUrl.clone();
    for (const k of ["code", "token_hash", "type", "error", "error_code", "error_description"]) back.searchParams.delete(k);
    target.pathname = "/auth/confirm";
    target.search = "";
    for (const k of ["code", "token_hash", "type", "error_description"]) {
      const v = params.get(k);
      if (v) target.searchParams.set(k, v);
    }
    const nextPath = back.pathname === "/login" ? back.searchParams.get("next") ?? "/" : back.pathname + back.search;
    target.searchParams.set("next", nextPath);
    return NextResponse.redirect(target);
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (toSet) => {
          toSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          toSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    },
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;
  if (!user && !PUBLIC_PATHS.some((p) => path === p || path.startsWith(p + "/"))) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    url.searchParams.set("next", path + request.nextUrl.search);
    return NextResponse.redirect(url);
  }
  return response;
}
