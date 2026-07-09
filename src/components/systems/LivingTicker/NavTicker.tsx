// src/components/systems/LivingTicker/NavTicker.tsx
//
// Compact ticker for the nav bar: a LIVE signal dot (CSS pulse, killed
// under reduced motion via Tailwind's motion-reduce: variant) + rolling
// event text via AnimatePresence (mode="wait", 160ms cross-fade+slide).
// Reduced motion swaps text instantly (no AnimatePresence enter/exit
// animation) per tokens.md §6.
//
// DEVIATION FROM PLAN (flagged to boss): per TickerProvider.tsx's note,
// useTicker() now returns `currentEvent` as an already-formatted string
// (the LOCKED integration contract), not a TickerEvent object — so this
// component no longer calls formatTickerEvent itself, and uses `index`
// (rather than `currentEvent.id`) as the stable AnimatePresence/key value.

"use client";

import { AnimatePresence, m } from "motion/react";
import { usePrefersReducedMotion } from "@/lib/motion/reduced-motion";
import { useTicker } from "./TickerProvider";

export function NavTicker() {
  const { currentEvent, index } = useTicker();
  const reducedMotion = usePrefersReducedMotion();

  return (
    <div
      className="flex items-center gap-2.5 font-mono text-[12px] text-paper-faint"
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
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            >
              {currentEvent}
            </m.span>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
