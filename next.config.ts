import type { NextConfig } from "next";

const config: NextConfig = {
  // Route handlers read saved data at request time; make sure deploys ship it.
  outputFileTracingIncludes: {
    "/api/run": ["./data/brands/**/*.json"],
    "/api/prices": ["./data/brands/*/brief.json", "./data/brands/*/brand.json"],
    "/api/ask": ["./data/brands/**/*.json"],
  },
};
export default config;
