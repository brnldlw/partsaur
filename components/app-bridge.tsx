"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { pushReady, registerPushToken } from "@/app/actions/push";
import { getNativePush, isNativeApp } from "@/lib/native-app";

const DONE_KEY = "ps_push_registered";
const ASKED_KEY = "ps_push_asked";

function store(kind: "session" | "local") {
  try {
    return kind === "session" ? window.sessionStorage : window.localStorage;
  } catch {
    return null;
  }
}

/**
 * Inside the phone app: once someone is signed in, ask for notification permission
 * (one time) and save this phone's push token to their account.
 */
export function AppBridge() {
  const pathname = usePathname();

  useEffect(() => {
    if (!isNativeApp() || pathname.startsWith("/login") || pathname.startsWith("/auth")) return;
    let cancelled = false;
    (async () => {
      let status = await getNativePush(false);
      if (!status || cancelled) return;

      if (status.token) {
        if (store("session")?.getItem(DONE_KEY) === status.token) return;
        const r = await registerPushToken(status.token, status.platform);
        if (r.saved) store("session")?.setItem(DONE_KEY, status.token);
        return;
      }

      // Not asked yet: ask once, only after they've signed in and set up their account.
      if (status.permission === "undetermined" && !store("local")?.getItem(ASKED_KEY)) {
        if (pathname.startsWith("/onboarding")) return;
        const ready = await pushReady().catch(() => false);
        if (!ready || cancelled) return;
        store("local")?.setItem(ASKED_KEY, "1");
        status = await getNativePush(true);
        if (status?.token) {
          const r = await registerPushToken(status.token, status.platform);
          if (r.saved) store("session")?.setItem(DONE_KEY, status.token);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  return null;
}
