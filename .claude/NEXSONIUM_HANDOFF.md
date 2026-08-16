# NEXSONIUM — Session Handoff (Rule 5)

Updated mid-**phase-11 (perf + QA)**. Phase-10 committed (`9bb5ea4`); **phase-11 is IN PROGRESS and UNCOMMITTED — all fixes are on disk, `next build` is green, most gates verified.** Memory dump for future-you — read fully.

---

## Project & goal
- **NEXSONIUM** — billion-dollar-grade B2B AI SaaS marketing site. Repo: `C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE` (git, branch `main`).
- Master plan: `C:\Users\BHARATH ANTONY\.claude\plans\nexsonium-billion-dollar-rippling-curry.md`. Phase plans in `plans/phase-00..12.md`.
- Phases 00–10 committed. **Phase-11 = final QA before deploy (phase-12, deferred to user).**

## Commits
`9bb5ea4` = phase-10 (last commit). **Phase-11 is NOT committed yet** — everything below is uncommitted working-tree changes.

## PHASE-11 GATE STATUS (7 gates from plans/phase-11-perf-qa.md)
1. **Bundle** ✅ PASS — Home 163.9 KB gz first-load; gsap 0 in first-load (ADR-002), three/R3F 0 in first-load (ADR-001). `npm run qa:bundle`.
2. **Lighthouse mobile ≥90** ✅ PASS (re-verified) — `/` 91, `/platform` 99, `/pricing` 95, `/customers/castellan-energy` 97 (all ≥90 perf AND a11y). `npm run qa:lighthouse && npm run qa:lh-gate`.
3. **CLS <0.1** ✅ FIXED — Home was **1.14 desktop / 0.11 mobile** (a REAL bug, wheel-scroll-confirmed 1.9); now **0.008 / 0.0016**. `npm run qa:cls`.
4. **check-content believability** ✅ re-verified PASS after the CountUp change (52/52 claims, 0 straight quotes).
5. **axe/keyboard** ⏳ **fixes APPLIED + BUILT, but a11y NOT re-run yet** (this is the EXACT next step). Two real fails were found and fixed (below).
6. **24-route sweep** ⧗ NOT run — `npm run qa:sweep` (96 PNGs + zero-console-error gate). MEMORY-HEAVY.
7. **D5 believability audit** ⧗ NOT done — `design/reports/D5-final-audit.md` template exists in the plan; delegate to a Sonnet worker to view the 96 sweep PNGs + fill/rank.
- **Safari/iOS (Task 8)** ⏸ DEFERRED TO USER — Windows env can't run Safari/iOS. Checklist authored at `design/reports/safari-ios-checklist.md` (marked deferred).

## FIXES ON DISK (uncommitted) — what changed and why
**Setup (boss):** installed QA devdeps (`@axe-core/playwright`, `axe-core`, `@next/bundle-analyzer`, `lighthouse` → package-lock changed); added `qa:*` + `qa:faint` scripts to `package.json`; wrapped `next.config.ts` with bundle-analyzer (ANALYZE-gated); phase-11 `.gitignore` block (lighthouse/a11y JSON + cls.json; `design/reports/qa/` whole tree already ignored).
**QA harness scripts (all NEW, verbatim from the plan):** `scripts/_qa-helpers.mjs`, `lighthouse-mobile.mjs` (+ boss EPERM-tolerance fix — see gotcha), `lh-gate.mjs`, `bundle-gate.mjs`, `cls-trace.mjs`, `a11y-audit.mjs`, `qa-sweep.mjs`.
**PERF fixes (Lighthouse — Home 86→95+, castellan 72→97+):** `globals.css` `.reveal-immediate` (opacity:1 so LCP paints at FCP, transform-only slide, reduced-motion fallback); `Reveal.tsx` `immediate` prop; `Hero.tsx`/`CaseHeader.tsx`/`PricingHero.tsx` above-fold LCP text → immediate; `CountUp.tsx` writes rAF frames to a child DOM ref instead of setState (~84 renders→2, killed castellan TBT). data-count/final/reduced-motion/SSR all preserved.
**CLS fix (Home 1.14→0.008):** `scroll-film-gsap.ts` removed `pin:stage`+`pinSpacing:false`, now GSAP scrub-only; `ScrollFilm.tsx` root `height:400vh` + stage `position:sticky;top:0` (CSS holds the stage — zero-CLS); `HeroTicker.tsx` wraps AnimatePresence in `minHeight:88` (ticker dock-unmount was collapsing the hero — mobile shift).
**A11y token split (WCAG color-contrast — ADR-007, user-directed):** `--paper-faint` #56544D failed 2.65:1. Split in `globals.css` into `--color-faint-text` = **#88827A** (compliant ~4.87–5.29:1, worker upgraded from the suggested #807D75 which failed the composited card fill) for text + `--color-paper-faint-decorative` #56544D for aria-hidden decorative marks. `text-paper-faint` now resolves compliant → 44 components auto-fixed. Inline `PAPER_FAINT` consts split in `ScrollFilm.tsx`/`DashboardInGlass.tsx` (glyph markers → aria-hidden decorative). `PricingTierCard.tsx` dash → decorative class. `og-template.tsx`/`Hero.tsx` tile text → #88827A. New static gate `scripts/faint-decorative-gate.mjs` + `qa:faint` (PASS, self-tested). `design/tokens.md` v1.2 + `design/decisions/ADR-007-token-a11y-amendment.md`.
**A11y focus-ring fix (boss):** `IntegrationsGrid.tsx` — removed inline `outline:"none"` from the `.nx-conn` connector tiles so the global aurum `:focus-visible` ring shows (they were the early tab stops on /platform with no focus indicator → axe custom firstFocusRing check failed).

## ⚠️ GOTCHAS (cost real time — reuse)
- **MEMORY PRESSURE is the #1 hazard.** Machine ~2.1–3.2 GB free of 15.6 (rest = user's Docker/WSL `vmmemWSL` 864MB, Edge webview 461MB, etc.). **Two Opus workers STALLED** running Chrome-based gates under <2.3 GB free — I had to `TaskStop` one (its fix was already done+correct). RULES: run ONE heavy thing at a time; do NOT run a parallel Opus worker while running Chrome gates; the **sweep (96 screenshots) is the heaviest** — kill leaked chromium + confirm ≥~3 GB free first, and **ask the user to free RAM (close WSL/Docker + Edge webview) if it stalls.** Lighthouse noise: a transient swap tanked `/platform` to 86 then it recovered to 99 — use **`/platform` as the control**: if the untouched control drops, it's memory noise, re-run.
- **Lighthouse runner EPERM (fixed, keep):** `lighthouse-mobile.mjs` now tolerates a benign Windows chrome-launcher `rmSync` EPERM crash that fires AFTER the report is written (checks the JSON parses with a perf category, else re-throws). Don't "fix" it away.
- **Masked exit code:** `npm run X > log 2>&1; echo exit $?` reports the ECHO's exit (0), not X's. Grep the gate's own PASS/FAIL line or use a `REAL_EXIT=$?` written INTO the log.
- **Kill servers via `taskkill //F //T //PID <pid>`** — Windows `server.kill()`/Ctrl-C orphans the `next start` grandchild; a stale server serves the OLD build → false gate readings. Always confirm the port is free before rebuilding.
- **reduced-motion capture** (`newContext({reducedMotion:"reduce"})`) settles CountUps AND disables the WebGL shader (no headless peg) — the standard QA capture technique.

## EXACT NEXT STEPS (resume here)
1. **Start server:** `npx next start -p 3000` (background), poll `curl localhost:3000/` → 200.
2. **Re-run a11y:** `npm run qa:a11y`. EXPECT: 0 serious/critical (color-contrast fixed by #88827A), and the `/platform` focus-ring now found (aurum on `.nx-conn`). If a residual serious/critical appears, fix minimally + re-run. (Moderate/minor warnings heading-order/landmark-one-main/region are NON-blocking — the gate only hard-fails on serious/critical + structural; log them for polish, don't block.)
3. **Run the sweep:** kill leaked chromium + check free RAM (≥~3 GB; ask user to free if not) → `npm run qa:sweep`. Triage any console error (fix root cause, never whitelist). Confirm 96 PNGs in `design/reports/qa/`.
4. **D5 audit:** delegate to a Sonnet worker — view the 96 sweep PNGs, fill `design/reports/D5-final-audit.md` (template in plan Task 7), rank P0/P1/P2, confirm the 4 audit-v2 P0s held. Fix P0s.
5. **DELETE temp probes before commit:** `scripts/_cls-why.mjs`, `scripts/_focus-why.mjs`, `_clsfix-shot-tmp.mjs` (repo root). (design/reports/qa/*.png are gitignored.)
6. **Boss commit phase-11:** `git add -A`; verify `git status` (QA scripts + the .md reports staged; qa/*.png + lighthouse/a11y JSON NOT staged; temp probes deleted); commit (message per plan Task 10). **Co-author line: `Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>`** (NOT the plan's Fable line).
7. Update this handoff + memory `nexsonium-website.md`. Then **phase-12 (deploy) is DEFERRED to the user's "go live".**

## Execution model + user prefs
Boss/labour: Fable = boss (review/verify/**commit**), Sonnet default, Opus for high-blast-radius (perf/CLS/believability). Workers NEVER git. User reviews line-by-line, owns locked-design decisions (approved the token split, whitepaper gating, believability model — ask, don't guess on locked design/tokens). Windows+PowerShell; repo path HAS A SPACE — double-quote. Recurring code adaptations: `motion.*`→`m.*` (but DashboardInGlass imports `motion` directly and works — leave it), `EASE as const`, `noUncheckedIndexedAccess` → `!`.

## Deferred — needs the USER
Safari/iOS device pass; live Supabase creds (then apply migrations 0001→0002); real whitepaper PDF (post-launch, ADR-005); real registered-office/CIN; the `12,400` Sovereign-Re copy↔site drift (KEPT copy-only per user default — documented in copy.md `claims-not-surfaced`); phase-12 Vercel deploy.
