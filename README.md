# NEXSONIUM — Company Website

Marketing site for Nexsonium ("Ink & Aurum", the element of autonomous operations).
Next.js 15 App Router · TypeScript strict · Tailwind v4 (CSS-first) · Framer Motion +
GSAP + Lenis + R3F (progressive) · Supabase (leads, phase-07). Built by porting a locked
Claude Design export into a componentized, animated app that exceeds the static baseline
while holding Lighthouse ≥ 90 mobile.

## Commands (run from the repo root — the folder name contains a space)
```powershell
npm install
npm run dev          # dev server on http://localhost:3000
npm run build        # production build (must stay green every phase)
npm run typecheck    # tsc --noEmit, strict
npm run lint         # eslint (next/core-web-vitals + next/typescript)
npm run extract      # re-capture design/reference baselines (13 DOMs + 26 PNGs)
npm run extract:bodies  # re-capture tab-switcher bodies (blog + legal)
```

## Design law (read before changing any UI)
- `design/tokens.md` — v1.1 tokens (colors, type, motion). Aurum = max ONE per viewport.
- `design/copy.md` + `design/copy-v1.2-addendum.md` — verbatim copy + NUMBERS LEDGER
  (single source of truth; no rendered number may live outside the ledger).
- `design/linkmap.md` — canonical registry of all 24 routes.
- `design/believability-audit-v2.md` — four binding P0 accent-discipline fixes.
- `design/decisions/ADR-00{1..4}.md` — R3F scope, GSAP isolation, footer clocks cut,
  /solutions index baseline-exempt.
- `design/reference/<slug>/` — locked baselines each page phase diffs against.
- `plans/phase-0X-*.md` — the executable build plans, run in order.

## Immutable
`export/` is the locked design origin — never edit it.
