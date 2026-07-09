// src/app/layout.tsx
//
// Phase-02 adds the global chrome: TickerProvider (one root-level ticker
// interval, per LivingTicker/TickerProvider.tsx), Nav (fixed, docks its
// own NavTicker), the page content, and Footer. GrainOverlay/LenisProvider/
// MotionConfig/LazyMotion wiring is unchanged from phase-01.
// src/app/template.tsx (Task 5) sits INSIDE {children} automatically via
// Next.js's file convention — no import needed here — and applies the
// enter-only film-cut on every route change.

import type { Metadata } from "next";
import type { ReactNode } from "react";
import { LazyMotion, domAnimation, MotionConfig } from "motion/react";
import { Footer } from "@/components/chrome/Footer";
import { GrainOverlay } from "@/components/chrome/GrainOverlay";
import { Nav } from "@/components/chrome/Nav";
import { TickerProvider } from "@/components/systems/LivingTicker/TickerProvider";
import { ibmPlexMono, instrumentSans, instrumentSerif } from "@/lib/fonts";
import { LenisProvider } from "@/lib/motion/lenis";
import { createMetadata, ORGANIZATION_JSON_LD, ROUTE_SEO, SITE_URL } from "@/lib/seo";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  ...createMetadata("/", ROUTE_SEO["/"]),
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${instrumentSerif.variable} ${instrumentSans.variable} ${ibmPlexMono.variable}`}
    >
      <body className="bg-ink-0 font-sans text-paper antialiased">
        {/* Organization JSON-LD: static, script-generated object (ORGANIZATION_JSON_LD), never user input. react/no-danger is not enabled in this project's eslint config (verified via build output), so no suppression comment is needed. */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(ORGANIZATION_JSON_LD) }}
        />
        <MotionConfig reducedMotion="user">
          <LazyMotion features={domAnimation} strict>
            <LenisProvider>
              <GrainOverlay />
              <TickerProvider>
                <Nav />
                {children}
                <Footer />
              </TickerProvider>
            </LenisProvider>
          </LazyMotion>
        </MotionConfig>
      </body>
    </html>
  );
}
