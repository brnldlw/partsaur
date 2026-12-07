import "server-only";
import { cookies, headers } from "next/headers";
import { APP_COOKIE, isAppUserAgent } from "@/lib/app-mode";

/** For server actions: refuse purchases started from inside the phone app. */
export async function isAppRequest() {
  const [h, jar] = await Promise.all([headers(), cookies()]);
  return isAppUserAgent(h.get("user-agent")) || jar.get(APP_COOKIE)?.value === "1";
}
