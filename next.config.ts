import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  typescript: {
    // TS strict IS enforced during build — we want the type gate.
    ignoreBuildErrors: false,
  },
  eslint: {
    // Phase-00 ONLY: skip lint DURING build so the critical build gate
    // (Task 3) isolates the Tailwind-v4/lightningcss-on-a-spaced-path risk
    // and cannot be muddied by a lint-config issue. Lint still runs via
    // `npm run lint`. Phase-01 flips this to false.
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
