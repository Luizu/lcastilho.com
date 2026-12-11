import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  transpilePackages: ["@portfolio/design-system", "@portfolio/content"],
};

export default nextConfig;
