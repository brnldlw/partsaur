/**
 * "App mode": the site is running inside the Partsaur phone app.
 * The app adds APP_UA_TOKEN to its user agent (Capacitor: `appendUserAgent: "PartsaurApp"`).
 * Visiting any page with ?app=1 also turns it on (cookie), ?app=0 turns it off — handy for testing.
 *
 * In app mode we hide plan prices, subscribe buttons, and Boost purchases (App Store /
 * Google Play rules on digital purchases) and show "Manage your plan at partsaur.com".
 */
export const APP_UA_TOKEN = "PartsaurApp";
export const APP_COOKIE = "partsaur_app";

export function isAppUserAgent(ua: string | null | undefined) {
  return Boolean(ua && ua.includes(APP_UA_TOKEN));
}

/** Runs in <head> before paint so prices never flash on screen. */
export const APP_MODE_SCRIPT = `(function(){try{var d=document.documentElement,q=new URLSearchParams(location.search).get("app");if(q==="1"||(q!=="0"&&(navigator.userAgent.indexOf("${APP_UA_TOKEN}")>-1||document.cookie.indexOf("${APP_COOKIE}=1")>-1)))d.setAttribute("data-app","1");}catch(e){}})();`;
