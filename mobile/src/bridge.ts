/**
 * Messages between the website and the app. Keep in sync with lib/native-app.ts on the website.
 *
 * Website → app (window.ReactNativeWebView.postMessage(JSON)):
 *   { type: "pickPhotos", requestId, source: "camera" | "library", max }
 *   { type: "share", url, title?, text? }
 *   { type: "push", ask }              — report push permission + token (ask = show the prompt)
 *   { type: "scroll", atTop }          — from the injected script (Android pull-to-refresh)
 *
 * App → website (window "partsaur-native" CustomEvent, detail = message):
 *   { type: "photo", requestId, base64, mimeType }   — one per picked photo
 *   { type: "photosDone", requestId, count, error? } — after the last photo (count 0 = cancelled)
 *   { type: "push", permission, token, platform }
 */
export type WebMessage =
  | { type: "pickPhotos"; requestId: string; source: "camera" | "library"; max: number }
  | { type: "share"; url: string; title?: string; text?: string }
  | { type: "push"; ask?: boolean }
  | { type: "scroll"; atTop: boolean };

export function parseWebMessage(raw: string): WebMessage | null {
  try {
    const msg = JSON.parse(raw);
    return msg && typeof msg.type === "string" ? (msg as WebMessage) : null;
  } catch {
    return null;
  }
}

/** JS to run in the page that delivers a message to the website. */
export function eventScript(msg: unknown) {
  return `window.dispatchEvent(new CustomEvent("partsaur-native",{detail:${JSON.stringify(msg)}}));true;`;
}

/** Runs before the website loads: tells it it's inside the app. */
export function bootScript(platform: string, version: string) {
  return `window.PartsaurNative=${JSON.stringify({ platform, version })};true;`;
}

/** Android only: report whether the page is scrolled to the top, for pull-to-refresh. */
export const SCROLL_SCRIPT = `(function(){
  if (window.__psScroll) return; window.__psScroll = true;
  var last = null;
  function report(){
    var top = (window.scrollY || document.documentElement.scrollTop || 0) <= 0;
    if (top !== last) { last = top; window.ReactNativeWebView.postMessage(JSON.stringify({type:"scroll",atTop:top})); }
  }
  window.addEventListener("scroll", report, {passive:true});
  report();
})();true;`;
