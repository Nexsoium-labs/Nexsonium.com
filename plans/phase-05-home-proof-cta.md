# Phase 05 — Home: Proof, Trust & Closing CTA Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the four remaining Home sections below the hero/dashboard fold — the paper-toned case-study interlude, the at-scale proof metrics band with an editorial customer quote, the trust/security strip, and the closing CTA — wire them into `src/app/page.tsx`, and verify the complete Home page against the locked reference at 1440px and 375px. When this phase closes, Home is code-complete end-to-end.

**Architecture:** Four new server-rendered section components live in `src/components/sections/home/`, each importing typed copy from `src/data/home.ts` and composing already-built phase-01 primitives (`Reveal`, `RevealLines`, `CountUp`, `Heartbeat`, `GrainOverlay`, `ParticleField`) — none of the four files below define new animation primitives, they only consume them. The paper section (`ProblemInterlude`) inverts the palette exactly once on the page (the "cinematic cut" called out in the master plan); everything else stays on ink. `ProofMetrics` carries the only two living pieces of proof-with-motion on the page below the fold — four count-up metrics and a signal-green Heartbeat baseline — plus a new editorial customer-quote block that is an intentional upgrade over the static export (documented under Decision D2 below). `ClosingCTA` is the second and last `ParticleField` canvas instance on Home (the first is the hero's), which is the hard cap set by the master plan's living-backgrounds rule.

**Tech Stack:** Next.js 15 App Router (Server Components by default — none of these four files need `'use client'`; the primitives they import own their own client boundaries), TypeScript strict, Tailwind v4 CSS-first `@theme` tokens (assumed emitted by phase-01 as `--color-ink-0/1/2`, `--color-hairline(-strong)`, `--color-paper(-dim/-faint)`, `--color-ink-on-paper`, `--color-aurum(-deep/-glow)`, `--color-signal`, auto-exposed as `bg-*` / `text-*` / `border-*` utilities per Tailwind v4 convention), the phase-01 motion primitive library, Playwright for the fidelity capture script.

**Commit convention for this phase:** per the master plan's boss/labour model, workers never run `git`. Tasks 1–6 end in a **build verification** step only. Task 7 is the single commit gate — the boss reviews the diff and screenshots, then commits.

---

## Content & design decisions (read before starting — resolves gaps between the phase brief and the locked design)

The task brief that produced this plan described the four components from memory before the locked `export/Nexsonium - Home.html` and `copy.md` were re-read. Grepping the real 490KB export (`export/Nexsonium - Home.html`, section comments `<!-- ============ NAME ============ -->`) surfaced the exact locked structure, which differs from the brief in specific, resolvable ways. Every decision below is final for this plan — no TBDs remain.

- **D1 — Section mapping.** The export has exactly four sections in this phase's scope, in this order, and this plan maps them 1:1 to the four components:
  | Export section (`id`, background) | Component |
  |---|---|
  | `<!-- IN PRODUCTION (paper band) -->`, `<section id="production">`, `background:#E9E4D8` | `ProblemInterlude.tsx` |
  | `<!-- AT SCALE -->`, unlabeled `<section>`, ink background | `ProofMetrics.tsx` |
  | `<!-- TRUST -->`, `<section id="trust">`, ink background | `SecurityStrip.tsx` |
  | `<!-- CTA -->`, `<section id="demo">`, ink background | `ClosingCTA.tsx` |

- **D2 — "Three metric cards" + "one editorial customer quote" (ProofMetrics) resolved against the real export.** The export's AT SCALE section has **four** `data-count` metrics (4.1B / 99.99% / 62% / 31), not three — the brief's "three metric cards" undercounts by one; all four are kept (dropping a locked NUMBERS LEDGER figure is not an option). The export's AT SCALE section has **no customer quote at all** — the only quote on Home lives in the paper band (Elena Voss, Castellan Energy), already assigned to `ProblemInterlude`. Reusing that same quote a second time inside `ProofMetrics` would duplicate content within one scroll. Per the master plan's explicit charter ("componentized, animated Next.js site that **exceeds** the static export"), this plan adds a second, different, already-locked customer voice — **Dr. Amara Okafor, Chief Medical Information Officer, Marren Health** ("Our clinicians stopped being clerks. The queue is empty by 10am." — verbatim from `copy.md` §4.2) — as a full-width editorial block below the four metrics. Every word is copy.md-verbatim and ledger-safe (no new numbers introduced); only its *placement* on Home is new. **Flag for boss sign-off in Task 7**, since it's a placement decision, not a literal port.

- **D3 — Photo placeholder, no fake filename.** Per the founder's standing note against inventing fake image names in plans, the customer-quote "photo" is a plain initials avatar (`"AO"`, `role="img" aria-label="Dr. Amara Okafor"`) built from CSS/DOM only — no `<img src="...">` pointing at a file that doesn't exist.

- **D4 — SecurityStrip badges: copy.md verbatim, not the brief's guess.** The task brief listed "SOC 2 Type II, ISO 27001, GDPR, SSO/SAML, on-prem option" for the security strip. That list doesn't exist anywhere in `copy.md`'s HOME section — SSO/SCIM and on-prem are Pricing-tier and Security-page copy (phase-07/phase-09 scope), not Home. `copy.md` §1 Section 04 TRUST — confirmed verbatim in the export — is: heading **"Built for the strictest rooms."**, body **"Single-tenant deployment, customer-held keys, and a full evidence trail for every agent action. Read the security whitepaper →"**, badges **SOC 2 TYPE II · ISO 27001 · HIPAA · GDPR · FEDRAMP (IN PROCESS)**. This plan uses the verbatim Home copy, per the master plan's data-layer law ("all content statically typed... copied verbatim from copy.md"). The export itself renders the last badge as `FEDRAMP · IN PROCESS` (middot); `copy.md` is `FEDRAMP (IN PROCESS)` (parenthetical) — copy.md wins per project law; the one-word visual diff is expected and acceptable in the Task 6 fidelity compare.

- **D5 — Pull-quote measure: 880px, not 620px.** `tokens.md` §8.5 sets **body text** measure at max-width 620px. The locked export's pull-quote `<blockquote>` is explicitly `max-width: 880px` — it's a display/quote element, not body text, and the 620px rule doesn't apply to it (confirmed by grepping the blockquote's own inline style). The 620px rule is applied instead to the metric captions and the editorial quote body inside `ProofMetrics`, which are genuine body text. This plan follows the locked export's 880px on the blockquote itself.

- **D6 — Aurum-per-viewport accounting.** `tokens.md` rule: aurum is "Max ONE appearance per viewport: eyebrow index, an italic word, a focus ring." The locked paper band uses aurum-deep in two resting places — the `02` eyebrow digit and the 48px divider rule directly beneath the pull-quote. This plan treats the eyebrow digit + its divider rule as **one** accent unit (the divider is a typographic extension of the index marker, not an independent accent), matching the export's own precedent. Under that reading, resting aurum count per section in this phase is: `ProblemInterlude` = 1 (index + rule, one unit; the case-study link's aurum-deep is **focus-only**, not resting), `ProofMetrics` = 0 (metric-gradient text is platinum, not aurum; Heartbeat is signal-green, not aurum), `SecurityStrip` = 1 (the `04` index digit only), `ClosingCTA` = 0 at rest (the button is paper at rest; aurum appears only on `:hover`/`:focus-visible`). All four sections are within the ≤1 ceiling. Verify this holds in Task 6.

- **D7 — Living backgrounds.** Per the master plan's living-backgrounds rule, only Home's hero and Home's CTA get a `ParticleField` canvas (that's the 2-canvas/page cap). `ProblemInterlude`, `ProofMetrics`, and `SecurityStrip` get **no** canvas or `AtmosphereGlow` — flat ink/paper backgrounds only, consistent with "interior" calm even though this is the Home route.

---

### Task 1: `ProblemInterlude` — the paper case-study band

**Files:**
- Modify: `src/data/home.ts`
- Modify: `src/app/globals.css`
- Create: `src/components/sections/home/ProblemInterlude.tsx`

- [ ] **Step 1: Append the typed content to `src/data/home.ts`**

Add this to the existing file (append at the end, after any existing exports from phases 02–04):

```ts
// --- Phase 05: Section 02 — IN PRODUCTION (paper band) --------------------

export interface ProductionMetric {
  value: string;
  caption: string;
}

export interface ProductionContent {
  eyebrowIndex: string;
  eyebrowLabel: string;
  quote: string;
  attributionName: string;
  attributionRole: string;
  metrics: ProductionMetric[];
  caseStudyHref: string;
  caseStudyLabel: string;
}

export const production: ProductionContent = {
  eyebrowIndex: '02',
  eyebrowLabel: 'IN PRODUCTION',
  quote:
    'Invoice-to-pay went from eleven days to six hours. Our auditors signed off in week one.',
  attributionName: 'ELENA VOSS',
  attributionRole: 'CFO, CASTELLAN ENERGY',
  metrics: [
    { value: '11 days → 6 hrs', caption: 'Invoice-to-pay cycle time' },
    { value: '$14.2M', caption: 'Recovered in year one' },
    { value: '0', caption: 'Audit exceptions across 4 quarters' },
  ],
  caseStudyHref: '/customers/castellan-energy',
  caseStudyLabel: 'READ THE CASE STUDY →',
};
```

- [ ] **Step 2: Add the `.on-paper` focus-visible variant to `src/app/globals.css`**

Append to the end of the file (this is the only global CSS this phase owns — everything else is Tailwind utility classes):

```css
/* Phase 05: on paper sections, the focus ring uses aurum-deep, not aurum
   (tokens.md §8.3 — "On paper sections use aurum-deep"). Scope it to any
   section carrying this class so dark-section focus rings are unaffected. */
.on-paper :focus-visible {
  outline-color: var(--color-aurum-deep);
}
```

- [ ] **Step 3: Create `src/components/sections/home/ProblemInterlude.tsx`**

```tsx
import { Reveal } from '@/components/motion/Reveal';
import { GrainOverlay } from '@/components/chrome/GrainOverlay';
import { production } from '@/data/home';

/**
 * Section 02 — IN PRODUCTION (the locked export's "paper band").
 * The one palette inversion on the whole page: paper background,
 * ink-on-paper text, aurum-deep as the on-paper accent (see D6 in the
 * phase-05 plan for the aurum-per-viewport accounting on this section).
 */
export function ProblemInterlude() {
  return (
    <section
      id="production"
      data-screen-label="Case study"
      className="on-paper relative overflow-hidden bg-paper px-8 py-35 text-ink-on-paper max-md:py-24"
    >
      <GrainOverlay opacity={0.035} className="pointer-events-none absolute inset-0" />

      <div className="relative mx-auto max-w-[1200px]">
        <Reveal>
          <p className="m-0 mb-6 font-mono text-[11px] uppercase tracking-[0.2em] text-paper-faint">
            <span className="text-aurum-deep">{production.eyebrowIndex}</span>
            {' — '}
            {production.eyebrowLabel}
          </p>
        </Reveal>

        <Reveal>
          <blockquote className="m-0 mb-10 max-w-[880px] text-balance font-serif text-[clamp(32px,4vw,46px)] font-normal leading-[1.18] tracking-[-0.01em]">
            &ldquo;{production.quote}&rdquo;
          </blockquote>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="mb-18">
            <div className="mb-4 h-px w-12 bg-aurum-deep" aria-hidden="true" />
            <p className="m-0 font-mono text-[11px] uppercase tracking-[0.2em] text-paper-faint">
              {production.attributionName} · {production.attributionRole}
            </p>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
          {production.metrics.map((metric, i) => (
            <Reveal key={metric.caption} delay={0.1 + i * 0.02}>
              <div>
                <p className="m-0 mb-2 font-serif text-[34px] tracking-[-0.01em] text-ink-on-paper">
                  {metric.value}
                </p>
                <p className="m-0 max-w-[620px] text-sm leading-normal text-paper-dim">
                  {metric.caption}
                </p>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.24}>
          <a
            href={production.caseStudyHref}
            className="mt-12 inline-block whitespace-nowrap border-b border-ink-on-paper/20 pb-0.5 font-mono text-[11px] uppercase tracking-[0.16em] text-ink-on-paper transition-colors duration-150 hover:border-aurum-deep focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum-deep focus-visible:outline-offset-2"
          >
            {production.caseStudyLabel}
          </a>
        </Reveal>
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Verify the build**

```powershell
cd "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
npm run build
```

Expected: TypeScript strict passes, no unresolved imports for `Reveal`, `GrainOverlay` (both phase-01). Primitive-contract notes (reconciled with phase-01 in the plan-correctness audit): `Reveal` accepts `delay` ✅. `RevealLines` is **text-only** (`text: string`, no children) — it CANNOT wrap a `<blockquote>`/`<h2>` or an inline `<em>` italic word, so both headlines on this page use `Reveal` (block fade-up preserving markup), NOT `RevealLines`. The masked line reveal stays on plain multi-line headlines (pricing H1) and the hero (bespoke CSS). `GrainOverlay` now accepts `{ opacity?, className? }` (phase-01, defaults to the fixed global overlay) so the paper band's `opacity={0.035}` local watermark is valid. Import `GrainOverlay` from `@/components/chrome/GrainOverlay` (NOT `systems/`).

---

### Task 2: `ProofMetrics` — the at-scale count-ups + editorial customer quote

**Files:**
- Modify: `src/data/home.ts`
- Create: `src/components/sections/home/ProofMetrics.tsx`

- [ ] **Step 1: Append the typed content to `src/data/home.ts`**

```ts
// --- Phase 05: Section 03 — AT SCALE + editorial quote (see Decision D2) --

export interface AtScaleMetric {
  value: number;
  suffix: string;
  decimals: number;
  caption: string;
}

export interface AtScaleContent {
  eyebrowIndex: string;
  eyebrowLabel: string;
  metrics: AtScaleMetric[];
}

export const atScale: AtScaleContent = {
  eyebrowIndex: '03',
  eyebrowLabel: 'AT SCALE',
  metrics: [
    { value: 4.1, suffix: 'B', decimals: 1, caption: 'Workflow steps executed' },
    { value: 99.99, suffix: '%', decimals: 2, caption: 'Uptime, 12 consecutive quarters' },
    { value: 62, suffix: '%', decimals: 0, caption: 'Average operating-cost reduction' },
    { value: 31, suffix: '', decimals: 0, caption: 'Countries in production' },
  ],
};

export interface EditorialQuoteContent {
  quote: string;
  name: string;
  role: string;
  company: string;
  initials: string;
}

// Decision D2: second, distinct customer voice for the AT SCALE band —
// verbatim from copy.md §4.2 (Marren Health case study). Not a re-use of
// the Elena Voss quote already carried by ProblemInterlude.
export const editorialQuote: EditorialQuoteContent = {
  quote: 'Our clinicians stopped being clerks. The queue is empty by 10am.',
  name: 'Dr. Amara Okafor',
  role: 'Chief Medical Information Officer',
  company: 'Marren Health',
  initials: 'AO',
};
```

- [ ] **Step 2: Create `src/components/sections/home/ProofMetrics.tsx`**

```tsx
import { Reveal } from '@/components/motion/Reveal';
import { CountUp } from '@/components/motion/CountUp';
import { Heartbeat } from '@/components/motion/Heartbeat';
import { atScale, editorialQuote } from '@/data/home';

/**
 * Section 03 — AT SCALE. Ink background. Four metric-gradient count-ups
 * (tokens.md §8.4 — platinum gradient text, stops end at 65% alpha, never
 * lower) + the signal-green Heartbeat baseline, plus a full-width editorial
 * customer quote as an upgrade-layer addition (see Decision D2).
 */
export function ProofMetrics() {
  return (
    <section
      data-screen-label="Metrics"
      className="relative overflow-hidden bg-ink-0 px-8 py-35 text-paper max-md:py-24"
    >
      <div className="relative mx-auto max-w-[1200px]">
        <Reveal>
          <p className="m-0 mb-10 font-mono text-[11px] uppercase tracking-[0.2em] text-paper-faint">
            {atScale.eyebrowIndex} — {atScale.eyebrowLabel}
          </p>
        </Reveal>

        <div className="grid grid-cols-2 gap-x-8 gap-y-12 lg:grid-cols-4">
          {atScale.metrics.map((metric, i) => (
            <Reveal key={metric.caption} delay={i * 0.07}>
              <div>
                <p className="m-0 mb-2 font-serif text-[clamp(48px,5vw,68px)] leading-none tracking-[-0.02em] tabular-nums">
                  <CountUp
                    value={metric.value}
                    suffix={metric.suffix}
                    decimals={metric.decimals}
                    durationMs={1400}
                    className="bg-gradient-to-b from-paper from-20% to-[rgba(233,228,216,0.65)] to-100% bg-clip-text text-transparent"
                  />
                </p>
                <p className="m-0 max-w-[620px] text-sm leading-normal text-paper-dim">
                  {metric.caption}
                </p>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.3}>
          <Heartbeat className="mt-16" />
        </Reveal>

        <Reveal delay={0.36}>
          <figure className="mt-28 flex max-w-[820px] flex-col gap-6 border-t border-hairline pt-12 sm:flex-row sm:items-center">
            <div
              role="img"
              aria-label={editorialQuote.name}
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-hairline-strong bg-ink-1 font-mono text-xs tracking-[0.1em] text-paper-dim"
            >
              {editorialQuote.initials}
            </div>
            <div>
              <blockquote className="m-0 mb-3 max-w-[620px] font-serif text-[22px] leading-[1.4] tracking-[-0.01em] text-paper">
                &ldquo;{editorialQuote.quote}&rdquo;
              </blockquote>
              <figcaption className="font-mono text-[11px] uppercase tracking-[0.2em] text-paper-faint">
                {editorialQuote.name} · {editorialQuote.role}, {editorialQuote.company}
              </figcaption>
            </div>
          </figure>
        </Reveal>
      </div>
    </section>
  );
}
```

- [ ] **Step 3: Verify the build**

```powershell
cd "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
npm run build
```

Expected: green. If `CountUp` doesn't yet accept `decimals`/`durationMs`/`className` props, extend its phase-01 prop type — this call site's props (`value`, `suffix`, `decimals`, `durationMs`, `className`) are the canonical contract the rest of the site (Task 1's AT SCALE-style metrics elsewhere, and phase-04's dashboard count-ups) should converge on. If `Heartbeat` doesn't yet accept a `className` for spacing, add it — the component itself should keep owning the full-width hairline + signal-green traveling pulse (6s linear infinite per tokens.md §6) internally; this call site only positions it.

---

### Task 3: `SecurityStrip` — the trust band

**Files:**
- Modify: `src/data/home.ts`
- Create: `src/components/sections/home/SecurityStrip.tsx`

- [ ] **Step 1: Append the typed content to `src/data/home.ts`**

```ts
// --- Phase 05: Section 04 — TRUST ------------------------------------------

export interface TrustContent {
  eyebrowIndex: string;
  eyebrowLabel: string;
  heading: string;
  body: string;
  linkLabel: string;
  linkHref: string;
  badges: string[];
}

// Verbatim from copy.md §1 Section 04 — TRUST (see Decision D4: this is
// NOT "SOC 2 / ISO 27001 / GDPR / SSO-SAML / on-prem" — that list belongs
// to Pricing and the standalone Security page, not Home).
export const trust: TrustContent = {
  eyebrowIndex: '04',
  eyebrowLabel: 'TRUST',
  heading: 'Built for the strictest rooms.',
  body: 'Single-tenant deployment, customer-held keys, and a full evidence trail for every agent action.',
  linkLabel: 'Read the security whitepaper →',
  linkHref: '/security',
  badges: ['SOC 2 TYPE II', 'ISO 27001', 'HIPAA', 'GDPR', 'FEDRAMP (IN PROCESS)'],
};
```

- [ ] **Step 2: Create `src/components/sections/home/SecurityStrip.tsx`**

```tsx
import { Reveal } from '@/components/motion/Reveal';
import { trust } from '@/data/home';

/**
 * Section 04 — TRUST. Ink background, mono-heavy, deliberately calm — no
 * canvas, no gradient text, no hover flourishes beyond a hairline brighten
 * on the badge chips (resting hairline 0.08 → hover hairline-strong 0.14,
 * tokens.md §4 elevation tiers).
 */
export function SecurityStrip() {
  return (
    <section
      id="trust"
      data-screen-label="Security"
      className="relative overflow-hidden border-t border-hairline bg-ink-0 px-8 py-24 text-paper"
    >
      <div className="relative mx-auto flex max-w-[1200px] flex-col gap-10 md:flex-row md:items-start">
        <div className="md:flex-[0_1_420px]">
          <Reveal>
            <p className="m-0 mb-4 font-mono text-[11px] uppercase tracking-[0.2em] text-paper-faint">
              <span className="text-aurum">{trust.eyebrowIndex}</span> — {trust.eyebrowLabel}
            </p>
          </Reveal>
          <Reveal delay={0.05}>
            <h3 className="m-0 font-serif text-[clamp(28px,3vw,38px)] font-normal leading-[1.15] tracking-[-0.01em]">
              {trust.heading}
            </h3>
          </Reveal>
        </div>

        <div className="md:flex-[1_1_480px]">
          <Reveal delay={0.08}>
            <div className="mb-7 flex flex-wrap gap-3">
              {trust.badges.map((badge) => (
                <span
                  key={badge}
                  className="whitespace-nowrap rounded-sm border border-hairline bg-[rgba(233,228,216,0.02)] px-4 py-2.5 font-mono text-[11px] tracking-[0.16em] text-paper-dim transition-colors duration-150 hover:border-hairline-strong"
                >
                  {badge}
                </span>
              ))}
            </div>
          </Reveal>
          <Reveal delay={0.14}>
            <p className="m-0 max-w-[620px] text-base leading-[1.6] text-paper-dim">
              {trust.body}{' '}
              <a
                href={trust.linkHref}
                className="whitespace-nowrap border-b border-paper/20 pb-0.5 text-paper transition-colors duration-150 hover:border-aurum focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-2"
              >
                {trust.linkLabel}
              </a>
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 3: Verify the build**

```powershell
cd "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
npm run build
```

Expected: green.

---

### Task 4: `ClosingCTA` — the closing shot

**Files:**
- Modify: `src/data/home.ts`
- Create: `src/components/sections/home/ClosingCTA.tsx`

- [ ] **Step 1: Append the typed content to `src/data/home.ts`**

```ts
// --- Phase 05: Home CTA ------------------------------------------------

export interface ClosingCtaHeading {
  pre: string;
  italic: string;
  post: string;
}

export interface ClosingCtaContent {
  heading: ClosingCtaHeading;
  buttonLabel: string;
  buttonHref: string;
  caption: string;
}

export const closingCta: ClosingCtaContent = {
  heading: { pre: 'See Nx run ', italic: 'your', post: ' workflow.' },
  buttonLabel: 'REQUEST A DEMO',
  buttonHref: '/demo',
  caption: '30 MINUTES · YOUR SYSTEMS · LIVE',
};
```

- [ ] **Step 2: Create `src/components/sections/home/ClosingCTA.tsx`**

```tsx
import { Reveal } from '@/components/motion/Reveal';
import { ParticleField } from '@/components/systems/ParticleField';
import { closingCta } from '@/data/home';

/**
 * The CTA section. This is the SECOND and LAST ParticleField canvas
 * instance on the Home route (the first is the hero's) — the master
 * plan's living-backgrounds rule caps Home at exactly two canvases.
 * Do not add a third anywhere else on this page.
 */
export function ClosingCTA() {
  return (
    <section
      id="demo"
      data-screen-label="CTA"
      className="relative overflow-hidden border-t border-hairline bg-ink-0 px-8 py-40 text-center text-paper max-md:py-24"
    >
      <ParticleField tone="warm" aria-hidden="true" className="absolute inset-0" />

      <div className="relative mx-auto flex max-w-[800px] flex-col items-center gap-10">
        <Reveal>
          <h2 className="m-0 text-balance font-serif text-[clamp(40px,5vw,64px)] font-normal leading-[1.06] tracking-[-0.015em]">
            {closingCta.heading.pre}
            <em className="italic">{closingCta.heading.italic}</em>
            {closingCta.heading.post}
          </h2>
        </Reveal>

        <Reveal delay={0.07}>
          <a
            href={closingCta.buttonHref}
            className="inline-block whitespace-nowrap rounded-sm bg-paper px-10 py-[18px] font-mono text-[11px] uppercase tracking-[0.16em] text-ink-on-paper transition-colors duration-150 hover:bg-aurum hover:text-ink-0 focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-2"
          >
            {closingCta.buttonLabel}
          </a>
        </Reveal>

        <Reveal delay={0.14}>
          <p className="m-0 whitespace-nowrap font-mono text-[11px] uppercase tracking-[0.2em] text-paper-faint">
            {closingCta.caption}
          </p>
        </Reveal>
      </div>
    </section>
  );
}
```

- [ ] **Step 3: Verify the build**

```powershell
cd "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
npm run build
```

Expected: green. This is also the checkpoint to confirm `ParticleField` accepts a `tone` prop (`"warm"` per the hero's aurum-tinted atmosphere, tokens.md §5 "Warm (aurum) for hero/CTA moments") — if it currently only accepts `density`, add `tone` to its phase-01 prop type rather than hardcoding a color override at this call site.

---

### Task 5: Wire all four into `src/app/page.tsx` — Home is now complete

**Files:**
- Modify: `src/app/page.tsx`

- [ ] **Step 1: Read the current file and locate the phase-05 stubs**

```powershell
cd "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
Get-Content src\app\page.tsx
```

Phase-02 stubbed every route with a real H1 and placeholder body per the master plan's route-completeness gate; phase-03/04 replaced the hero and scroll-film/dashboard stubs. Find whatever remains for "In production", "At scale", "Trust", and "CTA" — this is typically either a literal `{/* TODO: phase-05 */}` comment block or a plain placeholder `<section>` with the stub H1 text from `copy.md` §1 (`"See Nx run your workflow."` etc. as raw unstyled text). Remove exactly that stub content; do not touch the hero or scroll-film/dashboard JSX above it.

- [ ] **Step 2: Add the four imports**

At the top of `src/app/page.tsx`, alongside the existing phase-03/04 section imports:

```tsx
import { ProblemInterlude } from '@/components/sections/home/ProblemInterlude';
import { ProofMetrics } from '@/components/sections/home/ProofMetrics';
import { SecurityStrip } from '@/components/sections/home/SecurityStrip';
import { ClosingCTA } from '@/components/sections/home/ClosingCTA';
```

- [ ] **Step 3: Replace the phase-05 stub block with the four components, in order**

The four sections render in locked-export order, directly after whatever phase-04 rendered last (the scroll-film/dashboard block) and before the page's closing tag (the `<Footer />` chrome is owned by the root layout, not this file — do not add it here):

```tsx
      <ProblemInterlude />
      <ProofMetrics />
      <SecurityStrip />
      <ClosingCTA />
```

- [ ] **Step 4: Verify the build and a local render**

```powershell
cd "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
npm run build
npm run dev
```

Open `http://localhost:3000/` and confirm, scrolling top to bottom: hero → (phase-04 film/dashboard) → paper case-study band (palette flips to near-white) → dark at-scale metrics with the Marren Health quote → dark trust strip with five badge chips → dark closing CTA with the particle field and the single aurum-hover button. Stop the dev server (`Ctrl+C`) once confirmed.

---

### Task 6: Full Home fidelity compare (1440px + 375px, reduced motion)

**Files:**
- Create: `scripts/verify-home-fidelity.mjs`

- [ ] **Step 1: Create the capture script**

```js
// scripts/verify-home-fidelity.mjs
// Full-page fidelity capture for the completed Home route (phase-05 exit
// gate). Captures both breakpoints with prefers-reduced-motion emulated
// and every scroll-reveal forced into its settled state, so the PNGs are
// directly comparable to the phase-00 baselines.
//
// Usage:
//   npm run build && npm run start   (in one terminal, leave running)
//   node scripts/verify-home-fidelity.mjs   (in a second terminal)

import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'design', 'reference', 'home', 'phase-05-compare');
const BASE_URL = process.env.BASE_URL ?? 'http://localhost:3000';

const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile', width: 375, height: 812 },
];

async function run() {
  await mkdir(OUT_DIR, { recursive: true });
  const browser = await chromium.launch();

  for (const viewport of VIEWPORTS) {
    const context = await browser.newContext({
      viewport: { width: viewport.width, height: viewport.height },
      reducedMotion: 'reduce',
      deviceScaleFactor: 2,
    });
    const page = await context.newPage();
    await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);

    // Walk every reveal/count-up/heartbeat trigger into view so the
    // captured frame is the settled state, not the pre-reveal state.
    await page.evaluate(async () => {
      const targets = document.querySelectorAll(
        '[data-reveal], [data-lines], [data-count]'
      );
      for (const el of Array.from(targets)) {
        el.scrollIntoView({ block: 'center' });
        await new Promise((resolve) => setTimeout(resolve, 60));
      }
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(1500);

    const outPath = path.join(OUT_DIR, `home-${viewport.name}-full.png`);
    await page.screenshot({ path: outPath, fullPage: true });
    console.log(`Captured ${outPath}`);

    await context.close();
  }

  await browser.close();
  console.log('\nCompare against the phase-00 baselines:');
  console.log('  design/reference/home/desktop.png');
  console.log('  design/reference/home/mobile.png');
  console.log('\nAgainst each pair, walk the Task 6 checklist below.');
}

run().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
```

- [ ] **Step 2: Run it against a production build**

```powershell
cd "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
npm run build
npm run start
```

In a second terminal:

```powershell
cd "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
node scripts/verify-home-fidelity.mjs
```

Expected: two files written to `design/reference/home/phase-05-compare/` — `home-desktop-full.png` and `home-mobile-full.png`. Stop the `npm run start` server (`Ctrl+C`) once both are captured.

- [ ] **Step 3: Composite side-by-side and walk the checklist**

Open each new PNG next to its phase-00 baseline (`design/reference/home/desktop.png` / `mobile.png`) in an image viewer or VS Code split pane. Record PASS/FAIL/NOTE for each row — do not skip a row:

| # | Check | What to look for |
|---|---|---|
| 1 | Type scale | Blockquote at `clamp(32px,4vw,46px)`, AT SCALE metric numerals at `clamp(48px,5vw,68px)`, TRUST H3 at `clamp(28px,3vw,38px)`, CTA H2 at `clamp(40px,5vw,64px)` — all Instrument Serif 400, never bold |
| 2 | 140/96 rhythm | Each of the four sections has 140px vertical padding at desktop width, 96px (`max-md:py-24`) at 375px — no section touches its neighbor without that gap |
| 3 | Hairline weights | Resting borders (badge chips, Heartbeat baseline, TRUST top border) read as barely-there (`rgba(232,226,214,0.08)`); hover states on badge chips visibly brighten to `0.14` — the two must be distinguishable in the screenshot pair, not identical |
| 4 | AURUM COUNT ≤ 1 per viewport | Scroll through both PNGs section by section: `ProblemInterlude` shows exactly one aurum-deep accent unit (the `02` index + its rule, counted as one per Decision D6); `ProofMetrics` shows zero aurum (metric text is platinum-gradient, not gold); `SecurityStrip` shows exactly one (the `04` index); `ClosingCTA` shows zero at rest (button is paper, not gold, in a settled non-hover screenshot) |
| 5 | Signal green live-only | The only green pixels in this phase's four sections are the Heartbeat baseline pulse in `ProofMetrics` — confirm no other element (badges, links, button) uses `--color-signal` |
| 6 | Copy verbatim | Diff every rendered string in the four sections against `copy.md` §1 Sections 02–04 + CTA, word for word, including curly quotes; the one accepted deviation is the TRUST FEDRAMP badge punctuation (Decision D4 — parenthetical per copy.md, not the export's middot) |
| 7 | Interior-vs-Home calmness | N/A for this task — that check applies to interior route pages (phase-08/09), not Home itself |

- [ ] **Step 4: Note any FAIL rows**

If any row fails, fix the specific Tailwind class or data value in the relevant Task 1–4 component file (do not touch `src/data/home.ts` copy strings unless the failure is a copy mismatch against `copy.md`) and re-run Steps 2–3 until every row passes.

---

### Task 7: STOP — boss review + git commit

- [ ] **Step 1: Present to the boss**

Do not run `git add` or `git commit` in Tasks 1–6 — per the master plan's boss/labour model, workers never git. Stop here and hand the boss:
1. The `next build` output from Task 5 Step 4 (green).
2. The Task 6 checklist table with every row's PASS/FAIL/NOTE filled in.
3. The two new screenshots: `design/reference/home/phase-05-compare/home-desktop-full.png` and `home-mobile-full.png`.
4. **Decision D2 flagged explicitly**: the Marren Health / Dr. Amara Okafor quote placed in `ProofMetrics` is new placement of already-locked copy, not a literal port of the static export (which has no quote in that section at all) — the boss should confirm this addition before it ships.

- [ ] **Step 2: Boss reviews the diff**

```powershell
cd "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
git status
git diff -- src/data/home.ts src/app/globals.css src/app/page.tsx
```

Review the four new files directly (`src/components/sections/home/ProblemInterlude.tsx`, `ProofMetrics.tsx`, `SecurityStrip.tsx`, `ClosingCTA.tsx`) and `scripts/verify-home-fidelity.mjs`.

- [ ] **Step 3: Boss commits**

```powershell
cd "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
git add src/data/home.ts src/app/globals.css src/app/page.tsx src/components/sections/home/ProblemInterlude.tsx src/components/sections/home/ProofMetrics.tsx src/components/sections/home/SecurityStrip.tsx src/components/sections/home/ClosingCTA.tsx scripts/verify-home-fidelity.mjs design/reference/home/phase-05-compare
git commit -m "feat(home): paper case-study band, at-scale metrics, trust strip, closing CTA — Home complete"
```

**Exit criteria for this phase:** `next build` green; Home renders all sections top to bottom with no remaining phase-05 stubs; Task 6 checklist rows 1–6 all PASS (row 7 is N/A); aurum count verified ≤1 per viewport across `ProblemInterlude`, `ProofMetrics`, `SecurityStrip`, `ClosingCTA`; every rendered string in the four sections matches `copy.md` verbatim (FEDRAMP punctuation exception noted); Decision D2 explicitly signed off by the boss.
