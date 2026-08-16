// src/components/motion/Reveal.tsx
//
// Maps 1:1 to the export's `data-reveal` attribute. tokens.md §6: opacity
// 0->1, translateY 24->0, 800ms, viewport threshold 0.15, fires once.
// Reduced motion collapses to opacity-only, 200ms (tokens.md §6).

"use client";

import { m } from "motion/react";
import type { ReactNode } from "react";
import { DUR, EASE, REVEAL_Y } from "@/lib/motion/constants";
import { usePrefersReducedMotion } from "@/lib/motion/reduced-motion";

type RevealTag = "div" | "section" | "article" | "li";

interface RevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: RevealTag;
  /**
   * LCP-safe mode. Renders a plain (non-motion) element that is VISIBLE from
   * SSR and plays its entrance via a pure-CSS animation on first paint
   * (globals.css `.reveal-immediate`) instead of a JS/hydration-gated Framer
   * Motion reveal — so an above-the-fold LCP element paints at FCP, not at
   * hydration time. Use ONLY on the single above-the-fold LCP element per
   * route; `delay` is intentionally not applied (the LCP element must not wait).
   */
  immediate?: boolean;
}

export function Reveal({
  children,
  delay = 0,
  className = "",
  as = "div",
  immediate = false,
}: RevealProps) {
  const reducedMotion = usePrefersReducedMotion();
  const Component = m[as];

  if (immediate) {
    const Tag = as;
    return (
      <Tag data-reveal="immediate" className={`reveal-immediate ${className}`.trim()}>
        {children}
      </Tag>
    );
  }

  if (reducedMotion) {
    return (
      <Component
        data-reveal="reduced"
        className={className}
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.2, ease: "linear" }}
      >
        {children}
      </Component>
    );
  }

  return (
    <Component
      data-reveal="full"
      className={className}
      initial={{ opacity: 0, y: REVEAL_Y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: DUR.cinematic, ease: EASE, delay }}
    >
      {children}
    </Component>
  );
}
