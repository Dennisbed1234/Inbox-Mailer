import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  eslint: {
    // Don't fail the Vercel build on ESLint issues while we iterate
    ignoreDuringBuilds: true,
  },
  typescript: {
    // Still typecheck, but if needed we can relax later
    ignoreBuildErrors: false,
  },
};

export default nextConfig;
