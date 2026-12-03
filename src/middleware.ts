/**
 * Keeps the admin's session alive.
 *
 * Supabase access tokens are short-lived. A server component cannot write
 * cookies, so without this the refreshed token has nowhere to go and an admin
 * is signed out mid-edit. Middleware is the one place in the request that can
 * both read the cookie and set a new one.
 *
 * It does NOT decide who may see /admin. That check belongs next to the data,
 * in the layout and in row level security, where it cannot be bypassed by a
 * request that happens not to match this matcher.
 */
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/**
 * What Supabase hands `setAll`.
 *
 * Annotated rather than inferred: @supabase/ssr stopped exporting the callback
 * parameter's type in a way TypeScript could infer here, so an upgrade turned
 * this into an implicit `any` and failed the build. Written out with only the
 * three fields this code touches, so a future change to their options type
 * cannot break it again.
 */
type CookieToSet = {
  name: string;
  value: string;
  options?: Record<string, unknown>;
};

export async function middleware(request: NextRequest) {
  const response = NextResponse.next({ request });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return response;

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list: CookieToSet[]) => {
        for (const { name, value, options } of list) {
          response.cookies.set(name, value, options);
        }
      },
    },
  });

  // Touching the user is what triggers the refresh.
  await supabase.auth.getUser();
  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/admin"],
};
