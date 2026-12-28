import type { NextConfig } from "next";

const apiRewriteTarget = process.env.API_REWRITE_TARGET?.replace(/\/$/, "");

const nextConfig: NextConfig = {
  output: "standalone",
  productionBrowserSourceMaps: false,
  async rewrites() {
    if (!apiRewriteTarget) {
      return [];
    }
    return [
      { source: "/api/:path*", destination: `${apiRewriteTarget}/api/:path*` },
      { source: "/health", destination: `${apiRewriteTarget}/health` },
    ];
  },
};

export default nextConfig;