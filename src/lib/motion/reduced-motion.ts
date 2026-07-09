// src/lib/motion/reduced-motion.ts
//
// A standalone prefers-reduced-motion hook, deliberately separate from
// Framer Motion's built-in useReducedMotion. Non-Motion systems in later
// phases (canvas ParticleField, the WebGL InkFluidLayer, GSAP ScrollFilm,
// Lenis itself) need the same signal outside the Motion component tree,
// so this hook has zero dependency on the `motion` package.

"use client";

import { useEffect, useState } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mediaQueryList = window.matchMedia(QUERY);
    setReduced(mediaQueryList.matches);

    const listener = (event: MediaQueryListEvent) => setReduced(event.matches);
    mediaQueryList.addEventListener("change", listener);
    return () => mediaQueryList.removeEventListener("change", listener);
  }, []);

  return reduced;
}
