/** The website the app shows. Change for testing against a preview deploy. */
export const SITE_URL = "https://partsaur.com";

/** Pages on these hosts stay inside the app; everything else opens outside it. */
const APP_HOSTS = new Set(["partsaur.com", "www.partsaur.com"]);

/**
 * Added to the WebView's user agent. The website looks for this to switch on
 * "app mode" (hides plan prices, checkout and Boost purchases) — see lib/app-mode.ts.
 */
export const USER_AGENT_SUFFIX = "PartsaurApp/1.0";

export function isAppUrl(raw: string) {
  try {
    const u = new URL(raw);
    return (u.protocol === "https:" || u.protocol === "http:") && APP_HOSTS.has(u.hostname);
  } catch {
    return false;
  }
}

/** Supabase login redirects (e.g. an older login email) must finish inside the app to sign you in. */
export function isAuthRedirect(raw: string) {
  try {
    const u = new URL(raw);
    return u.protocol === "https:" && u.hostname.endsWith(".supabase.co") && u.pathname.startsWith("/auth/");
  } catch {
    return false;
  }
}

/** partsaur://listing/123 or https://partsaur.com/listing/123 → https://partsaur.com/listing/123 */
export function toSiteUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  if (isAppUrl(raw)) return raw;
  const m = raw.match(/^partsaur:\/\/\/?(.*)$/);
  if (m) return `${SITE_URL}/${m[1]}`;
  return null;
}
