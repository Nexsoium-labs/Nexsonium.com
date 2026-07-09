# NEXSONIUM — Design Tokens v1.1
Locked 2026-07-08 · "Ink & Aurum" · Nx, the element of autonomous operations.
v1.1: audit refinements appended (§8) and founding year corrected to 2022.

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
| paper-faint | `#56544D` | Tertiary, mono captions |
| ink-on-paper | `#0C0C10` | Text on paper sections |

### Aurum (accent — the discipline token)
| Token | Value | Use |
|---|---|---|
| aurum | `#C9A961` — `oklch(0.74 0.08 90)` | Max ONE appearance per viewport: eyebrow index, an italic word, a focus ring |
| aurum-deep | `#9C7C3C` | Aurum on paper backgrounds |
| aurum-glow | `rgba(201,169,97,0.10)` | Radial atmosphere behind the Nx tile only |

Rules: aurum is never a fill for large areas, never a button background at rest, never used twice in one viewport. Gold is scarce; that is the point.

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
