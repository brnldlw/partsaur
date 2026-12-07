import "server-only";
import { createClient } from "@/lib/supabase/server";

/** IDs of people the signed-in user has blocked (empty when signed out). */
export async function getBlockedIds(userId: string | null | undefined): Promise<Set<string>> {
  if (!userId) return new Set();
  const supabase = await createClient();
  const { data, error } = await supabase.from("user_blocks").select("blocked_id").eq("blocker_id", userId);
  if (error) {
    // Migration 0012 not run yet — act like nobody is blocked.
    console.error("user_blocks load failed:", error.message);
    return new Set();
  }
  return new Set((data ?? []).map((r) => r.blocked_id as string));
}

/** True if either person blocked the other. */
export async function isBlockedPair(a: string, b: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("is_blocked_pair", { a, b });
  if (error) return false;
  return Boolean(data);
}

/** Drops listings whose seller the viewer blocked. Search results don't carry seller IDs, so look them up. */
export async function hideBlockedListings<T extends { id: string }>(hits: T[], blocked: Set<string>): Promise<T[]> {
  if (!blocked.size || !hits.length) return hits;
  const supabase = await createClient();
  const { data } = await supabase
    .from("listings")
    .select("id")
    .in("id", hits.map((h) => h.id))
    .in("seller_id", [...blocked]);
  const hide = new Set((data ?? []).map((r) => r.id as string));
  return hide.size ? hits.filter((h) => !hide.has(h.id)) : hits;
}
