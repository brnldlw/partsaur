"use server";

import { revalidatePath } from "next/cache";
import { getAccount } from "@/lib/profile";
import { createClient } from "@/lib/supabase/server";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type BlockResult = { ok: boolean; error?: string };

export async function blockUser(userId: string): Promise<BlockResult> {
  if (!UUID.test(userId)) return { ok: false, error: "User not found." };
  const { user, profile } = await getAccount();
  if (!user || !profile) return { ok: false, error: "Sign in to block someone." };
  if (userId === user.id) return { ok: false, error: "You can't block yourself." };

  const supabase = await createClient();
  const { error } = await supabase.from("user_blocks").insert({ blocker_id: user.id, blocked_id: userId });
  if (error && error.code !== "23505") {
    console.error("block failed:", error.message);
    return { ok: false, error: "Couldn't block. Try again." };
  }
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function unblockUser(userId: string): Promise<BlockResult> {
  if (!UUID.test(userId)) return { ok: false, error: "User not found." };
  const { user } = await getAccount();
  if (!user) return { ok: false, error: "Sign in again." };

  const supabase = await createClient();
  const { error } = await supabase.from("user_blocks").delete().eq("blocker_id", user.id).eq("blocked_id", userId);
  if (error) {
    console.error("unblock failed:", error.message);
    return { ok: false, error: "Couldn't unblock. Try again." };
  }
  revalidatePath("/", "layout");
  return { ok: true };
}

/** Form version for the Account page list. */
export async function unblockFromForm(formData: FormData) {
  await unblockUser(String(formData.get("user_id") ?? ""));
}
