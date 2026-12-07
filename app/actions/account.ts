"use server";

import { redirect } from "next/navigation";
import { deleteAccountEverywhere } from "@/lib/account-deletion";
import { createClient } from "@/lib/supabase/server";

export type DeleteState = { error?: string };

export async function deleteMyAccount(_prev: DeleteState, formData: FormData): Promise<DeleteState> {
  if (String(formData.get("confirm") ?? "").trim().toUpperCase() !== "DELETE") {
    return { error: "Type DELETE to confirm." };
  }
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/account");

  try {
    await deleteAccountEverywhere(user.id, user.email ?? "");
  } catch (e) {
    console.error("account deletion failed:", e);
    return {
      error:
        "We couldn't finish deleting your account, so nothing was removed from your plan. Try again in a minute, or email us and we'll do it for you.",
    };
  }
  await supabase.auth.signOut().catch(() => {});
  redirect("/delete-account?deleted=1");
}
