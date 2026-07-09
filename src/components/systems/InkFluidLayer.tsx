// src/components/systems/InkFluidLayer.tsx
//
// Desktop-only WebGL ink-fluid shader behind the hero. This wrapper carries NO
// `three`/@react-three/fiber import — it runs the capability gate FIRST and only
// then dynamically imports InkFluidScene. So on mobile / low-end / reduced-motion
// / Save-Data the gate returns false, the scene is never imported, and the
// three/R3F chunk is never requested (phase-03 risk 2). ParticleField remains the
// atmosphere when the gate fails.
//
// Gate: desktop >= 1024px AND hardwareConcurrency > 4 AND no reduced-motion AND
// no Save-Data. Mounted post-idle (never blocks LCP/hydration). DPR capped 1.5
// inside the scene; frameloop pauses to `never` when the hero scrolls off-screen.

"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const InkFluidScene = dynamic(
  () => import("@/components/systems/ink-fluid/InkFluidScene"),
  { ssr: false },
);

function isCapable(): boolean {
  if (typeof window === "undefined") return false;
  const desktop = window.matchMedia("(min-width: 1024px)").matches;
  const cores = navigator.hardwareConcurrency ?? 0;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const saveData =
    (navigator as unknown as { connection?: { saveData?: boolean } }).connection
      ?.saveData === true;
  return desktop && cores > 4 && !reduced && !saveData;
}

export default function InkFluidLayer() {
  const [enabled, setEnabled] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);

  // Gate + idle-mount: the scene chunk is only requested when the gate passes.
  useEffect(() => {
    if (!isCapable()) return;
    const w = window as unknown as {
      requestIdleCallback?: (cb: () => void) => number;
    };
    const id = w.requestIdleCallback
      ? w.requestIdleCallback(() => setEnabled(true))
      : window.setTimeout(() => setEnabled(true), 400);
    return () => {
      if (w.requestIdleCallback)
        (
          window as unknown as { cancelIdleCallback?: (h: number) => void }
        ).cancelIdleCallback?.(id as number);
      else clearTimeout(id as number);
    };
  }, []);

  // Pause when the hero scrolls off-screen.
  useEffect(() => {
    const el = containerRef.current;
    if (!el || !enabled) return;
    const io = new IntersectionObserver(
      (e) => setVisible(e[0]?.isIntersecting ?? true),
      { threshold: 0 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={containerRef}
      aria-hidden
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 0,
        pointerEvents: "none",
        opacity: 0.7,
      }}
    >
      <InkFluidScene paused={!visible} />
    </div>
  );
}
