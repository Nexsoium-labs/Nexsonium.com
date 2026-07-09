# NEXSONIUM — Session Handoff (Rule 5)

Written 2026-07-09, mid phase-00 execution. This is a memory dump for future-you, not a status summary. Read it fully before touching any file.

---

## Project & goal
- **Project:** NEXSONIUM — a billion-dollar-grade B2B AI SaaS marketing website ("Nx, the element of autonomous operations"; legal entity **Nexsonium Private Limited**). Repo: `C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE` (git initialized, branch `main`, **nothing committed yet**).
- **Goal:** Port the LOCKED Claude Design export (`export/`, 13 HTML pages + `tokens.md` v1.1 + `copy.md` v1.1 + `believability-audit-v2.md`) into a componentized, animated **Next.js 15** site that EXCEEDS the static export — premium hovers, canvas particles, a desktop-only WebGL hero shader, GSAP scroll-film, Framer Motion — while holding **Lighthouse ≥90 mobile**. `export/` is IMMUTABLE reference; every page phase screenshot-compares against baselines extracted from it.
- **Master plan (approved):** `C:\Users\BHARATH ANTONY\.claude\plans\nexsonium-billion-dollar-rippling-curry.md`. Read its **"Cross-plan integration contract"** section — it's law.

## Current state (one line)
All **13 phase plans authored + integration-audited** (in `COMPANY WEBSITE\plans\`); **phase-00 is executing right now** in a background agent — scaffold + build gate + design/ DONE and verified correct; extraction baselines + copy-v1.2 addendum still rendering; **phase-00 NOT yet committed**.

## Execution model (STANDING RULE — boss/labour)
- **Fable (me) = boss:** author/review plans, dispatch workers, review diffs, run verification, **make ALL git commits/tags**. Workers NEVER run git.
- **Sonnet 5 = default labour**; **Opus 4.8 = heavy labour** (WebGL shader, ScrollFilm, DashboardInGlass, ScenarioDemo, perf pass). Single-language specialist agents now available (`typescript-pro`, `css-pro`, `html-pro`, etc.) — route execution tasks to them where they fit (e.g. `css-pro` for globals.css/Tailwind, `typescript-pro` for strict components), still under boss/labour.
- Model IDs: `claude-sonnet-5`, `claude-opus-4-8`.
- Dispatch resilience: authors/executors must build long files INCREMENTALLY (Write header, then Edit-append) — several agents stalled mid-stream this session on single giant final writes. Keep concurrency ≤3–4, not 10.

## Files touched this session

### Plans authored (all 13 — in `COMPANY WEBSITE\plans\`)
`phase-00-foundation.md` · `phase-01-tokens-motion-core.md` · `phase-02-chrome-skeletons.md` · `phase-03-home-hero.md` · `phase-04-home-film-dashboard.md` · `phase-05-home-proof-cta.md` · `phase-06-platform.md` · `phase-07-pricing-demo.md` · `phase-08-solutions-customers.md` · `phase-09-editorial-pages.md` · `phase-10-credibility-infra.md` · `phase-11-perf-qa.md` · `phase-12-deploy.md` (deferred). Each is executor-ready (exact paths, full code, verification, boss-commit stop).

### Master plan (in `~/.claude/plans/`)
`nexsonium-billion-dollar-rippling-curry.md` — added the "Plan-review corrections", "Round 2 corrections", and the **"Cross-plan integration contract (verified 2026-07-09)"** sections.

### Plan-correctness audit — 9 cross-plan bugs FIXED IN THE PLANS (do NOT reintroduce)
1. **phase-06** 106 bare `var(--paper)` colour vars → fixed by adding a `:root` bare-alias block in **phase-01** globals.css (both `var(--paper)` and `var(--color-paper)` now valid).
2. **phase-04/01** `useLenis` import vs `useLenisInstance` export → added `export const useLenis = useLenisInstance` alias in phase-01.
3. **phase-06** `AtmosphereGlow` prop `tone` → `variant`.
4. **phase-06** `AtmosphereGlow` path `components/motion/` → `components/chrome/`.
5. **phase-00** `.env.example` `NEXT_PUBLIC_SUPABASE_URL` → `SUPABASE_URL` (server-only).
6. **phase-05** `<RevealLines lines={1}><blockquote>` (invalid) → `<Reveal>`.
7. **phase-05** `<RevealLines lines={1}><h2>…<em>italic</em>…</h2>` (invalid) → `<Reveal>`.
8. **phase-05** `GrainOverlay` import path `systems/` → `chrome/`.
9. **phase-05** `GrainOverlay opacity={…}` (prop didn't exist) → parameterized phase-01 `GrainOverlay` to accept `{ opacity?, className? }` (defaults preserve the fixed global overlay).
Plus locked the **ticker shape**: phase-02 `useTicker()` returns an OBJECT `{ currentEvent, index }` — phase-03's consumers must destructure `currentEvent` (it was written expecting a bare string; tsc will catch it).

### Locked integration contract (every phase uses these EXACT names)
- Colour vars: `var(--color-paper)` OR bare `var(--paper)` both valid. Fonts: `--font-serif`/`--font-sans`/`--font-mono`. Ease: `--ease-signature`.
- `useLenis` (=`useLenisInstance`) from `@/lib/motion/lenis`.
- `AtmosphereGlow` at `@/components/chrome/AtmosphereGlow`, prop `variant?: 'warm'|'cool'` + `drift?`. `GrainOverlay` at `@/components/chrome/GrainOverlay`, `{ opacity?, className? }`.
- Motion primitives at `@/components/motion/{Reveal,RevealLines,Stagger,CountUp,DrawSVG,Heartbeat}`. **`RevealLines` is TEXT-ONLY** (`text: string`, `as?: h1|h2|h3|p`) — NO children, NO inline `<em>`; italic/rich headlines use `Reveal`. `usePrefersReducedMotion` from `@/lib/motion/reduced-motion`; `EASE`/`DUR` from `@/lib/motion/constants`.
- Ticker at `@/components/systems/LivingTicker/` exports `TickerProvider`, `useTicker()`→`{currentEvent,index}`, `NavTicker`; phase-03 adds `HeroTicker`+`useTickerDock`.
- LOCKED slugs (in `design/linkmap.md`): blog `the-audit-is-the-product`/`why-we-bill-on-runs-not-seats`/`the-60-ceiling`; solutions `finance|healthcare|energy|logistics|insurance`; cases `castellan-energy|marren-health|arclight-logistics`; legal `privacy|terms|dpa`. 24 routes total (23 content + 404).

### phase-00 EXECUTED artifacts (verified CORRECT)
- `git init -b main` done (boss). Scaffold: `package.json` (pins exact), `tsconfig.json` (strict + noUncheckedIndexedAccess), `next.config.ts` (ignoreBuildErrors:false, eslint ignoreDuringBuilds:true phase-00-only), `postcss.config.mjs`, `eslint.config.mjs`, `src/app/{layout.tsx,page.tsx,globals.css}` (canary @theme).
- **BUILD GATE PASSED** — `npm install` + `npm run build` succeeded on the spaced path (`.next/` + `next-env.d.ts` exist); the passing build proves TS-strict passed (ignoreBuildErrors:false).
- `design/` populated: `tokens.md`/`copy.md`/`believability-audit-v2.md` (byte-identical to export, sha1-verified), `linkmap.md` (24 routes correct), `decisions/ADR-001..004.md`.
- `scripts/extract-export.mjs` + `scripts/extract-tab-bodies.mjs` authored. `.env.example` (SUPABASE_URL, my fix landed). `.gitignore` (PNG baselines NOT ignored — correct).

### phase-00 STILL PENDING (executor rendering as of handoff)
- `design/reference/<slug>/{dom.html,desktop.png,mobile.png}` — target **13 dom.html + 26 png** (was 0 at last check; Chromium install had just finished, rendering imminent).
- `design/copy-v1.2-addendum.md` — verbatim legal (privacy/terms/dpa) + blog bodies + entity block with `«REGISTERED OFFICE»`/`«CIN»` placeholders + LEDGER-DELTA + DECISION LOG.
- `README.md` (Task 12).

### Memory (in `~/.claude/projects/.../memory/`)
Created `nexsonium-website.md`; updated `MEMORY.md` (Projects) and `feedback-lean-orchestration-plan-review.md` (added plan-review error classes).

## EXACT NEXT STEP (literal)
1. Check whether the phase-00 executor finished the extraction:
   ```bash
   cd "C:/Users/BHARATH ANTONY/Documents/NEXSONIUM/COMPANY WEBSITE"
   echo "dom:$(find design/reference -name dom.html | wc -l)/13 png:$(find design/reference -name '*.png' | wc -l)/26 addendum:$([ -f design/copy-v1.2-addendum.md ] && echo yes || echo no)"
   ```
2. **If extraction did NOT finish** (executor stalled — it stalled a few times this session): run it yourself (boss verification action, scripts already exist):
   ```bash
   cd "C:/Users/BHARATH ANTONY/Documents/NEXSONIUM/COMPANY WEBSITE"
   npm run extract          # → 13 dom.html + 26 png
   npm run extract:bodies   # → design/reference/{legal,blog-post}/*.txt
   ```
   Then author `design/copy-v1.2-addendum.md` per `plans/phase-00-foundation.md` Task 11 (PASTE the verbatim `.txt` bodies; keep `«…»` placeholders; fill LEDGER-DELTA + DECISION LOG). R2-2/R2-3 pre-analysis expects all 3 blog + all 3 legal bodies EXTRACT VERBATIM (no authoring).
3. **Boss verify** exit criteria: `npm run build` green; `dom.html:13 png:26`; addendum + linkmap + 4 ADRs present.
4. **Boss commit** phase-00 (workers never git):
   ```bash
   git add -A && git status   # confirm design/reference/*.png ARE staged; node_modules/.next NOT
   git commit -m "Phase-00: foundation — repo, Next 15 scaffold, design baseline"
   ```
   (End commit messages with the Co-Authored-By trailer.)
5. **Then execute phase-01** per `plans/phase-01-tokens-motion-core.md` (tokens @theme + fonts + motion primitives + /styleguide). Dispatch labour (Sonnet, or `css-pro` for globals.css). Verify build + font-fidelity screenshot, boss commit.
6. Continue phases 02→11 in order (06–09 depend only on 02, parallelizable). phase-12 (Vercel deploy) is DEFERRED until user says "go live".

## Risks / open items
- **Extraction stall:** the phase-00 executor showed 0 captures across 3 checks (was the slow Chromium install; process was alive). If a fresh check still shows 0 and no live node process, complete extraction manually per step 2.
- **Content to supply before go-live (NOT build blockers):** real registered-office address + CIN for the legal entity block; a backing asset for Security's `/whitepaper.pdf` CTA (phase-09 flagged it; phase-10 link-crawl enforces it); several strings flagged `v1.2-addendum-pending` across pages (platform H2s, /solutions index copy, company founder/investor, customers/blog index copy) — promote to copy.md addendum; phase-10 patches 6 NUMBERS-LEDGER gaps into copy.md (SOC-2 "2", ISO-27001, 2022, 2026, 284.07, 39).
- **User checkpoints that need the user:** (a) **phase-03 hero screenshots** — present 1440px + 375px for sign-off ("first viewport where best-in-the-world gets tested"); (b) **phase-07 Supabase credentials** (live `demo_requests` + insert-only RLS).

## User preferences observed (this session)
- Reviews line-by-line across rounds; catches internal contradictions, missing content sources, shell-syntax errors (PowerShell curly-string escaping), inexact commands. Welcomes and expects rigorous plan review.
- Wants correctness verified, not assumed ("check the plans/foundation are correct"). Wants the boss/labour split honored (Fable orders/reviews/commits; Sonnet/Opus do labour).
- Windows, PowerShell primary; repo path CONTAINS A SPACE ("COMPANY WEBSITE") — always double-quote paths.
```
