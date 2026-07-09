# Phase 03 — Home Hero + Living System Ticker Dock + Particle Field + WebGL Ink-Fluid Shader

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:subagent-driven-development` or `superpowers:executing-plans`.

## Goal

Build the Home hero — the single most important viewport on the site. Ship a full-viewport cinematic hero (masked serif H1 as the LCP element, two CTAs, the Nx element tile with aurum-glow + platinum top-edge sweep + green schematic backdrop), the full-width **HeroTicker** that docks into the nav on scroll, the quiet grayscale **LogoWall**, a canvas-2D **ParticleField** ember layer, and a desktop-only **WebGL InkFluidLayer** shader behind the hero. The result must match `export/Nexsonium - Home.html` verbatim in copy and layout, then *exceed* it with living motion — while holding **mobile LCP healthy** (LCP = the H1; the shader chunk NEVER ships to mobile).

**Labour (per master plan phase-03 row):** Opus 4.8 = Task 2 (ticker dock) + Task 3 (ticker engine) + Task 6 (WebGL shader). Sonnet 5 = Tasks 1, 4, 5, 7. Boss (Fable) reviews every diff and makes the commit (Final Task).

**Deliverable for user sign-off:** hero screenshots at 1440px AND 375px (Task 8). These PNGs are what the boss sends the user to approve the hero before Phase 04.

## Architecture

- **LCP strategy (risk 5).** The site has **zero raster images**; the Largest Contentful Paint element is the serif H1. To keep LCP fast and CLS-free the H1 reveal is **pure CSS** (keyframes + per-line `animation-delay`, media-query gated), NOT JS/Framer-Motion — so it plays on first paint without waiting for hydration:
  - **Desktop (≥768px, no reduced-motion):** masked per-line reveal, `translateY(115%)→0`, 900ms, 80ms/line stagger (tokens §6).
  - **Mobile (<768px):** opacity-only `0→1`, 200ms, no transform (LCP paints immediately; risk-5 mitigation).
  - **Reduced-motion:** opacity-only 200ms.
  - Line boxes are `overflow:hidden` with reserved height → no layout shift. Non-JS users still see the text (CSS-only). This deliberately specialises the generic phase-01 `RevealLines` primitive for the LCP-critical headline.
- **Ticker dock (risk — fragile cross-route layout).** No `layoutId` across routes. A shared `useTickerDock()` hook derives one boolean from `useScroll` + `usePathname`: on `/` it's `scrollY > 0.6·innerHeight`; on every other route it's `true`. `HeroTicker` renders while `!docked` and animates out (`AnimatePresence`, 420ms); `NavTicker` renders while `docked` and slides in (`AnimatePresence`, 420ms). Both read the **same** event stream from the phase-02 `TickerProvider`, so the handoff looks continuous without a shared layout animation.
- **Living backgrounds (aurum discipline).** The hero's single resting aurum accent is the eyebrow word **Nx** (text). The Nx-tile radial and the ParticleField embers are **atmosphere tier** (alpha ≤0.14) — they do NOT count against "one aurum per viewport" (tokens §1, §8.2). The top-edge sweep uses a **platinum** sheen (not aurum) to preserve that discipline. The InkFluid shader is monochrome ink graded to the palette.
- **Progressive enhancement / bundle discipline (risk 2).** `ParticleField` and `InkFluidLayer` mount only after `requestIdleCallback` and only client-side (`next/dynamic ssr:false`). `InkFluidLayer` runs a capability gate **before** rendering its dynamically-imported R3F scene, so the `three`/`@react-three/fiber` chunk is never requested on mobile / low-end / reduced-motion. `ParticleField` is the always-present fallback.

## Tech Stack

- Next.js 15 App Router · React 19 · TypeScript strict
- `motion` (Framer Motion v11+, `m` from `motion/react`, LazyMotion `domAnimation` provided by phase-01 layout) — used for sub-line/CTA/trust reveals, ticker roll, and the dock `AnimatePresence`
- Tailwind v4 `@theme` tokens from phase-01 (`--color-*`, `--font-*`)
- **NEW deps (shader chunk only):** `three` + `@react-three/fiber@^9` (React-19 compatible). Confined to `src/components/systems/ink-fluid/InkFluidScene.tsx`.
- Canvas 2D for `ParticleField` (no deps)

### Preconditions — assumed delivered by phases 00–02 (verify before starting)

- [ ] `src/app/layout.tsx` wraps children in `LazyMotion features={domAnimation}` + `<MotionConfig reducedMotion="user">` and mounts `<GrainOverlay/>` + `<Nav/>` (which contains `<NavTicker/>`) + `<Footer/>`.
- [ ] Tokens exist as Tailwind v4 `@theme` CSS vars: `--color-ink-0 #070709`, `--color-ink-1 #0C0C10`, `--color-ink-2 #131318`, `--color-hairline rgba(232,226,214,0.08)`, `--color-hairline-strong rgba(232,226,214,0.14)`, `--color-paper #E9E4D8`, `--color-paper-dim #8D8A80`, `--color-paper-faint #56544D`, `--color-aurum #C9A961`, `--color-aurum-deep #9C7C3C`, `--color-aurum-glow rgba(201,169,97,0.10)`, `--color-signal #46C288`. Fonts: `--font-serif` (Instrument Serif), `--font-sans` (Instrument Sans), `--font-mono` (IBM Plex Mono) via `next/font/google`.
- [ ] `src/lib/motion/constants.ts` exports `EASE = [0.16, 1, 0.3, 1] as const`, `DUR = { micro: 0.16, standard: 0.42, cinematic: 0.8 }`, `STAGGER = 0.08`.
- [ ] `src/components/systems/LivingTicker/TickerProvider.tsx` exists (phase-02) with a React context + `useTicker()` returning the current event string; Task 3 rewires its data source to `src/data/ticker-events.ts`.
- [ ] `src/components/systems/LivingTicker/NavTicker.tsx` exists (phase-02, compact nav variant); Task 2 edits it to consume `useTickerDock()`.
- [ ] `src/data/site.ts` exports route paths incl. `demo: '/demo'`, `platform: '/platform'`.
- [ ] `src/app/page.tsx` is a hero-route stub (Task 7 replaces its body).
- [ ] `scripts/screenshot-compare.mjs` + `design/reference/home/` baselines (1440px, 375px) exist (phase-00) for Task 8.

> If any assumed export name differs (e.g. `useTicker` vs `useTickerStream`), the executor adapts the import and records the deviation — the behaviours above are the contract, not the exact symbol names.

---

## Task 1 — Hero.tsx (LCP headline, CTAs, Nx element tile) · Labour: Sonnet

**File:** `src/components/sections/home/Hero.tsx` (new)
**Also:** append hero CSS to `src/app/globals.css` (the pure-CSS masked reveal — see step 2).

Copy is **verbatim from `copy.md` §1** (curly punctuation, ledger numbers exact). NOTE three contract-prompt placeholder labels are overridden by `copy.md` law (see Open Questions): logo label is **RUNNING OPERATIONS AT**, CTAs are **REQUEST A DEMO** + **PLATFORM BRIEF →**, trust line is **SOC 2 TYPE II · ISO 27001 · 99.99% UPTIME**.

- [ ] Create `Hero.tsx` as a client component. It renders (left column) eyebrow → H1 → sub-line → CTAs → trust label; (right column) `<HeroElementTile/>` wrapped with aurum-glow radial + green schematic backdrop + platinum top-edge sweep; and (idle-mounted) `<ParticleField/>` + `<InkFluidLayer/>` behind everything, plus `<HeroTicker/>` docked at the section bottom.
- [ ] The H1 uses explicit line spans (deterministic 2-line split) so the reveal can be pure CSS. Eyebrow "Nx" is the only resting aurum. Sub-line/CTAs/trust use `m.*` reveals (tokens §6: opacity 0→1, y 24→0, 800ms, delays 0.14 / 0.22 / 0.28) — these are below the LCP element so JS-driven is fine.
- [ ] Primary CTA rest style = paper bg / ink text, hover→aurum bg (tokens: aurum is never a button bg *at rest*). Ghost CTA = hairline border, paper-dim text, hover→`hairline-strong` + paper text; trailing arrow `white-space:nowrap` (§8.6). Focus-visible aurum ring on both (§8.3).
- [ ] `ParticleField` + `InkFluidLayer` render only after `requestIdleCallback` (`idleReady` state) so they never compete with hydration/LCP.

```tsx
'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { m } from 'motion/react';
import { EASE } from '@/lib/motion/constants';
import { routes } from '@/data/site';
import HeroTicker from '@/components/systems/LivingTicker/HeroTicker';

// Client-only, idle-mounted living backgrounds (never SSR'd; never block LCP).
const ParticleField = dynamic(() => import('@/components/systems/ParticleField'), { ssr: false });
const InkFluidLayer = dynamic(() => import('@/components/systems/InkFluidLayer'), { ssr: false });

function useIdleReady(): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const w = window as unknown as { requestIdleCallback?: (cb: () => void) => number };
    const id = w.requestIdleCallback
      ? w.requestIdleCallback(() => setReady(true))
      : window.setTimeout(() => setReady(true), 300);
    return () => {
      if (w.requestIdleCallback) (window as unknown as { cancelIdleCallback?: (h: number) => void }).cancelIdleCallback?.(id as number);
      else clearTimeout(id as number);
    };
  }, []);
  return ready;
}

export default function Hero() {
  const idleReady = useIdleReady();

  return (
    <section
      aria-label="Nexsonium — the element of autonomous operations"
      style={{
        position: 'relative',
        minHeight: '100svh',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        borderBottom: '1px solid var(--color-hairline)',
      }}
    >
      {/* ---- Living background stack (behind content) ---- */}
      {idleReady && <InkFluidLayer />}
      {idleReady && <ParticleField className="hero-particles" />}

      {/* warm aurum atmosphere (top) + cool wash (bottom) — tokens §5 / §8.2 */}
      <div aria-hidden style={{ position: 'absolute', top: -280, left: '50%', transform: 'translateX(-50%)', width: 1100, height: 900, background: 'radial-gradient(closest-side, var(--color-aurum-glow), transparent 70%)', pointerEvents: 'none', zIndex: 0 }} />
      <div aria-hidden style={{ position: 'absolute', bottom: -240, right: '-10%', width: 900, height: 700, background: 'radial-gradient(closest-side, rgba(150,160,190,0.06), transparent 70%)', pointerEvents: 'none', zIndex: 0 }} />

      {/* ---- Content ---- */}
      <div
        style={{
          position: 'relative',
          zIndex: 1,
          flex: 1,
          width: '100%',
          maxWidth: 1200,
          margin: '0 auto',
          padding: '140px 32px 96px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: 64,
          alignItems: 'center',
        }}
      >
        {/* Left */}
        <div>
          <p
            style={{
              margin: '0 0 28px',
              fontFamily: 'var(--font-mono)',
              fontSize: 11,
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              color: 'var(--color-paper-dim)',
            }}
          >
            <span style={{ color: 'var(--color-aurum)' }}>Nx</span> · ENTERPRISE AI AGENTS
          </p>

          {/* LCP element — pure-CSS masked reveal (see globals.css). No JS. */}
          <h1 className="hero-h1" data-hero-lines>
            <span className="hero-line"><span className="hero-line-inner">The element of</span></span>
            <span className="hero-line"><span className="hero-line-inner"><em>autonomous</em> operations.</span></span>
          </h1>

          <m.p
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: EASE, delay: 0.14 }}
            style={{ margin: '0 0 44px', maxWidth: 520, fontFamily: 'var(--font-sans)', fontSize: 19, lineHeight: 1.6, color: 'var(--color-paper-dim)' }}
          >
            Nexsonium agents run enterprise workflows end-to-end — planned, executed, and audited across 200+ systems. In production at 47 of the world&rsquo;s largest operators.
          </m.p>

          <m.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: EASE, delay: 0.22 }}
            style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}
          >
            <a href={routes.demo} className="hero-cta-primary">REQUEST A DEMO</a>
            <a href={routes.platform} className="hero-cta-ghost">PLATFORM BRIEF&nbsp;&rarr;</a>
          </m.div>

          <m.p
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: EASE, delay: 0.28 }}
            style={{ margin: '44px 0 0', fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.2em', color: 'var(--color-paper-faint)' }}
          >
            SOC 2 TYPE II · ISO 27001 · 99.99% UPTIME
          </m.p>
        </div>

        {/* Right — the Nx element tile in its warm well */}
        <div style={{ position: 'relative', display: 'flex', justifyContent: 'center' }}>
          <div aria-hidden style={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%)', width: 520, height: 520, background: 'radial-gradient(closest-side, rgba(201,169,97,0.12), transparent 70%)', pointerEvents: 'none' }} />
          <HeroSchematic />
          <HeroElementTile />
        </div>
      </div>

      {/* ---- Living System ticker, docked at hero bottom ---- */}
      <HeroTicker />
    </section>
  );
}

/* Decorative signal-green node network behind the tile (aria-hidden, tokens §1 signal). */
function HeroSchematic() {
  const S = 'rgba(70,194,136,0.22)';
  const N = 'rgba(70,194,136,0.55)';
  return (
    <svg
      aria-hidden
      width={560}
      height={560}
      viewBox="0 0 560 560"
      style={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%)', opacity: 0.6, pointerEvents: 'none' }}
    >
      <g stroke={S} strokeWidth={1} fill="none">
        <line x1={60} y1={120} x2={200} y2={230} />
        <line x1={200} y1={230} x2={360} y2={150} />
        <line x1={360} y1={150} x2={500} y2={250} />
        <line x1={200} y1={230} x2={280} y2={400} />
        <line x1={280} y1={400} x2={430} y2={470} />
        <line x1={280} y1={400} x2={120} y2={430} />
        <line x1={360} y1={150} x2={280} y2={400} />
        <line x1={500} y1={250} x2={430} y2={470} />
        <line x1={60} y1={120} x2={120} y2={430} />
      </g>
      <g fill={N}>
        {[[60, 120], [200, 230], [360, 150], [500, 250], [280, 400], [430, 470], [120, 430]].map(([cx, cy]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={2.5} />
        ))}
      </g>
    </svg>
  );
}

/* The Nexsonium element tile — bespoke hero showcase (tokens §7). 1:1, sharp corners. */
function HeroElementTile() {
  return (
    <div className="hero-tile">
      <span aria-hidden className="hero-tile-sweep" />
      <svg width={340} height={340} viewBox="0 0 200 200" role="img" aria-label="Nx — the Nexsonium element tile" style={{ position: 'relative' }}>
        <defs>
          <radialGradient id="nxTileInner" cx="50%" cy="36%" r="80%">
            <stop offset="0%" stopColor="rgba(233,228,216,0.05)" />
            <stop offset="100%" stopColor="rgba(233,228,216,0)" />
          </radialGradient>
        </defs>
        <rect x={1} y={1} width={198} height={198} fill="url(#nxTileInner)" stroke="var(--color-hairline-strong)" strokeWidth={1} />
        <rect x={7} y={7} width={186} height={186} fill="none" stroke="var(--color-hairline)" strokeWidth={1} />
        <text x={16} y={28} fontFamily="var(--font-mono)" fontSize={9} letterSpacing="1.5" fill="#8D8A80">2022</text>
        <text x={183} y={28} textAnchor="end" fontFamily="var(--font-mono)" fontSize={9} letterSpacing="1.5" fill="#56544D">284.07</text>
        <text x={100} y={122} textAnchor="middle" fontFamily="var(--font-serif)" fontSize={78} fill="#E9E4D8">Nx</text>
        <text x={100} y={150} textAnchor="middle" fontFamily="var(--font-mono)" fontSize={9} letterSpacing="3" fill="#8D8A80">NEXSONIUM</text>
        <text x={100} y={166} textAnchor="middle" fontFamily="var(--font-mono)" fontSize={6.5} letterSpacing="1.5" fill="#56544D">AUTONOMOUS OPERATIONS</text>
      </svg>
    </div>
  );
}
```

- [ ] Append to `src/app/globals.css` (pure-CSS reveal + CTA + tile sweep). Mobile-first: opacity-only; desktop layers on the masked transform; reduced-motion overrides both:

```css
/* ===== Hero H1 — LCP element, pure-CSS reveal (Phase 03) ===== */
.hero-h1 {
  margin: 0 0 32px;
  font-family: var(--font-serif);
  font-weight: 400;
  font-size: clamp(56px, 7vw, 92px);
  line-height: 1.04;
  letter-spacing: -0.02em;
  color: var(--color-paper);
  text-wrap: balance;
}
.hero-h1 em { font-style: italic; }
.hero-line { display: block; overflow: hidden; }
.hero-line-inner { display: block; will-change: transform, opacity; }

/* Mobile default: opacity-only, 200ms, plays on first paint (protects LCP). */
.hero-line-inner { opacity: 0; animation: heroFade 200ms cubic-bezier(0.16,1,0.3,1) both; }
.hero-line:nth-child(1) .hero-line-inner { animation-delay: 0ms; }
.hero-line:nth-child(2) .hero-line-inner { animation-delay: 0ms; }
@keyframes heroFade { to { opacity: 1; } }

/* Desktop: masked per-line reveal, 900ms, 80ms stagger. */
@media (min-width: 768px) and (prefers-reduced-motion: no-preference) {
  .hero-line-inner { opacity: 1; transform: translateY(115%); animation: heroLine 900ms cubic-bezier(0.16,1,0.3,1) both; }
  .hero-line:nth-child(1) .hero-line-inner { animation-delay: 0ms; }
  .hero-line:nth-child(2) .hero-line-inner { animation-delay: 80ms; }
  @keyframes heroLine { to { transform: translateY(0); } }
}

/* Reduced-motion: opacity-only, no transform, any width. */
@media (prefers-reduced-motion: reduce) {
  .hero-line-inner { transform: none; opacity: 0; animation: heroFade 200ms linear both; }
}

/* ===== Hero CTAs ===== */
.hero-cta-primary,
.hero-cta-ghost {
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.16em;
  white-space: nowrap;
  padding: 16px 32px;
  border-radius: 2px;
  text-decoration: none;
  transition: background 160ms cubic-bezier(0.16,1,0.3,1), color 160ms cubic-bezier(0.16,1,0.3,1), border-color 160ms cubic-bezier(0.16,1,0.3,1);
}
.hero-cta-primary { background: var(--color-paper); color: var(--color-ink-1); }
.hero-cta-primary:hover { background: var(--color-aurum); color: var(--color-ink-1); }
.hero-cta-ghost { border: 1px solid var(--color-hairline); color: var(--color-paper-dim); }
.hero-cta-ghost:hover { border-color: var(--color-hairline-strong); color: var(--color-paper); }
.hero-cta-primary:focus-visible,
.hero-cta-ghost:focus-visible { outline: 1px solid var(--color-aurum); outline-offset: 2px; }

/* ===== Nx tile + platinum top-edge sweep ===== */
.hero-tile { position: relative; display: inline-block; overflow: hidden; }
.hero-tile-sweep {
  position: absolute; top: 0; left: 0; height: 2px; width: 45%;
  background: linear-gradient(90deg, transparent, rgba(233,228,216,0.5), transparent);
  transform: translateX(-120%);
  animation: heroSweep 5.5s cubic-bezier(0.16,1,0.3,1) infinite;
  pointer-events: none;
}
@keyframes heroSweep { 0% { transform: translateX(-120%); } 55%, 100% { transform: translateX(260%); } }
@media (prefers-reduced-motion: reduce) { .hero-tile-sweep { animation: none; opacity: 0; } }

.hero-particles { z-index: 0; }
```

- [ ] Verify: H1 text is present in server HTML (`curl`/view-source shows the words), no `opacity:0` inline on the H1 root, and no CLS on load.

---

## Task 2 — HeroTicker.tsx + dock behaviour · Labour: Opus

**Files:** `src/components/systems/LivingTicker/HeroTicker.tsx` (new), `src/components/systems/LivingTicker/useTickerDock.ts` (new), edit `src/components/systems/LivingTicker/NavTicker.tsx` (phase-02).

The ticker is a **vertical fade-roll** matching the export: one event line at a time, each new line entering from `translateY(18px)/opacity 0 → 0/1` over 0.6s `EASE`, cycling every 3400ms. The stream comes from the phase-02 `TickerProvider` (`useTicker()`), rewired in Task 3. Heading `LIVE · SYSTEM ACTIVITY` with a pulsing **signal** dot; rate label `418,000 EVENTS/HR` hidden below 640px (§8.9).

- [ ] Create the dock hook. One boolean, derived — no context, no `layoutId`:

```ts
'use client';

import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { useScroll, useMotionValueEvent } from 'motion/react';

/** True when the ticker should live docked in the nav.
 *  Home: docked after scrolling past 60% of the viewport. Every other route: docked from start. */
export function useTickerDock(): boolean {
  const pathname = usePathname();
  const isHome = pathname === '/';
  const { scrollY } = useScroll();
  const [past, setPast] = useState(false);

  useMotionValueEvent(scrollY, 'change', (v) => {
    const threshold = (typeof window !== 'undefined' ? window.innerHeight : 800) * 0.6;
    const next = v > threshold;
    setPast((prev) => (prev === next ? prev : next));
  });

  return isHome ? past : true;
}
```

- [ ] Create `HeroTicker.tsx`. Renders while `!docked`; exits via `AnimatePresence` (420ms) when the user scrolls past the threshold:

```tsx
'use client';

import { m, AnimatePresence } from 'motion/react';
import { EASE } from '@/lib/motion/constants';
import { useTicker } from '@/components/systems/LivingTicker/TickerProvider';
import { useTickerDock } from '@/components/systems/LivingTicker/useTickerDock';
import { TICKER_HEADING, TICKER_RATE_LABEL } from '@/data/ticker-events';

export default function HeroTicker() {
  const docked = useTickerDock();
  const event = useTicker(); // current formatted event string (phase-02 provider, Task-3 engine)

  return (
    <AnimatePresence>
      {!docked && (
        <m.div
          key="hero-ticker"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          transition={{ duration: 0.42, ease: EASE }}
          style={{
            position: 'relative',
            zIndex: 1,
            display: 'flex',
            alignItems: 'center',
            gap: 20,
            width: '100%',
            maxWidth: 1200,
            margin: '0 auto',
            padding: '0 32px 28px',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10, flexShrink: 0, fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.2em', color: 'var(--color-paper-dim)', whiteSpace: 'nowrap' }}>
            <span className="ticker-dot" aria-hidden />
            {TICKER_HEADING}
          </span>

          <div style={{ flex: 1, position: 'relative', height: 60, overflow: 'hidden', minWidth: 0, WebkitMaskImage: 'linear-gradient(90deg, #000 82%, transparent)', maskImage: 'linear-gradient(90deg, #000 82%, transparent)' }}>
            <AnimatePresence mode="popLayout" initial={false}>
              <m.div
                key={event}
                initial={{ y: 18, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -18, opacity: 0 }}
                transition={{ duration: 0.6, ease: EASE }}
                style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', fontFamily: 'var(--font-mono)', fontSize: 12, letterSpacing: '0.08em', color: 'var(--color-paper-dim)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
              >
                {event}
              </m.div>
            </AnimatePresence>
          </div>

          <span className="ticker-rate" style={{ flexShrink: 0, fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.2em', color: 'var(--color-paper-faint)', whiteSpace: 'nowrap' }}>
            {TICKER_RATE_LABEL}
          </span>
        </m.div>
      )}
    </AnimatePresence>
  );
}
```

- [ ] Add the signal dot + responsive rate rule to `globals.css`:

```css
/* Living-ticker signal dot (tokens §1 signal, §6 heartbeat) */
.ticker-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--color-signal); box-shadow: 0 0 8px rgba(70,194,136,0.6); animation: tickerPulse 2.4s ease-in-out infinite; }
@keyframes tickerPulse { 0%, 100% { opacity: 0.55; } 50% { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { .ticker-dot { animation: none; } }
@media (max-width: 640px) { .ticker-rate { display: none; } }
```

- [ ] Edit `NavTicker.tsx` (phase-02) so it renders only while `docked`, sliding in on the handoff. Keep the compact nav styling from phase-02; wrap the render in `AnimatePresence`:

```tsx
// inside NavTicker.tsx — add these imports and gate the render
import { m, AnimatePresence } from 'motion/react';
import { EASE } from '@/lib/motion/constants';
import { useTickerDock } from '@/components/systems/LivingTicker/useTickerDock';
import { useTicker } from '@/components/systems/LivingTicker/TickerProvider';

export default function NavTicker() {
  const docked = useTickerDock();
  const event = useTicker();
  return (
    <AnimatePresence>
      {docked && (
        <m.div
          key="nav-ticker"
          initial={{ opacity: 0, x: 16, width: 0 }}
          animate={{ opacity: 1, x: 0, width: 'auto' }}
          exit={{ opacity: 0, x: 16, width: 0 }}
          transition={{ duration: 0.42, ease: EASE }}
          style={{ display: 'flex', alignItems: 'center', gap: 8, overflow: 'hidden', maxWidth: 320 }}
        >
          <span className="ticker-dot" aria-hidden />
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.06em', color: 'var(--color-paper-dim)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {event}
          </span>
        </m.div>
      )}
    </AnimatePresence>
  );
}
```

- [ ] Verify at 1440px: at top of Home, HeroTicker visible, no NavTicker. Scroll past ~60% viewport → HeroTicker fades out, NavTicker slides into the nav (≈420ms), both show the SAME current event. Navigate to `/platform` → NavTicker docked from first paint. Reduced-motion: no dot pulse, roll degrades to instant swap.

---

## Task 3 — ticker-events.ts (no-repeat-in-5-min engine) · Labour: Opus

**File:** `src/data/ticker-events.ts` (new). Edit `TickerProvider.tsx` to consume it.

Template-composed events (verb × system × agent-id ranges × jittered micro-metrics) yielding **>100 combos**, with a **recent-set TTL of 5 minutes** so no line repeats within 5 min. **Number discipline (risk 6):** the site's **NUMBERS LEDGER** (claim-class figures from `copy.md`) is a frozen whitelist; the stream emits only **operational-telemetry** micro-values (agent ids, per-run seconds, per-run item counts) that are guarded to never string-collide with a ledger claim number. The one ledger number in the ticker UI is the rate label `418,000 EVENTS/HR`, used with its exact meaning. The 8 canonical seed events are kept **verbatim** from the export.

```ts
// src/data/ticker-events.ts
// Living System ticker — deterministic-format, template-composed event engine.
// Number discipline: see NUMBERS LEDGER in design/copy.md. The stream emits ONLY
// operational telemetry (agent ids, per-run seconds/counts) guarded against ledger collisions.

export const TICKER_HEADING = 'LIVE · SYSTEM ACTIVITY';
export const TICKER_RATE_LABEL = '418,000 EVENTS/HR';

/** Claim-class figures from copy.md §NUMBERS LEDGER. These may NEVER appear as a jittered
 *  in-stream micro-value (each carries exactly one site-wide meaning). Referenced by
 *  check-content.mjs and by the collision guard below. */
export const LEDGER_WHITELIST: readonly string[] = Object.freeze([
  '418,000', '47', '31', '4.1', '99.99', '12', '62', '200', '214',
  '14.2', '11', '6', '99.7', '41,000', '50', '118,000', '60', '3.1', // Castellan set (3.1 = overbilling %)
  '9', '4', '61', '34', '6,800', '22', // Marren set (22 = denial % / sources)
  '6.5', '81', '2.4', '2,100', // Arclight set (2.4 = freight %)
  '12,400', '73', '1.9', // Sovereign set (1.9 = triage seconds claim)
  '120', '480', '50,000', '1', '70', // Pricing
  '7', '24', '90', '30', '40', // Security / demo / ops
]);

/** The 8 locked seed events, verbatim from export/Nexsonium - Home.html. */
export const SEED_EVENTS: readonly string[] = Object.freeze([
  'AGENT NX-114 · RECONCILED 2,341 INVOICES · SAP S/4HANA · 3.1S',
  'AGENT NX-067 · PRIOR-AUTH APPROVED · EPIC · 4.2S',
  'AGENT NX-231 · REBOOKED 14 SHIPMENTS · ORACLE TMS · 2.4S',
  'AGENT NX-019 · EVIDENCE EXPORTED · Q2 AUDIT · 0 EXCEPTIONS',
  'AGENT NX-152 · CLAIM TRIAGED · SEVERITY 2 · GUIDEWIRE · 1.9S',
  'AGENT NX-088 · 3-WAY PO MATCH · NETSUITE · 1.8S',
  'AGENT NX-203 · ACCESS REVIEW CLOSED · 412 ACCOUNTS · OKTA',
  'AGENT NX-045 · FORECAST RECONCILED · ANAPLAN · 5.0S',
]);

type Metric =
  | { kind: 'seconds' }              // "N.NS" runtime
  | { kind: 'count'; unit: string }  // "N,NNN UNIT"
  | { kind: 'literal'; text: string }; // fixed tail, e.g. "0 EXCEPTIONS"

interface Template {
  verb: string;
  systems: readonly string[];
  metric: Metric;
}

const SYSTEMS = {
  erp: ['SAP S/4HANA', 'ORACLE EBS', 'NETSUITE', 'MICROSOFT DYNAMICS', 'WORKDAY FINS', 'SAP ARIBA', 'COUPA'],
  ehr: ['EPIC', 'CERNER', 'MEDITECH'],
  tms: ['ORACLE TMS', 'BLUE YONDER', 'MANHATTAN TMS'],
  ins: ['GUIDEWIRE', 'DUCK CREEK'],
  itsm: ['SERVICENOW', 'JIRA SM'],
  iam: ['OKTA', 'AZURE AD', 'PING'],
  plan: ['ANAPLAN', 'BLACKLINE', 'KYRIBA'],
} as const;

const TEMPLATES: readonly Template[] = Object.freeze([
  { verb: 'RECONCILED', systems: SYSTEMS.erp, metric: { kind: 'count', unit: 'INVOICES' } },
  { verb: 'POSTED', systems: SYSTEMS.erp, metric: { kind: 'count', unit: 'JOURNALS' } },
  { verb: '3-WAY PO MATCH', systems: SYSTEMS.erp, metric: { kind: 'seconds' } },
  { verb: 'INTERCOMPANY MATCHED', systems: SYSTEMS.plan, metric: { kind: 'count', unit: 'LEDGERS' } },
  { verb: 'FORECAST RECONCILED', systems: SYSTEMS.plan, metric: { kind: 'seconds' } },
  { verb: 'CLOSE TASK COMPLETED', systems: SYSTEMS.plan, metric: { kind: 'seconds' } },
  { verb: 'PRIOR-AUTH APPROVED', systems: SYSTEMS.ehr, metric: { kind: 'seconds' } },
  { verb: 'CLAIM TRIAGED', systems: SYSTEMS.ins, metric: { kind: 'literal', text: 'SEVERITY 2' } },
  { verb: 'DENIAL APPEALED', systems: SYSTEMS.ehr, metric: { kind: 'literal', text: 'EVIDENCE ATTACHED' } },
  { verb: 'CREDENTIAL VERIFIED', systems: SYSTEMS.ehr, metric: { kind: 'count', unit: 'SOURCES' } },
  { verb: 'REBOOKED', systems: SYSTEMS.tms, metric: { kind: 'count', unit: 'SHIPMENTS' } },
  { verb: 'FREIGHT AUDITED', systems: SYSTEMS.tms, metric: { kind: 'count', unit: 'INVOICES' } },
  { verb: 'CUSTOMS PACKET ASSEMBLED', systems: SYSTEMS.tms, metric: { kind: 'seconds' } },
  { verb: 'ENDORSEMENT PROCESSED', systems: SYSTEMS.ins, metric: { kind: 'seconds' } },
  { verb: 'BORDEREAU BUILT', systems: SYSTEMS.ins, metric: { kind: 'literal', text: 'TREATY-READY' } },
  { verb: 'FIELD-TICKET VALIDATED', systems: SYSTEMS.erp, metric: { kind: 'count', unit: 'TICKETS' } },
  { verb: 'EMISSIONS FILED', systems: SYSTEMS.itsm, metric: { kind: 'literal', text: 'ON SCHEDULE' } },
  { verb: 'ACCESS REVIEW CLOSED', systems: SYSTEMS.iam, metric: { kind: 'count', unit: 'ACCOUNTS' } },
  { verb: 'EVIDENCE EXPORTED', systems: SYSTEMS.itsm, metric: { kind: 'literal', text: '0 EXCEPTIONS' } },
  { verb: 'INCIDENT AUTO-RESOLVED', systems: SYSTEMS.itsm, metric: { kind: 'seconds' } },
]);

const rand = (min: number, max: number) => min + Math.random() * (max - min);
const pick = <T,>(arr: readonly T[]) => arr[Math.floor(Math.random() * arr.length)];

/** Micro-value pools chosen to avoid string-collision with the ledger whitelist. */
function seconds(): string {
  // 0.7–6.4s, one decimal; retried by guard if it ever normalises to a ledger figure.
  return `${rand(0.7, 6.4).toFixed(1)}S`;
}
function count(unit: string): string {
  const n = Math.floor(rand(37, 3900));
  return `${n.toLocaleString('en-US')} ${unit}`;
}
function agentId(): string {
  // NX-000..NX-299 — agent ids are not ledger figures.
  return `NX-${String(Math.floor(rand(1, 299))).padStart(3, '0')}`;
}

/** True if any bare number in the composed string matches a ledger claim value. */
function collidesWithLedger(s: string): boolean {
  const nums = s.match(/\d[\d,]*(?:\.\d+)?/g) ?? [];
  return nums.some((n) => LEDGER_WHITELIST.includes(n));
}

function composeOnce(): string {
  const t = pick(TEMPLATES);
  const system = pick(t.systems);
  let tail: string;
  if (t.metric.kind === 'seconds') tail = seconds();
  else if (t.metric.kind === 'count') tail = count(t.metric.unit);
  else tail = t.metric.text;
  return `AGENT ${agentId()} · ${t.verb} · ${system} · ${tail}`;
}

/** Creates a stream whose next() never repeats within `ttlMs` (default 5 min) and never
 *  emits a ledger-colliding number. Seeds the queue with the 8 canonical events first. */
export function createTickerStream(ttlMs = 5 * 60 * 1000) {
  const recent = new Map<string, number>(); // event -> expiry ts
  let seedIndex = 0;

  const remember = (e: string) => recent.set(e, Date.now() + ttlMs);
  const isRecent = (e: string) => {
    const exp = recent.get(e);
    if (exp === undefined) return false;
    if (exp <= Date.now()) { recent.delete(e); return false; }
    return true;
  };

  function next(): string {
    // Play the 8 locked seeds first, once each, then compose.
    if (seedIndex < SEED_EVENTS.length) {
      const e = SEED_EVENTS[seedIndex++];
      remember(e);
      return e;
    }
    for (let attempt = 0; attempt < 40; attempt++) {
      const candidate = composeOnce();
      if (!isRecent(candidate) && !collidesWithLedger(candidate)) {
        remember(candidate);
        return candidate;
      }
    }
    // Extremely unlikely fallback: force-clear the oldest and return a fresh compose.
    recent.clear();
    const c = composeOnce();
    remember(c);
    return c;
  }

  return { next };
}

// Dev-time invariant (runs in non-prod builds): the template space is large and ledger-clean.
export function __assertTickerSpace(sampleSize = 500): { unique: number; collisions: number } {
  const seen = new Set<string>();
  let collisions = 0;
  for (let i = 0; i < sampleSize; i++) {
    const c = composeOnce();
    if (collidesWithLedger(c)) collisions++;
    seen.add(c);
  }
  return { unique: seen.size, collisions };
}
```

- [ ] Edit `TickerProvider.tsx` (phase-02) to drive the context from `createTickerStream()`:

```tsx
// inside TickerProvider.tsx
'use client';
import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { createTickerStream } from '@/data/ticker-events';

const TickerContext = createContext<string>('');
export const useTicker = () => useContext(TickerContext);

export function TickerProvider({ children }: { children: React.ReactNode }) {
  const stream = useMemo(() => createTickerStream(), []);
  const [event, setEvent] = useState<string>(() => stream.next());
  const streamRef = useRef(stream);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const period = reduced ? 5200 : 3400; // export cadence 3400ms
    const id = window.setInterval(() => setEvent(streamRef.current.next()), period);
    return () => window.clearInterval(id);
  }, []);

  return <TickerContext.Provider value={event}>{children}</TickerContext.Provider>;
}
```

- [ ] Verify: run a Node/dev assert — `__assertTickerSpace(500)` returns `unique > 100` and `collisions === 0`. Observe the live ticker 5+ minutes (Task 8 / phase-11) for zero repeats. `check-content.mjs` (phase-10) imports `LEDGER_WHITELIST`; no rendered number outside it.

---

## Task 4 — LogoWall.tsx (quiet grayscale client row) · Labour: Sonnet

**File:** `src/components/sections/home/LogoWall.tsx` (new).

Label **RUNNING OPERATIONS AT** (`copy.md` §1 — NOT the prompt's "POWERING…"). One quiet row, 8 invented enterprise wordmarks + a 9th mono cell **+ 39 MORE IN PRODUCTION**. Grayscale (`paper-dim`), hairline grid, auto-fit (§8.9). Wordmarks rendered as SVG `<text>` (Instrument Serif) exactly as the export. Stagger fade-up 70ms (tokens §6).

```tsx
'use client';

import { m } from 'motion/react';
import { EASE } from '@/lib/motion/constants';

const CLIENTS = [
  'Halvorsen & Co',
  'Castellan Energy',
  'Marren Health',
  'Sovereign Re',
  'Arclight Logistics',
  'Okabe Industrial',
  'Helvig Marine',
  'Tessera Bank',
] as const;

function Wordmark({ name }: { name: string }) {
  return (
    <svg width={160} height={40} viewBox="0 0 180 44" role="img" aria-label={name}>
      <text x={90} y={28} textAnchor="middle" fontFamily="var(--font-serif)" fontSize={19} fill="var(--color-paper-dim)">
        {name}
      </text>
    </svg>
  );
}

export default function LogoWall() {
  return (
    <section aria-label="Clients" style={{ borderTop: '1px solid var(--color-hairline)' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '96px 32px' }}>
        <p style={{ margin: '0 0 40px', fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.2em', color: 'var(--color-paper-faint)' }}>
          RUNNING OPERATIONS AT
        </p>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            borderTop: '1px solid var(--color-hairline)',
            borderLeft: '1px solid var(--color-hairline)',
          }}
        >
          {CLIENTS.map((name, i) => (
            <m.div
              key={name}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.8, ease: EASE, delay: i * 0.07 }}
              className="logo-cell"
              style={{ height: 96, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRight: '1px solid var(--color-hairline)', borderBottom: '1px solid var(--color-hairline)' }}
            >
              <Wordmark name={name} />
            </m.div>
          ))}
          {/* 9th cell — mono, not a wordmark */}
          <m.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.8, ease: EASE, delay: CLIENTS.length * 0.07 }}
            style={{ height: 96, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 16px', borderRight: '1px solid var(--color-hairline)', borderBottom: '1px solid var(--color-hairline)' }}
          >
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.16em', color: 'var(--color-paper-faint)', textAlign: 'center' }}>+ 39 MORE IN PRODUCTION</span>
          </m.div>
        </div>
      </div>
    </section>
  );
}
```

- [ ] Add hover brighten to `globals.css`: `.logo-cell:hover svg text { fill: var(--color-paper); transition: fill 160ms cubic-bezier(0.16,1,0.3,1); }`
- [ ] Verify: exactly one quiet row, 9 cells, grayscale at rest, brighten on hover; grid reflows via auto-fit at 375px (no fixed columns).

---

## Task 5 — ParticleField.tsx (canvas-2D aurum embers) · Labour: Sonnet

**File:** `src/components/systems/ParticleField.tsx` (new).

Aurum ember field: **48–70 motes desktop / ~20 mobile**, alpha **0.05–0.14** (atmosphere tier — does NOT breach one-aurum-per-viewport), slow upward drift + sinusoidal sway + rare twinkle. DPR cap **1.5**; delta-time loop; **zero per-frame allocations** (pre-allocated `Float32Array` buffers). Pauses via `IntersectionObserver` + `visibilitychange`. **Static single frame** when reduced-motion / `saveData` / `hardwareConcurrency ≤ 4`. Imported by Hero via `next/dynamic ssr:false` and mounted post-idle (Task 1).

```tsx
'use client';

import { useEffect, useRef } from 'react';

interface Props {
  className?: string;
  density?: number;
}

export default function ParticleField({ className, density }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const saveData = (navigator as unknown as { connection?: { saveData?: boolean } }).connection?.saveData === true;
    const lowCore = (navigator.hardwareConcurrency ?? 8) <= 4;
    const isMobile = window.matchMedia('(max-width: 767px)').matches;
    const staticMode = reduced || saveData || lowCore;

    const DPR = Math.min(window.devicePixelRatio || 1, 1.5);
    const COUNT = density ?? (isMobile ? 20 : Math.round(48 + Math.random() * 22)); // 48–70

    // Pre-allocated buffers — no object creation inside the RAF loop.
    const px = new Float32Array(COUNT);
    const py = new Float32Array(COUNT);
    const pv = new Float32Array(COUNT);   // upward px/s
    const pph = new Float32Array(COUNT);  // sway phase
    const psw = new Float32Array(COUNT);  // sway freq
    const pa = new Float32Array(COUNT);   // base alpha
    const psz = new Float32Array(COUNT);  // radius
    const ptw = new Float32Array(COUNT);  // twinkle timer

    let width = 0;
    let height = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * DPR));
      canvas.height = Math.max(1, Math.floor(height * DPR));
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    };

    const seed = () => {
      for (let i = 0; i < COUNT; i++) {
        px[i] = Math.random() * width;
        py[i] = Math.random() * height;
        pv[i] = 6 + Math.random() * 12;
        pph[i] = Math.random() * Math.PI * 2;
        psw[i] = 0.15 + Math.random() * 0.5;
        pa[i] = 0.05 + Math.random() * 0.09; // 0.05–0.14
        psz[i] = 0.6 + Math.random() * 1.4;
        ptw[i] = Math.random() * 6;
      }
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < COUNT; i++) {
        const sway = Math.sin(t * psw[i] + pph[i]) * 8;
        let a = pa[i];
        if (ptw[i] < 0.35) a = Math.min(0.18, a + (0.35 - ptw[i]) * 0.25); // rare twinkle
        ctx.beginPath();
        ctx.arc(px[i] + sway, py[i], psz[i], 0, Math.PI * 2);
        ctx.fillStyle = `rgba(201,169,97,${a.toFixed(3)})`;
        ctx.fill();
      }
    };

    resize();
    seed();

    if (staticMode) {
      draw(0);
      const onResize = () => { resize(); seed(); draw(0); };
      window.addEventListener('resize', onResize);
      return () => window.removeEventListener('resize', onResize);
    }

    let raf = 0;
    let last = 0;
    let t = 0;
    let running = false;
    let onScreen = true;

    const loop = (now: number) => {
      if (!running) return;
      if (!last) last = now;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt;
      for (let i = 0; i < COUNT; i++) {
        py[i] -= pv[i] * dt;
        ptw[i] -= dt;
        if (ptw[i] < 0) ptw[i] = 4 + Math.random() * 8;
        if (py[i] < -4) { py[i] = height + 4; px[i] = Math.random() * width; }
      }
      draw(t);
      raf = requestAnimationFrame(loop);
    };

    const start = () => { if (!running) { running = true; last = 0; raf = requestAnimationFrame(loop); } };
    const stop = () => { running = false; cancelAnimationFrame(raf); };

    const io = new IntersectionObserver((entries) => {
      onScreen = entries[0]?.isIntersecting ?? true;
      if (onScreen && document.visibilityState === 'visible') start(); else stop();
    }, { threshold: 0 });
    io.observe(canvas);

    const onVis = () => {
      if (document.visibilityState === 'visible' && onScreen) start(); else stop();
    };
    document.addEventListener('visibilitychange', onVis);

    const onResize = () => resize();
    window.addEventListener('resize', onResize);

    start();

    return () => {
      stop();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('resize', onResize);
    };
  }, [density]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={className}
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
    />
  );
}
```

- [ ] Verify: DevTools Performance — steady ~60fps on desktop, no growing heap (zero allocations). Scroll hero off-screen → RAF stops. Switch tabs → stops. Emulate reduced-motion → single static frame, no RAF.

---

## Task 6 — InkFluidLayer.tsx (desktop-only WebGL ink-fluid shader) · Labour: Opus

**Files:** `src/components/systems/InkFluidLayer.tsx` (gate wrapper, new), `src/components/systems/ink-fluid/InkFluidScene.tsx` (R3F chunk, new). Install deps first.

Slow monochrome ink volumes graded to the Ink & Aurum palette, **behind the hero ONLY**. `InkFluidLayer` runs the capability gate **before** importing the scene, so `three`/`@react-three/fiber` are the ONLY imports in `InkFluidScene.tsx` and that chunk **never ships to mobile** (risk 2). Gate = desktop ≥1024px AND `hardwareConcurrency > 4` AND no reduced-motion AND no `saveData`. Mounted post-idle. DPR capped 1.5. Pauses off-screen (frameloop → `never`). When the gate fails, nothing mounts — `ParticleField` remains the atmosphere.

- [ ] Install (from repo root, PowerShell): `cd "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"; npm install three @react-three/fiber@^9; npm install -D @types/three`

- [ ] `InkFluidLayer.tsx` — gate + dynamic import (no `three` import here):

```tsx
'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';

const InkFluidScene = dynamic(() => import('@/components/systems/ink-fluid/InkFluidScene'), { ssr: false });

function isCapable(): boolean {
  if (typeof window === 'undefined') return false;
  const desktop = window.matchMedia('(min-width: 1024px)').matches;
  const cores = navigator.hardwareConcurrency ?? 0;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData = (navigator as unknown as { connection?: { saveData?: boolean } }).connection?.saveData === true;
  return desktop && cores > 4 && !reduced && !saveData;
}

export default function InkFluidLayer() {
  const [enabled, setEnabled] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);

  // Gate + idle-mount: the scene chunk is only requested when the gate passes.
  useEffect(() => {
    if (!isCapable()) return;
    const w = window as unknown as { requestIdleCallback?: (cb: () => void) => number };
    const id = w.requestIdleCallback ? w.requestIdleCallback(() => setEnabled(true)) : window.setTimeout(() => setEnabled(true), 400);
    return () => {
      if (w.requestIdleCallback) (window as unknown as { cancelIdleCallback?: (h: number) => void }).cancelIdleCallback?.(id as number);
      else clearTimeout(id as number);
    };
  }, []);

  // Pause when the hero scrolls off-screen.
  useEffect(() => {
    const el = containerRef.current;
    if (!el || !enabled) return;
    const io = new IntersectionObserver((e) => setVisible(e[0]?.isIntersecting ?? true), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={containerRef}
      aria-hidden
      style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none', opacity: 0.7 }}
    >
      <InkFluidScene paused={!visible} />
    </div>
  );
}
```

- [ ] `ink-fluid/InkFluidScene.tsx` — the R3F canvas + shader (the only `three`/R3F module):

```tsx
'use client';

import { Canvas, useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';

const VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float u_time;
  uniform vec2  u_res;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 345.45));
    p += dot(p, p + 34.345);
    return fract(p.x * p.y);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0;
    float amp = 0.5;
    for (int i = 0; i < 5; i++) {
      v += amp * noise(p);
      p *= 2.02;
      amp *= 0.5;
    }
    return v;
  }
  void main() {
    vec2 uv = vUv;
    float aspect = u_res.x / max(1.0, u_res.y);
    uv.x *= aspect;
    float t = u_time * 0.03;

    // Domain-warped ink volumes (slow).
    vec2 q = vec2(fbm(uv * 1.6 + vec2(0.0, t)), fbm(uv * 1.6 + vec2(5.2, -t)));
    vec2 r = vec2(
      fbm(uv * 1.6 + 3.0 * q + vec2(1.7, 9.2) + t * 0.6),
      fbm(uv * 1.6 + 3.0 * q + vec2(8.3, 2.8) - t * 0.5)
    );
    float v = fbm(uv * 1.6 + 2.5 * r);
    v = smoothstep(0.25, 0.95, v);

    vec3 ink   = vec3(0.027, 0.027, 0.035); // ink-0  #070709
    vec3 slate = vec3(0.086, 0.094, 0.118); // cool volume
    vec3 paper = vec3(0.914, 0.894, 0.847); // paper  #E9E4D8 wisp
    vec3 aur   = vec3(0.612, 0.486, 0.235); // aurum-deep #9C7C3C core hint

    vec3 col = mix(ink, slate, v);
    col = mix(col, paper, smoothstep(0.72, 0.98, v) * 0.06);
    col += aur * smoothstep(0.9, 1.0, length(r)) * 0.02;

    // Vignette so edges fall back to pure ink.
    vec2 c = vUv - 0.5;
    float vig = smoothstep(0.9, 0.2, dot(c, c) * 2.2);
    col = mix(ink, col, vig);

    gl_FragColor = vec4(col, 1.0);
  }
`;

function InkPlane() {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({ u_time: { value: 0 }, u_res: { value: new THREE.Vector2(1, 1) } }),
    []
  );

  useFrame((state, delta) => {
    if (!mat.current) return;
    mat.current.uniforms.u_time.value += delta;
    const size = state.size;
    mat.current.uniforms.u_res.value.set(size.width, size.height);
  });

  return (
    <mesh>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={mat}
        vertexShader={VERT}
        fragmentShader={FRAG}
        uniforms={uniforms}
        depthWrite={false}
        depthTest={false}
      />
    </mesh>
  );
}

export default function InkFluidScene({ paused }: { paused: boolean }) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop={paused ? 'never' : 'always'}
      gl={{ antialias: false, powerPreference: 'low-power', alpha: true }}
      orthographic
      camera={{ position: [0, 0, 1] }}
      style={{ width: '100%', height: '100%' }}
    >
      <InkPlane />
    </Canvas>
  );
}
```

- [ ] **Document (do not skip):** confirm in the phase-11 bundle report that the `three`/R3F chunk is a **separate async chunk** and is NOT present in the mobile first-load JS. On mobile the gate returns false → `InkFluidScene` is never imported → chunk never fetched.
- [ ] Verify (desktop ≥1024, cores >4): ink volumes drift slowly behind the hero, subtle, never fighting the H1 contrast. Scroll away → frameloop `never` (GPU idle). Emulate 375px / reduced-motion / DevTools 4-core → layer absent, ParticleField remains.

---

## Task 7 — Wire the Home route · Labour: Sonnet

**File:** edit `src/app/page.tsx` (phase-02 stub).

Render `<Hero/>` then `<LogoWall/>`, and keep the below-fold as labelled stubs for phases 04–05 so the page is coherent and `crawl-links.mjs` stays green.

```tsx
import Hero from '@/components/sections/home/Hero';
import LogoWall from '@/components/sections/home/LogoWall';

export default function HomePage() {
  return (
    <>
      <Hero />
      <LogoWall />

      {/* Below-fold — built in phases 04–05. Stubs keep the page coherent. */}
      <section aria-label="The Platform" data-stub="phase-04" style={{ minHeight: '60vh', borderTop: '1px solid var(--color-hairline)' }} />
      <section aria-label="In Production" data-stub="phase-05" style={{ minHeight: '60vh', borderTop: '1px solid var(--color-hairline)' }} />
    </>
  );
}
```

- [ ] If `page.tsx` needs `'use client'` — it does NOT; `Hero`/`LogoWall` are client components imported into a server page (correct: keeps the route a server component, client islands below).
- [ ] Verify: `/` renders hero + logo wall + stubs; no hydration warnings; nav/footer (phase-02) intact.

---

## Task 8 — Verification & deliverable screenshots · Labour: Sonnet (boss reviews)

Run all from the repo root (PowerShell, path double-quoted).

- [ ] **Build green:** `cd "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"; npm run build` — zero TS-strict errors, no build warnings from the new files.
- [ ] **Dev walkthrough:** `npm run dev`, open `http://localhost:3000/`. Confirm: eyebrow "Nx" is the only resting aurum; H1 masked reveal on desktop / opacity-only on 375px; CTAs (paper→aurum hover, ghost→brighten); ticker roll + dock handoff; logo wall; particles; ink shader (desktop only).
- [ ] **Mobile-LCP check (risk 5 gate):** Lighthouse mobile on `/` (or `npx unlighthouse` / Chrome DevTools Lighthouse, mobile preset). Assert:
  - LCP element = the H1 (`.hero-h1`) — confirmed in the "Largest Contentful Paint element" audit. (Site has **no raster images**, so the H1 is the only LCP candidate.)
  - LCP healthy (target < 2.5s; expect well under, opacity-only reveal).
  - Network tab (mobile emulation): the `three`/R3F chunk is **not** requested; `InkFluidScene` chunk absent.
  - CLS ≈ 0 (reserved line-box heights).
- [ ] **Ticker no-repeat:** in dev, run the assert (`node -e "import('./src/data/ticker-events.ts')..."` via a tiny scratch script, or a Vitest) — `__assertTickerSpace(500)` → `unique > 100`, `collisions === 0`. Leave the ticker running 5 min → no visible repeat.
- [ ] **Screenshots (THE DELIVERABLE):** with dev/preview server up, run Playwright to capture the hero:
  - `node scripts/screenshot-compare.mjs --route / --viewport 1440x900 --out design/reference/_actual/home-hero-1440.png`
  - `node scripts/screenshot-compare.mjs --route / --viewport 375x812 --out design/reference/_actual/home-hero-375.png`
  - (If `screenshot-compare.mjs` lacks flags, use Playwright MCP: `browser_navigate` → `browser_resize 1440×900` → `browser_take_screenshot`; repeat at 375×812.)
- [ ] **Screenshot-compare** hero vs `design/reference/home/` baselines (1440 + 375): type scale, section rhythm, hairline weights, **aurum-count-per-viewport = 1 (eyebrow Nx)**, copy verbatim, tile composition. Note the additive living layers (particles/shader/sweep/dock) that intentionally exceed the static baseline.
- [ ] **Present both PNGs to the boss** as the sign-off deliverable — the boss forwards them to the user before Phase 04.

---

## Final Task — STOP — boss review + git commit

- [ ] **STOP.** Do not proceed to Phase 04. Present to the boss (Fable): the diff of every file, the mobile Lighthouse LCP result (element = H1, shader excluded), and the two hero PNGs (1440px + 375px).
- [ ] Boss reviews against `design/reference/home/` and the exit criteria below. On approval, boss makes the commit (labour never runs git):
  ```
  cd "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
  git add -A
  git commit -m "$(cat <<'EOF'
  feat(home): phase-03 hero — masked H1 (LCP), ticker dock, logo wall, particle field, WebGL ink-fluid shader

  - Hero: pure-CSS masked serif H1 (desktop) / opacity-200ms (mobile+reduced) — LCP element, no raster images
  - HeroTicker + useTickerDock: scroll handoff to NavTicker via AnimatePresence (420ms), no cross-route layoutId
  - ticker-events.ts: template-composed no-repeat-5min engine (>100 combos), ledger-collision guarded
  - LogoWall: 8 wordmarks + "+ 39 MORE IN PRODUCTION", auto-fit grayscale row
  - ParticleField: canvas-2D aurum embers, zero per-frame alloc, IO/visibility pause, static on reduced/low-end
  - InkFluidLayer: desktop-only R3F ink shader behind hero, capability-gated, chunk never ships to mobile

  Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>
  EOF
  )"
  ```

## Exit criteria

- Hero matches `export/Nexsonium - Home.html` in copy (verbatim, curly punctuation, ledger numbers) and layout, and adds particles + shader + top-edge sweep + ticker dock.
- Mobile LCP healthy; LCP element = the H1; the `three`/R3F chunk is excluded from mobile first-load JS.
- Ticker never repeats within 5 min; no rendered number outside the NUMBERS LEDGER.
- Aurum appears exactly once per hero viewport (eyebrow "Nx"); atmosphere layers stay ≤0.14 alpha.
- Both hero screenshots (1440px + 375px) captured and ready for the user's sign-off.

---

## Notes / open questions for the boss

1. **Three prompt labels overridden by `copy.md` law (applied in code):** logo label = **RUNNING OPERATIONS AT** (not "POWERING OPERATIONS AT"); CTAs = **REQUEST A DEMO** + **PLATFORM BRIEF →** (not "Book a demo"/"Watch the film" — there is no film in the copy); trust label = **SOC 2 TYPE II · ISO 27001 · 99.99% UPTIME** (not "TRUSTED IN 40+ COUNTRIES"). `copy.md` verbatim + `check-content.mjs` require these exact strings. Flagging in case the user wants the alternates — that would need a `copy.md` v1.2 change first.
2. **H1 reveal is pure CSS, not the `RevealLines` primitive.** Deliberate risk-5 specialisation: CSS plays on first paint without waiting for hydration, giving the best mobile LCP and no CLS. Uses a fixed 2-line split ("The element of" / "*autonomous* operations."). If the design's serif wraps differently at some widths a phrase may occupy two visual rows inside one masked block — acceptable (reveals as a unit). Confirm the 2-line split reads correctly at 1440px in Task 8.
3. **Ticker number-discipline resolution:** in-stream values are treated as *operational telemetry* (per-run seconds/counts/agent-ids), a distinct class from the site's *claim ledger*; a runtime guard rejects any composed line whose numbers string-match a ledger figure, and the 8 export seeds are grandfathered verbatim. The one ledger figure in the ticker UI is the rate label. If the boss wants the seeds' small numbers (3.1S, 1.9S, 2.4S) also de-collided, say so — that edits the locked export events.
4. **New deps:** `three` + `@react-three/fiber@^9` enter the repo here, confined to the ink-fluid chunk. Confirm `@react-three/fiber@^9` (React-19 line) resolves cleanly on the Windows space-containing path during Task 6 install.
5. **`NavTicker`/`TickerProvider` edits touch phase-02 files.** Small, additive (dock hook + engine data source). If phase-02 named the hook `useTickerStream` or similar, adapt the import and log the deviation.
