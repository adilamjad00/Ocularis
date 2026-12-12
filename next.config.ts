import type { NextConfig } from "next";

const config: NextConfig = {
  // Route handlers read saved data at request time; make sure deploys ship it.
  outputFileTracingIncludes: {
    "/api/run": ["./data/brands/**/*.json"],
    "/api/prices": ["./data/brands/*/brief.json", "./data/brands/*/brand.json"],
    "/api/ask": ["./data/brands/**/*.json"],
  },
  // Baseline hardening for every route. /try takes visitors' API keys, so no
  // framing (clickjacking) and no referrer leaking the page to other sites.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
        ],
      },
    ];
  },
};
export default config;
