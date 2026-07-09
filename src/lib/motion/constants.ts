// src/lib/motion/constants.ts
//
// tokens.md §6 — the ONE motion source of truth. Every primitive in
// src/components/motion/ and every future motion consumer imports timing
// from here; nothing hardcodes an ease curve or duration a second time.

/** The only ease curve on the site (tokens.md §6). */
export const EASE = [0.16, 1, 0.3, 1] as const;

/** Same curve, as a CSS string, for non-Framer-Motion (pure CSS / canvas) use. */
export const EASE_CSS = "cubic-bezier(0.16, 1, 0.3, 1)";

/** Durations in seconds (Framer Motion's `transition.duration` unit). */
export const DUR = {
  micro: 0.16, // 160ms — hover, focus
  standard: 0.42, // 420ms — state changes
  cinematic: 0.8, // 800ms — reveals
} as const;

/** Reveal.tsx: translateY start offset, in px (tokens.md §6). */
export const REVEAL_Y = 24;

/** RevealLines.tsx: per-line stagger, in seconds (80ms, tokens.md §6). */
export const LINE_STAGGER = 0.08;

/** DrawSVG.tsx: per-path stagger, in seconds (80ms, per this phase's spec). */
export const DRAW_STAGGER = 0.08;

/** Stagger.tsx: per-sibling stagger, in seconds (70ms, tokens.md §6). */
export const SIBLING_STAGGER = 0.07;

/** Stagger.tsx: cap sibling chains at 5 — 6th+ siblings share the 5th's delay. */
export const STAGGER_CAP = 5;

/** CountUp.tsx: total count-up duration, in milliseconds (tokens.md §6). */
export const COUNT_MS = 1400;
