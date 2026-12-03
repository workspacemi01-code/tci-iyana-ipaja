/**
 * Admin reads: everything, including unpublished rows.
 *
 * The public readers in content.ts filter `published`. The admin must see
 * drafts — that is the point of a draft — so these are separate functions
 * rather than a flag, because a flag on a shared function is a flag somebody
 * eventually passes from a public page.
 */
import { serverClient } from "./supabase";

export async function adminRows<T>(
  table: string,
  order: string,
  ascending = true,
): Promise<T[]> {
  const sb = await serverClient();
  const { data } = await sb.from(table).select("*").order(order, { ascending });
  return (data ?? []) as T[];
}
