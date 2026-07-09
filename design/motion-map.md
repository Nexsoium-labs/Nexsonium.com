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
