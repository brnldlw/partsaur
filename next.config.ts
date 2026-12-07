import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  async rewrites() {
    return [
      // Phone app links (Universal Links / App Links). See lib/app-links.ts.
      { source: "/.well-known/apple-app-site-association", destination: "/api/well-known/apple-app-site-association" },
      { source: "/.well-known/assetlinks.json", destination: "/api/well-known/assetlinks" },
    ];
  },
};

export default nextConfig;
