import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["*.vercel.run", "preview-check.vercel.run"],
};

export default nextConfig;
