// src/components/motion/CountUp.tsx
//
// Maps 1:1 to the export's `data-count`/`data-suffix` attributes. tokens.md
// §6: 1400ms, quartic-out, triggered on reveal. Driven by a manual rAF loop
// (not a Framer Motion transition) so the exact 1400ms/quartic-out spec is
// reproduced without unit conversion ambiguity. tabular-nums + a `ch`-based
// min-width reservation (sized to the FINAL rendered string) guarantee zero
// CLS: the layout box is correct from first paint, before the count starts.

"use client";

import { useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { COUNT_MS } from "@/lib/motion/constants";
import { usePrefersReducedMotion } from "@/lib/motion/reduced-motion";

interface CountUpProps {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}

function easeOutQuart(t: number): number {
  return 1 - Math.pow(1 - t, 4);
}

export function CountUp({
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
  className = "",
}: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.3 });
  const reducedMotion = usePrefersReducedMotion();
  const [display, setDisplay] = useState(0);
  const hasAnimated = useRef(false);

  const finalText = `${prefix}${value.toFixed(decimals)}${suffix}`;
  const reservedWidth = `${finalText.length}ch`;

  useEffect(() => {
    if (!isInView || hasAnimated.current) return;
    hasAnimated.current = true;

    if (reducedMotion) {
      setDisplay(value);
      return;
    }

    let raf = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / COUNT_MS, 1);
      const eased = easeOutQuart(progress);
      setDisplay(value * eased);

      if (progress < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setDisplay(value);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isInView, reducedMotion, value]);

  return (
    <span
      ref={ref}
      className={`inline-block tabular-nums ${className}`}
      style={{ minWidth: reservedWidth }}
      data-count={value}
      data-suffix={suffix || undefined}
    >
      {prefix}
      {display.toFixed(decimals)}
      {suffix}
    </span>
  );
}
