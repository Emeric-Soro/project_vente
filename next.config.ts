import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

const nextConfig: NextConfig = {
  // cacheComponents est désactivé : pas encore entièrement pris en charge par OpenNext sur Cloudflare.
  poweredByHeader: false,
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

// Donne accès aux bindings Cloudflare (R2, Durable Objects…) pendant "npm run dev".
initOpenNextCloudflareForDev();
