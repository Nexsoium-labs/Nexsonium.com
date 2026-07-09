# ADR-004 — /solutions index is baseline-exempt
Status: Accepted · 2026-07-09 · Phase-00 (from Round-2 correction R2-4)

## Context
`/solutions` is a NEW overview page (the 5 functions, linking to each slug). The locked
export has no `/solutions` index reference — only the per-function `Solutions` template.

## Decision
`/solutions` is **baseline-exempt**: it has no `design/reference/` screenshot to diff
against. Build it strictly from the solutions template's header pattern + existing tokens.
Mark it baseline-exempt in the fidelity checklist. The **boss explicitly reviews its
1440px and 375px screenshots at phase-08** in lieu of an automated compare.

## Consequences
Route coverage (24) exceeds export coverage (13): per-function slug pages verify against
the `solutions` template baseline; the `/solutions` index verifies by boss review only.
