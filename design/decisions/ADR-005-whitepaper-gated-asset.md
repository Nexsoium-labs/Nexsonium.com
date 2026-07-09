# ADR-005 — Whitepaper CTA is a gated asset, not a static download
Status: Accepted · 2026-07-09 · Security-page whitepaper-request-flow task

## Context
The Security page's whitepaper CTA linked to `/whitepaper.pdf`, an asset that was
never authored — no `design/reference/` PDF exists to extract or ledger-check content
from, and the phase-10 crawl/sitemap gate flags `/whitepaper.pdf` as a dead link
(a linked URL with no backing file).

## Decision
The whitepaper becomes a **gated asset** — the standard enterprise-B2B pattern. The
CTA is now an inline single-field (work email) request form
(`src/components/sections/security/WhitepaperCTA.tsx`, `src/app/security/actions.ts`),
reusing the existing lead infrastructure: `src/lib/leads.ts`'s `LeadSink` interface
gains a second typed submit path, `submitWhitepaper`, which writes to the same
`demo_requests` table with `request_type = 'whitepaper_request'`
(`supabase/migrations/0002_whitepaper_requests.sql`).

The real 24-page PDF is **deferred to a post-launch task**: to be authored from the
Security page's own content (§8 pillars, certifications, disclosure), ledger-checked
against copy.md's `## NUMBERS LEDGER`, branded via print CSS, and delivered by email —
manually at first, until an automated send is wired up.

## Consequences
- No `public/whitepaper.pdf` exists, and none should be added — there is intentionally
  no static file to 404 on or drift from the ledger.
- This resolves the phase-10 crawl/sitemap dead-link finding on `/whitepaper.pdf`.
  `design/linkmap.md` was checked for a corresponding row and has none (the dead link
  only ever lived inside the component, not the route registry) — see
  `design/copy-v1.3-addendum.md`'s DECISION LOG (DL-W-01) for the verification.
- Every whitepaper request is a lead row in `demo_requests`, visible via the same
  Supabase-dashboard/operator workflow the demo form already uses — no new table, no
  new infrastructure.
- `demo_requests.company` and `demo_requests.workflow` are relaxed from NOT NULL
  (migration 0002) to accept the whitepaper row shape; the demo path's own schema
  (`demoLeadSchema`) still requires both fields before a demo row is ever submitted, so
  this is additive, not a behavior change for the existing demo flow.
- The post-launch PDF-authoring task inherits copy.md's ledger discipline: it must not
  introduce a number that contradicts an already-ledgered claim.
