import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Static export: produces out/ for GitHub Pages (no server needed at runtime)
  output: "export",
};

export default nextConfig;
