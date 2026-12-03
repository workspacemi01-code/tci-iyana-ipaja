/**
 * The three ways this app talks to Supabase, and which one to reach for.
 *
 *   browserClient()  — lives in ./supabase-browser, because this file imports
 *                      next/headers and a client component that pulled it in
 *                      would not build.
 *
 *   serverClient()   — in a server component, action or route handler. Reads
 *                      the same cookie, so row level security sees the signed-in
 *                      admin and the admin policies apply.
 *
 *   adminClient()    — the service key. Bypasses EVERY policy in schema.sql.
 *                      Only for work no user can be the author of: writing a
 *                      donation row from a payment callback. Never imported
 *                      into a client component — the "server-only" import at the
 *                      top makes that a build error rather than a leak.
 *
 * The anon key being public is not an oversight. It identifies the project, not
 * a person; what it is allowed to do is decided entirely by the policies in
 * schema.sql, which is why those policies are the thing to read carefully.
 */
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import "server-only";
import { PUBLIC, SERVER } from "./env";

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

export async function serverClient() {
  const store = await cookies();
  return createServerClient(PUBLIC.supabaseUrl, PUBLIC.supabaseAnonKey, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list: CookieToSet[]) => {
        /* A server COMPONENT cannot set cookies; only an action or route
           handler can. Supabase calls this during token refresh in both, so
           the throw is swallowed rather than crashing a page render — the
           middleware refreshes the session where it is allowed to. */
        try {
          for (const { name, value, options } of list) {
            store.set(name, value, options);
          }
        } catch {
          // Rendering a page. The middleware already refreshed this.
        }
      },
    },
  });
}

/**
 * Bypasses row level security. Read the warning above before using it.
 *
 * Returns null when the key is unset, so a deployment missing it fails as a
 * feature that reports itself unavailable rather than as a crash on an
 * undefined client.
 */
export function adminClient() {
  if (!SERVER.supabaseServiceKey) return null;
  return createClient(PUBLIC.supabaseUrl, SERVER.supabaseServiceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
