# Plan vs. Build Review — NEXSONIUM

**Date:** 2026-08-15
**Method:** Goal-backward audit. Ten parallel review passes, one per phase (or phase pair), each reading the full `plans/phase-XX-*.md` doc and cross-checking every deliverable against the actual repo (existence + content substance, not just file presence), plus documented-deviation checks against `design/decisions/ADR-*.md`. Paired with an independent local `npm run typecheck` + `npm run build` run.
**Scope:** `plans/phase-00-foundation.md` through `plans/phase-12-deploy.md` (13 docs, ~19,700 lines) vs. the current working tree (uncommitted phase-11 changes included).

---

## Executive summary

| Phase | Area | Status |
|---|---|---|
| 00 | Foundation (repo scaffold, tokens.md, ADRs, linkmap) | ✅ COMPLETE |
| 01 | Design tokens + motion core | ✅ COMPLETE |
| 02 | Global chrome + all 24 route stubs | ✅ COMPLETE |
| 03 | Home hero + ticker + particle field + ink-fluid shader | ✅ COMPLETE |
| 04 | Home ScrollFilm + DashboardInGlass | ✅ COMPLETE (1 doc gap, see below) |
| 05 | Home proof/trust + closing CTA | ⚠️ PARTIAL |
| 06 | Platform page + ScenarioDemo state machine | ✅ COMPLETE |
| 07 | Pricing + Demo | ✅ COMPLETE (2 minor unverified items) |
| 08 | Solutions + Customers (10 routes) | ✅ COMPLETE |
| 09 | Editorial: Company/Security/Blog/Legal | ✅ COMPLETE |
| 10 | SEO/OG/sitemap + whitepaper gate + believability gate | ✅ COMPLETE |
| 11 | Perf + QA (7 gates) | 🟡 IN PROGRESS, uncommitted |
| 12 | Deploy | ⏸ NOT STARTED (correctly deferred) |

**Build health (independently verified this session):** `npm run typecheck` — 0 errors. `npm run build` — succeeds, 43 routes generated (24 pages + dynamic sub-routes + OG images), Home first-load JS 168 kB, shared JS 102 kB. Two non-blocking ESLint warnings (`src/lib/leads.ts:51,62`, unused eslint-disable directives).

**Bug fixed this session:** `DashboardInGlass.tsx` and `ScrollFilm.tsx` were rendering raw `motion.*` components inside the app's global `LazyMotion strict` wrapper (`src/app/layout.tsx:41`), which throws at runtime. Fixed by switching both files to `m.*`. All 10 audit passes independently confirmed zero remaining `motion.` JSX usage anywhere in `src/`.

**Bottom line:** the site is code-complete against phases 00–10. The only phase not finished is 11 (final QA), and within it the one real blocker is the **D5 believability audit** — its 24-route scorecard is still an empty template. Phase 12 (deploy) is intentionally untouched, gated on the user's explicit go-live decision.

---

## Findings, ranked

**1. D5 believability audit — empty template (Phase 11, highest priority)**
`design/reports/D5-final-audit.md` has zero rows filled in its 24-route scorecard, the P0-confirmation checklist is unchecked, the ranked fix list has one empty row, and the verdict checklist is unchecked. The 96 sweep screenshots this audit is supposed to score (`design/reports/qa/`) do exist and are dated *after* this file was last written — so it was never possible for it to have been scored from them. This is the single largest remaining gap before phase-11 can be called done.

**2. Phase-11 work is entirely uncommitted**
`git status` shows 22 modified files and 11 untracked files, nothing committed since `9bb5ea4` (phase-10). All the perf/CLS/a11y fixes described below are on disk but not in git history yet.

**3. Bundle gate has no persisted evidence**
`scripts/bundle-gate.mjs` exists and is correctly scoped (Home ≤170 KB gz, zero gsap/three in first-load per ADR-001/002), but it only `console.log`s — nothing is written to disk. There's no artifact to independently confirm it was run or what it returned; the "163.9 KB gz" figure quoted in the project handoff is unverifiable from files alone.

**4. Phase-05 (Home proof/CTA): Task 6 fidelity check never ran**
`scripts/verify-home-fidelity.mjs` doesn't exist anywhere in the repo, and the expected `design/reference/home/phase-05-compare/` screenshots were never captured. The plan's own exit criteria for this phase requires this step. Additionally two implementation deviations from the plan's literal code were found undocumented by any ADR (see Phase 05 detail below), and the plan-mandated boss sign-off for the Marren Health quote placement decision (D2) has no record in `design/decisions/`.

**5. ADR-002 text is now inaccurate for ScrollFilm (Phase 04)**
The shipped `ScrollFilm.tsx`/`scroll-film-gsap.ts` hold the pinned stage with CSS `position:sticky` and use GSAP purely for the scrub/crossfade timeline — no `pin` option is set. This is a deliberate, sound engineering choice (documented in code comments as a CLS fix), but `ADR-002-gsap-isolation.md` still describes the original GSAP-`pin` approach. Anyone reading the ADR alone would be misled about how the effect works.

**6. Two smaller unverified items in Phase 07 (Pricing/Demo)**
The plan's Task 18 fidelity-comparison screenshots for `/pricing` and `/demo` were never captured (no `phase-07-compare/` folder exists). And there's no on-disk evidence the live Supabase insert path was ever exercised against a real project — the migration file's own header notes it was "authored as a file only." Both are non-blocking per the plan's stated exit conditions, but worth closing before calling the funnel proven end-to-end.

**7. Minor cosmetic items (no action needed)**
- Phase-06: two H2 copy strings (`platform.ts`) remain flagged `v1.2-addendum-pending` — an open boss decision the plan itself left open, not a code defect.
- Phase-10: `icon.tsx` passes `"Instrument Serif"` to the Google Fonts css2 API instead of the plan's `"Instrument+Serif"` — a self-documented, correct bug fix (the API rejects a literal `+`), not a gap.
- Phase-02: `src/components/chrome/PageStub.tsx` is now dead code — every route it originally stubbed has since been rebuilt by its assigned later phase. Harmless, could be deleted.

---

## Per-phase detail

### Phase 00 — Foundation — ✅ COMPLETE
All scaffold artifacts verified verbatim: `.gitignore`, `tsconfig.json` (strict + `noUncheckedIndexedAccess` + `@/*` alias), `design/tokens.md`/`copy.md`/`believability-audit-v2.md`, `design/linkmap.md` (all 24 routes), all four early ADRs, extraction scripts, `design/reference/` captures (13 `dom.html`, 29 PNGs — 3 more than the exit criteria's 26, but the extras are legitimate later-phase captures). One documented deviation: `extract-tab-bodies.mjs` was fixed to click tabs by position rather than label text, recorded in-repo as decision-log entry DL-00-02.

### Phase 01 — Design tokens + motion core — ✅ COMPLETE
`fonts.ts`, the full `globals.css` `@theme` block, `motion/constants.ts`, `reduced-motion.ts`, `lenis.tsx` (zero gsap import confirmed), all six motion primitives, `GrainOverlay`/`AtmosphereGlow`, and the dev-only `/styleguide` canary (correctly excluded from `sitemap.ts`, `robots.ts`, and the crawl count) all match spec. Zero TODO/stub strings found. One sanctioned amendment: ADR-007 splits `--color-paper-faint` for WCAG AA compliance.

### Phase 02 — Global chrome + route skeletons — ✅ COMPLETE
`site.ts`, `NxTile`, `Nav`, `Footer`, `template.tsx` all verbatim. All 24 routes present and rebuilt by their assigned later phase (none remain a lorem-ipsum stub). Ticker engine was legitimately rewired by phase-03 (self-documented in-code as a deviation, with the phase-02 `useTicker()` contract preserved so nothing downstream broke). Only issue: `PageStub.tsx` is now unreferenced dead code — cosmetic.

### Phase 03 — Home hero + ticker + particle field + ink-fluid shader — ✅ COMPLETE
`Hero.tsx`, the pure-CSS masked H1 reveal, `HeroTicker`/`useTickerDock`, the ledger-guarded ticker engine, `ParticleField` (zero-allocation buffer, DPR-capped, IO-paused), and the gate-before-import `InkFluidLayer`/`InkFluidScene` split (confirming ADR-001's R3F-isolation contract) all match plan intent exactly. `LogoWall` matches (8 wordmarks + "+39 MORE"). No raw `motion.*` usage found.

### Phase 04 — Home ScrollFilm + DashboardInGlass — ✅ COMPLETE (see Finding 5)
GSAP confined to the single `scroll-film-gsap.ts` module per ADR-002; `DashboardInGlass` is FM-only with no gsap import. Accent discipline holds (one aurum mark in the film, zero resting aurum in the dashboard, signal-green live-only in both). ADR-007's text/decorative token split correctly threaded through both files. The only issue is the ADR-002 doc/code mismatch described in Finding 5.

### Phase 05 — Home proof + trust + closing CTA — ⚠️ PARTIAL (see Finding 4)
All four components (`ProblemInterlude`, `ProofMetrics`, `SecurityStrip`, `ClosingCTA`) are wired into `page.tsx` in the locked order with real, copy.md-matching content — no stub content. Gaps are process, not code: the Task 6 fidelity script/screenshots were never produced, and two implementation choices (using the existing `metric-gradient` utility instead of the plan's inline gradient classes; `ClosingCTA` omitting a `tone="warm"` prop the plan asked to add to `ParticleField`'s type, since the ember color is already hardcoded warm) diverge from the plan's literal code without an ADR recording them.

### Phase 06 — Platform page + ScenarioDemo — ✅ COMPLETE
All 21 planned files present. `types.ts`/`machine.ts` are byte-identical to spec. `use-script-player.ts`'s pause/resume/catch-up logic matches exactly. All three scenarios in `scenarios.ts` verified line-by-line (timings, log lines, retry beats, report metrics). Accent discipline holds structurally (signal-green confined to `StepGraph`, aurum confined to `GateCard`). One legitimate, self-documented deviation: `usePrefersReducedMotion()` used project-wide instead of FM's own hook, for use outside the Motion component tree.

### Phase 07 — Pricing + Demo — ✅ COMPLETE (see Finding 6)
`pricing.ts`/`demo.ts`/`schema.ts` all verbatim matches. All pricing and demo components present and structurally correct (semantic table with proper `scope`, spring-physics accordion with correct ARIA, 3-step wizard with server-side honeypot + time-gate). Supabase lead-sink abstraction, migration, and env wiring all present. Documented deviations: token-split styling from ADR-007, a component-scoped CSS file for the sweep effect (flagged in-file, not a formal ADR), and the plan's own pre-authorized `--nav-height` fallback.

### Phase 08 — Solutions + Customers — ✅ COMPLETE
All 10 routes (5 solutions + 3 case studies + 2 hubs) present via `generateStaticParams`, no missing slugs. `solutions.ts`/`case-studies.ts` verbatim, including the D5 null-quote handling and D7's "14 jurisdictions" detail. Both P0 findings from the earlier believability audit (P0-2 hover-only aurum on the case-study link, P0-3 non-aurum selected-tab state) confirmed still fixed in the shipped code. ADR-004's baseline-exempt status for `/solutions` confirmed consistent.

### Phase 09 — Editorial: Company/Security/Blog/Legal — ✅ COMPLETE
All 10 routes present with full real content — no `«PASTE…»` markers anywhere, all 3 blog essays have complete multi-paragraph bodies, all 3 legal docs have complete numbered sections. Both switcher components (blog, legal) correctly implement the non-aurum selected-tab rule. The whitepaper CTA was resolved beyond this plan's original scope (see Phase 10 below) rather than left as the dead link the plan anticipated.

### Phase 10 — SEO/OG/sitemap/JSON-LD + whitepaper gate + believability gate — ✅ COMPLETE
`seo.ts`'s `createMetadata`/`ROUTE_SEO`/blog+legal metadata all correct and wired into `layout.tsx` plus every route. OG template, icons, sitemap (23 URLs, correctly excluding `/styleguide`), and robots.txt all match spec. `check-content.mjs` was legitimately rewritten from the plan's flat whitelist into ADR-006's three-register provenance model after a documented 132-instance false-positive wave. The whitepaper flow (ADR-005) is a real, functioning gated lead-capture form, not a stub — no dangling PDF link remains anywhere.

### Phase 11 — Perf + QA — 🟡 IN PROGRESS (gate-by-gate)
1. **Bundle** — script exists, correctly scoped, but no persisted output (Finding 3).
2. **Lighthouse** — 4 fresh JSON reports exist (`home`, `platform`, `pricing`, `customers-castellan-energy`).
3. **CLS** — fresh, positive evidence: `cls.json` shows 4/4 routes passing (0.0045–0.0088, well under the 0.1 threshold).
4. **Believability/check-content** — script exists and is wired, but no fresh output confirms a post-CountUp-fix re-run.
5. **A11y** — 6 fresh JSON reports, all literally `[]` (zero violations) — this is newer and cleaner than what the project's own handoff doc claimed, i.e. it was already re-run and passed.
6. **24-route sweep** — exactly 96 PNGs present in `design/reports/qa/`, matching the plan's expected count.
7. **D5 believability audit** — still an empty template (Finding 1 — the real blocker).
8. **Safari/iOS checklist** — filled with detailed check items but explicitly and correctly marked "DEFERRED TO USER (macOS/iOS device required)."
9. **Git state** — 22 modified + 11 untracked files, nothing committed since phase-10 (Finding 2).

### Phase 12 — Deploy — ⏸ NOT STARTED
Confirmed correctly deferred: the plan document itself states not to run this phase until the user explicitly says "deploy" / "take it live," and its precondition (phase-11 complete) isn't yet met. No deploy artifacts exist (no `vercel.json`, no security-headers block, no evidence `vercel link`/`vercel env` ran). Consistent with intended state, not a gap.

---

## Recommended next steps, in order

1. Score the 96 sweep screenshots into `design/reports/D5-final-audit.md` (the actual remaining blocker for phase-11).
2. Re-run `npm run qa:bundle` and persist its output somewhere reviewable (or accept console-only and note that explicitly in the handoff).
3. Re-run `check-content` post-CountUp-fix and capture the result.
4. Close the two Phase-05 gaps: either run a fidelity check on the proof/CTA section or explicitly waive it, and record the D2 quote-placement sign-off.
5. Update `ADR-002-gsap-isolation.md` to describe the CSS-sticky approach actually shipped for ScrollFilm.
6. Commit the phase-11 working tree once the above are closed.
7. Phase-12 (deploy) remains the user's call.
