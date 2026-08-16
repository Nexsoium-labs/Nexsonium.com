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
  const numberRef = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.3 });
  const reducedMotion = usePrefersReducedMotion();
  // `display` is React's source of truth for the SETTLED value only. The
  // per-frame count-up is written straight to the number text node via
  // numberRef (below) so the rAF loop triggers zero React re-renders — a
  // page with many in-view CountUps otherwise re-renders ~84×/instance across
  // the 1400ms, a real TBT/main-thread cost (phase-11 Task 9). The final
  // setDisplay hands the settled value back to React so any later re-render
  // keeps the real number, and SSR/hydration render a matching 0.
  const [display, setDisplay] = useState(0);
  const hasAnimated = useRef(false);

  const finalText = `${prefix}${value.toFixed(decimals)}${suffix}`;
  const reservedWidth = `${finalText.length}ch`;

  useEffect(() => {
    if (!isInView || hasAnimated.current) return;
    hasAnimated.current = true;

    const node = numberRef.current;
    if (reducedMotion || !node) {
      setDisplay(value);
      return;
    }

    let raf = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / COUNT_MS, 1);
      const eased = easeOutQuart(progress);

      if (progress < 1) {
        node.textContent = (value * eased).toFixed(decimals);
        raf = requestAnimationFrame(tick);
      } else {
        // Settle through React so its tree matches the DOM going forward.
        setDisplay(value);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isInView, reducedMotion, value, decimals]);

  return (
    <span
      ref={ref}
      className={`inline-block tabular-nums ${className}`}
      style={{ minWidth: reservedWidth }}
      data-count={value}
      data-suffix={suffix || undefined}
    >
      {prefix}
      <span ref={numberRef}>{display.toFixed(decimals)}</span>
      {suffix}
    </span>
  );
}
