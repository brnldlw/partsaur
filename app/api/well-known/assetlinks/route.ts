import { APP_ID } from "@/lib/app-links";

/**
 * Served at /.well-known/assetlinks.json (see next.config.ts).
 * Needs ANDROID_SHA256_FINGERPRINTS in Vercel: the SHA-256 certificate fingerprints, comma-separated
 * (Play Console → Test and release → App integrity → App signing, plus the EAS upload key for test builds).
 */
export function GET() {
  const fingerprints = (process.env.ANDROID_SHA256_FINGERPRINTS ?? "")
    .split(",")
    .map((f) => f.trim().toUpperCase())
    .filter((f) => /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/.test(f));
  if (!fingerprints.length) return new Response("Not configured", { status: 404 });
  return Response.json(
    [
      {
        relation: ["delegate_permission/common.handle_all_urls"],
        target: { namespace: "android_app", package_name: APP_ID, sha256_cert_fingerprints: fingerprints },
      },
    ],
    { headers: { "Cache-Control": "public, max-age=3600" } },
  );
}
