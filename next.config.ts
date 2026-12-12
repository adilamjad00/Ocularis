import type { NextConfig } from "next";

const config: NextConfig = {
  // Route handlers read saved data at request time; make sure deploys ship it.
  outputFileTracingIncludes: {
    "/api/run": ["./data/snapshots/*.json", "./data/pains.json", "./data/stores.json"],
    "/api/prices": ["./data/brief.json"],
  },
};
export default config;
