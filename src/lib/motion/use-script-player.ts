// src/lib/motion/use-script-player.ts
"use client";
import { useEffect, useRef } from "react";

export interface UseScriptPlayerOptions<E extends { t: number }> {
  events: E[];          // ascending by t
  runId: number;        // 0 = not started; change to (re)start
  active: boolean;      // false pauses (off-screen / tab blurred / reduced-motion)
  onEvent: (event: E) => void;
  onDone?: () => void;
}

/** A single-timeline rAF scheduler. Fires each event once its `t` (ms from start) is reached. */
export function useScriptPlayer<E extends { t: number }>(opts: UseScriptPlayerOptions<E>): void {
  const { events, runId, active, onEvent, onDone } = opts;

  const idxRef = useRef(0);
  const startRef = useRef<number | null>(null);
  const pausedAtRef = useRef<number | null>(null);
  const pauseOffsetRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  const onEventRef = useRef(onEvent);
  const onDoneRef = useRef(onDone);
  onEventRef.current = onEvent;
  onDoneRef.current = onDone;

  // Reset the clock whenever the run (or the timeline) changes.
  useEffect(() => {
    idxRef.current = 0;
    startRef.current = null;
    pausedAtRef.current = null;
    pauseOffsetRef.current = 0;
  }, [runId, events]);

  useEffect(() => {
    if (runId === 0) return; // not started

    if (!active) {
      // Pausing: stamp the pause start and cancel the frame loop.
      if (startRef.current !== null && pausedAtRef.current === null) {
        pausedAtRef.current = performance.now();
      }
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      return;
    }

    // Starting or resuming.
    if (startRef.current === null) {
      startRef.current = performance.now();
    } else if (pausedAtRef.current !== null) {
      pauseOffsetRef.current += performance.now() - pausedAtRef.current;
      pausedAtRef.current = null;
    }

    const tick = () => {
      if (startRef.current === null) return;
      const elapsed = performance.now() - startRef.current - pauseOffsetRef.current;
      while (idxRef.current < events.length && events[idxRef.current]!.t <= elapsed) {
        onEventRef.current(events[idxRef.current]!);
        idxRef.current += 1;
      }
      if (idxRef.current >= events.length) {
        rafRef.current = null;
        onDoneRef.current?.();
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    };
  }, [runId, active, events]);
}
