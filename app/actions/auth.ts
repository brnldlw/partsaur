"use server";

import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isReviewEmail, REVIEW_EMAIL } from "@/lib/review";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export async function signOut() {
  // Stop push notifications to this phone for the account that's leaving.
  const jar = await cookies();
  const pushToken = jar.get("ps_push")?.value;
  if (pushToken) {
    await createAdminClient().from("push_tokens").delete().eq("token", pushToken);
    jar.delete("ps_push");
  }
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

const sha = (s: string) => createHash("sha256").update(s).digest();

/**
 * Reviewer demo login: review@partsaur.com + the fixed code in REVIEW_LOGIN_CODE.
 * Works for that one account only, and only when the code is set and at least 12 characters.
 */
export async function reviewerSignIn(email: string, code: string): Promise<{ ok: boolean; error?: string }> {
  const fail = { ok: false, error: "That code didn't work. Check it and try again." };
  const expected = process.env.REVIEW_LOGIN_CODE?.trim();
  if (!expected || expected.length < 12 || !isReviewEmail(email)) return fail;
  if (!timingSafeEqual(sha(code.trim()), sha(expected))) {
    await new Promise((r) => setTimeout(r, 1000)); // slow down guessing
    return fail;
  }

  const admin = createAdminClient();
  let link = await admin.auth.admin.generateLink({ type: "magiclink", email: REVIEW_EMAIL });
  if (link.error) {
    // First time: create the reviewer login (no email is ever sent).
    await admin.auth.admin.createUser({ email: REVIEW_EMAIL, email_confirm: true });
    link = await admin.auth.admin.generateLink({ type: "magiclink", email: REVIEW_EMAIL });
  }
  const tokenHash = link.data?.properties?.hashed_token;
  if (link.error || !tokenHash) {
    console.error("reviewer link failed:", link.error?.message);
    return { ok: false, error: "Sign-in is unavailable right now. Try again in a minute." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp({ type: "magiclink", token_hash: tokenHash });
  if (error) {
    console.error("reviewer verify failed:", error.message);
    return { ok: false, error: "Sign-in is unavailable right now. Try again in a minute." };
  }
  return { ok: true };
}
