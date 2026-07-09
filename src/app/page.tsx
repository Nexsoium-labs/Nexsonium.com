// src/app/page.tsx
//
// Home route. Stays a Server Component (metadata export + no "use client"):
// Hero and LogoWall are client islands imported below; the below-fold sections
// are built in phases 04–05, kept here as labelled stubs so the page is coherent
// and crawl-links.mjs stays green.

import type { Metadata } from "next";
import Hero from "@/components/sections/home/Hero";
import LogoWall from "@/components/sections/home/LogoWall";

export const metadata: Metadata = {
  title: "Nexsonium — The element of autonomous operations",
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <LogoWall />

      {/* Below-fold — built in phases 04–05. Stubs keep the page coherent. */}
      <section
        aria-label="The Platform"
        data-stub="phase-04"
        style={{ minHeight: "60vh", borderTop: "1px solid var(--color-hairline)" }}
      />
      <section
        aria-label="In Production"
        data-stub="phase-05"
        style={{ minHeight: "60vh", borderTop: "1px solid var(--color-hairline)" }}
      />
    </>
  );
}
