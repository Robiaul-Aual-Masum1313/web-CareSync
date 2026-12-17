import type { NextConfig } from "next";

const api = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const config: NextConfig = {
  async rewrites() {
    return [{ source: "/api/auth/:path*", destination: api + "/api/auth/:path*" }];
  },
};

export default config;
