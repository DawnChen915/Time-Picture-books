import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // chapters.ts looks at the recordings at build time only: don't ship 50 MB of them with the server functions too.
  outputFileTracingExcludes: { "/library/**": ["./public/library/*/audio/**"] },
};

export default nextConfig;
