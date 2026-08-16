// src/components/systems/LivingTicker/HeroTicker.tsx
//
// Full-width Living System ticker, docked at the hero bottom. Renders while the
// page is NOT docked (Home, above the 60%-viewport threshold) and animates out
// via AnimatePresence (420ms) once the user scrolls past it — at which moment
// NavTicker slides into the nav reading the SAME phase-02 stream, so the handoff
// reads as continuous (no cross-route layoutId).
//
// A vertical fade-roll: one event line at a time, each entering
// translateY(18px)/opacity 0 → 0/1 over 0.6s EASE, re-keyed whenever the shared
// TickerProvider stream advances (every 3400ms). Heading + pulsing signal dot on
// the left; the 418,000 EVENTS/HR rate label on the right (hidden below 640px).

"use client";

import { m, AnimatePresence } from "motion/react";
import { EASE } from "@/lib/motion/constants";
import { useTicker } from "@/components/systems/LivingTicker/TickerProvider";
import { useTickerDock } from "@/components/systems/LivingTicker/useTickerDock";
import { TICKER_HEADING, TICKER_RATE_LABEL } from "@/data/ticker-events";

export default function HeroTicker() {
  const docked = useTickerDock();
  // Phase-02 LOCKED contract: useTicker() returns { currentEvent, index }.
  const { currentEvent } = useTicker();

  return (
    // Reserve the docked ticker's flow height (60px roll + 28px bottom pad = 88px)
    // so its AnimatePresence unmount on dock can't collapse the hero → zero CLS.
    // Desktop has no pin here; mobile has no pin at all, so this reservation is the
    // fix for the hero-collapse shift on both.
    <div style={{ minHeight: 88 }}>
      <AnimatePresence>
        {!docked && (
        <m.div
          key="hero-ticker"
          data-simulation="true"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          transition={{ duration: 0.42, ease: EASE }}
          style={{
            position: "relative",
            zIndex: 1,
            display: "flex",
            alignItems: "center",
            gap: 20,
            width: "100%",
            maxWidth: 1200,
            margin: "0 auto",
            padding: "0 32px 28px",
          }}
        >
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              flexShrink: 0,
              fontFamily: "var(--font-mono)",
              fontSize: 11,
              letterSpacing: "0.2em",
              color: "var(--color-paper-dim)",
              whiteSpace: "nowrap",
            }}
          >
            <span className="ticker-dot" aria-hidden />
            {TICKER_HEADING}
          </span>

          <div
            style={{
              flex: 1,
              position: "relative",
              height: 60,
              overflow: "hidden",
              minWidth: 0,
              WebkitMaskImage: "linear-gradient(90deg, #000 82%, transparent)",
              maskImage: "linear-gradient(90deg, #000 82%, transparent)",
            }}
          >
            <AnimatePresence mode="popLayout" initial={false}>
              <m.div
                key={currentEvent}
                initial={{ y: 18, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -18, opacity: 0 }}
                transition={{ duration: 0.6, ease: EASE }}
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  alignItems: "center",
                  fontFamily: "var(--font-mono)",
                  fontSize: 12,
                  letterSpacing: "0.08em",
                  color: "var(--color-paper-dim)",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {currentEvent}
              </m.div>
            </AnimatePresence>
          </div>

          <span
            className="ticker-rate"
            style={{
              flexShrink: 0,
              fontFamily: "var(--font-mono)",
              fontSize: 11,
              letterSpacing: "0.2em",
              color: "var(--color-paper-faint)",
              whiteSpace: "nowrap",
            }}
          >
            {TICKER_RATE_LABEL}
          </span>
        </m.div>
      )}
      </AnimatePresence>
    </div>
  );
}
