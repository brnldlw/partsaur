import "server-only";
import { getStripe, isStripeEnabled } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";

type Admin = ReturnType<typeof createAdminClient>;

/** Case-insensitive exact match for ilike (escape its wildcards). */
const exact = (email: string) => email.replace(/[\\%_]/g, "\\$&");

const LIVE_SUB_STATUSES = new Set(["active", "trialing", "past_due", "unpaid", "incomplete", "paused"]);

/**
 * Step 1: stop billing. Cancels every live Stripe subscription tied to this person
 * (their businesses' customers, plus any Founding presale bought with their email).
 * Throws if Stripe can't be reached, so we never delete someone who's still being charged.
 */
async function cancelSubscriptions(admin: Admin, userId: string, email: string) {
  const { data: businesses } = await admin
    .from("businesses")
    .select("stripe_customer_id, stripe_subscription_id")
    .eq("owner_id", userId);
  const { data: founding } = await admin
    .from("founding_signups")
    .select("stripe_customer_id, stripe_subscription_id")
    .ilike("email", exact(email));

  const rows = [...(businesses ?? []), ...(founding ?? [])];
  const customers = new Set(rows.map((r) => r.stripe_customer_id).filter(Boolean) as string[]);
  const subs = new Set(rows.map((r) => r.stripe_subscription_id).filter(Boolean) as string[]);
  if (!customers.size && !subs.size) return;
  if (!isStripeEnabled()) throw new Error("Stripe isn't configured, so we can't cancel the subscription.");

  const stripe = getStripe();
  for (const customer of customers) {
    const list = await stripe.subscriptions.list({ customer, status: "all", limit: 100 });
    for (const s of list.data) subs.add(s.id);
  }
  for (const id of subs) {
    const s = await stripe.subscriptions.retrieve(id);
    if (LIVE_SUB_STATUSES.has(s.status)) await stripe.subscriptions.cancel(id);
  }
}

/** Every file under `<userId>/` in a bucket (uploads always go in the user's own folder). */
async function listFolder(admin: Admin, bucket: string, prefix: string, depth = 0): Promise<string[]> {
  if (depth > 4) return [];
  const out: string[] = [];
  for (let offset = 0; ; offset += 1000) {
    const { data, error } = await admin.storage.from(bucket).list(prefix, { limit: 1000, offset });
    if (error || !data?.length) break;
    for (const item of data) {
      const path = `${prefix}/${item.name}`;
      if (item.id) out.push(path);
      else out.push(...(await listFolder(admin, bucket, path, depth + 1)));
    }
    if (data.length < 1000) break;
  }
  return out;
}

async function removeFiles(admin: Admin, bucket: string, paths: string[]) {
  const unique = [...new Set(paths)];
  for (let i = 0; i < unique.length; i += 100) {
    const { error } = await admin.storage.from(bucket).remove(unique.slice(i, i + 100));
    if (error) throw new Error(`Couldn't delete files in ${bucket}: ${error.message}`);
  }
}

/** Step 2: listing photos + EPA 608 card files. */
async function deleteFiles(admin: Admin, userId: string) {
  const { data: listings } = await admin.from("listings").select("id").eq("seller_id", userId);
  const listingIds = (listings ?? []).map((l) => l.id);
  const { data: photos } = listingIds.length
    ? await admin.from("listing_photos").select("storage_path").in("listing_id", listingIds)
    : { data: [] };
  const { data: certs } = await admin.from("certifications").select("storage_path").eq("profile_id", userId);

  await removeFiles(admin, "listing-photos", [
    ...(photos ?? []).map((p) => p.storage_path as string),
    ...(await listFolder(admin, "listing-photos", userId)),
  ]);
  await removeFiles(admin, "certifications", [
    ...(certs ?? []).map((c) => c.storage_path as string).filter(Boolean),
    ...(await listFolder(admin, "certifications", userId)),
  ]);
}

/**
 * Permanently deletes a Partsaur account. Order matters:
 *  1. cancel Stripe subscriptions (abort on failure)
 *  2. delete photos + certification files
 *  3. delete email-keyed rows (waitlist, part alerts, email log)
 *  4. delete the login → the database cascades profile, business, listings,
 *     Wanted requests, matches, conversations + messages, certifications, reports, blocks.
 * Kept: founding_signups (payment record; Stripe keeps its own receipts).
 */
export async function deleteAccountEverywhere(userId: string, email: string) {
  const admin = createAdminClient();
  await cancelSubscriptions(admin, userId, email);
  await deleteFiles(admin, userId);

  await admin.from("waitlist").delete().ilike("email", exact(email));
  await admin.from("part_alerts").delete().eq("user_id", userId);
  await admin.from("part_alerts").delete().ilike("email", exact(email));
  await admin.from("email_log").delete().eq("to_user_id", userId);

  const { error } = await admin.auth.admin.deleteUser(userId);
  if (error) throw new Error(`Couldn't delete login: ${error.message}`);
}
