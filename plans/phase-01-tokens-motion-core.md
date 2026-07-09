# NEXSONIUM — Phase 01: Design Tokens + Motion Core — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. Workers implement and verify each task; workers **never run `git`** — the boss reviews the full phase diff and makes one commit at the end (Task 19).

**Goal:** Stand up the entire visual and motion foundation for the NEXSONIUM site — every color/type/spacing/radius token from `tokens.md` v1.1 wired into a Tailwind v4 `@theme`, the three locked fonts loaded via `next/font/google`, the one-ease/three-duration motion constants system, Lenis (own rAF) + reduced-motion plumbing, the seven motion primitives that every later phase composes (`Reveal`, `RevealLines`, `Stagger`, `CountUp`, `DrawSVG`/`DrawGroup`, `Heartbeat`), the two ambient chrome layers (`GrainOverlay`, `AtmosphereGlow`), root layout wiring, `design/motion-map.md`, and a dev-only `/styleguide` canary page that proves every token and primitive renders correctly — so every later phase (02–11) builds on tokens and primitives that already exist, are typed, and are visually verified.

**Architecture:** Tailwind v4's CSS-first `@theme` (no `tailwind.config.ts`) is the single source of truth for design tokens, generated directly from `tokens.md` §1–§5 with inline comments citing the section they implement. `next/font/google` replaces the export's Base64 font embeds and feeds its CSS variables into `@theme inline` (build-time-unresolvable runtime vars). Motion follows the master plan's hard engine split: **CSS** owns infinite loops (`Heartbeat`, `AtmosphereGlow` drift) and hover micro-interactions (`hairline-card`); **Framer Motion** (`motion` package, `LazyMotion` + `m.*` only, enforced via `strict`) owns entries/springs/viewport reveals; **Lenis** runs on its own `autoRaf` loop and imports **zero gsap** (ADR-002 — gsap is confined to the phase-04 ScrollFilm chunk, which does not exist yet). Every primitive reads timing from one constants module and is reduced-motion-aware via a standalone `usePrefersReducedMotion` hook (not Motion's built-in one, because CSS/canvas/GSAP code in later phases needs the same signal outside the Motion component tree).

**Tech Stack:** Next.js 15 App Router · TypeScript strict · Tailwind v4 (`@theme`, `@utility`, CSS-only, no config file) · `motion` (LazyMotion `domAnimation`, `m.*` components) · `lenis` (own `autoRaf`) · `next/font/google` (Instrument Serif, Instrument Sans, IBM Plex Mono).

---

## Assumptions carried from phase-00 (do not re-verify, but flag to boss if any is false)

- Repo root is `C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE`, already a git repo with a working Next.js 15 + TypeScript strict + Tailwind v4 scaffold (`next build` was proven green in phase-00 on this Windows path-with-spaces).
- `tsconfig.json` has the standard `create-next-app` `src/` alias: `"@/*": ["./src/*"]`. If it is missing, add it before Task 2 and note the deviation to the boss.
- `design/` exists with `tokens.md`, `copy.md`, ADRs, and `design/reference/home/desktop.png` (a 1440px Playwright baseline captured from `export/Nexsonium - Home.html`) from phase-00's `extract-export.mjs` run.
- Tailwind v4's PostCSS plugin (`@tailwindcss/postcss`) is already wired in `postcss.config.mjs`/`next.config.ts` from phase-00 — this phase only edits `src/app/globals.css`, no build config.
- `package.json` already has standard scripts: `dev`, `build`, `start`, `lint`.

All PowerShell commands below assume the working directory is already the repo root. If not:

```powershell
Set-Location "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
```

## File manifest (this phase creates or modifies)

| File | Action | Task |
|---|---|---|
| `package.json` / `package-lock.json` | modify (deps) | 1 |
| `src/lib/fonts.ts` | create | 2 |
| `src/app/globals.css` | create/overwrite | 3 |
| `src/lib/motion/constants.ts` | create | 4 |
| `src/lib/motion/reduced-motion.ts` | create | 5 |
| `src/lib/motion/lenis.tsx` | create | 6 |
| `src/components/motion/Reveal.tsx` | create | 7 |
| `src/components/motion/RevealLines.tsx` | create | 8 |
| `src/components/motion/Stagger.tsx` | create | 9 |
| `src/components/motion/CountUp.tsx` | create | 10 |
| `src/components/motion/DrawSVG.tsx` | create | 11 |
| `src/components/motion/Heartbeat.tsx` | create | 12 |
| `src/components/chrome/GrainOverlay.tsx` | create | 13 |
| `src/components/chrome/AtmosphereGlow.tsx` | create | 14 |
| `src/app/layout.tsx` | modify | 15 |
| `design/motion-map.md` | create | 16 |
| `src/app/styleguide/page.tsx` | create | 17 |
| — (verification only) | — | 18 |
| — (boss commit) | — | 19 |

---

### Task 1: Install phase-01 dependencies

**Files:**
- Modify: `package.json`, `package-lock.json` (npm-managed, no manual edits)

- [ ] **Step 1: Install `motion` and `lenis`**

```powershell
Set-Location "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
npm install motion lenis
```

Expected: both packages appear under `dependencies` in `package.json`; no peer-dependency errors. Neither package has native/binary bindings, so the Windows path-with-spaces risk that phase-00 verified for `lightningcss` does not apply here.

- [ ] **Step 2: Verify install**

```powershell
npm ls motion lenis
```

Expected: both print a resolved version with no `UNMET DEPENDENCY` / `invalid` warnings.

---

### Task 2: `src/lib/fonts.ts` — next/font/google

**Files:**
- Create: `src/lib/fonts.ts`

- [ ] **Step 1: Write the font loaders**

```ts
// src/lib/fonts.ts
//
// tokens.md §2 — the three locked type families, loaded via next/font/google
// so the shipped site never depends on the export's Base64-embedded fonts.
// display: "swap" avoids invisible text during load (FOIT). Each font's
// `variable` becomes a CSS custom property set on <html> in layout.tsx
// (Task 15), which globals.css then wires into the Tailwind @theme via
// `@theme inline` (Task 3).

import { IBM_Plex_Mono, Instrument_Sans, Instrument_Serif } from "next/font/google";

export const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-instrument-serif",
});

export const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
  variable: "--font-instrument-sans",
});

export const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
  variable: "--font-ibm-plex-mono",
});
```

- [ ] **Step 2: Typecheck**

```powershell
npx tsc --noEmit
```

Expected: no errors referencing `src/lib/fonts.ts`. (The file isn't imported anywhere yet — Task 15 wires it — so this only proves the file itself is syntactically and structurally valid.)

---

### Task 3: `src/app/globals.css` — the full `@theme` + utilities

**Files:**
- Create/overwrite: `src/app/globals.css` (phase-00 scaffold ships a stub with just `@import "tailwindcss";` — replace it entirely with the content below)

This is the single source of truth for every token in `tokens.md` §1–§5 plus §8 refinements that are chrome-level (focus ring, elevation tiers, metric gradient, measure). Section rhythm (§3) is the one spacing rule that needs a custom utility — every other spacing value in tokens.md (4·8·12·16·24·32·48·64·96·140·200) is already a multiple of Tailwind v4's default 4px `--spacing` base unit, so `p-1`…`p-6`…`p-24`…`p-35`(140px)…`p-50`(200px) work natively with zero extra tokens.

- [ ] **Step 1: Write the complete stylesheet**

```css
/* src/app/globals.css */
@import "tailwindcss";

/*
 * NEXSONIUM — Ink & Aurum design tokens (tokens.md v1.1, locked 2026-07-08).
 * This file is the single source of truth for the Tailwind v4 theme layer.
 * Components must reference these tokens (bg-ink-0, text-paper, border-hairline,
 * text-display-xl, etc.) — never hardcode a hex/rgba value in a component.
 */

@theme {
  /* === Color — Ink (surfaces), tokens.md §1 === */
  --color-ink-0: #070709;
  --color-ink-1: #0c0c10;
  --color-ink-2: #131318;
  --color-hairline: rgba(232, 226, 214, 0.08);
  --color-hairline-strong: rgba(232, 226, 214, 0.14);
  /* Elevation-tier hairlines, tokens.md §4: resting reuses --color-hairline
     (0.08). These two are distinct from hairline-strong (0.14, reserved for
     logo chrome per §8.1) — they drive .hairline-card's hover/active states. */
  --color-hairline-elevated: rgba(232, 226, 214, 0.16); /* hover */
  --color-hairline-active: rgba(232, 226, 214, 0.24); /* active section */

  /* === Color — Paper (light section + text), tokens.md §1 === */
  --color-paper: #e9e4d8;
  --color-paper-dim: #8d8a80;
  --color-paper-faint: #56544d;
  --color-ink-on-paper: #0c0c10;

  /* === Color — Aurum (accent, max ONE appearance per viewport), tokens.md §1 === */
  --color-aurum: #c9a961; /* oklch(0.74 0.08 90) per tokens.md; hex kept as the
                              source of truth for exact reproducibility */
  --color-aurum-deep: #9c7c3c;
  --color-aurum-glow: rgba(201, 169, 97, 0.1);

  /* === Color — Signal (live-state only), tokens.md §1 === */
  --color-signal: #46c288;

  /* === Type — scale, tokens.md §2 (desktop, clamps to mobile) === */
  --text-display-xl: clamp(3.5rem, 7vw, 5.75rem); /* 56px -> 92px */
  --text-display-xl--line-height: 1.02;
  --text-display-xl--letter-spacing: -0.02em;

  --text-display: clamp(2.5rem, 5vw, 4rem); /* 40px -> 64px */
  --text-display--line-height: 1.06;
  --text-display--letter-spacing: -0.015em;

  --text-h2: clamp(2rem, 4vw, 2.875rem); /* 32px -> 46px */
  --text-h2--line-height: 1.1;
  --text-h2--letter-spacing: -0.01em;

  --text-h3: 1.625rem; /* 26px */
  --text-h3--line-height: 1.25;
  --text-h3--letter-spacing: 0em;

  --text-body-lg: 1.1875rem; /* 19px */
  --text-body-lg--line-height: 1.6;
  --text-body-lg--letter-spacing: 0em;

  --text-body: 1rem; /* 16px */
  --text-body--line-height: 1.6;
  --text-body--letter-spacing: 0em;

  --text-small: 0.875rem; /* 14px */
  --text-small--line-height: 1.5;
  --text-small--letter-spacing: 0em;

  --text-mono-label: 0.6875rem; /* 11px */
  --text-mono-label--line-height: 1.4;
  --text-mono-label--letter-spacing: 0.2em;

  --text-mono-data: 0.8125rem; /* 13px */
  --text-mono-data--line-height: 1.5;
  --text-mono-data--letter-spacing: 0em;

  --text-metric: clamp(3rem, 5vw, 4.25rem); /* 48px -> 68px */
  --text-metric--line-height: 1;
  --text-metric--letter-spacing: -0.02em;

  /* === Spacing — section rhythm only, tokens.md §3 === */
  /* Every other spacing value (4·8·12·16·24·32·48·64·96·140·200) is a
     multiple of Tailwind v4's default 4px base unit and already works
     natively (p-1=4px ... p-24=96px ... p-35=140px ... p-50=200px). Section
     rhythm needs a token because it RESPONSIVELY swaps 140<->96 — that swap
     has no native Tailwind mechanism, hence the .section-y utility below. */
  --spacing-section-desktop: 8.75rem; /* 140px */
  --spacing-section-mobile: 6rem; /* 96px */

  /* === Container, tokens.md §3 (max-width 1200; gutter = px-8, native 32px) === */
  --container-page: 75rem; /* 1200px */

  /* === Radius, tokens.md §4 (default 0 = Tailwind's built-in rounded-none) === */
  --radius-1: 2px; /* buttons, inputs only */

  /* === Motion, tokens.md §6 — the one ease, three durations === */
  --ease-signature: cubic-bezier(0.16, 1, 0.3, 1);
  --duration-micro: 160ms;
  --duration-standard: 420ms;
  --duration-cinematic: 800ms;
}

/*
 * next/font/google (src/lib/fonts.ts) sets CSS variables on <html> at
 * runtime (layout.tsx, Task 15). @theme inline is required — not plain
 * @theme — because these values don't exist at Tailwind's build-time CSS
 * analysis, only in the browser.
 */
@theme inline {
  --font-serif: var(--font-instrument-serif), ui-serif, Georgia, serif;
  --font-sans: var(--font-instrument-sans), ui-sans-serif, system-ui, sans-serif;
  --font-mono: var(--font-ibm-plex-mono), ui-monospace, "SFMono-Regular", Menlo, monospace;
}

/*
 * Canonical design-token aliases (tokens.md uses BARE names: ink-0, paper,
 * aurum…). Tailwind v4 @theme emits colors under a required `--color-` prefix,
 * so `var(--color-paper)` is the generated name. We ALSO expose each token
 * under its bare canonical name here so inline `style={{ color: 'var(--paper)' }}`
 * resolves everywhere (e.g. phase-06's inline-styled component tree uses the
 * bare form). Both `var(--paper)` and `var(--color-paper)` are valid; the
 * Tailwind utility classes (bg-paper, text-aurum) remain the primary interface.
 * These aliases must come AFTER @theme so the --color-* values are defined.
 */
:root {
  --ink-0: var(--color-ink-0);
  --ink-1: var(--color-ink-1);
  --ink-2: var(--color-ink-2);
  --hairline: var(--color-hairline);
  --hairline-strong: var(--color-hairline-strong);
  --hairline-elevated: var(--color-hairline-elevated);
  --hairline-active: var(--color-hairline-active);
  --paper: var(--color-paper);
  --paper-dim: var(--color-paper-dim);
  --paper-faint: var(--color-paper-faint);
  --ink-on-paper: var(--color-ink-on-paper);
  --aurum: var(--color-aurum);
  --aurum-deep: var(--color-aurum-deep);
  --aurum-glow: var(--color-aurum-glow);
  --signal: var(--color-signal);
}

@layer base {
  * {
    border-color: var(--color-hairline);
  }

  html {
    color-scheme: dark;
  }

  body {
    background-color: var(--color-ink-0);
    color: var(--color-paper);
  }

  /* tokens.md §8.3 — 1px aurum ring, 2px offset, on every interactive
     element. .on-paper sections swap to aurum-deep. */
  :focus-visible {
    outline: 1px solid var(--color-aurum);
    outline-offset: 2px;
  }

  .on-paper :focus-visible,
  .on-paper:focus-visible {
    outline-color: var(--color-aurum-deep);
  }
}

/* tokens.md §2 — mono labels: 11px, uppercase, +0.2em tracking, always mono. */
@utility mono-label {
  font-family: var(--font-mono);
  font-size: var(--text-mono-label);
  line-height: var(--text-mono-label--line-height);
  letter-spacing: var(--text-mono-label--letter-spacing);
  text-transform: uppercase;
}

/* tokens.md §8.4 — platinum vertical gradient; stops END at 65% alpha
   (never 60% or lower — banding). #E9E4D8 == rgb(233,228,216), so the
   second stop is literally "paper at 65% alpha". */
@utility metric-gradient {
  background-image: linear-gradient(
    to bottom,
    #e9e4d8 20%,
    rgba(233, 228, 216, 0.65) 100%
  );
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
}

/* tokens.md §4 — elevation tiers: resting 0.08 -> hover 0.16 -> active 0.24.
   [data-active="true"] is the hook for a JS-driven "currently selected"
   state (e.g. a tab or switcher); :hover covers the pointer case. */
@utility hairline-card {
  border: 1px solid var(--color-hairline);
  transition: border-color var(--duration-standard) var(--ease-signature);

  &:hover {
    border-color: var(--color-hairline-elevated);
  }

  &[data-active="true"] {
    border-color: var(--color-hairline-active);
  }
}

/* tokens.md §8.5 — body text measure, max 620px in full-width sections. */
@utility measure {
  max-width: 38.75rem; /* 620px */
}

/* tokens.md §3 — section rhythm: 140 desktop / 96 mobile, mobile-first. */
@utility section-y {
  padding-block: var(--spacing-section-mobile);

  @media (min-width: 48rem) {
    padding-block: var(--spacing-section-desktop);
  }
}

@layer utilities {
  /* Heartbeat.tsx (Task 12) — pure CSS per the motion-engine split
     (CSS owns infinite loops). tokens.md §6: signal pulse crosses
     left -> right, 6s linear infinite. */
  .heartbeat-track {
    position: relative;
    width: 100%;
    height: 1px;
    background-color: var(--color-hairline);
  }

  .heartbeat-dot {
    position: absolute;
    top: 50%;
    left: 0;
    width: 6px;
    height: 6px;
    border-radius: 9999px;
    background-color: var(--color-signal);
    transform: translate(-50%, -50%);
    animation: heartbeat-cross 6s linear infinite;
  }

  @keyframes heartbeat-cross {
    0% {
      left: 0%;
    }
    100% {
      left: 100%;
    }
  }

  /* AtmosphereGlow.tsx (Task 14) drift — transform-only, 60-90s range
     (75s chosen as the midpoint), per tokens.md §5/§8.2. */
  .atmosphere-drift {
    animation: atmosphere-drift 75s var(--ease-signature) infinite;
  }

  @keyframes atmosphere-drift {
    0%,
    100% {
      transform: translate3d(0, 0, 0);
    }
    50% {
      transform: translate3d(2%, -3%, 0);
    }
  }
}

/* tokens.md §6 — reduced motion: loops disabled. Component-level JS gating
   (usePrefersReducedMotion) covers Framer Motion primitives; this is the
   CSS-level fallback for the two pure-CSS infinite loops, per the
   framer-motion skill's "always include a CSS fallback" guidance. */
@media (prefers-reduced-motion: reduce) {
  .heartbeat-dot {
    animation: none;
    left: 50%;
  }

  .atmosphere-drift {
    animation: none;
  }
}
```

- [ ] **Step 2: Confirm Tailwind compiles the theme**

```powershell
npx tailwindcss -i src/app/globals.css -o .tmp-theme-check.css --content "./src/**/*.{ts,tsx}"
```

Expected: exits 0, produces `.tmp-theme-check.css` containing generated rules like `.bg-ink-0`, `.text-display-xl`, `.mono-label`, `.hairline-card`, `.section-y`. Delete the temp file after checking:

```powershell
Remove-Item .tmp-theme-check.css
```

(A full `npm run build` re-verifies this in Task 18 once real usages exist across the app — this step is just an early syntax/theme-compile sanity check.)

---

### Task 4: `src/lib/motion/constants.ts`

**Files:**
- Create: `src/lib/motion/constants.ts`

- [ ] **Step 1: Write the constants**

```ts
// src/lib/motion/constants.ts
//
// tokens.md §6 — the ONE motion source of truth. Every primitive in
// src/components/motion/ and every future motion consumer imports timing
// from here; nothing hardcodes an ease curve or duration a second time.

/** The only ease curve on the site (tokens.md §6). */
export const EASE = [0.16, 1, 0.3, 1] as const;

/** Same curve, as a CSS string, for non-Framer-Motion (pure CSS / canvas) use. */
export const EASE_CSS = "cubic-bezier(0.16, 1, 0.3, 1)";

/** Durations in seconds (Framer Motion's `transition.duration` unit). */
export const DUR = {
  micro: 0.16, // 160ms — hover, focus
  standard: 0.42, // 420ms — state changes
  cinematic: 0.8, // 800ms — reveals
} as const;

/** Reveal.tsx: translateY start offset, in px (tokens.md §6). */
export const REVEAL_Y = 24;

/** RevealLines.tsx: per-line stagger, in seconds (80ms, tokens.md §6). */
export const LINE_STAGGER = 0.08;

/** DrawSVG.tsx: per-path stagger, in seconds (80ms, per this phase's spec). */
export const DRAW_STAGGER = 0.08;

/** Stagger.tsx: per-sibling stagger, in seconds (70ms, tokens.md §6). */
export const SIBLING_STAGGER = 0.07;

/** Stagger.tsx: cap sibling chains at 5 — 6th+ siblings share the 5th's delay. */
export const STAGGER_CAP = 5;

/** CountUp.tsx: total count-up duration, in milliseconds (tokens.md §6). */
export const COUNT_MS = 1400;
```

- [ ] **Step 2: Typecheck**

```powershell
npx tsc --noEmit
```

Expected: no errors.

---

### Task 5: `src/lib/motion/reduced-motion.ts`

**Files:**
- Create: `src/lib/motion/reduced-motion.ts`

- [ ] **Step 1: Write the hook**

```ts
// src/lib/motion/reduced-motion.ts
//
// A standalone prefers-reduced-motion hook, deliberately separate from
// Framer Motion's built-in useReducedMotion. Non-Motion systems in later
// phases (canvas ParticleField, the WebGL InkFluidLayer, GSAP ScrollFilm,
// Lenis itself) need the same signal outside the Motion component tree,
// so this hook has zero dependency on the `motion` package.

"use client";

import { useEffect, useState } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mediaQueryList = window.matchMedia(QUERY);
    setReduced(mediaQueryList.matches);

    const listener = (event: MediaQueryListEvent) => setReduced(event.matches);
    mediaQueryList.addEventListener("change", listener);
    return () => mediaQueryList.removeEventListener("change", listener);
  }, []);

  return reduced;
}
```

- [ ] **Step 2: Typecheck**

```powershell
npx tsc --noEmit
```

Expected: no errors.

---

### Task 6: `src/lib/motion/lenis.tsx`

**Files:**
- Create: `src/lib/motion/lenis.tsx`

- [ ] **Step 1: Write the Lenis provider**

```tsx
// src/lib/motion/lenis.tsx
//
// ADR-002 (master plan): Lenis runs on its OWN rAF (`autoRaf: true`) and
// this file imports ZERO gsap. gsap + ScrollTrigger are confined entirely
// to the phase-04 ScrollFilm dynamic chunk, which will subscribe with
// `lenis.on('scroll', ScrollTrigger.update)` and tear itself down on
// unmount — that chunk does not exist yet. Do not import gsap here or
// anywhere in the shared bundle; phase-11's bundle gate checks for this.

"use client";

import Lenis from "lenis";
import { usePathname } from "next/navigation";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePrefersReducedMotion } from "./reduced-motion";

const LenisContext = createContext<Lenis | null>(null);

/** Read the live Lenis instance (e.g. for phase-04's ScrollTrigger wiring). */
export function useLenisInstance(): Lenis | null {
  return useContext(LenisContext);
}

/**
 * Canonical alias. Phase-04's ScrollFilm imports `useLenis`; keep both names
 * exported so consumers can use either. Do NOT remove — phase-04 depends on it.
 */
export const useLenis = useLenisInstance;

interface LenisProviderProps {
  children: ReactNode;
}

export function LenisProvider({ children }: LenisProviderProps) {
  const [lenis, setLenis] = useState<Lenis | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const pathname = usePathname();
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (reducedMotion) {
      // Reduced motion: let native scroll take over entirely, no Lenis
      // instance at all.
      return;
    }

    const instance = new Lenis({
      autoRaf: true,
      duration: 1.2,
      easing: (t: number) => 1 - Math.pow(1 - t, 3),
      smoothWheel: true,
    });

    lenisRef.current = instance;
    setLenis(instance);

    return () => {
      instance.destroy();
      lenisRef.current = null;
      setLenis(null);
    };
  }, [reducedMotion]);

  // Scroll to top on route change (App Router does not do this for
  // Lenis-smoothed scroll automatically).
  useEffect(() => {
    lenisRef.current?.scrollTo(0, { immediate: true });
  }, [pathname]);

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>;
}
```

- [ ] **Step 2: Typecheck and confirm zero gsap**

```powershell
npx tsc --noEmit
Select-String -Path "src/lib/motion/lenis.tsx" -Pattern "gsap"
```

Expected: `tsc` reports no errors; `Select-String` returns no matches (confirms ADR-002 compliance — this string-search is the exact check phase-11's bundle gate will formalize).

---

### Task 7: `src/components/motion/Reveal.tsx`

**Files:**
- Create: `src/components/motion/Reveal.tsx`

- [ ] **Step 1: Write the component**

```tsx
// src/components/motion/Reveal.tsx
//
// Maps 1:1 to the export's `data-reveal` attribute. tokens.md §6: opacity
// 0->1, translateY 24->0, 800ms, viewport threshold 0.15, fires once.
// Reduced motion collapses to opacity-only, 200ms (tokens.md §6).

"use client";

import { m } from "motion/react";
import type { ReactNode } from "react";
import { DUR, EASE, REVEAL_Y } from "@/lib/motion/constants";
import { usePrefersReducedMotion } from "@/lib/motion/reduced-motion";

type RevealTag = "div" | "section" | "article" | "li";

interface RevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: RevealTag;
}

export function Reveal({ children, delay = 0, className = "", as = "div" }: RevealProps) {
  const reducedMotion = usePrefersReducedMotion();
  const Component = m[as];

  if (reducedMotion) {
    return (
      <Component
        data-reveal="reduced"
        className={className}
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.2, ease: "linear" }}
      >
        {children}
      </Component>
    );
  }

  return (
    <Component
      data-reveal="full"
      className={className}
      initial={{ opacity: 0, y: REVEAL_Y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: DUR.cinematic, ease: EASE, delay }}
    >
      {children}
    </Component>
  );
}
```

- [ ] **Step 2: Typecheck**

```powershell
npx tsc --noEmit
```

Expected: no errors. If `m[as]` produces a TS error about indexing, confirm `as` is typed as the exact `RevealTag` union (not widened to `string`) — the props interface above already does this.

---

### Task 8: `src/components/motion/RevealLines.tsx`

**Files:**
- Create: `src/components/motion/RevealLines.tsx`

This is the line-split primitive: it measures each word's `offsetTop` after layout, groups consecutive same-`offsetTop` words into lines, wraps each line in an `overflow: hidden` span, and animates the inner span `y: 115% -> 0%`. SSR renders plain (but pre-wrapped, invisible-effect) text so there's no flash of unstyled/unmeasured content.

- [ ] **Step 1: Write the component**

```tsx
// src/components/motion/RevealLines.tsx
//
// Maps 1:1 to the export's `data-lines` attribute. tokens.md §6: per-line
// translateY 115% -> 0%, 900ms, 80ms/line stagger. Algorithm: wrap every
// word in a span, measure each span's offsetTop post-layout, group
// consecutive words sharing an offsetTop into a "line", re-render as
// overflow-hidden line wrappers each containing an animated inner span.
//
// SSR-safe: pass 1 renders plain (readable, wrapped-in-spans) text with no
// motion applied — search engines and no-JS clients see real text. Pass 2
// (post-measure) swaps in the animated line structure.
//
// lcpMode forces the opacity-only fallback even without reduced-motion —
// use it on the above-the-fold mobile hero H1 (phase-03's LCP gate).

"use client";

import { m, useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { EASE, LINE_STAGGER } from "@/lib/motion/constants";
import { usePrefersReducedMotion } from "@/lib/motion/reduced-motion";

interface RevealLinesProps {
  text: string;
  className?: string;
  lineClassName?: string;
  as?: "h1" | "h2" | "h3" | "p";
  lcpMode?: boolean;
}

interface MeasuredLine {
  words: string[];
}

export function RevealLines({
  text,
  className = "",
  lineClassName = "",
  as: Tag = "p",
  lcpMode = false,
}: RevealLinesProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const wordRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const [lines, setLines] = useState<MeasuredLine[] | null>(null);
  const isInView = useInView(containerRef, { once: true, amount: 0.15 });
  const reducedMotion = usePrefersReducedMotion();
  const words = text.split(" ");
  const useOpacityOnly = reducedMotion || lcpMode;

  useEffect(() => {
    if (useOpacityOnly) return;

    // Trim stale trailing refs if `text` shrank across a re-render.
    wordRefs.current.length = words.length;
    const spans = wordRefs.current;
    if (spans.length === 0 || spans.some((span) => !span)) return;

    const grouped: MeasuredLine[] = [];
    let currentTop: number | null = null;

    spans.forEach((span, index) => {
      const top = span!.offsetTop;
      if (currentTop === null || top !== currentTop) {
        grouped.push({ words: [words[index]] });
        currentTop = top;
      } else {
        grouped[grouped.length - 1].words.push(words[index]);
      }
    });

    setLines(grouped);
    // Deliberately no ResizeObserver: marketing headlines don't reflow
    // mid-session on this site. Add one here if a future page needs
    // resize-safe re-grouping (e.g. a resizable panel).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, useOpacityOnly]);

  if (useOpacityOnly) {
    return (
      <div ref={containerRef} data-lines="opacity-only">
        <Tag className={className}>
          <m.span
            initial={{ opacity: 0 }}
            animate={isInView ? { opacity: 1 } : { opacity: 0 }}
            transition={{ duration: 0.2, ease: "linear" }}
          >
            {text}
          </m.span>
        </Tag>
      </div>
    );
  }

  if (!lines) {
    // Pass 1: plain text, invisible measurement spans, SSR-safe.
    return (
      <div ref={containerRef} data-lines="measuring">
        <Tag className={className}>
          {words.map((word, index) => (
            <span
              key={`${word}-${index}`}
              ref={(node) => {
                wordRefs.current[index] = node;
              }}
              style={{ display: "inline-block" }}
            >
              {word}
              {index < words.length - 1 ? " " : ""}
            </span>
          ))}
        </Tag>
      </div>
    );
  }

  // Pass 2: measured lines, overflow-hidden wrappers, staggered reveal.
  return (
    <div ref={containerRef} data-lines="split">
      <Tag className={className}>
        {lines.map((line, lineIndex) => (
          <span key={lineIndex} className={`block overflow-hidden ${lineClassName}`}>
            <m.span
              className="block"
              initial={{ y: "115%" }}
              animate={isInView ? { y: "0%" } : { y: "115%" }}
              transition={{
                duration: 0.9,
                ease: EASE,
                delay: lineIndex * LINE_STAGGER,
              }}
            >
              {line.words.join(" ")}
            </m.span>
          </span>
        ))}
      </Tag>
    </div>
  );
}
```

- [ ] **Step 2: Typecheck**

```powershell
npx tsc --noEmit
```

Expected: no errors.

---

### Task 9: `src/components/motion/Stagger.tsx`

**Files:**
- Create: `src/components/motion/Stagger.tsx`

- [ ] **Step 1: Write the component**

```tsx
// src/components/motion/Stagger.tsx
//
// tokens.md §6: 70ms between siblings, cap chains at 5 (the 6th+ sibling
// shares the 5th's delay rather than accumulating further). Each child is
// wrapped individually (not via Framer's staggerChildren orchestration) so
// the cap can be applied precisely.

"use client";

import { m } from "motion/react";
import { Children, isValidElement, type ReactNode } from "react";
import { DUR, EASE, SIBLING_STAGGER, STAGGER_CAP } from "@/lib/motion/constants";
import { usePrefersReducedMotion } from "@/lib/motion/reduced-motion";

interface StaggerProps {
  children: ReactNode;
  className?: string;
}

export function Stagger({ children, className = "" }: StaggerProps) {
  const reducedMotion = usePrefersReducedMotion();
  const items = Children.toArray(children).filter(isValidElement);

  return (
    <div className={className} data-stagger={items.length}>
      {items.map((child, index) => {
        const cappedIndex = Math.min(index, STAGGER_CAP - 1);

        if (reducedMotion) {
          return (
            <m.div
              key={index}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.2, ease: "linear" }}
            >
              {child}
            </m.div>
          );
        }

        return (
          <m.div
            key={index}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{
              duration: DUR.standard,
              ease: EASE,
              delay: cappedIndex * SIBLING_STAGGER,
            }}
          >
            {child}
          </m.div>
        );
      })}
    </div>
  );
}
```

- [ ] **Step 2: Typecheck**

```powershell
npx tsc --noEmit
```

Expected: no errors.

---

### Task 10: `src/components/motion/CountUp.tsx`

**Files:**
- Create: `src/components/motion/CountUp.tsx`

- [ ] **Step 1: Write the component**

```tsx
// src/components/motion/CountUp.tsx
//
// Maps 1:1 to the export's `data-count`/`data-suffix` attributes. tokens.md
// §6: 1400ms, quartic-out, triggered on reveal. Driven by a manual rAF loop
// (not a Framer Motion transition) so the exact 1400ms/quartic-out spec is
// reproduced without unit conversion ambiguity. tabular-nums + a `ch`-based
// min-width reservation (sized to the FINAL rendered string) guarantee zero
// CLS: the layout box is correct from first paint, before the count starts.

"use client";

import { useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { COUNT_MS } from "@/lib/motion/constants";
import { usePrefersReducedMotion } from "@/lib/motion/reduced-motion";

interface CountUpProps {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}

function easeOutQuart(t: number): number {
  return 1 - Math.pow(1 - t, 4);
}

export function CountUp({
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
  className = "",
}: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.3 });
  const reducedMotion = usePrefersReducedMotion();
  const [display, setDisplay] = useState(0);
  const hasAnimated = useRef(false);

  const finalText = `${prefix}${value.toFixed(decimals)}${suffix}`;
  const reservedWidth = `${finalText.length}ch`;

  useEffect(() => {
    if (!isInView || hasAnimated.current) return;
    hasAnimated.current = true;

    if (reducedMotion) {
      setDisplay(value);
      return;
    }

    let raf = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / COUNT_MS, 1);
      const eased = easeOutQuart(progress);
      setDisplay(value * eased);

      if (progress < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setDisplay(value);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isInView, reducedMotion, value]);

  return (
    <span
      ref={ref}
      className={`inline-block tabular-nums ${className}`}
      style={{ minWidth: reservedWidth }}
      data-count={value}
      data-suffix={suffix || undefined}
    >
      {prefix}
      {display.toFixed(decimals)}
      {suffix}
    </span>
  );
}
```

- [ ] **Step 2: Typecheck**

```powershell
npx tsc --noEmit
```

Expected: no errors.

---

### Task 11: `src/components/motion/DrawSVG.tsx` (+ `DrawGroup` context)

**Files:**
- Create: `src/components/motion/DrawSVG.tsx`

- [ ] **Step 1: Write the component and its group context**

```tsx
// src/components/motion/DrawSVG.tsx
//
// Maps 1:1 to the export's `data-draw` attribute. FM pathLength 0->1,
// 80ms/path stagger. DrawGroup assigns each child DrawSVG a sequential
// index (used for the stagger delay unless an explicit `index` prop is
// given) and exposes a `replayKey` that increments on group hover; each
// DrawSVG remounts its <m.path> via `key={replayKey}`, which resets
// `initial` and replays the draw from 0.
//
// NOTE: DrawGroup mutates a ref counter during render (reset once per
// DrawGroup render pass, incremented once per child DrawSVG render as
// React renders the children array). This is a deliberate, scoped
// exception to "don't mutate refs during render", used only for this
// compound-component index-registry pattern — it is idempotent per commit
// and has no other side effects.

"use client";

import { m, useInView } from "motion/react";
import {
  createContext,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { DRAW_STAGGER, DUR, EASE } from "@/lib/motion/constants";
import { usePrefersReducedMotion } from "@/lib/motion/reduced-motion";

interface DrawGroupContextValue {
  replayKey: number;
  registerIndex: () => number;
}

const DrawGroupContext = createContext<DrawGroupContextValue | null>(null);

interface DrawGroupProps {
  children: ReactNode;
  className?: string;
  replayOnHover?: boolean;
}

export function DrawGroup({ children, className = "", replayOnHover = true }: DrawGroupProps) {
  const [replayKey, setReplayKey] = useState(0);
  const indexCounter = useRef(0);
  indexCounter.current = 0; // reset each render so children re-register in JSX order

  const registerIndex = () => indexCounter.current++;

  return (
    <DrawGroupContext.Provider value={{ replayKey, registerIndex }}>
      <div
        className={className}
        onMouseEnter={() => {
          if (replayOnHover) setReplayKey((key) => key + 1);
        }}
      >
        {children}
      </div>
    </DrawGroupContext.Provider>
  );
}

interface DrawSVGProps {
  d: string;
  viewBox: string;
  width?: number | string;
  height?: number | string;
  className?: string;
  strokeWidth?: number;
  index?: number;
}

export function DrawSVG({
  d,
  viewBox,
  width,
  height,
  className = "",
  strokeWidth = 1.5,
  index,
}: DrawSVGProps) {
  const group = useContext(DrawGroupContext);
  const ref = useRef<SVGSVGElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.2 });
  const reducedMotion = usePrefersReducedMotion();
  const resolvedIndex = index ?? group?.registerIndex() ?? 0;
  const replayKey = group?.replayKey ?? 0;

  const pathStyle = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth,
  };

  if (reducedMotion) {
    return (
      <svg
        ref={ref}
        viewBox={viewBox}
        width={width}
        height={height}
        className={className}
        data-draw="static"
        aria-hidden="true"
      >
        <path d={d} style={pathStyle} pathLength={1} />
      </svg>
    );
  }

  return (
    <svg
      ref={ref}
      viewBox={viewBox}
      width={width}
      height={height}
      className={className}
      data-draw="animated"
      aria-hidden="true"
    >
      <m.path
        key={replayKey}
        d={d}
        style={pathStyle}
        initial={{ pathLength: 0 }}
        animate={isInView ? { pathLength: 1 } : { pathLength: 0 }}
        transition={{
          duration: DUR.cinematic,
          ease: EASE,
          delay: resolvedIndex * DRAW_STAGGER,
        }}
      />
    </svg>
  );
}
```

- [ ] **Step 2: Typecheck**

```powershell
npx tsc --noEmit
```

Expected: no errors.

---

### Task 12: `src/components/motion/Heartbeat.tsx`

**Files:**
- Create: `src/components/motion/Heartbeat.tsx`

- [ ] **Step 1: Write the component**

```tsx
// src/components/motion/Heartbeat.tsx
//
// Maps 1:1 to the export's `data-heartbeat` attribute. Pure CSS (the
// motion-engine split: CSS owns infinite loops) — see .heartbeat-track /
// .heartbeat-dot / @keyframes heartbeat-cross in globals.css (Task 3), and
// its prefers-reduced-motion fallback there too. No client-side JS needed:
// this can render as a Server Component.

interface HeartbeatProps {
  className?: string;
}

export function Heartbeat({ className = "" }: HeartbeatProps) {
  return (
    <div
      className={`heartbeat-track ${className}`}
      role="img"
      aria-label="Live"
      data-heartbeat="true"
    >
      <span className="heartbeat-dot" />
    </div>
  );
}
```

- [ ] **Step 2: Typecheck**

```powershell
npx tsc --noEmit
```

Expected: no errors.

---

### Task 13: `src/components/chrome/GrainOverlay.tsx`

**Files:**
- Create: `src/components/chrome/GrainOverlay.tsx`

- [ ] **Step 1: Write the component**

```tsx
// src/components/chrome/GrainOverlay.tsx
//
// tokens.md §5 — film grain: fixed full-viewport SVG feTurbulence
// (fractalNoise, baseFrequency 0.9, 2 octaves), opacity 0.03, over every
// section including paper. Rasterized ONCE as a background-image data URI
// tile — this is NOT a live SVG <filter> applied to real DOM content
// (which would recompute noise on every paint/repaint). The browser
// decodes the tiny embedded SVG into a bitmap once and repeats it.
// GRAIN_DATA_URI is computed at module load, not per-render.
// No hooks — stays a Server Component, ships zero client JS.

const GRAIN_TILE = `<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'>
  <filter id='n'>
    <feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch' />
  </filter>
  <rect width='100%' height='100%' filter='url(#n)' />
</svg>`;

const GRAIN_DATA_URI = `url("data:image/svg+xml,${encodeURIComponent(GRAIN_TILE)}")`;

// Default = the fixed full-viewport GLOBAL overlay (mounted once in layout.tsx,
// opacity 0.03). z-[70]: above all page content; floating chrome that must sit
// ABOVE the grain (modals, mobile nav drawer) uses z-[80]+.
// Per-section watermark use (e.g. the paper band's 0.035 grain, tokens.md §8.8):
//   <GrainOverlay opacity={0.035} className="pointer-events-none absolute inset-0" />
// — a LOCAL overlay, not the fixed global one. Both are the same Server Component.
export function GrainOverlay({
  opacity = 0.03,
  className = "pointer-events-none fixed inset-0 z-[70]",
}: {
  opacity?: number;
  className?: string;
} = {}) {
  return (
    <div
      aria-hidden="true"
      className={className}
      style={{
        backgroundImage: GRAIN_DATA_URI,
        backgroundRepeat: "repeat",
        backgroundSize: "220px 220px",
        opacity,
      }}
    />
  );
}
```

- [ ] **Step 2: Typecheck**

```powershell
npx tsc --noEmit
```

Expected: no errors.

---

### Task 14: `src/components/chrome/AtmosphereGlow.tsx`

**Files:**
- Create: `src/components/chrome/AtmosphereGlow.tsx`

- [ ] **Step 1: Write the component**

```tsx
// src/components/chrome/AtmosphereGlow.tsx
//
// tokens.md §5/§8.2 — every dark section carries at least one radial light
// source. Warm (aurum) for hero/CTA moments, cool (rgba(150,160,190,...))
// elsewhere. Glow floor: center alpha never below 6%; hero/CTA warm glows
// run 7-8%. Both variants are FIXED (not a prop) so the floor can never be
// violated by a caller — warm sits at the top of the hero/CTA range, cool
// is the calmer interior-page default, kept just above the 6% floor.
// Optional 60-90s transform-only drift (75s here); static under reduced
// motion (both via the `drift` prop gate here AND the CSS media-query
// fallback on .atmosphere-drift in globals.css).

"use client";

import { usePrefersReducedMotion } from "@/lib/motion/reduced-motion";

type AtmosphereVariant = "warm" | "cool";

interface AtmosphereGlowProps {
  variant?: AtmosphereVariant;
  drift?: boolean;
  className?: string;
}

const VARIANT_GRADIENT: Record<AtmosphereVariant, string> = {
  warm:
    "radial-gradient(circle at 50% 40%, rgba(201,169,97,0.08) 0%, rgba(201,169,97,0.05) 40%, rgba(201,169,97,0) 72%)",
  cool:
    "radial-gradient(circle at 50% 40%, rgba(150,160,190,0.07) 0%, rgba(150,160,190,0.045) 40%, rgba(150,160,190,0) 72%)",
};

export function AtmosphereGlow({
  variant = "warm",
  drift = false,
  className = "",
}: AtmosphereGlowProps) {
  const reducedMotion = usePrefersReducedMotion();
  const shouldDrift = drift && !reducedMotion;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      <div
        className={shouldDrift ? "atmosphere-drift absolute" : "absolute"}
        style={{
          inset: "-10%",
          backgroundImage: VARIANT_GRADIENT[variant],
        }}
      />
    </div>
  );
}
```

- [ ] **Step 2: Typecheck**

```powershell
npx tsc --noEmit
```

Expected: no errors.

---

### Task 15: Root layout wiring — `src/app/layout.tsx`

**Files:**
- Modify: `src/app/layout.tsx` (phase-00 scaffold ships the `create-next-app` default — replace its content with the below, preserving nothing from the default template)

- [ ] **Step 1: Write the layout**

```tsx
// src/app/layout.tsx
//
// Wires: fonts (Task 2) onto <html>, MotionConfig reducedMotion="user"
// (respects OS-level prefers-reduced-motion for every Framer Motion
// primitive), LazyMotion with the `strict` prop (throws if any component
// anywhere uses `motion.*` instead of `m.*` — enforces the bundle-size
// architecture decision for the whole app, not just this phase), the
// Lenis provider (Task 6), and GrainOverlay (Task 13) as a fixed overlay
// sitting above every route's content.

import type { Metadata } from "next";
import type { ReactNode } from "react";
import { LazyMotion, domAnimation, MotionConfig } from "motion/react";
import { GrainOverlay } from "@/components/chrome/GrainOverlay";
import { ibmPlexMono, instrumentSans, instrumentSerif } from "@/lib/fonts";
import { LenisProvider } from "@/lib/motion/lenis";
import "./globals.css";

export const metadata: Metadata = {
  title: "NEXSONIUM — Autonomous Operations",
  description: "Nx, the element of autonomous operations.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${instrumentSerif.variable} ${instrumentSans.variable} ${ibmPlexMono.variable}`}
    >
      <body className="bg-ink-0 font-sans text-paper antialiased">
        <MotionConfig reducedMotion="user">
          <LazyMotion features={domAnimation} strict>
            <LenisProvider>
              <GrainOverlay />
              {children}
            </LenisProvider>
          </LazyMotion>
        </MotionConfig>
      </body>
    </html>
  );
}
```

- [ ] **Step 2: Typecheck**

```powershell
npx tsc --noEmit
```

Expected: no errors. (Full build verification is Task 18, once `/styleguide` (Task 17) gives the compiler real usages of every primitive to check against.)

---

### Task 16: `design/motion-map.md`

**Files:**
- Create: `design/motion-map.md`

- [ ] **Step 1: Write the motion map**

```markdown
# NEXSONIUM — Motion Map

Two tables: (1) every export data-attribute (or engine-level behavior) mapped to the Next.js primitive and engine that implements it, per the master plan's motion-engine split (CSS = infinite loops + hover micro; Framer Motion = entries/springs/viewport reveals; GSAP = ONLY scroll-scrubbed pinning, confined to the phase-04 ScrollFilm chunk); (2) the hex/rgba -> token name mapping used everywhere in `src/app/globals.css`.

## 1. Data-attribute / behavior -> primitive -> engine

| Export attribute / behavior | Primitive | File | Engine | Notes |
|---|---|---|---|---|
| `data-reveal` | `Reveal` | `src/components/motion/Reveal.tsx` | Framer Motion (`m.*`, `whileInView`) | opacity 0->1, y 24->0, 800ms, ease `[0.16,1,0.3,1]`, viewport once amount 0.15. Reduced motion -> opacity-only, 200ms. |
| `data-lines` | `RevealLines` | `src/components/motion/RevealLines.tsx` | Framer Motion (`m.span`) + manual offsetTop measurement | Splits text by measured `offsetTop` into lines, y 115%->0%, 900ms, 80ms/line stagger. `lcpMode` prop forces opacity-only for the mobile hero H1 (phase-03 LCP gate). |
| `data-count` / `data-suffix` | `CountUp` | `src/components/motion/CountUp.tsx` | Vanilla `requestAnimationFrame` (quartic-out) | 1400ms, triggered by `useInView`, `tabular-nums`, `ch`-reserved min-width for zero CLS. |
| `data-draw` | `DrawSVG` (+ `DrawGroup`) | `src/components/motion/DrawSVG.tsx` | Framer Motion (`m.path`, `pathLength`) | 800ms, ease `[0.16,1,0.3,1]`, 80ms/path stagger via `DrawGroup`'s index registry. Replay on group hover via a `replayKey`-driven remount. |
| `data-heartbeat` | `Heartbeat` | `src/components/motion/Heartbeat.tsx` | Pure CSS (`@keyframes heartbeat-cross`) | 6s linear infinite, signal-colored dot crossing left->right. Reduced motion parks the dot at 50%. |
| `data-ticker` | `NavTicker` / `HeroTicker` (not built this phase) | phase-02 (`TickerProvider`), phase-03 (`HeroTicker` dock-into-nav) | Framer Motion + independent rAF | Documented here for continuity; phase-01 ships no ticker code. |
| `style-hover` | `.hairline-card` utility | `src/app/globals.css` (`@utility hairline-card`) | CSS | Elevation tiers 0.08 (rest) -> 0.16 (hover) -> 0.24 (`[data-active="true"]`). Transition duration = `--duration-standard` (420ms). |
| `style-focus` | Global `:focus-visible` | `src/app/globals.css` (`@layer base`) | CSS | 1px aurum ring, 2px offset. `.on-paper` descendant/self selector swaps to aurum-deep. |
| (sibling lists, no single export attribute) | `Stagger` | `src/components/motion/Stagger.tsx` | Framer Motion (`m.div`) | 70ms/sibling, capped at 5 — 6th+ sibling shares the 5th's delay. |
| (ambient light) | `AtmosphereGlow` | `src/components/chrome/AtmosphereGlow.tsx` | CSS (transform-only drift) | warm/cool radial, >=6% alpha floor (warm 7-8%), optional 75s drift, static under reduced motion. |
| (film grain) | `GrainOverlay` | `src/components/chrome/GrainOverlay.tsx` | Static raster (SVG data-URI `background-image`) | feTurbulence fractalNoise, baseFrequency 0.9, 2 octaves, rasterized once, opacity 0.03. |

## 2. Hex / rgba -> token name

| Value | Token | Tailwind utility examples |
|---|---|---|
| `#070709` | `ink-0` | `bg-ink-0`, `text-ink-0` |
| `#0C0C10` | `ink-1` | `bg-ink-1` |
| `#131318` | `ink-2` | `bg-ink-2` |
| `rgba(232,226,214,0.08)` | `hairline` | `border-hairline`, `bg-hairline` |
| `rgba(232,226,214,0.14)` | `hairline-strong` | `border-hairline-strong` |
| `#E9E4D8` | `paper` | `bg-paper`, `text-paper` |
| `#8D8A80` | `paper-dim` | `text-paper-dim` |
| `#56544D` | `paper-faint` | `text-paper-faint` |
| `#C9A961` | `aurum` | `text-aurum`, `border-aurum` |
| `#9C7C3C` | `aurum-deep` | `text-aurum-deep` |
| `#46C288` | `signal` | `bg-signal`, `text-signal` |

Not requested in the phase-01 scope but present in `tokens.md` for later phases: `ink-on-paper` (`#0C0C10`, text-on-paper sections), `aurum-glow` (`rgba(201,169,97,0.10)`, Nx tile radial), and the elevation-tier-only hairlines `hairline-elevated` (`rgba(232,226,214,0.16)`, hover) and `hairline-active` (`rgba(232,226,214,0.24)`, active section) which back `.hairline-card` but aren't in `tokens.md`'s §1 color table directly (they're derived from §4's elevation-tier rule).
```

- [ ] **Step 2: Sanity check**

Read the file back and confirm every row's file path matches an actual file created in Tasks 3–14 (no typos, no dangling references to files this phase didn't create).

---

### Task 17: `src/app/styleguide/page.tsx` — dev-only canary page

**Files:**
- Create: `src/app/styleguide/page.tsx`

- [ ] **Step 1: Write the page**

```tsx
// src/app/styleguide/page.tsx
//
// Dev-only canary: renders every color token, every type-scale step, and
// every motion primitive live, so Task 18's verification has a single page
// to screenshot and eyeball against design/reference/home/desktop.png.
// - noindex/nofollow via metadata.robots.
// - 404s in production (NODE_ENV === "production") — this route ships in
//   the dev build only.
// - PHASE-10 TODO: sitemap.ts must NOT enumerate this route (R2-6 gate:
//   sitemap URL count === crawl-links.mjs live route count).

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AtmosphereGlow } from "@/components/chrome/AtmosphereGlow";
import { GrainOverlay } from "@/components/chrome/GrainOverlay";
import { CountUp } from "@/components/motion/CountUp";
import { DrawGroup, DrawSVG } from "@/components/motion/DrawSVG";
import { Heartbeat } from "@/components/motion/Heartbeat";
import { Reveal } from "@/components/motion/Reveal";
import { RevealLines } from "@/components/motion/RevealLines";
import { Stagger } from "@/components/motion/Stagger";

export const metadata: Metadata = {
  title: "Styleguide — internal",
  robots: { index: false, follow: false },
};

const COLOR_TOKENS = [
  { name: "ink-0", className: "bg-ink-0" },
  { name: "ink-1", className: "bg-ink-1" },
  { name: "ink-2", className: "bg-ink-2" },
  { name: "hairline", className: "bg-hairline" },
  { name: "hairline-strong", className: "bg-hairline-strong" },
  { name: "paper", className: "bg-paper" },
  { name: "paper-dim", className: "bg-paper-dim" },
  { name: "paper-faint", className: "bg-paper-faint" },
  { name: "aurum", className: "bg-aurum" },
  { name: "aurum-deep", className: "bg-aurum-deep" },
  { name: "signal", className: "bg-signal" },
] as const;

const TYPE_SPECIMENS = [
  { name: "display-xl", tag: "h1" as const, className: "font-serif text-display-xl" },
  { name: "display", tag: "h1" as const, className: "font-serif text-display" },
  { name: "h2", tag: "h2" as const, className: "font-serif text-h2" },
  { name: "h3", tag: "h3" as const, className: "font-serif text-h3" },
  { name: "body-lg", tag: "p" as const, className: "font-sans text-body-lg" },
  { name: "body", tag: "p" as const, className: "font-sans text-body" },
  { name: "small", tag: "p" as const, className: "font-sans text-small" },
  { name: "mono-label", tag: "p" as const, className: "mono-label" },
  { name: "mono-data", tag: "p" as const, className: "font-mono text-mono-data" },
  { name: "metric", tag: "p" as const, className: "font-serif text-metric metric-gradient" },
];

export default function StyleguidePage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  return (
    <main className="relative min-h-screen bg-ink-0 px-8 py-24 text-paper">
      <GrainOverlay />
      <AtmosphereGlow variant="warm" drift className="pointer-events-none absolute inset-x-0 top-0 h-[600px]" />

      <section className="relative mb-24">
        <h1 className="mono-label mb-8 text-aurum">01 — COLOR</h1>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(160px,1fr))] gap-4">
          {COLOR_TOKENS.map((token) => (
            <div key={token.name} className="hairline-card p-4">
              <div className={`mb-3 h-16 w-full rounded-none ${token.className}`} />
              <p className="mono-label">{token.name}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="relative mb-24">
        <h2 className="mono-label mb-8 text-aurum">02 — TYPE</h2>
        <div className="flex flex-col gap-8">
          {TYPE_SPECIMENS.map((specimen) => {
            const Tag = specimen.tag;
            return (
              <div key={specimen.name} className="border-b border-hairline pb-8">
                <p className="mono-label mb-2 text-paper-faint">{specimen.name}</p>
                <Tag className={specimen.className}>NEXSONIUM Autonomous Operations</Tag>
              </div>
            );
          })}
        </div>
      </section>

      <section className="relative mb-24">
        <h2 className="mono-label mb-8 text-aurum">03 — MOTION PRIMITIVES</h2>

        <div className="mb-12">
          <p className="mono-label mb-4 text-paper-faint">Reveal</p>
          <Reveal>
            <div className="hairline-card p-6">Reveal — opacity + 24px rise, 800ms</div>
          </Reveal>
        </div>

        <div className="mb-12">
          <p className="mono-label mb-4 text-paper-faint">RevealLines</p>
          <RevealLines
            as="h2"
            text="Autonomous operations, engineered like software."
            className="font-serif text-h2"
          />
        </div>

        <div className="mb-12">
          <p className="mono-label mb-4 text-paper-faint">Stagger</p>
          <Stagger className="flex flex-wrap gap-4">
            {["Discover", "Scope", "Deploy", "Verify", "Scale", "Extend"].map((label) => (
              <div key={label} className="hairline-card px-4 py-3">
                {label}
              </div>
            ))}
          </Stagger>
        </div>

        <div className="mb-12">
          <p className="mono-label mb-4 text-paper-faint">CountUp</p>
          <p className="font-serif text-metric metric-gradient">
            <CountUp value={284.07} decimals={2} suffix="%" />
          </p>
        </div>

        <div className="mb-12">
          <p className="mono-label mb-4 text-paper-faint">DrawSVG (DrawGroup, replay on hover)</p>
          <DrawGroup className="flex gap-8">
            <DrawSVG d="M2 30 L30 2 L58 30" viewBox="0 0 60 32" width={60} height={32} className="text-aurum" />
            <DrawSVG
              d="M2 2 L58 2 L58 30 L2 30 Z"
              viewBox="0 0 60 32"
              width={60}
              height={32}
              className="text-aurum"
            />
            <DrawSVG d="M2 16 L58 16 M30 2 L30 30" viewBox="0 0 60 32" width={60} height={32} className="text-aurum" />
          </DrawGroup>
        </div>

        <div className="mb-12">
          <p className="mono-label mb-4 text-paper-faint">Heartbeat</p>
          <Heartbeat className="max-w-[320px]" />
        </div>
      </section>

      <section className="relative mb-24">
        <h2 className="mono-label mb-8 text-aurum">04 — LAYOUT UTILITIES</h2>

        <div className="mb-12">
          <p className="mono-label mb-4 text-paper-faint">measure (max-width: 620px)</p>
          <p className="measure font-sans text-body text-paper-dim">
            This paragraph is constrained by the <code className="font-mono text-small text-paper">.measure</code>{" "}
            utility (tokens.md §8.5) so body copy never exceeds 620px — the trust rule for full-width sections. Resize
            the viewport wider than 620px and this line still wraps at the same width.
          </p>
        </div>

        <div className="mb-12">
          <p className="mono-label mb-4 text-paper-faint">section-y (140px desktop / 96px mobile)</p>
          <div className="section-y hairline-card px-4">
            <p className="font-sans text-small text-paper-dim">
              This box uses the <code className="font-mono text-small text-paper">.section-y</code> utility — resize
              below 768px and the vertical padding drops from 140px to 96px.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
```

- [ ] **Step 2: Typecheck**

```powershell
npx tsc --noEmit
```

Expected: no errors, and every import resolves (this is the first file that actually imports and uses all seven motion primitives plus both chrome components — if any prop signature drifted between Tasks 7–14 and this usage, `tsc` catches it now).

---

### Task 18: Verification — build green + font fidelity

**Files:** none (verification only)

- [ ] **Step 1: Lint and full build**

```powershell
npm run lint
npm run build
```

Expected: `lint` exits 0 (no ESLint errors — warnings about the intentional `react-hooks/exhaustive-deps` suppression in `RevealLines.tsx` are expected and already commented). `build` exits 0 with no TypeScript errors and no Tailwind/Lightning CSS errors; the build output lists `/styleguide` as a route.

- [ ] **Step 2: Serve and screenshot `/styleguide`**

```powershell
npm run dev
```

With the dev server running, use the Playwright MCP tools (`browser_navigate` to `http://localhost:3000/styleguide`, `browser_resize` to 1440x900, `browser_take_screenshot`) to capture the page. Save the screenshot as `design/reference/styleguide/desktop.png` — this is a phase-01-owned reference, separate from phase-00's `design/reference/home/desktop.png`.

- [ ] **Step 3: Font fidelity check**

Compare the `/styleguide` screenshot's rendered type (Instrument Serif's italic slant and x-height, Instrument Sans's weights, IBM Plex Mono's letterforms and the mono-label's uppercase +0.2em tracking) side-by-side against `design/reference/home/desktop.png` (captured from the export's Base64-embedded fonts in phase-00). They must be the same typeface family/weight/style — not a system-font fallback (Times, Arial, Courier). A visible fallback font anywhere on `/styleguide` is a **FAIL**: check `src/lib/fonts.ts` (Task 2) weight/style arrays and `src/app/globals.css`'s `@theme inline` font wiring (Task 3) before proceeding to Task 19.

- [ ] **Step 4: Confirm the dev-only guard and noindex**

Read the rendered `/styleguide` page source (via `browser_navigate` + inspecting `<head>`) and confirm a `<meta name="robots" content="noindex, nofollow">` tag is present. Full production-mode 404 behavior (`NODE_ENV=production`) is exercised for real in phase-11's production build — for this phase, confirm by reading `src/app/styleguide/page.tsx`'s `notFound()` guard (Task 17, Step 1) is present and unconditional on `NODE_ENV === "production"`.

- [ ] **Step 5: Confirm zero gsap in the dependency tree touched this phase**

```powershell
Select-String -Path "src/lib/motion/*.ts","src/lib/motion/*.tsx","src/components/motion/*.tsx" -Pattern "gsap"
```

Expected: no matches (ADR-002 compliance — re-confirms Task 6's check now that all primitives exist).

---

### Task 19: STOP — boss review + git commit (workers NEVER run git)

**Files:** none — review only

- [ ] **Step 1: Boss reviews the full phase-01 diff**

The boss reviews every file touched in Tasks 1–17 against this plan: `package.json`/`package-lock.json`, `src/lib/fonts.ts`, `src/app/globals.css`, `src/lib/motion/{constants.ts,reduced-motion.ts,lenis.tsx}`, `src/components/motion/{Reveal,RevealLines,Stagger,CountUp,DrawSVG,Heartbeat}.tsx`, `src/components/chrome/{GrainOverlay,AtmosphereGlow}.tsx`, `src/app/layout.tsx`, `design/motion-map.md`, `src/app/styleguide/page.tsx`.

- [ ] **Step 2: Boss confirms Task 18's gates all passed**

`npm run lint` and `npm run build` both green; `/styleguide` screenshot at `design/reference/styleguide/desktop.png` shows every color swatch, every type specimen, and every motion primitive rendering correctly; fonts match the export's rendering (no fallback-font regression); zero gsap in `src/lib/motion/` and `src/components/motion/`.

- [ ] **Step 3: Boss commits (workers never run this step)**

```powershell
git add package.json package-lock.json src/lib/fonts.ts src/app/globals.css src/lib/motion src/components/motion src/components/chrome src/app/layout.tsx src/app/styleguide design/motion-map.md
git commit -m "phase-01: design tokens + motion core (theme, fonts, primitives, styleguide)"
```

Phase 01 is complete once this commit lands. Phase 02 (chrome skeletons: `NxTile`, `Nav`, `Footer`, `PageTransition`, `TickerProvider`, all 14 route stubs) consumes every token and primitive built here.
