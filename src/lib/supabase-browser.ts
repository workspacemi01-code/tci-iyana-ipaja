/**
 * The Supabase client for the BROWSER.
 *
 * Its own module, separate from the server one, because they cannot share a
 * file: the server client imports `next/headers`, and any client component that
 * imported the shared module would drag that in and fail the build. (It did.)
 * Splitting them makes the boundary a file boundary, which is the only kind the
 * bundler enforces.
 *
 * Holds the session in a cookie, so an admin stays signed in across a reload.
 *
 * The anon key being public is not an oversight. It identifies the project, not
 * a person; what it may do is decided entirely by the policies in
 * supabase/schema.sql, which is why those policies are the thing to read
 * carefully.
 */
import { createBrowserClient } from "@supabase/ssr";
import { PUBLIC } from "./env";

export function browserClient() {
  return createBrowserClient(PUBLIC.supabaseUrl, PUBLIC.supabaseAnonKey);
}
