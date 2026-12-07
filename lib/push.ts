import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

const EXPO_PUSH_URL = "https://exp.host/--/api/v2/push/send";

export type PushMessage = {
  title: string;
  body: string;
  /** Page to open when tapped (full https://partsaur.com/... URL). */
  url: string;
};

type Ticket = { status: "ok" | "error"; id?: string; message?: string; details?: { error?: string } };

/**
 * Push to every phone a person has the app on — if they left "Push notifications" on.
 * Never throws: push is a bonus on top of email.
 */
export async function sendPush(userId: string | null | undefined, msg: PushMessage) {
  if (!userId) return;
  try {
    const admin = createAdminClient();
    const [{ data: profile }, { data: rows, error }] = await Promise.all([
      admin.from("profiles").select("push_enabled").eq("id", userId).maybeSingle(),
      admin.from("push_tokens").select("token").eq("user_id", userId),
    ]);
    if (error || !rows?.length || profile?.push_enabled === false) return;

    const tokens = rows.map((r) => r.token as string);
    const res = await fetch(EXPO_PUSH_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        // Only needed if "Enhanced push security" is turned on for the project at expo.dev.
        ...(process.env.EXPO_ACCESS_TOKEN && { Authorization: `Bearer ${process.env.EXPO_ACCESS_TOKEN}` }),
      },
      body: JSON.stringify(
        tokens.map((to) => ({
          to,
          title: msg.title.slice(0, 100),
          body: msg.body.slice(0, 300),
          data: { url: msg.url },
          sound: "default",
          channelId: "default",
          priority: "high",
        })),
      ),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      console.error("push send failed:", res.status, await res.text().catch(() => ""));
      return;
    }

    // Phones that uninstalled the app: forget their tokens.
    const { data: tickets } = (await res.json()) as { data?: Ticket[] };
    const dead = (tickets ?? [])
      .map((t, i) => (t.status === "error" && t.details?.error === "DeviceNotRegistered" ? tokens[i] : null))
      .filter((t): t is string => Boolean(t));
    if (dead.length) await admin.from("push_tokens").delete().in("token", dead);
  } catch (e) {
    console.error("push send failed:", e);
  }
}
