// src/app/page.tsx
//
// Home route. Stays a Server Component (metadata export + no "use client"):
// Hero and LogoWall are client islands imported below. Phase 04 built the
// pinned film + dashboard; phase 05 completes the page with the paper
// case-study band, at-scale metrics, trust strip, and closing CTA — Home
// is code-complete as of phase 05.

import type { Metadata } from "next";
import Hero from "@/components/sections/home/Hero";
import LogoWall from "@/components/sections/home/LogoWall";
import ScrollFilmMount from "@/components/systems/ScrollFilmMount";
import DashboardInGlass from "@/components/systems/DashboardInGlass";
import { ProblemInterlude } from "@/components/sections/home/ProblemInterlude";
import { ProofMetrics } from "@/components/sections/home/ProofMetrics";
import { SecurityStrip } from "@/components/sections/home/SecurityStrip";
import { ClosingCTA } from "@/components/sections/home/ClosingCTA";

export const metadata: Metadata = {
  title: "Nexsonium — The element of autonomous operations",
};

export default function HomePage() {
  return (
    // Bare <main> landmark (a11y: landmark-one-main / region). Intentionally no
    // overflow/transform utilities here — those would establish a scroll/containing
    // block and break ScrollFilmMount's position:sticky stage below.
    <main>
      <Hero />
      <LogoWall />

      {/* Section 01 — THE PLATFORM: pinned 4-chapter film (phase-04) */}
      <ScrollFilmMount />

      {/* Live operations ledger — product in glass (phase-04) */}
      <DashboardInGlass />

      {/* Below-fold — phase 05: paper case-study band, at-scale metrics,
          trust strip, closing CTA. Home is code-complete after this. */}
      <ProblemInterlude />
      <ProofMetrics />
      <SecurityStrip />
      <ClosingCTA />
    </main>
  );
}
