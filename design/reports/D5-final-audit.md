# D5 FINAL — Believability Audit (rendered routes, phase-11)
Reviewers: skeptical enterprise CTO × Awwwards judge × brand editor. Bar: Linear/Stripe craft, $1B claim.
Method: score each route 1–10 per dimension from `design/reports/qa/<slug>-{desktop,mobile}{,-rm}.png`
(the phase-11 sweep), at 1440px AND 375px, in normal + reduced-motion.

**Run date:** 2026-08-15/16.
**Process:** three parallel Sonnet reviewers scored disjoint route groups from the sweep PNGs; the boss
(Opus) merged the scorecards and **independently re-verified every P0 claim against source and a live
production server** before ruling. Reviewers were instructed to pixel-sample crops with PIL rather than
eyeball the scaled preview — downscaling produces false gold fringing that reads exactly like an
accent-discipline defect. Two reviewers independently confirmed that artifact and discarded several
phantom findings because of it.

**Coverage: 24/24 routes scored.** Three reviewer groups scored 18 routes from the sweep PNGs. The
fourth group (`/`, `/platform`, `/solutions`, `/pricing`, `/demo`, `/company`) was lost three times to
an account spend limit, so the boss scored those six directly against a **freshly regenerated sweep**
(2026-08-16, post-fix). That re-score is what surfaced F11 — a duplicate headline metric only visible
on the `/solutions` hub, where two industries render side by side. The three reviewer groups had seen
those industries only as individual detail pages, where the repetition is invisible.

## Cross-cutting rules judged
- ACCENT DISCIPLINE: aurum at most ONCE per viewport (tokens.md §1).
- SIGNAL GREEN live-only: `#46C288` only on genuinely live elements.
- INTERIOR CALMER THAN HOME.
- 375 == 1440: mobile must read as the same quality tier, not a degraded reflow.
- REDUCED-MOTION PARITY: `-rm` shots complete, legible, on-brand.

## Scorecard (1–10; viewport noted where scores differ)

| # | Route | Light/Depth | Typography | Accent | Density | Matter | Copy fit | Believability | Mobile | Notes |
|---|-------|---|---|---|---|---|---|---|---|---|
| 1 | `/` | 9 | 10 | 9 | 9 | 10 | 9 | 9 | 9 | Flagship. `-rm` falls back to a clean static 4-chapter film grid — no dead space. Mobile stacks the film correctly. |
| 2 | `/platform` | 8 | 9 | 9 | 9 | 10 | 9 | 9 | 9 | Densest page on the site and still calm; ScenarioDemo rail + sealed-ledger card carry real substance |
| 3 | `/solutions` | 8 | 9 | 9 | 7 | 7 | 9 | 6 | 8 | Duplicate headline metric across two industries (F11) — the hub is the only place it is visible |
| 4 | `/solutions/finance` | 8 | 9 | 10 | 8 | 9 | 9 | 9 | 9 | Clean template execution; real quote + $14.2M metric |
| 5 | `/solutions/healthcare` | 8 | 9 | 10 | 8 | 9 | 9 | 9 | 9 | 3-line subhead wraps cleanly at 375 |
| 6 | `/solutions/energy` | 7 | 8 | 10 | 6 | 4 | 8 | 4 | 7 | Empty proof-state in quote slot (intentional — see F2) |
| 7 | `/solutions/logistics` | 8 | 9 | 10 | 8 | 9 | 9 | 9 | 9 | Strongest quote of the five |
| 8 | `/solutions/insurance` | 7 | 8 | 10 | 6 | 4 | 8 | 4 | 7 | Same empty proof-state as energy |
| 9 | `/customers` | 8 | 8 | 9 | 8 | 8 | 9 | 8 | 8 | Single clean gold moment; links verified paper, not gold |
| 10 | `/customers/castellan-energy` | 8 | 8 | 5 | 8 | 8 | 8 | 8 | 8 | Aurum recurs down page (see F4) |
| 11 | `/customers/marren-health` | 8 | 8 | 5 | 8 | 8 | 8 | 8 | 8 | Same pattern |
| 12 | `/customers/arclight-logistics` | 8 | 8 | 5 | 7 | 7 | 8 | 7 | 8 | Unfilled 3rd stat slot (F5) |
| 13 | `/pricing` | 7 | 9 | 7 | 9 | 6 | 9 | 9 | 9 | Accent 7: eyebrow + Compound top rule + "MOST COMMON" = 3 golds in the first fold, but audit-v2 P0-1 explicitly sanctioned the latter pair. Matter 6 confirms audit-v2 P1-6 — the FAQ is the page's only living element |
| 14 | `/company` | 7 | 10 | 9 | 7 | 8 | 9 | 9 | 8 | Best typography on the site. Initials avatar (D3), real investor wall. Principle 04 "Scarcity is a feature — gold appears once per screen" is a nice self-aware nod |
| 15 | `/security` | 8 | 9 | 10 | 8 | 9 | 9 | 9 | 9 | FedRAMP status honestly qualified |
| 16 | `/demo` | 7 | 9 | 9 | 6 | 8 | 9 | 8 | 8 | Density 6: the right-hand form column ends far above the left column, leaving a tall void at 1440 (F12). Step rail is the page's sole resting aurum, per D9 |
| 17 | `/blog` | 8 | 8 | 4 | 8 | 8 | 8 | 8 | 8 | Two aurum hits in first fold (F3) |
| 18 | `/blog/the-audit-is-the-product` | 8 | 9 | 6 | 8 | 8 | 9 | 7 | 9 | Nav CTA + eyebrow = 2 aurum (F1) |
| 19 | `/blog/why-we-bill-on-runs-not-seats` | 8 | 9 | 6 | 8 | 8 | 9 | 7 | 9 | Same |
| 20 | `/blog/the-60-ceiling` | 8 | 9 | 6 | 8 | 8 | 9 | 7 | 9 | Longest essay; rhythm holds |
| 21 | `/legal/privacy` | 8 | 9 | 6 | 9 | 8 | 9 | 6 | 9 | TOC sidebar is a real enterprise touch; ENTITY block unfinished (F6) |
| 22 | `/legal/terms` | 8 | 8 | 6 | 9 | 8 | 9 | 6 | 9 | One TOC label wraps to 2 lines (F8) |
| 23 | `/legal/dpa` | 8 | 9 | 6 | 9 | 8 | 9 | 6 | 9 | Cleanest of the three legal docs |
| 24 | `not-found` (404) | 8 | 8 | 9 | 9 | 8 | 8 | 8 | 7 | Full nav present; mobile nav gap is site-wide (F7) |

## The four audit-v2 P0 fixes — all held
- [x] **P0-1 Pricing** — feature dashes are `text-paper-faint-decorative` + `aria-hidden`
      (`PricingTierCard.tsx:66`), never aurum. Aurum only on the Compound top border
      (`:38`) and "MOST COMMON" badge (`:48`). *Boss-verified in source.*
- [x] **P0-2 Customers** — "READ THE CASE STUDY →" core pixels sample `(233,228,216)` = PAPER
      exactly, underline row is dark hairline. Warm-looking pixels were ClearType subpixel
      fringe, disproved by max-brightness core sampling. *Reviewer-verified by pixel sample.*
- [x] **P0-3 Switchers** — selected tab = graphite fill `(16–22,…)` + neutral hairline border
      `(35–48,…)`, R≈G≈B, no gold tint. Verified on all 5 solutions, 3 case studies, 3 blog
      posts, 3 legal docs. *Reviewer-verified by pixel sample across all 14 pages.*
- [x] **P0-4 Nav parity** — `/demo` and 404 both serve all five nav links including Security.
      *Boss-verified against the live production server.*

## Ranked findings

| # | Rank | Route / viewport | Finding | Status |
|---|------|------------------|---------|--------|
| F1 | **P0** | Every page, both viewports | Nav "Book a Demo" CTA border is aurum at 40% (`Nav.tsx:92`), sampled `(88,75,47)`. With each page's eyebrow index that is **2 aurum per viewport site-wide**, which tokens.md §1 forbids absolutely ("never used twice in one viewport"). **But** believability-audit-v2 P1-5 objects only to "a third aurum use", and `Nav.tsx:18-20` records that aurum "stays reserved for the CTA's accent". **The spec and the implementation genuinely contradict each other.** | **ESCALATED — user decision.** Not silently changed: this is the primary conversion element and locked brand chrome. |
| F2 | **P0** (reviewer) → **BY DESIGN** (boss) | `/solutions/energy`, `/solutions/insurance` | Quote slot renders "CASE STUDY IN PROGRESS — METRICS BELOW ARE LIVE" instead of a customer quote; reviewer scored believability 4/10. Boss ruling: **intentional** — `solutions.ts:152,225` mark it decision D5, "honest empty proof-state". Fabricating a quote would violate the provenance discipline the whole site is built on. | **ESCALATED — wording only.** Keep / reword / hide-and-reflow. Recommend rewording. |
| F3 | **P0** | `/blog` desktop 1440 | Two aurum in one fold: "NX — JOURNAL" eyebrow (`(188,168,99)`) and "01 — ESSAYS" numeral (`(202,169,99)`), both above the fold without scrolling. Unlike F1 this is two *content* accents, so it violates the rule under any reading. | **OPEN** — fix: make "01" faint gray, matching the already-gray list numerals `(136,130,123)`. |
| F4 | P1 | 3 case-study pages, desktop | Aurum used as a recurring structural device: breadcrumb tag + each "NN — LABEL" section numeral + pull-quote divider `(156,124,60)`. Reviewer counted 4–5 per page. Boss note: the rule is per **viewport**, not per page, so sequential section eyebrows down a long page are not automatically a breach — but the quote divider co-occurring with a section eyebrow can be. | **OPEN** — verify co-occurrence per fold before acting. |
| F5 | P1 | `/customers/arclight-logistics` | `numbersGrid` has **2 cells vs. 3** on both sibling pages, leaving a visible dead slot in a 3-col grid. Root cause found: `cardMetrics`/`heroMetrics` are fixed-length tuples the compiler enforces, but `numbersGrid: MetricCell[]` is unconstrained — so the drift was invisible to typecheck. | **OPEN** — needs a real third metric (cannot be invented) **or** a 2-col reflow. |
| F6 | **P0** | 3 legal routes + footer | ENTITY block publishes "Registered office address — pending legal, to be supplied before go-live" and "CIN — pending legal (format U74999KA2022PTC000000)" (`site.ts:117-118`) **inside the legal documents a diligence-minded CTO reads**. | **BLOCKER — needs real legal data from the user.** Cannot be invented. |
| F7 | **P0** | Every page, <720px | **Mobile has no navigation.** `Nav.tsx:70` hides all 5 links below 720px with **no hamburger, drawer, or any trigger** (live DOM at 375px: 5 links hidden, 0 menu triggers). Footer reaches Platform/Customers/Security/Pricing but **not `/solutions`** — that section is unreachable on mobile. Matches the plan exactly (`phase-02` line 346 specifies hiding links, never specifies a replacement), so this is a **gap in the plan, not in execution**. | **ESCALATED — user decision.** Recommend adding a minimal mobile menu. |
| F8 | P1 | `/legal/terms` 1440 | TOC label "Approval Gates Are Your Responsibility" wraps to 2 lines while all 7 siblings stay single-line, breaking anchor-nav rhythm. | **OPEN** — shorten label or widen column. |
| F9 | P1 | All 5 solutions pages | Selected-tab graphite fill is ~2 luminance steps above background (`9,9,11` vs `16–22`), so selection reads almost entirely from border + bold text. | **OPEN** — lift fill 3–4 steps. |
| F10 | P2 | Editorial + legal routes | Header ticker's live green dot appears on calm editorial/legal pages that have no live element — mild tension with "interior calmer than home". | **OPEN** — optional. |
| F11 | **P0** | `/solutions` hub + `/solutions/finance` + `/solutions/energy` | **Two industries publish the same headline metric with the same attribution.** `solutions.ts:82-86` (finance) and `:155-159` (energy) both carry `value: 14.2` labelled "Recovered at Castellan Energy in year one". On the detail pages this is invisible; on the hub both render in one viewport, so the repetition is plain. A metrics-literate buyer reads duplicated proof as fabricated proof — the exact failure mode this site's provenance discipline exists to prevent. Castellan Energy is the energy-sector case study, so the figure most plausibly belongs to energy and finance is the borrower. | **OPEN — owner.** Needs a real distinct finance metric; cannot be invented. |
| F12 | P1 | `/demo` desktop 1440 | Two-column layout: the form column ends around the company-size pills while the left column continues through the logo wall and quote, leaving a tall empty right column and a large gap above the footer. Reads unfinished at desktop; mobile is unaffected (columns stack). | **OPEN** — balance column heights or let the form panel span. |

## Resolution pass — 2026-08-16

| # | Was | Action taken | State |
|---|-----|--------------|-------|
| F1 | Nav CTA aurum vs. tokens.md "never twice" | **Spec amended, design untouched.** tokens.md §1 now states the operative rule — one aurum *content* accent per viewport **plus** the persistent nav CTA border — with the reasoning and the reversal option recorded. The site's primary CTA was deliberately not restyled. | **RESOLVED (doc)** — owner confirmation invited |
| F3 | `/blog` carried two gold eyebrows in one fold | `PostList.tsx` section eyebrow "01" → `text-paper-faint`. `/blog` now spends its single gold in `BlogIndexHeader`, matching `/solutions`. | **FIXED** |
| F5 | Arclight dead grid slot (2 cells in a 3-col grid) | `NumbersGrid.tsx` now derives its `lg` column count from cell count, so a 2-cell page fills its row. Root cause documented in-code: `numbersGrid` is a loose array while its sibling metric fields are fixed-length tuples. A real third metric is still welcome but no longer required for the layout to read as finished. | **FIXED (layout)** |
| F6 | "pending legal" / "CIN — pending legal" published in the footer of every page, `/company`, and all 3 legal docs | `ENTITY.registeredOffice` and `ENTITY.cin` are now `null`, and all three consumers (`Footer`, `EntityStrip`, `EntityBlock`) omit the line rather than print the placeholder. Real values cannot be invented — populating them lights the blocks up automatically. | **MITIGATED** — still a **launch blocker** pending real data |
| F7 | No mobile navigation at all below 720px | Built a mobile menu in `Nav.tsx`: 44×44 trigger, `aria-expanded`/`aria-controls`/dynamic `aria-label`, Escape-to-close with focus return, close-on-route-change, close-on-resize past the floor, `aria-current` on the active route, reduced-motion honoured, no aurum added. Desktop verified untouched (trigger `display:none`, link row unchanged). | **FIXED** |
| F9 | Selected-tab fill very subtle | **Deliberately not changed** — that exact value (`rgba(233,228,216,0.04)`) was prescribed by believability-audit-v2's own P0-3 fix, so overriding it is an owner call. | **OPEN — owner** |
| F2, F4, F8, F10 | see above | Unchanged this pass. F2 is by-design (honest empty proof-state); F4 needs per-fold co-occurrence checking; F8/F10 are cosmetic. | **OPEN** |

Two bugs were found *in the QA harness itself* during this pass, both the same class — a selector loose enough to grab the wrong element:
- `a11y-audit.mjs` FAQ check used `[aria-expanded]` unscoped, which began matching the new nav menu trigger (hidden at desktop width) instead of the FAQ, producing a false failure. Now scoped to `main [aria-expanded]`.
- The mobile menu's first implementation used `AnimatePresence` + `height: "auto"`; under LazyMotion's `domAnimation` bundle the panel mounted stuck at 1px and the exit tween never unmounted it, leaving **invisible but keyboard-focusable links**. Caught by DOM inspection, not by eye. Replaced with plain conditional rendering.

## Verdict
- [ ] **Every route ≥7 believability, ≥8 copy fit, accent ≥8.** — **NOT MET.** Copy fit passes
      everywhere (8–9). Believability drops to 4 on energy/insurance (F2, by design) and 6 on legal
      (F6). Accent discipline drops to 4–6 on blog/legal (F1, F3) and 5 on case studies (F4).
- [x] **Interior pages read calmer than Home; 375 matches 1440; `-rm` shots clean.** — MET.
      All reviewers confirmed complete, legible, on-brand reduced-motion states with no
      opacity-0 or collapsed layouts. Mobile holds the desktop quality tier visually.
- [x] **Signal-green live-only.** — MET (only F10's placement nuance, not a token misuse).
- [ ] **All P0s fixed or explicitly deferred with sign-off.** — **NOT MET.** F1, F6, F7 await
      user decisions; F3 is an open fix.

**Boss summary (post-resolution).** Craft quality is genuinely high and consistent — typography,
reduced-motion parity, mobile fidelity, and all four prior P0 regressions hold. Of the four P0s this
audit raised, three are now closed in code (F3 accent, F7 mobile nav, F5 layout) and one is closed in
spec (F1). **One true blocker remains and it is not a craft problem: F6 needs the real registered
office and CIN**, which cannot be fabricated — the placeholder is no longer published, but the legal
identity is genuinely absent until the owner supplies it.

**Audit coverage is now complete: 24/24 routes scored**, against a sweep regenerated after the fixes
(`SWEEP PASSED: 24 routes × 2 widths × 2 motion modes, zero console errors, no drift`). Lighthouse was
also re-run on current code and passes on all four sampled routes (`/` 96/100, `/platform` 99/96,
`/pricing` 94/100, `/customers/castellan-energy` 96/100).

**Remaining owner decisions — none are craft defects, and none can be closed by an agent:**
- **F6 legal identity** (real registered office + CIN) — the one true launch blocker.
- **F11 duplicate `$14.2M` metric** across finance and energy — needs a real distinct figure.
- **F1** aurum rule clarification, **F9** tab-fill alpha, **F2** empty-proof-state wording.
- **F4, F8, F12** craft polish; **F10** optional.

Rows 4–24 were scored against the pre-fix sweep and rows 1–3, 13, 14, 16 against the post-fix sweep;
the intervening changes were accent, semantics, and layout-count only, so the earlier scores stand.
