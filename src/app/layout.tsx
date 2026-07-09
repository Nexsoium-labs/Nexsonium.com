// src/app/layout.tsx
//
// Wires: fonts (Task 2) onto <html>, MotionConfig reducedMotion="user"
// (respects OS-level prefers-reduced-motion for every Framer Motion
// primitive), LazyMotion with the `strict` prop (throws if any component
// anywhere uses `motion.*` instead of `m.*` — enforces the bundle-size
// architecture decision for the whole app, not just this phase), the
// Lenis provider (Task 6), and GrainOverlay (Task 13) as a fixed overlay
// sitting above every route's content.

import type { Metadata } from "next";
import type { ReactNode } from "react";
import { LazyMotion, domAnimation, MotionConfig } from "motion/react";
import { GrainOverlay } from "@/components/chrome/GrainOverlay";
import { ibmPlexMono, instrumentSans, instrumentSerif } from "@/lib/fonts";
import { LenisProvider } from "@/lib/motion/lenis";
import "./globals.css";

export const metadata: Metadata = {
  title: "NEXSONIUM — Autonomous Operations",
  description: "Nx, the element of autonomous operations.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${instrumentSerif.variable} ${instrumentSans.variable} ${ibmPlexMono.variable}`}
    >
      <body className="bg-ink-0 font-sans text-paper antialiased">
        <MotionConfig reducedMotion="user">
          <LazyMotion features={domAnimation} strict>
            <LenisProvider>
              <GrainOverlay />
              {children}
            </LenisProvider>
          </LazyMotion>
        </MotionConfig>
      </body>
    </html>
  );
}
