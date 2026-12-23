import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // chapters.ts looks at the recordings at build time only: don't ship 50 MB of them with the server functions too.
  // The /api/dev routes only work in development, but they build paths into the repository, which pulls in every picture.
  outputFileTracingExcludes: {
    "/library/**": ["./public/library/*/audio/**"],
    "/api/dev/**": ["./public/library/**", "./代码绘本样张/**"],
  },
};

export default nextConfig;
