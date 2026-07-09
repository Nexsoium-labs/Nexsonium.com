// src/components/systems/LivingTicker/TickerProvider.tsx
//
// One interval, owned once at the root layout. Cycles TICKER_EVENTS on a
// 3.4s beat (matches the locked export's Hero motion comment: "ticker
// events slide+fade every 3.4s"). Pauses via the Page Visibility API so a
// backgrounded tab doesn't burn cycles or desync from a re-focused tab.
//
// Reduced motion does NOT stop the rotation (the ticker is live data, not
// decoration) — it only tells consumers (NavTicker) to swap text instantly
// instead of animating the swap; that gating lives in NavTicker, not here.
//
// DEVIATION FROM PLAN (flagged to boss): the plan's TickerContextValue
// typed `currentEvent` as the raw TickerEvent object. Phase-02's LOCKED
// integration contract requires useTicker() to return
// `{ currentEvent: string; index: number }` (a plain string) because
// phase-03 consumers destructure `const { currentEvent } = useTicker()`
// and render it directly. This provider now formats the event to a string
// (via formatTickerEvent) before putting it on the context, so the public
// contract matches the LOCKED shape exactly.

"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { TICKER_EVENTS, formatTickerEvent } from "@/data/ticker-events";

const TICK_MS = 3400;

interface TickerContextValue {
  currentEvent: string;
  index: number;
}

const TickerContext = createContext<TickerContextValue | null>(null);

export function useTicker(): TickerContextValue {
  const ctx = useContext(TickerContext);
  if (!ctx) {
    throw new Error("useTicker must be used within a TickerProvider");
  }
  return ctx;
}

interface TickerProviderProps {
  children: ReactNode;
}

export function TickerProvider({ children }: TickerProviderProps) {
  const [index, setIndex] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const start = () => {
      if (intervalRef.current) return;
      intervalRef.current = setInterval(() => {
        setIndex((i) => (i + 1) % TICKER_EVENTS.length);
      }, TICK_MS);
    };

    const stop = () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        stop();
      } else {
        start();
      }
    };

    if (!document.hidden) start();
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  // Safe: index is always produced by `% TICKER_EVENTS.length`, so this
  // indexed access is in-bounds even under noUncheckedIndexedAccess.
  const currentEvent = formatTickerEvent(TICKER_EVENTS[index % TICKER_EVENTS.length]!);

  return (
    <TickerContext.Provider value={{ currentEvent, index }}>
      {children}
    </TickerContext.Provider>
  );
}
