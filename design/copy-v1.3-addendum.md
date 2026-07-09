# NEXSONIUM — Copy v1.3 Addendum
Appended to design/copy.md (v1.2). copy.md remains the single source of truth for
locked page copy; this addendum records the Security §8 whitepaper CTA's conversion
to a gated single-field email-request flow (see design/decisions/ADR-005-whitepaper-gated-asset.md).
No design/copy.md edit accompanies this addendum, and its `## NUMBERS LEDGER` section
is untouched — no numeral beyond the already-ledgered "24" (whitepaper page count) is
introduced by any string below.

## CHANGELOG — v1.2 → v1.3
- Security §8 whitepaper CTA converted from a dead `/whitepaper.pdf` download link to
  a gated single-field (work email) request form. The headline is unchanged verbatim;
  only the CTA verb and the post-submit microcopy are new.
- Resolves the phase-10 crawl/sitemap dead-link finding on `/whitepaper.pdf`
  (`design/linkmap.md` was checked for a corresponding row — none exists there; see
  DECISION LOG below).

## 1. SECURITY §8 — WHITEPAPER CTA (updated)

### Headline (unchanged, verbatim from copy.md §8)
Read the full whitepaper (PDF, 24 pp.)

### CTA button (changed — was "DOWNLOAD", linked to a dead `/whitepaper.pdf`)
REQUEST THE WHITEPAPER →

### New §10-style microcopy (whitepaper request form)
- Email field label: Work email
- Email field placeholder: you@company.com
- Email field error: Enter a valid work email.
- Success: Request received. The whitepaper arrives in your inbox within one business day.
- Error (generic): That didn’t go through. Nothing was lost — try once more.

## 2. NUMBERS-LEDGER NOTE
No new numeral is introduced by this addendum. The only numeral in the CTA's headline,
"24" (pp.), is copy.md's already-ledgered value and is unchanged in wording, position,
or meaning. No other string above contains a digit.

## 3. DECISION LOG

### DL-W-01 — linkmap.md `/whitepaper.pdf` row
- Question: the task brief for this flow says to "remove the `/whitepaper.pdf`
  row/entry" from `design/linkmap.md`.
- Evidence: `design/linkmap.md`'s 23-route content table + footer-alias table +
  slug-derivation note were read in full; grepped for "whitepaper" (case-insensitive) —
  no match. `/whitepaper.pdf` was never a linkmap row; it only ever existed as the
  `href` inside `WhitepaperCTA.tsx` (a component-level dead link, not a registered
  route).
- Decision: no edit made to `design/linkmap.md` — there is nothing to remove. The dead
  link itself is closed by rewriting `WhitepaperCTA.tsx` (this task) to no longer emit
  an `<a href="/whitepaper.pdf">` at all.
- By/date: Sonnet 5 (labour) / 2026-07-09.
