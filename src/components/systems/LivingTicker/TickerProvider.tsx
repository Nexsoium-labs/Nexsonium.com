// src/components/systems/LivingTicker/TickerProvider.tsx
//
// One interval, owned once at the root layout. Drives the context from the
// phase-03 createTickerStream() engine (template-composed, no-repeat-within-5min,
// ledger-collision-guarded — see src/data/ticker-events.ts). Cadence 3.4s
// (matches the locked export's "ticker events slide+fade every 3.4s"); 5.2s
// under reduced motion. Pauses via the Page Visibility API so a backgrounded
// tab doesn't burn cycles.
//
// PUBLIC CONTRACT (LOCKED, phase-02): useTicker() returns
// `{ currentEvent: string; index: number }`. phase-03 consumers destructure
// `const { currentEvent } = useTicker()`. `index` is a monotonic counter used by
// NavTicker as the stable AnimatePresence key. The stream's first emission is the
// deterministic seed[0], so SSR and first client render agree (no hydration
// mismatch) even though later emissions are randomised.

"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createTickerStream } from "@/data/ticker-events";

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
  const stream = useMemo(() => createTickerStream(), []);
  const streamRef = useRef(stream);
  // First emission = seed[0] (deterministic) → SSR/hydration agree.
  const [state, setState] = useState<TickerContextValue>(() => ({
    currentEvent: stream.next(),
    index: 0,
  }));

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const period = reduced ? 5200 : 3400; // export cadence 3400ms
    let intervalId: ReturnType<typeof setInterval> | null = null;

    const start = () => {
      if (intervalId) return;
      intervalId = setInterval(() => {
        setState((prev) => ({
          currentEvent: streamRef.current.next(),
          index: prev.index + 1,
        }));
      }, period);
    };

    const stop = () => {
      if (intervalId) {
        clearInterval(intervalId);
        intervalId = null;
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) stop();
      else start();
    };

    if (!document.hidden) start();
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  return (
    <TickerContext.Provider value={state}>{children}</TickerContext.Provider>
  );
}
