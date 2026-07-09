# ADR-006 — Provenance-aware, three-register believability gate
Status: Accepted · 2026-07-09 · Phase-10 (credibility infra)

## Context
`scripts/check-content.mjs` began as a flat gate: crawl every route, and fail on any
rendered numeral not present in one whitelist built from `design/copy.md`'s `## NUMBERS
LEDGER`. That model could not tell apart the three kinds of number the site actually
renders, so it produced a 132-instance / 18-unique false-positive wave:

- **CountUp / MetricCell mid-flight** — `0.0`, `0.00`, `0.0B`, `$0.0M`. The gate captured
  count-ups before they reached (or while animating toward) their settled, already-ledgered
  values. The zero/partial frames are not claims and never should have been scanned.
- **Simulation flavour** — the LivingTicker feed, ScenarioDemo logs, DashboardInGlass rows,
  and the ScrollFilm demo emit agent ids (`NX-114`), per-run durations (`3.1S`), decorative
  counts (`2,341`, `412`), and a step count (`5`). These are deliberately synthetic; the
  ticker even randomises within a guarded range, so no fixed whitelist can enumerate them.
- **Structural identifiers** — the CIN placeholder (`U74999KA2022PTC000000` → `74999`,
  `000000`), the `404` status code, calendar years (`2022`, `2026`), and the digit-bearing
  brand `project44` (→ `44`). None are business metrics.

Whitelisting all of these into one flat ledger would have destroyed the gate's entire
purpose: a decorative `2,341` and a real `$14.2M` recovered would have been indistinguishable,
and a ticker event contradicting the `99.99%` uptime claim would have passed silently.

## Decision
Model number **provenance**. Every rendered numeral resolves to exactly one of three
registers, defined in `design/copy.md`'s restructured `## NUMBERS LEDGER` and parsed by the
gate:

- **REGISTER A — CLAIMS.** Business facts; one value + one meaning everywhere. Outside a
  simulation subtree every numeral must be a CLAIM (or an IDENTIFIER, or the `01`–`09`
  mono-index). Parsed from the CLAIMS prose (cross-refs/years stripped) plus the v1.2
  addendum LEDGER DELTA.
- **REGISTER B — SIMULATION.** Decorative live-system numbers, source-listed by file and
  marked `data-simulation` in the DOM. A simulation numeral may exist freely; it is checked
  ONLY against a small `protected-claims` set (rate/uptime/scale/connectors/straight-through)
  that it may surface exclusively with its true meaning (`consistent-sim`). Any other
  protected value inside a simulation subtree is a collision → fail. That is the automatable
  form of "a ticker event must not imply a different events/hr rate or uptime than the claim."
- **REGISTER C — IDENTIFIERS.** Structural tokens, each an explicit `scope | regex |
  justification` line (scope ∈ {global, simulation}); the gate compiles these and strips
  matches before scanning. Per-run durations are simulation-scoped, so `3.1S` is an identifier
  inside a simulation region but a bare `3.1` remains a claim elsewhere.

Three techniques make the model enforceable:

1. **Animation-aware capture.** Every page is visited in a
   `newContext({ reducedMotion: "reduce" })` context. Reduced motion settles every count-up
   to its real value instantly *and* turns off the WebGL hero shader
   (`InkFluidLayer.isCapable()` returns false under reduced motion), which also removes the
   headless-Chromium WebGL peg on Home. Count-up subtrees (`[data-count]`) are then stripped
   from the scanned text entirely, so a `0.0`/`0.00` frame is impossible by construction.
2. **`data-count` assertion.** Each count-up exposes its target via `data-count`; the gate
   asserts every target ∈ CLAIMS independent of the rendered text.
3. **Source validation.** `src/data/ticker-events.ts` and `src/data/scenarios.ts` are parsed
   directly — every numeral in a string literal must resolve to a CLAIM, a sim-figure, or an
   IDENTIFIER (a stray fails), validating simulation at the source rather than by a blanket
   DOM exemption.

The gate is also **bidirectional**: it fails if any CLAIM renders nowhere on the site (drift
catch), in addition to failing on a simulation-claim collision. On success it prints a
classified summary (claims / simulation / identifiers / mono-index / data-count / coverage)
so total drift is visible run-to-run.

## Consequences
- The 132-instance false-positive wave is resolved **by correct classification, not by
  exemption** — the gate is strictly more rigorous: it now catches a mid-animation `0.0`, an
  unledgered business number outside simulation, a simulation number colliding with a
  protected claim, a stray in the simulation source data, and an orphaned claim — none of
  which the flat gate could see. It supersedes the flat-ledger approach.
- One pre-existing ledger **gap** was closed, not silenced: `4.2` (`4.2 days cut from the
  average close`, §3.1) renders on `/solutions/finance` and is a genuine, non-contradictory
  business fact; it is now a CLAIM row. The `4.2S` per-run duration in the simulation systems
  is a separate IDENTIFIER token — same digits, different provenance.
- Four systems carry a `data-simulation` marker (LivingTicker Hero/Nav, ScenarioDemo,
  DashboardInGlass, ScrollFilm) and DashboardInGlass's `MetricCell` gained `data-count`;
  these are attribute-only additions with no change to rendered text or behaviour. ScrollFilm
  is included because its scripted "Q2 close" agent-log lines (`AGENT NX-114 · 2,341 invoices
  · 3.1S`) are simulation of the same kind as the other three.
- Free-text semantic contradiction across CLAIM regions (e.g. a page restating `47` with a
  different meaning) remains out of automatable scope; it is bounded instead by the
  single-source-of-truth CLAIMS enumeration, the protected-claim collision guard on
  simulation regions, and the source validation — a deliberate, documented limit.
