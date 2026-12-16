import createNextIntlPlugin from "next-intl/plugin";
import type { NextConfig } from "next";

const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  output: "standalone",
  reactStrictMode: true,
  // HMR en Docker sobre Windows: el watcher nativo de Turbopack no recibe
  // eventos del bind mount. Los compose dev fijan WATCHPACK_POLLING=true;
  // fuera de Docker queda el watcher nativo (sin polling).
  watchOptions: process.env.WATCHPACK_POLLING
    ? { pollIntervalMs: 1000 }
    : undefined,

  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.jsdelivr.net",
      },
    ],
  },
};

export default withNextIntl(nextConfig);
