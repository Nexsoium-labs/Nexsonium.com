# NEXSONIUM — Design Tokens v1.2
Locked 2026-07-08 · "Ink & Aurum" · Nx, the element of autonomous operations.
v1.1: audit refinements appended (§8) and founding year corrected to 2022.
v1.2: `paper-faint` split into `faint-text` (compliant) / `paper-faint-decorative`
(original) for WCAG AA — see §8.11 and ADR-007. Locked tokens are amendable when they
conflict with the a11y gate; a11y outranks aesthetic lock.

## 1. Color

### Ink (surfaces)
| Token | Value | Use |
|---|---|---|
| ink-0 | `#070709` | Page background |
| ink-1 | `#0C0C10` | Raised surface, cards on hover |
| ink-2 | `#131318` | Inputs, code blocks |
| hairline | `rgba(232,226,214,0.08)` | ALL borders. Never brighter than 0.14 |
| hairline-strong | `rgba(232,226,214,0.14)` | Hover/focus borders, logo chrome |

### Paper (light section + text)
| Token | Value | Use |
|---|---|---|
| paper | `#E9E4D8` | Primary text on ink; background of the ONE light band per page |
| paper-dim | `#8D8A80` | Secondary text |
| paper-faint | resolves to `faint-text` (`#88827A`) | Tertiary, mono captions — **v1.2: split, see §8.11.** Was `#56544D` (2.65:1, WCAG AA fail); the `text-paper-faint` utility now yields the compliant value with no call-site changes. |
| faint-text | `#88827A` | The compliant tertiary/informational-text value. ≥4.5:1 on every ink surface (§8.11). |
| paper-faint-decorative | `#56544D` | Original value. Non-text decorative marks ONLY (bullet dashes, glyph ornaments) — MUST be `aria-hidden="true"`. Never apply to a text node. |
| ink-on-paper | `#0C0C10` | Text on paper sections |

### Aurum (accent — the discipline token)
| Token | Value | Use |
|---|---|---|
| aurum | `#C9A961` — `oklch(0.74 0.08 90)` | Max ONE appearance per viewport: eyebrow index, an italic word, a focus ring |
| aurum-deep | `#9C7C3C` | Aurum on paper backgrounds |
| aurum-glow | `rgba(201,169,97,0.10)` | Radial atmosphere behind the Nx tile only |

Rules: aurum is never a fill for large areas, never a button background at rest, never used twice in one viewport. Gold is scarce; that is the point.

**Clarification (v1.2, D5 finding F1) — the persistent nav CTA border is the one exception, and it is chrome, not content.** The header "Book a demo" button carries `border-aurum/40` on every page (`Nav.tsx`), so a literal reading of "never twice in one viewport" is violated everywhere, since each page also spends one aurum on its eyebrow index. This was never the intent: the v1 audit deliberately de-aurumed the nav *links* and reserved gold for the CTA accent (`Nav.tsx:18-20`), and believability-audit-v2 P1-5 objects only to introducing "a third aurum use" — i.e. it already treated CTA + eyebrow as the sanctioned two. The operative rule is therefore:

> **One aurum *content* accent per viewport, plus the persistent nav CTA border.** A third simultaneous appearance is a defect.

Everything else in the rule stands unchanged. **This clarification documents shipped, already-audited design; it is flagged for owner confirmation and can be reversed by neutralising the CTA border to a hairline instead.**

### Signal (live-state only)
| Token | Value | Use |
|---|---|---|
| signal | `#46C288` | ONLY on genuinely live elements: ticker dot, schematic nodes, heartbeat baseline |

## 2. Type

Families:
- **Display** — Instrument Serif (400, italic for the accented word)
- **Body/UI** — Instrument Sans (400/500/600)
- **Data/labels** — IBM Plex Mono (400/500)

Scale (desktop → clamp to mobile):
| Token | Size / line | Tracking | Family |
|---|---|---|---|
| display-xl | clamp(56, 7vw, 92) / 1.02 | −0.02em | Serif |
| display | clamp(40, 5vw, 64) / 1.06 | −0.015em | Serif |
| h2 | clamp(32, 4vw, 46) / 1.1 | −0.01em | Serif |
| h3 | 26 / 1.25 | 0 | Serif |
| body-lg | 19 / 1.6 | 0 | Sans |
| body | 16 / 1.6 | 0 | Sans |
| small | 14 / 1.5 | 0 | Sans |
| mono-label | 11 / 1.4 | +0.2em, UPPERCASE | Mono |
| mono-data | 13 / 1.5 | 0 | Mono |
| metric | clamp(48, 5vw, 68) / 1 | −0.02em | Serif 400, platinum gradient |

Rules: serif headlines < 8 words. Mono labels always uppercase with an index (`01 — PLATFORM`). Never bold the serif. All apostrophes and quotes curly (’ “ ”) — zero straight marks anywhere.

## 3. Spacing
Base 4. Scale: 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 · 140 · 200.
Section rhythm: 140 vertical desktop / 96 mobile. Container: max-width 1200, gutter 32.

## 4. Radius & border
- radius-0: `0` — default. Tiles, cards, images are sharp.
- radius-1: `2px` — buttons, inputs only.
- Border: always `1px solid hairline`. No shadows anywhere; depth comes from surface steps + hairlines.
- Elevation tiers: resting `hairline (0.08)` → hover `0.16` → active section `0.24`.

## 5. Grain & texture
- Film grain: fixed full-viewport SVG `feTurbulence` (fractalNoise, baseFrequency 0.9, 2 octaves), opacity **0.03**, pointer-events none. Applies over every section including paper.
- Atmosphere: every dark section carries at least one radial light source (see §8 glow rules). Warm (aurum) for hero/CTA moments, cool `rgba(150,160,190,…)` elsewhere.

## 6. Motion
- Ease (the only one): `cubic-bezier(0.16, 1, 0.3, 1)`
- Durations: micro 160ms (hover, focus) · standard 420ms (state) · cinematic 800ms (reveals)
- Reveal: opacity 0 → 1, translateY 24 → 0, 800ms, threshold 0.15
- Masked line reveal: per-line translateY 115% → 0, 900ms, 80ms/line stagger
- Stagger: 70ms between siblings; cap chains at 5
- Metric count-up: 1400ms, quartic-out, triggered on reveal
- Heartbeat baseline: signal pulse crosses left → right, 6s linear, infinite
- Respect `prefers-reduced-motion`: reveals collapse to opacity-only, 200ms; loops disabled

## 7. Logo — the Nx tile
Periodic-table tile, 1:1. Hairline outer border + inner keyline offset 6. Atomic-number slot top-left: `2022` (founding year, mono). Symbol: `Nx`, Instrument Serif 400, optically centered. Beneath: `NEXSONIUM` mono +0.3em, then `AUTONOMOUS OPERATIONS` in paper-faint. Mass slot top-right: `284.07`. Nav variant: border + Nx only, 34px.

## 8. v1.1 refinements — binding rules (from design/audit-d5.md)
1. **Logo chrome**: nav + footer Nx tile border = `hairline-strong rgba(232,226,214,0.14)`. Aurum belongs to content (eyebrow indices, hero tile, focus rings) — never to chrome.
2. **Glow floor**: atmospheric radials never below **6%** alpha; centers positioned in-viewport (not bled off-canvas) so the light source survives capture. Hero/CTA warm glows: 7–8%.
3. **Focus-visible**: `1px solid aurum` ring, `outline-offset: 2px`, on ALL interactive elements (links, buttons, inputs, cells). On paper sections use aurum-deep.
4. **Metric gradient**: platinum vertical gradient stops end at **65%** alpha (`#E9E4D8 20% → rgba(233,228,216,0.65) 100%`), never 60% or lower (banding).
5. **Body text measure**: max-width **620px** in full-width sections (Trust rule).
6. **Trailing-arrow links** (`… →`): always `white-space: nowrap` — an orphaned arrow is a defect.
7. **Mono captions**: `white-space: nowrap` above 480px viewport; may wrap below.
8. **Paper watermark**: opacity **0.035** (was 0.045).
9. **Responsive floors**: nav text links hidden below 720px (logo + demo CTA remain); ticker rate counter hidden below 640px; all multi-column grids `auto-fit, minmax()` — never fixed `repeat(n, 1fr)`.
10. **Numbers discipline**: every public number carries exactly one value and one meaning site-wide; design/copy.md §NUMBERS LEDGER is the registry.
11. **`paper-faint` a11y split (v1.2, ADR-007)**: `--paper-faint` (`#56544D`) was 2.65:1 on ink
    — WCAG AA fails (needs 4.5:1). Split into two tokens:
    - `--faint-text` (`#88827A`) — compliant, for ALL informational/tertiary text. Verified
      ≥4.5:1 against every ink surface with a real margin: `#070709` 5.29:1 · `#0c0c10`
      5.13:1 · `#0c0b0d` 5.16:1 · `#131318` (lightest) 4.87:1.
    - `--paper-faint-decorative` (`#56544D`, unchanged) — non-text decorative marks ONLY,
      always `aria-hidden="true"`.
    `--color-paper-faint` (and the `text-paper-faint` utility / bare `--paper-faint` var)
    now resolves through `--color-faint-text`, so every existing call site becomes compliant
    automatically. Hierarchy below `paper-dim` is preserved via `mono-label` size/weight/
    tracking, never via darkening. Static gate: `npm run qa:faint`
    (`scripts/faint-decorative-gate.mjs`); authoritative runtime gate: axe
    (`npm run qa:a11y`). Precedent: **locked tokens are amendable when they conflict with the
    a11y gate — a11y outranks aesthetic lock.**

## Changelog
- **v1.2** (2026-07-10) — `paper-faint` a11y split (§1 Paper table, §8.11); see ADR-007.
- **v1.1** (2026-07-08) — audit refinements (§8); founding year corrected to 2022.
