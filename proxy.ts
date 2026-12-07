import { updateSession } from "@/lib/supabase/proxy";
import { type NextRequest } from "next/server";
import { APP_COOKIE, isAppUserAgent } from "@/lib/app-mode";

export async function proxy(request: NextRequest) {
  const response = await updateSession(request);

  // Remember "app mode" (inside the phone app) so server actions can see it too.
  const flag = request.nextUrl.searchParams.get("app");
  if (flag === "0") {
    response.cookies.delete(APP_COOKIE);
  } else if (
    (flag === "1" || isAppUserAgent(request.headers.get("user-agent"))) &&
    request.cookies.get(APP_COOKIE)?.value !== "1"
  ) {
    response.cookies.set(APP_COOKIE, "1", { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  }
  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - images - .svg, .png, .jpg, .jpeg, .gif, .webp
     * Feel free to modify this pattern to include more paths.
     */
    "/((?!api/stripe/webhook|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
