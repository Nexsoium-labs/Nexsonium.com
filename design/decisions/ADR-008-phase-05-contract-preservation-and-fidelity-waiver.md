# ADR-008 — Phase-05: primitive-contract preservation + Task 6 fidelity-check waiver
Status: Accepted (items 1–2) · **Pending user ratification (item 3)** · 2026-08-15 · Phase-05 / phase-11 closeout

## Context
The phase-11 plan-vs-build review found three open items on phase-05 (Home proof + trust +
closing CTA). The code shipped is correct and matches `copy.md`; what was missing was the
written record. This ADR closes that gap. Nothing in this ADR changes shipped behavior.

---

## 1. `ProofMetrics` uses the `.metric-gradient` utility, not inline gradient classes — RATIFIED

**Plan said:** apply the platinum gradient with inline `bg-gradient-to-b from-paper …` classes,
and pass a `durationMs` to `CountUp`.

**Shipped instead:** `ProofMetrics.tsx:40` applies the pre-existing `.metric-gradient` utility
(`globals.css:201`), and passes no `durationMs`.

**Why this is right.** Both are the *less duplicative* choice, and both are already explained at
`ProofMetrics.tsx:12-16`. `.metric-gradient` encodes the exact tokens.md §8.4 stops (ending at
65% alpha, never lower) in one place — re-declaring those stops inline at a call site is how
token drift starts. Likewise `CountUp`'s phase-01 contract has no `durationMs` prop because the
1400ms quartic-out timing is already the single source of truth in `COUNT_MS`
(`src/lib/motion/constants.ts`). Passing a duration would have required widening a shared
primitive's API to restate a constant it already owns.

**Ruling:** ratified as shipped. The plan's literal code was more explicit; the shipped code is
more correct. No change.

---

## 2. `ClosingCTA` does not pass `tone="warm"` to `ParticleField` — RATIFIED

**Plan said:** pass `tone="warm"` to `ParticleField`, "adding `tone` to its phase-01 prop type
if it isn't there."

**Shipped instead:** `ClosingCTA.tsx:28` renders `<ParticleField className="absolute inset-0" />`.
`ParticleField`'s prop type remains `{ className?, density? }` (`ParticleField.tsx:22-25`).

**Why this is right.** The ember color is already the warm aurum the `tone` prop would have
selected — `rgba(201,169,97,…)` hardcoded at `ParticleField.tsx:91`. So `tone="warm"` would have
been a no-op flag: it would have widened a shared primitive's public API, for exactly one call
site, to request the behavior that primitive already had. The visual result is identical. This
is deliberate and documented at `ClosingCTA.tsx:11-15`.

**Ruling:** ratified as shipped. If a *second* tone is ever genuinely needed, add `tone` then —
with two real values to discriminate. Adding a single-valued enum in advance is speculative API.

---

## 3. Task 6 home-fidelity capture — WAIVED, superseded by the D5 route sweep

**Plan said (Task 6):** author `scripts/verify-home-fidelity.mjs`, capture
`design/reference/home/phase-05-compare/{home-desktop-full,home-mobile-full}.png`, and walk a
6-row visual checklist before Task 7 sign-off.

**Actual state:** neither the script nor the `phase-05-compare/` directory was ever created.
`design/reference/home/` holds only the phase-00 baseline export (`desktop.png`, `mobile.png`,
`dom.html`).

**Why waiving is defensible.** Phase-11's 24-route QA sweep captures Home at **1440 and 375, in
both normal and reduced-motion** (`design/reports/qa/home-{desktop,mobile}{,-rm}.png`), and the
D5 believability audit scores those shots against a *stricter* rubric than Task 6's checklist —
eight dimensions including accent discipline, copy fit, and reduced-motion parity, versus Task
6's six rows. The later gate is a superset of the earlier one, run on the same section of the
same page, at more viewports, in more motion states. Re-authoring a narrower one-off script to
re-check a subset of what D5 already covers would add process, not confidence.

**Ruling:** Task 6 is waived, with the D5 audit standing as its substituting evidence.

**⚠️ This item wants the user's ratification.** Per the project's own working convention the user
owns locked-design decisions and phase sign-offs; an agent waiving a plan-mandated verification
step is exactly the kind of call that should not be self-approved. It is recorded here as
*proposed and evidenced*, not as boss-signed. Same applies to **Decision D2** (placing the
Dr. Amara Okafor / Marren Health editorial quote in `ProofMetrics` as an upgrade-layer addition
rather than reusing it elsewhere) — the rationale is documented at `ProofMetrics.tsx:9-10` and
the copy matches `copy.md:149` verbatim, but the plan asked for an explicit boss sign-off that
has no record in `design/decisions/`. This ADR is that record, pending the user's yes.

---

## Consequences
- Phase-05's three review findings are now written down rather than living only in code comments.
- Two of them are ratified as shipped; no code changes.
- The third is a documented waiver awaiting user ratification — if the user prefers the literal
  Task 6 capture, the script and baseline still need authoring, and this ADR should be amended
  to Rejected rather than silently deleted.
