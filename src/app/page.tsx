// src/app/page.tsx
//
// Home route. Stays a Server Component (metadata export + no "use client"):
// Hero and LogoWall are client islands imported below; the below-fold sections
// are built in phases 04–05, kept here as labelled stubs so the page is coherent
// and crawl-links.mjs stays green.

import type { Metadata } from "next";
import Hero from "@/components/sections/home/Hero";
import LogoWall from "@/components/sections/home/LogoWall";
import ScrollFilmMount from "@/components/systems/ScrollFilmMount";
import DashboardInGlass from "@/components/systems/DashboardInGlass";

export const metadata: Metadata = {
  title: "Nexsonium — The element of autonomous operations",
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <LogoWall />

      {/* Section 01 — THE PLATFORM: pinned 4-chapter film (phase-04) */}
      <ScrollFilmMount />

      {/* Live operations ledger — product in glass (phase-04) */}
      <DashboardInGlass />

      {/* Below-fold — built in phase 05. Stub keeps the page coherent. */}
      <section
        aria-label="In Production"
        data-stub="phase-05"
        style={{ minHeight: "60vh", borderTop: "1px solid var(--color-hairline)" }}
      />
    </>
  );
}
