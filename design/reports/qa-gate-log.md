# Phase-11 QA gate log

Persisted evidence of gate runs. Several gates (bundle, faint, crawl, headings) only print to
stdout and write no artifact, so their results were previously unverifiable after the fact —
this file is the durable record. Append a new dated block per full run; do not overwrite history.

---

## Run — 2026-08-15/16 (phase-11 closeout)

Context: run after the `LazyMotion strict` fix (`motion.*` → `m.*` in `DashboardInGlass.tsx`
and `ScrollFilm.tsx`) and the heading-order semantic fixes. Production build unless noted.

| Gate | Command | Result | Evidence |
|---|---|---|---|
| Typecheck | `npm run typecheck` | **PASS** — 0 errors | tsc clean |
| Production build | `npm run build` | **PASS** — 43 routes generated | 2 ESLint warnings (unused eslint-disable directives, `src/lib/leads.ts:51,62`) — non-blocking |
| Bundle | `npm run qa:bundle` | **PASS** | Home first-load **164.0 KB gz** (limit 170). gsap in 2 chunks, **0 in first-load** (ADR-002). three/R3F in 3 chunks, **0 in first-load** (ADR-001). |
| Believability | `npm run check-content` | **PASS** | 53 claims · 3 sim-figures · 9 protected · 9 identifier patterns. Provenance-aware gate clean (ADR-006). |
| Faint-decorative | `npm run qa:faint` | **PASS** | 136 `.tsx` files scanned, 0 offenders (ADR-007). |
| CLS | `npm run qa:cls` | **PASS** — all <0.1 | `/` desktop 0.0088 · `/platform` desktop 0.0073 · `/` mobile 0.0025 · `/platform` mobile 0.0392. Confirms the CSS-sticky ScrollFilm fix (ADR-002 amendment) holds. |
| A11y / keyboard | `npm run qa:a11y` | **PASS** — zero warnings | axe clean (no serious/critical), aurum focus rings present, aria roles correct, no keyboard traps. See "gate fixes" below. |
| Link crawl | `npm run crawl` | **PASS** | 23 crawled + 1 (404 probe) = **24/24**, zero dead links. |
| Dev console *(new)* | `npm run qa:dev-console` | **PASS** | **24/24** routes clean in **development** — correct HTTP status + zero console/page errors. |
| Heading order *(new)* | `npm run qa:headings` | **PASS** (after fixes) | 23/23 routes valid hierarchy. Caught 5 real defects on first run — see below. |
| Lighthouse mobile | `npm run qa:lighthouse` + `qa:lh-gate` | see below | |
| Sitemap↔route parity | `npm run sitemap-gate` | see below | |
| 24-route sweep | `npm run qa:sweep` | **not re-run this pass** | The existing 96 PNGs in `design/reports/qa/` were being read by the D5 reviewers; regenerating mid-review would have corrupted their evidence. The PNGs post-date the a11y/CLS fixes and the only code change since is semantically inert in production, so they remain representative. |
| D5 believability audit | manual, 4 reviewers | see `D5-final-audit.md` | |
| Safari/iOS | manual | **DEFERRED** — requires macOS/iOS hardware | `design/reports/safari-ios-checklist.md` |

---

## Run — 2026-08-16 (D5 resolution pass)

Re-run after the D5 fixes: mobile nav built, `/blog` accent fix, `numbersGrid` reflow, ENTITY
placeholders nulled, heading semantics.

| Gate | Result | Evidence |
|---|---|---|
| Typecheck | **PASS** | 0 errors |
| Production build | **PASS** | compiled successfully |
| Bundle | **PASS** | Home ≤170 KB gz · zero gsap in first-load · shader chunk excluded from every mobile first-load |
| Believability | **PASS** | provenance gate clean · 52/52 CLAIMS render on-site (0 orphaned, 1 documented not-surfaced) · 0 straight quotes |
| Faint-decorative | **PASS** | 136 `.tsx` scanned, 0 offenders |
| Heading order | **PASS** | 23/23 routes |
| A11y / keyboard | **PASS** | axe clean, focus rings present, no keyboard traps (after harness fix below) |
| Mobile nav | **PASS** (manual, live DOM) | 44×44 trigger · `aria-expanded` false→true · label "Open menu"→"Close menu" · 5 links incl. `/solutions` · Escape unmounts + returns focus · desktop trigger `display:none`, link row unchanged |
| Lighthouse mobile | **PASS** | `/` 96 perf / 100 a11y · `/platform` 99/96 · `/pricing` 94/100 · `/customers/castellan-energy` 96/100 — all ≥90 on both. First run against post-fix code; the prior reports were 2026-07-10 and predated every change in this pass. Benign chrome-launcher EPERM tolerated as designed. |
| 24-route sweep | **PASS** | `24 routes × 2 widths × 2 motion modes, zero console errors, no drift` — 96 fresh PNGs. Also removed 13 stray `_tmp_*.png` crops left by the D5 reviewers' pixel-sampling. |
| D5 believability audit | **COMPLETE — 24/24 scored** | `design/reports/D5-final-audit.md`. Re-scoring the six previously-missing routes against the fresh sweep surfaced F11 (duplicate `$14.2M` metric on finance + energy), visible only on the `/solutions` hub. |

**Harness fix this run.** `a11y-audit.mjs`'s FAQ check located `[aria-expanded]` unscoped. The new
nav menu trigger precedes page content in the DOM and is `display:none` at desktop widths, so
`.first()` began selecting a hidden button and the check failed against an element that was never
the FAQ. Scoped to `main [aria-expanded]`. This is the second loose-selector bug found in this
harness (the first pointed the tabs check at `/solutions` instead of `/solutions/[slug]`) — worth
remembering that a gate passing is only as meaningful as the element it actually grabbed.

## Two new gates added in the previous run

Both close holes that let real defects reach the finish line.

### `qa:dev-console` — dev-mode console error gate
**Hole it closes.** Every pre-existing gate runs against a *production* build. Motion's
`LazyMotion strict` violation throws **only in development** (the check is stripped in prod), so
two files rendering raw `motion.*` inside the global `LazyMotion strict` wrapper crashed the dev
server while the production build, Lighthouse, CLS, a11y, sweep and crawl gates all reported
green. A whole class of dev-only failure was structurally invisible.

**What it does.** Visits all 24 routes in `next dev`, asserts correct HTTP status and zero
console/page errors. The 404 probe expects HTTP 404 and tolerates the browser's own
"failed to load resource" console entry for that intended 404 — but only on that route.

### `qa:headings` — site-wide heading-order gate
**Hole it closes.** `qa:a11y` runs axe against 7 hand-picked interactive surfaces. A heading
level skip on any templated route it does not visit ships silently.

**What it found (5 real defects, all now fixed).** Card/list titles were marked `h3` while
sitting directly under the page `h1` — the section "eyebrow" above them is a styled mono label,
not a heading, so nothing occupied `h2`:

| Route(s) | Component | Was → now |
|---|---|---|
| `/solutions/*` (5 routes) | `solutions/WorkflowPillars.tsx` | `h3` → `h2` |
| `/company` | `company/FounderSection.tsx`, `company/PrinciplesGrid.tsx` | `h3` → `h2` |
| `/security` | `security/FourPillars.tsx` | `h3` → `h2` |
| `/blog/*` (3 routes) | `blog/MoreEssays.tsx` | `h3` → `h2` |

In every case the visual size is carried by the `text-h3` utility class, not the tag, so these
are **semantics-only changes with zero visual diff**.

---

## Gate fixes made this run

**`a11y-audit.mjs` — tabs check pointed at the wrong route.** It asserted `role=tab` elements on
`/solutions`, but the index is a card grid; the industry switcher lives on `/solutions/[slug]`.
This produced a permanent false "no role=tab elements found" warning *and* meant the switcher's
a11y was never actually tested. Now split: `/solutions` checks focus rings only, and
`/solutions/finance` was added to check focus rings + tabs. That change is what surfaced the
`/solutions/finance` heading-order defect, which in turn motivated `qa:headings`.

**`dev-console-gate.mjs` — 404 probe false positive.** First version counted the browser's
console error for the intended 404 response as a failure. Now scoped so that tolerance applies
only to the 404 probe route.
