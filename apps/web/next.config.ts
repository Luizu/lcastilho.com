import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  transpilePackages: ["@portfolio/design-system", "@portfolio/content", "@portfolio/platform"],
  outputFileTracingIncludes: {
    "/[locale]/og": ["./public/brand/logo-white-tight.png", "./public/brand/logo-black-tight.png"],
  },
};

export default nextConfig;
