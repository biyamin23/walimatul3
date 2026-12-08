import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  serverExternalPackages: ["@electric-sql/pglite"],
  // PGlite and its local data are a development fallback only (lib/db/pglite.ts).
  outputFileTracingExcludes: {
    "*": [
      ".data/**",
      "node_modules/@electric-sql/pglite/**",
      // Turbopack's link to the external package.
      ".next/node_modules/@electric-sql/pglite-*",
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
