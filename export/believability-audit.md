# D5 — Believability Audit
Reviewers: skeptical enterprise CTO × Awwwards judge × brand editor. Bar: Linear/Stripe craft, $1B claim.
Verdict up front: **the system holds at desktop — the numbers don't.** The fastest way to lose a CTO here is arithmetic, not aesthetics.

---

## A. Scorecard (1–10 per axis)

**HOME — Hero + tile**
- Light & depth 8 — real warm source behind tile, cool vignette top; best viewport on the site.
- Typography 8 — serif/mono roles clean; sub is 47ch; italic *autonomous* earns its place.
- Accent discipline 5 — **two aurum hits**: nav logo border AND eyebrow "Nx" share every viewport. Systemic violation.
- Density & rhythm 8 — left text / right tile balance is right.
- Matter 9 — tile + schematic + ticker: alive.
- Copy fit 10 — matches copy.md verbatim.
- Believability 6 — "47 of the world's largest operators" collides with "47 countries" later. Same number, two meanings = generated smell.
- Mobile parity 4 — nav (4 links + button) cannot fit 375px; no collapse behavior exists.

**HOME — Ticker**
- Light/matter 9 — the signature element; pulse + rotation reads genuinely live.
- Believability 5 — 24,816 events/hr × 8,760 hrs ≈ 217M/yr. The site claims **4.1B steps** for a company founded **2026**. A CTO does this math in his head. Fails.
- Mobile 5 — three-part row will truncate the event text to near-nothing at 375px.

**HOME — Client wall**
- Craft 7 — 8 distinct wordmark treatments; grayscale discipline held.
- Believability 5 — **"Meridian Health" collides with Hackensack Meridian Health (real, 18 hospitals). "Okamura" is a real Japanese office-furniture manufacturer.** Both must be renamed. Halvorsen, Castellan, Arclight, Sovereign Re, Helvig, Tessera pass.
- Rhythm 6 — 8 logos in a 3-col grid leaves a ragged 2-cell last row with dead right space.

**HOME — Four properties**
- Light & depth 7 — graphite fills + hover tiers present; icons give matter.
- Typography 8 — 32px serif titles correct; body ~36ch (below 45ch target, acceptable in cells).
- Matter 8 — stroke-drawn diagrams; replay on hover works.
- Mobile 7 — auto-fit minmax(260px) stacks cleanly.

**HOME — In production (paper)**
- Typography 9 — curly quotes, aurum-deep rule, serif metrics unified. Strongest typographic moment.
- Matter 7 — Nx watermark balances the right side.
- Accent 8 — one aurum-deep index + one rule; borderline but reads as one moment.
- Believability 4 — "0 audit exceptions across **4 quarters**" from a company founded **this year**. Impossible.

**HOME — At scale**
- Light & depth 4 — glow is set at 5% and reads as flat black in capture. No perceptible source.
- Density 4 — four numbers floating in a cavern; the emptiest viewport on the site.
- Matter 3 — nothing lives here; typography in the void.
- Believability 4 — "12 consecutive quarters" of uptime = 3 years of history for a 2026 company. Impossible. "47 countries" double-books the hero's 47.

**HOME — Trust**
- Craft 7 — badges cascade, tiers present.
- Typography 5 — body line runs ~90ch full-width; and the whitepaper link breaks with an **orphaned "→"** on its own line (visible in capture). Sloppy.
- Mobile 8 — wraps fine.

**HOME — CTA + footer**
- Craft 7 — clean; glow faint but present.
- Typography 6 — "30 MINUTES · YOUR SYSTEMS · LIVE" wraps mid-phrase even at ~900px.
- Believability 8 — entity line + element metadata in footer is a nice touch that survives scrutiny.

**PRODUCT — Header** 8 avg — calm, correct, "proof" italic lands.
**PRODUCT — Anatomy** craft 7 / mobile **2** — `repeat(4, 1fr)` hard grid crushes to ~80px columns at 375px. Broken.
**PRODUCT — Capabilities** craft 7 / typography 5 (list labels wrap to two lines at ~900px; "Replayable ledger" clips) / mobile **2** — fixed 2-col grid cannot stack.
**PRODUCT — Integrations** craft 8 — search + empty state is Linear-grade; auto-fill grid survives mobile.
**PRODUCT — Demo form** craft 8 — real error/success states; consumer-domain rejection is a credible touch.

---

## B. Ranked fixes (18)

### P0 — breaks the billion-dollar illusion
1. **Timeline arithmetic (site-wide).** Founded 2026 (tile atomic slot, footer EST. 2026) vs "12 consecutive quarters," "4 quarters, 0 exceptions," "$14.2M in year one." **Fix: founding year → 2022** in tile slot, footer, copy.md sign-off. One character-level change repairs every claim.
2. **The two 47s + events math.** Hero "47 largest operators," At Scale "47 countries," ticker 24,816/hr vs 4.1B steps. **Fix:** At Scale country stat → **31 countries**; ticker rate → **418,000 EVENTS/HR** (418K/hr ≈ 3.7B/yr, consistent with 4.1B cumulative).
3. **Client name collisions.** Meridian Health → **Meridian Care Group** is still risky; use **Marren Health**. Okamura → **Okabe Industrial**. Update logo wall, ticker events, copy.md §3.2/§4.2.
4. **Mobile collapse (Product).** Anatomy `repeat(4,1fr)` → `repeat(auto-fit, minmax(220px,1fr))`; Capabilities `0.9fr 1.1fr` → `repeat(auto-fit, minmax(320px,1fr))` so the list stacks above the panel at 375px.
5. **Mobile nav overflow (both pages).** 4 links + button exceed 375px. Fix: hide text links below 720px (JS resize, since styles are inline), keep logo + REQUEST DEMO.
6. **Aurum twice per viewport (both pages).** Nav logo tile border is aurum 40% and rides every viewport alongside each section's aurum index. Fix: nav + footer logo border → `hairline-strong rgba(232,226,214,0.14)`; aurum stays with content only.

### P1 — craft gaps
7. At Scale is a cavern: add a hairline grid (borders between metric cells, like Platform), mono sublabels with an index (`/01 STEPS`), and raise the section glow 5%→8% positioned center-viewport.
8. Straight apostrophes in rendered pages ("can't," "world's," "We'll," "you'd") — must be ’ everywhere. Copy.md is the source; templates drifted.
9. Trust: cap body at max-width 620px; make the whitepaper link `white-space: nowrap` so "→" never orphans.
10. Capabilities list: labels wrap at ~900px. Reduce serif size to 20px below 1100px container or let buttons breathe (padding 22px 26px).
11. Logo wall ragged edge: add a 9th cell — mono text "+ 39 MORE IN PRODUCTION" — completing the 3×3.
12. CTA caption: `white-space: nowrap` desktop, allow wrap only under 480px.
13. Ticker at 375px: hide the right "EVENTS/HR" counter below 640px; event line gets a right fade mask instead of ellipsis.
14. Glow perceptibility: hero and CTA glows read; Platform/Trust at 4.5–5% do not survive capture. Floor at 6% and bring centers into the viewport.

### P2 — polish
15. Client cells: hover currently opacity-only; add border tier (8%→16%) for consistency with the elevation system.
16. Focus-visible rings (aurum, 1px offset 2px) on nav links and all buttons — keyboard states are undefined.
17. Metric gradient stops at 60% platinum can band on cheap displays; end at 65%.
18. Paper-band watermark kerns into the quote's last line at ~1100px; drop watermark opacity 0.045→0.035 or shift right -80px.

---

## C. Claude Code prompts for each P0

**P0-1 (timeline):**
> Using design/tokens.md and design/copy.md as source of truth: change the Nexsonium founding year from 2026 to 2022 everywhere — the Nx tile's atomic-number slot (both SVG instances), footer "EST." lines, and copy.md §6 sign-off. Do not touch the © 2026 copyright year. Then re-verify every duration claim on the site ("12 consecutive quarters," "4 quarters," "year one") is arithmetically possible from a 2022 founding.

**P0-2 (numbers):**
> Consistency pass per design/copy.md: the number 47 may appear for ONE claim only — keep "47 of the world's largest operators" in the hero; change "Countries in production" stat to 31 in both the Home At-Scale section and copy.md §1. Change the ticker rate from "24,816 EVENTS/HR" to "418,000 EVENTS/HR" so cumulative 4.1B steps is plausible. Grep for every other number and confirm each appears with the same value everywhere.

**P0-3 (names):**
> Rename invented clients that collide with real companies: "Meridian Health" → "Marren Health" and "Okamura Industrial"/"OKAMURA" → "Okabe Industrial"/"OKABE" — in the Home logo wall SVGs, ticker event strings, and copy.md (§1, §3.2, §4.2 including Dr. Okafor's employer). Keep all other client names.

**P0-4 (Product mobile grids):**
> Use the UI-UX-pro-max skill and design/tokens.md. In Nexsonium Product: change the Anatomy strip grid from repeat(4,1fr) to repeat(auto-fit,minmax(220px,1fr)) and the Capabilities section grid from '0.9fr 1.1fr' to repeat(auto-fit,minmax(320px,1fr)) so both stack at 375px. Preserve all hairline borders when stacked (cells keep border-bottom; no doubled borders).

**P0-5 (mobile nav):**
> Both pages: implement responsive nav via a resize handler in the logic class (styles are inline, no media queries). Below 720px viewport width, hide the four text links; keep logo + REQUEST DEMO. Reapply on resize. Use the 420ms [0.16,1,0.3,1] transition from design/tokens.md, per the framer-motion skill's enter/exit conventions.

**P0-6 (aurum discipline):**
> Per design/tokens.md aurum rules (max once per viewport): change the nav and footer Nx logo SVG rect stroke from rgba(201,169,97,0.4) to rgba(232,226,214,0.14) on both pages. Aurum remains only in section eyebrow indices, the hero tile border, and focus states. Verify no viewport shows aurum twice by scrolling both pages at 1440px.
