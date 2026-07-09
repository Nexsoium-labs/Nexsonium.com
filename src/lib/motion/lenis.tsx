// src/lib/motion/lenis.tsx
//
// ADR-002 (master plan): Lenis runs on its OWN rAF (`autoRaf: true`) and
// this file imports ZERO gsap. gsap + ScrollTrigger are confined entirely
// to the phase-04 ScrollFilm dynamic chunk, which will subscribe with
// `lenis.on('scroll', ScrollTrigger.update)` and tear itself down on
// unmount — that chunk does not exist yet. Do not import gsap here or
// anywhere in the shared bundle; phase-11's bundle gate checks for this.

"use client";

import Lenis from "lenis";
import { usePathname } from "next/navigation";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePrefersReducedMotion } from "./reduced-motion";

const LenisContext = createContext<Lenis | null>(null);

/** Read the live Lenis instance (e.g. for phase-04's ScrollTrigger wiring). */
export function useLenisInstance(): Lenis | null {
  return useContext(LenisContext);
}

/**
 * Canonical alias. Phase-04's ScrollFilm imports `useLenis`; keep both names
 * exported so consumers can use either. Do NOT remove — phase-04 depends on it.
 */
export const useLenis = useLenisInstance;

interface LenisProviderProps {
  children: ReactNode;
}

export function LenisProvider({ children }: LenisProviderProps) {
  const [lenis, setLenis] = useState<Lenis | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const pathname = usePathname();
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (reducedMotion) {
      // Reduced motion: let native scroll take over entirely, no Lenis
      // instance at all.
      return;
    }

    const instance = new Lenis({
      autoRaf: true,
      duration: 1.2,
      easing: (t: number) => 1 - Math.pow(1 - t, 3),
      smoothWheel: true,
    });

    lenisRef.current = instance;
    setLenis(instance);

    return () => {
      instance.destroy();
      lenisRef.current = null;
      setLenis(null);
    };
  }, [reducedMotion]);

  // Scroll to top on route change (App Router does not do this for
  // Lenis-smoothed scroll automatically).
  useEffect(() => {
    lenisRef.current?.scrollTo(0, { immediate: true });
  }, [pathname]);

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>;
}
