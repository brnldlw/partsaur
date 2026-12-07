"use client";

import { useEffect, useState, useTransition } from "react";
import { registerPushToken, setPushEnabled } from "@/app/actions/push";
import { getNativePush, isNativeApp, type PushStatus } from "@/lib/native-app";

/** Account page: push notifications on/off, plus phone permission help inside the app. */
export function PushSetting({ enabled: initial }: { enabled: boolean }) {
  const [enabled, setEnabled] = useState(initial);
  const [inApp, setInApp] = useState(false);
  const [phone, setPhone] = useState<PushStatus | null>(null);
  const [pending, start] = useTransition();

  useEffect(() => {
    if (!isNativeApp()) return;
    setInApp(true);
    getNativePush(false).then(setPhone);
  }, []);

  async function turnOnPhone() {
    const status = await getNativePush(true);
    setPhone(status);
    if (status?.token) await registerPushToken(status.token, status.platform);
  }

  return (
    <div className="flex flex-col gap-3">
      <label className="flex min-h-12 cursor-pointer items-center gap-3">
        <input
          type="checkbox"
          checked={enabled}
          disabled={pending}
          onChange={(e) => {
            const next = e.target.checked;
            setEnabled(next);
            start(async () => {
              const r = await setPushEnabled(next);
              if (!r.ok) setEnabled(!next);
            });
          }}
          className="size-6 shrink-0 accent-primary"
        />
        <span>
          <span className="font-semibold">Push notifications</span>
          <span className="block text-sm text-muted-foreground">
            New messages, Wanted matches, and Just listed alerts on your phone.
          </span>
        </span>
      </label>

      {!inApp && (
        <p className="text-sm text-muted-foreground">Get these on your phone with the Partsaur app for iPhone and Android.</p>
      )}
      {inApp && enabled && phone?.permission === "undetermined" && (
        <button type="button" onClick={turnOnPhone}
          className="min-h-12 rounded-lg border-2 border-primary px-4 font-semibold text-primary">
          Allow notifications on this phone
        </button>
      )}
      {inApp && enabled && phone?.permission === "denied" && (
        <p className="rounded-lg border-2 p-3 text-sm">
          Notifications are turned off for Partsaur on this phone. Turn them on in your phone&apos;s
          Settings → Partsaur → Notifications.
        </p>
      )}
    </div>
  );
}
