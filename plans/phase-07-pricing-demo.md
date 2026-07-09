# NEXSONIUM — Phase 07: Pricing + Demo Lead Capture (LIVE Supabase) — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. Workers **never run `git`** — the boss reviews the full phase diff and makes one commit at the end (Task 19). Task 17 is a hard **CHECKPOINT**: it requires the user's live Supabase credentials and cannot be completed by a worker alone.

**Goal:** Ship `/pricing` (three tiers — Element / Compound / Reactor — with the audit-v2 P0-1 accent-discipline fix and the P1-6 featured-tier sweep, a hairline comparison table, and an 8-item spring-accordion FAQ) and `/demo` (a split-screen page: editorial pitch + reused proof on the left, a three-step animated lead form on the right), wired to a `LeadSink` abstraction that writes to Supabase live when credentials exist and degrades to a console sink otherwise — closing with a real, RLS-verified insert into a live `demo_requests` table.

**Architecture:** Both routes are server-rendered pages (`src/app/pricing/page.tsx`, `src/app/demo/page.tsx`) composing typed content from `src/data/pricing.ts` / `src/data/demo.ts` and the phase-01 motion primitives (`Reveal`) — no new primitives are defined, only consumed. Pricing is presentation-only: three `PricingTierCard`s + a `ComparisonTable` + a `FaqAccordion`, all client components only where interaction requires it (the FAQ; the cards and table are server components). Demo's lead-capture path follows the master plan's adapter law: `src/data/schema.ts` (zod `DemoLead`, includes a honeypot field and a render-timestamp for a submit time-gate) → `src/app/demo/actions.ts` (a `"use server"` action that validates, silently no-ops on bot signals, and resolves a `LeadSink` at call time) → `src/lib/leads.ts` (`LeadSink` interface, `consoleLeadSink`, `supabaseLeadSink`) → `src/lib/supabase/server.ts` (a cached, server-only admin client factory that dynamically imports `@supabase/supabase-js`, keyed off `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY`, neither of which carries the `NEXT_PUBLIC_` prefix — the client never touches Supabase directly). The `demo_requests` table ships with insert-only RLS for the `anon` role as an independent, defense-in-depth security property of the table itself; the live server action uses the service-role key (which bypasses RLS by Postgres/Supabase design) so the form works correctly regardless of the RLS policy, while the RLS policy is what protects the table if the anon key is ever used directly by anything else. Both routes are "interior pages" per the master plan's living-backgrounds rule: no `ParticleField` canvas, only a single calm `AtmosphereGlow` (cool variant) — Pricing and Demo stay deliberately quieter than Home.

**Tech Stack:** Next.js 15 App Router (Server Components by default; `"use client"` only on the FAQ accordion and the demo form's interactive pieces), TypeScript strict, zod 3.25 (already installed in phase-00), `@supabase/supabase-js` (installed this phase), `server-only` (installed this phase), Tailwind v4 CSS-first `@theme` tokens from phase-01, the phase-01 motion primitive library (`Reveal`), `motion`'s `useActionState`-compatible Server Actions pattern (React 19), Playwright for the fidelity capture script.

**Commit convention for this phase:** per the master plan's boss/labour model, workers never run `git`. Tasks 1–18 end in a **build verification** step only (except Task 17, the credentials checkpoint). Task 19 is the single commit gate.

---

## Assumptions carried from prior phases (do not re-verify, but flag to boss if any is false)

- Repo root is `C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE`, a git repo with a working Next.js 15 + TypeScript strict + Tailwind v4 scaffold; `zod@3.25.67` is already a dependency (phase-00); `next build` is proven green on this Windows path-with-spaces.
- Phase-01 has shipped `src/lib/motion/constants.ts`, `src/lib/motion/reduced-motion.ts`, `src/components/motion/Reveal.tsx`, and the `@theme` tokens in `src/app/globals.css` (`bg-ink-0/1/2`, `border-hairline`/`border-hairline-strong`, `text-paper`/`paper-dim`/`paper-faint`, `text-ink-on-paper`, `text-aurum`/`aurum-deep`, `.mono-label`, `.hairline-card`, `.section-y`, `.measure`) — this phase only appends to `globals.css`, never rewrites it.
- Phase-02 has shipped `Nav`/`Footer` chrome, `data/site.ts`, and route stubs for `/pricing` and `/demo` with real H1 placeholders — this phase replaces those stubs' body content, not the chrome around them.
- `src/components/chrome/AtmosphereGlow.tsx` (phase-01) accepts `variant="warm" | "cool"` and an optional `drift` boolean, per the master plan's living-backgrounds rule.
- `.env.example` currently contains (from phase-00, Task 2):
  ```dotenv
  # Copy to .env.local and fill in during phase-07 (Supabase is wired live then).
  # NEXT_PUBLIC_SUPABASE_URL=
  # SUPABASE_SERVICE_ROLE_KEY=
  ```
  **This phase corrects the URL variable's name** — see Decision D1 below — before it is ever consumed.

All PowerShell commands below assume the working directory is already the repo root. If not:

```powershell
Set-Location "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
```

## File manifest (this phase creates or modifies)

| File | Action | Task |
|---|---|---|
| `src/data/pricing.ts` | create | 1 |
| `src/app/globals.css` | modify (append) | 2 |
| `src/components/sections/pricing/PricingTierCard.tsx` | create | 2 |
| `src/components/sections/pricing/PricingTiers.tsx` | create | 3 |
| `src/components/sections/pricing/ComparisonTable.tsx` | create | 4 |
| `src/components/sections/pricing/FaqAccordion.tsx` | create | 5 |
| `src/components/sections/pricing/PricingHero.tsx` | create | 6 |
| `src/app/pricing/page.tsx` | modify | 6 |
| `src/data/demo.ts` | create | 7 |
| `src/data/schema.ts` | create | 8 |
| `package.json` / `package-lock.json` | modify (deps: `@supabase/supabase-js`, `server-only`) | 8 |
| `src/lib/supabase/server.ts` | create | 9 |
| `src/lib/leads.ts` | create | 10 |
| `src/app/demo/actions.ts` | create | 11 |
| `supabase/migrations/0001_demo_requests.sql` | create | 12 |
| `.env.example` | modify | 12 |
| `src/components/sections/demo/DemoPitch.tsx` | create | 13 |
| `src/components/sections/demo/StepProgress.tsx` | create | 14 |
| `src/components/sections/demo/CompanySizePills.tsx` | create | 14 |
| `src/components/sections/demo/TimePicker.tsx` | create | 14 |
| `src/components/sections/demo/DemoForm.tsx` | create | 15 |
| `src/app/demo/page.tsx` | modify | 16 |
| `.env.local` (user's machine only, not committed) | create (user) | 17 |
| `scripts/verify-pricing-demo-fidelity.mjs` | create | 18 |
| — (boss commit) | — | 19 |

---

## Content & design decisions (read before starting — resolves gaps between the phase brief and the locked design/sibling plans)

- **D1 — Env var naming correction.** Phase-00's `.env.example` stubbed `NEXT_PUBLIC_SUPABASE_URL`; phase-12-deploy.md (already authored) sets production env vars as `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` and states the service-role key is consumed **only inside the server action / `src/lib/supabase/server.ts`**, never client code. This phase is the source of truth for the shape phase-12 assumes, so it standardizes on **`SUPABASE_URL`** (no `NEXT_PUBLIC_` prefix — the browser never talks to Supabase directly; only a Server Action does) and **`SUPABASE_SERVICE_ROLE_KEY`**, and Task 12 rewrites `.env.example` to match. **Flagged to boss in Task 19** as a correction to a phase-00 placeholder, resolving the phase-00/phase-12 naming mismatch in phase-12's favor (the more specific, later-authored statement of how the value is actually used).
- **D2 — Server action uses the service-role key, not the anon key.** Per phase-12's explicit statement, `supabaseLeadSink` authenticates with `SUPABASE_SERVICE_ROLE_KEY`, which bypasses RLS by Supabase design — this is what makes the live form reliable regardless of policy details. The `demo_requests` table's insert-only RLS policy (Task 12) is therefore **not exercised by the app itself**; it is an independent security property of the table, verified directly against the Supabase REST API using the project's anon key in Task 17 (defense-in-depth: if the anon key is ever used by anything else — a future client widget, a leaked key — it can only insert, never read).
- **D3 — Reactor tier never renders a number.** Per the phase-07 contract and copy.md §5, Reactor's price is the literal word **"Custom"** — `PricingTier.price` for Reactor is the string `"Custom"` with no `priceSuffix`; Element and Compound render `$120K` / `$480K` with a `/yr` suffix (both already NUMBERS LEDGER entries).
- **D4 — P0-1 + P1-6 as one documented accent unit.** Per believability-audit-v2.md's own framing ("Keep aurum only on the Compound tier's 'MOST COMMON' label and its top-edge rule"), the Compound card's aurum label + its existing 2px aurum top border count as **one** resting accent unit (same accounting precedent as phase-05's Decision D6 for Home's eyebrow-index + divider-rule). The **new** top-edge sweep added per P1-6 is deliberately **platinum** (`rgba(233,228,216,…)`, matching Hero's `.hero-tile-sweep` precedent in phase-03), never aurum, so it adds motion without adding a second gold accent. Every feature-list bullet dash on all three tiers, and every "not included" dash in the comparison table, is `text-paper-faint` — never aurum, per P0-1.
- **D5 — Comparison table rows: verbatim-only, no invented inclusions.** The table below the tier cards maps the union of every bullet already in copy.md §5 into aligned rows (Workflows, Run volume, Connectors, Deployment, Support & gates, Security & keys, Evidence). Where copy.md does not state a feature for a given tier (e.g. Reactor never explicitly says "connectors"), the cell renders a plain `text-paper-faint` em-dash rather than an inferred/invented value — the table adds zero new claims beyond what copy.md already locks.
- **D6 — Demo page reuses already-locked content in a new placement (precedent: phase-05 D2).** The static export's Demo page has no logo wall and no customer quote — this phase's "left column: pitch + logos + quote" adds both, reusing content already locked and ledger-safe elsewhere: the Home logo wall (copy.md §1, verbatim) and the **Arclight Logistics / Marcus Thorne** quote (copy.md §4.3 — a **third**, distinct customer voice from Home's Elena Voss (paper band) and Dr. Amara Okafor (at-scale band), avoiding a third repetition of either). **Flagged to boss in Task 19.**
- **D7 — Demo form fields beyond copy.md's three (email/company/workflow) are optional and non-numeric.** Copy.md's Demo form has exactly three labeled fields (`WORK EMAIL · COMPANY · THE WORKFLOW YOU'D BRING`). The phase-07 contract asks for "company-size pills" and a "calendar-style time picker" as UX enhancements (master plan charter: exceed the static export). Both are **optional** zod fields, and both are designed to introduce **zero new marketing numbers**: company-size uses qualitative tier labels with no digits (`Startup · Growth · Enterprise · Global Enterprise`) instead of employee-count ranges, and the time-of-day picker uses qualitative buckets (`Morning · Midday · Afternoon · Flexible`) instead of clock times. The day-strip's day-of-month numerals are **live, dynamically computed** calendar dates (today + N business days, computed client-side at render), not a static claim — they are wrapped in `data-dynamic-date="true"` so a future `check-content.mjs` (phase-10, not yet authored) can exempt them from the NUMBERS LEDGER scan by convention.
- **D8 — Silent honeypot / time-gate handling.** The contract's "Form succeeds either way" is read as: the front-end always shows the same success copy regardless of which sink actually persisted the lead. This phase extends that principle to anti-spam: if the honeypot field is non-empty, or the submission arrives less than 1200ms after the form mounted (`renderedAt`), the server action returns the **same success message** without calling any sink at all (a silent no-op) — this is the standard pattern for not teaching bots to adapt, and does not affect real users, since filling three steps by hand takes several seconds minimum.
- **D9 — The demo page's one resting aurum accent is the step-progress bar.** The exported Demo page has no visible eyebrow index worth porting (grepped: none found), so this phase does not invent one. Instead, `StepProgress`'s completed/active segments are the page's single resting aurum accent (echoing the Compound tier's "mark the one that matters" pattern) — verified as the *only* resting aurum on `/demo` in Task 18 (interactive `:focus-visible` rings on every field are exempt from the per-viewport count, as elsewhere on the site).
- **D10 — CTA label parity.** The locked Pricing export uses **"TALK TO SALES"** as the button label on all three tiers (Element included, despite having a literal price) — this phase keeps that verbatim rather than inventing a "Get started" variant for Element, all three linking to `/demo`.

---

### Task 1: `src/data/pricing.ts` — typed pricing content

**Files:**
- Create: `src/data/pricing.ts`

- [ ] **Step 1: Write the file**

```ts
// src/data/pricing.ts
//
// All Pricing-route copy, verbatim from copy.md §5. Every number here is
// already a NUMBERS LEDGER entry ($120K, $480K, 50K runs, 1M runs, 8
// workflows, 200+ connectors) — Reactor's price is the literal word
// "Custom" per Decision D3, never a number.

export interface PricingHeroContent {
  eyebrowIndex: string;
  eyebrowLabel: string;
  h1: string;
  sub: string;
}

export const pricingHero: PricingHeroContent = {
  eyebrowIndex: '01',
  eyebrowLabel: 'PRICING',
  h1: 'Priced on work, not seats.',
  sub: 'You pay for completed workflow runs — verified, audited, and correct. Pilots start in 30 days.',
};

export interface PricingTier {
  id: 'element' | 'compound' | 'reactor';
  eyebrowIndex: string;
  name: string;
  tagline: string;
  price: string;
  priceSuffix: string | null;
  features: string[];
  featured: boolean;
  badgeLabel: string | null;
  ctaLabel: string;
  ctaHref: string;
}

export const pricingTiers: PricingTier[] = [
  {
    id: 'element',
    eyebrowIndex: '01',
    name: 'Element',
    tagline: 'For one workflow, proven.',
    price: '$120K',
    priceSuffix: '/yr',
    features: [
      'One production workflow',
      'Up to 50K runs/yr',
      'Standard connectors',
      'Shared cloud, dedicated tenant',
      'Evidence ledger included',
    ],
    featured: false,
    badgeLabel: null,
    ctaLabel: 'TALK TO SALES',
    ctaHref: '/demo',
  },
  {
    id: 'compound',
    eyebrowIndex: '02',
    name: 'Compound',
    tagline: 'For an operations function.',
    price: '$480K',
    priceSuffix: '/yr',
    features: [
      'Up to 8 workflows',
      '1M runs/yr',
      'All 200+ connectors',
      'Approval-gate designer',
      'Dedicated solutions engineer',
      'SSO/SCIM',
    ],
    featured: true,
    badgeLabel: 'MOST COMMON',
    ctaLabel: 'TALK TO SALES',
    ctaHref: '/demo',
  },
  {
    id: 'reactor',
    eyebrowIndex: '03',
    name: 'Reactor',
    tagline: 'For the whole enterprise.',
    price: 'Custom',
    priceSuffix: null,
    features: [
      'Unlimited workflows',
      'Custom run volume',
      'Single-tenant or on-prem deployment',
      'Customer-held keys',
      '24/7 named support',
      'Regulator-ready evidence exports',
    ],
    featured: false,
    badgeLabel: null,
    ctaLabel: 'TALK TO SALES',
    ctaHref: '/demo',
  },
];

export const allTiersNote = 'No per-seat fees · No charge for failed or human-reverted runs';

// --- Comparison table (Decision D5 — union of copy.md's tier bullets,
// aligned into rows; "—" where copy.md does not state that feature for a
// given tier, never an invented inclusion). ---

export interface ComparisonRow {
  label: string;
  element: string;
  compound: string;
  reactor: string;
}

export const comparisonRows: ComparisonRow[] = [
  { label: 'Workflows', element: 'One production workflow', compound: 'Up to 8 workflows', reactor: 'Unlimited workflows' },
  { label: 'Run volume', element: 'Up to 50K runs/yr', compound: '1M runs/yr', reactor: 'Custom run volume' },
  { label: 'Connectors', element: 'Standard connectors', compound: 'All 200+ connectors', reactor: '—' },
  { label: 'Deployment', element: 'Shared cloud, dedicated tenant', compound: '—', reactor: 'Single-tenant or on-prem' },
  { label: 'Support & gates', element: '—', compound: 'Approval-gate designer · Dedicated solutions engineer', reactor: '24/7 named support' },
  { label: 'Security & keys', element: '—', compound: 'SSO/SCIM', reactor: 'Customer-held keys' },
  { label: 'Evidence', element: 'Evidence ledger included', compound: '—', reactor: 'Regulator-ready evidence exports' },
];

// --- FAQ (8 items, verbatim from copy.md §5) ---

export interface FaqItem {
  question: string;
  answer: string;
}

export const faqEyebrow = { index: '02', label: 'QUESTIONS' };

export const faqItems: FaqItem[] = [
  {
    question: 'What counts as a “run”?',
    answer:
      'One workflow executed end-to-end — however many steps it takes. A 40-step close cycle is one run. Failed or reverted runs are never billed.',
  },
  {
    question: 'How long does deployment take?',
    answer: 'First production workflow in 30 days, typically. Connectors are native; there is no integration project.',
  },
  {
    question: 'Do agents act without human approval?',
    answer:
      'Only where you allow it. Approval gates are per-step rules — you set them, Nx enforces them, the ledger proves they held.',
  },
  {
    question: 'Where does our data live?',
    answer:
      'Your tenant, your region, your keys. Compound runs single-tenant by default; Reactor can deploy fully on-prem.',
  },
  {
    question: 'Is our data used to train models?',
    answer: 'No. Contractually, and verifiably in the evidence ledger. Your data trains nothing.',
  },
  {
    question: 'What happens when an agent is wrong?',
    answer:
      'The step halts or routes to a human, per your gates. Every run is replayable, so the error is diagnosable to the token — and reverted runs cost nothing.',
  },
  {
    question: 'Can our auditors access the ledger directly?',
    answer: 'Yes. Read-only auditor seats are free and unlimited on every tier, with one-click evidence exports.',
  },
  {
    question: 'What if we already have RPA?',
    answer:
      'Keep it or retire it gradually — Nx orchestrates existing bots where they work and replaces them where they break. Most customers retire 70% of bot scripts in year one.',
  },
];
```

- [ ] **Step 2: Typecheck**

```powershell
npx tsc --noEmit
```

Expected: no errors. (The file isn't imported anywhere yet — later tasks wire it.)

---

### Task 2: Pricing sweep CSS + `PricingTierCard.tsx`

**Files:**
- Modify: `src/app/globals.css` (append only — do not touch phase-01's `@theme` block)
- Create: `src/components/sections/pricing/PricingTierCard.tsx`

- [ ] **Step 1: Append the featured-tier sweep to `src/app/globals.css`**

```css
/* Phase 07 — Pricing: Compound tier top-edge sweep (believability-audit-v2.md
   P1-6). Platinum (not aurum) sheen echoing Hero's .hero-tile-sweep
   (phase-03), giving the featured tier's already-aurum top border
   (Decision D4 — the P0-1 exception) one moment of life without adding a
   second gold accent. Pure CSS per the motion-engine split (infinite loops
   = CSS, never Framer Motion or GSAP). */
.pricing-featured-sweep {
  position: absolute;
  top: -2px;
  left: 0;
  width: 40%;
  height: 2px;
  background: linear-gradient(90deg, transparent, rgba(233, 228, 216, 0.9), transparent);
  animation: pricingSweep 6.5s cubic-bezier(0.16, 1, 0.3, 1) infinite;
  pointer-events: none;
}

@keyframes pricingSweep {
  0% {
    transform: translateX(-100%);
  }
  55%,
  100% {
    transform: translateX(250%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .pricing-featured-sweep {
    animation: none;
    opacity: 0;
  }
}
```

- [ ] **Step 2: Create `src/components/sections/pricing/PricingTierCard.tsx`**

```tsx
import { Reveal } from '@/components/motion/Reveal';
import type { PricingTier } from '@/data/pricing';

interface PricingTierCardProps {
  tier: PricingTier;
  delay?: number;
}

/**
 * A single pricing tier card. P0-1 fix: every feature-list bullet dash is
 * `text-paper-faint` (#56544D), never aurum. Decision D4: the featured
 * (Compound) card keeps its existing aurum top border + "MOST COMMON"
 * label as ONE accent unit, plus the new platinum .pricing-featured-sweep
 * (Task 2 Step 1) for motion without a second gold accent.
 */
export function PricingTierCard({ tier, delay = 0 }: PricingTierCardProps) {
  const isFeatured = tier.featured;

  return (
    <Reveal delay={delay} className="relative flex h-full" as="div">
      <div
        role="listitem"
        className={`relative flex h-full flex-col gap-8 border p-10 max-md:p-8 ${
          isFeatured
            ? '-mt-px border-t-2 border-t-aurum border-hairline bg-[rgba(233,228,216,0.02)]'
            : 'border-hairline'
        }`}
      >
        {isFeatured && <span aria-hidden="true" className="pricing-featured-sweep" />}

        <div>
          <p className="m-0 mb-3 font-mono text-[11px] uppercase tracking-[0.2em] text-paper-faint">
            {tier.eyebrowIndex}
            {isFeatured && tier.badgeLabel && (
              <>
                {' '}
                <span className="text-aurum">{tier.badgeLabel}</span>
              </>
            )}
          </p>
          <h3 className="m-0 mb-3 font-serif text-[30px] font-normal tracking-[-0.01em] text-paper">
            {tier.name}
          </h3>
          <p className="m-0 text-sm leading-normal text-paper-dim">{tier.tagline}</p>
        </div>

        <p className="m-0 font-serif text-[40px] font-normal tracking-[-0.01em] text-paper">
          {tier.price}
          {tier.priceSuffix && <span className="text-base text-paper-faint">{tier.priceSuffix}</span>}
        </p>

        <ul className="m-0 flex flex-1 list-none flex-col gap-3 p-0">
          {tier.features.map((feature) => (
            <li key={feature} className="flex gap-2.5 text-[15px] leading-normal text-paper-dim">
              <span aria-hidden="true" className="shrink-0 text-paper-faint">
                —
              </span>
              {feature}
            </li>
          ))}
        </ul>

        <a
          href={tier.ctaHref}
          className="mt-auto inline-flex items-center justify-center whitespace-nowrap border border-hairline-strong px-8 py-4 font-mono text-[11px] uppercase tracking-[0.16em] text-paper transition-colors duration-150 hover:border-aurum hover:bg-aurum hover:text-ink-0 focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-2"
        >
          {tier.ctaLabel}
        </a>
      </div>
    </Reveal>
  );
}
```

- [ ] **Step 3: Verify the build**

```powershell
cd "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
npm run build
```

Expected: TypeScript strict passes, `Reveal` accepts `as="div"` and `className` (both already part of its phase-01 prop contract). If `border-t-aurum` doesn't resolve as a Tailwind v4 utility because `--color-aurum` isn't auto-exposed as a `border-t-*` variant, use `style={{ borderTopColor: 'var(--color-aurum)' }}` instead at that one call site — do not add a new token.

---

### Task 3: `PricingTiers.tsx` — the three-card grid

**Files:**
- Create: `src/components/sections/pricing/PricingTiers.tsx`

- [ ] **Step 1: Write the component**

```tsx
import { Reveal } from '@/components/motion/Reveal';
import { PricingTierCard } from './PricingTierCard';
import { allTiersNote, pricingTiers } from '@/data/pricing';

/**
 * The three-tier grid. `auto-fit, minmax()` per tokens.md §8.9 (never a
 * fixed repeat(3, 1fr)) so the grid degrades gracefully at intermediate
 * widths, not just the 375px breakpoint.
 */
export function PricingTiers() {
  return (
    <section
      data-screen-label="Tiers"
      className="relative overflow-hidden border-t border-hairline bg-ink-0 px-8 py-24 text-paper"
    >
      <div className="relative mx-auto max-w-[1200px]">
        <div
          role="list"
          className="grid gap-6"
          style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))' }}
        >
          {pricingTiers.map((tier, i) => (
            <PricingTierCard key={tier.id} tier={tier} delay={i * 0.07} />
          ))}
        </div>

        <Reveal delay={0.28}>
          <p className="m-0 mt-10 text-center font-mono text-[11px] uppercase tracking-[0.16em] text-paper-faint">
            {allTiersNote}
          </p>
        </Reveal>
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Verify the build**

```powershell
cd "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
npm run build
```

Expected: green.

---

### Task 4: `ComparisonTable.tsx` — the hairline comparison table

**Files:**
- Create: `src/components/sections/pricing/ComparisonTable.tsx`

Per Decision D5, this is a real semantic `<table>` (not a div-grid) so screen readers get row/column header association for free via `<th scope="row">` / `<th scope="col">`. Wrapped in its own `overflow-x-auto` container so it scrolls independently on narrow viewports instead of squeezing seven label rows into 375px.

- [ ] **Step 1: Write the component**

```tsx
import { Reveal } from '@/components/motion/Reveal';
import { comparisonRows, pricingTiers } from '@/data/pricing';

/**
 * Hairline comparison table. Every "not stated for this tier" cell and
 * every row divider uses paper-faint/hairline — zero aurum anywhere in
 * this component (P0-1's discipline extended past the tier cards, since
 * the rule is site-wide, not card-specific).
 */
export function ComparisonTable() {
  return (
    <section
      data-screen-label="Comparison"
      className="relative border-t border-hairline bg-ink-0 px-8 py-24 text-paper"
    >
      <div className="mx-auto max-w-[1200px]">
        <Reveal>
          <h3 className="m-0 mb-10 font-serif text-[clamp(26px,3vw,32px)] font-normal tracking-[-0.01em]">
            Compare tiers.
          </h3>
        </Reveal>

        <Reveal delay={0.06}>
          <div className="overflow-x-auto border border-hairline">
            <table className="w-full min-w-[640px] border-collapse text-left">
              <thead>
                <tr className="border-b border-hairline">
                  <th
                    scope="col"
                    className="p-5 font-mono text-[11px] font-normal uppercase tracking-[0.16em] text-paper-faint"
                  >
                    Feature
                  </th>
                  {pricingTiers.map((tier) => (
                    <th
                      key={tier.id}
                      scope="col"
                      className="p-5 font-mono text-[11px] font-normal uppercase tracking-[0.16em] text-paper"
                    >
                      {tier.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {comparisonRows.map((row) => (
                  <tr key={row.label} className="border-b border-hairline last:border-b-0">
                    <th
                      scope="row"
                      className="p-5 text-left font-sans text-sm font-normal text-paper-dim"
                    >
                      {row.label}
                    </th>
                    <td className="p-5 text-sm leading-normal text-paper-dim">
                      <ComparisonCell value={row.element} />
                    </td>
                    <td className="p-5 text-sm leading-normal text-paper-dim">
                      <ComparisonCell value={row.compound} />
                    </td>
                    <td className="p-5 text-sm leading-normal text-paper-dim">
                      <ComparisonCell value={row.reactor} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function ComparisonCell({ value }: { value: string }) {
  if (value === '—') {
    return (
      <>
        <span aria-hidden="true" className="text-paper-faint">
          —
        </span>
        <span className="sr-only">Not included</span>
      </>
    );
  }
  return <span>{value}</span>;
}
```

- [ ] **Step 2: Verify the build**

```powershell
cd "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
npm run build
```

Expected: green.

---

### Task 5: `FaqAccordion.tsx` — spring height-animate, one-open-at-a-time

**Files:**
- Create: `src/components/sections/pricing/FaqAccordion.tsx`

Copy.md's tiers are annual-only (no monthly/annual split anywhere in copy.md §5) — there is **no billing-period toggle** to build. This is the plan's one deviation from the phase brief's mention of a "pricing toggle": the spring-physics requirement lands entirely on this accordion's expand/collapse instead, which is where copy.md actually asks for interaction (8 FAQs). Height animates via Motion's native `"auto"` value interpolation (`animate={{ height: isOpen ? 'auto' : 0 }}`) — no manual `scrollHeight` measurement needed. WAI-ARIA Accordion Pattern: each trigger is a real `<button>` (native Enter/Space activation, real Tab order) with `aria-expanded` + `aria-controls`; each panel has `role="region"` + `aria-labelledby`.

- [ ] **Step 1: Write the component**

```tsx
'use client';

import { useId, useState } from 'react';
import { m } from 'motion/react';
import { EASE } from '@/lib/motion/constants';
import { usePrefersReducedMotion } from '@/lib/motion/reduced-motion';
import { faqEyebrow, faqItems } from '@/data/pricing';

const SPRING = { type: 'spring' as const, stiffness: 300, damping: 32, mass: 0.9 };

export function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const reducedMotion = usePrefersReducedMotion();
  const idBase = useId();

  return (
    <section
      data-screen-label="FAQ"
      className="relative border-t border-hairline bg-ink-0 px-8 py-24 text-paper"
    >
      <div className="mx-auto max-w-[800px]">
        <p className="m-0 mb-10 font-mono text-[11px] uppercase tracking-[0.2em] text-paper-faint">
          <span className="text-aurum">{faqEyebrow.index}</span> — {faqEyebrow.label}
        </p>

        <div className="border-t border-hairline">
          {faqItems.map((item, index) => {
            const isOpen = openIndex === index;
            const triggerId = `${idBase}-trigger-${index}`;
            const panelId = `${idBase}-panel-${index}`;

            return (
              <div key={item.question} className="border-b border-hairline">
                <h3 className="m-0">
                  <button
                    id={triggerId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenIndex(isOpen ? null : index)}
                    className="flex w-full items-center justify-between gap-6 bg-transparent py-6 text-left font-sans text-[17px] font-medium text-paper transition-colors duration-150 hover:text-paper focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-[-2px]"
                  >
                    <span>{item.question}</span>
                    <m.svg
                      aria-hidden="true"
                      width="14"
                      height="14"
                      viewBox="0 0 14 14"
                      className="shrink-0 text-paper-faint"
                      animate={{ rotate: isOpen ? 180 : 0 }}
                      transition={reducedMotion ? { duration: 0 } : { duration: 0.16, ease: EASE }}
                    >
                      <path
                        d="M2 5l5 5 5-5"
                        stroke="currentColor"
                        strokeWidth="1.4"
                        fill="none"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </m.svg>
                  </button>
                </h3>

                <m.div
                  id={panelId}
                  role="region"
                  aria-labelledby={triggerId}
                  initial={false}
                  animate={{ height: isOpen ? 'auto' : 0 }}
                  transition={reducedMotion ? { duration: 0 } : SPRING}
                  style={{ overflow: 'hidden' }}
                >
                  <p className="m-0 max-w-[620px] pb-6 text-[15px] leading-[1.6] text-paper-dim">
                    {item.answer}
                  </p>
                </m.div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Verify the build**

```powershell
cd "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
npm run build
```

Expected: green. Confirm `EASE` (an `as const` numeric tuple) and `usePrefersReducedMotion` import cleanly from their phase-01 paths — both are already part of the established motion-primitive contract, no changes needed there.

---

### Task 6: `PricingHero.tsx` + wire `src/app/pricing/page.tsx`

**Files:**
- Create: `src/components/sections/pricing/PricingHero.tsx`
- Modify: `src/app/pricing/page.tsx` (phase-02 shipped this as a stub with a real H1 placeholder — replace the stub body, keep the file's export shape)

- [ ] **Step 1: Create `src/components/sections/pricing/PricingHero.tsx`**

```tsx
import { Reveal } from '@/components/motion/Reveal';
import { RevealLines } from '@/components/motion/RevealLines';
import { AtmosphereGlow } from '@/components/chrome/AtmosphereGlow';
import { pricingHero } from '@/data/pricing';

/**
 * Pricing's top section. Interior page per the master plan's
 * living-backgrounds rule: AtmosphereGlow (cool) only, no ParticleField
 * canvas. This eyebrow index ("01 — PRICING") is the page's aurum-index
 * moment; the FAQ section's own "02 — QUESTIONS" eyebrow is a separate
 * viewport further down the page, so the two never co-occur on screen.
 */
export function PricingHero() {
  return (
    <section
      data-screen-label="Pricing hero"
      className="relative overflow-hidden bg-ink-0 px-8 pb-16 pt-40 text-paper max-md:pt-28"
    >
      <AtmosphereGlow variant="cool" className="absolute inset-0" />

      <div className="relative mx-auto max-w-[800px] text-center">
        <Reveal>
          <p className="m-0 mb-6 font-mono text-[11px] uppercase tracking-[0.2em] text-paper-faint">
            <span className="text-aurum">{pricingHero.eyebrowIndex}</span> — {pricingHero.eyebrowLabel}
          </p>
        </Reveal>

        <RevealLines
          as="h1"
          text={pricingHero.h1}
          className="m-0 mb-6 text-balance font-serif text-[clamp(40px,5vw,64px)] font-normal leading-[1.06] tracking-[-0.015em]"
        />

        <Reveal delay={0.08}>
          <p className="mx-auto m-0 max-w-[520px] text-[19px] leading-[1.6] text-paper-dim">
            {pricingHero.sub}
          </p>
        </Reveal>
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Inspect the current stub**

```powershell
cd "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
Get-Content src\app\pricing\page.tsx
```

Locate phase-02's placeholder body (typically the raw `"Priced on work, not seats."` H1 text with no styling, or a `{/* TODO: phase-07 */}` comment). Remove exactly that stub content; do not touch the file's `Metadata` export or any chrome the layout already provides (`Nav`/`Footer` render from the root layout, not from this file).

- [ ] **Step 3: Replace with the real page**

```tsx
// src/app/pricing/page.tsx
import type { Metadata } from 'next';
import { PricingHero } from '@/components/sections/pricing/PricingHero';
import { PricingTiers } from '@/components/sections/pricing/PricingTiers';
import { ComparisonTable } from '@/components/sections/pricing/ComparisonTable';
import { FaqAccordion } from '@/components/sections/pricing/FaqAccordion';

export const metadata: Metadata = {
  title: 'Pricing — NEXSONIUM',
  description: 'You pay for completed workflow runs — verified, audited, and correct. Pilots start in 30 days.',
};

export default function PricingPage() {
  return (
    <>
      <PricingHero />
      <PricingTiers />
      <ComparisonTable />
      <FaqAccordion />
    </>
  );
}
```

- [ ] **Step 4: Verify the build and a local render**

```powershell
cd "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
npm run build
npm run dev
```

Open `http://localhost:3000/pricing` and confirm, scrolling top to bottom: hero (one aurum eyebrow) → three tier cards (Compound's aurum label + top border + platinum sweep, Element/Reactor with zero aurum, all feature dashes paper-faint) → hairline comparison table (zero aurum) → FAQ accordion (one aurum eyebrow "02 — QUESTIONS", separate viewport from the hero's "01"). Click through all 8 FAQ items — confirm one-open-at-a-time, spring expand/collapse, chevron rotation. Tab through the whole page with the keyboard only — confirm every tier CTA, every FAQ trigger, and every table cell (none are focusable, which is correct — plain data cells) receive a visible aurum focus ring in the right order. Stop the dev server (`Ctrl+C`) once confirmed.

---

### Task 7: `src/data/demo.ts` — typed demo-page content

**Files:**
- Create: `src/data/demo.ts`

- [ ] **Step 1: Write the file**

```ts
// src/data/demo.ts
//
// Demo-route copy. §1–§3 verbatim from copy.md §7 (DEMO PAGE) and §10
// (MICROCOPY). §4 (logos) and §5 (quote) are Decision D6 — already-locked
// content from copy.md §1 and §4.3, reused in a new placement, flagged to
// the boss in Task 19. §6–§7 (company size / time-of-day) are Decision D7
// — new, optional, qualitative-only UX fields with zero invented numbers.

export interface DemoHeroContent {
  h1: string;
  sub: string;
}

export const demoHero: DemoHeroContent = {
  h1: 'Bring one workflow. We’ll run it live.',
  sub: 'Thirty minutes, your systems, a real task. You’ll watch Nx plan it, execute it, and hand you the evidence trail.',
};

export interface DemoStep {
  index: string;
  title: string;
  body: string;
}

export const demoSteps: DemoStep[] = [
  {
    index: '01',
    title: 'You pick the workflow',
    body: 'Something real and painful. Invoice matching, a prior-auth queue, a filing deadline.',
  },
  {
    index: '02',
    title: 'We connect, read-only',
    body: 'Nx plans against your actual systems. Nothing executes without your gate.',
  },
  {
    index: '03',
    title: 'You watch it run',
    body: 'Plan, execution, ledger — live. Take the evidence export with you.',
  },
];

export const demoReassurance = 'NO SALES SEQUENCE · A SOLUTIONS ENGINEER REPLIES IN 1 DAY';

// Decision D6 — reused verbatim from copy.md §1 (Home logo wall).
export interface DemoLogoWall {
  label: string;
  names: string[];
  moreLabel: string;
}

export const demoLogoWall: DemoLogoWall = {
  label: 'RUNNING OPERATIONS AT',
  names: [
    'Halvorsen & Co',
    'Castellan Energy',
    'Marren Health',
    'Sovereign Re',
    'Arclight Logistics',
    'Okabe Industrial',
    'Helvig Marine',
    'Tessera Bank',
  ],
  moreLabel: '+ 39 MORE IN PRODUCTION',
};

// Decision D6 — reused verbatim from copy.md §4.3 (Arclight Logistics case
// study), a THIRD distinct customer voice not already placed on Home.
export interface DemoQuote {
  quote: string;
  name: string;
  role: string;
  initials: string;
}

export const demoQuote: DemoQuote = {
  quote: 'The war room is gone. The system fixes the shipment before the customer notices.',
  name: 'Marcus Thorne',
  role: 'COO, Arclight Logistics',
  initials: 'MT',
};

// Decision D7 — qualitative, digit-free company-size segments (not
// employee-count ranges) so the form introduces zero new marketing
// numbers. Optional field: not required by the DemoLead schema (Task 8).
export const companySizeOptions = ['Startup', 'Growth', 'Enterprise', 'Global Enterprise'] as const;
export type CompanySizeOption = (typeof companySizeOptions)[number];

// Decision D7 — qualitative time-of-day buckets, not literal clock times.
// Optional field: not required by the DemoLead schema (Task 8).
export const timeOfDayOptions = ['Morning', 'Midday', 'Afternoon', 'Flexible'] as const;
export type TimeOfDayOption = (typeof timeOfDayOptions)[number];

// Form field labels/placeholders — verbatim from copy.md §7/§10.
export const demoFormCopy = {
  emailLabel: 'Work email',
  emailPlaceholder: 'you@company.com',
  companyLabel: 'Company',
  companyPlaceholder: 'Castellan Energy',
  workflowLabel: 'The workflow you’d bring',
  workflowPlaceholder: 'e.g. three-way invoice matching across SAP and Coupa',
  emailError: 'Enter a valid work email.',
  genericError: 'That didn’t go through. Nothing was lost — try once more.',
  success: 'Request received. A solutions engineer will reach out within one business day.',
};
```

- [ ] **Step 2: Typecheck**

```powershell
npx tsc --noEmit
```

Expected: no errors.

---

### Task 8: Install lead-capture dependencies + `src/data/schema.ts`

**Files:**
- Modify: `package.json` / `package-lock.json`
- Create: `src/data/schema.ts`

- [ ] **Step 1: Install `@supabase/supabase-js` and `server-only`**

```powershell
cd "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
npm install @supabase/supabase-js server-only
```

Expected: both appear under `dependencies`; no peer-dependency errors. `zod` is already installed (phase-00, `3.25.67`) — do not reinstall it.

- [ ] **Step 2: Verify install**

```powershell
npm ls @supabase/supabase-js server-only zod
```

Expected: all three print a resolved version with no `UNMET DEPENDENCY` warnings.

- [ ] **Step 3: Write `src/data/schema.ts`**

Reuses the export's own work-email discipline (the locked Demo page already excludes `gmail.com`/`yahoo.com`/`hotmail.com`/`outlook.com`/`icloud.com`/`aol.com` via a client-side regex) so the server-side zod check matches the design's existing intent exactly, not a newly invented rule.

```ts
// src/data/schema.ts
//
// DemoLead: the single source of truth for what the demo form collects and
// how it's validated. Consumed by src/app/demo/actions.ts (server-side
// validation) and src/components/sections/demo/DemoForm.tsx (client-side
// field errors read back from the server action's returned state).

import { z } from 'zod';

const CONSUMER_EMAIL_DOMAINS = new Set([
  'gmail.com',
  'yahoo.com',
  'hotmail.com',
  'outlook.com',
  'icloud.com',
  'aol.com',
]);

const EMAIL_LOCAL_DOMAIN_RE = /^[^\s@]+@([^\s@]+\.[^\s@]+)$/;

function isWorkEmail(email: string): boolean {
  const match = EMAIL_LOCAL_DOMAIN_RE.exec(email.trim().toLowerCase());
  if (!match) return false;
  return !CONSUMER_EMAIL_DOMAINS.has(match[1]);
}

/** FormData yields `''` for an untouched optional field — normalize to null
 *  before the zod enum/string check runs. */
function emptyStringToNull(value: unknown): unknown {
  return value === '' || value === undefined ? null : value;
}

const WORK_EMAIL_ERROR = 'Enter a valid work email.';

export const demoLeadSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, WORK_EMAIL_ERROR)
    .email(WORK_EMAIL_ERROR)
    .refine(isWorkEmail, WORK_EMAIL_ERROR),
  company: z.string().trim().min(1, 'Tell us your company name.'),
  workflow: z.string().trim().min(1, 'Tell us the workflow you’d bring.'),
  companySize: z.preprocess(
    emptyStringToNull,
    z.enum(['Startup', 'Growth', 'Enterprise', 'Global Enterprise']).nullable(),
  ).default(null),
  preferredDay: z.preprocess(emptyStringToNull, z.string().nullable()).default(null),
  preferredTimeOfDay: z.preprocess(
    emptyStringToNull,
    z.enum(['Morning', 'Midday', 'Afternoon', 'Flexible']).nullable(),
  ).default(null),
  // Anti-spam (Decision D8). Never surfaced as a real form field to sighted
  // users; validated permissively here (no .max(0) hard-fail) so a filled
  // honeypot doesn't masquerade as a normal validation error — the server
  // action decides bot-vs-real from these two values AFTER a successful
  // parse, per Decision D8.
  companyWebsite: z.string().optional().default(''),
  renderedAt: z.coerce.number(),
});

export type DemoLead = z.infer<typeof demoLeadSchema>;
```

- [ ] **Step 4: Typecheck**

```powershell
npx tsc --noEmit
```

Expected: no errors.

---

### Task 9: `src/lib/supabase/server.ts` — server-only admin client factory

**Files:**
- Create: `src/lib/supabase/server.ts`

- [ ] **Step 1: Write the factory**

```ts
// src/lib/supabase/server.ts
//
// Server-only Supabase admin client factory. The `server-only` import makes
// any accidental client-component import of this file a BUILD ERROR, not a
// silent leak — the strongest available guarantee that
// SUPABASE_SERVICE_ROLE_KEY never reaches the browser bundle. Per Decision
// D2, this client authenticates with the SERVICE ROLE key (bypasses RLS by
// Supabase design), so the live demo form works regardless of the
// demo_requests table's RLS policy (Task 12) — that policy is a separate,
// independently verified security property of the table (Task 17), not a
// gate this client passes through.
//
// The `@supabase/supabase-js` import is dynamic (inside the function, not
// a top-level import) per the phase-07 contract, so the dependency is only
// pulled into the server action's chunk at the moment a lead is actually
// submitted, not on every cold start of every route on the site.

import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';

let cachedClient: SupabaseClient | null = null;

export interface SupabaseAdminConfig {
  url: string;
  serviceRoleKey: string;
}

/** Returns the two required env vars, or null if either is absent — the
 *  caller (src/lib/leads.ts) uses this to decide whether Supabase is
 *  configured at all, without importing supabase-js just to find out. */
export function readSupabaseAdminConfig(): SupabaseAdminConfig | null {
  const url = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceRoleKey) return null;
  return { url, serviceRoleKey };
}

/** Lazily creates (and caches) the admin client. Returns null if env vars
 *  are absent, so callers can fall back to consoleLeadSink without a
 *  thrown exception on every request when Supabase isn't configured yet. */
export async function getSupabaseAdminClient(): Promise<SupabaseClient | null> {
  const config = readSupabaseAdminConfig();
  if (!config) return null;

  if (cachedClient) return cachedClient;

  const { createClient } = await import('@supabase/supabase-js');
  cachedClient = createClient(config.url, config.serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return cachedClient;
}
```

- [ ] **Step 2: Typecheck**

```powershell
npx tsc --noEmit
```

Expected: no errors. If `server-only` has no bundled type declarations (it's a side-effect-only package with an ambient `.d.ts`), confirm `npx tsc --noEmit` still passes — it ships its own types, no `@types/server-only` package exists or is needed.

---

### Task 10: `src/lib/leads.ts` — the `LeadSink` adapter

**Files:**
- Create: `src/lib/leads.ts`

- [ ] **Step 1: Write the file**

```ts
// src/lib/leads.ts
//
// LeadSink: the adapter interface the master plan's architecture requires
// so the demo form degrades gracefully when Supabase isn't configured yet.
// consoleLeadSink is the always-available fallback; supabaseLeadSink is
// live once SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY exist (Task 17's
// checkpoint). resolveLeadSink() is what src/app/demo/actions.ts calls —
// it decides which sink handles a given submission AT CALL TIME (not at
// module load), so a deploy that adds the env vars later starts writing to
// Supabase on its very next request with no redeploy-triggered code change.

import type { DemoLead } from '@/data/schema';
import { getSupabaseAdminClient, readSupabaseAdminConfig } from '@/lib/supabase/server';

export interface LeadSubmitResult {
  ok: boolean;
  error?: string;
}

export interface LeadSink {
  submit(lead: DemoLead): Promise<LeadSubmitResult>;
}

function toPersistedRecord(lead: DemoLead) {
  return {
    email: lead.email,
    company: lead.company,
    workflow: lead.workflow,
    companySize: lead.companySize,
    preferredDay: lead.preferredDay,
    preferredTimeOfDay: lead.preferredTimeOfDay,
  };
}

export const consoleLeadSink: LeadSink = {
  async submit(lead) {
    // eslint-disable-next-line no-console -- deliberate fallback sink; this
    // IS the persistence mechanism when Supabase isn't configured.
    console.log('[demo-lead:console-fallback]', {
      ...toPersistedRecord(lead),
      receivedAt: new Date().toISOString(),
    });
    return { ok: true };
  },
};

export const supabaseLeadSink: LeadSink = {
  async submit(lead) {
    try {
      const client = await getSupabaseAdminClient();
      if (!client) {
        console.error('[demo-lead:supabase] resolveLeadSink chose supabase but config read null at call time');
        return { ok: false, error: 'missing-config' };
      }

      const record = toPersistedRecord(lead);
      const { error } = await client.from('demo_requests').insert({
        email: record.email,
        company: record.company,
        workflow: record.workflow,
        company_size: record.companySize,
        preferred_day: record.preferredDay,
        preferred_time_of_day: record.preferredTimeOfDay,
      });

      if (error) {
        console.error('[demo-lead:supabase] insert failed', error.message);
        return { ok: false, error: error.message };
      }

      return { ok: true };
    } catch (err) {
      console.error('[demo-lead:supabase] unexpected error', err);
      return { ok: false, error: 'unexpected-error' };
    }
  },
};

/** Resolves which sink handles this submission, evaluated fresh on every
 *  call — never cache the result of this function across requests. */
export function resolveLeadSink(): LeadSink {
  return readSupabaseAdminConfig() ? supabaseLeadSink : consoleLeadSink;
}
```

- [ ] **Step 2: Typecheck**

```powershell
npx tsc --noEmit
```

Expected: no errors.

---

### Task 11: `src/app/demo/actions.ts` — the server action

**Files:**
- Create: `src/app/demo/actions.ts`

Signature matches React 19's `useActionState(action, initialState)` contract exactly: `(prevState, formData) => Promise<State>`, so `DemoForm.tsx` (Task 15) can pass this function straight into `useActionState` with no wrapper.

- [ ] **Step 1: Write the action**

```ts
// src/app/demo/actions.ts
'use server';

import { demoLeadSchema } from '@/data/schema';
import { demoFormCopy } from '@/data/demo';
import { resolveLeadSink } from '@/lib/leads';

/** Decision D8: a real human filling three steps by hand takes several
 *  seconds; anything faster than this is either a bot or a pre-filled
 *  replay, never a legitimate fast typist. */
const MIN_FILL_MS = 1200;

export interface DemoFormState {
  status: 'idle' | 'success' | 'error';
  message?: string;
  fieldErrors?: Partial<Record<'email' | 'company' | 'workflow', string>>;
}

// NOTE: a 'use server' file may only export async functions — a runtime
// constant like an "initial state" object is NOT allowed here (Next.js
// build error: "A 'use server' file can only export async functions").
// The `DemoFormState` interface above is fine to export (types are erased
// at compile time, not a runtime export); the initial-state VALUE is
// defined locally inside DemoForm.tsx (Task 15) instead.

export async function submitDemoRequest(
  _prevState: DemoFormState,
  formData: FormData,
): Promise<DemoFormState> {
  const raw = {
    email: formData.get('email'),
    company: formData.get('company'),
    workflow: formData.get('workflow'),
    companySize: formData.get('companySize'),
    preferredDay: formData.get('preferredDay'),
    preferredTimeOfDay: formData.get('preferredTimeOfDay'),
    companyWebsite: formData.get('companyWebsite'),
    renderedAt: formData.get('renderedAt'),
  };

  const parsed = demoLeadSchema.safeParse(raw);

  if (!parsed.success) {
    const flattened = parsed.error.flatten().fieldErrors;
    return {
      status: 'error',
      message: demoFormCopy.genericError,
      fieldErrors: {
        email: flattened.email?.[0],
        company: flattened.company?.[0],
        workflow: flattened.workflow?.[0],
      },
    };
  }

  const lead = parsed.data;

  // Decision D8: silent honeypot / time-gate. Bots get the SAME success
  // copy real users get — never a distinguishable response — and nothing
  // is written to any sink.
  const isBot = lead.companyWebsite.length > 0 || Date.now() - lead.renderedAt < MIN_FILL_MS;
  if (isBot) {
    return { status: 'success', message: demoFormCopy.success };
  }

  const sink = resolveLeadSink();
  const result = await sink.submit(lead);

  if (!result.ok) {
    return { status: 'error', message: demoFormCopy.genericError };
  }

  return { status: 'success', message: demoFormCopy.success };
}
```

- [ ] **Step 2: Typecheck**

```powershell
npx tsc --noEmit
```

Expected: no errors. Confirm the file has `'use server'` as its literal first line (Next.js requires this for every export in the file to be treated as a Server Action).

---

### Task 12: Supabase migration + `.env.example` correction

**Files:**
- Create: `supabase/migrations/0001_demo_requests.sql`
- Modify: `.env.example`

- [ ] **Step 1: Write the migration**

Per Decision D2: `anon` gets INSERT only, nothing else — no SELECT/UPDATE/DELETE grant at all (a stronger posture than "grant + RLS-blocks-rows": a bare GET request from `anon` fails with a Postgres permission error rather than returning an empty array, because the underlying GRANT doesn't exist, not just the RLS policy). `service_role` bypasses RLS by Supabase's own design, so no policy is needed for the app's own writes (Task 10's `supabaseLeadSink` uses the service-role key).

```sql
-- supabase/migrations/0001_demo_requests.sql
-- Phase 07: live demo-lead capture table. Insert-only for the anon role;
-- read access is service_role-only (bypasses RLS), used by nothing in this
-- app except the Supabase dashboard / an operator's SQL client.

create extension if not exists pgcrypto;

create table if not exists public.demo_requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  email text not null,
  company text not null,
  workflow text not null,
  company_size text,
  preferred_day text,
  preferred_time_of_day text,
  source text not null default 'website-demo-form'
);

comment on table public.demo_requests is
  'Phase-07 demo lead capture. Insert-only for anon via RLS + explicit GRANT; no SELECT/UPDATE/DELETE grant to anon or authenticated. Read access is service_role only (bypasses RLS) — used by the Supabase dashboard / an operator SQL client, never by app code.';

alter table public.demo_requests enable row level security;

create policy "anon_can_insert_demo_requests"
  on public.demo_requests
  for insert
  to anon
  with check (true);

-- Defense-in-depth: explicitly strip any default grant before granting
-- back only what anon needs. Do not add a select/update/delete grant here.
revoke all on public.demo_requests from anon, authenticated;
grant insert on public.demo_requests to anon;
```

- [ ] **Step 2: Correct `.env.example` (Decision D1)**

Read the current file first:

```powershell
cd "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
Get-Content .env.example
```

Replace phase-00's placeholder block (`# NEXT_PUBLIC_SUPABASE_URL=` / `# SUPABASE_SERVICE_ROLE_KEY=`) with:

```dotenv
# Supabase (phase-07). Fill in .env.local — never commit real values here.
# Server-only: no NEXT_PUBLIC_ prefix. The browser never talks to Supabase
# directly; only src/app/demo/actions.ts (a Server Action) does, via
# src/lib/supabase/server.ts. Corrects phase-00's placeholder name
# (NEXT_PUBLIC_SUPABASE_URL -> SUPABASE_URL) to match how phase-12-deploy.md
# already documents these vars being set in production (Decision D1).
# SUPABASE_URL=
# SUPABASE_SERVICE_ROLE_KEY=
#
# Optional, NOT read by any app code — only used manually in Task 17's RLS
# verification curl commands (Supabase dashboard -> Project Settings -> API
# -> anon/public key). Safe to leave unset; the app works without it.
# SUPABASE_ANON_KEY=
```

- [ ] **Step 3: Verify the build**

```powershell
cd "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
npm run build
```

Expected: green (no code reads these env vars from a required, throw-if-missing path yet — `readSupabaseAdminConfig()` returns `null` gracefully when they're absent, which is exactly the "console fallback" state this phase ships in until Task 17).

---

### Task 13: `DemoPitch.tsx` — the left column (pitch + steps + logos + quote)

**Files:**
- Create: `src/components/sections/demo/DemoPitch.tsx`

- [ ] **Step 1: Write the component**

```tsx
import { Reveal } from '@/components/motion/Reveal';
import { RevealLines } from '@/components/motion/RevealLines';
import { Stagger } from '@/components/motion/Stagger';
import { demoHero, demoLogoWall, demoQuote, demoSteps } from '@/data/demo';

/**
 * Left column of the /demo split screen. Zero aurum here (Decision D9
 * reserves the page's one resting aurum accent for the form's
 * StepProgress) — this column is pure paper/ink/hairline.
 */
export function DemoPitch() {
  return (
    <div className="flex flex-col gap-14 px-8 py-24 max-lg:px-6 max-lg:py-16">
      <div>
        <RevealLines
          as="h1"
          text={demoHero.h1}
          className="m-0 mb-6 text-balance font-serif text-[clamp(36px,4.5vw,52px)] font-normal leading-[1.1] tracking-[-0.015em]"
        />
        <Reveal delay={0.08}>
          <p className="m-0 max-w-[440px] text-[17px] leading-[1.6] text-paper-dim">{demoHero.sub}</p>
        </Reveal>
      </div>

      <Stagger className="flex flex-col gap-6">
        {demoSteps.map((step) => (
          <div key={step.index} className="flex gap-5 border-t border-hairline pt-6">
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-paper-faint">
              {step.index}
            </span>
            <div>
              <p className="m-0 mb-1.5 font-serif text-[19px] font-normal text-paper">{step.title}</p>
              <p className="m-0 max-w-[420px] text-[14px] leading-[1.55] text-paper-dim">{step.body}</p>
            </div>
          </div>
        ))}
      </Stagger>

      <Reveal delay={0.1}>
        <div className="border-t border-hairline pt-10">
          <p className="m-0 mb-5 font-mono text-[11px] uppercase tracking-[0.2em] text-paper-faint">
            {demoLogoWall.label}
          </p>
          <div className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
            {demoLogoWall.names.map((name) => (
              <span key={name} className="text-sm text-paper-dim">
                {name}
              </span>
            ))}
            <span className="font-mono text-xs tracking-[0.08em] text-paper-faint">
              {demoLogoWall.moreLabel}
            </span>
          </div>
        </div>
      </Reveal>

      <Reveal delay={0.14}>
        <figure className="m-0 flex max-w-[440px] gap-4 border-t border-hairline pt-10">
          <div
            role="img"
            aria-label={demoQuote.name}
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-hairline-strong bg-ink-1 font-mono text-xs tracking-[0.1em] text-paper-dim"
          >
            {demoQuote.initials}
          </div>
          <div>
            <blockquote className="m-0 mb-2.5 font-serif text-[19px] leading-[1.4] tracking-[-0.01em] text-paper">
              “{demoQuote.quote}”
            </blockquote>
            <figcaption className="font-mono text-[11px] uppercase tracking-[0.16em] text-paper-faint">
              {demoQuote.name} · {demoQuote.role}
            </figcaption>
          </div>
        </figure>
      </Reveal>
    </div>
  );
}
```

- [ ] **Step 2: Verify the build**

```powershell
cd "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
npm run build
```

Expected: green. `Stagger` is a phase-01 primitive that wraps each child in its own viewport-triggered reveal with a capped 70ms/sibling delay — confirm it accepts plain `<div>` children (it does; it operates on `Children.toArray`, not a specific child type).

---

### Task 14: Form atoms — `StepProgress.tsx`, `CompanySizePills.tsx`, `TimePicker.tsx`

**Files:**
- Create: `src/components/sections/demo/StepProgress.tsx`
- Create: `src/components/sections/demo/CompanySizePills.tsx`
- Create: `src/components/sections/demo/TimePicker.tsx`

- [ ] **Step 1: Write `StepProgress.tsx`**

Per Decision D9, this is the `/demo` page's one resting aurum accent — verified as the *only* one in Task 18.

```tsx
'use client';

import { m } from 'motion/react';
import { EASE } from '@/lib/motion/constants';

interface StepProgressProps {
  step: 1 | 2 | 3;
  labels: readonly [string, string, string];
}

export function StepProgress({ step, labels }: StepProgressProps) {
  return (
    <ol className="m-0 flex list-none gap-3 p-0" aria-label="Form progress">
      {labels.map((label, i) => {
        const n = (i + 1) as 1 | 2 | 3;
        const isActive = n === step;
        const isDone = n < step;
        return (
          <li
            key={label}
            className="flex flex-1 flex-col gap-2"
            aria-current={isActive ? 'step' : undefined}
          >
            <div className="relative h-[2px] w-full overflow-hidden rounded-full bg-hairline">
              <m.div
                className="absolute inset-y-0 left-0 bg-aurum"
                initial={false}
                animate={{ width: isDone || isActive ? '100%' : '0%' }}
                transition={{ duration: 0.42, ease: EASE }}
              />
            </div>
            <span
              className={`font-mono text-[10px] uppercase tracking-[0.16em] ${
                isActive ? 'text-paper' : 'text-paper-faint'
              }`}
            >
              {String(n).padStart(2, '0')} — {label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
```

- [ ] **Step 2: Write `CompanySizePills.tsx`**

Selected state reuses the site-wide hairline-strong "selected" convention (believability-audit-v2.md P0-3) instead of introducing a second aurum instance.

```tsx
'use client';

import { companySizeOptions } from '@/data/demo';

interface CompanySizePillsProps {
  value: string | null;
  onChange: (value: string) => void;
}

export function CompanySizePills({ value, onChange }: CompanySizePillsProps) {
  return (
    <div role="radiogroup" aria-label="Company size" className="flex flex-wrap gap-2.5">
      {companySizeOptions.map((option) => {
        const isSelected = value === option;
        return (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={isSelected}
            onClick={() => onChange(option)}
            className={`whitespace-nowrap rounded-sm border px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors duration-150 focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-2 ${
              isSelected
                ? 'border-hairline-strong bg-[rgba(233,228,216,0.06)] text-paper'
                : 'border-hairline text-paper-dim hover:border-hairline-strong'
            }`}
          >
            {option}
          </button>
        );
      })}
    </div>
  );
}
```

- [ ] **Step 3: Write `TimePicker.tsx`**

Per Decision D7, day numerals are live-computed (never a static claim) and wrapped in `data-dynamic-date`; time buckets are qualitative labels only.

```tsx
'use client';

import { useMemo } from 'react';
import { timeOfDayOptions } from '@/data/demo';

interface TimePickerProps {
  selectedDay: string | null;
  selectedTimeOfDay: string | null;
  onSelectDay: (iso: string) => void;
  onSelectTimeOfDay: (value: string) => void;
}

interface DayOption {
  iso: string;
  weekday: string;
  dayNumber: string;
}

function nextWeekdays(count: number): DayOption[] {
  const days: DayOption[] = [];
  const cursor = new Date();
  let guard = 0;
  while (days.length < count && guard < 30) {
    cursor.setDate(cursor.getDate() + 1);
    guard += 1;
    const dow = cursor.getDay();
    if (dow === 0 || dow === 6) continue; // skip weekends
    days.push({
      iso: cursor.toISOString().slice(0, 10),
      weekday: cursor.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase(),
      dayNumber: String(cursor.getDate()),
    });
  }
  return days;
}

export function TimePicker({
  selectedDay,
  selectedTimeOfDay,
  onSelectDay,
  onSelectTimeOfDay,
}: TimePickerProps) {
  // Computed once per mount, not on every render — the exact date list
  // only needs to be fresh when the page loads, not per keystroke.
  const days = useMemo(() => nextWeekdays(5), []);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="m-0 mb-2.5 font-mono text-[10px] uppercase tracking-[0.2em] text-paper-faint">
          Preferred day <span className="normal-case tracking-normal">(optional)</span>
        </p>
        <div
          role="radiogroup"
          aria-label="Preferred day"
          className="flex gap-2"
          data-dynamic-date="true"
        >
          {days.map((day) => {
            const isSelected = selectedDay === day.iso;
            return (
              <button
                key={day.iso}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => onSelectDay(day.iso)}
                className={`flex w-14 flex-col items-center gap-1 rounded-sm border px-2 py-3 transition-colors duration-150 focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-2 ${
                  isSelected
                    ? 'border-hairline-strong bg-[rgba(233,228,216,0.06)] text-paper'
                    : 'border-hairline text-paper-dim hover:border-hairline-strong'
                }`}
              >
                <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-paper-faint">
                  {day.weekday}
                </span>
                <span className="font-serif text-[18px] leading-none">{day.dayNumber}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <p className="m-0 mb-2.5 font-mono text-[10px] uppercase tracking-[0.2em] text-paper-faint">
          Time of day <span className="normal-case tracking-normal">(optional)</span>
        </p>
        <div role="radiogroup" aria-label="Preferred time of day" className="flex flex-wrap gap-2">
          {timeOfDayOptions.map((option) => {
            const isSelected = selectedTimeOfDay === option;
            return (
              <button
                key={option}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => onSelectTimeOfDay(option)}
                className={`whitespace-nowrap rounded-sm border px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors duration-150 focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-2 ${
                  isSelected
                    ? 'border-hairline-strong bg-[rgba(233,228,216,0.06)] text-paper'
                    : 'border-hairline text-paper-dim hover:border-hairline-strong'
                }`}
              >
                {option}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Verify the build**

```powershell
cd "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
npm run build
```

Expected: green. None of these three files is imported anywhere yet — Task 15 wires them.

---

### Task 15: `DemoForm.tsx` — the three-step animated form (orchestrator)

**Files:**
- Create: `src/components/sections/demo/DemoForm.tsx`

The single `<form action={formAction}>` always contains every field's current value, even for steps not currently visible — fields belonging to the active step render as real named inputs; every other field renders as a hidden input synced from the same state, in one block, so no step transition can silently drop a value from the final `FormData` (a bug risk with a naive "duplicate the hidden inputs inside each step" approach). All inter-step navigation buttons are `type="button"`; only the final step's submit button is `type="submit"`, so the Server Action only ever fires on the real, final submission — this keeps the flow progressively-enhanced-shaped even though the wizard itself requires JS to step through.

- [ ] **Step 1: Write the component**

```tsx
'use client';

import { useActionState, useEffect, useRef, useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
import { EASE } from '@/lib/motion/constants';
import { submitDemoRequest, type DemoFormState } from '@/app/demo/actions';
import { demoFormCopy, demoReassurance } from '@/data/demo';
import { StepProgress } from './StepProgress';
import { CompanySizePills } from './CompanySizePills';
import { TimePicker } from './TimePicker';

const STEP_LABELS = ['You', 'Workflow', 'Review'] as const;
const ERROR_COLOR = '#C97361';

// Defined locally, not imported from actions.ts — a 'use server' file may
// only export async functions, so this runtime constant can't live there
// (see the note in Task 11).
const initialDemoFormState: DemoFormState = { status: 'idle' };

const stepTransition = { duration: 0.32, ease: EASE };

const fieldClass =
  'w-full border border-hairline bg-ink-1 px-4 py-3.5 text-[15px] text-paper outline-none transition-colors duration-150 placeholder:text-paper-faint focus:border-hairline-strong focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-2';

const labelClass = 'mb-2.5 block font-mono text-[10px] uppercase tracking-[0.2em] text-paper-dim';

const primaryButtonClass =
  'inline-flex items-center justify-center whitespace-nowrap rounded-sm bg-paper px-8 py-4 font-mono text-[11px] uppercase tracking-[0.16em] text-ink-on-paper transition-colors duration-150 hover:bg-aurum hover:text-ink-0 focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-paper disabled:hover:text-ink-on-paper';

const secondaryButtonClass =
  'inline-flex items-center justify-center whitespace-nowrap border border-hairline px-6 py-4 font-mono text-[11px] uppercase tracking-[0.16em] text-paper-dim transition-colors duration-150 hover:border-hairline-strong focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-2';

export function DemoForm() {
  const [state, formAction, isPending] = useActionState(submitDemoRequest, initialDemoFormState);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [companySize, setCompanySize] = useState<string | null>(null);
  const [workflow, setWorkflow] = useState('');
  const [preferredDay, setPreferredDay] = useState<string | null>(null);
  const [preferredTimeOfDay, setPreferredTimeOfDay] = useState<string | null>(null);
  const renderedAtRef = useRef(Date.now());

  useEffect(() => {
    if (state.status !== 'success') return;
    setStep(1);
    setEmail('');
    setCompany('');
    setCompanySize(null);
    setWorkflow('');
    setPreferredDay(null);
    setPreferredTimeOfDay(null);
    renderedAtRef.current = Date.now();
  }, [state.status]);

  if (state.status === 'success') {
    return (
      <div role="status" className="flex flex-col items-center gap-6 px-8 py-24 text-center">
        <svg width="44" height="44" viewBox="0 0 44 44" fill="none" aria-hidden="true">
          <circle cx="22" cy="22" r="21" stroke="#46C288" strokeWidth="1.2" />
          <path
            d="M13 22.5l6 6 12-13"
            stroke="#46C288"
            strokeWidth="1.6"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <p className="m-0 max-w-[360px] font-serif text-[20px] leading-[1.4] text-paper">
          {state.message}
        </p>
      </div>
    );
  }

  const step1Valid = email.trim().length > 0 && company.trim().length > 0;
  const step2Valid = workflow.trim().length > 0;

  return (
    <form
      action={formAction}
      noValidate
      className="flex flex-col gap-8 px-8 py-24 max-lg:px-6 max-lg:py-16"
    >
      <StepProgress step={step} labels={STEP_LABELS} />

      {/* Honeypot (Decision D8) — visually hidden, never seen or filled by
          a sighted human; a filled value marks the submission as a bot in
          the server action. */}
      <div
        aria-hidden="true"
        style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, overflow: 'hidden' }}
      >
        <label htmlFor="companyWebsite">Leave this field empty</label>
        <input id="companyWebsite" name="companyWebsite" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <input type="hidden" name="renderedAt" value={renderedAtRef.current} />

      {/* Carry-over hidden inputs: every field NOT part of the currently
          visible step, so the final FormData always contains everything
          regardless of which step is on screen when Submit fires. */}
      {step !== 1 && <input type="hidden" name="email" value={email} />}
      {step !== 1 && <input type="hidden" name="company" value={company} />}
      {step !== 1 && <input type="hidden" name="companySize" value={companySize ?? ''} />}
      {step !== 2 && <input type="hidden" name="workflow" value={workflow} />}
      {step !== 2 && <input type="hidden" name="preferredDay" value={preferredDay ?? ''} />}
      {step !== 2 && <input type="hidden" name="preferredTimeOfDay" value={preferredTimeOfDay ?? ''} />}

      <AnimatePresence mode="wait" initial={false}>
        {step === 1 && (
          <m.div
            key="step-1"
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={stepTransition}
            className="flex flex-col gap-6"
          >
            <div>
              <label htmlFor="email" className={labelClass}>
                {demoFormCopy.emailLabel}
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder={demoFormCopy.emailPlaceholder}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={fieldClass}
              />
              {state.fieldErrors?.email && (
                <p className="mt-2 text-[13px]" style={{ color: ERROR_COLOR }}>
                  {state.fieldErrors.email}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="company" className={labelClass}>
                {demoFormCopy.companyLabel}
              </label>
              <input
                id="company"
                name="company"
                type="text"
                required
                autoComplete="organization"
                placeholder={demoFormCopy.companyPlaceholder}
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className={fieldClass}
              />
              {state.fieldErrors?.company && (
                <p className="mt-2 text-[13px]" style={{ color: ERROR_COLOR }}>
                  {state.fieldErrors.company}
                </p>
              )}
            </div>

            <div>
              <p className={labelClass}>
                Company size <span className="normal-case tracking-normal">(optional)</span>
              </p>
              <CompanySizePills value={companySize} onChange={setCompanySize} />
            </div>

            <button
              type="button"
              disabled={!step1Valid}
              onClick={() => setStep(2)}
              className={`mt-2 ${primaryButtonClass}`}
            >
              Continue →
            </button>
          </m.div>
        )}

        {step === 2 && (
          <m.div
            key="step-2"
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={stepTransition}
            className="flex flex-col gap-6"
          >
            <div>
              <label htmlFor="workflow" className={labelClass}>
                {demoFormCopy.workflowLabel}
              </label>
              <textarea
                id="workflow"
                name="workflow"
                required
                rows={4}
                placeholder={demoFormCopy.workflowPlaceholder}
                value={workflow}
                onChange={(e) => setWorkflow(e.target.value)}
                className={`${fieldClass} resize-none leading-[1.5]`}
              />
              {state.fieldErrors?.workflow && (
                <p className="mt-2 text-[13px]" style={{ color: ERROR_COLOR }}>
                  {state.fieldErrors.workflow}
                </p>
              )}
            </div>

            <TimePicker
              selectedDay={preferredDay}
              selectedTimeOfDay={preferredTimeOfDay}
              onSelectDay={setPreferredDay}
              onSelectTimeOfDay={setPreferredTimeOfDay}
            />

            <div className="flex gap-3">
              <button type="button" onClick={() => setStep(1)} className={secondaryButtonClass}>
                ← Back
              </button>
              <button
                type="button"
                disabled={!step2Valid}
                onClick={() => setStep(3)}
                className={`flex-1 ${primaryButtonClass}`}
              >
                Continue →
              </button>
            </div>
          </m.div>
        )}

        {step === 3 && (
          <m.div
            key="step-3"
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={stepTransition}
            className="flex flex-col gap-6"
          >
            <div className="flex flex-col gap-4 border border-hairline p-6">
              <p className="m-0 font-mono text-[10px] uppercase tracking-[0.2em] text-paper-faint">
                Review
              </p>
              <dl className="m-0 flex flex-col gap-3">
                <div className="flex justify-between gap-4">
                  <dt className="text-[13px] text-paper-faint">Work email</dt>
                  <dd className="m-0 text-right text-[14px] text-paper">{email}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[13px] text-paper-faint">Company</dt>
                  <dd className="m-0 text-right text-[14px] text-paper">{company}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[13px] text-paper-faint">Workflow</dt>
                  <dd className="m-0 max-w-[60%] text-right text-[14px] leading-[1.5] text-paper">
                    {workflow}
                  </dd>
                </div>
              </dl>
            </div>

            {state.status === 'error' && state.message && (
              <p role="alert" className="m-0 text-[13px]" style={{ color: ERROR_COLOR }}>
                {state.message}
              </p>
            )}

            <div className="flex gap-3">
              <button type="button" onClick={() => setStep(2)} className={secondaryButtonClass}>
                ← Back
              </button>
              <button type="submit" disabled={isPending} className={`flex-1 ${primaryButtonClass}`}>
                {isPending ? 'Sending…' : 'Request a demo'}
              </button>
            </div>
          </m.div>
        )}
      </AnimatePresence>

      <p className="m-0 whitespace-nowrap text-center font-mono text-[10px] uppercase tracking-[0.2em] text-paper-faint">
        {demoReassurance}
      </p>
    </form>
  );
}
```

- [ ] **Step 2: Verify the build**

```powershell
cd "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
npm run build
```

Expected: green. `useActionState` is imported from `react` (React 19, already the project's version per phase-00) — if the build reports it missing from `react`'s type exports, confirm `package.json`'s `react`/`react-dom` are both `^19.x` (phase-00 pinned React 19.1); do not fall back to `react-dom`'s deprecated `useFormState` alias.

---

### Task 16: Wire `src/app/demo/page.tsx` — the split screen

**Files:**
- Modify: `src/app/demo/page.tsx` (phase-02 stub — replace the body, keep the file's export shape)

- [ ] **Step 1: Inspect the current stub**

```powershell
cd "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
Get-Content src\app\demo\page.tsx
```

Locate and remove phase-02's placeholder body only; the root layout still owns `Nav`/`Footer`/`GrainOverlay`.

- [ ] **Step 2: Replace with the real page**

```tsx
// src/app/demo/page.tsx
import type { Metadata } from 'next';
import { AtmosphereGlow } from '@/components/chrome/AtmosphereGlow';
import { DemoPitch } from '@/components/sections/demo/DemoPitch';
import { DemoForm } from '@/components/sections/demo/DemoForm';

export const metadata: Metadata = {
  title: 'Request a demo — NEXSONIUM',
  description: 'Thirty minutes, your systems, a real task. Watch Nx plan it, execute it, and hand you the evidence trail.',
};

export default function DemoPage() {
  return (
    <section
      data-screen-label="Demo"
      className="relative grid min-h-[calc(100vh-var(--nav-height,80px))] grid-cols-1 bg-ink-0 text-paper lg:grid-cols-2"
    >
      <AtmosphereGlow variant="cool" className="absolute inset-0 lg:hidden" />
      <div className="relative border-b border-hairline lg:border-b-0 lg:border-r">
        <AtmosphereGlow variant="cool" className="absolute inset-0 max-lg:hidden" />
        <div className="relative">
          <DemoPitch />
        </div>
      </div>
      <div className="relative bg-ink-1">
        <DemoForm />
      </div>
    </section>
  );
}
```

Note: `--nav-height` is a fallback token guess for a sticky-nav offset — if phase-02's `Nav` component already exposes a real CSS variable or a fixed height class for this purpose, use that instead of the `80px` fallback; if it exposes neither, drop the `calc()` and use `min-h-screen` instead, since an exact fold-to-fold height isn't load-bearing here (the split screen scrolls normally either way).

- [ ] **Step 3: Verify the build and a local render**

```powershell
cd "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
npm run build
npm run dev
```

Open `http://localhost:3000/demo` and confirm: left column shows H1 → sub → 3 numbered steps → reused logo wall → reused Arclight/Marcus Thorne quote, right column shows the form. Click through all 3 steps with the mouse; confirm the step-progress aurum fill advances, fields retain their values across Back/Continue, the "Continue →" buttons stay disabled until their step's required fields are non-empty. Submit with valid data (console sink, since Supabase isn't configured until Task 17) — confirm the success state renders with the exact copy.md success line and the terminal running `npm run dev` prints the `[demo-lead:console-fallback]` log line. Reload and submit again with an obviously invalid email (e.g. `test@gmail.com`, a consumer domain) — confirm the field-level "Enter a valid work email." error renders on Step 1 without advancing. Tab through the entire form with the keyboard only, including the company-size pills and the day/time-of-day pickers (all are real `<button>` elements, so this should already work) — confirm a visible aurum focus ring on every stop. Stop the dev server (`Ctrl+C`) once confirmed.

---

### ⛔ Task 17 — CHECKPOINT: PAUSE for live Supabase credentials (boss-run, not a worker task)

**This task cannot be completed by a subagent.** It requires the user's real Supabase project credentials, which no worker or plan has access to. Every other task in this phase (1–16, 18–19) proceeds and fully verifies **without** this task — the app runs correctly on `consoleLeadSink` until this checkpoint closes. Do not skip ahead and silently fabricate credentials; do not mark this task done until every step below is independently confirmed against a real Supabase project.

- [ ] **Step 1: Boss asks the user for a Supabase project**

If the user doesn't already have one: create a free project at supabase.com (any region). Then, from **Project Settings → API**, collect three values:
- **Project URL** (`https://<ref>.supabase.co`)
- **`service_role` secret key** (NOT the `anon`/`public` key — this is the one `SUPABASE_SERVICE_ROLE_KEY` needs; it is shown once, behind a "reveal" click, and must never be committed or pasted into chat/logs)
- **`anon`/`public` key** (used only for the manual RLS-verification curl calls below, not by app code)

- [ ] **Step 2: Add credentials to `.env.local`**

`.env.local` is already gitignored (phase-00 scaffold default). Create/edit it:

```dotenv
SUPABASE_URL=https://<ref>.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<service_role secret key>
SUPABASE_ANON_KEY=<anon public key>
```

- [ ] **Step 3: Apply the migration to the live project**

Via the Supabase Studio SQL Editor (Project → SQL Editor → New query), paste and run the full contents of `supabase/migrations/0001_demo_requests.sql` (Task 12). Expected: `Success. No rows returned.` Confirm the table exists: **Table Editor → `public.demo_requests`** shows the 9 columns (`id`, `created_at`, `email`, `company`, `workflow`, `company_size`, `preferred_day`, `preferred_time_of_day`, `source`) and **Authentication → Policies** (or Table Editor → RLS tab) shows exactly one policy, `anon_can_insert_demo_requests`, for `INSERT`.

- [ ] **Step 4: Restart the dev server and verify the sink switches live**

```powershell
cd "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
npm run dev
```

Open `http://localhost:3000/demo`, complete all 3 steps with real-looking test data (a work-email-shaped address, e.g. `qa@example-corp.com`), and submit. Expected: the success state renders (same copy.md line as the console path — `resolveLeadSink()` is transparent to the UI), and the terminal running `npm run dev` does **NOT** print a `[demo-lead:console-fallback]` line for this submission (confirming `supabaseLeadSink` handled it, not the fallback).

- [ ] **Step 5: Verify the real insert landed**

In Supabase Studio → **Table Editor → `demo_requests`**, confirm a new row exists with `email = qa@example-corp.com` and a `created_at` timestamp matching the submission time. This is the phase's "verified real insert" exit condition.

- [ ] **Step 6: Verify RLS — anon can INSERT**

```powershell
cd "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
curl.exe -s -X POST "$($env:SUPABASE_URL)/rest/v1/demo_requests" `
  -H "apikey: $($env:SUPABASE_ANON_KEY)" `
  -H "Authorization: Bearer $($env:SUPABASE_ANON_KEY)" `
  -H "Content-Type: application/json" `
  -H "Prefer: return=representation" `
  -d '{"email":"rls-probe@example-corp.com","company":"RLS Probe Co","workflow":"RLS verification probe"}'
```

(Note: PowerShell single-quoted strings are fully literal — double quotes inside `'...'` need no backslash-escaping, unlike bash. Using a backslash here would send a literal `\"` into the JSON body and break the request.)

(PowerShell does not read `.env.local` into `$env:` automatically — either `Get-Content .env.local` and set `$env:SUPABASE_URL` / `$env:SUPABASE_ANON_KEY` manually in the current shell first, or substitute the literal values directly into the command. Never commit a shell history containing the service-role key — the anon key used here is safe to have in shell history by design, since RLS is exactly what makes it safe to expose.)

Expected: HTTP 201, response body is a JSON array containing the new row. This proves the `anon_can_insert_demo_requests` policy + the explicit `grant insert ... to anon` from Task 12 both work.

- [ ] **Step 7: Verify RLS — anon CANNOT select**

```powershell
curl.exe -s -i -X GET "$($env:SUPABASE_URL)/rest/v1/demo_requests?select=*" `
  -H "apikey: $($env:SUPABASE_ANON_KEY)" `
  -H "Authorization: Bearer $($env:SUPABASE_ANON_KEY)"
```

Expected: **NOT** a `200` with row data. Because Task 12 revoked all default grants and only granted `INSERT`, the correct response is an HTTP `401`/`403`-class error with a Postgres `permission denied for table demo_requests` (or PostgREST's equivalent `42501`) body — confirming anon has no read path at all, not merely an RLS-filtered empty result. Either that error, or (if the Supabase project's PostgREST config differs) an empty `[]` with `200`, both satisfy "anon cannot SELECT" — but the row inserted in Step 6 must **not** appear in the response either way. If the actual row comes back, STOP: the RLS policy or the grants in Task 12 did not apply correctly — re-run the migration's `revoke`/`grant` statements and repeat this step before proceeding.

- [ ] **Step 8: Clean up the RLS probe row (optional, boss's discretion)**

Via Supabase Studio's Table Editor (which uses the dashboard's own elevated access, not the anon key), delete the `rls-probe@example-corp.com` test row if the boss doesn't want probe data mixed into real leads. Not required for the phase to pass — the row is harmless test data.

**Exit condition for Task 17:** Steps 1–7 all confirmed by the boss against the real, live Supabase project. Once closed, this checkbox unblocks Task 18/19 for final sign-off — but note Tasks 1–16 and 18 (except the "live insert" row of Task 18's checklist) were already fully verifiable and verified without this task.

---

### Task 18: Fidelity compare + verification (1440px + 375px, aurum count, keyboard/ARIA)

**Files:**
- Create: `scripts/verify-pricing-demo-fidelity.mjs`

- [ ] **Step 1: Create the capture script**

```js
// scripts/verify-pricing-demo-fidelity.mjs
// Fidelity capture for /pricing and /demo (phase-07 exit gate). Captures
// both routes at both breakpoints with prefers-reduced-motion emulated and
// every scroll-reveal + FAQ item settled, so the PNGs are directly
// comparable to the phase-00 baselines (design/reference/pricing/,
// design/reference/demo/).
//
// Usage:
//   npm run build && npm run start   (in one terminal, leave running)
//   node scripts/verify-pricing-demo-fidelity.mjs   (in a second terminal)

import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const BASE_URL = process.env.BASE_URL ?? 'http://localhost:3000';

const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile', width: 375, height: 812 },
];

const ROUTES = [
  { path: '/pricing', slug: 'pricing' },
  { path: '/demo', slug: 'demo' },
];

async function settle(page) {
  await page.evaluate(async () => {
    const targets = document.querySelectorAll('[data-reveal], [data-lines]');
    for (const el of Array.from(targets)) {
      el.scrollIntoView({ block: 'center' });
      await new Promise((resolve) => setTimeout(resolve, 60));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(1000);
}

async function run() {
  const browser = await chromium.launch();

  for (const route of ROUTES) {
    const outDir = path.join(ROOT, 'design', 'reference', route.slug, 'phase-07-compare');
    await mkdir(outDir, { recursive: true });

    for (const viewport of VIEWPORTS) {
      const context = await browser.newContext({
        viewport: { width: viewport.width, height: viewport.height },
        reducedMotion: 'reduce',
        deviceScaleFactor: 2,
      });
      const page = await context.newPage();
      await page.goto(`${BASE_URL}${route.path}`, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      await settle(page);

      const outPath = path.join(outDir, `${route.slug}-${viewport.name}-full.png`);
      await page.screenshot({ path: outPath, fullPage: true });
      console.log(`Captured ${outPath}`);

      await context.close();
    }
  }

  await browser.close();
  console.log('\nCompare each pair against its phase-00 baseline:');
  console.log('  design/reference/pricing/{desktop,mobile}.png');
  console.log('  design/reference/demo/{desktop,mobile}.png');
  console.log('\nWalk the Task 18 Step 3 checklist against each pair.');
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
node scripts/verify-pricing-demo-fidelity.mjs
```

Expected: 4 files written — `design/reference/pricing/phase-07-compare/pricing-{desktop,mobile}-full.png` and `design/reference/demo/phase-07-compare/demo-{desktop,mobile}-full.png`. Stop `npm run start` (`Ctrl+C`) once captured.

- [ ] **Step 3: Walk the checklist**

Open each new PNG next to its phase-00 baseline (`design/reference/pricing/desktop.png` / `mobile.png`, same for `demo/`). Record PASS/FAIL/NOTE for every row:

| # | Check | What to look for |
|---|---|---|
| 1 | Build green | `npm run build` completes with zero TypeScript errors and zero ESLint errors for every file this phase touched |
| 2 | Pricing aurum ≤ 1 per viewport (P0-1) | Scroll `/pricing` in ~500px steps at both widths: hero shows exactly one aurum (`01` eyebrow); tier row shows exactly one aurum unit (Compound's "MOST COMMON" label + its top border, counted as one per Decision D4) — Element and Reactor cards show **zero** aurum, every feature dash on all three cards is paper-faint; the comparison table shows **zero** aurum anywhere; the FAQ section shows exactly one aurum (`02` eyebrow), never simultaneously visible with the hero's `01` in the same viewport |
| 3 | Demo aurum ≤ 1 per viewport (D9) | Scroll `/demo` at both widths: the only resting aurum on the entire page is the `StepProgress` bar's completed/active segment fill — the pitch column, the reused logo wall, the reused quote, and all form fields show zero aurum at rest (focus rings are exempt from this count) |
| 4 | Form validates + submits (console, then Supabase) | Re-run the manual walkthroughs from Task 16 Step 3 (console sink, still valid pre-Task-17) and Task 17 Step 4 (Supabase sink, only valid after Task 17 closes) |
| 5 | Real insert verified | Task 17 Step 5 confirmed a live row in `demo_requests` |
| 6 | Screenshot compare, 1440px + 375px | Type scale, section rhythm, hairline weights, and overall composition on `/pricing` and `/demo` match their phase-00 baselines closely enough to read as "the same design, componentized" — note any deliberate additive layers (the pricing sweep, the multi-step form, the reused logo/quote) as expected deltas, not defects |
| 7 | Copy verbatim | Diff every rendered string on both routes against copy.md §5 (Pricing) and §7/§10 (Demo microcopy), word for word, including curly quotes — the only accepted additions are Decision D5's comparison-table row labels (not copy.md prose, structural labels) and Decision D7's qualitative company-size/time-of-day option labels (new UI, not marketing copy) |
| 8 | Keyboard + ARIA | Tab through both full pages with a keyboard only: every interactive element (nav, tier CTAs, FAQ triggers, comparison table — no focusable cells, which is correct — form fields, pills, day/time buttons, step nav buttons) receives a visible aurum focus ring in DOM order; every FAQ trigger's `aria-expanded` toggles correctly (inspect via browser devtools Accessibility pane or the Elements panel); every FAQ panel has `role="region"` + `aria-labelledby` resolving to its trigger's `id`; run `npx playwright test` is not required here, a manual devtools accessibility-tree check is sufficient for this phase |

- [ ] **Step 4: Note any FAIL rows**

If any row fails, fix the specific Tailwind class or data value in the relevant Task 1–16 component file (do not touch `src/data/pricing.ts` / `src/data/demo.ts` copy strings unless the failure is a copy mismatch against `copy.md`) and re-run Steps 2–3 until every row passes.

---

### Task 19: STOP — boss review + git commit

- [ ] **Step 1: Present to the boss**

Do not run `git add` or `git commit` in Tasks 1–18 — per the master plan's boss/labour model, workers never git. Stop here and hand the boss:
1. The `next build` output from Task 18 Step 2 (green).
2. The Task 18 Step 3 checklist table with every row's PASS/FAIL/NOTE filled in.
3. The four new screenshots under `design/reference/{pricing,demo}/phase-07-compare/`.
4. Confirmation of Task 17's checkpoint status: either "closed, live insert + RLS verified" (paste the Step 5–7 results) or "still open — shipping on `consoleLeadSink` until the user provides credentials" (both are valid states for the boss to commit against; Task 17 is not a hard blocker on the other 18 tasks per its own exit condition).
5. **Decision D1 flagged explicitly**: `.env.example`'s Supabase var names were corrected from phase-00's `NEXT_PUBLIC_SUPABASE_URL` to `SUPABASE_URL` (no client prefix), matching how phase-12-deploy.md already documents production env vars — boss should confirm this doesn't conflict with anything already deployed.
6. **Decision D6 flagged explicitly**: the Demo page's logo wall and customer quote are copy.md-verbatim content reused in a new placement (not present in the static export's Demo page) — same category of addition as phase-05's Decision D2, boss should sign off before it ships.

- [ ] **Step 2: Boss reviews the diff**

```powershell
cd "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
git status
git diff -- src/data/pricing.ts src/data/demo.ts src/data/schema.ts src/app/globals.css src/app/pricing/page.tsx src/app/demo/page.tsx .env.example package.json
```

Review the remaining new files directly: every file under `src/components/sections/pricing/`, `src/components/sections/demo/`, `src/lib/supabase/server.ts`, `src/lib/leads.ts`, `src/app/demo/actions.ts`, `supabase/migrations/0001_demo_requests.sql`, and `scripts/verify-pricing-demo-fidelity.mjs`. Confirm `.env.local` (Task 17) is **not** in `git status`'s output — it must stay gitignored.

- [ ] **Step 3: Boss commits**

```powershell
cd "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
git add src/data/pricing.ts src/data/demo.ts src/data/schema.ts src/app/globals.css src/app/pricing/page.tsx src/app/demo/page.tsx src/app/demo/actions.ts src/lib/supabase/server.ts src/lib/leads.ts src/components/sections/pricing src/components/sections/demo supabase/migrations/0001_demo_requests.sql .env.example package.json package-lock.json scripts/verify-pricing-demo-fidelity.mjs design/reference/pricing/phase-07-compare design/reference/demo/phase-07-compare
git commit -m "feat(pricing,demo): tiers + FAQ accordion (P0-1/P1-6 fixes), 3-step demo form wired to LeadSink (Supabase live / console fallback)"
```

**Exit criteria for this phase:** `next build` green; `/pricing` renders hero → three tier cards → comparison table → 8-item FAQ accordion with aurum discipline holding (≤1 per viewport, Compound's label+top-border counted as one unit per Decision D4, every feature/comparison dash paper-faint per P0-1); `/demo` renders the split screen with a working, keyboard-accessible 3-step form whose only resting aurum is the step-progress bar (Decision D9); the demo form validates (work-email format, required company/workflow) and submits successfully on both `consoleLeadSink` and (once Task 17 closes) `supabaseLeadSink`, with copy.md's exact success/error strings either way; a real row has landed in the live `demo_requests` table and the table's RLS has been verified to allow `anon` INSERT and deny `anon` SELECT; Task 18's checklist rows 1–3 and 6–8 all PASS unconditionally, rows 4–5 PASS in whichever state (console-only or Supabase-live) Task 17 was in at sign-off; Decisions D1 and D6 explicitly signed off by the boss.

