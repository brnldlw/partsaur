"use client";

/**
 * Talking to the Partsaur phone app (Expo WebView in /mobile).
 * Keep in sync with mobile/src/bridge.ts.
 */

type NativeWindow = Window & {
  ReactNativeWebView?: { postMessage: (data: string) => void };
  PartsaurNative?: { platform: "ios" | "android"; version: string };
};

export type PushStatus = {
  type: "push";
  permission: "granted" | "denied" | "undetermined";
  token: string | null;
  platform: "ios" | "android";
};

type NativeEvent =
  | { type: "photo"; requestId: string; base64: string; mimeType: string }
  | { type: "photosDone"; requestId: string; count: number; error?: string }
  | PushStatus;

const win = () => (typeof window === "undefined" ? null : (window as NativeWindow));

/** True inside the Partsaur phone app. */
export function isNativeApp() {
  const w = win();
  return Boolean(w?.ReactNativeWebView && w.PartsaurNative);
}

function post(msg: object) {
  win()?.ReactNativeWebView?.postMessage(JSON.stringify(msg));
}

function listen(handler: (e: NativeEvent) => void) {
  const fn = (e: Event) => handler((e as CustomEvent<NativeEvent>).detail);
  window.addEventListener("partsaur-native", fn);
  return () => window.removeEventListener("partsaur-native", fn);
}

function base64ToFile(base64: string, mimeType: string, name: string) {
  const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  return new File([bytes], name, { type: mimeType });
}

/** Opens the phone's camera or photo library. Resolves with the picked photos ([] if cancelled). */
export function pickNativePhotos(source: "camera" | "library", max: number): Promise<{ files: File[]; error?: string }> {
  return new Promise((resolve) => {
    const requestId = crypto.randomUUID();
    const files: File[] = [];
    const stop = listen((e) => {
      if (!("requestId" in e) || e.requestId !== requestId) return;
      if (e.type === "photo") files.push(base64ToFile(e.base64, e.mimeType, `photo-${files.length + 1}.jpg`));
      if (e.type === "photosDone") {
        stop();
        resolve({ files, error: e.error });
      }
    });
    post({ type: "pickPhotos", requestId, source, max });
  });
}

/** Native share sheet. */
export function nativeShare(opts: { url: string; title?: string; text?: string }) {
  post({ type: "share", ...opts });
}

/** Push permission + token from the app. `ask` shows the system prompt if not asked yet. */
export function getNativePush(ask: boolean): Promise<PushStatus | null> {
  if (!isNativeApp()) return Promise.resolve(null);
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      stop();
      resolve(null);
    }, 15_000);
    const stop = listen((e) => {
      if (e.type !== "push") return;
      clearTimeout(timer);
      stop();
      resolve(e);
    });
    post({ type: "push", ask });
  });
}

/** Share with the app's sheet, the browser's, or copy as a last resort. Returns "copied" when it copied. */
export async function shareLink(opts: { url: string; title?: string; text?: string }): Promise<"shared" | "copied" | "failed"> {
  if (isNativeApp()) {
    nativeShare(opts);
    return "shared";
  }
  if (navigator.share) {
    try {
      await navigator.share(opts);
      return "shared";
    } catch {
      // cancelled — fall through to copy
    }
  }
  try {
    await navigator.clipboard.writeText(opts.url);
    return "copied";
  } catch {
    window.prompt("Copy this link:", opts.url);
    return "failed";
  }
}
