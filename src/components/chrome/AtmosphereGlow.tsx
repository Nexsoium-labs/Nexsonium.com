// src/components/chrome/AtmosphereGlow.tsx
//
// tokens.md §5/§8.2 — every dark section carries at least one radial light
// source. Warm (aurum) for hero/CTA moments, cool (rgba(150,160,190,...))
// elsewhere. Glow floor: center alpha never below 6%; hero/CTA warm glows
// run 7-8%. Both variants are FIXED (not a prop) so the floor can never be
// violated by a caller — warm sits at the top of the hero/CTA range, cool
// is the calmer interior-page default, kept just above the 6% floor.
// Optional 60-90s transform-only drift (75s here); static under reduced
// motion (both via the `drift` prop gate here AND the CSS media-query
// fallback on .atmosphere-drift in globals.css).

"use client";

import { usePrefersReducedMotion } from "@/lib/motion/reduced-motion";

type AtmosphereVariant = "warm" | "cool";

interface AtmosphereGlowProps {
  variant?: AtmosphereVariant;
  drift?: boolean;
  className?: string;
}

const VARIANT_GRADIENT: Record<AtmosphereVariant, string> = {
  warm:
    "radial-gradient(circle at 50% 40%, rgba(201,169,97,0.08) 0%, rgba(201,169,97,0.05) 40%, rgba(201,169,97,0) 72%)",
  cool:
    "radial-gradient(circle at 50% 40%, rgba(150,160,190,0.07) 0%, rgba(150,160,190,0.045) 40%, rgba(150,160,190,0) 72%)",
};

export function AtmosphereGlow({
  variant = "warm",
  drift = false,
  className = "",
}: AtmosphereGlowProps) {
  const reducedMotion = usePrefersReducedMotion();
  const shouldDrift = drift && !reducedMotion;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      <div
        className={shouldDrift ? "atmosphere-drift absolute" : "absolute"}
        style={{
          inset: "-10%",
          backgroundImage: VARIANT_GRADIENT[variant],
        }}
      />
    </div>
  );
}
