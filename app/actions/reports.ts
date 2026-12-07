"use server";

import { updateTag } from "next/cache";
import { listingTag } from "@/lib/listings";
import { getAccount } from "@/lib/profile";
import { reasonsFor, type ReportKind } from "@/lib/reports";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type ReportState = { ok: boolean; error?: string };

/** One action for all three report kinds: listing, message, user. */
export async function submitReport(_prev: ReportState, formData: FormData): Promise<ReportState> {
  const { user, profile } = await getAccount();
  if (!user || !profile) return { ok: false, error: "Sign in to report." };

  const kind = String(formData.get("kind") ?? "listing") as ReportKind;
  const targetId = String(formData.get("target_id") ?? formData.get("listing_id") ?? "");
  const reason = String(formData.get("reason") ?? "");
  const note = String(formData.get("note") ?? "").trim();
  if (!UUID.test(targetId)) return { ok: false, error: "Couldn't find what you're reporting." };
  if (!reasonsFor(kind).some((r) => r.value === reason)) return { ok: false, error: "Pick a reason." };
  if (note.length > 1000) return { ok: false, error: "Note is too long." };

  if (kind === "listing") return reportListing(user.id, targetId, reason, note);
  if (kind === "message") return reportMessage(user.id, targetId, reason, note);
  if (kind === "user") return reportUser(user.id, targetId, reason, note);
  return { ok: false, error: "Couldn't send the report." };
}

async function reportListing(userId: string, listingId: string, reason: string, note: string): Promise<ReportState> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("reports")
    .insert({ reporter_id: userId, listing_id: listingId, reason, note: note || null });
  if (error) {
    if (error.code === "23505") return { ok: true }; // already reported
    if (error.message.includes("OWN_LISTING")) return { ok: false, error: "That's your own listing." };
    console.error("report insert failed:", error.message);
    return { ok: false, error: "Couldn't send the report. Try again." };
  }
  // A 3rd report auto-hides the listing; drop the cached page.
  updateTag(listingTag(listingId));
  return { ok: true };
}

async function reportMessage(userId: string, messageId: string, reason: string, note: string): Promise<ReportState> {
  // Read with the user's own access: proves they're in that conversation.
  const supabase = await createClient();
  const { data: m } = await supabase
    .from("messages")
    .select("id, body, sender_id, conversation_id")
    .eq("id", messageId)
    .maybeSingle();
  if (!m) return { ok: false, error: "Message not found." };
  if (m.sender_id === userId) return { ok: false, error: "That's your own message." };

  const { error } = await createAdminClient().from("reports").insert({
    kind: "message",
    reporter_id: userId,
    message_id: m.id,
    message_body: m.body,
    conversation_id: m.conversation_id,
    reported_user_id: m.sender_id,
    reason,
    note: note || null,
  });
  if (error && error.code !== "23505") {
    console.error("message report failed:", error.message);
    return { ok: false, error: "Couldn't send the report. Try again." };
  }
  return { ok: true };
}

async function reportUser(userId: string, reportedId: string, reason: string, note: string): Promise<ReportState> {
  if (reportedId === userId) return { ok: false, error: "You can't report yourself." };
  const admin = createAdminClient();
  const { data: p } = await admin.from("profiles").select("id").eq("id", reportedId).maybeSingle();
  if (!p) return { ok: false, error: "User not found." };

  const { error } = await admin.from("reports").insert({
    kind: "user",
    reporter_id: userId,
    reported_user_id: reportedId,
    reason,
    note: note || null,
  });
  if (error && error.code !== "23505") {
    console.error("user report failed:", error.message);
    return { ok: false, error: "Couldn't send the report. Try again." };
  }
  return { ok: true };
}

