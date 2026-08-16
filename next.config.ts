import type { NextConfig } from "next";
import bundleAnalyzer from "@next/bundle-analyzer";

// Phase-11: optional bundle treemap, active only when ANALYZE=true (the normal
// build is unaffected). The deterministic bundle GATE is scripts/bundle-gate.mjs
// (reads .next/ directly); this wrap just powers the human treemap on failure.
const withAnalyzer = bundleAnalyzer({ enabled: process.env.ANALYZE === "true" });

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

export default withAnalyzer(nextConfig);
