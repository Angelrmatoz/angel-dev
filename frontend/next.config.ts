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

  // Headers de seguridad base (sin CSP completa: el sitio es read-only y
  // Next inyecta scripts inline que exigirían nonce/unsafe-inline).
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
