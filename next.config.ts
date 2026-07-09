import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  typescript: {
    // TS strict IS enforced during build — we want the type gate.
    ignoreBuildErrors: false,
  },
  eslint: {
    // Phase-01+: lint IS enforced during build. Phase-00 set this to `true`
    // as a phase-00-only isolation (so the Tailwind-v4/lightningcss build
    // gate couldn't be muddied by a lint-config issue); from phase-01
    // onward, `npm run build` fails on any ESLint error.
    ignoreDuringBuilds: false,
  },
};

export default nextConfig;
