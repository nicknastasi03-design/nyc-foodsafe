import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Served at nycnow.app/food (hub proxy). proxy.ts maps the standalone domain root onto it.
  basePath: "/food",
  cacheComponents: true,
  partialPrefetching: true,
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
