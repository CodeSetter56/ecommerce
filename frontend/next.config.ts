import type { NextConfig } from "next";

const BACKEND_URL = process.env.BACKEND_BASE_URL;

const nextConfig: NextConfig = {
  async rewrites() {
    if (!BACKEND_URL || !/^https?:\/\/[^\s]+$/i.test(BACKEND_URL)) {
      throw new Error("BACKEND_BASE_URL is required. Set the backend's HTTP(S) base URL in .env.local or your deployment environment.");
    }
    return [{ source: "/api/:path*", destination: `${BACKEND_URL.replace(/\/$/, "")}/:path*` }];
  },
  turbopack: { rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } } },
};
export default nextConfig;
