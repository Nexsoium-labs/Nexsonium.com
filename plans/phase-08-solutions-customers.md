# Phase 08 — Solutions Index + 5 Slugs, Customers Index + 3 Case Studies

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the `/solutions` overview (new page, no export baseline — ADR-004) plus its five industry slugs (`/solutions/finance`, `/healthcare`, `/energy`, `/logistics`, `/insurance`), and the `/customers` index plus its three case-study slugs (`/customers/castellan-energy`, `/marren-health`, `/arclight-logistics`). Port the locked `Nexsonium - Solutions.html`, `Nexsonium - Customers.html`, and `Nexsonium - Case Study.html` templates — whose client-side "industry switcher" and "case switcher" become real Next.js routes — while applying the two binding audit fixes that land in this phase's scope: **P0-2** (Customers card links: ink-at-rest, aurum-on-hover) and **P0-3** (switcher/tab selected-state: hairline-strong, not aurum) on both the Solutions slug switcher and the Case Study slug switcher. When this phase closes, all 5+3 dynamic slugs resolve, `/solutions` has boss-reviewed 1440px/375px screenshots (no baseline to diff), and the two audit P0s are closed everywhere they apply in this phase's routes.

**Architecture:** Two independent data files (`src/data/solutions.ts`, `src/data/case-studies.ts`) are the single source of truth, copied verbatim from `copy.md` §3 and §4, feeding four routes: `src/app/solutions/page.tsx` (static index), `src/app/solutions/[slug]/page.tsx` (`generateStaticParams` over the 5 entries), `src/app/customers/page.tsx` (static index with a client-side industry filter), `src/app/customers/[slug]/page.tsx` (`generateStaticParams` over the 3 entries). Section components live in `src/components/sections/solutions/` and `src/components/sections/case-study/` (customers index reuses phase-03's `LogoWall` directly for its "Reach" strip — same copy, same numbers, zero new ledger entries). Every switcher/tab (industry switcher on Solutions, case switcher on Case Study, filter chips on Customers) is a set of real `<Link>`s or a `'use client'` filter — never a client-side content swap — with the currently-selected item styled `hairline-strong` border + `rgba(233,228,216,0.04)` background (P0-3), not aurum. The `/solutions` index is baseline-exempt per ADR-004 (already authored at `design/decisions/ADR-004-solutions-index-baseline-exempt.md` in phase-00) — it gets an explicit boss-review step instead of a screenshot-compare gate.

**Tech Stack:** Next.js 15 App Router (Server Components by default; only the Customers filter needs `'use client'`), TypeScript strict, Tailwind v4 CSS-first `@theme`/`@utility` tokens (`bg-ink-0`, `bg-paper`, `text-paper(-dim/-faint)`, `text-ink-on-paper`, `text-aurum(-deep)`, `border-hairline(-strong/-elevated)`, `.hairline-card`, `.mono-label`, `.metric-gradient`, `.on-paper` — all emitted by phase-01), the phase-01 motion primitive library (`Reveal`, `RevealLines`, `CountUp`, `AtmosphereGlow`, `GrainOverlay`), phase-03's `LogoWall`, Playwright for the fidelity capture script.

**Commit convention for this phase:** per the master plan's boss/labour model, workers never run `git`. Tasks 1–6 end in a build-verification step only. Task 7 is the full verification pass. Task 8 is the single commit gate — the boss reviews the diff and screenshots (including the mandatory `/solutions` boss review), then commits.

---

## Content & design decisions (read before starting — resolves every gap between the export, copy.md, and this plan's mandate)

Grepping the real 469KB `export/Nexsonium - Solutions.html`, 465KB `export/Nexsonium - Customers.html`, and 471KB `export/Nexsonium - Case Study.html` (section comments `<!-- ============ NAME ============ -->`, plus each page's inline `class Component extends DCLogic` data object) surfaced the exact locked structure and content. Every decision below is final for this plan — no TBDs remain.

- **D1 — Switchers become real routes; selected-state uses P0-3's exact values, everywhere this plan touches a switcher.** The export's Solutions "industry switcher" and Case Study "case switcher" are client-side `data-ind`/`data-case` buttons that swap DOM content in place. This plan replaces both with real `<Link href="/solutions/{slug}">` / `<Link href="/customers/{slug}">` sets — the URL *is* the state. Per `believability-audit-v2.md` P0-3, the selected item's style is **not** the export's `border: 1px solid var(--nx-accent); background: rgba(201,169,97,0.08)`; it is `border-hairline-strong` (`rgba(232,226,214,0.14)`) + `bg-[rgba(233,228,216,0.04)]`, `text-paper`. Unselected resting = `border-hairline` + `bg-[rgba(233,228,216,0.02)]` + `text-paper-dim`; unselected hover = `border-hairline-elevated` (`rgba(232,226,214,0.16)`) + `text-paper`. This exact three-state recipe is used for the Solutions industry switcher (Task 3) and the Case Study case switcher (Task 6). `believability-audit-v2.md` names "Nexsonium Solutions" and "Nexsonium Case Study" explicitly among the 4 P0-3 pages — both are in this phase's scope, so both are fixed here at build time (never shipped aurum-selected even transiently).

- **D2 — Customers' three "READ THE CASE STUDY →" links: P0-2 applied at build time.** Per `believability-audit-v2.md` P0-2, the card link is `#E9E4D8` (`text-paper`/ink-at-rest, not `var(--nx-accent)`) with a `border-hairline-strong` bottom border at rest; aurum (`text-aurum` + `border-aurum`) appears only on `:hover`/`:focus-visible`. Arrow stays `whitespace-nowrap` (tokens.md §8.6). Applied directly in Task 5 — there is no "before" state to migrate from since this is a fresh port.

- **D3 — Customers' filter chips get the same hairline-strong treatment as D1, by the same rule, even though the audit's P0-3 list didn't name Customers.** The audit's P0-3 finding was scoped to the 4 pages that repeat the "eyebrow index + selected switcher-tab = 2 aurum" defect; Customers' own defect was scored separately as P0-2 (the card links). But Customers' filter chips (`data-filter="ALL"` etc.) use the *identical* aurum-selected pattern in the export, and once P0-2 removes the cards' resting aurum, an aurum-selected "ALL" chip would become the page's second simultaneous aurum hit alongside the `01 — CUSTOMERS` eyebrow — reintroducing the exact defect P0-3 fixes elsewhere. tokens.md's rule ("aurum... never used twice in one viewport") is site-wide, not page-scoped, and the P0-3 prompt's own rationale ("the switcher's current selection doesn't need gold to read as selected — the border-brighten + bg tint... is sufficient") applies verbatim here. This plan extends the D1 recipe to the Customers filter chips as a consistency fix beyond the audit's literal page list, leaving the `01` eyebrow digit as the page's one surviving aurum moment.

- **D4 — Per-industry/per-case "cinematic still": an industry-code glyph tile, never a fake image path.** Neither export template renders an `<img>` in this content — the brief's "cinematic still" is satisfied with a small bordered mono tile (echoing the Nx-tile motif from tokens.md §7: hairline-strong border, serif glyph, mono caption beneath), built from DOM/CSS only, using a two-letter industry code (`FN`/`HC`/`EN`/`LG`/`IN`). No `<img src="...">` pointing at a file that doesn't exist, per the founder's standing note.

- **D5 — Honest empty proof-state for Energy and Insurance, verbatim from the export (marked v1.2-addendum-pending — not in copy.md).** The Solutions export's `data-no-quote` block reads: *"CASE STUDY IN PROGRESS — METRICS BELOW ARE LIVE"* — shown instead of a customer quote for Energy and Insurance (`copy.md` §3.3/§3.5 confirm no quote exists for either). This exact string is not in `copy.md` anywhere (copy.md's own empty-state library, §10, covers a *different* UI — the Customers filter's zero-results state — not this one). Per this plan's standing policy (item 5 of the task contract), it is used verbatim and flagged **v1.2-addendum-pending** for a future copy.md revision; it introduces no numbers, so it cannot break `check-content.mjs`.

- **D6 — Per-industry CTA button label: copy.md wins over the export's bespoke button copy (precedent: phase-05 D4).** The export renders a different button label per industry (`SEE NX CLOSE A LEDGER →`, `SEE NX CLEAR A QUEUE →`, `SEE NX VALIDATE A TICKET →`, `SEE NX REBOOK A SHIPMENT →`, `SEE NX TRIAGE A CLAIM →`) — none of these five strings appear in `copy.md` (Healthcare's export button in particular, "CLEAR A QUEUE", doesn't even paraphrase copy.md's own Healthcare CTA field, "Bring one workflow from your queue."). Per the master plan's data-layer law ("all content... copied verbatim from copy.md") and phase-05 D4's precedent (copy.md wins when the export and copy.md diverge), this plan uses `copy.md`'s actual §3 CTA fields verbatim: a lead-in sentence for Finance ("See Nx close a ledger.") and Healthcare ("Bring one workflow from your queue.") only, and the single site-wide canonical button label **REQUEST A DEMO** (linking to `/demo`) for all five — matching every other CTA button on the site (Home, Customers, Pricing all use this exact label per `copy.md` §10 Microcopy). The export's five bespoke button strings are **not** adopted; flagged **v1.2-addendum-pending** for a possible future copy.md revision.

- **D7 — Energy's "jurisdictions" number: copy.md's 14 wins over the export's 16 (same precedent as D6).** `copy.md` §3.3 reads "filed on schedule across **14** jurisdictions"; the export shows **16** (copy.md's own residual-flags note at the bottom of the NUMBERS LEDGER *recommends* 16 for a future v1.2 but explicitly marks it "unchanged by spec" / "recommend for v1.2" — not yet adopted). This plan follows the current, binding `copy.md` text (14) rather than pre-empting an un-adopted recommendation; out of scope for this phase to resolve the ledger's residual flags.

- **D8 — Per-industry live ticker line: not ported, superseded by the global `NavTicker` (phase-03), avoids un-ledgered numbers.** The Solutions export shows a signal-dot ticker line under each industry's sub (`AGENT NX-114 · RECONCILED 2,341 INVOICES...`). Finance/Healthcare/Logistics reuse Home's ledger-safe ticker events (NX-114/NX-067/NX-231, already in `copy.md` §1), but Energy's (`NX-142 · ... · MAXIMO · 2.7S`) and Insurance's (`NX-152 · ... · GUIDEWIRE · 1.9S`) are export-only numbers absent from the NUMBERS LEDGER. Rather than partially port a ticker (present on 3 of 5 slugs, invented on the other 2) or add un-reviewed numbers to the ledger, this plan omits the per-page ticker entirely — the global `NavTicker` (phase-02/03 chrome, present on every route) already carries the "live system" signal, so the design's living-matter mandate is still met without page-scoped duplication.

- **D9 — "One metric" per solution slug: chosen so it's a true single number, never an "X→Y" transition (CountUp can't animate a transition).** `CountUp.tsx`'s contract (phase-01, confirmed) is `{ value: number; decimals?: number; prefix?: string; suffix?: string; className?: string }` — it tweens one numeric value via `requestAnimationFrame`, so it cannot represent a string like "11 days → 6 hrs". Each slug's `metric` field below is deliberately the cleanest single-number headline figure from that industry's `copy.md` §3 proof line (reusing $14.2M for both Finance and Energy is intentional — `copy.md` itself cites the identical Castellan figure in both §3.1 and §3.3 proof lines, same meaning, ledger-safe).

- **D10 — Case-study numbers: CountUp only for clean single values; large comma-grouped numbers and "X→Y" transitions render as static text (precedent: phase-05 Task 1, which kept "11 days → 6 hrs" as plain text and reserved CountUp for the pure AT SCALE numbers).** `CountUp.tsx` calls `value.toFixed(decimals)`, which has no thousands-separator — animating `41000` would render `"41000"`, losing the export's `"41,000/mo"` comma and regressing fidelity. `src/data/case-studies.ts` (Task 4) therefore types every metric cell as a discriminated union: `{ kind: 'count'; value: number; ... }` (rendered via `<CountUp>`) or `{ kind: 'text'; value: string; ... }` (rendered as plain serif text, `Reveal`-animated). Comma-grouped values and transitions are always `'text'`.

- **D11 — Case Study page's one aurum moment is the breadcrumb industry tag, not a numbered eyebrow — per the literal P0-3 prompt.** The Case Study header has no `01 —` eyebrow digit; its aurum-at-rest element is the breadcrumb's industry segment (`CUSTOMERS / FINANCE / CASTELLAN ENERGY`, with `FINANCE` in aurum). `believability-audit-v2.md`'s P0-3 prompt explicitly instructs: "Leave each page's single eyebrow-index aurum use untouched; that remains the page's one aurum moment" — for this page, the breadcrumb industry tag *is* that one moment (confirmed by the audit's own C.3 finding, which names "breadcrumb aurum + selected case tab aurum" as the *two* co-occurring hits — fixing the tab per D1 leaves exactly one, the breadcrumb, matching the rule). The `01 —`/`02 —`/`03 —` eyebrows that appear further down the page (Situation/Run/Numbers) are each in a separate scroll viewport, never simultaneous with the header's aurum breadcrumb or with each other.

- **D12 — Customers header copy (H1, sub, eyebrow) is export-only, not in copy.md — authored verbatim from the export, flagged v1.2-addendum-pending, same precedent as blog/legal bodies (master plan R2-2/R2-3).** `copy.md` has no "Customers index" section at all. The export's header — eyebrow `01 — CUSTOMERS`, H1 "In production, not in *pilot*.", sub "47 of the world's largest operators run Nexsonium agents against real workflows, real systems, real audits — 31 countries, zero sandboxes." — is confirmed arithmetically sound by `believability-audit-v2.md` §B ("Customers header reuses '47 of the world's largest operators' correctly, not the countries stat") and introduces no numbers beyond the already-ledgered 47 and 31. Used verbatim; flagged **v1.2-addendum-pending** for copy.md to formally adopt a "Customers" section.

- **D13 — `/solutions` index H1/sub is new copy (ADR-004: no export reference for this page at all) — authored to voice, ledger-safe, flagged v1.2-addendum-pending.** Per ADR-004 (`design/decisions/ADR-004-solutions-index-baseline-exempt.md`, phase-00), this route has no locked design to port. This plan authors a serif H1 under 8 words in the site's established one-italic-word convention ("One element. Five *functions*.") and a sub that introduces zero new numbers (says "five" as a word, not a numeral). Flagged **v1.2-addendum-pending**.

- **D14 — Customers' "Reach" strip reuses `LogoWall` verbatim (phase-03) instead of porting the export's distinct 5-name/"+ 42 MORE" variant.** The export's Customers page shows a different name-list than Home's (`Halvorsen & Co · Castellan Energy · Marren Health · Sovereign Re · Arclight Logistics · + 42 MORE`, vs. Home's 8 names + "+ 39 MORE IN PRODUCTION"). "42" is not in the NUMBERS LEDGER (only "39" is, alongside the 8 named + 39 = 47 arithmetic `copy.md`'s own changelog confirms). Both variants sum to 47, but only Home's is ledger-registered. Rather than add a second, un-registered "+ 42" figure, this plan reuses phase-03's `LogoWall` component unmodified (same "RUNNING OPERATIONS AT" label, same 8 names, same "+ 39 MORE IN PRODUCTION") — zero new ledger risk, full DRY reuse, visually equivalent intent.

---

### Task 1: `src/data/solutions.ts` — the 5-industry data source

**Files:**
- Create: `src/data/solutions.ts`

- [ ] **Step 1: Write the typed data file**

```ts
// src/data/solutions.ts
//
// Single source of truth for /solutions (index) and /solutions/[slug].
// Every string is verbatim from copy.md §3.1-3.5 unless noted (D9's
// `metric` field is copy.md-sourced but newly *selected* as the one
// CountUp-safe number per industry — see phase-08 plan D9).

export type SolutionSlug =
  | 'finance'
  | 'healthcare'
  | 'energy'
  | 'logistics'
  | 'insurance';

export interface SolutionPillar {
  index: string;
  title: string;
  body: string;
}

export interface SolutionQuote {
  text: string;
  name: string;
  role: string;
}

export interface SolutionMetric {
  value: number;
  decimals: number;
  prefix?: string;
  suffix?: string;
  label: string;
}

export interface Solution {
  slug: SolutionSlug;
  navLabel: string;
  name: string;
  glyph: string;
  h1: string;
  sub: string;
  pillars: [SolutionPillar, SolutionPillar, SolutionPillar];
  /** null = no customer quote yet (D5: honest empty proof-state). */
  quote: SolutionQuote | null;
  metric: SolutionMetric;
  /** Lead-in sentence before the REQUEST A DEMO button (D6). Only Finance
   *  and Healthcare have one in copy.md; the rest are null. */
  ctaLead: string | null;
}

export const SOLUTIONS: Solution[] = [
  {
    slug: 'finance',
    navLabel: 'FINANCE',
    name: 'Finance Operations',
    glyph: 'FN',
    h1: 'Close the books while you sleep.',
    sub: 'Nx runs reconciliation, three-way matching, and close orchestration across your ERP stack — 4.2 days cut from the average close.',
    pillars: [
      {
        index: '01',
        title: 'Invoice-to-pay',
        body: 'Three-way PO matching at 99.7% straight-through rate. Exceptions route to a named approver with full context attached.',
      },
      {
        index: '02',
        title: 'Financial close',
        body: 'A 40-step close becomes a supervised plan. Nx executed 118,000 close tasks last quarter; humans touched 6% of them.',
      },
      {
        index: '03',
        title: 'Intercompany reconciliation',
        body: 'Cross-entity matching across 30+ ledgers, with every adjustment justified and logged.',
      },
    ],
    quote: {
      text: 'Invoice-to-pay went from eleven days to six hours. Our auditors signed off in week one.',
      name: 'ELENA VOSS',
      role: 'CFO, CASTELLAN ENERGY',
    },
    metric: {
      value: 14.2,
      decimals: 1,
      prefix: '$',
      suffix: 'M',
      label: 'Recovered at Castellan Energy in year one',
    },
    ctaLead: 'See Nx close a ledger.',
  },
  {
    slug: 'healthcare',
    navLabel: 'HEALTHCARE',
    name: 'Healthcare Operations',
    glyph: 'HC',
    h1: 'Paperwork ends. Care continues.',
    sub: 'Prior authorization, claims triage, and revenue-cycle work — executed inside Epic and your payer portals, with a clinician gate on every clinical judgment.',
    pillars: [
      {
        index: '01',
        title: 'Prior authorization',
        body: 'Median turnaround down from 3 days to 4 hours. Every determination carries its payer-policy citation.',
      },
      {
        index: '02',
        title: 'Claims triage',
        body: 'Denials classified and appealed with evidence packets attached. 34% of denials reversed at Marren Health.',
      },
      {
        index: '03',
        title: 'Credentialing',
        body: 'Provider files verified against 22 primary sources, continuously, not annually.',
      },
    ],
    quote: {
      text: 'Our clinicians stopped being clerks. The queue is empty by 10am.',
      name: 'DR. AMARA OKAFOR',
      role: 'CMIO, MARREN HEALTH',
    },
    metric: {
      value: 11,
      decimals: 0,
      suffix: ' days',
      label: 'To clear a 9-week prior-authorization backlog at Marren Health',
    },
    ctaLead: 'Bring one workflow from your queue.',
  },
  {
    slug: 'energy',
    navLabel: 'ENERGY & INDUSTRIAL',
    name: 'Energy & Industrial',
    glyph: 'EN',
    h1: 'Heavy industry, light paperwork.',
    sub: 'Field-ticket validation, regulatory filings, and maintenance scheduling across SAP, Maximo, and 40+ regulatory portals.',
    pillars: [
      {
        index: '01',
        title: 'Field-ticket validation',
        body: 'Tickets matched to contracts and meter data before payment. Castellan caught 3.1% systematic overbilling in month one.',
      },
      {
        index: '02',
        title: 'Regulatory filings',
        // D7: copy.md's "14" wins over the export's "16" (un-adopted residual flag).
        body: 'Emissions, safety, and royalty reports assembled from source systems, filed on schedule across 14 jurisdictions.',
      },
      {
        index: '03',
        title: 'Maintenance planning',
        body: 'Work orders sequenced against crew availability, parts inventory, and shutdown windows.',
      },
    ],
    // D5: no customer quote for Energy yet — ProofBand renders the honest empty state.
    quote: null,
    metric: {
      value: 14.2,
      decimals: 1,
      prefix: '$',
      suffix: 'M',
      label: 'Recovered at Castellan Energy in year one',
    },
    ctaLead: null,
  },
  {
    slug: 'logistics',
    navLabel: 'LOGISTICS',
    name: 'Logistics & Supply Chain',
    glyph: 'LG',
    h1: 'Every shipment answers for itself.',
    sub: 'Exception management, rebooking, and freight audit across your TMS, carriers, and customs brokers — 24/7, in 31 countries.',
    pillars: [
      {
        index: '01',
        title: 'Exception management',
        body: 'Delays detected, options priced, shipments rebooked. Arclight resolves 81% of exceptions with no human touch.',
      },
      {
        index: '02',
        title: 'Freight audit',
        body: 'Every carrier invoice checked against contract rates. 2.4% of billed freight recovered on average.',
      },
      {
        index: '03',
        title: 'Customs documentation',
        body: 'Entry packets assembled and verified before arrival, not after detention.',
      },
    ],
    quote: {
      text: 'The war room is gone. The system fixes the shipment before the customer notices.',
      name: 'MARCUS THORNE',
      role: 'COO, ARCLIGHT LOGISTICS',
    },
    metric: {
      value: 81,
      decimals: 0,
      suffix: '%',
      label: 'Of exceptions resolved with no human touch at Arclight Logistics',
    },
    ctaLead: null,
  },
  {
    slug: 'insurance',
    navLabel: 'INSURANCE',
    name: 'Insurance',
    glyph: 'IN',
    h1: 'Underwrite the risk, not the routing.',
    sub: 'Claims triage, policy servicing, and reinsurance reporting inside Guidewire and your broker channels — with an adjuster gate on every payout.',
    pillars: [
      {
        index: '01',
        title: 'Claims triage',
        body: 'Severity scored, coverage verified, assignments routed in 1.9 seconds median. Adjusters open a file that’s already assembled.',
      },
      {
        index: '02',
        title: 'Policy servicing',
        body: 'Endorsements, renewals, and audits processed end-to-end; 73% never need a human touch at Sovereign Re.',
      },
      {
        index: '03',
        title: 'Reinsurance reporting',
        body: 'Bordereaux built from source systems, reconciled to the cent, delivered on treaty schedule.',
      },
    ],
    // D5: no customer quote for Insurance yet.
    quote: null,
    metric: {
      value: 73,
      decimals: 0,
      suffix: '%',
      label: 'Of policy actions handled with no human touch at Sovereign Re',
    },
    ctaLead: null,
  },
];

export function getSolution(slug: string): Solution | undefined {
  return SOLUTIONS.find((s) => s.slug === slug);
}
```

- [ ] **Step 2: Typecheck**

```powershell
cd "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
npx tsc --noEmit
```

Expected: no errors. Confirm all curly apostrophes (`’`) render correctly — zero straight `'` marks in the rendered string (tokens.md §2 rule; the Insurance pillar body uses the Unicode escape specifically to avoid a stray straight apostrophe inside the TS string literal).

---

### Task 2: `/solutions` index — the 5-function overview (ADR-004, baseline-exempt)

Per `design/decisions/ADR-004-solutions-index-baseline-exempt.md` (authored in phase-00), this route has no export DOM to diff against — it is built strictly from the Solutions template's header pattern (radial cool glow, mono eyebrow with aurum index digit, serif H1 with one italic word, 620px-measure sub) plus tokens.md, and is reviewed by the boss directly (Task 8), not screenshot-compared to a baseline.

**Files:**
- Create: `src/components/sections/solutions/SolutionsIndexHeader.tsx`
- Create: `src/components/sections/solutions/SolutionsGrid.tsx`
- Create: `src/components/sections/solutions/SolutionsIndexCTA.tsx`
- Create: `src/app/solutions/page.tsx`

- [ ] **Step 1: `SolutionsIndexHeader.tsx` (D13 — new copy, flagged v1.2-addendum-pending)**

```tsx
// src/components/sections/solutions/SolutionsIndexHeader.tsx
//
// ADR-004: /solutions has no export baseline. Header pattern (radial cool
// glow, mono eyebrow + aurum index digit, serif H1, 620px-measure sub) is
// reused from the Solutions/Customers/Case Study template family. Copy is
// authored to voice (phase-08 plan D13) — flagged v1.2-addendum-pending.

import { Reveal } from '@/components/motion/Reveal';
import { AtmosphereGlow } from '@/components/chrome/AtmosphereGlow';

// Note: this header uses `Reveal` (block fade+rise), not the phase-01
// `RevealLines` primitive, for the H1. `RevealLines`' real contract takes a
// plain `text: string` (it splits on spaces internally) with no support for
// embedded JSX — it cannot render the inline italic `<em>functions</em>`.
// Same precedent as phase-03's Home hero H1, which special-cases its own
// reveal for the identical reason (one italic word inside the headline).

export function SolutionsIndexHeader() {
  return (
    <header
      data-screen-label="Solutions index header"
      className="relative overflow-hidden border-b border-hairline px-8 pb-24 pt-[172px] max-md:pb-16"
    >
      <AtmosphereGlow
        variant="cool"
        className="pointer-events-none absolute inset-x-0 -top-[180px] mx-auto h-[560px] w-[1000px]"
      />

      <div className="relative mx-auto max-w-[1200px]">
        <Reveal>
          <p className="mono-label m-0 mb-6 text-paper-dim">
            <span className="text-aurum">01</span> — SOLUTIONS
          </p>
        </Reveal>

        <Reveal delay={0.07}>
          <h1 className="m-0 mb-6 max-w-[780px] text-balance font-serif text-[clamp(44px,5.5vw,72px)] font-normal leading-[1.06] tracking-[-0.02em]">
            One element. Five <em className="italic">functions</em>.
          </h1>
        </Reveal>

        <Reveal delay={0.14}>
          <p className="measure m-0 text-body-lg leading-relaxed text-paper-dim">
            Nx runs the same autonomous core across five operating functions
            — reconciliation to claims triage, each with its own systems,
            approval gates, and evidence trail.
          </p>
        </Reveal>
      </div>
    </header>
  );
}
```

- [ ] **Step 2: `SolutionsGrid.tsx` — one row per function, one metric each, all linking to the slug**

```tsx
// src/components/sections/solutions/SolutionsGrid.tsx
//
// "card/row per function linking to its slug, one metric each" (phase-08
// task brief item 1). Reuses each Solution's own `metric` field — no new
// numbers are introduced on the index; every figure here also appears,
// ledger-safe, on the corresponding /solutions/[slug] page.

import Link from 'next/link';
import { Reveal } from '@/components/motion/Reveal';
import { CountUp } from '@/components/motion/CountUp';
import { SOLUTIONS } from '@/data/solutions';

export function SolutionsGrid() {
  return (
    <section
      data-screen-label="Solutions index grid"
      className="border-b border-hairline px-8 py-30 max-md:py-16"
    >
      <div className="mx-auto max-w-[1200px]">
        <Reveal>
          <p className="mono-label m-0 mb-14 text-paper-dim">
            <span className="text-aurum">02</span> — WHERE NX RUNS
          </p>
        </Reveal>

        <div className="flex flex-col border-t border-hairline">
          {SOLUTIONS.map((solution, i) => (
            <Reveal key={solution.slug} delay={i * 0.05}>
              <Link
                href={`/solutions/${solution.slug}`}
                className="group flex flex-col gap-6 border-b border-hairline px-0 py-10 no-underline transition-colors duration-160 hover:bg-[rgba(233,228,216,0.03)] focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-2 sm:flex-row sm:items-center sm:justify-between sm:gap-10"
              >
                <div className="max-w-[560px]">
                  <p className="mono-label m-0 mb-3 text-paper-faint">
                    0{i + 1} — {solution.navLabel}
                  </p>
                  <h3 className="m-0 mb-2 font-serif text-h3 font-normal leading-snug text-paper transition-colors duration-160 group-hover:text-aurum">
                    {solution.h1}
                  </h3>
                  <p className="m-0 text-sm leading-normal text-paper-dim">
                    {solution.sub}
                  </p>
                </div>

                <div className="flex shrink-0 items-baseline gap-3 sm:flex-col sm:items-end sm:gap-1">
                  <p className="metric-gradient m-0 font-serif text-[clamp(28px,3vw,40px)] leading-none tracking-[-0.01em]">
                    <CountUp
                      value={solution.metric.value}
                      decimals={solution.metric.decimals}
                      prefix={solution.metric.prefix}
                      suffix={solution.metric.suffix}
                    />
                  </p>
                  <span className="mono-label whitespace-nowrap text-paper-faint">
                    ENTER →
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 3: `SolutionsIndexCTA.tsx` — generic CTA, no per-industry lead-in**

```tsx
// src/components/sections/solutions/SolutionsIndexCTA.tsx
import { Reveal } from '@/components/motion/Reveal';
import { AtmosphereGlow } from '@/components/chrome/AtmosphereGlow';

export function SolutionsIndexCTA() {
  return (
    <section
      id="demo"
      data-screen-label="Solutions index CTA"
      className="relative overflow-hidden px-8 pb-40 pt-35 text-center max-md:pb-24 max-md:pt-24"
    >
      <AtmosphereGlow
        variant="warm"
        className="pointer-events-none absolute inset-x-0 -top-30 mx-auto h-[700px] w-[900px]"
      />
      <div className="relative mx-auto flex max-w-[760px] flex-col items-center gap-9">
        <Reveal>
          <h2 className="m-0 text-balance font-serif text-[clamp(40px,5vw,64px)] font-normal leading-[1.08] tracking-[-0.015em]">
            Bring one workflow. We&rsquo;ll run it live.
          </h2>
        </Reveal>
        <Reveal delay={0.07}>
          <a
            href="/demo"
            className="inline-block whitespace-nowrap rounded-sm bg-paper px-10 py-[18px] font-mono text-[11px] uppercase tracking-[0.16em] text-ink-on-paper transition-colors duration-160 hover:bg-aurum focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-2"
          >
            REQUEST A DEMO
          </a>
        </Reveal>
        <Reveal delay={0.14}>
          <p className="mono-label m-0 whitespace-nowrap text-paper-faint">
            30 MINUTES · YOUR SYSTEMS · LIVE
          </p>
        </Reveal>
      </div>
    </section>
  );
}
```

- [ ] **Step 4: `src/app/solutions/page.tsx`**

```tsx
// src/app/solutions/page.tsx
//
// ADR-004: baseline-exempt (no export reference for this exact page).
// Boss reviews its 1440px/375px screenshots directly in Task 8 — there
// is no design/reference/solutions-index baseline to screenshot-compare.

import type { Metadata } from 'next';
import { SolutionsIndexHeader } from '@/components/sections/solutions/SolutionsIndexHeader';
import { SolutionsGrid } from '@/components/sections/solutions/SolutionsGrid';
import { SolutionsIndexCTA } from '@/components/sections/solutions/SolutionsIndexCTA';

export const metadata: Metadata = {
  title: 'Solutions — Nexsonium',
  description:
    'Nx runs the same autonomous core across five operating functions — reconciliation to claims triage, each with its own systems, approval gates, and evidence trail.',
};

export default function SolutionsIndexPage() {
  return (
    <main>
      <SolutionsIndexHeader />
      <SolutionsGrid />
      <SolutionsIndexCTA />
    </main>
  );
}
```

- [ ] **Step 5: Verify the build**

```powershell
cd "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
npm run build
npx tsc --noEmit
```

Expected: green. `/solutions` appears in the build's route list as a static route. If `AtmosphereGlow`, `Reveal`, `RevealLines`, or `CountUp` don't yet accept a prop used here, extend the phase-01 primitive rather than changing the call site (same rule as phase-05 Task 1).

---

### Task 3: `/solutions/[slug]` — the 5 industry pages (switcher-as-links, P0-3)

**Files:**
- Create: `src/components/sections/solutions/SolutionSwitcher.tsx`
- Create: `src/components/sections/solutions/SolutionHeader.tsx`
- Create: `src/components/sections/solutions/WorkflowPillars.tsx`
- Create: `src/components/sections/solutions/ProofBand.tsx`
- Create: `src/components/sections/solutions/SolutionCTA.tsx`
- Create: `src/app/solutions/[slug]/page.tsx`

- [ ] **Step 1: `SolutionSwitcher.tsx` — the industry switcher, now real routes (D1/P0-3)**

```tsx
// src/components/sections/solutions/SolutionSwitcher.tsx
//
// Ports the export's client-side `data-ind` button row to real routes.
// Selected state per believability-audit-v2.md P0-3: border-hairline-strong
// (rgba(232,226,214,0.14)) + rgba(233,228,216,0.04) background — NEVER
// aurum (phase-08 plan D1). Server component: the selected item is known
// from the `current` slug prop, no client JS needed for this state.

import Link from 'next/link';
import { SOLUTIONS, type SolutionSlug } from '@/data/solutions';

export function SolutionSwitcher({ current }: { current: SolutionSlug }) {
  return (
    <div
      role="tablist"
      aria-label="Industry"
      className="mb-12 flex flex-wrap gap-2.5"
    >
      {SOLUTIONS.map((solution) => {
        const selected = solution.slug === current;
        return (
          <Link
            key={solution.slug}
            href={`/solutions/${solution.slug}`}
            role="tab"
            aria-selected={selected}
            aria-current={selected ? 'page' : undefined}
            className={
              selected
                ? 'whitespace-nowrap rounded-sm border border-hairline-strong bg-[rgba(233,228,216,0.04)] px-5 py-[11px] font-mono text-[11px] tracking-[0.14em] text-paper no-underline transition-colors duration-160 focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-2'
                : 'whitespace-nowrap rounded-sm border border-hairline bg-[rgba(233,228,216,0.02)] px-5 py-[11px] font-mono text-[11px] tracking-[0.14em] text-paper-dim no-underline transition-colors duration-160 hover:border-hairline-elevated hover:text-paper focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-2'
            }
          >
            {solution.navLabel}
          </Link>
        );
      })}
    </div>
  );
}
```

- [ ] **Step 2: `SolutionHeader.tsx` — eyebrow, switcher, H1/sub, D4 glyph tile ("cinematic still")**

```tsx
// src/components/sections/solutions/SolutionHeader.tsx
//
// D4: the "cinematic still" is a bordered mono glyph tile (Nx-tile motif,
// tokens.md §7) — never an <img src> pointing at a file that doesn't exist.

import { Reveal } from '@/components/motion/Reveal';
import { AtmosphereGlow } from '@/components/chrome/AtmosphereGlow';
import { SolutionSwitcher } from './SolutionSwitcher';
import type { Solution } from '@/data/solutions';

export function SolutionHeader({ solution }: { solution: Solution }) {
  return (
    <header
      data-screen-label="Solutions header"
      className="relative overflow-hidden border-b border-hairline px-8 pb-24 pt-[172px] max-md:pb-16"
    >
      <AtmosphereGlow
        variant="cool"
        className="pointer-events-none absolute inset-x-0 -top-[180px] mx-auto h-[560px] w-[1000px]"
      />

      <div className="relative mx-auto flex max-w-[1200px] flex-col gap-12 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-[780px]">
          <Reveal>
            <p className="mono-label m-0 mb-6 text-paper-dim">
              <span className="text-aurum">01</span> — SOLUTIONS
            </p>
          </Reveal>

          <Reveal delay={0.05}>
            <SolutionSwitcher current={solution.slug} />
          </Reveal>

          <Reveal delay={0.1}>
            <h1 className="m-0 mb-6 text-balance font-serif text-[clamp(44px,5.5vw,72px)] font-normal leading-[1.06] tracking-[-0.02em]">
              {solution.h1}
            </h1>
          </Reveal>

          <Reveal delay={0.16}>
            <p className="measure m-0 text-body-lg leading-relaxed text-paper-dim">
              {solution.sub}
            </p>
          </Reveal>
        </div>

        <Reveal delay={0.2}>
          <div
            aria-hidden="true"
            className="flex shrink-0 flex-col items-center gap-3 self-center lg:self-start"
          >
            <div className="flex h-24 w-24 items-center justify-center border border-hairline-strong font-serif text-3xl font-normal text-paper">
              {solution.glyph}
            </div>
            <p className="mono-label m-0 whitespace-nowrap text-paper-faint">
              {solution.navLabel}
            </p>
          </div>
        </Reveal>
      </div>
    </header>
  );
}
```

- [ ] **Step 3: `WorkflowPillars.tsx` — "02 — WHERE IT RUNS", 3 workflow cards**

```tsx
// src/components/sections/solutions/WorkflowPillars.tsx
//
// Collapsed-border grid (container border-top+border-left, each cell
// border-right+border-bottom) — matches the export's own technique exactly.
// Deliberately not `.hairline-card` here: that utility's own border
// shorthand would fight the shared-edge collapse this layout needs.

import { Reveal } from '@/components/motion/Reveal';
import type { Solution } from '@/data/solutions';

export function WorkflowPillars({ solution }: { solution: Solution }) {
  return (
    <section
      data-screen-label="Pillars"
      className="border-b border-hairline px-8 py-30 max-md:py-16"
    >
      <div className="mx-auto max-w-[1200px]">
        <Reveal>
          <p className="mono-label m-0 mb-14 text-paper-dim">
            <span className="text-aurum">02</span> — WHERE IT RUNS
          </p>
        </Reveal>

        <div className="grid grid-cols-1 border-l border-t border-hairline sm:grid-cols-3">
          {solution.pillars.map((pillar, i) => (
            <Reveal key={pillar.index} delay={i * 0.07}>
              <div className="h-full border-b border-r border-hairline bg-[rgba(233,228,216,0.02)] px-8 py-10 transition-colors duration-160 hover:border-hairline-elevated hover:bg-[rgba(233,228,216,0.045)]">
                <p className="mono-label m-0 mb-6 text-paper-faint">
                  {pillar.index}
                </p>
                <h3 className="m-0 mb-3.5 font-serif text-h3 font-normal leading-snug">
                  {pillar.title}
                </h3>
                <p className="m-0 text-sm leading-relaxed text-paper-dim">
                  {pillar.body}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 4: `ProofBand.tsx` — paper band with quote+metric, or the honest empty state (D5)**

```tsx
// src/components/sections/solutions/ProofBand.tsx
//
// Paper band (the one palette inversion on this page, per tokens.md §8.1
// aurum-deep-on-paper rule). Quote present (Finance/Healthcare/Logistics) or
// D5's honest empty state (Energy/Insurance) — export-verbatim, flagged
// v1.2-addendum-pending since it isn't in copy.md.

import { Reveal } from '@/components/motion/Reveal';
import { CountUp } from '@/components/motion/CountUp';
import { GrainOverlay } from '@/components/systems/GrainOverlay';
import type { Solution } from '@/data/solutions';

export function ProofBand({ solution }: { solution: Solution }) {
  return (
    <section
      data-screen-label="Proof"
      className="on-paper relative overflow-hidden bg-paper px-8 py-30 text-ink-on-paper max-md:py-16"
    >
      <GrainOverlay opacity={0.035} />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-15 top-1/2 -translate-y-1/2 select-none font-serif text-[340px] leading-none text-[rgba(12,12,16,0.035)]"
      >
        Nx
      </div>

      <div className="relative mx-auto max-w-[1200px]">
        <Reveal>
          <p className="mono-label m-0 mb-12 text-paper-faint">
            <span className="text-aurum-deep">03</span> — IN PRODUCTION
          </p>
        </Reveal>

        {solution.quote ? (
          <Reveal delay={0.05}>
            <blockquote className="m-0 mb-8 max-w-[860px] text-balance font-serif text-[clamp(28px,3.4vw,40px)] font-normal leading-[1.2] tracking-[-0.01em]">
              &ldquo;{solution.quote.text}&rdquo;
            </blockquote>
          </Reveal>
        ) : (
          <Reveal delay={0.05}>
            {/* D5: honest empty proof-state — export-verbatim, v1.2-addendum-pending */}
            <p className="mono-label m-0 mb-8 text-paper-faint">
              CASE STUDY IN PROGRESS — METRICS BELOW ARE LIVE
            </p>
          </Reveal>
        )}

        {solution.quote && (
          <Reveal delay={0.1}>
            <div className="mb-9">
              <div className="mb-3.5 h-px w-10 bg-aurum-deep" aria-hidden="true" />
              <p className="mono-label m-0 text-paper-faint">
                {solution.quote.name} · {solution.quote.role}
              </p>
            </div>
          </Reveal>
        )}

        <Reveal delay={0.16}>
          <div className="grid grid-cols-1 gap-8 border-t border-[rgba(12,12,16,0.14)] pt-9 sm:grid-cols-[auto_1fr] sm:items-end sm:gap-12">
            {/* On the paper band, the metric renders as solid ink-on-paper
                text, not the `.metric-gradient` platinum gradient — that
                utility's stops (tokens.md §8.4) assume an ink background;
                on paper it would be nearly invisible. */}
            <p className="m-0 font-serif text-[clamp(40px,4vw,56px)] leading-none tracking-[-0.02em] text-ink-on-paper">
              <CountUp
                value={solution.metric.value}
                decimals={solution.metric.decimals}
                prefix={solution.metric.prefix}
                suffix={solution.metric.suffix}
              />
            </p>
            <p className="measure m-0 text-sm leading-normal text-paper-faint">
              {solution.metric.label}
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
```

- [ ] **Step 5: `SolutionCTA.tsx` — per-slug CTA (D6: copy.md lead-in + universal REQUEST A DEMO)**

```tsx
// src/components/sections/solutions/SolutionCTA.tsx
import { Reveal } from '@/components/motion/Reveal';
import { AtmosphereGlow } from '@/components/chrome/AtmosphereGlow';
import type { Solution } from '@/data/solutions';

export function SolutionCTA({ solution }: { solution: Solution }) {
  return (
    <section
      id="demo"
      data-screen-label="CTA"
      className="relative overflow-hidden px-8 pb-40 pt-35 text-center max-md:pb-24 max-md:pt-24"
    >
      <AtmosphereGlow
        variant="warm"
        className="pointer-events-none absolute inset-x-0 -top-30 mx-auto h-[700px] w-[900px]"
      />
      <div className="relative mx-auto flex max-w-[760px] flex-col items-center gap-9">
        <Reveal>
          <p className="mono-label m-0 text-paper-dim">
            <span className="text-aurum">04</span> — SEE IT RUN
          </p>
        </Reveal>
        <Reveal delay={0.07}>
          <h2 className="m-0 text-balance font-serif text-[clamp(36px,4.5vw,56px)] font-normal leading-[1.08] tracking-[-0.015em]">
            Bring one workflow. We&rsquo;ll run it live.
          </h2>
        </Reveal>
        {solution.ctaLead && (
          <Reveal delay={0.11}>
            <p className="m-0 max-w-[480px] text-body leading-relaxed text-paper-dim">
              {solution.ctaLead}
            </p>
          </Reveal>
        )}
        <Reveal delay={0.14}>
          <a
            href="/demo"
            className="inline-block whitespace-nowrap rounded-sm bg-paper px-10 py-[18px] font-mono text-[11px] uppercase tracking-[0.16em] text-ink-on-paper transition-colors duration-160 hover:bg-aurum focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-2"
          >
            REQUEST A DEMO
          </a>
        </Reveal>
        <Reveal delay={0.21}>
          <p className="mono-label m-0 whitespace-nowrap text-paper-faint">
            30 MINUTES · YOUR SYSTEMS · LIVE
          </p>
        </Reveal>
      </div>
    </section>
  );
}
```

- [ ] **Step 6: `src/app/solutions/[slug]/page.tsx` — `generateStaticParams`, `notFound`**

```tsx
// src/app/solutions/[slug]/page.tsx
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SOLUTIONS, getSolution } from '@/data/solutions';
import { SolutionHeader } from '@/components/sections/solutions/SolutionHeader';
import { WorkflowPillars } from '@/components/sections/solutions/WorkflowPillars';
import { ProofBand } from '@/components/sections/solutions/ProofBand';
import { SolutionCTA } from '@/components/sections/solutions/SolutionCTA';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return SOLUTIONS.map((solution) => ({ slug: solution.slug }));
}

// Any slug outside the 5 generated above 404s — no on-demand rendering
// for unknown industries.
export const dynamicParams = false;

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const solution = getSolution(slug);
  if (!solution) return {};
  return {
    title: `${solution.name} — Nexsonium`,
    description: solution.sub,
  };
}

export default async function SolutionPage({ params }: PageProps) {
  const { slug } = await params;
  const solution = getSolution(slug);
  if (!solution) notFound();

  return (
    <main>
      <SolutionHeader solution={solution} />
      <WorkflowPillars solution={solution} />
      <ProofBand solution={solution} />
      <SolutionCTA solution={solution} />
    </main>
  );
}
```

- [ ] **Step 7: Verify the build**

```powershell
cd "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
npm run build
npx tsc --noEmit
```

Expected: green, and the build output lists all 5 static params (`/solutions/finance`, `/healthcare`, `/energy`, `/logistics`, `/insurance`) as prerendered routes. If any phase-01 primitive rejects a prop used above, extend its type there (never work around it here).

---

### Task 4: `src/data/case-studies.ts` — the 3-case data source

**Files:**
- Create: `src/data/case-studies.ts`

Every string below is copy.md §4.1–4.3 verbatim. Per phase-08 plan D10, each metric cell is typed as a discriminated union — `kind: 'count'` (a clean single number, rendered via `<CountUp>`) or `kind: 'text'` (an "X→Y" transition or a comma-grouped figure that `CountUp.tsx`'s `toFixed()`-based renderer would mangle, rendered as static `Reveal`-animated text). `heroMetrics` mirrors the export's 4-cell hero strip; `numbersGrid` is a *different*, complementary set of ledger numbers for the deeper "THE NUMBERS" section (never repeating a `heroMetrics` figure, to avoid visual redundancy — every number is still ledger-safe, just not doubly rendered on one page).

- [ ] **Step 1: Write the typed data file**

```ts
// src/data/case-studies.ts
//
// Single source of truth for /customers (index) and /customers/[slug].
// All copy verbatim from copy.md §4.1-4.3. See phase-08 plan D10 for the
// count/text metric-cell split rationale.

export type CaseStudySlug =
  | 'castellan-energy'
  | 'marren-health'
  | 'arclight-logistics';

export type MetricCell =
  | {
      kind: 'count';
      value: number;
      decimals: number;
      prefix?: string;
      suffix?: string;
      label: string;
    }
  | {
      kind: 'text';
      value: string;
      label: string;
    };

export interface CaseStudyQuote {
  text: string;
  name: string;
  role: string;
}

export interface CaseStudy {
  slug: CaseStudySlug;
  industry: string;
  company: string;
  title: string;
  standfirst: string;
  situation: string;
  run: string;
  quote: CaseStudyQuote;
  /** 3 cells shown on the /customers index card. */
  cardMetrics: [MetricCell, MetricCell, MetricCell];
  /** 4 cells shown on the detail page's hero metrics strip. */
  heroMetrics: [MetricCell, MetricCell, MetricCell, MetricCell];
  /** "THE NUMBERS" full grid on the detail page — complementary to heroMetrics. */
  numbersGrid: MetricCell[];
}

export const CASE_STUDIES: CaseStudy[] = [
  {
    slug: 'castellan-energy',
    industry: 'FINANCE',
    company: 'CASTELLAN ENERGY',
    title: 'Eleven days to six hours.',
    standfirst:
      'How a $6B energy operator rebuilt invoice-to-pay around supervised agents — and recovered $14.2M in year one.',
    situation:
      'Castellan’s AP team processed 41,000 invoices a month across SAP and Coupa. Three-way matching was manual past the 60% straight-through ceiling; the close ran eleven days; auditors sampled 2% of transactions and still found exceptions every quarter.',
    run: 'Nx took invoice intake, matching, and exception assembly in week one — with every payment above $50K gated to a named approver. By month three, straight-through processing hit 99.7%. The evidence ledger replaced audit sampling: auditors now query 100% of transactions directly.',
    quote: {
      text: 'Invoice-to-pay went from eleven days to six hours. Our auditors signed off in week one.',
      name: 'Elena Voss',
      role: 'CFO',
    },
    cardMetrics: [
      { kind: 'text', value: '11d → 6h', label: 'Invoice-to-pay' },
      {
        kind: 'count',
        value: 14.2,
        decimals: 1,
        prefix: '$',
        suffix: 'M',
        label: 'Recovered',
      },
      { kind: 'count', value: 0, decimals: 0, label: 'Exceptions' },
    ],
    heroMetrics: [
      { kind: 'text', value: '11d → 6h', label: '/01 CYCLE TIME' },
      {
        kind: 'count',
        value: 14.2,
        decimals: 1,
        prefix: '$',
        suffix: 'M',
        label: '/02 RECOVERED',
      },
      { kind: 'count', value: 0, decimals: 0, label: '/03 EXCEPTIONS' },
      {
        kind: 'count',
        value: 99.7,
        decimals: 1,
        suffix: '%',
        label: '/04 STRAIGHT-THROUGH',
      },
    ],
    numbersGrid: [
      {
        kind: 'text',
        value: '41,000/mo',
        label: 'Invoices processed across SAP and Coupa',
      },
      {
        kind: 'count',
        value: 50,
        decimals: 0,
        prefix: '$',
        suffix: 'K',
        label: 'Approval-gate threshold per payment',
      },
      {
        kind: 'count',
        value: 100,
        decimals: 0,
        suffix: '%',
        label: 'Transactions queryable directly by auditors',
      },
    ],
  },
  {
    slug: 'marren-health',
    industry: 'HEALTHCARE',
    company: 'MARREN HEALTH',
    title: 'The backlog that vanished.',
    standfirst:
      'A 14-hospital system cleared a 9-week prior-authorization backlog in 11 days — with a clinician approving every clinical call.',
    situation:
      '6,800 prior-auth requests were waiting. Median turnaround was 3 days; denials ran 22%; patients rescheduled procedures while paperwork sat in queues.',
    run: 'Nx read each request against payer policy, assembled the clinical evidence from Epic, and drafted determinations — clinicians approved or overrode each one from a single queue. Denials dropped because submissions arrived complete: payer kickbacks fell 61%.',
    quote: {
      text: 'Our clinicians stopped being clerks. The queue is empty by 10am.',
      name: 'Dr. Amara Okafor',
      role: 'Chief Medical Information Officer, Marren Health',
    },
    cardMetrics: [
      { kind: 'text', value: '9wk → 11d', label: 'Backlog cleared' },
      { kind: 'count', value: 61, decimals: 0, suffix: '%', label: 'Fewer kickbacks' },
      { kind: 'text', value: '3d → 4h', label: 'Turnaround' },
    ],
    heroMetrics: [
      { kind: 'text', value: '9wk → 11d', label: '/01 BACKLOG CLEARED' },
      { kind: 'text', value: '3d → 4h', label: '/02 TURNAROUND' },
      {
        kind: 'count',
        value: 61,
        decimals: 0,
        suffix: '%',
        label: '/03 FEWER KICKBACKS',
      },
      {
        kind: 'count',
        value: 34,
        decimals: 0,
        suffix: '%',
        label: '/04 DENIALS REVERSED',
      },
    ],
    numbersGrid: [
      {
        kind: 'text',
        value: '6,800',
        label: 'Prior-authorization requests waiting when Nx went live',
      },
      {
        kind: 'count',
        value: 22,
        decimals: 0,
        suffix: '%',
        label: 'Denial rate before Nx — the situation baseline',
      },
      {
        kind: 'count',
        value: 14,
        decimals: 0,
        label: 'Hospitals in the system Nx now covers',
      },
    ],
  },
  {
    slug: 'arclight-logistics',
    industry: 'LOGISTICS',
    company: 'ARCLIGHT LOGISTICS',
    title: 'Exceptions in twenty-two minutes.',
    standfirst:
      'A global 3PL turned shipment exceptions from a night-shift war room into a supervised, self-resolving system.',
    situation:
      '2,100 exceptions a day across 31 countries. Average resolution: 6.5 hours, most of it spent gathering context — carrier status, contract terms, customer SLAs — before anyone could decide anything.',
    run: 'Nx watches every active shipment, detects exceptions, prices the recovery options against contracts and SLAs, and executes the rebooking — escalating only when cost or commitment thresholds are crossed. 81% of exceptions now resolve without a human touch.',
    quote: {
      text: 'The war room is gone. The system fixes the shipment before the customer notices.',
      name: 'Marcus Thorne',
      role: 'COO',
    },
    cardMetrics: [
      { kind: 'text', value: '6.5h → 22m', label: 'Resolution' },
      { kind: 'count', value: 81, decimals: 0, suffix: '%', label: 'Zero-touch' },
      {
        kind: 'count',
        value: 2.4,
        decimals: 1,
        suffix: '%',
        label: 'Freight recovered',
      },
    ],
    heroMetrics: [
      { kind: 'text', value: '6.5h → 22m', label: '/01 RESOLUTION' },
      {
        kind: 'count',
        value: 81,
        decimals: 0,
        suffix: '%',
        label: '/02 ZERO-TOUCH',
      },
      {
        kind: 'count',
        value: 2.4,
        decimals: 1,
        suffix: '%',
        label: '/03 FREIGHT RECOVERED',
      },
      { kind: 'count', value: 14, decimals: 0, label: '/04 ROLES REDEPLOYED' },
    ],
    numbersGrid: [
      {
        kind: 'text',
        value: '2,100/day',
        label: 'Shipment exceptions detected across 31 countries',
      },
      {
        kind: 'text',
        value: '6.5 hrs',
        label: 'Average resolution time before Nx — the situation baseline',
      },
    ],
  },
];

export function getCaseStudy(slug: string): CaseStudy | undefined {
  return CASE_STUDIES.find((c) => c.slug === slug);
}
```

- [ ] **Step 2: Typecheck**

```powershell
cd "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
npx tsc --noEmit
```

Expected: no errors, and the discriminated union narrows correctly at every render call site built in Tasks 5–6 (a `switch (cell.kind)` or `cell.kind === 'count'` guard is required before reading `cell.value` as `number` vs `string`).

---

### Task 5: `/customers` index — filterable case-study grid (P0-2, D2/D3/D12/D14)

**Files:**
- Create: `src/components/sections/customers/CustomersHeader.tsx`
- Create: `src/components/sections/customers/CaseStudyFilter.tsx`
- Create: `src/components/sections/customers/CustomersCTA.tsx`
- Create: `src/app/customers/page.tsx`

- [ ] **Step 1: `CustomersHeader.tsx` (D12 — export-only header copy, flagged v1.2-addendum-pending)**

```tsx
// src/components/sections/customers/CustomersHeader.tsx
//
// D12: this exact H1/sub/eyebrow isn't in copy.md (no "Customers index"
// section exists there) — used verbatim from the export, confirmed
// arithmetically sound by believability-audit-v2.md §B. v1.2-addendum-pending.

import { Reveal } from '@/components/motion/Reveal';
import { AtmosphereGlow } from '@/components/chrome/AtmosphereGlow';

export function CustomersHeader() {
  return (
    <header
      data-screen-label="Customers header"
      className="relative overflow-hidden border-b border-hairline px-8 pb-16 pt-[172px]"
    >
      <AtmosphereGlow
        variant="cool"
        className="pointer-events-none absolute inset-x-0 -top-[180px] mx-auto h-[520px] w-[1000px]"
      />
      <div className="relative mx-auto max-w-[1200px]">
        <Reveal>
          <p className="mono-label m-0 mb-6 text-paper-dim">
            <span className="text-aurum">01</span> — CUSTOMERS
          </p>
        </Reveal>
        <Reveal delay={0.07}>
          <h1 className="m-0 mb-6 max-w-[780px] text-balance font-serif text-[clamp(44px,5.5vw,76px)] font-normal leading-[1.04] tracking-[-0.02em]">
            In production, not in <em className="italic">pilot</em>.
          </h1>
        </Reveal>
        <Reveal delay={0.14}>
          <p className="measure m-0 text-body-lg leading-relaxed text-paper-dim">
            47 of the world&rsquo;s largest operators run Nexsonium agents
            against real workflows, real systems, real audits — 31
            countries, zero sandboxes.
          </p>
        </Reveal>
      </div>
    </header>
  );
}
```

- [ ] **Step 2: `CaseStudyFilter.tsx` — filter chips (D3) + case cards (P0-2) + empty state**

```tsx
// src/components/sections/customers/CaseStudyFilter.tsx
//
// 'use client': the industry filter is genuinely interactive (no URL state
// needed — this is a display filter over 3 already-static cards, unlike the
// Solutions/Case-Study switchers which ARE real routes per D1).
//
// P0-2 (believability-audit-v2.md): "READ THE CASE STUDY →" is ink-at-rest
// (text-paper) with a hairline-strong bottom border; aurum only on
// hover/focus (phase-08 plan D2).
// D3: filter-chip selected state uses the same hairline-strong + 0.04-bg
// recipe as P0-3 elsewhere, not aurum — extending that rule here even
// though the audit's literal P0-3 list didn't name this page.

'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Reveal } from '@/components/motion/Reveal';
import { CASE_STUDIES, type MetricCell } from '@/data/case-studies';

const FILTERS = [
  'ALL',
  'FINANCE',
  'HEALTHCARE',
  'ENERGY',
  'LOGISTICS',
  'INSURANCE',
] as const;
type Filter = (typeof FILTERS)[number];

function formatMetric(cell: MetricCell): string {
  if (cell.kind === 'text') return cell.value;
  return `${cell.prefix ?? ''}${cell.value.toFixed(cell.decimals)}${cell.suffix ?? ''}`;
}

export function CaseStudyFilter() {
  const [active, setActive] = useState<Filter>('ALL');
  const visible = CASE_STUDIES.filter(
    (c) => active === 'ALL' || c.industry === active
  );

  return (
    <section
      data-screen-label="Case studies"
      className="border-b border-hairline px-8 pb-30 pt-22 max-md:pb-16"
    >
      <div className="mx-auto max-w-[1200px]">
        <div
          role="tablist"
          aria-label="Filter by industry"
          className="mb-12 flex flex-wrap gap-2.5"
        >
          {FILTERS.map((filter) => {
            const selected = filter === active;
            return (
              <button
                key={filter}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActive(filter)}
                className={
                  selected
                    ? 'whitespace-nowrap rounded-sm border border-hairline-strong bg-[rgba(233,228,216,0.04)] px-5 py-[11px] font-mono text-[11px] tracking-[0.14em] text-paper transition-colors duration-160 focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-2'
                    : 'whitespace-nowrap rounded-sm border border-hairline bg-[rgba(233,228,216,0.02)] px-5 py-[11px] font-mono text-[11px] tracking-[0.14em] text-paper-dim transition-colors duration-160 hover:border-hairline-elevated hover:text-paper focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-2'
                }
              >
                {filter}
              </button>
            );
          })}
        </div>

        {visible.length > 0 ? (
          <div className="grid grid-cols-1 gap-px border border-hairline bg-hairline sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((cs, i) => (
              <Reveal key={cs.slug} delay={i * 0.05}>
                <Link
                  href={`/customers/${cs.slug}`}
                  className="group block h-full bg-ink-0 px-9 py-10 no-underline transition-colors duration-160 hover:bg-[rgba(233,228,216,0.03)] focus-visible:outline focus-visible:outline-1 focus-visible:-outline-offset-2 focus-visible:outline-aurum"
                >
                  <p className="mono-label m-0 mb-5 text-paper-faint">
                    {cs.industry} · {cs.company}
                  </p>
                  <h3 className="m-0 mb-3.5 font-serif text-h3 font-normal leading-snug">
                    {cs.title}
                  </h3>
                  <p className="m-0 mb-7 text-[15px] leading-relaxed text-paper-dim">
                    {cs.standfirst}
                  </p>
                  <div className="mb-6 flex flex-wrap gap-6 border-t border-hairline pt-5">
                    {cs.cardMetrics.map((metric) => (
                      <div key={metric.label}>
                        <p className="m-0 mb-1 font-serif text-[22px] tracking-[-0.01em] text-paper">
                          {formatMetric(metric)}
                        </p>
                        <p className="m-0 text-xs text-paper-faint">
                          {metric.label}
                        </p>
                      </div>
                    ))}
                  </div>
                  <span className="inline-block whitespace-nowrap border-b border-hairline-strong pb-0.5 font-mono text-[11px] tracking-[0.14em] text-paper transition-colors duration-160 group-hover:border-aurum group-hover:text-aurum group-focus-visible:border-aurum group-focus-visible:text-aurum">
                    READ THE CASE STUDY →
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="border border-hairline bg-[rgba(233,228,216,0.01)] px-8 py-18 text-center">
            <svg
              width="40"
              height="40"
              viewBox="0 0 40 40"
              fill="none"
              stroke="#56544D"
              strokeWidth="1.2"
              className="mx-auto mb-5"
              aria-hidden="true"
            >
              <circle cx="17" cy="17" r="11" />
              <path d="M25 25l9 9" />
            </svg>
            <p className="m-0 mb-2 font-serif text-2xl text-paper">
              Nothing here yet.
            </p>
            <p className="m-0 mb-6 text-[15px] text-paper-dim">
              This case study is still in production. Try a different
              industry — or ask us directly; odds are we&rsquo;ve run it.
            </p>
            <a
              href="#demo"
              className="whitespace-nowrap border-b border-[rgba(201,169,97,0.4)] pb-0.5 font-mono text-[11px] tracking-[0.16em] text-aurum focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-2"
            >
              TALK TO AN ENGINEER →
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
```

- [ ] **Step 3: `CustomersCTA.tsx` (reuses Home's CTA H2 verbatim — copy.md §1 CTA, ledger-safe)**

```tsx
// src/components/sections/customers/CustomersCTA.tsx
import { Reveal } from '@/components/motion/Reveal';
import { AtmosphereGlow } from '@/components/chrome/AtmosphereGlow';

export function CustomersCTA() {
  return (
    <section
      id="demo"
      data-screen-label="CTA"
      className="relative overflow-hidden px-8 pb-40 pt-35 text-center max-md:pb-24 max-md:pt-24"
    >
      <AtmosphereGlow
        variant="warm"
        className="pointer-events-none absolute inset-x-0 -top-30 mx-auto h-[700px] w-[900px]"
      />
      <div className="relative mx-auto flex max-w-[760px] flex-col items-center gap-10">
        <Reveal>
          <h2 className="m-0 text-balance font-serif text-[clamp(40px,5vw,64px)] font-normal leading-[1.08] tracking-[-0.015em]">
            See Nx run <em className="italic">your</em> workflow.
          </h2>
        </Reveal>
        <Reveal delay={0.07}>
          <a
            href="/demo"
            className="inline-block whitespace-nowrap rounded-sm bg-paper px-10 py-[18px] font-mono text-[11px] uppercase tracking-[0.16em] text-ink-on-paper transition-colors duration-160 hover:bg-aurum focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-2"
          >
            REQUEST A DEMO
          </a>
        </Reveal>
        <Reveal delay={0.14}>
          <p className="mono-label m-0 whitespace-nowrap text-paper-faint">
            30 MINUTES · YOUR SYSTEMS · LIVE
          </p>
        </Reveal>
      </div>
    </section>
  );
}
```

- [ ] **Step 4: `src/app/customers/page.tsx` — reuses phase-03's `LogoWall` for the "Reach" strip (D14)**

```tsx
// src/app/customers/page.tsx
import type { Metadata } from 'next';
import { CustomersHeader } from '@/components/sections/customers/CustomersHeader';
import { CaseStudyFilter } from '@/components/sections/customers/CaseStudyFilter';
import LogoWall from '@/components/sections/home/LogoWall';
import { CustomersCTA } from '@/components/sections/customers/CustomersCTA';

export const metadata: Metadata = {
  title: 'Customers — Nexsonium',
  description:
    'Forty-seven of the world’s largest operators run Nexsonium agents against real workflows, real systems, real audits — 31 countries, zero sandboxes.',
};

export default function CustomersPage() {
  return (
    <main>
      <CustomersHeader />
      <CaseStudyFilter />
      <LogoWall />
      <CustomersCTA />
    </main>
  );
}
```

- [ ] **Step 5: Verify the build**

```powershell
cd "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
npm run build
npx tsc --noEmit
```

Expected: green. Confirm `CaseStudyFilter` compiles as a client boundary (check `.next`'s build output for a separate client chunk) while `page.tsx` itself stays a server component importing it — same pattern as phase-06's `IntegrationsGrid`. If `LogoWall`'s actual export signature from phase-03 differs from the no-props default export assumed here, adapt the import — do not duplicate its markup.

---

### Task 6: `/customers/[slug]` — the 3 case-study pages (P0-3, magazine layout)

The task brief describes this page as "challenge→deployment→numbers→pull-quote... near-white bg." The locked export's actual proven layout (which this plan follows for fidelity, per the master plan's screenshot-compare law) is: header → hero-metrics strip → **THE SITUATION** (challenge) → **THE RUN** (deployment) → pull-quote (paper band) → **THE NUMBERS** (a second, complementary numbers section) → more cases → CTA — i.e. the pull-quote sits *between* the narrative and the deeper numbers grid, not after it. "Near-white bg" describes that one paper pull-quote band (the export's only palette inversion on this page), not the whole route — the rest stays on ink, matching every other interior page's "calmer than Home" mandate. `/customers/castellan-energy` is in the phase-11 Lighthouse mobile ≥90 gate; this page ships no canvas, no WebGL, and no images (only `Reveal`/`CountUp`/CSS-only `AtmosphereGlow` drift), so it is lean by construction — confirmed in Task 7.

**Files:**
- Create: `src/components/sections/case-study/CaseSwitcher.tsx`
- Create: `src/components/sections/case-study/CaseHeader.tsx`
- Create: `src/components/sections/case-study/MetricCellView.tsx`
- Create: `src/components/sections/case-study/HeroMetrics.tsx`
- Create: `src/components/sections/case-study/Narrative.tsx`
- Create: `src/components/sections/case-study/PullQuote.tsx`
- Create: `src/components/sections/case-study/NumbersGrid.tsx`
- Create: `src/components/sections/case-study/MoreCases.tsx`
- Create: `src/components/sections/case-study/CaseCTA.tsx`
- Create: `src/app/customers/[slug]/page.tsx`

- [ ] **Step 1: `CaseSwitcher.tsx` — the case switcher, real routes (D1/P0-3)**

```tsx
// src/components/sections/case-study/CaseSwitcher.tsx
//
// Same P0-3 recipe as SolutionSwitcher (phase-08 plan D1): selected =
// border-hairline-strong + rgba(233,228,216,0.04) bg, never aurum.

import Link from 'next/link';
import { CASE_STUDIES, type CaseStudySlug } from '@/data/case-studies';

export function CaseSwitcher({ current }: { current: CaseStudySlug }) {
  return (
    <div
      role="tablist"
      aria-label="Case study"
      className="mb-10 flex flex-wrap gap-2.5"
    >
      {CASE_STUDIES.map((cs) => {
        const selected = cs.slug === current;
        return (
          <Link
            key={cs.slug}
            href={`/customers/${cs.slug}`}
            role="tab"
            aria-selected={selected}
            aria-current={selected ? 'page' : undefined}
            className={
              selected
                ? 'whitespace-nowrap rounded-sm border border-hairline-strong bg-[rgba(233,228,216,0.04)] px-[18px] py-[10px] font-mono text-[11px] tracking-[0.14em] text-paper no-underline transition-colors duration-160 focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-2'
                : 'whitespace-nowrap rounded-sm border border-hairline bg-[rgba(233,228,216,0.02)] px-[18px] py-[10px] font-mono text-[11px] tracking-[0.14em] text-paper-dim no-underline transition-colors duration-160 hover:border-hairline-elevated hover:text-paper focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-2'
            }
          >
            {cs.company}
          </Link>
        );
      })}
    </div>
  );
}
```

- [ ] **Step 2: `CaseHeader.tsx` — breadcrumb (D11: the one aurum moment) + switcher + H1/standfirst**

```tsx
// src/components/sections/case-study/CaseHeader.tsx
//
// D11: the breadcrumb's industry segment is this page's single aurum
// moment (believability-audit-v2.md P0-3's own "leave the eyebrow-index
// aurum untouched" instruction, applied to this page's equivalent element).

import Link from 'next/link';
import { Reveal } from '@/components/motion/Reveal';
import { AtmosphereGlow } from '@/components/chrome/AtmosphereGlow';
import { CaseSwitcher } from './CaseSwitcher';
import type { CaseStudy } from '@/data/case-studies';

export function CaseHeader({ caseStudy }: { caseStudy: CaseStudy }) {
  return (
    <header
      data-screen-label="Case header"
      className="relative overflow-hidden border-b border-hairline px-8 pb-20 pt-[172px]"
    >
      <AtmosphereGlow
        variant="cool"
        className="pointer-events-none absolute inset-x-0 -top-[180px] mx-auto h-[540px] w-[1000px]"
      />
      <div className="relative mx-auto max-w-[880px]">
        <Reveal>
          <p className="mono-label m-0 mb-7 flex flex-wrap items-center gap-2.5 whitespace-nowrap">
            <Link
              href="/customers"
              className="text-paper-faint no-underline focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-2"
            >
              CUSTOMERS
            </Link>
            <span className="text-paper-faint">/</span>
            <span className="text-aurum">{caseStudy.industry}</span>
            <span className="text-paper-faint">/</span>
            <span className="text-paper-dim">{caseStudy.company}</span>
          </p>
        </Reveal>

        <Reveal delay={0.03}>
          <CaseSwitcher current={caseStudy.slug} />
        </Reveal>

        <Reveal delay={0.08}>
          <h1 className="m-0 mb-6 text-balance font-serif text-[clamp(44px,5.5vw,72px)] font-normal leading-[1.05] tracking-[-0.02em]">
            {caseStudy.title}
          </h1>
        </Reveal>

        <Reveal delay={0.14}>
          <p className="m-0 text-body-lg leading-relaxed text-paper-dim">
            {caseStudy.standfirst}
          </p>
        </Reveal>
      </div>
    </header>
  );
}
```

- [ ] **Step 3: `MetricCellView.tsx` — shared discriminated-union renderer (D10)**

```tsx
// src/components/sections/case-study/MetricCellView.tsx
//
// Shared renderer for the case-study MetricCell union (phase-08 plan D10):
// 'count' cells animate via CountUp; 'text' cells (transitions, comma-
// grouped figures) render as static text — CountUp's toFixed()-based
// renderer has no thousands-separator and cannot animate a transition.

import { CountUp } from '@/components/motion/CountUp';
import type { MetricCell } from '@/data/case-studies';

interface MetricCellViewProps {
  cell: MetricCell;
  className?: string;
}

export function MetricCellView({ cell, className = '' }: MetricCellViewProps) {
  if (cell.kind === 'count') {
    return (
      <span className={className}>
        <CountUp
          value={cell.value}
          decimals={cell.decimals}
          prefix={cell.prefix}
          suffix={cell.suffix}
        />
      </span>
    );
  }
  return <span className={className}>{cell.value}</span>;
}
```

- [ ] **Step 4: `HeroMetrics.tsx` — the 4-cell hero strip (CountUp for count cells)**

```tsx
// src/components/sections/case-study/HeroMetrics.tsx
import { Reveal } from '@/components/motion/Reveal';
import { MetricCellView } from './MetricCellView';
import type { CaseStudy } from '@/data/case-studies';

export function HeroMetrics({ caseStudy }: { caseStudy: CaseStudy }) {
  return (
    <section
      data-screen-label="Hero metrics"
      className="relative overflow-hidden border-b border-hairline px-8"
    >
      <div className="relative mx-auto grid max-w-[880px] grid-cols-1 gap-10 py-16 sm:grid-cols-2 lg:grid-cols-4">
        {caseStudy.heroMetrics.map((metric, i) => (
          <Reveal key={metric.label} delay={i * 0.07}>
            <div>
              <p className="mono-label m-0 mb-2.5 text-paper-faint">
                {metric.label}
              </p>
              <MetricCellView
                cell={metric}
                className="metric-gradient block font-serif text-[clamp(32px,3.6vw,44px)] leading-none tracking-[-0.01em]"
              />
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
```

- [ ] **Step 5: `Narrative.tsx` — THE SITUATION / THE RUN**

```tsx
// src/components/sections/case-study/Narrative.tsx
import { Reveal } from '@/components/motion/Reveal';
import type { CaseStudy } from '@/data/case-studies';

export function Narrative({ caseStudy }: { caseStudy: CaseStudy }) {
  return (
    <section
      data-screen-label="Narrative"
      className="px-8 py-30 max-md:py-16"
    >
      <div className="mx-auto max-w-[780px]">
        <div className="mb-20">
          <Reveal>
            <p className="mono-label m-0 mb-5 text-paper-dim">
              <span className="text-aurum">01</span> — THE SITUATION
            </p>
          </Reveal>
          <Reveal delay={0.05}>
            <p className="m-0 text-body-lg leading-[1.65] text-paper">
              {caseStudy.situation}
            </p>
          </Reveal>
        </div>
        <div>
          <Reveal>
            <p className="mono-label m-0 mb-5 text-paper-dim">
              <span className="text-aurum">02</span> — THE RUN
            </p>
          </Reveal>
          <Reveal delay={0.05}>
            <p className="m-0 text-body-lg leading-[1.65] text-paper">
              {caseStudy.run}
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 6: `PullQuote.tsx` — the "near-white" paper band**

```tsx
// src/components/sections/case-study/PullQuote.tsx
import { Reveal } from '@/components/motion/Reveal';
import { GrainOverlay } from '@/components/systems/GrainOverlay';
import type { CaseStudy } from '@/data/case-studies';

export function PullQuote({ caseStudy }: { caseStudy: CaseStudy }) {
  return (
    <section
      data-screen-label="Quote"
      className="on-paper relative overflow-hidden bg-paper px-8 py-30 text-ink-on-paper max-md:py-16"
    >
      <GrainOverlay opacity={0.035} />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-15 top-1/2 -translate-y-1/2 select-none font-serif text-[320px] leading-none text-[rgba(12,12,16,0.035)]"
      >
        Nx
      </div>
      <div className="relative mx-auto max-w-[880px]">
        <Reveal>
          <blockquote className="m-0 mb-6 text-balance font-serif text-[clamp(30px,3.6vw,42px)] font-normal leading-[1.2] tracking-[-0.01em]">
            &ldquo;{caseStudy.quote.text}&rdquo;
          </blockquote>
        </Reveal>
        <Reveal delay={0.06}>
          <div className="mb-4 h-px w-11 bg-aurum-deep" aria-hidden="true" />
          <p className="mono-label m-0 text-paper-faint">
            {caseStudy.quote.name.toUpperCase()} ·{' '}
            {caseStudy.quote.role.toUpperCase()}
          </p>
        </Reveal>
      </div>
    </section>
  );
}
```

- [ ] **Step 7: `NumbersGrid.tsx` — "THE NUMBERS", complementary to the hero strip**

```tsx
// src/components/sections/case-study/NumbersGrid.tsx
import { Reveal } from '@/components/motion/Reveal';
import { MetricCellView } from './MetricCellView';
import type { CaseStudy } from '@/data/case-studies';

export function NumbersGrid({ caseStudy }: { caseStudy: CaseStudy }) {
  return (
    <section
      data-screen-label="Numbers"
      className="border-b border-hairline px-8 py-30 max-md:py-16"
    >
      <div className="mx-auto max-w-[1200px]">
        <Reveal>
          <p className="mono-label m-0 mb-14 text-paper-dim">
            <span className="text-aurum">03</span> — THE NUMBERS
          </p>
        </Reveal>
        <div className="grid grid-cols-1 border-l border-t border-hairline sm:grid-cols-2 lg:grid-cols-3">
          {caseStudy.numbersGrid.map((cell, i) => (
            <Reveal key={cell.label} delay={i * 0.07}>
              <div className="h-full border-b border-r border-hairline bg-[rgba(233,228,216,0.02)] px-7 py-11">
                <MetricCellView
                  cell={cell}
                  className="m-0 mb-2.5 block font-serif text-[30px] tracking-[-0.01em]"
                />
                <p className="m-0 text-[13px] leading-relaxed text-paper-dim">
                  {cell.label}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 8: `MoreCases.tsx` — links to the other 2 cases only (not itself, unlike the export's self-inclusive switcher)**

```tsx
// src/components/sections/case-study/MoreCases.tsx
//
// The export's "MORE CASE STUDIES" module lists all 3 (including itself,
// harmless in a client-side switcher). With real routes, linking a page to
// itself is a dead-end UX — this plan shows only the other 2.

import Link from 'next/link';
import { Reveal } from '@/components/motion/Reveal';
import { CASE_STUDIES, type CaseStudySlug } from '@/data/case-studies';

export function MoreCases({ current }: { current: CaseStudySlug }) {
  const others = CASE_STUDIES.filter((cs) => cs.slug !== current);

  return (
    <section
      data-screen-label="More cases"
      className="border-b border-hairline px-8 py-30 max-md:py-16"
    >
      <div className="mx-auto max-w-[1200px]">
        <Reveal>
          <p className="mono-label m-0 mb-14 text-paper-dim">
            <span className="text-aurum">04</span> — MORE CASE STUDIES
          </p>
        </Reveal>
        <div className="grid grid-cols-1 gap-px border border-hairline bg-hairline sm:grid-cols-2">
          {others.map((cs, i) => (
            <Reveal key={cs.slug} delay={i * 0.07}>
              <Link
                href={`/customers/${cs.slug}`}
                className="block bg-ink-0 px-7 py-8 no-underline transition-colors duration-160 hover:bg-[rgba(233,228,216,0.03)] focus-visible:outline focus-visible:outline-1 focus-visible:-outline-offset-2 focus-visible:outline-aurum"
              >
                <p className="mono-label m-0 mb-3 text-paper-faint">
                  {cs.industry} · {cs.company}
                </p>
                <p className="m-0 font-serif text-[21px] text-paper">
                  {cs.title}
                </p>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 9: `CaseCTA.tsx`**

```tsx
// src/components/sections/case-study/CaseCTA.tsx
import { Reveal } from '@/components/motion/Reveal';
import { AtmosphereGlow } from '@/components/chrome/AtmosphereGlow';

export function CaseCTA() {
  return (
    <section
      id="demo"
      data-screen-label="CTA"
      className="relative overflow-hidden px-8 pb-40 pt-35 text-center max-md:pb-24 max-md:pt-24"
    >
      <AtmosphereGlow
        variant="warm"
        className="pointer-events-none absolute inset-x-0 -top-30 mx-auto h-[700px] w-[900px]"
      />
      <div className="relative mx-auto flex max-w-[760px] flex-col items-center gap-10">
        <Reveal>
          <h2 className="m-0 text-balance font-serif text-[clamp(40px,5vw,64px)] font-normal leading-[1.08] tracking-[-0.015em]">
            See Nx run <em className="italic">your</em> workflow.
          </h2>
        </Reveal>
        <Reveal delay={0.07}>
          <a
            href="/demo"
            className="inline-block whitespace-nowrap rounded-sm bg-paper px-10 py-[18px] font-mono text-[11px] uppercase tracking-[0.16em] text-ink-on-paper transition-colors duration-160 hover:bg-aurum focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-2"
          >
            REQUEST A DEMO
          </a>
        </Reveal>
        <Reveal delay={0.14}>
          <p className="mono-label m-0 whitespace-nowrap text-paper-faint">
            30 MINUTES · YOUR SYSTEMS · LIVE
          </p>
        </Reveal>
      </div>
    </section>
  );
}
```

- [ ] **Step 10: `src/app/customers/[slug]/page.tsx` — `generateStaticParams`, `notFound`**

```tsx
// src/app/customers/[slug]/page.tsx
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CASE_STUDIES, getCaseStudy } from '@/data/case-studies';
import { CaseHeader } from '@/components/sections/case-study/CaseHeader';
import { HeroMetrics } from '@/components/sections/case-study/HeroMetrics';
import { Narrative } from '@/components/sections/case-study/Narrative';
import { PullQuote } from '@/components/sections/case-study/PullQuote';
import { NumbersGrid } from '@/components/sections/case-study/NumbersGrid';
import { MoreCases } from '@/components/sections/case-study/MoreCases';
import { CaseCTA } from '@/components/sections/case-study/CaseCTA';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return CASE_STUDIES.map((cs) => ({ slug: cs.slug }));
}

// /customers/castellan-energy is in the phase-11 Lighthouse gate — any
// slug outside these 3 404s, no on-demand rendering.
export const dynamicParams = false;

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const caseStudy = getCaseStudy(slug);
  if (!caseStudy) return {};
  return {
    title: `${caseStudy.title} — Nexsonium`,
    description: caseStudy.standfirst,
  };
}

export default async function CaseStudyPage({ params }: PageProps) {
  const { slug } = await params;
  const caseStudy = getCaseStudy(slug);
  if (!caseStudy) notFound();

  return (
    <main>
      <CaseHeader caseStudy={caseStudy} />
      <HeroMetrics caseStudy={caseStudy} />
      <Narrative caseStudy={caseStudy} />
      <PullQuote caseStudy={caseStudy} />
      <NumbersGrid caseStudy={caseStudy} />
      <MoreCases current={caseStudy.slug} />
      <CaseCTA />
    </main>
  );
}
```

- [ ] **Step 11: Verify the build**

```powershell
cd "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
npm run build
npx tsc --noEmit
```

Expected: green, and the build output lists all 3 static params (`/customers/castellan-energy`, `/marren-health`, `/arclight-logistics`) as prerendered routes. Confirm no client-only primitive (`CountUp`, `AtmosphereGlow`, `Reveal`) forces an otherwise-server page into a full client bundle — each stays its own `'use client'` leaf per the phase-01 primitive contract.

---

## Task 7 — Verification (Opus drives; Sonnet applies fixes)

Run from the repo root: `C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE` (double-quote the space-containing path in every command).

- [ ] **Build + types, full route list:**

  ```powershell
  cd "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
  npm run build
  npx tsc --noEmit
  ```

  Both green. Confirm the build's route table lists exactly 9 new routes from this phase: `/solutions`, `/solutions/finance`, `/solutions/healthcare`, `/solutions/energy`, `/solutions/logistics`, `/solutions/insurance`, `/customers`, `/customers/castellan-energy`, `/customers/marren-health`, `/customers/arclight-logistics` — all prerendered (SSG), none dynamic.

- [ ] **Live playthrough (Playwright MCP), desktop 1440×900 — switchers are real routes, not client swaps:**

  ```powershell
  npm run dev
  ```

  1. Navigate to `http://localhost:3000/solutions`. Confirm it renders (header, 5-row grid, CTA) with **no** `design/reference/solutions-index` baseline lookup — this route is ADR-004 baseline-exempt.
  2. Click each of the 5 rows in the grid; confirm the browser URL changes to `/solutions/{slug}` each time (a real navigation, not a DOM swap) and the correct H1/pillars/quote(-or-empty-state)/metric render.
  3. On any `/solutions/[slug]` page, click each of the 5 industry-switcher buttons; confirm the URL changes every time and the selected button's border visibly brightens to `hairline-strong` with a faint background tint — **never gold**. Confirm Energy and Insurance render the honest empty-proof-state line instead of a quote (D5).
  4. Navigate to `http://localhost:3000/customers`. Click each of the 6 filter chips (`ALL`/`FINANCE`/`HEALTHCARE`/`ENERGY`/`LOGISTICS`/`INSURANCE`); confirm `ENERGY` and `INSURANCE` show the "Nothing here yet." empty state (D3/copy.md §10 pattern) and every other filter shows the correct 1–3 cards. Confirm the URL does **not** change on filter clicks (this is a display filter, not routing — by design, D3).
  5. Click a "READ THE CASE STUDY →" card; confirm the URL changes to `/customers/{slug}`.
  6. On a `/customers/[slug]` page, click each of the 3 case-switcher buttons in the header; confirm the URL changes every time and the selected button brightens to `hairline-strong` — never gold. Click a breadcrumb "CUSTOMERS" link; confirm it returns to `/customers`. Click both "MORE CASE STUDIES" cards; confirm each navigates to the correct other slug (never to itself).
  7. Confirm every `CountUp` metric (Solutions grid, Solutions ProofBand, Case Study hero strip, Case Study numbers grid) animates once on scroll-into-view and does not re-trigger on repeat scroll.

- [ ] **P0-2 verification (Customers card links) — rest AND hover states, both screenshotted:**

  Capture `/customers` at 1440px with no cursor interaction (rest state): confirm every visible "READ THE CASE STUDY →" renders `#E9E4D8` (ink, `text-paper`) with a visible `hairline-strong` bottom border — **not** aurum. Then hover one card's link and capture again: confirm it transitions to `text-aurum` + `border-aurum`. Confirm the arrow never wraps to its own line at any width down to 375px (`whitespace-nowrap`, tokens.md §8.6).

- [ ] **P0-3 verification (switcher/tab selected-state) — both this phase's switchers:**

  For `/solutions/finance` (or any slug) and for `/customers/castellan-energy` (or any case), screenshot the switcher/breadcrumb region at 1440px. Confirm: (a) the selected item's border is `hairline-strong` (`rgba(232,226,214,0.14)`) with a faint `rgba(233,228,216,0.04)` background fill, (b) it is visually **dimmer** than a hovered *unselected* item (`hairline-elevated`, `0.16` — confirm this by hovering a non-selected item in the same screenshot pass and comparing), (c) no switcher/chip/tab anywhere in this phase's routes renders aurum at rest.

- [ ] **Aurum-per-viewport sweep** — scroll all 9 new routes in ~600px steps at 1440px and 375px; at no scroll position is more than one aurum element visible simultaneously:

  | Route | Expected sole aurum-at-rest element (per D-note) |
  |---|---|
  | `/solutions` | `01` eyebrow digit (header); `02` eyebrow digit lower (separate viewport) |
  | `/solutions/[slug]` | `01` eyebrow digit (header, switcher is hairline-strong not aurum); `02`/`04` eyebrow digits further down (separate viewports) |
  | `/customers` | `01` eyebrow digit (header; filter chips are hairline-strong not aurum) |
  | `/customers/[slug]` | breadcrumb industry tag (header, D11; switcher is hairline-strong not aurum); `01`/`02`/`03`/`04` eyebrow digits further down (separate viewports) |

  Any simultaneous double-hit within one viewport is a defect — fix with `minimal-diff-editor` before proceeding.

- [ ] **Screenshot-compare vs baselines (routes that have one) + explicit boss review (the one that doesn't):**

  ```powershell
  node scripts/screenshot-compare.mjs --route /solutions/finance --baseline design/reference/solutions --widths 1440,375
  node scripts/screenshot-compare.mjs --route /customers --baseline design/reference/customers --widths 1440,375
  node scripts/screenshot-compare.mjs --route /customers/castellan-energy --baseline design/reference/case-study --widths 1440,375
  ```

  Per R2-5 (master plan), each of the other 4 solution slugs verifies against the same `design/reference/solutions` template baseline (per-section fidelity, not global pixel-diff, since content differs by industry); each of the other 2 case-study slugs verifies against `design/reference/case-study`. Checklist per D5 believability pass: type scale, section rhythm, hairline weights (never brighter than `0.14` at rest), copy verbatim, curly quotes only.

  `/solutions` (the index) has **no** baseline — per ADR-004, capture its 1440px and 375px full-page PNGs to `design/reference/_review/solutions-index/` and present them directly to the boss in Task 8 for sign-off; do not run `screenshot-compare.mjs` against a non-existent baseline for this one route.

- [ ] **NUMBERS LEDGER reconciliation** — every number rendered by this phase, mapped to its `copy.md` source (`check-content.mjs`, phase-10, must treat these as whitelisted):

  | Number(s) | Where rendered | copy.md source |
  |---|---|---|
  | 99.7%, 118,000, 6%, 30+ | Finance pillars | §3.1 |
  | 3d→4h, 34%, 22 | Healthcare pillars | §3.2 |
  | 3.1%, 14 (jurisdictions, D7) | Energy pillars | §3.3 |
  | 81%, 2.4% | Logistics pillars | §3.4 |
  | 1.9s, 73% | Insurance pillars | §3.5 |
  | 14.2, 11 (days), 81, 73 | Solutions `metric` CountUps (D9) | §3.1/§3.2/§3.3/§3.4/§3.5 proof lines |
  | 47, 31 | Customers header (D12) | confirmed by believability-audit-v2.md §B; §1/§3.4/§4.3 |
  | 11d→6h, 14.2, 0, 99.7% | Castellan card + hero metrics | §4.1 numbers line |
  | 41,000/mo, 50 ($50K), 100% | Castellan numbers grid | §4.1 situation/run paragraphs |
  | 9wk→11d, 3d→4h, 61%, 34% | Marren card + hero metrics | §4.2 numbers line |
  | 6,800, 22%, 14 (hospitals) | Marren numbers grid | §4.2 situation/standfirst |
  | 6.5h→22m, 81%, 2.4%, 14 (roles) | Arclight card + hero metrics | §4.3 numbers line |
  | 2,100/day, 6.5 hrs | Arclight numbers grid | §4.3 situation |

  No other numbers appear. If any of the above is absent from `copy.md`'s NUMBERS LEDGER registry, add it before phase-10 (cross-phase dependency — flag to boss); none currently are (all are already-registered figures, per the ledger read at the start of this plan).

- [ ] **v1.2-addendum-pending inventory** — confirm every string flagged in the Content & Design Decisions section is captured for a future copy.md revision (informational only, does not block this phase):
  1. D5 — Solutions honest empty-proof-state line ("CASE STUDY IN PROGRESS — METRICS BELOW ARE LIVE").
  2. D12 — Customers header (eyebrow, H1, sub).
  3. D13 — `/solutions` index header (H1, sub) and grid eyebrow/CTA copy.
  4. D6 (informational, not adopted) — the export's 5 bespoke per-industry CTA button strings, superseded by the universal REQUEST A DEMO.

- [ ] **Reduced-motion:** emulate `prefers-reduced-motion: reduce` (Playwright `browser_emulate_media` / DevTools). Reload each of the 9 routes. `Reveal` collapses to opacity-only 200ms; `CountUp` renders its final value immediately (no tween); `AtmosphereGlow` shows a static (non-drifting) gradient. No layout shift.

- [ ] **Keyboard/ARIA:** Tab through `/solutions/[slug]`'s switcher (`role="tablist"`/`role="tab"`, `aria-selected`, `aria-current="page"` on the active one) and `/customers`'s filter chips (same pattern, `<button>` not `<a>` since they don't navigate) and `/customers/[slug]`'s case switcher — all focus-visible with the aurum ring, all operable via Enter/Space. Confirm the Customers card links and the "MORE CASE STUDIES" links are each a single focusable element (the whole card is one `<a>`, matching the export's own `data-card` pattern) with a visible focus ring inset (`-outline-offset-2`).

- [ ] **Mobile 375px pass:** all 9 routes at 375px — switcher/filter rows wrap (`flex-wrap`) without overflow; pillar/numbers grids collapse to 1 column; hero metrics collapse to 2 columns (`sm:grid-cols-2`); the paper watermark "Nx" glyph doesn't overflow its section horizontally (`overflow-hidden` on the parent `<section>`).

- [ ] Any failure → fix with `minimal-diff-editor`, re-run the failing check. Do not proceed to Task 8 until all boxes are green.

---

## Task 8 — STOP — boss review + git commit

- [ ] **STOP.** Present to the boss:
  1. **`/solutions` index — explicit ADR-004 review** (no baseline exists): the 1440px and 375px full-page screenshots from `design/reference/_review/solutions-index/`. Boss confirms the authored H1/sub/grid copy (D13, v1.2-addendum-pending) reads on-voice and the layout is sign-off-worthy with no prior design to compare against.
  2. The 5 `/solutions/[slug]` screenshot-compares (Task 7) at 1440px + 375px, including one showing the industry switcher's hairline-strong selected state next to an unselected item, and one showing Energy or Insurance's honest empty-proof-state.
  3. The `/customers` screenshot-compare, including the P0-2 rest-state AND hover-state pair for "READ THE CASE STUDY →", and the filter chips' hairline-strong selected state.
  4. The 3 `/customers/[slug]` screenshot-compares, including one showing the case-switcher's hairline-strong selected state and the breadcrumb's single aurum industry tag.
  5. The NUMBERS LEDGER reconciliation table and the v1.2-addendum-pending inventory (Task 7) for the record.
  6. Open questions for the boss:
     - Confirm D13's authored `/solutions` index copy ("One element. Five *functions*.") is acceptable voice, or supply alternate copy.
     - Confirm D6's decision to use the universal REQUEST A DEMO button (dropping the export's 5 bespoke per-industry button labels) is acceptable, or direct that those labels be added to copy.md v1.2 and ported instead.
     - Confirm D3's extension of the P0-3 hairline-strong treatment to the Customers filter chips (beyond the audit's literal page list) is endorsed.
- [ ] After boss approval, boss makes the commit (workers never git):

  ```powershell
  cd "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
  git add src/app/solutions src/app/customers src/components/sections/solutions src/components/sections/customers src/components/sections/case-study src/data/solutions.ts src/data/case-studies.ts
  git commit -m "phase-08: /solutions index + 5 slugs, /customers index + 3 case studies (P0-2, P0-3)"
  ```
