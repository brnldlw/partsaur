/**
 * Universal Links (iOS) / App Links (Android): which partsaur.com pages open in the phone app.
 * Keep in sync with android.intentFilters in mobile/app.json.
 */
export const APP_ID = "com.partsaur.app";

export const APP_LINK_PATHS = [
  "/auth/confirm*", // login email links
  "/listing/*",
  "/part/*",
  "/wanted*",
  "/messages*",
  "/shop/*",
  "/r/*",
  "/search*",
  "/account*",
  "/m/*", // "I have it" links in Wanted emails
];
