# ADR-002 — GSAP isolation: Lenis on its own rAF; all GSAP inside the ScrollFilm chunk
Status: Accepted · 2026-07-09 · Phase-00 (from plan-review correction #1, option b)

## Context
Lenis × ScrollTrigger desync is the top technical risk. GSAP in the shared bundle also
breaks the phase-11 "zero gsap in shared bundle" size gate.

## Decision
Lenis runs **globally on its own rAF** (`autoRaf`). The shared bundle ships **zero gsap**.
ALL gsap imports live inside the `ScrollFilm` dynamic chunk. On mount that chunk registers
`ScrollTrigger`, subscribes `lenis.on('scroll', ScrollTrigger.update)`, and calls
`ScrollTrigger.refresh()` (again on `fonts.ready`); on unmount it kills its own triggers
and unsubscribes. The pin wrapper is pre-sized (`min-height:400vh`, no CLS). Mobile = no
pin, stacked reveals.

## Consequences
Phase-11 bundle gate asserts no gsap in the shared/first-load bundle. Scroll choreography
is self-contained and tears down cleanly. iOS scroll test happens in phase-04, not phase-11.
