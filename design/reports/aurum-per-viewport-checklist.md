# Aurum-per-viewport + screenshot-eyeball checklist (phase-10)

Compares `design/reports/qa/aurum-sweep/*.png` (the live Next.js build) against
`design/reference/<baseline>/*.png` (the locked export, phase-00) by eye — NOT
pixel-diff. The Next.js build legitimately exceeds the static export (hover
systems, particle fields, WebGL hero, GSAP scroll choreography per the master
plan's own mandate) — expect and accept differences in motion/depth/polish;
flag only differences in TYPE SCALE, RHYTHM, HAIRLINES, COPY, or ACCENT COUNT.

For each row: open both PNGs side by side at the stated viewport. Check the
box only if true; if false, write the defect inline and re-run
`npm run aurum-sweep` after the fix, do not check the box on a fix you haven't
re-verified.

## A. Aurum accent discipline (tokens.md §1: "max ONE appearance per viewport")

| Route | 1440px: exactly 1 aurum hit? | 375px: exactly 1 aurum hit? | Notes |
|---|---|---|---|
| `/` | [ ] | [ ] | |
| `/platform` | [ ] | [ ] | |
| `/solutions` | [ ] | [ ] | baseline-exempt (ADR-004) — boss judgment call, no export to diff |
| `/solutions/finance` | [ ] | [ ] | |
| `/solutions/healthcare` | [ ] | [ ] | |
| `/solutions/energy` | [ ] | [ ] | |
| `/solutions/logistics` | [ ] | [ ] | |
| `/solutions/insurance` | [ ] | [ ] | |
| `/customers` | [ ] | [ ] | |
| `/customers/castellan-energy` | [ ] | [ ] | |
| `/customers/marren-health` | [ ] | [ ] | |
| `/customers/arclight-logistics` | [ ] | [ ] | |
| `/pricing` | [ ] | [ ] | watch for the P0-1 aurum-bullet-dash regression |
| `/company` | [ ] | [ ] | |
| `/security` | [ ] | [ ] | |
| `/demo` | [ ] | [ ] | |
| `/blog` | [ ] | [ ] | |
| `/blog/the-audit-is-the-product` | [ ] | [ ] | |
| `/blog/why-we-bill-on-runs-not-seats` | [ ] | [ ] | |
| `/blog/the-60-ceiling` | [ ] | [ ] | |
| `/legal/privacy` | [ ] | [ ] | |
| `/legal/terms` | [ ] | [ ] | |
| `/legal/dpa` | [ ] | [ ] | |

## B. Signal-green discipline (tokens.md §1: signal color is "ONLY on genuinely live elements")

- [ ] `NavTicker`/`HeroTicker` dot is the only signal-green element on any page — no decorative reuse elsewhere.
- [ ] No page shows signal-green on a static/non-live element (a common regression when a component is copy-pasted).

## C. Interior calm vs Home intensity

- [ ] Every interior page (everything except `/`) reads visibly calmer than Home — fewer simultaneous moving elements, `AtmosphereGlow` only (no `ParticleField`/WebGL), per the master plan's "Living backgrounds" rule.

## D. Type scale, rhythm, hairlines, copy (vs `design/reference/` baselines, where one exists)

- [ ] Serif headline sizes match tokens.md §2's scale at both viewports (no ad hoc font-size).
- [ ] Section rhythm (140px desktop / 96px mobile) holds between major sections.
- [ ] All borders render at `hairline` (0.08 alpha) at rest, `hairline-strong` (0.14) only where specified (chrome, selected tab, hover) — never brighter.
- [ ] Copy is verbatim `design/copy.md` (or its v1.2 addendum) — no paraphrasing drift from the reference screenshots.
- [ ] All quotes/apostrophes render curly (’ “ ”) — cross-check against `check-content.mjs`'s Task 5 PASS result; this row is redundant with that gate, kept here as a final human eyeball.

## Sign-off

- [ ] All rows above checked (or defects logged + fixed + re-verified).
- [ ] Reviewer: ______________________  Date: ______________________
