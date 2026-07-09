// src/app/template.tsx
//
// Enter-only "film-cut" page transition. App Router exit animations are
// unreliable (master-plan risk #3), so this only animates ON MOUNT of the
// new route: a black overlay + a pulsing "Nx" glyph that fades OUT over
// 400ms, revealing the page beneath it. Next.js re-mounts template.tsx on
// every route change (unlike layout.tsx, which persists) — that remount is
// exactly the hook this needs, no router-event wiring required.
//
// Reduced motion: 200ms opacity-only fade, no pulse (tokens.md §6).
//
// The overlay stays mounted (pointer-events-none) after it fades to 0
// rather than unmounting — simplest reliable enter-only behavior, avoids
// AnimatePresence exit-animation complexity this ADR explicitly steers
// away from. z-[90] sits above GrainOverlay's z-[70] so the cut is the
// top-most layer during the transition.

"use client";

import { m } from "motion/react";
import type { ReactNode } from "react";
import { usePrefersReducedMotion } from "@/lib/motion/reduced-motion";

interface TemplateProps {
  children: ReactNode;
}

export default function Template({ children }: TemplateProps) {
  const reducedMotion = usePrefersReducedMotion();

  return (
    <>
      <m.div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[90] flex items-center justify-center bg-ink-0"
        initial={{ opacity: 1 }}
        animate={{ opacity: 0 }}
        transition={
          reducedMotion
            ? { duration: 0.2, ease: "linear" }
            : { duration: 0.4, ease: [0.16, 1, 0.3, 1] }
        }
        style={{ willChange: "opacity" }}
      >
        {!reducedMotion && (
          <m.span
            className="font-serif text-[32px] text-paper"
            initial={{ opacity: 0.35 }}
            animate={{ opacity: [0.35, 1, 0.35] }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          >
            Nx
          </m.span>
        )}
      </m.div>
      {children}
    </>
  );
}
