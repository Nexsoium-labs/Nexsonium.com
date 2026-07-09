# ADR-003 — Footer office-clocks: cut by design
Status: Accepted · 2026-07-09 · Phase-00 (from plan-review correction #7)

## Context
An early D-phase idea floated live office-location clocks in the footer. The locked
`export/Nexsonium - *.html` footers contain no such element (grep "hits" were Base64
font-payload noise, not markup).

## Decision
Honor the locked export footer as-is: tagline + nav columns + legal/entity line, **no
clocks, no office locations**. Do not reintroduce the clock idea.

## Consequences
Footer (phase-02) is built strictly from the locked export. One less live element to
power/QA. Entity line carries "NEXSONIUM PRIVATE LIMITED · EST. 2022" per copy.md §10.
