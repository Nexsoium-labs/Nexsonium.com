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

## Amendment — 2026-07-10 (phase-11, CLS fix): CSS sticky replaces the GSAP pin
Status: Accepted · supersedes the "pin wrapper" sentence in the Decision above.

**What changed.** The stage is no longer held by a GSAP `pin`. `ScrollTrigger.create()` sets
**no `pin` / `pinSpacing` options at all** — it now only *scrubs* the crossfade timeline and
*snaps* to each chapter (`scroll-film-gsap.ts:97-105`). The fixed-stage effect is produced
entirely in CSS: a pre-sized wrapper (`height:400vh`) supplies the scroll length and the stage
inside it uses `position:sticky; top:0` (`ScrollFilm.tsx:393-398`).

**Why.** The GSAP pin was the direct cause of a real, measured CLS failure: Home scored
**1.14 desktop / 0.11 mobile** (wheel-scroll-confirmed as high as 1.9) because `pin` removes
the stage from flow and re-inserts spacer height, jumping layout at every pin/unpin boundary.
`position:sticky` reserves its own flow space, so the stage cannot pin-jump. After the swap
Home measures **0.0088 desktop / 0.0045 mobile** (`design/reports/cls.json`) — a ~130× CLS
improvement, comfortably inside the <0.1 gate.

**Design principle this establishes:** layout is CSS's job, animation is GSAP's job. Decoupling
the two is what makes the film zero-CLS. Do not reintroduce `pin` to this component.

**Unchanged by this amendment:** every isolation guarantee in the original Decision still holds —
gsap remains confined to the `ScrollFilm` dynamic chunk (bundle gate re-verified 2026-08-15:
Home 164.0 KB gz, **0 gsap in first-load**), Lenis still drives its own rAF with
`lenis.on('scroll', ScrollTrigger.update)`, teardown still reverts via `gsap.context()`, and
mobile (<768px) still uses stacked reveals with no pinning of any kind.

**Consequence for reviewers.** A `pin:` option appearing in `scroll-film-gsap.ts` in any future
diff is a CLS regression, not a refactor — reject it or re-run `npm run qa:cls` and prove
otherwise.
