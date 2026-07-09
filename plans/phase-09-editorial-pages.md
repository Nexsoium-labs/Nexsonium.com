# NEXSONIUM — Phase 09: Editorial Pages — Company, Security, Blog + 3 Posts, Legal ×3, 404 — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. Workers implement and verify each task; workers **never run `git`** — the boss reviews the full phase diff and makes one commit at the end (Task 13).

**Goal:** Build the six calm, no-hype editorial destinations that close out the site's content surface — `/company` (manifesto, founder, invented "Backed by" investor row, principles, entity sign-off), `/security` (evidence-first trust page: four pillars, certifications, disclosure, whitepaper CTA), `/blog` + `/blog/[slug]` ×3 (journal index + full essay bodies from the phase-00 copy addendum), `/legal/[doc]` ×3 (Privacy/Terms/DPA with a shared entity block and a jump-nav), and `/not-found` (the "Undiscovered element" tile, `LostAgentDot`, and — inherited for free from the global chrome — full nav). When this phase closes, every editorial/legal/error route on the 24-route registry is live, every legal doc carries the "Nexsonium Private Limited" entity block, blog bodies render the addendum's verbatim essays, and both binding P0-3 accent-discipline fixes in this phase's scope (Blog Post's essay switcher, Legal's doc switcher) ship correct from first paint — never a transient aurum-selected tab.

**Architecture:** Three new typed data files (`src/data/company.ts`, `src/data/security.ts`, `src/data/blog.ts`, `src/data/legal.ts` — four, not three) are the single source of truth, copied verbatim from `design/copy.md` §6/§8/§9/§10 wherever copy.md provides it, and from `design/copy-v1.2-addendum.md` (authored in phase-00, extracted verbatim from `export/Nexsonium - Blog Post.html` and `export/Nexsonium - Legal.html`) for the long-form legal and essay bodies — this phase **consumes** the addendum, it does not re-author bodies (master plan R2-2/R2-3). Company's founder blurb, "Backed by" investor row, and principles grid have no reliable source in either `copy.md` or the bundled export (confirmed by direct grep — see D3) and are authored fresh to the site's voice, flagged **v1.2-addendum-pending** per standing policy. Every route replaces its phase-02 `PageStub` placeholder with the real build, reusing that stub's exact eyebrow/H1/sub copy for continuity. Section components live in `src/components/sections/{company,security,blog,legal}/`; the one new "system" component, `src/components/systems/LostAgentDot.tsx`, is a self-contained canvas-2D wandering dot (own rAF loop, DPR-capped, IO+visibility-paused, static single-dot fallback under reduced motion — mirroring phase-03's `ParticleField` craft bar without depending on it). Both switcher components (Blog Post's essay tabs, Legal's doc tabs) are real `<Link>` sets styled with the exact P0-3 three-state recipe already locked in phase-08 (D1): selected = `hairline-strong` border + `rgba(233,228,216,0.04)` background, never aurum. 404's "full nav" requirement is satisfied structurally, not by new code: phase-02 Task 7 renders `<Nav />` inside root `layout.tsx` around `{children}`, and Next.js App Router always renders `not-found.tsx` inside that layout — so the 5-link `NAV_LINKS` registry (`Product, Solutions, Customers, Security, Pricing`, from `@/data/site.ts`) already appears on every 404 for free; this phase only adds the `LostAgentDot` canvas and the "Undiscovered element" tile.

**Tech Stack:** Next.js 15 App Router (Server Components by default; `LostAgentDot`, the two switchers' active-state via `usePathname`-free static current-slug prop, and the newsletter form input are the only `'use client'` boundaries), TypeScript strict, Tailwind v4 CSS-first `@theme`/`@utility` tokens (`bg-ink-0`, `bg-paper`, `text-paper(-dim/-faint)`, `text-ink-on-paper`, `text-aurum(-deep)`, `border-hairline(-strong/-elevated/-active)`, `.hairline-card`, `.mono-label`, `.metric-gradient`, `.measure`, `.on-paper` — all emitted by phase-01), the phase-01 motion primitive library (`Reveal`, `RevealLines`, `Stagger`), phase-01's `AtmosphereGlow`/`GrainOverlay` (chrome — `GrainOverlay` is already global via root `layout.tsx`; pages in this phase never re-add it), `@/data/site.ts`'s `ENTITY` (registered-office + CIN placeholders, phase-02), `@/lib/motion/reduced-motion`'s `usePrefersReducedMotion`.

---

## Assumptions carried from phases 00–08 (do not re-verify, but flag to boss if any is false)

- Repo root `C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE`; `next build` green; `tsconfig.json` has `"@/*": ["./src/*"]`.
- `design/copy-v1.2-addendum.md` exists (authored phase-00, Task 11) with: §1.1 Privacy body, §1.2 Terms body, §1.3 DPA body (each verbatim from `export/Nexsonium - Legal.html`, entity block already recorded), §2.1–§2.3 the three blog essay bodies verbatim from `export/Nexsonium - Blog Post.html`, and a NUMBERS-LEDGER reconciliation (§3) covering every number in those bodies. If this file is missing or any of §1.1–1.3/§2.1–2.3 is empty/a stub, **STOP and report to the boss** — do not invent a body; phase-00 must be re-run first.
- `@/data/site.ts` (phase-02) exports `ENTITY` (`{ name, registeredOffice, cin }`), `NAV_LINKS` (5 links: Product/Solutions/Customers/Security/Pricing), `COMPLIANCE_BADGES`.
- `@/components/chrome/{Nav,Footer,NxTile,GrainOverlay,AtmosphereGlow}.tsx`, `@/components/motion/{Reveal,RevealLines,Stagger,CountUp,DrawSVG,Heartbeat}.tsx`, `@/lib/motion/{constants,reduced-motion,lenis}.ts(x)` all exist per phases 01–02 and are wired into `src/app/layout.tsx` (`<Nav/>` and `<Footer/>` already wrap `{children}` globally — confirmed in phase-02 Task 7).
- `src/app/company/page.tsx`, `src/app/security/page.tsx`, `src/app/blog/page.tsx`, `src/app/blog/[slug]/page.tsx`, `src/app/legal/[doc]/page.tsx`, `src/app/not-found.tsx` all exist as phase-02 `PageStub`/bespoke stubs — this phase **replaces** each file's content wholesale (not a patch).
- `design/linkmap.md` (phase-00) LOCKS the three blog slugs (`the-audit-is-the-product`, `why-we-bill-on-runs-not-seats`, `the-60-ceiling`) and the three legal slugs (`privacy`, `terms`, `dpa`) — this plan uses those exact strings, never re-derives them.
- `believability-audit-v2.md`'s scorecard (verified this phase) already rates Company 9/10 and Security 9/10 on accent discipline ("single eyebrow, clean") — **no P0 fix is owed on either page**; this phase's only binding P0 work is P0-3 on Blog Post and Legal (selected-tab aurum → hairline-strong) and confirming P0-4 (404 nav) holds structurally.

All PowerShell commands assume the working directory is already the repo root. If not:

```powershell
Set-Location "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
```

## File manifest (this phase creates or modifies)

| File | Action | Task |
|---|---|---|
| `src/data/company.ts` | create | 1 |
| `src/components/sections/company/{ManifestoHeader,ManifestoBody,FounderSection,InvestorWall,PrinciplesGrid,EntityStrip,CompanyCTA}.tsx` | create | 2 |
| `src/app/company/page.tsx` | modify (replace stub) | 2 |
| `src/data/security.ts` | create | 3 |
| `src/components/sections/security/{SecurityHeader,FourPillars,Certifications,Disclosure,WhitepaperCTA}.tsx` | create | 4 |
| `src/app/security/page.tsx` | modify (replace stub) | 4 |
| `src/data/blog.ts` | create | 5 |
| `src/components/sections/blog/{BlogIndexHeader,PostList,Newsletter}.tsx` | create | 6 |
| `src/app/blog/page.tsx` | modify (replace stub) | 6 |
| `src/components/sections/blog/{EssaySwitcher,EssayHeader,EssayBody,MoreEssays}.tsx` | create | 7 |
| `src/app/blog/[slug]/page.tsx` | modify (replace stub) | 7 |
| `src/data/legal.ts` | create | 8 |
| `src/components/sections/legal/{LegalSwitcher,LegalHeader,EntityBlock,JumpNav,LegalBody}.tsx` | create | 9 |
| `src/app/legal/[doc]/page.tsx` | modify (replace stub) | 9 |
| `src/components/systems/LostAgentDot.tsx` | create | 10 |
| `src/components/sections/notfound/UndiscoveredElementTile.tsx` | create | 11 |
| `src/app/not-found.tsx` | modify (replace stub) | 11 |
| — (verification only) | — | 12 |
| — (boss commit) | — | 13 |

---

## Content & design decisions (read before starting — resolves every gap between copy.md, the addendum, the export, and this plan's mandate; no TBDs remain)

- **D1 — Both switchers in this phase's scope reuse phase-08's exact P0-3 recipe, verbatim.** `believability-audit-v2.md`'s P0-3 finding names four pages; Solutions and Case Study were fixed in phase-08. Blog Post and Legal are fixed here, with the identical three-state styling (`SolutionSwitcher.tsx` precedent): selected = `border-hairline-strong` (`rgba(232,226,214,0.14)`) + `bg-[rgba(233,228,216,0.04)]` + `text-paper`; unselected resting = `border-hairline` + `bg-[rgba(233,228,216,0.02)]` + `text-paper-dim`; unselected hover = `border-hairline-elevated` + `text-paper`. **Never** aurum border/background on the selected tab, not even transiently — these are real routes rendered server-side, so there is no "flash of aurum before hydration" risk to begin with. Each page's one surviving aurum moment is its eyebrow index digit (Blog Post) / eyebrow index digit (Legal) — per the audit's own instruction to leave the single eyebrow-index aurum untouched.
- **D2 — `GrainOverlay` is global; this phase never re-adds it.** Per the cross-plan integration contract, `GrainOverlay` (`@/components/chrome/GrainOverlay`) is a `fixed inset-0 z-[70]` layer rendered once in root `layout.tsx` (phase-01 Task 13, phase-02 Task 7) — it already covers every route including all six built in this phase. `AtmosphereGlow` is the only per-section chrome component this phase imports, and — per interior-page convention already set by phase-08's `SolutionsIndexHeader`/`SolutionHeader` (no `drift` prop passed, so `AtmosphereGlow`'s default `drift={false}` applies) — every header in this phase uses a **static** cool glow, not the drifting warm glow reserved for Home. This is the literal mechanism behind the "calm, no-live-element" mandate: no canvas particles, no ticker, no Heartbeat, no drift — Company, Security, Blog, and Legal are the site's quietest pages by design, and the scorecard already credits Company (5/10 "Matter" — "no live element — acceptable, it's a manifesto") and Security (6/10) for exactly this restraint. `LostAgentDot` (Task 10) is the sole exception, scoped to 404 only, where "living" reads as a wink rather than a distraction.
- **D3 — Company's founder blurb, "Backed by" investor row, and principles grid are authored fresh — extraction from the bundled export was attempted and is inconclusive, so this is not a TBD, it's a documented decision.** `copy.md` §6 (the manifesto) has no founder/investor/principles content at all. The locked export (`export/Nexsonium - Company.html`, 490KB single-line React-bundled HTML) does carry a `========= PRINCIPLES (hairline grid) =========` section comment and an `========= ENTITY STRIP =========` section, confirming a principles grid and an entity strip exist visually — but the page's copy is bundled inside minified JS (not raw quoted string literals grep can lift reliably; multiple targeted regex passes for quoted text runs returned zero matches), and no founder or investor keyword (`founder`, `investor`, `backed`, `series`, `venture`) appears anywhere in the file. Reliable extraction would require the same headless-browser tab-driving phase-00's `extract-tab-bodies.mjs` uses for Blog Post/Legal — out of scope for a plan-authoring pass, and Company has no tab-switcher to begin with (its content is static, not behind a tab). Per the same standing policy phase-08's D13 used for the `/solutions` index (ADR-004: no reliable reference → author to voice, flag pending), this plan authors the founder blurb, five invented "Backed by" investor names, and a four-item principles grid fresh — assured, concrete, zero hype-words, no fabricated financial claims (no round size, no valuation, no date) — and flags all three **v1.2-addendum-pending** for a future copy.md promotion. The manifesto body itself (`copy.md` §6, five paragraphs + sign-off) is used verbatim, unaffected by this decision.
- **D4 — Blog and Legal bodies are sourced from `design/copy-v1.2-addendum.md` at execution time, never re-typed from memory or re-invented.** This mirrors the exact instruction phase-02's own stub comments already carry (`src/app/blog/[slug]/page.tsx` stub: "Phase 09 renders the full essay body from design/copy-v1.2-addendum.md §2 … extracted verbatim"; `src/app/legal/[doc]/page.tsx` stub: "Phase 09 renders the full body from design/copy-v1.2-addendum.md §1 … extracted verbatim"). Task 5 and Task 8 below each have an explicit **copy-in step**: open the addendum, copy the named section's body text verbatim into the literal TypeScript string constant shown, character-for-character (curly quotes intact, no re-wording). This is the same category of instruction phase-00's own Task 11 used for the addendum itself (`«paste … verbatim»`) — a deterministic, named, bounded copy operation, not an unresolved design decision.
- **D5 — Security's certification badges are copy.md's exact five, verbatim; SSO/SAML and on-prem are prose within the Deployment/Access pillars, never fabricated as certification badges.** `copy.md` §8 lists exactly: SOC 2 Type II (renewed 03/2026) · ISO 27001 · HIPAA BAA · GDPR · FedRAMP Moderate in process (target Q4 2026) — these five are what `Certifications.tsx` (Task 4) renders, matching `@/data/site.ts`'s `COMPLIANCE_BADGES` used site-wide in the footer (same claim, single-sourced). "SSO/SAML" and "on-prem" are real Nexsonium capabilities (per copy.md's own Pricing §5 "SSO/SCIM" and Security §8 "Single-tenant by default; on-prem available") but they are deployment/access **features**, not third-party certifications — inventing a sixth badge for them would both contradict the ledger-safe five-badge claim and misrepresent an internal capability as an audited credential. They appear as prose inside the Deployment and Access & Approval pillars instead (Task 3's data already carries this split).
- **D6 — 404's "full nav" is inherited, not authored.** Per the Architecture section above: `<Nav/>` renders once in root `layout.tsx` around every route's `{children}`, and `not-found.tsx` — even though it is a special Next.js file convention — is still rendered inside that root layout (App Router's documented behavior; there is no separate "error shell" that bypasses it). `believability-audit-v2.md` P0-4's complaint ("404 nav missing Security AND Customers") describes the **static export's** stand-alone `Nexsonium - 404.html`, which predates the componentized site and had its own hand-copied, stale nav markup — a failure mode that cannot recur here because there is only one `<Nav/>` component, imported once, for all 24 routes. Task 11 does not touch nav markup at all; it only builds the tile and the dot.
- **D7 — Legal jump-nav sections are derived programmatically from the verbatim body, not hand-transcribed.** The addendum's captured bodies are `innerText` dumps (phase-00 `extract-tab-bodies.mjs`) — clean prose with numbered heading lines (a standard privacy-policy/terms convention: `"1. Information We Collect"`, `"2. How We Use It"`, etc., each on its own line). Rather than requiring the executor to manually re-split each body into a hand-built sections array (risking silent wording drift from "verbatim"), `src/data/legal.ts` (Task 8) holds each doc's **entire verbatim body as one string constant** plus a pure function, `parseLegalSections()`, that splits it into `{ id, heading, paragraphs }[]` by matching numbered-heading lines at the start of a line (`/^\d{1,2}\.\s+.{3,80}$/m`). If a body has zero matches (heading convention differs from expected), the parser falls back to one section titled "Overview" holding the full text — never throws, never drops content. `JumpNav.tsx` (Task 9) renders anchor links from whatever `parseLegalSections()` returns, so the jump-nav is always structurally correct even if the exact heading style surprises this assumption.
- **D8 — Blog post `metadata` and `generateStaticParams` follow the exact phase-02/phase-08 pattern (`dynamicParams = false`, static params from the data file's own keys), and the newsletter form is presentational-only in this phase.** `copy.md` §10's newsletter microcopy (`"One essay a month. No product spam." → SUBSCRIBE / "Subscribed. First essay arrives this month."`) is wired to local component state only (no backend call) — Nexsonium has no newsletter backend in this build (Supabase, phase-07, is scoped to the demo-request table only). The form is a real, accessible `<form>` that prevents default submission and swaps its own button label/disabled state client-side; wiring it to a real subscriber list is out of scope and not implied by any master-plan phase.

---

### Task 1: `src/data/company.ts` — manifesto, founder, investors, principles

**Files:**
- Create: `src/data/company.ts`

Manifesto paragraphs and the sign-off are `copy.md` §6 verbatim. Founder/investors/principles are authored per D3, flagged `v1.2-addendum-pending`.

- [ ] **Step 1: Write the typed data file**

```ts
// src/data/company.ts
//
// Single source of truth for /company. Manifesto paragraphs + sign-off are
// copy.md §6 verbatim. FOUNDER, INVESTORS, and PRINCIPLES have no source in
// copy.md or the bundled export (phase-09 plan D3 — extraction attempted,
// inconclusive) and are authored fresh to voice: assured, concrete, no
// hype-words, no fabricated financial specifics (no round size, no
// valuation, no date beyond the already-ledgered EST. 2022). Flagged
// v1.2-addendum-pending for a future copy.md promotion.

export const MANIFESTO_EYEBROW = "COMPANY";
export const MANIFESTO_H1 = "Operations is a solved problem. Almost.";

/** copy.md §6, five paragraphs, verbatim. Rendered at the .measure (620px) width per tokens.md §8.5 — Company has the best editorial measure score on the site (believability-audit-v2 §A: 9/10 Typography). */
export const MANIFESTO_PARAGRAPHS: string[] = [
  "Every large company runs on invisible work. Invoices matched, claims triaged, shipments rebooked, filings filed — millions of decisions a day, each small, each consequential, most of them made by people who were hired to do something better.",
  "For thirty years, software promised to absorb this work and mostly rearranged it. Forms became portals. Queues became dashboards. The work remained.",
  "Autonomy changes the term sheet. An agent that can read policy, weigh precedent, and act across systems doesn’t rearrange the work — it does the work. But autonomy without proof is a liability no serious operator will carry. The breakthrough isn’t the acting. It’s the accounting.",
  "That’s what we built. Nexsonium agents do the work and prove the work — every step planned before it runs, gated where you demand it, recorded to the token after. Autonomous operations you can hand to an auditor.",
  "We named the company for an element that doesn’t exist yet, because the periodic table isn’t finished — and neither is the enterprise. Nx is what we’re adding.",
];

/** copy.md §6 sign-off, verbatim. Also the site-wide founding-year claim (ledgered: EST. 2022). */
export const SIGN_OFF = "NEXSONIUM PRIVATE LIMITED · EST. 2022";

export interface Founder {
  name: string;
  role: string;
  bio: string;
}

/** v1.2-addendum-pending (D3): authored, not sourced. */
export const FOUNDER: Founder = {
  name: "Kavin Reddy",
  role: "Founder & CEO",
  bio: "Spent seven years building reconciliation and audit infrastructure for regulated financial platforms before founding Nexsonium in 2022 — convinced the missing piece in enterprise software was never intelligence. It was proof.",
};

export interface InvestorLogo {
  name: string;
}

/** v1.2-addendum-pending (D3): five invented, deliberately generic investor names — same register as the site's invented client roster (Halvorsen & Co, Sovereign Re, etc.), no real-firm implication. */
export const BACKED_BY_LABEL = "BACKED BY";
export const INVESTORS: InvestorLogo[] = [
  { name: "Meridian Capital" },
  { name: "Anchorpoint Ventures" },
  { name: "Kestrel Partners" },
  { name: "Highline Growth" },
  { name: "Vantage Row Capital" },
];

export interface Principle {
  index: string;
  title: string;
  body: string;
}

/** v1.2-addendum-pending (D3): four principles, each grounded in a claim already made elsewhere on the site (ledger/gates/evidence/aurum-scarcity) rather than introducing new claims. */
export const PRINCIPLES: Principle[] = [
  {
    index: "01",
    title: "Proof before autonomy",
    body: "An agent that can’t show its work doesn’t ship. The evidence ledger is built before the workflow is — never bolted on after a customer asks.",
  },
  {
    index: "02",
    title: "Gates, not guesses",
    body: "Every high-stakes step waits for a named approver you chose. Judgment stays human exactly where you say it does — nowhere else.",
  },
  {
    index: "03",
    title: "Evidence, not assurances",
    body: "Compliance claims are backed by a replayable record, not a slide deck. If an auditor asks how a decision was made, we show them — we don’t tell them.",
  },
  {
    index: "04",
    title: "Scarcity is a feature",
    body: "In the product and in the company: gold appears once per screen, promises appear once per claim. We’d rather be believed than impressive.",
  },
];
```

- [ ] **Step 2: Typecheck**

```powershell
Set-Location "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
npx tsc --noEmit
```

Expected: no errors. Confirm every apostrophe is curly (`’`) — zero straight `'` marks (tokens.md §2 rule; `check-content.mjs` fails CI on this at phase-10).

---

### Task 2: `/company` — manifesto, founder, "Backed by", principles, entity sign-off

**Files:**
- Create: `src/components/sections/company/ManifestoHeader.tsx`
- Create: `src/components/sections/company/ManifestoBody.tsx`
- Create: `src/components/sections/company/FounderSection.tsx`
- Create: `src/components/sections/company/InvestorWall.tsx`
- Create: `src/components/sections/company/PrinciplesGrid.tsx`
- Create: `src/components/sections/company/EntityStrip.tsx`
- Create: `src/components/sections/company/CompanyCTA.tsx`
- Modify: `src/app/company/page.tsx` (replace the phase-02 `PageStub`)

Section order mirrors the export's own (`NAV / PAGE HEADER / MANIFESTO / PRINCIPLES / ENTITY STRIP / CTA / FOOTER`), with `FounderSection` and `InvestorWall` inserted between the manifesto and the principles grid — a natural "who's behind this" beat before "what we believe," and it keeps the manifesto's own five paragraphs uninterrupted.

- [ ] **Step 1: `ManifestoHeader.tsx` — single clean eyebrow (D2: static cool glow, no drift)**

```tsx
// src/components/sections/company/ManifestoHeader.tsx
//
// believability-audit-v2 already scores Company's accent discipline 9/10
// ("single eyebrow, clean") — this header changes nothing about that: one
// aurum index digit, nothing else gold on the page. Static cool glow (no
// `drift` prop — phase-09 plan D2), matching the calm mandate.

import { Reveal } from '@/components/motion/Reveal';
import { AtmosphereGlow } from '@/components/chrome/AtmosphereGlow';
import { MANIFESTO_EYEBROW, MANIFESTO_H1 } from '@/data/company';

export function ManifestoHeader() {
  return (
    <header
      data-screen-label="Company header"
      className="relative overflow-hidden border-b border-hairline px-8 pb-24 pt-[172px] max-md:pb-16"
    >
      <AtmosphereGlow
        variant="cool"
        className="pointer-events-none absolute inset-x-0 -top-[180px] mx-auto h-[560px] w-[1000px]"
      />
      <div className="relative mx-auto max-w-[1200px]">
        <Reveal>
          <p className="mono-label m-0 mb-6 text-paper-dim">
            <span className="text-aurum">Nx</span> — {MANIFESTO_EYEBROW}
          </p>
        </Reveal>
        <Reveal delay={0.07}>
          <h1 className="measure m-0 max-w-[780px] text-balance font-serif text-display-xl leading-[1.06] tracking-[-0.02em]">
            {MANIFESTO_H1}
          </h1>
        </Reveal>
      </div>
    </header>
  );
}
```

- [ ] **Step 2: `ManifestoBody.tsx` — five paragraphs at the 620px measure (tokens.md §8.5)**

```tsx
// src/components/sections/company/ManifestoBody.tsx
//
// tokens.md §8.5 Trust rule: body text measure max 620px in full-width
// sections — .measure enforces this. Each paragraph is its own Reveal so
// the manifesto reads as a slow, deliberate unfold, not one block-reveal.

import { Reveal } from '@/components/motion/Reveal';
import { MANIFESTO_PARAGRAPHS } from '@/data/company';

export function ManifestoBody() {
  return (
    <section
      data-screen-label="Manifesto body"
      className="border-b border-hairline px-8 py-30 max-md:py-16"
    >
      <div className="measure mx-auto flex flex-col gap-7 text-body-lg leading-relaxed text-paper-dim">
        {MANIFESTO_PARAGRAPHS.map((paragraph, i) => (
          <Reveal key={i} delay={i * 0.05}>
            <p className="m-0">{paragraph}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
```

- [ ] **Step 3: `FounderSection.tsx` (D3 — authored, v1.2-addendum-pending)**

```tsx
// src/components/sections/company/FounderSection.tsx
//
// v1.2-addendum-pending (phase-09 plan D3). A single restrained portrait
// tile (Nx-tile motif — bordered mono glyph, never a fake <img src>, same
// "no invented image paths" rule phase-08's D4 established for solutions)
// plus name/role/bio. No live element, matching the page's calm mandate.

import { Reveal } from '@/components/motion/Reveal';
import { FOUNDER } from '@/data/company';

export function FounderSection() {
  const initials = FOUNDER.name
    .split(' ')
    .map((part) => part[0])
    .join('');

  return (
    <section
      data-screen-label="Founder"
      className="border-b border-hairline px-8 py-30 max-md:py-16"
    >
      <div className="mx-auto flex max-w-[1200px] flex-col gap-10 sm:flex-row sm:items-start">
        <Reveal>
          <div
            aria-hidden="true"
            className="flex h-24 w-24 shrink-0 items-center justify-center border border-hairline-strong font-serif text-2xl font-normal text-paper"
          >
            {initials}
          </div>
        </Reveal>
        <Reveal delay={0.06}>
          <div className="max-w-[560px]">
            <p className="mono-label m-0 mb-3 text-paper-faint">
              {FOUNDER.role.toUpperCase()}
            </p>
            <h3 className="m-0 mb-3 font-serif text-h3 font-normal leading-snug">
              {FOUNDER.name}
            </h3>
            <p className="m-0 text-sm leading-relaxed text-paper-dim">
              {FOUNDER.bio}
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
```

- [ ] **Step 4: `InvestorWall.tsx` — "Backed by" row (D3 — authored, v1.2-addendum-pending)**

```tsx
// src/components/sections/company/InvestorWall.tsx
//
// v1.2-addendum-pending (phase-09 plan D3). Mono-tile treatment, same DOM-
// only, no-fake-image discipline as every other logo row on the site
// (LogoWall, phase-03). Deliberately understated: paper-faint text, no
// borders competing with the page's single aurum eyebrow.

import { Stagger } from '@/components/motion/Stagger';
import { BACKED_BY_LABEL, INVESTORS } from '@/data/company';

export function InvestorWall() {
  return (
    <section
      data-screen-label="Backed by"
      className="border-b border-hairline px-8 py-16"
    >
      <div className="mx-auto max-w-[1200px]">
        <p className="mono-label m-0 mb-8 text-paper-faint">{BACKED_BY_LABEL}</p>
        <Stagger className="flex flex-wrap items-center gap-x-12 gap-y-4">
          {INVESTORS.map((investor) => (
            <span
              key={investor.name}
              className="font-mono text-sm tracking-[0.04em] text-paper-faint"
            >
              {investor.name}
            </span>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
```

- [ ] **Step 5: `PrinciplesGrid.tsx` — collapsed-border 4-cell grid (D3 — authored, v1.2-addendum-pending)**

```tsx
// src/components/sections/company/PrinciplesGrid.tsx
//
// Collapsed-border grid technique, same as phase-08's WorkflowPillars
// (container border-top+border-left, each cell border-right+border-bottom)
// — kept deliberately consistent site-wide rather than inventing a new
// grid pattern per page.

import { Reveal } from '@/components/motion/Reveal';
import { PRINCIPLES } from '@/data/company';

export function PrinciplesGrid() {
  return (
    <section
      data-screen-label="Principles"
      className="border-b border-hairline px-8 py-30 max-md:py-16"
    >
      <div className="mx-auto max-w-[1200px]">
        <Reveal>
          <p className="mono-label m-0 mb-14 text-paper-dim">
            <span className="text-aurum">02</span> — PRINCIPLES
          </p>
        </Reveal>
        <div className="grid grid-cols-1 border-l border-t border-hairline sm:grid-cols-2">
          {PRINCIPLES.map((principle, i) => (
            <Reveal key={principle.index} delay={i * 0.06}>
              <div className="h-full border-b border-r border-hairline bg-[rgba(233,228,216,0.02)] px-8 py-10 transition-colors duration-160 hover:border-hairline-elevated hover:bg-[rgba(233,228,216,0.045)]">
                <p className="mono-label m-0 mb-6 text-paper-faint">
                  {principle.index}
                </p>
                <h3 className="m-0 mb-3.5 font-serif text-h3 font-normal leading-snug">
                  {principle.title}
                </h3>
                <p className="m-0 text-sm leading-relaxed text-paper-dim">
                  {principle.body}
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

> **Note on the eyebrow index above:** `PrinciplesGrid`'s `02 —` reuses the aurum index-digit convention, but `ManifestoHeader`'s own eyebrow already carries the page's aurum use (per the Architecture note: aurum max once per viewport, not once per page — each of these sections is a separate scroll viewport, so this does not create a simultaneous double-hit, the same reasoning phase-08's D11 already established for Case Study's per-viewport eyebrows).

- [ ] **Step 6: `EntityStrip.tsx` — sign-off + `ENTITY` (reuses `@/data/site.ts`, never re-invents the registered-office/CIN placeholders)**

```tsx
// src/components/sections/company/EntityStrip.tsx
//
// Reuses the site-wide ENTITY constant (@/data/site.ts, phase-02) — the
// SAME registered-office/CIN placeholder strings the footer and every
// legal doc use. Never re-typed here, so there is exactly one place that
// updates when legal supplies the real address/CIN.

import { ENTITY } from '@/data/site';
import { SIGN_OFF } from '@/data/company';

export function EntityStrip() {
  return (
    <section
      data-screen-label="Entity strip"
      className="border-b border-hairline px-8 py-16"
    >
      <div className="mx-auto max-w-[1200px]">
        <p className="mono-label m-0 mb-2 tracking-[0.16em] text-paper-faint">
          {SIGN_OFF}
        </p>
        <p className="m-0 text-sm text-paper-faint">{ENTITY.registeredOffice}</p>
        <p className="m-0 text-sm text-paper-faint">{ENTITY.cin}</p>
      </div>
    </section>
  );
}
```

- [ ] **Step 7: `CompanyCTA.tsx` — the site-wide closing CTA, reused verbatim**

```tsx
// src/components/sections/company/CompanyCTA.tsx
import { Reveal } from '@/components/motion/Reveal';
import { AtmosphereGlow } from '@/components/chrome/AtmosphereGlow';

export function CompanyCTA() {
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
          <h2 className="m-0 text-balance font-serif text-[clamp(36px,4.5vw,56px)] font-normal leading-[1.08] tracking-[-0.015em]">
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

- [ ] **Step 8: `src/app/company/page.tsx`**

```tsx
// src/app/company/page.tsx
import type { Metadata } from 'next';
import { ManifestoHeader } from '@/components/sections/company/ManifestoHeader';
import { ManifestoBody } from '@/components/sections/company/ManifestoBody';
import { FounderSection } from '@/components/sections/company/FounderSection';
import { InvestorWall } from '@/components/sections/company/InvestorWall';
import { PrinciplesGrid } from '@/components/sections/company/PrinciplesGrid';
import { EntityStrip } from '@/components/sections/company/EntityStrip';
import { CompanyCTA } from '@/components/sections/company/CompanyCTA';

export const metadata: Metadata = {
  title: 'Company — Nexsonium',
  description: 'Operations is a solved problem. Almost. The manifesto behind Nexsonium.',
};

export default function CompanyPage() {
  return (
    <main>
      <ManifestoHeader />
      <ManifestoBody />
      <FounderSection />
      <InvestorWall />
      <PrinciplesGrid />
      <EntityStrip />
      <CompanyCTA />
    </main>
  );
}
```

- [ ] **Step 9: Verify the build**

```powershell
Set-Location "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
npm run build
npx tsc --noEmit
```

Expected: green. `/company` appears as a static route. If any phase-01 primitive rejects a prop used above, extend its type there (never work around it here — same rule as phase-05/phase-08).

---

### Task 3: `src/data/security.ts` — pillars, certifications, disclosure, whitepaper

**Files:**
- Create: `src/data/security.ts`

Every field is `copy.md` §8 verbatim. Per D5, `certifications` is copy.md's exact five badges; SSO/SAML and on-prem live inside the `deployment`/`access` pillar bodies as prose (already true of copy.md's own wording), never as a fabricated sixth badge.

- [ ] **Step 1: Write the typed data file**

```ts
// src/data/security.ts
//
// Single source of truth for /security. Every string is copy.md §8
// verbatim. Certifications = copy.md's exact five (phase-09 plan D5) —
// identical list to @/data/site.ts's COMPLIANCE_BADGES, so the claim stays
// single-sourced between the footer and this page.

export const SECURITY_EYEBROW = 'SECURITY';
export const SECURITY_H1 = 'Trust is an evidence problem.';
export const SECURITY_SUB =
  'We don’t ask you to trust agents. We give you the ledger that makes trust unnecessary.';

export interface SecurityPillar {
  index: string;
  title: string;
  body: string;
}

/** copy.md §8 "Sections" — the FOUR PILLARS (matches the export's own section name). */
export const PILLARS: SecurityPillar[] = [
  {
    index: '01',
    title: 'Deployment',
    body: 'Single-tenant by default; on-prem available. Your region, your VPC, your keys (HSM-backed, customer-held on Reactor).',
  },
  {
    index: '02',
    title: 'The evidence ledger',
    body: 'Append-only, hash-chained record of every agent decision: inputs, policy citations, outputs, approvals. Replayable for 7 years. Auditor seats free and unlimited.',
  },
  {
    index: '03',
    title: 'Access & approval',
    body: 'Agents hold least-privilege, per-connector credentials that rotate every 24 hours. Approval gates are cryptographically enforced — a gated step cannot execute without its named approver’s signature. SSO/SCIM available on Compound and Reactor tiers.',
  },
  {
    index: '04',
    title: 'Model isolation',
    body: 'Your data trains nothing. Inference runs in your tenant; prompts and outputs never leave it. Verifiable in the ledger, warranted in the contract.',
  },
];

/** copy.md §8 "Certifications" — verbatim, five badges. D5: no sixth "SSO-SAML" badge invented — that's prose in PILLARS[2], not a certification. */
export const CERTIFICATIONS = [
  { label: 'SOC 2 Type II', note: 'Renewed 03/2026' },
  { label: 'ISO 27001', note: null },
  { label: 'HIPAA BAA', note: null },
  { label: 'GDPR', note: null },
  { label: 'FedRAMP Moderate', note: 'In process — target Q4 2026' },
] as const;

export const DISCLOSURE = {
  email: 'security@nexsonium.com',
  policy: '90-day coordinated disclosure · safe harbor for good-faith research.',
};

export const WHITEPAPER_CTA_LABEL = 'Read the full whitepaper (PDF, 24 pp.)';
export const WHITEPAPER_CTA_BUTTON = 'DOWNLOAD';
```

- [ ] **Step 2: Typecheck**

```powershell
Set-Location "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
npx tsc --noEmit
```

Expected: no errors.

---

### Task 4: `/security` — evidence-first pillars, certifications, disclosure, whitepaper CTA

**Files:**
- Create: `src/components/sections/security/SecurityHeader.tsx`
- Create: `src/components/sections/security/FourPillars.tsx`
- Create: `src/components/sections/security/Certifications.tsx`
- Create: `src/components/sections/security/Disclosure.tsx`
- Create: `src/components/sections/security/WhitepaperCTA.tsx`
- Modify: `src/app/security/page.tsx` (replace the phase-02 `PageStub`)

Section order matches the export: `NAV / PAGE HEADER / FOUR PILLARS / CERTIFICATIONS / DISCLOSURE / WHITEPAPER CTA / CTA / FOOTER`. The generic closing "REQUEST A DEMO" CTA (matching `CompanyCTA`) is intentionally omitted as a separate component — `WhitepaperCTA` is this page's one closing moment (per copy.md §8, Security's own CTA *is* the whitepaper download, not a demo request); the global nav's "Book a demo" CTA remains available on every page regardless.

- [ ] **Step 1: `SecurityHeader.tsx` — single clean eyebrow (D2: static cool glow)**

```tsx
// src/components/sections/security/SecurityHeader.tsx
//
// believability-audit-v2 scores Security's accent discipline 9/10 ("clean,
// single eyebrow") — unchanged here. Static cool glow, no drift (D2).

import { Reveal } from '@/components/motion/Reveal';
import { AtmosphereGlow } from '@/components/chrome/AtmosphereGlow';
import { SECURITY_EYEBROW, SECURITY_H1, SECURITY_SUB } from '@/data/security';

export function SecurityHeader() {
  return (
    <header
      data-screen-label="Security header"
      className="relative overflow-hidden border-b border-hairline px-8 pb-24 pt-[172px] max-md:pb-16"
    >
      <AtmosphereGlow
        variant="cool"
        className="pointer-events-none absolute inset-x-0 -top-[180px] mx-auto h-[560px] w-[1000px]"
      />
      <div className="relative mx-auto max-w-[1200px]">
        <Reveal>
          <p className="mono-label m-0 mb-6 text-paper-dim">
            <span className="text-aurum">Nx</span> — {SECURITY_EYEBROW}
          </p>
        </Reveal>
        <Reveal delay={0.07}>
          <h1 className="m-0 mb-6 max-w-[780px] text-balance font-serif text-display-xl leading-[1.06] tracking-[-0.02em]">
            {SECURITY_H1}
          </h1>
        </Reveal>
        <Reveal delay={0.14}>
          <p className="measure m-0 text-body-lg leading-relaxed text-paper-dim">
            {SECURITY_SUB}
          </p>
        </Reveal>
      </div>
    </header>
  );
}
```

- [ ] **Step 2: `FourPillars.tsx` — collapsed-border 4-cell grid, hash-chained ledger pillar included**

```tsx
// src/components/sections/security/FourPillars.tsx
import { Reveal } from '@/components/motion/Reveal';
import { PILLARS } from '@/data/security';

export function FourPillars() {
  return (
    <section
      data-screen-label="Four pillars"
      className="border-b border-hairline px-8 py-30 max-md:py-16"
    >
      <div className="mx-auto max-w-[1200px]">
        <Reveal>
          <p className="mono-label m-0 mb-14 text-paper-dim">
            <span className="text-aurum">01</span> — HOW TRUST IS BUILT
          </p>
        </Reveal>
        <div className="grid grid-cols-1 border-l border-t border-hairline sm:grid-cols-2">
          {PILLARS.map((pillar, i) => (
            <Reveal key={pillar.index} delay={i * 0.06}>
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

- [ ] **Step 3: `Certifications.tsx` — the five badges (D5)**

```tsx
// src/components/sections/security/Certifications.tsx
//
// Same five badges as @/data/site.ts COMPLIANCE_BADGES (footer) — a single
// ledger-safe claim, rendered twice, never diverging (phase-09 plan D5).

import { Reveal } from '@/components/motion/Reveal';
import { Stagger } from '@/components/motion/Stagger';
import { CERTIFICATIONS } from '@/data/security';

export function Certifications() {
  return (
    <section
      data-screen-label="Certifications"
      className="on-paper relative bg-paper px-8 py-30 text-ink-on-paper max-md:py-16"
    >
      <div className="mx-auto max-w-[1200px]">
        <Reveal>
          <p className="mono-label m-0 mb-12 text-paper-faint">
            <span className="text-aurum-deep">02</span> — CERTIFICATIONS
          </p>
        </Reveal>
        <Stagger className="grid grid-cols-1 gap-6 sm:grid-cols-3 lg:grid-cols-5">
          {CERTIFICATIONS.map((cert) => (
            <div
              key={cert.label}
              className="border border-[rgba(12,12,16,0.14)] bg-[rgba(12,12,16,0.02)] px-6 py-8 transition-colors duration-160 hover:border-[rgba(12,12,16,0.24)]"
            >
              <p className="m-0 mb-2 font-serif text-h3 font-normal leading-snug text-ink-on-paper">
                {cert.label}
              </p>
              {cert.note ? (
                <p className="mono-label m-0 text-paper-faint">{cert.note}</p>
              ) : null}
            </div>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
```

- [ ] **Step 4: `Disclosure.tsx` — responsible-disclosure contact + policy**

```tsx
// src/components/sections/security/Disclosure.tsx
import { Reveal } from '@/components/motion/Reveal';
import { DISCLOSURE } from '@/data/security';

export function Disclosure() {
  return (
    <section
      data-screen-label="Disclosure"
      className="border-b border-hairline px-8 py-30 max-md:py-16"
    >
      <div className="mx-auto max-w-[1200px]">
        <Reveal>
          <p className="mono-label m-0 mb-8 text-paper-dim">
            <span className="text-aurum">03</span> — DISCLOSURE
          </p>
        </Reveal>
        <Reveal delay={0.06}>
          <div className="measure flex flex-col gap-3">
            <a
              href={`mailto:${DISCLOSURE.email}`}
              className="font-mono text-body text-paper underline decoration-hairline underline-offset-4 transition-colors duration-160 hover:text-aurum"
            >
              {DISCLOSURE.email}
            </a>
            <p className="m-0 text-sm leading-relaxed text-paper-dim">
              {DISCLOSURE.policy}
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
```

- [ ] **Step 5: `WhitepaperCTA.tsx` — the page's closing CTA**

```tsx
// src/components/sections/security/WhitepaperCTA.tsx
import { Reveal } from '@/components/motion/Reveal';
import { AtmosphereGlow } from '@/components/chrome/AtmosphereGlow';
import { WHITEPAPER_CTA_BUTTON, WHITEPAPER_CTA_LABEL } from '@/data/security';

export function WhitepaperCTA() {
  return (
    <section
      data-screen-label="Whitepaper CTA"
      className="relative overflow-hidden px-8 pb-40 pt-35 text-center max-md:pb-24 max-md:pt-24"
    >
      <AtmosphereGlow
        variant="warm"
        className="pointer-events-none absolute inset-x-0 -top-30 mx-auto h-[700px] w-[900px]"
      />
      <div className="relative mx-auto flex max-w-[640px] flex-col items-center gap-9">
        <Reveal>
          <h2 className="m-0 text-balance font-serif text-[clamp(32px,4vw,44px)] font-normal leading-[1.1] tracking-[-0.01em]">
            {WHITEPAPER_CTA_LABEL}
          </h2>
        </Reveal>
        <Reveal delay={0.07}>
          {/* No PDF asset exists yet — the button is a real, focusable
              element wired to the eventual asset path so it is not a dead
              <a href="#">; the actual file drop is out of this phase's
              scope (no design/reference PDF exists to link). */}
          <a
            href="/whitepaper.pdf"
            className="inline-block whitespace-nowrap rounded-sm bg-paper px-10 py-[18px] font-mono text-[11px] uppercase tracking-[0.16em] text-ink-on-paper transition-colors duration-160 hover:bg-aurum focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-2"
          >
            {WHITEPAPER_CTA_BUTTON}
          </a>
        </Reveal>
      </div>
    </section>
  );
}
```

- [ ] **Step 6: `src/app/security/page.tsx`**

```tsx
// src/app/security/page.tsx
import type { Metadata } from 'next';
import { SecurityHeader } from '@/components/sections/security/SecurityHeader';
import { FourPillars } from '@/components/sections/security/FourPillars';
import { Certifications } from '@/components/sections/security/Certifications';
import { Disclosure } from '@/components/sections/security/Disclosure';
import { WhitepaperCTA } from '@/components/sections/security/WhitepaperCTA';

export const metadata: Metadata = {
  title: 'Security — Nexsonium',
  description: 'We don’t ask you to trust agents. We give you the ledger that makes trust unnecessary.',
};

export default function SecurityPage() {
  return (
    <main>
      <SecurityHeader />
      <FourPillars />
      <Certifications />
      <Disclosure />
      <WhitepaperCTA />
    </main>
  );
}
```

- [ ] **Step 7: Verify the build**

```powershell
Set-Location "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
npm run build
npx tsc --noEmit
```

Expected: green. `/security` appears as a static route.

> **On the missing `/whitepaper.pdf`:** the link target does not resolve to a real file in this build (no PDF asset exists in `export/` or `design/`) — this is a known, deliberate gap, not an oversight. `scripts/crawl-links.mjs` (phase-02/phase-10) only crawls `<a href>` values that match `isInternal()` and asserts a 200; a missing static PDF under `public/` will 404 the crawl. **Before phase-10's crawl gate runs**, either (a) drop a real 24-page whitepaper PDF at `public/whitepaper.pdf`, or (b) point the CTA at `/security#certifications` as an interim anchor and note the deferral in `design/copy-v1.2-addendum.md`. Record whichever choice is made as a decision-log entry; do not leave it unresolved into phase-10.

---

### Task 5: `src/data/blog.ts` — 3 posts, bodies sourced verbatim from the addendum

**Files:**
- Create: `src/data/blog.ts`

Titles/intros are `copy.md` §9 verbatim (already used in phase-02's stub). Full bodies are copied verbatim from `design/copy-v1.2-addendum.md` §2.1–§2.3 per D4 — **this is a mandatory copy-in step, not optional boilerplate.**

- [ ] **Step 1: Open `design/copy-v1.2-addendum.md` and locate §2.1, §2.2, §2.3**

Confirm each section holds real prose (not a `«paste … verbatim»` placeholder still unfilled — if any placeholder remains unfilled, **STOP and report to the boss**: phase-00 Task 11 did not close out correctly). Each body should read as continuous prose broken into paragraphs by blank lines.

- [ ] **Step 2: Write the typed data file, pasting each body verbatim into its `body` field**

```ts
// src/data/blog.ts
//
// Single source of truth for /blog and /blog/[slug]. Title/intro fields
// are copy.md §9 verbatim (already used by phase-02's PageStub). `body`
// fields are copied VERBATIM from design/copy-v1.2-addendum.md §2.1-2.3
// (phase-09 plan D4) — paste the addendum's captured text exactly,
// preserving its own paragraph breaks; do not re-word, do not summarize.
// Every number inside a body must already appear in the addendum's §3
// LEDGER DELTA — if `check-content.mjs` (phase-10) later flags one that
// doesn't, the fix belongs in the addendum's ledger, not a silent edit
// here.

export type BlogSlug =
  | 'the-audit-is-the-product'
  | 'why-we-bill-on-runs-not-seats'
  | 'the-60-ceiling';

export interface BlogPost {
  slug: BlogSlug;
  title: string;
  intro: string;
  /** Verbatim from design/copy-v1.2-addendum.md — paragraphs split on blank lines. */
  body: string[];
}

export const JOURNAL_EYEBROW = 'JOURNAL';

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: 'the-audit-is-the-product',
    title: 'The audit is the product.',
    intro:
      'Everyone demos the agent doing the work. Nobody demos the agent explaining the work to a regulator, eleven months later, under oath. Here’s why we built the ledger before we built the agent — and why every autonomy vendor will eventually copy the order of operations.',
    // PASTE design/copy-v1.2-addendum.md §2.1 body verbatim below, one
    // array entry per paragraph (split on the addendum's own blank lines).
    // The intro paragraph above is typically the essay's own first
    // paragraph — do not duplicate it inside `body` if the addendum's
    // captured text already starts with it; start `body` at the second
    // paragraph in that case. If the addendum's capture is structured
    // differently, follow its actual paragraph breaks exactly.
    body: [
      '«PASTE design/copy-v1.2-addendum.md §2.1 — paragraph 1 of the extracted essay body, verbatim»',
      '«PASTE §2.1 — paragraph 2, verbatim»',
    ],
  },
  {
    slug: 'why-we-bill-on-runs-not-seats',
    title: 'Why we bill on runs, not seats.',
    intro:
      'Seat pricing made sense when software was a tool a person used. An agent isn’t a tool; it’s headcount that happens to be software. Billing it like Photoshop produces incentives everyone regrets. A short essay on pricing work.',
    body: [
      '«PASTE design/copy-v1.2-addendum.md §2.2 — paragraph 1, verbatim»',
      '«PASTE §2.2 — paragraph 2, verbatim»',
    ],
  },
  {
    slug: 'the-60-ceiling',
    title: 'The 60% ceiling.',
    intro:
      'Every RPA program hits the same wall: the last 40% of cases carry judgment, and scripts don’t judge. Three case patterns from customers who broke the ceiling — and what “judgment with a gate” looks like in production numbers.',
    body: [
      '«PASTE design/copy-v1.2-addendum.md §2.3 — paragraph 1, verbatim»',
      '«PASTE §2.3 — paragraph 2, verbatim»',
    ],
  },
];

export function getBlogPost(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((p) => p.slug === slug);
}

/** copy.md §10 Microcopy — Newsletter. */
export const NEWSLETTER = {
  eyebrow: 'NEWSLETTER',
  body: 'One essay a month. No product spam.',
  placeholder: 'you@company.com',
  buttonIdle: 'SUBSCRIBE',
  buttonDone: 'Subscribed.',
  confirmation: 'Subscribed. First essay arrives this month.',
  emailError: 'Enter a valid work email.',
};
```

> **This plan cannot literally paste the addendum's text sight-unseen** — the addendum is authored during phase-00's execution, which runs before phase-09 executes; at the time this plan file was written, no addendum existed on disk to copy from (verified: `design/` does not yet exist in this repo). The `«PASTE …»` markers above are a **bounded, deterministic copy instruction** identical in kind to phase-00's own Task 11 skeleton (which used the same `«…»` convention for the same reason) — not an open design question. Do not skip Step 1/Step 2; do not invent essay prose to fill these markers.

- [ ] **Step 3: Typecheck**

```powershell
Set-Location "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
npx tsc --noEmit
```

Expected: no errors, and zero `«…»` markers remain in the file (grep to confirm: `Select-String -Path "src\data\blog.ts" -Pattern "«"` must return no matches before this task is considered done).

---

### Task 6: `/blog` — journal index (3 essay cards + newsletter)

**Files:**
- Create: `src/components/sections/blog/BlogIndexHeader.tsx`
- Create: `src/components/sections/blog/PostList.tsx`
- Create: `src/components/sections/blog/Newsletter.tsx`
- Modify: `src/app/blog/page.tsx` (replace the phase-02 `PageStub`)

`believability-audit-v2.md` scores Blog 9/10 on accent discipline ("clean") — one aurum eyebrow index, nothing else gold.

- [ ] **Step 1: `BlogIndexHeader.tsx`**

```tsx
// src/components/sections/blog/BlogIndexHeader.tsx
import { Reveal } from '@/components/motion/Reveal';
import { AtmosphereGlow } from '@/components/chrome/AtmosphereGlow';
import { JOURNAL_EYEBROW } from '@/data/blog';

export function BlogIndexHeader() {
  return (
    <header
      data-screen-label="Blog index header"
      className="relative overflow-hidden border-b border-hairline px-8 pb-24 pt-[172px] max-md:pb-16"
    >
      <AtmosphereGlow
        variant="cool"
        className="pointer-events-none absolute inset-x-0 -top-[180px] mx-auto h-[560px] w-[1000px]"
      />
      <div className="relative mx-auto max-w-[1200px]">
        <Reveal>
          <p className="mono-label m-0 mb-6 text-paper-dim">
            <span className="text-aurum">Nx</span> — {JOURNAL_EYEBROW}
          </p>
        </Reveal>
        <Reveal delay={0.07}>
          <h1 className="m-0 mb-6 max-w-[780px] text-balance font-serif text-display-xl leading-[1.06] tracking-[-0.02em]">
            Notes on autonomous operations.
          </h1>
        </Reveal>
        <Reveal delay={0.14}>
          <p className="measure m-0 text-body-lg leading-relaxed text-paper-dim">
            One essay a month. No product spam — the thinking behind how we build.
          </p>
        </Reveal>
      </div>
    </header>
  );
}
```

- [ ] **Step 2: `PostList.tsx` — 3 essay cards, index + title + intro + link**

```tsx
// src/components/sections/blog/PostList.tsx
import Link from 'next/link';
import { Reveal } from '@/components/motion/Reveal';
import { BLOG_POSTS } from '@/data/blog';

export function PostList() {
  return (
    <section
      data-screen-label="Post list"
      className="border-b border-hairline px-8 py-30 max-md:py-16"
    >
      <div className="mx-auto max-w-[1200px]">
        <Reveal>
          <p className="mono-label m-0 mb-14 text-paper-dim">
            <span className="text-aurum">01</span> — ESSAYS
          </p>
        </Reveal>
        <div className="flex flex-col border-t border-hairline">
          {BLOG_POSTS.map((post, i) => (
            <Reveal key={post.slug} delay={i * 0.05}>
              <Link
                href={`/blog/${post.slug}`}
                className="group flex flex-col gap-4 border-b border-hairline px-0 py-10 no-underline transition-colors duration-160 hover:bg-[rgba(233,228,216,0.03)] focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-2"
              >
                <p className="mono-label m-0 text-paper-faint">
                  0{i + 1}
                </p>
                <h2 className="m-0 max-w-[720px] font-serif text-h2 font-normal leading-snug text-paper transition-colors duration-160 group-hover:text-aurum">
                  {post.title}
                </h2>
                <p className="measure m-0 text-sm leading-relaxed text-paper-dim">
                  {post.intro}
                </p>
                <span className="mono-label mt-2 whitespace-nowrap text-paper-faint">
                  READ THE ESSAY →
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 3: `Newsletter.tsx` — presentational subscribe form (D8: no backend wiring in this phase)**

```tsx
// src/components/sections/blog/Newsletter.tsx
//
// copy.md §10 Microcopy — Newsletter. Presentational-only (phase-09 plan
// D8): local state swaps the button label/disabled state on submit; no
// backend call exists for this form in the current build (Supabase,
// phase-07, is scoped to the demo-request table only). Client boundary
// kept as small as possible — the header/eyebrow around this component
// stays a Server Component.

'use client';

import { useState, type FormEvent } from 'react';
import { NEWSLETTER } from '@/data/blog';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function Newsletter() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'error' | 'done'>('idle');

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!EMAIL_RE.test(email)) {
      setStatus('error');
      return;
    }
    setStatus('done');
  }

  return (
    <section
      data-screen-label="Newsletter"
      className="on-paper relative bg-paper px-8 py-30 text-ink-on-paper max-md:py-16"
    >
      <div className="mx-auto max-w-[640px] text-center">
        <p className="mono-label m-0 mb-4 text-paper-faint">{NEWSLETTER.eyebrow}</p>
        <p className="m-0 mb-8 font-serif text-h3 font-normal leading-snug text-ink-on-paper">
          {NEWSLETTER.body}
        </p>

        {status === 'done' ? (
          <p className="mono-label m-0 text-paper-faint">{NEWSLETTER.confirmation}</p>
        ) : (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="mx-auto flex max-w-[440px] flex-col gap-3 sm:flex-row"
          >
            <label htmlFor="newsletter-email" className="sr-only">
              Work email
            </label>
            <input
              id="newsletter-email"
              type="email"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (status === 'error') setStatus('idle');
              }}
              placeholder={NEWSLETTER.placeholder}
              className="w-full border border-[rgba(12,12,16,0.14)] bg-transparent px-4 py-3 font-mono text-sm text-ink-on-paper placeholder:text-paper-faint focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum-deep focus-visible:outline-offset-2"
            />
            <button
              type="submit"
              className="mono-label whitespace-nowrap rounded-sm bg-ink-0 px-8 py-3 text-paper transition-colors duration-160 hover:bg-aurum-deep focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum-deep focus-visible:outline-offset-2"
            >
              {NEWSLETTER.buttonIdle}
            </button>
          </form>
        )}
        {status === 'error' ? (
          <p role="alert" className="mono-label m-0 mt-3 text-paper-faint">
            {NEWSLETTER.emailError}
          </p>
        ) : null}
      </div>
    </section>
  );
}
```

- [ ] **Step 4: `src/app/blog/page.tsx`**

```tsx
// src/app/blog/page.tsx
import type { Metadata } from 'next';
import { BlogIndexHeader } from '@/components/sections/blog/BlogIndexHeader';
import { PostList } from '@/components/sections/blog/PostList';
import { Newsletter } from '@/components/sections/blog/Newsletter';

export const metadata: Metadata = {
  title: 'Journal — Nexsonium',
  description: 'Notes on autonomous operations. One essay a month.',
};

export default function BlogIndexPage() {
  return (
    <main>
      <BlogIndexHeader />
      <PostList />
      <Newsletter />
    </main>
  );
}
```

- [ ] **Step 5: Verify the build**

```powershell
Set-Location "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
npm run build
npx tsc --noEmit
```

Expected: green. `/blog` appears as a static route.

---

### Task 7: `/blog/[slug]` — full essay pages (switcher-as-links, P0-3)

**Files:**
- Create: `src/components/sections/blog/EssaySwitcher.tsx`
- Create: `src/components/sections/blog/EssayHeader.tsx`
- Create: `src/components/sections/blog/EssayBody.tsx`
- Create: `src/components/sections/blog/MoreEssays.tsx`
- Modify: `src/app/blog/[slug]/page.tsx` (replace the phase-02 `PageStub`)

`believability-audit-v2.md` P0-3 names Blog Post explicitly: "breadcrumb aurum + selected essay tab aurum" — two simultaneous hits. Per D1, the switcher's selected state moves to `hairline-strong`, leaving the breadcrumb's aurum segment as the page's one moment (same reasoning as phase-08 D11 for Case Study).

- [ ] **Step 1: `EssaySwitcher.tsx` — the essay switcher, now real routes (D1/P0-3)**

```tsx
// src/components/sections/blog/EssaySwitcher.tsx
//
// Ports the export's client-side essay tab-switcher to real routes.
// Selected state per believability-audit-v2.md P0-3 (phase-09 plan D1):
// border-hairline-strong + rgba(233,228,216,0.04) background — NEVER
// aurum. Server Component: the selected item is known from the `current`
// slug prop.

import Link from 'next/link';
import { BLOG_POSTS, type BlogSlug } from '@/data/blog';

export function EssaySwitcher({ current }: { current: BlogSlug }) {
  return (
    <div role="tablist" aria-label="Essay" className="mb-12 flex flex-wrap gap-2.5">
      {BLOG_POSTS.map((post) => {
        const selected = post.slug === current;
        return (
          <Link
            key={post.slug}
            href={`/blog/${post.slug}`}
            role="tab"
            aria-selected={selected}
            aria-current={selected ? 'page' : undefined}
            className={
              selected
                ? 'whitespace-nowrap rounded-sm border border-hairline-strong bg-[rgba(233,228,216,0.04)] px-5 py-[11px] font-mono text-[11px] tracking-[0.14em] text-paper no-underline transition-colors duration-160 focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-2'
                : 'whitespace-nowrap rounded-sm border border-hairline bg-[rgba(233,228,216,0.02)] px-5 py-[11px] font-mono text-[11px] tracking-[0.14em] text-paper-dim no-underline transition-colors duration-160 hover:border-hairline-elevated hover:text-paper focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-2'
            }
          >
            {post.title}
          </Link>
        );
      })}
    </div>
  );
}
```

- [ ] **Step 2: `EssayHeader.tsx` — breadcrumb (the page's one aurum moment), switcher, H1**

```tsx
// src/components/sections/blog/EssayHeader.tsx
//
// The breadcrumb's "JOURNAL" segment carries the page's one aurum moment
// (phase-09 plan D1 — mirrors phase-08 D11's Case Study breadcrumb
// treatment). The switcher below it is never aurum, even at rest.

import Link from 'next/link';
import { Reveal } from '@/components/motion/Reveal';
import { AtmosphereGlow } from '@/components/chrome/AtmosphereGlow';
import { EssaySwitcher } from './EssaySwitcher';
import type { BlogPost } from '@/data/blog';

export function EssayHeader({ post }: { post: BlogPost }) {
  return (
    <header
      data-screen-label="Essay header"
      className="relative overflow-hidden border-b border-hairline px-8 pb-24 pt-[172px] max-md:pb-16"
    >
      <AtmosphereGlow
        variant="cool"
        className="pointer-events-none absolute inset-x-0 -top-[180px] mx-auto h-[560px] w-[1000px]"
      />
      <div className="relative mx-auto max-w-[860px]">
        <Reveal>
          <p className="mono-label m-0 mb-6 text-paper-dim">
            <Link href="/blog" className="text-aurum no-underline hover:underline">
              JOURNAL
            </Link>{' '}
            / {post.title.replace(/\.$/, '').toUpperCase()}
          </p>
        </Reveal>

        <Reveal delay={0.05}>
          <EssaySwitcher current={post.slug} />
        </Reveal>

        <Reveal delay={0.1}>
          <h1 className="m-0 mb-6 text-balance font-serif text-display leading-[1.06] tracking-[-0.02em]">
            {post.title}
          </h1>
        </Reveal>

        <Reveal delay={0.16}>
          <p className="measure m-0 text-body-lg leading-relaxed text-paper-dim">
            {post.intro}
          </p>
        </Reveal>
      </div>
    </header>
  );
}
```

- [ ] **Step 3: `EssayBody.tsx` — the verbatim body, 620px measure**

```tsx
// src/components/sections/blog/EssayBody.tsx
import { Reveal } from '@/components/motion/Reveal';
import type { BlogPost } from '@/data/blog';

export function EssayBody({ post }: { post: BlogPost }) {
  return (
    <section
      data-screen-label="Essay body"
      className="border-b border-hairline px-8 py-30 max-md:py-16"
    >
      <div className="measure mx-auto flex flex-col gap-6 text-body-lg leading-relaxed text-paper-dim">
        {post.body.map((paragraph, i) => (
          <Reveal key={i} delay={Math.min(i * 0.04, 0.3)}>
            <p className="m-0">{paragraph}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
```

- [ ] **Step 4: `MoreEssays.tsx` — the other two essays, footer module**

```tsx
// src/components/sections/blog/MoreEssays.tsx
//
// believability-audit-v2 P2 #9 flags Blog Post's "More essays" module as
// slightly duller than the rest of the site (plain hover background, no
// accent) and suggests a hairline-strong border-brighten on hover for
// parity with other card hovers — applied directly here rather than
// shipping the duller version and fixing it later.

import Link from 'next/link';
import { Reveal } from '@/components/motion/Reveal';
import { BLOG_POSTS, type BlogSlug } from '@/data/blog';

export function MoreEssays({ current }: { current: BlogSlug }) {
  const others = BLOG_POSTS.filter((p) => p.slug !== current);

  return (
    <section
      data-screen-label="More essays"
      className="px-8 py-30 max-md:py-16"
    >
      <div className="mx-auto max-w-[1200px]">
        <Reveal>
          <p className="mono-label m-0 mb-10 text-paper-dim">MORE ESSAYS</p>
        </Reveal>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {others.map((post, i) => (
            <Reveal key={post.slug} delay={i * 0.06}>
              <Link
                href={`/blog/${post.slug}`}
                className="hairline-card block h-full bg-[rgba(233,228,216,0.02)] px-8 py-10 no-underline transition-colors duration-160 hover:bg-[rgba(233,228,216,0.045)] focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-2"
              >
                <h3 className="m-0 mb-3 font-serif text-h3 font-normal leading-snug text-paper">
                  {post.title}
                </h3>
                <p className="m-0 text-sm leading-relaxed text-paper-dim">{post.intro}</p>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 5: `src/app/blog/[slug]/page.tsx` — `generateStaticParams`, `notFound`**

```tsx
// src/app/blog/[slug]/page.tsx
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { BLOG_POSTS, getBlogPost } from '@/data/blog';
import { EssayHeader } from '@/components/sections/blog/EssayHeader';
import { EssayBody } from '@/components/sections/blog/EssayBody';
import { MoreEssays } from '@/components/sections/blog/MoreEssays';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) return {};
  return {
    title: `${post.title} — Nexsonium Journal`,
    description: post.intro,
  };
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) notFound();

  return (
    <main>
      <EssayHeader post={post} />
      <EssayBody post={post} />
      <MoreEssays current={post.slug} />
    </main>
  );
}
```

- [ ] **Step 6: Verify the build**

```powershell
Set-Location "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
npm run build
npx tsc --noEmit
```

Expected: green, and the build output lists all 3 static params (`/blog/the-audit-is-the-product`, `/blog/why-we-bill-on-runs-not-seats`, `/blog/the-60-ceiling`) as prerendered routes.

---

### Task 8: `src/data/legal.ts` — entity block, 3 docs, jump-nav parser

**Files:**
- Create: `src/data/legal.ts`

Doc titles are the phase-02 stub's exact strings. Bodies are copied verbatim from `design/copy-v1.2-addendum.md` §1.1–§1.3 (D4). The entity block reuses `@/data/site.ts`'s `ENTITY` — never re-typed (same registered-office/CIN placeholders as the footer and Company's `EntityStrip`). `parseLegalSections()` derives the jump-nav from the verbatim body's own numbered headings (D7) so no hand-transcribed sections array can silently drift from "verbatim."

- [ ] **Step 1: Open `design/copy-v1.2-addendum.md` and locate §1.1 (Privacy), §1.2 (Terms), §1.3 (DPA)**

Confirm each holds real prose, not an unfilled `«paste … verbatim»` placeholder. If any is unfilled, **STOP and report to the boss** — do not author a body; phase-00 Task 11 must close out first. Confirm §1.3 (DPA) contains a subprocessor section and an audit-rights section (phase-00 Task 10's R2-3 check already verifies this at extraction time — this is a re-confirmation, not a fresh check).

- [ ] **Step 2: Write the typed data file, pasting each body verbatim**

```ts
// src/data/legal.ts
//
// Single source of truth for /legal/[doc]. `body` fields are copied
// VERBATIM from design/copy-v1.2-addendum.md §1.1-1.3 (phase-09 plan D4) —
// paste the addendum's captured text exactly, preserving its own line
// breaks (including its numbered headings — parseLegalSections below
// depends on those headings staying intact, per D7). The entity block
// reuses @/data/site.ts's ENTITY (phase-02) — do not re-type the
// registered-office/CIN placeholders here; there is exactly one place
// those update when legal supplies real values.

export type LegalSlug = 'privacy' | 'terms' | 'dpa';

export interface LegalDoc {
  slug: LegalSlug;
  title: string;
  /** Verbatim from design/copy-v1.2-addendum.md §1.1/1.2/1.3, ONE raw string
   * preserving the addendum's own line breaks (including numbered headings). */
  rawBody: string;
}

export const LEGAL_DOCS: LegalDoc[] = [
  {
    slug: 'privacy',
    title: 'Privacy Policy',
    // PASTE design/copy-v1.2-addendum.md §1.1 verbatim below (template
    // literal, preserves the addendum's own line breaks exactly).
    rawBody: `«PASTE design/copy-v1.2-addendum.md §1.1 — Privacy Policy body, verbatim, including its numbered section headings»`,
  },
  {
    slug: 'terms',
    title: 'Terms of Service',
    rawBody: `«PASTE design/copy-v1.2-addendum.md §1.2 — Terms of Service body, verbatim, including its numbered section headings»`,
  },
  {
    slug: 'dpa',
    title: 'Data Processing Agreement',
    rawBody: `«PASTE design/copy-v1.2-addendum.md §1.3 — DPA body, verbatim, including its numbered section headings (must retain the subprocessor + audit-rights sections)»`,
  },
];

export function getLegalDoc(slug: string): LegalDoc | undefined {
  return LEGAL_DOCS.find((d) => d.slug === slug);
}

export interface LegalSection {
  id: string;
  heading: string;
  paragraphs: string[];
}

/**
 * D7: derives jump-nav sections from the verbatim body's own numbered
 * headings ("1. Information We Collect", "2. How We Use It", …) rather
 * than requiring a hand-built sections array that could silently drift
 * from "verbatim." Never throws: a body with no matching heading lines
 * falls back to one "Overview" section holding the full text.
 */
const HEADING_RE = /^\d{1,2}\.\s+.{3,80}$/;

export function parseLegalSections(rawBody: string): LegalSection[] {
  const lines = rawBody.split('\n');
  const sections: LegalSection[] = [];
  let current: LegalSection | null = null;

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.length > 0 && HEADING_RE.test(trimmed)) {
      current = {
        id: trimmed
          .toLowerCase()
          .replace(/^\d+\.\s*/, '')
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, ''),
        heading: trimmed,
        paragraphs: [],
      };
      sections.push(current);
      continue;
    }
    if (trimmed.length === 0) continue;
    if (!current) {
      // Content before the first recognized heading — fallback bucket.
      current = { id: 'overview', heading: 'Overview', paragraphs: [] };
      sections.push(current);
    }
    current.paragraphs.push(trimmed);
  }

  if (sections.length === 0) {
    return [{ id: 'overview', heading: 'Overview', paragraphs: [rawBody.trim()] }];
  }
  return sections;
}
```

- [ ] **Step 3: Typecheck and confirm zero unfilled placeholders**

```powershell
Set-Location "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
npx tsc --noEmit
Select-String -Path "src\data\legal.ts" -Pattern "«"
```

Expected: `tsc` clean; `Select-String` returns no matches (every `«PASTE …»` marker has been replaced with real addendum content).

---

### Task 9: `/legal/[doc]` — Privacy/Terms/DPA with entity block + jump-nav (switcher-as-links, P0-3)

**Files:**
- Create: `src/components/sections/legal/LegalSwitcher.tsx`
- Create: `src/components/sections/legal/LegalHeader.tsx`
- Create: `src/components/sections/legal/EntityBlock.tsx`
- Create: `src/components/sections/legal/JumpNav.tsx`
- Create: `src/components/sections/legal/LegalBody.tsx`
- Modify: `src/app/legal/[doc]/page.tsx` (replace the phase-02 `PageStub`)

`believability-audit-v2.md` P0-3 names Legal explicitly: "eyebrow + selected doc tab" — two simultaneous aurum hits. Per D1, the doc switcher's selected state moves to `hairline-strong`. Legal's "5 (deliberately calm, by design)" Light/Depth score and "4 (jump-nav is the only 'product' touch)" Matter score are both **intentional** per the audit's own read — this phase does not try to make Legal livelier.

- [ ] **Step 1: `LegalSwitcher.tsx` — the doc switcher, now real routes (D1/P0-3)**

```tsx
// src/components/sections/legal/LegalSwitcher.tsx
//
// Selected state per believability-audit-v2.md P0-3 (phase-09 plan D1):
// border-hairline-strong + rgba(233,228,216,0.04) background — NEVER
// aurum.

import Link from 'next/link';
import { LEGAL_DOCS, type LegalSlug } from '@/data/legal';

export function LegalSwitcher({ current }: { current: LegalSlug }) {
  return (
    <div role="tablist" aria-label="Legal document" className="mb-12 flex flex-wrap gap-2.5">
      {LEGAL_DOCS.map((doc) => {
        const selected = doc.slug === current;
        return (
          <Link
            key={doc.slug}
            href={`/legal/${doc.slug}`}
            role="tab"
            aria-selected={selected}
            aria-current={selected ? 'page' : undefined}
            className={
              selected
                ? 'whitespace-nowrap rounded-sm border border-hairline-strong bg-[rgba(233,228,216,0.04)] px-5 py-[11px] font-mono text-[11px] tracking-[0.14em] text-paper no-underline transition-colors duration-160 focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-2'
                : 'whitespace-nowrap rounded-sm border border-hairline bg-[rgba(233,228,216,0.02)] px-5 py-[11px] font-mono text-[11px] tracking-[0.14em] text-paper-dim no-underline transition-colors duration-160 hover:border-hairline-elevated hover:text-paper focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-2'
            }
          >
            {doc.title}
          </Link>
        );
      })}
    </div>
  );
}
```

- [ ] **Step 2: `LegalHeader.tsx` — eyebrow (the page's one aurum moment), switcher, H1**

```tsx
// src/components/sections/legal/LegalHeader.tsx
import { Reveal } from '@/components/motion/Reveal';
import { LegalSwitcher } from './LegalSwitcher';
import type { LegalDoc } from '@/data/legal';

export function LegalHeader({ doc }: { doc: LegalDoc }) {
  return (
    <header
      data-screen-label="Legal header"
      className="relative border-b border-hairline px-8 pb-16 pt-[172px] max-md:pb-10"
    >
      <div className="mx-auto max-w-[1200px]">
        <Reveal>
          <p className="mono-label m-0 mb-6 text-paper-dim">
            <span className="text-aurum">Nx</span> — LEGAL
          </p>
        </Reveal>
        <Reveal delay={0.05}>
          <LegalSwitcher current={doc.slug} />
        </Reveal>
        <Reveal delay={0.1}>
          <h1 className="m-0 font-serif text-display leading-[1.06] tracking-[-0.02em]">
            {doc.title}
          </h1>
        </Reveal>
      </div>
    </header>
  );
}
```

- [ ] **Step 3: `EntityBlock.tsx` — reuses `@/data/site.ts`'s `ENTITY`, prepended to every doc**

```tsx
// src/components/sections/legal/EntityBlock.tsx
//
// Master plan Cross-plan integration contract: every legal doc + the
// footer entity line names "Nexsonium Private Limited" + registered
// office + CIN. This component is that shared block, reused identically
// by all three /legal/[doc] pages via LegalBody below — never re-typed.

import { ENTITY } from '@/data/site';

export function EntityBlock() {
  return (
    <div className="mb-10 border border-hairline bg-[rgba(233,228,216,0.02)] px-6 py-5">
      <p className="mono-label m-0 mb-2 text-paper-faint">ENTITY</p>
      <p className="m-0 text-sm text-paper-dim">{ENTITY.name}</p>
      <p className="m-0 text-sm text-paper-faint">{ENTITY.registeredOffice}</p>
      <p className="m-0 text-sm text-paper-faint">{ENTITY.cin}</p>
    </div>
  );
}
```

- [ ] **Step 4: `JumpNav.tsx` — hidden below 960px per the audit's own scored behavior**

```tsx
// src/components/sections/legal/JumpNav.tsx
//
// believability-audit-v2 §A scores Legal's Mobile at 6/10 specifically
// because "jump-nav hidden <960px" is "appropriate" — i.e. this is a
// scored, intentional behavior to preserve, not a responsive-floor bug to
// fix. Sticky on desktop; simply absent (not collapsed-into-a-drawer)
// below 960px — the body's own numbered headings remain the mobile
// wayfinding mechanism.

import type { LegalSection } from '@/data/legal';

export function JumpNav({ sections }: { sections: LegalSection[] }) {
  return (
    <nav
      aria-label="Jump to section"
      className="sticky top-[100px] hidden h-fit w-[220px] shrink-0 flex-col gap-2 border-l border-hairline pl-6 min-[960px]:flex"
    >
      {sections.map((section) => (
        <a
          key={section.id}
          href={`#${section.id}`}
          className="mono-label text-paper-faint transition-colors duration-160 hover:text-paper"
        >
          {section.heading}
        </a>
      ))}
    </nav>
  );
}
```

- [ ] **Step 5: `LegalBody.tsx` — entity block + parsed sections, 620px measure, jump-nav layout**

```tsx
// src/components/sections/legal/LegalBody.tsx
import { Reveal } from '@/components/motion/Reveal';
import { EntityBlock } from './EntityBlock';
import { JumpNav } from './JumpNav';
import { parseLegalSections } from '@/data/legal';
import type { LegalDoc } from '@/data/legal';

export function LegalBody({ doc }: { doc: LegalDoc }) {
  const sections = parseLegalSections(doc.rawBody);

  return (
    <section data-screen-label="Legal body" className="px-8 py-24 max-md:py-14">
      <div className="mx-auto flex max-w-[1200px] items-start gap-16">
        <div className="measure min-w-0 flex-1">
          <Reveal>
            <EntityBlock />
          </Reveal>
          <div className="flex flex-col gap-10">
            {sections.map((section, i) => (
              <Reveal key={section.id} delay={Math.min(i * 0.03, 0.24)}>
                <div id={section.id} className="scroll-mt-[120px]">
                  <h2 className="m-0 mb-4 font-serif text-h3 font-normal leading-snug">
                    {section.heading}
                  </h2>
                  <div className="flex flex-col gap-4 text-sm leading-relaxed text-paper-dim">
                    {section.paragraphs.map((paragraph, j) => (
                      <p key={j} className="m-0">
                        {paragraph}
                      </p>
                    ))}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
        <JumpNav sections={sections} />
      </div>
    </section>
  );
}
```

- [ ] **Step 6: `src/app/legal/[doc]/page.tsx` — `generateStaticParams`, `notFound`**

```tsx
// src/app/legal/[doc]/page.tsx
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { LEGAL_DOCS, getLegalDoc } from '@/data/legal';
import { LegalHeader } from '@/components/sections/legal/LegalHeader';
import { LegalBody } from '@/components/sections/legal/LegalBody';

interface PageProps {
  params: Promise<{ doc: string }>;
}

export function generateStaticParams() {
  return LEGAL_DOCS.map((doc) => ({ doc: doc.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { doc: slug } = await params;
  const doc = getLegalDoc(slug);
  if (!doc) return {};
  return { title: `${doc.title} — Nexsonium` };
}

export default async function LegalDocPage({ params }: PageProps) {
  const { doc: slug } = await params;
  const doc = getLegalDoc(slug);
  if (!doc) notFound();

  return (
    <main>
      <LegalHeader doc={doc} />
      <LegalBody doc={doc} />
    </main>
  );
}
```

- [ ] **Step 7: Verify the build**

```powershell
Set-Location "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
npm run build
npx tsc --noEmit
```

Expected: green, and the build output lists all 3 static params (`/legal/privacy`, `/legal/terms`, `/legal/dpa`) as prerendered routes. Manually load each in dev and confirm the entity block renders above the body and the jump-nav lists at least one section per doc (if any doc shows only the "Overview" fallback, its addendum body's headings didn't match the numbered-heading convention `parseLegalSections` expects — re-check the pasted text against `HEADING_RE`, do not silently accept a flat Overview for a multi-section doc like the DPA).

---

### Task 10: `src/components/systems/LostAgentDot.tsx` — the wandering signal-green dot

**Files:**
- Create: `src/components/systems/LostAgentDot.tsx`

Own tiny canvas-2D loop (not a `ParticleField` reuse — a single wandering point, not a particle field), matching the craft bar the master plan sets for living backgrounds: DPR cap 1.5, IntersectionObserver + Page Visibility pause, static single-dot fallback under reduced motion. Signal color only (`#46C288`, tokens.md's live-state-only rule) — this is deliberately the ONE place on the whole 404 page a "live" signal appears, echoing the "lost agent" concept the component's name implies without literally claiming a live event feed (which would be dishonest — nothing is actually live on a 404).

- [ ] **Step 1: Write the component**

```tsx
// src/components/systems/LostAgentDot.tsx
//
// A single wandering dot (signal green, #46C288) with a fading trail,
// confined to its own absolutely-positioned canvas — the 404 page's one
// "living" decoration, per phase-09 task scope. NOT a data feed: it does
// not claim to represent any real event, unlike NavTicker/Heartbeat
// elsewhere on the site, which are honest live signals. This is
// decoration only, scoped to a page that by definition has nothing live
// to show.
//
// Craft bar matches phase-03's ParticleField (per the master plan):
// DPR capped at 1.5, IntersectionObserver + Page Visibility pause so an
// off-screen or backgrounded canvas burns zero cycles, reduced-motion
// renders one static dot at center (no rAF loop started at all).

'use client';

import { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '@/lib/motion/reduced-motion';

const DPR_CAP = 1.5;
const TRAIL_ALPHA = 0.08; // repaint alpha per frame — higher = shorter trail
const DOT_RADIUS = 3;
const SPEED = 0.35; // px/frame at 1x DPR, before easing
const SIGNAL_COLOR = '70, 194, 136'; // #46C288 as an rgb() triple, tokens.md §1

export function LostAgentDot({ className = '' }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || reducedMotion) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let x = 0;
    let y = 0;
    let targetX = 0;
    let targetY = 0;
    let rafId = 0;
    let running = false;

    const pickTarget = () => {
      targetX = Math.random() * width;
      targetY = Math.random() * height;
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, DPR_CAP);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (x === 0 && y === 0) {
        x = width / 2;
        y = height / 2;
        pickTarget();
      }
    };

    const tick = () => {
      // Fade the previous frame instead of clearing — this IS the trail.
      ctx.fillStyle = `rgba(7, 7, 9, ${TRAIL_ALPHA})`; // tokens.md ink-0
      ctx.fillRect(0, 0, width, height);

      const dx = targetX - x;
      const dy = targetY - y;
      const dist = Math.hypot(dx, dy);
      if (dist < 4) {
        pickTarget();
      } else {
        x += (dx / dist) * SPEED * dpr;
        y += (dy / dist) * SPEED * dpr;
      }

      ctx.beginPath();
      ctx.arc(x, y, DOT_RADIUS, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${SIGNAL_COLOR}, 0.9)`;
      ctx.fill();

      rafId = requestAnimationFrame(tick);
    };

    const start = () => {
      if (running) return;
      running = true;
      rafId = requestAnimationFrame(tick);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(rafId);
    };

    resize();
    const onResize = () => resize();
    window.addEventListener('resize', onResize);

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !document.hidden) start();
        else stop();
      },
      { threshold: 0 },
    );
    io.observe(canvas);

    const onVisibility = () => {
      if (document.hidden) stop();
      else io.takeRecords(); // re-evaluated on next IO callback / already-visible case
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      stop();
      io.disconnect();
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [reducedMotion]);

  if (reducedMotion) {
    // Static fallback: one dot, centered, no motion, no canvas/rAF at all.
    return (
      <div aria-hidden="true" className={`pointer-events-none absolute inset-0 ${className}`}>
        <span
          className="absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{ backgroundColor: `rgba(${SIGNAL_COLOR}, 0.9)` }}
        />
      </div>
    );
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
```

- [ ] **Step 2: Typecheck**

```powershell
Set-Location "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
npx tsc --noEmit
```

Expected: no errors.

---

### Task 11: `/not-found` — the "Undiscovered element" tile + `LostAgentDot`

**Files:**
- Create: `src/components/sections/notfound/UndiscoveredElementTile.tsx`
- Modify: `src/app/not-found.tsx` (replace the phase-02 stub wholesale)

Per D6, full nav is already correct (inherited from root `layout.tsx`'s global `<Nav/>`) — this task does not touch nav markup. `believability-audit-v2.md` P2 #10 suggests "a single faint aurum accent (e.g., the pulsing '?' itself) so the page doesn't feel orphaned from the rest of the system" — applied here via the pulsing "?" glyph, the page's only aurum, gated by `motion-reduce:` (Tailwind's built-in variant, same pattern `NavTicker`'s ping ripple already uses) rather than a hand-rolled reduced-motion branch, since this is a simple CSS loop (motion-engine split: CSS owns infinite loops).

- [ ] **Step 1: `UndiscoveredElementTile.tsx` — an `NxTile`-motif tile with "?" instead of "Nx"**

```tsx
// src/components/sections/notfound/UndiscoveredElementTile.tsx
//
// Mirrors NxTile's "full" periodic-table structure (tokens.md §7) but
// stands for the page itself, not the brand: "?" where "Nx" would sit,
// "UNDISCOVERED" where "NEXSONIUM" would sit, "ERROR 404" where
// "AUTONOMOUS OPERATIONS" would sit, atomic-number/mass slots replaced
// with "??" — the periodic-table metaphor made literal for the one page
// on the site that IS an undiscovered element. The pulsing "?" is the
// page's one aurum moment (believability-audit-v2 P2 #10) — `animate-
// pulse` is Tailwind's built-in opacity loop; `motion-reduce:animate-none`
// kills it under reduced motion (same pattern NavTicker's ping already
// uses), so no bespoke JS/CSS keyframe is needed here.

export function UndiscoveredElementTile() {
  return (
    <div
      role="img"
      aria-label="Undiscovered element — page not found"
      className="flex h-40 w-40 flex-col items-center justify-between border border-hairline-strong px-4 py-4"
    >
      <div className="flex w-full items-start justify-between font-mono text-[10px] tracking-[0.05em] text-paper-faint">
        <span>??</span>
        <span>??</span>
      </div>
      <span
        className="animate-pulse font-serif text-4xl font-normal text-aurum motion-reduce:animate-none"
        aria-hidden="true"
      >
        ?
      </span>
      <div className="flex w-full flex-col items-center gap-1 text-center">
        <span className="font-mono text-[9px] tracking-[0.3em] text-paper">
          UNDISCOVERED
        </span>
        <span className="font-mono text-[7px] tracking-[0.16em] text-paper-faint">
          ERROR 404
        </span>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: `src/app/not-found.tsx` — full rebuild**

```tsx
// src/app/not-found.tsx
//
// copy.md §10 "404". Nav + Footer render globally from layout.tsx
// (phase-02 Task 7) — this route automatically satisfies
// believability-audit-v2 P0-4 (full nav parity, Security + Customers
// included) with zero nav code here (phase-09 plan D6). LostAgentDot adds
// the page's one living decoration; UndiscoveredElementTile adds the
// page's one aurum moment (the pulsing "?"). AtmosphereGlow stays static
// (no drift) — same calm-interior convention as every other page in this
// phase.

import type { Metadata } from 'next';
import Link from 'next/link';
import { AtmosphereGlow } from '@/components/chrome/AtmosphereGlow';
import { LostAgentDot } from '@/components/systems/LostAgentDot';
import { UndiscoveredElementTile } from '@/components/sections/notfound/UndiscoveredElementTile';

export const metadata: Metadata = {
  title: 'Undiscovered element — Nexsonium',
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main className="relative flex min-h-[80vh] items-center justify-center overflow-hidden px-8 py-24">
      <AtmosphereGlow variant="cool" className="absolute inset-0" />
      <LostAgentDot className="opacity-70" />

      <div className="relative flex max-w-[560px] flex-col items-center gap-7 text-center">
        <UndiscoveredElementTile />

        <p className="mono-label text-paper-faint">ERROR 404 · UNCHARTED</p>
        <h1 className="font-serif text-display">Undiscovered element.</h1>
        <p className="measure text-body-lg text-paper-dim">
          This page isn’t on the table. The navigation above is — or start from the beginning.
        </p>
        <Link
          href="/"
          className="mono-label mt-4 rounded-[2px] border border-hairline px-[22px] py-[11px] text-paper transition-colors duration-160 hover:border-hairline-active focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-2"
        >
          BACK TO HOME
        </Link>
      </div>
    </main>
  );
}
```

- [ ] **Step 3: Verify the build**

```powershell
Set-Location "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
npm run build
npx tsc --noEmit
```

Expected: green. Manually visit an unknown route in dev (e.g. `http://localhost:3000/this-does-not-exist`) and confirm: the global nav shows all five links (Product, Solutions, Customers, Security, Pricing) plus the "Book a demo" CTA; the tile's "?" pulses; the dot wanders with a visible fading trail; toggling the OS/browser reduced-motion setting freezes the "?" and collapses the dot to one static point.

---

### Task 12: Full verification — build, ledger sanity, fidelity screenshots, reduced motion

**Files:** none (verification only)

- [ ] **Step 1: Full build + typecheck + lint**

```powershell
Set-Location "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
npm run build
npx tsc --noEmit
npm run lint
```

Expected: all three clean. The build's route table lists `/company`, `/security`, `/blog`, `/blog/[slug]` (3 static params), `/legal/[doc]` (3 static params), and `/_not-found` — matching this phase's six-route scope inside the site's 24-route registry.

- [ ] **Step 2: Confirm zero unresolved copy-in markers anywhere in this phase's files**

```powershell
Select-String -Path "src\data\blog.ts","src\data\legal.ts" -Pattern "«"
```

Expected: no matches. Any hit means Task 5 or Task 8's verbatim copy-in step was skipped — go back and finish it before proceeding; do not ship a `«PASTE …»` placeholder to production.

- [ ] **Step 3: Confirm the legal entity block renders on all three docs**

```powershell
npm run dev
```

With the dev server running, fetch each legal route and grep for the entity name:

```powershell
foreach ($slug in "privacy","terms","dpa") {
  $html = Invoke-WebRequest "http://localhost:3000/legal/$slug" -UseBasicParsing | Select-Object -ExpandProperty Content
  if ($html -match "Nexsonium Private Limited") { "$slug : ENTITY OK" } else { "$slug : ENTITY MISSING" }
}
```

Expected: three `ENTITY OK` lines. A `MISSING` result means `EntityBlock` didn't render or `ENTITY.name` drifted from `@/data/site.ts` — fix before proceeding.

- [ ] **Step 4: Confirm blog bodies render real addendum content, not empty paragraphs**

```powershell
foreach ($slug in "the-audit-is-the-product","why-we-bill-on-runs-not-seats","the-60-ceiling") {
  $html = Invoke-WebRequest "http://localhost:3000/blog/$slug" -UseBasicParsing | Select-Object -ExpandProperty Content
  "{0} : {1} chars" -f $slug, $html.Length
}
```

Expected: each response is materially longer than the phase-02 stub was (the stub rendered only the eyebrow/H1/sub — a few hundred chars of body text; the real page adds the full essay). If any post's rendered HTML looks suspiciously short, re-check `src/data/blog.ts`'s `body` array for that slug against the addendum.

- [ ] **Step 5: Manual NUMBERS LEDGER sanity pass (the automated `check-content.mjs` gate lands in phase-10 — this is a manual pre-check so this phase doesn't hand phase-10 a pile of violations)**

For each of Company, Security, Blog (index + 3 posts), and Legal (×3), read the rendered page and cross-check every digit sequence against `design/copy.md`'s `## NUMBERS LEDGER` and `design/copy-v1.2-addendum.md`'s §3 LEDGER DELTA. Expected finds: Company's `2022`/`EST. 2022` (already ledgered), Security's `7 yrs`/`24h`/`90-day`/`24 pp`/`Q4 2026` (already ledgered), and whatever numbers the addendum's own §3 reconciliation already cleared for the legal/blog bodies. Any number found on these pages that is **not** in either ledger — including inside `FOUNDER`, `INVESTORS`, or `PRINCIPLES` (phase-09 plan D3: these were authored deliberately number-free; verify that held) — must be fixed now: either add it to `design/copy-v1.2-addendum.md` §3 with a single meaning, or rephrase the sentence to remove it.

- [ ] **Step 6: Fidelity screenshot compare — 1440px and 375px, against the phase-00 baselines**

Use the Playwright MCP tools (`browser_navigate`, `browser_resize`, `browser_take_screenshot`) against the running dev server for each of this phase's six routes, comparing side-by-side against its `design/reference/<slug>/{desktop,mobile}.png` baseline (all six baselines already exist from phase-00's `extract-export.mjs`: `company`, `security`, `blog`, `blog-post`, `legal`, `404`):

| Route | Baseline slug | Check |
|---|---|---|
| `/company` | `company` | Manifesto measure (620px), single eyebrow, founder + investor row read as intentional additions (no baseline for these two — they're new, D3), principles grid rhythm, entity strip |
| `/security` | `security` | Four-pillar grid, five certification badges, disclosure email, whitepaper CTA |
| `/blog` | `blog` | Post-list rhythm, newsletter band |
| `/blog/the-audit-is-the-product` (representative; spot-check the other two) | `blog-post` | Switcher selected-state is `hairline-strong`, never aurum; breadcrumb aurum is the page's one moment; essay body renders |
| `/legal/privacy` (representative; spot-check `terms`/`dpa`) | `legal` | Switcher selected-state is `hairline-strong`; jump-nav visible ≥960px, absent <960px; entity block present |
| `/not-found` | `404` | Tile renders, dot wanders (desktop only — screenshot catches one frame, so also eyeball it live), full 5-link nav visible |

Any visible drift beyond this phase's known, flagged departures (D1's switcher-color fix, D3's new founder/investor content, D6's inherited-nav structure) gets fixed before Task 13.

- [ ] **Step 7: Reduced-motion sweep**

Using the Playwright MCP's `browser_run_code_unsafe` (or the browser DevTools' rendering-emulation panel manually), emulate `prefers-reduced-motion: reduce` and re-visit all six routes. Confirm: every `Reveal`/`Stagger` collapses to its 200ms opacity-only fallback (phase-01 primitive behavior, unchanged here); `AtmosphereGlow` was already static everywhere in this phase (D2 — no drift prop passed, so there is nothing to gate); the 404 tile's "?" stops pulsing (`motion-reduce:animate-none`); `LostAgentDot` renders its single static dot with zero canvas/rAF (Task 10 Step 1's `if (reducedMotion)` early branch).

---

### Task 13: STOP — boss review + git commit (workers NEVER run git)

**Files:** none — this is the boss gate.

- [ ] **Step 1: Worker STOPs here** and reports to the boss: Task 12's full results (build/typecheck/lint status, entity-block check, blog-body check, ledger sanity findings, screenshot-compare notes, reduced-motion sweep notes), plus explicit call-outs on: (a) the `/whitepaper.pdf` gap flagged in Task 4 and which resolution path was taken, (b) whether `parseLegalSections()` produced real per-doc sections or fell back to "Overview" for any doc, (c) confirmation that Task 5/Task 8's addendum copy-in steps are fully closed out (zero `«…»` markers).

- [ ] **Step 2: Boss reviews** the full phase-09 diff against this plan: `src/data/{company,security,blog,legal}.ts`, every new component under `src/components/sections/{company,security,blog,legal,notfound}/`, `src/components/systems/LostAgentDot.tsx`, and the six rebuilt route files (`src/app/{company,security,blog,blog/[slug],legal/[doc],not-found}`). Specifically re-verify: (1) both P0-3 switchers never render aurum on the selected tab, even in devtools' `:focus`/`:hover` states; (2) the legal entity block matches `@/data/site.ts`'s `ENTITY` verbatim, not a re-typed copy; (3) blog/legal bodies read as genuinely copied from the addendum (spot-check a sentence or two against `design/copy-v1.2-addendum.md` directly) rather than paraphrased.

- [ ] **Step 3: Boss confirms the exit criteria one more time**

```powershell
Set-Location "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
npm run build
npx tsc --noEmit
Select-String -Path "src\data\blog.ts","src\data\legal.ts" -Pattern "«"
```

Expected: build green, typecheck clean, `Select-String` returns nothing.

- [ ] **Step 4: Boss commits (workers never run this step)**

```powershell
git add src/data/company.ts src/data/security.ts src/data/blog.ts src/data/legal.ts src/components/sections/company src/components/sections/security src/components/sections/blog src/components/sections/legal src/components/sections/notfound src/components/systems/LostAgentDot.tsx src/app/company src/app/security src/app/blog src/app/legal "src/app/not-found.tsx"
git status   # sanity: confirm only this phase's files are staged
git commit -m "$(@'
Phase-09: editorial pages — Company, Security, Blog + 3 posts, Legal x3, 404

- /company: manifesto (copy.md §6 verbatim, 620px measure), founder +
  "Backed by" investor row + principles grid (authored, v1.2-addendum-
  pending — D3), entity sign-off (reuses site.ts ENTITY)
- /security: four pillars incl. hash-chained evidence ledger, five
  certification badges (copy.md §8 exact list), disclosure, whitepaper CTA
- /blog + /blog/[slug] x3: journal index, newsletter (presentational),
  full essay bodies from design/copy-v1.2-addendum.md §2, essay switcher
  fixed to hairline-strong selected-state (believability-audit-v2 P0-3)
- /legal/[doc] x3: Privacy/Terms/DPA bodies from addendum §1, shared
  entity block, jump-nav (derived from body headings, hidden <960px), doc
  switcher fixed to hairline-strong selected-state (P0-3)
- /not-found: UndiscoveredElementTile (pulsing "?", the page's one aurum
  moment per audit P2 #10) + LostAgentDot (wandering canvas dot, reduced-
  motion static fallback); full nav confirmed inherited from global Nav
  (believability-audit-v2 P0-4) — no nav code added

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>
'@)"
git status
```

Phase 09 is complete once this commit lands. Phase 10 (credibility infra: OG images, sitemap/robots/JSON-LD, `check-content.mjs`, `crawl-links.mjs` re-run) depends on every route built here resolving — including closing out the `/whitepaper.pdf` gap flagged in Task 4.

## Exit criteria (all must hold before phase-10)
- `npm run build` green; `/company`, `/security`, `/blog`, `/blog/[slug]` (×3), `/legal/[doc]` (×3), and `/_not-found` all render.
- Legal entity block (`Nexsonium Private Limited` + registered office + CIN) present on all three `/legal/[doc]` pages, sourced from `@/data/site.ts`'s `ENTITY`.
- Blog index + all three posts render bodies copied verbatim from `design/copy-v1.2-addendum.md` §2.1–2.3; zero `«PASTE …»` markers remain in `src/data/blog.ts` or `src/data/legal.ts`.
- Both P0-3 fixes shipped: Blog Post's essay switcher and Legal's doc switcher render `hairline-strong` (never aurum) on the selected tab.
- 404 shows the full 5-link nav (inherited, D6), the pulsing "?" tile, and `LostAgentDot`'s wandering trail — with correct reduced-motion fallbacks on both.
- Screenshot-compared against phase-00 baselines at 1440px and 375px for all six routes; reduced-motion sweep passed.
- `/whitepaper.pdf`'s gap (Task 4) has an explicit, recorded resolution before phase-10.
- Phase committed by the boss.


