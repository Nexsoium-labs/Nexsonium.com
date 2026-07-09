// src/components/systems/LivingTicker/NavTicker.tsx
//
// Compact nav-bar ticker: a LIVE signal dot (CSS pulse, killed under reduced
// motion) + rolling event text. Phase-03 gates it behind useTickerDock(): it
// renders (sliding in over 420ms) only while `docked` — on Home that means after
// the user scrolls past 60% of the viewport (handing off from HeroTicker); on
// every other route it is docked from first paint. The inner AnimatePresence
// keeps the phase-02 compact roll between events.
//
// PUBLIC CONTRACT (phase-02): useTicker() returns an already-formatted
// `{ currentEvent, index }`; `index` (monotonic) is the stable AnimatePresence
// key. Named export — Nav.tsx imports `{ NavTicker }`; do not rename.

"use client";

import { AnimatePresence, m } from "motion/react";
import { EASE } from "@/lib/motion/constants";
import { usePrefersReducedMotion } from "@/lib/motion/reduced-motion";
import { useTicker } from "./TickerProvider";
import { useTickerDock } from "./useTickerDock";

export function NavTicker() {
  const docked = useTickerDock();
  const { currentEvent, index } = useTicker();
  const reducedMotion = usePrefersReducedMotion();

  return (
    <AnimatePresence>
      {docked && (
        <m.div
          key="nav-ticker"
          data-simulation="true"
          initial={{ opacity: 0, x: 16, width: 0 }}
          animate={{ opacity: 1, x: 0, width: "auto" }}
          exit={{ opacity: 0, x: 16, width: 0 }}
          transition={{ duration: 0.42, ease: EASE }}
          className="flex items-center gap-2.5 overflow-hidden font-mono text-[12px] text-paper-faint"
          data-ticker={index}
        >
          <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-signal opacity-60 motion-reduce:hidden" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-signal" />
          </span>
          <div className="w-[280px] overflow-hidden">
            {reducedMotion ? (
              <span className="block truncate">{currentEvent}</span>
            ) : (
              <AnimatePresence mode="wait">
                <m.span
                  key={index}
                  className="block truncate"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.16, ease: EASE }}
                >
                  {currentEvent}
                </m.span>
              </AnimatePresence>
            )}
          </div>
        </m.div>
      )}
    </AnimatePresence>
  );
}
