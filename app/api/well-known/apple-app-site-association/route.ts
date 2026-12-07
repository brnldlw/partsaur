import { APP_ID, APP_LINK_PATHS } from "@/lib/app-links";

/**
 * Served at /.well-known/apple-app-site-association (see next.config.ts).
 * Needs APPLE_TEAM_ID (developer.apple.com → Membership details) set in Vercel.
 */
export function GET() {
  const teamId = process.env.APPLE_TEAM_ID?.trim();
  if (!teamId) return new Response("Not configured", { status: 404 });
  return Response.json(
    {
      applinks: {
        details: [{ appIDs: [`${teamId}.${APP_ID}`], components: APP_LINK_PATHS.map((p) => ({ "/": p })) }],
      },
    },
    { headers: { "Cache-Control": "public, max-age=3600" } },
  );
}
