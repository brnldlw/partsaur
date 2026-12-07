"use server";

import { cookies } from "next/headers";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

/** Remembers this phone's token so signing out can stop its notifications. */
const PUSH_COOKIE = "ps_push";
const TOKEN = /^Expo(nent)?PushToken\[[^\]]{1,180}\]$/;

export type RegisterResult = { signedIn: boolean; saved: boolean };

/** The phone app reports its push token; attach it to whoever is signed in. */
export async function registerPushToken(token: string, platform: string): Promise<RegisterResult> {
  if (!TOKEN.test(token) || (platform !== "ios" && platform !== "android")) return { signedIn: false, saved: false };
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { signedIn: false, saved: false };

  const admin = createAdminClient();
  const { data: profile } = await admin.from("profiles").select("id").eq("id", user.id).maybeSingle();
  if (!profile) return { signedIn: true, saved: false }; // finish onboarding first

  const { error } = await admin
    .from("push_tokens")
    .upsert({ token, user_id: user.id, platform, last_seen_at: new Date().toISOString() }, { onConflict: "token" });
  if (error) {
    console.error("push token save failed:", error.message);
    return { signedIn: true, saved: false };
  }
  (await cookies()).set(PUSH_COOKIE, token, { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 365 });
  return { signedIn: true, saved: true };
}

/** Account page "Push notifications" switch. */
export async function setPushEnabled(enabled: boolean): Promise<{ ok: boolean }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false };
  const { error } = await supabase.from("profiles").update({ push_enabled: enabled }).eq("id", user.id);
  if (error) console.error("push setting save failed:", error.message);
  return { ok: !error };
}

/** For the phone app: is someone signed in with a finished account (so it's a good time to ask)? */
export async function pushReady(): Promise<boolean> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return false;
  const { data } = await supabase.from("profiles").select("id").eq("id", user.id).maybeSingle();
  return Boolean(data);
}
