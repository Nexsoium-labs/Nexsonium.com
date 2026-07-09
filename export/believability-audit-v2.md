# D5 v2 — Believability Audit (site-wide, 13 pages)
Reviewers: skeptical enterprise CTO × Awwwards judge × brand editor. Bar: Linear/Stripe craft, $1B claim.
Scope: re-score Home/Product (confirm v1 fixes held) + first full audit of Solutions, Customers, Case Study, Pricing, Company, Demo, Security, Blog, Blog Post, Legal, 404.

**Verdict up front:** the v1.1 fixes held — timeline, the two-47s, client names, mobile grids are all clean on Home/Product. But the aurum-discipline rule got reintroduced at scale across the newer pages: **Pricing displays 17 aurum-colored bullet dashes in one screen**, and three other pages repeat the "eyebrow index + selected switcher tab" combo that the original audit flagged and fixed only on Home. This round's fix list is almost entirely accent-discipline, not arithmetic — the numbers hold up now.

---

## A. Scorecard (page level, 1–10)

| Page | Light/Depth | Typography | Accent discipline | Density | Matter | Copy fit | Believability | Mobile |
|---|---|---|---|---|---|---|---|---|
| Home | 8 | 9 | 8 (fixed) | 8 | 9 | 10 | 9 | 8 |
| Product | 8 | 8 | 8 | 7 | 8 | 10 | 8 | 8 |
| Solutions | 7 | 8 | **4** — eyebrow + selected tab, 2 aurum hits | 7 | 7 (empty state for Energy/Insurance is honest) | 10 | 7 | 7 |
| Customers | 7 | 8 | **3** — eyebrow + 3× permanent aurum "READ THE CASE STUDY →" | 7 | 6 | 10 | 7 | 7 |
| Case Study | 7 | 8 | **4** — breadcrumb aurum + selected case tab aurum | 7 | 7 | 10 | 7 | 7 |
| Pricing | 6 | 7 | **2** — 17 aurum bullet dashes in one viewport, worst offender on site | 6 | 5 (no live element) | 10 | 6 | 7 |
| Company | 8 | 9 (best editorial measure on site) | 9 (single eyebrow, clean) | 7 | 5 (no live element — acceptable, it's a manifesto) | 10 | 8 | 8 |
| Demo | 7 | 8 | **5** — eyebrow + static aurum nav badge ("current page") | 7 | 6 | 10 | 7 | 7 (nav missing Security link) |
| Security | 8 | 8 | 9 (clean, single eyebrow) | 7 | 6 | 10 | 8 | 8 |
| Blog | 7 | 8 | 9 (clean) | 7 | 5 | 10 | 8 | 8 |
| Blog Post | 7 | 8 | **4** — breadcrumb aurum + selected essay tab aurum | 7 | 6 | 9 (extended essay bodies are new copy, voice-matched) | 7 | 7 |
| Legal | 5 (deliberately calm, by design) | 8 | **4** — eyebrow + selected doc tab | 8 (dense but readable) | 4 (jump-nav is the only "product" touch) | 9 (new legal copy, consistent with Security claims) | 8 | 6 (jump-nav hidden <960px, appropriate) |
| 404 | 6 | 8 | 10 (zero aurum — safe but slightly flat) | 8 | 6 (pulsing "?" tile is a nice touch) | 10 | 8 | 7 (nav missing Security + Customers) |

---

## B. What's confirmed fixed from v1
- Timeline arithmetic (2022 founding) holds everywhere — no stray "2026" as founding year found site-wide.
- The two-47s problem is resolved and stayed resolved on every new page that repeats the claim (Customers header reuses "47 of the world's largest operators" correctly, not the countries stat).
- Client renames (Marren Health, Okabe Industrial) are consistent everywhere, including the Case Study CMIO attribution and Solutions Healthcare copy.
- No stray straight quotes/apostrophes in rendered copy (only in code comments, which don't render).
- Mobile nav collapse pattern (hide text links <720px) is present on 11 of 13 pages.

## C. New findings this round

### P0 — breaks the "billion-dollar" restraint the brand is built on
1. **Pricing: 17 aurum bullet-dashes in one viewport.** Every feature-list `—` across Element/Compound/Reactor is `var(--nx-accent)`. This is the single worst accent-discipline violation on the site — worse than anything in the v1 audit. A CTO won't consciously count them, but the page reads "busy gold" instead of "restrained." **Fix:** bullet dashes → `#56544D` (paper-faint), matching the platform cards' index-number treatment. Keep aurum only on the Compound tier's "MOST COMMON" label and top-edge rule.
2. **Customers: 3 permanent aurum links + eyebrow index = 4 simultaneous hits.** "READ THE CASE STUDY →" is aurum at rest on all three cards, not just on hover. **Fix:** rest state → `#E9E4D8` (ink-on-paper equivalent) with `border-bottom: hairline`; aurum only on hover, matching how every other in-body link on the site behaves (see Home's "READ THE CASE STUDY →" in the paper band, which is correctly ink-colored at rest).
3. **Solutions / Case Study / Blog Post / Legal: eyebrow index + selected switcher-tab = 2 aurum hits per viewport, on 4 of 13 pages.** This is the exact defect the v1 audit fixed on Home's nav chrome, now reintroduced via a different component (the tab switcher) on every page built afterward. **Fix:** selected-tab state → `hairline-strong` border (`rgba(232,226,214,0.14)`) + graphite fill, no aurum. The switcher's "current selection" doesn't need gold to read as selected — the border-brighten + bg tint (already used for hover) is sufficient, exactly as tokens.md §8.1 already prescribes for logo chrome.
4. **Demo page nav is missing the Security link** (built before Security existed; never backfilled). Same gap on 404's nav (missing Security AND Customers). **Fix:** add Security to Demo's nav; decide whether 404 should carry the full nav or stay intentionally minimal (recommend: full nav, for wayfinding off an error page).

### P1 — craft gaps
5. Pricing/Demo/404 nav CTA: Demo's "REQUEST DEMO" renders as a static aurum-bordered badge (no hover, no link) to indicate "current page" — inconsistent with how every other page indicates current-page (plain white text, no border, no color). Align to that convention instead of introducing a third aurum use.
6. Pricing is the only page with zero "living matter" (no ticker, no schematic, no animated element) — acceptable for a pricing table, but the FAQ accordion is the only motion moment. Consider a subtle animated element on the Compound (featured) tier, e.g. a faint top-edge sweep echoing the hero tile's, to give the featured tier one moment of life without adding gold.
7. Legal page: lowest "light" score on the site by deliberate design (precision over spectacle) — confirm this reads as intentional restraint rather than an unfinished section when judged next to the rest of the system. Recommend leaving as-is; flagging only for awareness.
8. Blog Post essay bodies are new copy (written to extend copy.md's intro-only source) — not yet added back to copy.md as the source of truth. Minor doc-hygiene gap, no user-facing impact.

### P2 — polish
9. Case Study "More case studies" and Blog Post "More essays" footer modules both use plain hover backgrounds with no accent at all — fine, but slightly duller than the rest of the site; could take a hairline-strong border brighten on hover for parity with Platform cards.
10. 404's undiscovered-element tile uses `#56544D` throughout (no aurum) — reads correctly restrained but means the 404 page has literally zero brand-gold anywhere; consider a single faint aurum accent (e.g., the pulsing "?" itself) so the page doesn't feel orphaned from the rest of the system. Low priority — restraint here is defensible.

---

## D. Claude Code prompts for the P0s

**P0-1 (Pricing bullet dashes):**
> Using design/tokens.md's aurum rule (max one appearance per viewport): in Nexsonium Pricing, change every feature-list bullet dash color from var(--nx-accent) to #56544D across all three tiers (Element, Compound, Reactor). Keep aurum only on the Compound tier's "MOST COMMON" label and its top-edge rule — nowhere else on the page.

**P0-2 (Customers card links):**
> In Nexsonium Customers, change the three "READ THE CASE STUDY →" span elements from a permanent var(--nx-accent) color to #E9E4D8 at rest, adding a hairline-strong bottom border. Aurum should only appear on hover (or remove it entirely and use the standard link hover behavior already defined on `a:hover` in the page's helmet styles).

**P0-3 (switcher aurum, 4 pages):**
> Across Nexsonium Solutions, Nexsonium Case Study, Nexsonium Blog Post, and Nexsonium Legal: change the selected-tab style in each page's `select()` method from an aurum border (var(--nx-accent)) + rgba(201,169,97,0.08) background to a hairline-strong border (rgba(232,226,214,0.14)) + rgba(233,228,216,0.04) background — matching the resting/hover elevation tiers in design/tokens.md §4. Leave each page's single eyebrow-index aurum use untouched; that remains the page's one aurum moment.

**P0-4 (nav parity):**
> Add the missing "Security" nav link to Nexsonium Demo (between Customers and Pricing, matching the other 9 pages' order) and to Nexsonium 404 (full nav: Product, Solutions, Customers, Security, Pricing). Use the same href, style, and style-focus attributes already used for that link on Nexsonium Home.
