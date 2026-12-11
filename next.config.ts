import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Hide the idle Next.js badge so it doesn't sit over the demo. Errors still show.
  devIndicators: false,
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    // The app lives in /web; pin the root so the parent folder's lockfile isn't picked up.
    root: __dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
