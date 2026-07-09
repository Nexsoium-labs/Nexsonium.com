// src/components/systems/LivingTicker/useTickerDock.ts
//
// One derived boolean — no context, no cross-route layoutId. Both HeroTicker
// (rendered while !docked) and NavTicker (rendered while docked) call this and
// compute the same value from the same scrollY MotionValue + pathname, so the
// handoff looks continuous without a shared layout animation (phase-03 risk:
// fragile cross-route layout).
//
// Home ("/"): docked once scrolled past 60% of the viewport height.
// Every other route: docked from first paint.

"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import { useScroll, useMotionValueEvent } from "motion/react";

export function useTickerDock(): boolean {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const { scrollY } = useScroll();
  const [past, setPast] = useState(false);

  useMotionValueEvent(scrollY, "change", (v) => {
    const threshold =
      (typeof window !== "undefined" ? window.innerHeight : 800) * 0.6;
    const next = v > threshold;
    setPast((prev) => (prev === next ? prev : next));
  });

  return isHome ? past : true;
}
