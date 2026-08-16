# ADR-007 — Locked tokens are amendable when they conflict with the a11y gate

Status: Accepted · 2026-07-10 · Phase-11 (a11y branch)

## Context
`design/tokens.md` was locked 2026-07-08 ("Ink & Aurum", v1.1). axe confirmed a WCAG AA
color-contrast failure on `--paper-faint` (`#56544D`): **2.65:1** against `#070709` (down to
2.44:1 against `#131318`, the lightest ink surface) — WCAG AA normal text requires **4.5:1**.
The token is used site-wide for informational tertiary text: mono-label eyebrows and section
indices, the footer tagline, captions, the pricing `/yr` suffix, and several inline-styled
simulation components (`DashboardInGlass.tsx`, `ScrollFilm.tsx`) that hardcode the same hex as
a local `PAPER_FAINT` constant. All six axe-tested pages failed.

A single-value fix (just brightening `--paper-faint` in place) would have silently
repurposed the *locked* aesthetic token everywhere it's used, including any future decorative
use, and offered no way to keep a genuinely-decorative, non-text mark at its original darker
value. A no-op (leaving it failing) is not acceptable: a11y is not optional.

## Decision
**Locked tokens are amendable when they conflict with the a11y gate — a11y outranks
aesthetic lock.** Concretely, `--paper-faint` is **split** into two tokens (tokens.md v1.2,
§8.11):

- **`--faint-text` (`#88827A`)** — the compliant value for ALL informational/tertiary TEXT.
  Verified ≥4.5:1 against every ink surface the token sits on, with a real margin (not a
  knife's-edge pass):
  | Background | Ratio |
  |---|---|
  | `#070709` (ink-0) | 5.291:1 |
  | `#0c0c10` (ink-1) | 5.132:1 |
  | `#0c0b0d` | 5.163:1 |
  | `#131318` (ink-2, lightest) | 4.868:1 |

  (`#807D75`, the initially-proposed value, technically cleared all four at 4.50–4.90:1 but
  passed the lightest surface by only +0.004 and *failed* against the translucent
  `rgba(233,228,216,0.02)` card fill composited over ink-2 — too fragile a margin for a
  production a11y fix. `#88827A` keeps the same warm, desaturated hue family — R≥G≥B — and
  clears every surface, including that composited fill, with margin to spare.)

- **`--paper-faint-decorative` (`#56544D`)** — the ORIGINAL, non-compliant value, retained
  ONLY for non-text decorative marks (bullet dashes, glyph ornaments, hairline-adjacent icon
  strokes). Every use MUST carry `aria-hidden="true"` (or an aria-hidden ancestor), enforced
  best-effort by `scripts/faint-decorative-gate.mjs` (`npm run qa:faint`) and authoritatively
  by the runtime axe gate.

`--color-paper-faint` (and the `text-paper-faint` Tailwind utility / bare `--paper-faint` CSS
var it drives) now **resolves through `--color-faint-text`** — every existing
`text-paper-faint` call site (44 components) and every `var(--paper-faint)` inline-style call
site (the ScenarioDemo tree) become compliant with **zero per-component edits**. Only sites
using a hardcoded local `PAPER_FAINT` JS constant (`DashboardInGlass.tsx`, `ScrollFilm.tsx`)
needed a direct edit, since a hardcoded hex can't be repointed by a CSS var change.

Hierarchy is preserved **without darkening**: the faint tier still reads below `--paper-dim`
(`#8D8A80`) purely through the existing `mono-label` utility (11px, uppercase, +0.2em
tracking) and reduced size/weight at each call site — never through contrast.

## Consequences
- `design/tokens.md` is amended to v1.2 (§8.11); the locked v1.1 aesthetic is otherwise
  untouched. This is a narrow, cited amendment, not a re-open of the whole lock.
- Every text node previously rendered in `#56544D` now renders in `#88827A` — a small,
  intentional visual lightening of tertiary text, not a redesign.
- Five decorative-only marks were identified and confirmed `aria-hidden`, kept at the original
  `#56544D`: the pricing-tier feature-list bullet dash (`PricingTierCard.tsx`, pre-existing
  from audit-v2 P0-1), the case-study empty-state search icon stroke (`CaseStudyFilter.tsx`,
  pre-existing), and two newly-hidden bullet/marker glyphs (`ScrollFilm.tsx`'s log-line
  ✓/› prefix, `DashboardInGlass.tsx`'s ticker-row ▸ prefix) that were previously plain,
  non-hidden text nodes carrying the failing color redundantly with adjacent real text.
- `src/lib/og/og-template.tsx`'s `NEXSONIUM · AUTONOMOUS OPERATIONS` tagline and
  `src/components/sections/home/Hero.tsx`'s Nx-tile `284.07`/`AUTONOMOUS OPERATIONS` SVG text
  were also migrated to the compliant value, even though neither is reachable by axe (an
  `ImageResponse`-rendered OG share image and a `role="img"`-consolidated logo tile,
  respectively) — done for consistency ("zero text nodes end up on the decorative token") at
  zero cost, not because axe requires it there.
- `scripts/faint-decorative-gate.mjs` is a fast, static, best-effort tripwire (documented
  limits in its header) — it does not replace `scripts/a11y-audit.mjs` (axe), which remains
  the authoritative runtime contrast gate.
