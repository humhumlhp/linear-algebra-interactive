import type { NextConfig } from "next";

// GitHub Pages project sites serve under a /<repo> sub-path; assets must be prefixed
// at build time (value is inlined into client bundles). Local dev stays unprefixed.
const basePath = process.env.PAGES_BASE_PATH;

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Static export: produces out/ for GitHub Pages (no server needed at runtime)
  output: "export",
  ...(basePath ? { basePath } : {}),
};

export default nextConfig;
