import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  transpilePackages: ["@portfolio/design-system", "@portfolio/content", "@portfolio/platform"],
  outputFileTracingIncludes: {
    "/[locale]/og": [
      "./public/brand/logo-white-tight.png",
      "./public/brand/logo-black-tight.png",
      "./public/brand/icon-lc-dark.png",
      "./public/brand/icon-lc-light.png",
      "./public/brand/og-ibm-plex-sans-regular.ttf",
      "./public/brand/og-ibm-plex-sans-bold.ttf",
    ],
  },
};

export default nextConfig;
