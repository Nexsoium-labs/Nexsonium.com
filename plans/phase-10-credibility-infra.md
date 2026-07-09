# Phase 10 — Credibility Infrastructure: SEO, OG Images, Favicons, Sitemap & Believability Gates

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Wire discoverability, shareability, and content-integrity automation across all 23 rendered content routes (+ the exempted `not-found` route) built in phases 00–09. A single `createMetadata()` factory drives canonical URL / OpenGraph / Twitter metadata for every route; every content route gets a branded OG image generated at build time via `next/og`; the Nx tile becomes a generated favicon suite; `sitemap.ts` + `robots.ts` + an Organization JSON-LD block are wired so the sitemap can never silently drift from the live route set (master plan **R2-6**); and two believability gates close the phase — `check-content.mjs` (curly-quote + NUMBERS LEDGER enforcement, blog bodies included, master plan item 4) and a literal implementation of the R2-6 assertion (`sitemap-route-gate.mjs`), alongside a re-run of phase-02's `crawl-links.mjs`. The phase closes with a manual aurum-per-viewport sweep and an eyeball screenshot-compare of all 23 live routes against `design/reference/`.

**Architecture:** `src/lib/seo.ts` is the single metadata law for the whole app — one `RouteSeo { title, description, noIndex? }` shape, one `createMetadata(pathname, seo)` factory, one `ROUTE_SEO` registry for the 9 static routes, and (since phase-09 — Company/Security/Blog/Legal — has not been authored yet at the time this plan is written) a **forward contract**: `BLOG_SLUGS` / `BLOG_META` / `LEGAL_SLUGS` / `LEGAL_META`, LOCKED from `design/linkmap.md`'s already-fixed slugs, that phase-09's future data files must honor (see Design decision D3). OG images share one JSX template (`src/lib/og/og-template.tsx`) and one font-loading helper (`src/lib/og/load-google-font.ts`, fetching Instrument Serif / IBM Plex Mono as raw TTF from Google's CSS2 API — satori/`next/og` cannot read `next/font` or CSS custom properties, so colors are the literal tokens.md hex/rgba values and fonts are fetched at generation time) behind a `renderOgImage()` convenience wrapper, consumed by one `opengraph-image.tsx` per content route. `icon.tsx` / `apple-icon.tsx` reuse the same font loader for a simplified (nav-style) rendering of the Nx tile — the full tile's fine print is illegible at favicon sizes. `sitemap.ts` imports `SOLUTIONS` (`data/solutions.ts`, phase-08), `CASE_STUDIES` (`data/case-studies.ts`, phase-08), and this phase's own `BLOG_SLUGS`/`LEGAL_SLUGS` — the exact same arrays each dynamic route's `generateStaticParams` already uses — so the sitemap cannot enumerate a route that doesn't actually get statically generated, or vice versa. `check-content.mjs` and `sitemap-route-gate.mjs` are self-contained scripts (build → `next start` on their own port → Playwright/fetch crawl → teardown), mirroring phase-02's `crawl-links.mjs` pattern rather than importing from it (that script has no exports and always kills its own server before returning).

**Tech Stack:** Next.js 15.3 App Router (Metadata API — `generateMetadata`/`metadata`, the `opengraph-image`/`icon`/`apple-icon` file conventions, `MetadataRoute.Sitemap`/`MetadataRoute.Robots`) · TypeScript strict · `next/og`'s `ImageResponse` (edge runtime, zero client cost) · Playwright (already a project dependency since phase-00's `extract-export.mjs`) for `check-content.mjs`'s headless rendered-text crawl · Google Fonts CSS2 API for runtime TTF loading (no binary font files checked into the repo) · the existing typed data layer (`data/solutions.ts`, `data/case-studies.ts`) plus `src/lib/seo.ts`'s own blog/legal forward contract.

**Commit convention for this phase:** per the master plan's boss/labour model, workers never run `git`. Tasks 1–8 end in a build/typecheck verification step only. Task 9 is the single commit gate — the boss reviews the diff, the two gate scripts' console output, and the manual sweep checklist, then commits.

---

## Design decisions (read before starting — resolves every judgment call this phase makes)

- **D1 — OG image coverage is 23 routes, not 24; `not-found` is deliberately excluded.** Next's `opengraph-image.tsx` file convention is scoped to a route **segment**; the special root `src/app/not-found.tsx` boundary (phase-02) is not a page segment with its own `generateStaticParams`, and it already ships `robots: { index: false, follow: false }` — a page search engines are told never to index has no OG-sharing value worth the added complexity of a segment-less image convention. Task 2's enumeration table therefore covers exactly the 23 content routes in `design/linkmap.md`.
- **D2 — R2-6's "live route count" means the real crawlable content routes (23), not `crawl-links.mjs`'s raw total (24).** `crawl-links.mjs` reports `"23 crawled + 1 (404 probe) = 24 total"` — the `+1` is a synthetic check that an unknown URL 404s, not a link anyone can navigate to. A sitemap must never list an error page (confirmed by D1's `noIndex`), so the only coherent reading of "sitemap URL count === live route count" is **23 === 23**. `scripts/sitemap-route-gate.mjs` (Task 7) implements this literally and explicitly, with the reasoning in its own header comment so a future reader isn't left to rediscover it.
- **D3 — `BLOG_SLUGS`/`LEGAL_SLUGS`/`BLOG_META`/`LEGAL_META` are LOCKED in `src/lib/seo.ts`, not guessed from a phase-09 file that doesn't exist yet.** Phase-09 (Company/Security/Blog/Legal full content) is authored and executed **before** this phase per the master plan's phase order, so by the time Task 2/4 run, `src/data/blog.ts`/`src/data/legal.ts` will exist — but this plan is being written now, without visibility into their exact export names. Rather than guess and risk drift, this phase owns the canonical slug + title/description registry itself (sourced directly from `design/linkmap.md`'s already-LOCKED slugs and `copy.md` §9's already-locked titles/intros — nothing here is new content). **Forward contract for phase-09:** if `src/data/blog.ts`/`src/data/legal.ts` end up wanting their own slug unions, they must be byte-identical to `BLOG_SLUGS`/`LEGAL_SLUGS` below — this file is the lock, mirroring the master plan's own "Cross-plan integration contract" pattern for `useLenis`/`AtmosphereGlow`.
- **D4 — Google Fonts loaded as raw TTF at generation time, not bundled as binary assets.** `next/og`'s `ImageResponse` is powered by Satori, which requires ttf/otf/woff font bytes (not woff2) and has no access to system fonts, `next/font`, or CSS custom properties inside its JSX. Google's `css2` API serves woff2 to browser-like `Accept` headers but falls back to a `format('truetype')` `src` when the request doesn't look like a browser — which is exactly what an unadorned `fetch()` in an edge function sends. `src/lib/og/load-google-font.ts` (Task 2) fetches that CSS, regex-extracts the ttf URL, and fetches the binary — the standard, dependency-free recipe for Google Fonts inside `next/og` (no font files checked into the repo, no version-pinned gstatic URLs to rot).
- **D5 — Six numbers this phase found missing from `design/copy.md`'s NUMBERS LEDGER; patched in Task 5 before `check-content.mjs` can pass.** Building `check-content.mjs`'s whitelist parser surfaced real, pre-existing gaps in the v1.1 ledger (not an addendum-scope issue — these all live in copy.md's original §1/§10, outside Task 11's blog/legal-body reconciliation): the Home logo wall's **"+ 39 MORE IN PRODUCTION"** (arithmetically consistent with the already-ledgered 47 = 8 named + 39, but never itself ledgered); **"SOC 2 Type II"**'s bare **2** and **"ISO 27001"**'s **27001** (compliance-certification names, appear in the Trust badges, footer, and Security page); the Nx tile's **2022** (founding year, tokens.md §7's atomic-number slot) and **284.07** (the tile's "atomic mass" flavor slot) and the footer's **2026** (current copyright year, distinct from the 2022 founding year). Task 5 patches all six into `design/copy.md`'s ledger as real rows (single value, single meaning, matching the ledger's own existing style) rather than hiding them in a script-level exception list — the ledger stays the one source of truth, and `check-content.mjs` stays a generic, content-agnostic parser.
- **D6 — One script-level exemption, not a ledger concern: bare `01`–`09` are structural mono-label indices, never business-metric claims.** tokens.md §2 explicitly documents this convention itself ("Mono labels always uppercase with an index (`01 — PLATFORM`)"), and it repeats dozens of times site-wide (every section eyebrow, every Solution's three pillars per `data/solutions.ts`'s `index: '01'|'02'|'03'` field) — far too repetitive and categorically different from a claim to ledger individually. `check-content.mjs` drops any two-character token matching `/^0[1-9]$/` before whitelist-checking; nothing else is exempted at the script level.
- **D7 — `check-content.mjs` reads `document.body.innerText`, not `textContent`.** `textContent` walks every descendant text node including `<script>`/`<style>` contents — and Task 4 injects an `application/ld+json` `<script>` tag into `<body>` containing a JSON blob that is nothing **but** straight double-quotes. `innerText` approximates actually-rendered text (excludes non-rendered elements), which is also the correct semantic match for "rendered copy" in the master plan's own phrasing.

---

### Task 1: `src/lib/seo.ts` — the metadata factory, applied to every route's `metadata`/`generateMetadata` export

**Files:**
- Create: `src/lib/seo.ts`
- Modify: `src/app/layout.tsx`, `src/app/platform/page.tsx`, `src/app/solutions/page.tsx`, `src/app/solutions/[slug]/page.tsx`, `src/app/customers/page.tsx`, `src/app/customers/[slug]/page.tsx`, `src/app/pricing/page.tsx`, `src/app/company/page.tsx`, `src/app/security/page.tsx`, `src/app/demo/page.tsx`, `src/app/blog/page.tsx`, `src/app/blog/[slug]/page.tsx`, `src/app/legal/[doc]/page.tsx`, `src/app/not-found.tsx`

- [ ] **Step 1: Write `src/lib/seo.ts`**

```ts
// src/lib/seo.ts
//
// Single metadata factory for every route (master plan phase-10 scope
// item 1). One createMetadata() call per route builds canonical URL +
// openGraph + twitter from a route's title/description; robots defaults
// to index/follow (only not-found.tsx passes noIndex: true, Task 1 Step
// 15).
//
// Per-route OG images are intentionally NOT set here: Next.js
// auto-detects the sibling opengraph-image.tsx file convention (Task 2)
// and merges its resolved absolute image URL into openGraph.images
// automatically. Setting `images` here would silently override that
// auto-detection — don't add it.
//
// SITE_URL backs metadataBase (Task 1 Step 2) so every relative
// canonical/OG path resolves to an absolute URL. NEXT_PUBLIC_SITE_URL
// overrides the placeholder production domain below without a code
// change — set the real value at phase-12 deploy.
//
// BLOG_SLUGS/BLOG_META/LEGAL_SLUGS/LEGAL_META: see Design decision D3 —
// this is the LOCKED forward contract for phase-09's blog/legal content,
// sourced from design/linkmap.md's already-fixed slugs and copy.md §9's
// already-locked titles/intros. Also consumed by Task 2 (OG titles) and
// Task 4 (sitemap enumeration) — one array, not three copies to drift.

import type { Metadata } from "next";

export const SITE_NAME = "Nexsonium";
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://nexsonium.com";

export interface RouteSeo {
  title: string;
  description: string;
  /** not-found.tsx only, today. Default: indexed. */
  noIndex?: boolean;
}

export function createMetadata(pathname: string, seo: RouteSeo): Metadata {
  return {
    title: seo.title,
    description: seo.description,
    alternates: { canonical: pathname },
    robots: seo.noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
    openGraph: {
      title: seo.title,
      description: seo.description,
      url: pathname,
      siteName: SITE_NAME,
      type: "website",
      locale: "en_US",
    },
    twitter: {
      card: "summary_large_image",
      title: seo.title,
      description: seo.description,
    },
  };
}

// ---------------------------------------------------------------------------
// Static routes — the 9 non-dynamic content routes. The 5 dynamic families
// (solutions/[slug], customers/[slug], blog/[slug], legal/[doc]) build
// their own RouteSeo inline per-slug in their generateMetadata (Steps
// 5/7/13/14) from data/solutions.ts, data/case-studies.ts, and
// BLOG_META/LEGAL_META below — not from this map.
// ---------------------------------------------------------------------------

export const ROUTE_SEO: Record<string, RouteSeo> = {
  "/": {
    title: "NEXSONIUM — Autonomous Operations",
    description:
      "Nexsonium agents run enterprise workflows end-to-end — planned, executed, and audited across 200+ systems. In production at 47 of the world’s largest operators.",
  },
  "/platform": {
    title: "Platform — Nexsonium",
    description:
      "One platform, from plan to proof. Agents plan, reason, act, and produce audit-ready evidence across every system you run.",
  },
  "/solutions": {
    title: "Solutions — Nexsonium",
    description:
      "Nx runs the same autonomous core across five operating functions — reconciliation to claims triage, each with its own systems, approval gates, and evidence trail.",
  },
  "/customers": {
    title: "Customers — Nexsonium",
    description:
      "Forty-seven of the world’s largest operators run Nexsonium agents against real workflows, real systems, real audits — 31 countries, zero sandboxes.",
  },
  "/pricing": {
    title: "Pricing — NEXSONIUM",
    description:
      "You pay for completed workflow runs — verified, audited, and correct. Pilots start in 30 days.",
  },
  "/company": {
    title: "Company — Nexsonium",
    description:
      "Every large company runs on invisible work. Nexsonium agents do the work and prove the work — autonomous operations you can hand to an auditor.",
  },
  "/security": {
    title: "Security — Nexsonium",
    description:
      "We don’t ask you to trust agents. We give you the ledger that makes trust unnecessary — single-tenant deployment, a 7-year evidence trail, SOC 2 Type II, ISO 27001, HIPAA, and GDPR.",
  },
  "/demo": {
    title: "Request a demo — NEXSONIUM",
    description:
      "Thirty minutes, your systems, a real task. Watch Nx plan it, execute it, and hand you the evidence trail.",
  },
  "/blog": {
    title: "Blog — Nexsonium",
    description:
      "One essay a month on autonomous operations, evidence, and enterprise AI — no product spam.",
  },
};

// ---------------------------------------------------------------------------
// Blog + legal — LOCKED slugs (design/linkmap.md rows 18–23). See D3.
// ---------------------------------------------------------------------------

export const BLOG_SLUGS = [
  "the-audit-is-the-product",
  "why-we-bill-on-runs-not-seats",
  "the-60-ceiling",
] as const;
export type BlogSlug = (typeof BLOG_SLUGS)[number];

export const BLOG_META: Record<BlogSlug, RouteSeo> = {
  "the-audit-is-the-product": {
    title: "The audit is the product. — Nexsonium Journal",
    description:
      "Everyone demos the agent doing the work. Nobody demos the agent explaining the work to a regulator, eleven months later, under oath.",
  },
  "why-we-bill-on-runs-not-seats": {
    title: "Why we bill on runs, not seats. — Nexsonium Journal",
    description:
      "Seat pricing made sense when software was a tool a person used. An agent isn’t a tool — it’s headcount that happens to be software.",
  },
  "the-60-ceiling": {
    title: "The 60% ceiling. — Nexsonium Journal",
    description:
      "Every RPA program hits the same wall: the last 40% of cases carry judgment, and scripts don’t judge.",
  },
};

export const LEGAL_SLUGS = ["privacy", "terms", "dpa"] as const;
export type LegalSlug = (typeof LEGAL_SLUGS)[number];

export const LEGAL_META: Record<LegalSlug, RouteSeo> = {
  privacy: {
    title: "Privacy Policy — Nexsonium",
    description:
      "Nexsonium Private Limited’s Privacy Policy — how we collect, use, and protect data across the Nexsonium platform.",
  },
  terms: {
    title: "Terms of Service — Nexsonium",
    description: "Terms of Service governing use of the Nexsonium platform.",
  },
  dpa: {
    title: "Data Processing Agreement — Nexsonium",
    description:
      "Data Processing Agreement — subprocessors, audit rights, and data-handling commitments for Nexsonium customers.",
  },
};
```

- [ ] **Step 2: Retrofit `src/app/layout.tsx`** — add `metadataBase` and replace the static `metadata` object with the factory. Find:

```tsx
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { LazyMotion, domAnimation, MotionConfig } from "motion/react";
import { GrainOverlay } from "@/components/chrome/GrainOverlay";
import { ibmPlexMono, instrumentSans, instrumentSerif } from "@/lib/fonts";
import { LenisProvider } from "@/lib/motion/lenis";
import "./globals.css";

export const metadata: Metadata = {
  title: "NEXSONIUM — Autonomous Operations",
  description: "Nx, the element of autonomous operations.",
};
```

Replace with:

```tsx
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { LazyMotion, domAnimation, MotionConfig } from "motion/react";
import { GrainOverlay } from "@/components/chrome/GrainOverlay";
import { ibmPlexMono, instrumentSans, instrumentSerif } from "@/lib/fonts";
import { LenisProvider } from "@/lib/motion/lenis";
import { createMetadata, ROUTE_SEO, SITE_URL } from "@/lib/seo";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  ...createMetadata("/", ROUTE_SEO["/"]),
};
```

(The rest of `layout.tsx` — the `<html>`/`<body>` JSX, `MotionConfig`, `LazyMotion`, `LenisProvider`, `GrainOverlay` — is untouched by this task; Task 4 makes a second, separate edit to this same file to inject the Organization JSON-LD script.)

- [ ] **Step 3: Retrofit `src/app/platform/page.tsx`.** Find:

```tsx
export const metadata: Metadata = {
  title: "Platform — Nexsonium",
  description: "One platform, from plan to proof. Agents plan, reason, act, and produce audit-ready evidence across every system you run.",
};
```

Replace with (add the import alongside the file's existing imports):

```tsx
import { createMetadata, ROUTE_SEO } from "@/lib/seo";

export const metadata: Metadata = createMetadata("/platform", ROUTE_SEO["/platform"]);
```

- [ ] **Step 4: Retrofit `src/app/solutions/page.tsx`** (the index). Find:

```tsx
export const metadata: Metadata = {
  title: 'Solutions — Nexsonium',
  description:
    'Nx runs the same autonomous core across five operating functions — reconciliation to claims triage, each with its own systems, approval gates, and evidence trail.',
};
```

Replace with:

```tsx
import { createMetadata, ROUTE_SEO } from "@/lib/seo";

export const metadata: Metadata = createMetadata("/solutions", ROUTE_SEO["/solutions"]);
```

- [ ] **Step 5: Retrofit `src/app/solutions/[slug]/page.tsx`'s `generateMetadata`.** Find:

```tsx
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
```

Replace with (add the import alongside the file's existing imports):

```tsx
import { createMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const solution = getSolution(slug);
  if (!solution) return {};
  return createMetadata(`/solutions/${slug}`, {
    title: `${solution.name} — Nexsonium`,
    description: solution.sub,
  });
}
```

- [ ] **Step 6: Retrofit `src/app/customers/page.tsx`** (the index). Find:

```tsx
export const metadata: Metadata = {
  title: 'Customers — Nexsonium',
  description:
    'Forty-seven of the world’s largest operators run Nexsonium agents against real workflows, real systems, real audits — 31 countries, zero sandboxes.',
};
```

Replace with:

```tsx
import { createMetadata, ROUTE_SEO } from "@/lib/seo";

export const metadata: Metadata = createMetadata("/customers", ROUTE_SEO["/customers"]);
```

- [ ] **Step 7: Retrofit `src/app/customers/[slug]/page.tsx`'s `generateMetadata`.** Find:

```tsx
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
```

Replace with (add the import alongside the file's existing imports):

```tsx
import { createMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const caseStudy = getCaseStudy(slug);
  if (!caseStudy) return {};
  return createMetadata(`/customers/${slug}`, {
    title: `${caseStudy.title} — Nexsonium`,
    description: caseStudy.standfirst,
  });
}
```

- [ ] **Step 8: Retrofit `src/app/pricing/page.tsx`.** Find:

```tsx
export const metadata: Metadata = {
  title: 'Pricing — NEXSONIUM',
  description: 'You pay for completed workflow runs — verified, audited, and correct. Pilots start in 30 days.',
};
```

Replace with:

```tsx
import { createMetadata, ROUTE_SEO } from "@/lib/seo";

export const metadata: Metadata = createMetadata("/pricing", ROUTE_SEO["/pricing"]);
```

- [ ] **Step 9: Retrofit `src/app/company/page.tsx`.** By phase-10 execution time this file is phase-09's full Company page (its phase-02 stub only set `title: "Company — Nexsonium"`, no description). Find whatever `export const metadata: Metadata = { ... }` block phase-09 left, and replace it with:

```tsx
import { createMetadata, ROUTE_SEO } from "@/lib/seo";

export const metadata: Metadata = createMetadata("/company", ROUTE_SEO["/company"]);
```

- [ ] **Step 10: Retrofit `src/app/security/page.tsx`** the same way:

```tsx
import { createMetadata, ROUTE_SEO } from "@/lib/seo";

export const metadata: Metadata = createMetadata("/security", ROUTE_SEO["/security"]);
```

- [ ] **Step 11: Retrofit `src/app/demo/page.tsx`.** Find (phase-07's final version, which supersedes the phase-02 stub):

```tsx
export const metadata: Metadata = {
  title: 'Request a demo — NEXSONIUM',
  description: 'Thirty minutes, your systems, a real task. Watch Nx plan it, execute it, and hand you the evidence trail.',
};
```

Replace with:

```tsx
import { createMetadata, ROUTE_SEO } from "@/lib/seo";

export const metadata: Metadata = createMetadata("/demo", ROUTE_SEO["/demo"]);
```

- [ ] **Step 12: Retrofit `src/app/blog/page.tsx`** (the index) the same one-line way:

```tsx
import { createMetadata, ROUTE_SEO } from "@/lib/seo";

export const metadata: Metadata = createMetadata("/blog", ROUTE_SEO["/blog"]);
```

- [ ] **Step 13: Retrofit `src/app/blog/[slug]/page.tsx`'s `generateMetadata`.** This also reconciles a pre-existing typing gap: phase-02's stub used synchronous `params: { slug: string }`, but Next.js 15's App Router types every page/metadata `params` prop as a `Promise` (matching the convention already used correctly in phase-08's `solutions/[slug]` and `customers/[slug]`). Find:

```tsx
export function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Metadata {
  const entry = POSTS[params.slug as PostSlug];
  return { title: entry ? `${entry.h1} — Nexsonium Journal` : "Nexsonium" };
}
```

Replace with (add the import alongside the file's existing imports):

```tsx
import { BLOG_META, BLOG_SLUGS, createMetadata, type BlogSlug } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const meta = BLOG_META[slug as BlogSlug];
  if (!meta) return {};
  return createMetadata(`/blog/${slug}`, meta);
}
```

If this file's `default function BlogPostPage({ params })` also still destructures synchronous `params`, apply the same `Promise<{ slug: string }>` + `await params` fix there for consistency (phase-09 may have already fixed this when it built the full page — verify, don't duplicate the fix if it's already async).

- [ ] **Step 14: Retrofit `src/app/legal/[doc]/page.tsx`'s `generateMetadata`**, same reconciliation. Find:

```tsx
export function generateMetadata({
  params,
}: {
  params: { doc: string };
}): Metadata {
  const entry = LEGAL_DOCS[params.doc as LegalSlug];
  return { title: entry ? `${entry.h1} — Nexsonium` : "Nexsonium" };
}
```

Replace with (add the import alongside the file's existing imports — note this file already has a local `LegalSlug` type from its own `LEGAL_DOCS` object; import the seo.ts one under an alias to avoid a collision):

```tsx
import {
  LEGAL_META,
  createMetadata,
  type LegalSlug as SeoLegalSlug,
} from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ doc: string }>;
}): Promise<Metadata> {
  const { doc } = await params;
  const meta = LEGAL_META[doc as SeoLegalSlug];
  if (!meta) return {};
  return createMetadata(`/legal/${doc}`, meta);
}
```

Apply the same `Promise<{ doc: string }>` fix to the default-exported page component's `params` if it isn't already async (same note as Step 13).

- [ ] **Step 15: Retrofit `src/app/not-found.tsx`.** Find:

```tsx
export const metadata: Metadata = {
  title: "Undiscovered element — Nexsonium",
  robots: { index: false, follow: false },
};
```

Replace with:

```tsx
import { createMetadata } from "@/lib/seo";

export const metadata: Metadata = createMetadata("/404", {
  title: "Undiscovered element — Nexsonium",
  description: "This page isn’t on the table. The navigation above is — or start from the beginning.",
  noIndex: true,
});
```

(`"/404"` is a synthetic, never-routed pathname used only so `alternates.canonical` has a value — nothing links to it and it is never enumerated in the sitemap, Task 4.)

- [ ] **Step 16: Verify**

```powershell
Set-Location "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
npx tsc --noEmit
npm run build
```

Expected: both clean, zero TypeScript errors, all 24 routes still listed in the build's route table. This confirms every retrofit compiles before Task 2 layers OG images on top.

---

### Task 2: Per-route OG images — shared template + `next/og`, all 23 content routes

**Files:**
- Create: `src/lib/og/load-google-font.ts`, `src/lib/og/og-template.tsx`, `src/lib/og/render.ts`
- Create: `src/app/opengraph-image.tsx` (worked example — static pattern)
- Create: `src/app/solutions/[slug]/opengraph-image.tsx` (worked example — dynamic pattern)
- Create (mechanical application of the two worked examples, exact values in Step 6's table): `src/app/platform/opengraph-image.tsx`, `src/app/solutions/opengraph-image.tsx`, `src/app/customers/opengraph-image.tsx`, `src/app/customers/[slug]/opengraph-image.tsx`, `src/app/pricing/opengraph-image.tsx`, `src/app/company/opengraph-image.tsx`, `src/app/security/opengraph-image.tsx`, `src/app/demo/opengraph-image.tsx`, `src/app/blog/opengraph-image.tsx`, `src/app/blog/[slug]/opengraph-image.tsx`, `src/app/legal/[doc]/opengraph-image.tsx`

`not-found.tsx` gets **no** OG image file — see Design decision D1.

- [ ] **Step 1: Write `src/lib/og/load-google-font.ts`**

```ts
// src/lib/og/load-google-font.ts
//
// Fetches a Google Font as raw TTF bytes for next/og's ImageResponse
// (Satori requires ttf/otf/woff — never woff2, and has no access to
// system fonts or next/font). Google's css2 API serves woff2 to
// browser-like Accept headers but falls back to `format('truetype')` for
// unrecognized clients — a bare Edge-runtime fetch() qualifies, so this
// reliably receives a ttf `src` url with no version-pinned gstatic URL to
// rot. See Design decision D4.

export async function loadGoogleFont(
  family: string,
  text: string,
): Promise<ArrayBuffer> {
  const params = new URLSearchParams({ family, text });
  const css = await fetch(`https://fonts.googleapis.com/css2?${params}`).then(
    (res) => res.text(),
  );
  const match = css.match(
    /src: url\(([^)]+)\) format\('(opentype|truetype)'\)/,
  );
  if (!match) {
    throw new Error(`loadGoogleFont: no ttf/otf resource found for "${family}"`);
  }
  const res = await fetch(match[1]);
  if (!res.ok) {
    throw new Error(
      `loadGoogleFont: failed to fetch font binary for "${family}" (${res.status})`,
    );
  }
  return res.arrayBuffer();
}
```

- [ ] **Step 2: Write `src/lib/og/og-template.tsx`**

```tsx
// src/lib/og/og-template.tsx
//
// Shared OG image layout. next/og's ImageResponse is rendered by Satori —
// a subset of CSS via inline styles, NOT Tailwind classes and NOT
// globals.css's CSS custom properties; every color below is a literal
// tokens.md §1 hex/rgba value, copied by hand. Brand recipe: ink-0
// background, a warm aurum radial glow (tokens.md §8.2 floor: never below
// 6% alpha — this uses 14%, matching the hero/CTA "warm glows 7-8%" rule
// scaled for a small-viewport share card) behind the Nx tile, a
// deterministic diagonal-stripe "grain hint" (Satori has no feTurbulence
// filter support, so this substitutes for GrainOverlay's real SVG
// filter, not a byte-identical port of it), the Nx tile (nav-style:
// border + glyph, tokens.md §7), a mono eyebrow in aurum — the card's ONE
// aurum accent, honoring tokens.md §1's "max one appearance per
// viewport" rule here too — and the route's title in Instrument Serif.

import type { ReactNode } from "react";

const COLOR = {
  ink0: "#070709",
  hairlineStrong: "rgba(232,226,214,0.14)",
  paper: "#E9E4D8",
  paperFaint: "#56544D",
  aurum: "#C9A961",
  aurumGlow: "rgba(201,169,97,0.14)",
} as const;

export interface OgTemplateProps {
  eyebrow: string;
  title: string;
}

export function ogTemplate({ eyebrow, title }: OgTemplateProps): ReactNode {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        width: "1200px",
        height: "630px",
        padding: "72px",
        backgroundColor: COLOR.ink0,
        backgroundImage: `radial-gradient(ellipse 900px 600px at 15% 10%, ${COLOR.aurumGlow}, transparent 60%)`,
        position: "relative",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "repeating-linear-gradient(45deg, rgba(232,226,214,0.025) 0px, rgba(232,226,214,0.025) 1px, transparent 1px, transparent 3px)",
        }}
      />

      <div
        style={{
          display: "flex",
          width: "64px",
          height: "64px",
          alignItems: "center",
          justifyContent: "center",
          border: `1px solid ${COLOR.hairlineStrong}`,
          fontFamily: "Instrument Serif",
          fontSize: "34px",
          color: COLOR.paper,
        }}
      >
        Nx
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        <div
          style={{
            display: "flex",
            fontFamily: "IBM Plex Mono",
            fontSize: "22px",
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            color: COLOR.aurum,
          }}
        >
          {eyebrow}
        </div>
        <div
          style={{
            display: "flex",
            fontFamily: "Instrument Serif",
            fontSize: "64px",
            lineHeight: 1.08,
            letterSpacing: "-0.02em",
            color: COLOR.paper,
            maxWidth: "980px",
          }}
        >
          {title}
        </div>
        <div
          style={{
            display: "flex",
            fontFamily: "IBM Plex Mono",
            fontSize: "18px",
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            color: COLOR.paperFaint,
          }}
        >
          NEXSONIUM · AUTONOMOUS OPERATIONS
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Write `src/lib/og/render.ts`** — the per-route convenience wrapper (font loading + `ImageResponse` construction in one call)

```ts
// src/lib/og/render.ts
import { ImageResponse } from "next/og";
import { loadGoogleFont } from "./load-google-font";
import { ogTemplate, type OgTemplateProps } from "./og-template";

export const OG_SIZE = { width: 1200, height: 630 } as const;

export async function renderOgImage({ eyebrow, title }: OgTemplateProps) {
  const [serif, mono] = await Promise.all([
    loadGoogleFont("Instrument+Serif", title),
    loadGoogleFont(
      "IBM+Plex+Mono",
      `${eyebrow} NEXSONIUM · AUTONOMOUS OPERATIONS`,
    ),
  ]);
  return new ImageResponse(ogTemplate({ eyebrow, title }), {
    ...OG_SIZE,
    fonts: [
      { name: "Instrument Serif", data: serif, style: "normal", weight: 400 },
      { name: "IBM Plex Mono", data: mono, style: "normal", weight: 400 },
    ],
  });
}
```

- [ ] **Step 4: Worked example 1 (static route) — `src/app/opengraph-image.tsx`**

```tsx
// src/app/opengraph-image.tsx
import { renderOgImage, OG_SIZE } from "@/lib/og/render";
import { ROUTE_SEO } from "@/lib/seo";

export const runtime = "edge";
export const alt = "NEXSONIUM — Autonomous Operations";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image() {
  return renderOgImage({
    eyebrow: "Nx · ENTERPRISE AI AGENTS",
    title: ROUTE_SEO["/"].title,
  });
}
```

- [ ] **Step 5: Worked example 2 (dynamic route) — `src/app/solutions/[slug]/opengraph-image.tsx`**

```tsx
// src/app/solutions/[slug]/opengraph-image.tsx
import { renderOgImage, OG_SIZE } from "@/lib/og/render";
import { SOLUTIONS, getSolution } from "@/data/solutions";

export const runtime = "edge";
export const alt = "Nexsonium Solutions";
export const size = OG_SIZE;
export const contentType = "image/png";

// Redundant with the sibling page.tsx's own generateStaticParams (Next
// auto-applies a dynamic segment's static params to its opengraph-image
// file too) — declared explicitly anyway so this file's build-time
// behavior is self-evident and never depends on trusting that inheritance
// silently. Harmless if Next dedupes it against the page's own list.
export function generateStaticParams() {
  return SOLUTIONS.map((solution) => ({ slug: solution.slug }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const solution = getSolution(slug);
  return renderOgImage({
    eyebrow: `SOLUTIONS · ${solution?.navLabel ?? slug.toUpperCase()}`,
    title: solution?.h1 ?? "Nexsonium Solutions",
  });
}
```

- [ ] **Step 6: Apply the same two patterns to the remaining 9 routes.** For every STATIC route below, copy Step 4's file verbatim, changing only the `eyebrow` string and the `ROUTE_SEO[...]` key (title source):

| File | `eyebrow` | Title source |
|---|---|---|
| `src/app/platform/opengraph-image.tsx` | `"PLATFORM"` | `ROUTE_SEO["/platform"].title` |
| `src/app/solutions/opengraph-image.tsx` | `"SOLUTIONS"` | `ROUTE_SEO["/solutions"].title` |
| `src/app/customers/opengraph-image.tsx` | `"CUSTOMERS"` | `ROUTE_SEO["/customers"].title` |
| `src/app/pricing/opengraph-image.tsx` | `"PRICING"` | `ROUTE_SEO["/pricing"].title` |
| `src/app/company/opengraph-image.tsx` | `"COMPANY"` | `ROUTE_SEO["/company"].title` |
| `src/app/security/opengraph-image.tsx` | `"SECURITY"` | `ROUTE_SEO["/security"].title` |
| `src/app/demo/opengraph-image.tsx` | `"REQUEST A DEMO"` | `ROUTE_SEO["/demo"].title` |
| `src/app/blog/opengraph-image.tsx` | `"JOURNAL"` | `ROUTE_SEO["/blog"].title` |

(`alt` for each: reuse the same title string. Import `ROUTE_SEO` from `@/lib/seo` instead of `getSolution`/`SOLUTIONS`.)

For the 3 remaining DYNAMIC routes, copy Step 5's file, swapping the data source and slug param name:

- [ ] **`src/app/customers/[slug]/opengraph-image.tsx`** — imports `CASE_STUDIES`, `getCaseStudy` from `@/data/case-studies`; `generateStaticParams` returns `CASE_STUDIES.map((cs) => ({ slug: cs.slug }))`; `Image` eyebrow is the constant `"CUSTOMERS · CASE STUDY"`, title is `caseStudy?.title ?? "Nexsonium Customers"`, `alt = "Nexsonium Customers"`.

  ```tsx
  // src/app/customers/[slug]/opengraph-image.tsx
  import { renderOgImage, OG_SIZE } from "@/lib/og/render";
  import { CASE_STUDIES, getCaseStudy } from "@/data/case-studies";

  export const runtime = "edge";
  export const alt = "Nexsonium Customers";
  export const size = OG_SIZE;
  export const contentType = "image/png";

  export function generateStaticParams() {
    return CASE_STUDIES.map((cs) => ({ slug: cs.slug }));
  }

  export default async function Image({
    params,
  }: {
    params: Promise<{ slug: string }>;
  }) {
    const { slug } = await params;
    const caseStudy = getCaseStudy(slug);
    return renderOgImage({
      eyebrow: "CUSTOMERS · CASE STUDY",
      title: caseStudy?.title ?? "Nexsonium Customers",
    });
  }
  ```

- [ ] **`src/app/blog/[slug]/opengraph-image.tsx`** — imports `BLOG_SLUGS`, `BLOG_META` from `@/lib/seo`; eyebrow constant `"JOURNAL"`; title strips the `BLOG_META` entry's `" — Nexsonium Journal"` suffix so the card shows the bare headline.

  ```tsx
  // src/app/blog/[slug]/opengraph-image.tsx
  import { renderOgImage, OG_SIZE } from "@/lib/og/render";
  import { BLOG_META, BLOG_SLUGS, type BlogSlug } from "@/lib/seo";

  export const runtime = "edge";
  export const alt = "Nexsonium Journal";
  export const size = OG_SIZE;
  export const contentType = "image/png";

  export function generateStaticParams() {
    return BLOG_SLUGS.map((slug) => ({ slug }));
  }

  export default async function Image({
    params,
  }: {
    params: Promise<{ slug: string }>;
  }) {
    const { slug } = await params;
    const meta = BLOG_META[slug as BlogSlug];
    return renderOgImage({
      eyebrow: "JOURNAL",
      title: meta?.title.replace(" — Nexsonium Journal", "") ?? "Nexsonium Journal",
    });
  }
  ```

- [ ] **`src/app/legal/[doc]/opengraph-image.tsx`** — imports `LEGAL_SLUGS`, `LEGAL_META` from `@/lib/seo`; param name is `doc` (matching the route folder `[doc]`, not `slug`); eyebrow constant `"LEGAL"`; title strips the `" — Nexsonium"` suffix.

  ```tsx
  // src/app/legal/[doc]/opengraph-image.tsx
  import { renderOgImage, OG_SIZE } from "@/lib/og/render";
  import { LEGAL_META, LEGAL_SLUGS, type LegalSlug } from "@/lib/seo";

  export const runtime = "edge";
  export const alt = "Nexsonium Legal";
  export const size = OG_SIZE;
  export const contentType = "image/png";

  export function generateStaticParams() {
    return LEGAL_SLUGS.map((doc) => ({ doc }));
  }

  export default async function Image({
    params,
  }: {
    params: Promise<{ doc: string }>;
  }) {
    const { doc } = await params;
    const meta = LEGAL_META[doc as LegalSlug];
    return renderOgImage({
      eyebrow: "LEGAL",
      title: meta?.title.replace(" — Nexsonium", "") ?? "Nexsonium Legal",
    });
  }
  ```

- [ ] **Step 7: Verify**

```powershell
npx tsc --noEmit
npm run build
```

Expected: clean build; the route table lists an `opengraph-image` entry under `/`, `/platform`, `/solutions`, `/solutions/[slug]`, `/customers`, `/customers/[slug]`, `/pricing`, `/company`, `/security`, `/demo`, `/blog`, `/blog/[slug]`, and `/legal/[doc]` — 13 file locations covering all 23 content routes (the 5 solution slugs, 3 case studies, 3 blog posts, and 3 legal docs each share one dynamic file). Spot-check at least 3 in a browser once `npm run dev` is up: `http://localhost:3000/opengraph-image`, `http://localhost:3000/solutions/finance/opengraph-image`, `http://localhost:3000/blog/the-60-ceiling/opengraph-image` — each must render a 1200×630 PNG with the ink background, Nx tile, aurum eyebrow, and correct title text, with no missing-font tofu glyphs (confirms `load-google-font.ts`'s fetch succeeded).

---

### Task 3: Favicon suite from the Nx tile — `icon.tsx` + `apple-icon.tsx`

**Files:**
- Create: `src/app/icon.tsx`, `src/app/apple-icon.tsx`

tokens.md §7's full tile (atomic-number slot, mass slot, "NEXSONIUM"/"AUTONOMOUS OPERATIONS" mono captions) is illegible at 32px and 180px — this is exactly what tokens.md's own **"Nav variant: border + Nx only, 34px"** rule exists for, and it's what `NxTile`'s `variant="nav"` already renders in the app chrome (phase-02). Both files below use that same simplified recipe: `ink-0` background, `hairline-strong` border, centered serif "Nx" — reusing `load-google-font.ts` from Task 2 so the glyph is genuinely Instrument Serif rather than Satori's generic fallback (Satori has no access to system/OS fonts).

- [ ] **Step 1: Write `src/app/icon.tsx`** (32×32 — browser tab / bookmarks)

```tsx
// src/app/icon.tsx
//
// tokens.md §7's "Nav variant: border + Nx only, 34px" rule, rendered at
// favicon size. Full-tile fine print (atomic number, mass, mono captions)
// is illegible this small — this simplified recipe is the correct read of
// "favicon suite from the Nx tile", not a scaled-down full tile.

import { ImageResponse } from "next/og";
import { loadGoogleFont } from "@/lib/og/load-google-font";

export const runtime = "edge";
export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default async function Icon() {
  const serif = await loadGoogleFont("Instrument+Serif", "Nx");
  return new ImageResponse(
    (
      <div
        style={{
          width: "32px",
          height: "32px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#070709",
          border: "1px solid rgba(232,226,214,0.14)",
        }}
      >
        <span
          style={{
            fontFamily: "Instrument Serif",
            fontSize: "20px",
            color: "#E9E4D8",
          }}
        >
          Nx
        </span>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Instrument Serif", data: serif, style: "normal", weight: 400 },
      ],
    },
  );
}
```

- [ ] **Step 2: Write `src/app/apple-icon.tsx`** (180×180 — iOS home-screen icon; Apple applies its own rounded-corner mask, so this fills the full square with no transparency)

```tsx
// src/app/apple-icon.tsx
import { ImageResponse } from "next/og";
import { loadGoogleFont } from "@/lib/og/load-google-font";

export const runtime = "edge";
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default async function AppleIcon() {
  const serif = await loadGoogleFont("Instrument+Serif", "Nx");
  return new ImageResponse(
    (
      <div
        style={{
          width: "180px",
          height: "180px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#070709",
          border: "3px solid rgba(232,226,214,0.14)",
        }}
      >
        <span
          style={{
            fontFamily: "Instrument Serif",
            fontSize: "104px",
            color: "#E9E4D8",
          }}
        >
          Nx
        </span>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Instrument Serif", data: serif, style: "normal", weight: 400 },
      ],
    },
  );
}
```

- [ ] **Step 3: Verify**

```powershell
npx tsc --noEmit
npm run build
```

Expected: clean build; route table lists `/icon` and `/apple-icon`. With `npm run dev` running, confirm in a browser: `http://localhost:3000/icon` renders a 32×32 PNG, `http://localhost:3000/apple-icon` a 180×180 PNG, both ink-background with a crisp serif "Nx" (no tofu — confirms the font fetch succeeded here too). Also load `http://localhost:3000/` directly and check the browser tab shows the icon (Next auto-injects the `<link rel="icon">`/`<link rel="apple-touch-icon">` tags from these file conventions — no manual `<head>` wiring needed).

---

### Task 4: `src/app/sitemap.ts` + `src/app/robots.ts` + Organization JSON-LD

**Files:**
- Create: `src/app/sitemap.ts`, `src/app/robots.ts`
- Modify: `src/lib/seo.ts` (append `ORGANIZATION_JSON_LD`), `src/app/layout.tsx` (second edit — render it)

- [ ] **Step 1: Write `src/app/sitemap.ts`** — enumerates all 23 content routes from the same registries each dynamic route's own `generateStaticParams` uses, so it cannot drift (master plan requirement) or disagree with itself

```ts
// src/app/sitemap.ts
//
// Every path here must exist in design/linkmap.md's 23 content routes.
// Phase-11's QA sweep (scripts/_qa-helpers.mjs enumerateRoutes) fetches
// this file's live /sitemap.xml output and cross-checks it against
// design/linkmap.md, failing loudly on drift — and Task 7 of this phase
// (sitemap-route-gate.mjs) enforces the master plan's literal R2-6
// assertion right now, not just at phase-11.
//
// not-found is deliberately absent — a sitemap must never list an error
// page (src/app/not-found.tsx already sets robots: {index:false,
// follow:false}, Task 1 Step 15). /styleguide is deliberately absent too
// — it's dev-only, 404s in production, and already noindex (phase-01's
// own "PHASE-10 TODO" comment on that file is satisfied here, by
// omission — no edit to phase-01's file needed).

import type { MetadataRoute } from "next";
import { SITE_URL, BLOG_SLUGS, LEGAL_SLUGS } from "@/lib/seo";
import { SOLUTIONS } from "@/data/solutions";
import { CASE_STUDIES } from "@/data/case-studies";

const STATIC_ROUTES = [
  "/",
  "/platform",
  "/solutions",
  "/customers",
  "/pricing",
  "/company",
  "/security",
  "/demo",
  "/blog",
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES.map((path) => ({
    url: `${SITE_URL}${path}`,
    lastModified: now,
    changeFrequency: path === "/blog" ? "weekly" : "monthly",
    priority: path === "/" ? 1 : 0.8,
  }));

  const solutionEntries: MetadataRoute.Sitemap = SOLUTIONS.map((s) => ({
    url: `${SITE_URL}/solutions/${s.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const caseStudyEntries: MetadataRoute.Sitemap = CASE_STUDIES.map((cs) => ({
    url: `${SITE_URL}/customers/${cs.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const blogEntries: MetadataRoute.Sitemap = BLOG_SLUGS.map((slug) => ({
    url: `${SITE_URL}/blog/${slug}`,
    lastModified: now,
    changeFrequency: "yearly",
    priority: 0.6,
  }));

  const legalEntries: MetadataRoute.Sitemap = LEGAL_SLUGS.map((doc) => ({
    url: `${SITE_URL}/legal/${doc}`,
    lastModified: now,
    changeFrequency: "yearly",
    priority: 0.3,
  }));

  // 9 static + 5 solutions + 3 case studies + 3 blog + 3 legal = 23.
  return [
    ...staticEntries,
    ...solutionEntries,
    ...caseStudyEntries,
    ...blogEntries,
    ...legalEntries,
  ];
}
```

- [ ] **Step 2: Write `src/app/robots.ts`**

```ts
// src/app/robots.ts
import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // /styleguide is already noindex + 404s in production (phase-01) —
        // this is defense in depth, not the only line of defense.
        disallow: ["/styleguide"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
```

- [ ] **Step 3: Append `ORGANIZATION_JSON_LD` to `src/lib/seo.ts`**

```ts
// Appended to src/lib/seo.ts (Task 4). Organization structured data,
// rendered once in the root layout (Step 4 below). registeredOffice/cin
// are explicit, flagged placeholders (see data/site.ts's ENTITY, phase-00
// Task 11) — schema.org has no dedicated CIN property, so it is omitted
// here rather than mis-typed into a generic field; the footer/legal pages
// carry it as visible text instead. sameAs is intentionally empty, not
// filled with fabricated profile URLs — uncomment each line only once a
// real profile exists.
export const ORGANIZATION_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Nexsonium Private Limited",
  legalName: "Nexsonium Private Limited",
  url: SITE_URL,
  logo: `${SITE_URL}/apple-icon`,
  foundingDate: "2022",
  sameAs: [
    // "https://www.linkedin.com/company/nexsonium",
    // "https://twitter.com/nexsonium",
  ],
} as const;
```

- [ ] **Step 4: Second edit to `src/app/layout.tsx`** — render the JSON-LD once, in `<body>`, before `children`. Find:

```tsx
      <body className="bg-ink-0 font-sans text-paper antialiased">
        <MotionConfig reducedMotion="user">
```

Replace with (add `ORGANIZATION_JSON_LD` to the existing `@/lib/seo` import from Task 1 Step 2):

```tsx
      <body className="bg-ink-0 font-sans text-paper antialiased">
        <script
          type="application/ld+json"
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: JSON.stringify(ORGANIZATION_JSON_LD) }}
        />
        <MotionConfig reducedMotion="user">
```

- [ ] **Step 5: Verify**

```powershell
npx tsc --noEmit
npm run build
npm run start
```

In a second terminal, with the server running:

```powershell
(Invoke-WebRequest "http://localhost:3000/sitemap.xml").Content | Select-String "<loc>" | Measure-Object
(Invoke-WebRequest "http://localhost:3000/robots.txt").Content
```

Expected: `/sitemap.xml` returns valid XML with **exactly 23** `<loc>` entries; `/robots.txt` lists `Allow: /`, `Disallow: /styleguide`, and `Sitemap: https://nexsonium.com/sitemap.xml` (or the real `NEXT_PUBLIC_SITE_URL` if set locally). View source on `http://localhost:3000/` and confirm one `<script type="application/ld+json">` block containing the Organization JSON is present in `<body>`, and that `<head>` now carries `<link rel="canonical" ...>` plus `og:title`/`og:image`/`twitter:card` meta tags (the `openGraph.images` auto-merge from Task 2 becomes visible here for the first time).

---

### Task 5: `scripts/check-content.mjs` — curly-quote + NUMBERS LEDGER gate (blog bodies included)

**Files:**
- Modify: `design/copy.md` (patch the 6 missing ledger rows found by this task — Design decision D5)
- Create: `scripts/check-content.mjs`
- Modify: `package.json` (add the `check-content` script)

- [ ] **Step 1: Patch `design/copy.md`'s `## NUMBERS LEDGER` section.** Append these 6 rows (each a real, single-meaning ledger entry — not a script-level exception; see D5 for the full reasoning per row):

```markdown
- **39** — logo wall "+ 39 MORE IN PRODUCTION" (§1); 8 named + 39 = 47 ✓
- **2** — SOC 2 Type II, compliance certification name (§1 Trust badges, §10 footer compliance badges, sitewide)
- **27001** — ISO 27001, compliance certification name (§1, §10, §8 Security)
- **2022** — founding year (Nx tile atomic-number slot tokens.md §7; footer legal line §10; manifesto sign-off §6)
- **2026** — current copyright year (footer legal line §10; distinct meaning from the 2022 founding year)
- **284.07** — Nx tile "atomic mass" flavor slot (tokens.md §7; decorative, appears in every Nx tile render + footer legal line)
```

- [ ] **Step 2: Write `scripts/check-content.mjs`**

```js
// scripts/check-content.mjs
//
// Believability gate (master plan phase-10 scope item 4 / item 6 "the
// believability automation flywheel"): crawls the BUILT, RUNNING
// production site with a real headless browser (Playwright — already a
// project dependency since phase-00's extract-export.mjs), reads each
// route's rendered text, and fails (exit 1) on:
//
//   (a) any straight quote ' or " in that text (curly ’ ‘ “ ” only —
//       tokens.md §2's typographic-hygiene rule; believability-audit-v2
//       §B: "no stray straight quotes/apostrophes in rendered copy");
//   (b) any numeral token not present in the whitelist built from
//       design/copy.md's `## NUMBERS LEDGER` section PLUS
//       design/copy-v1.2-addendum.md's `## 3. NUMBERS-LEDGER
//       RECONCILIATION (LEDGER DELTA)` table's ADD/KEEP rows (master
//       plan: "check-content.mjs extended to cover blog body content —
//       no rendered number anywhere outside the ledger").
//
// Routes checked: the live 23-URL /sitemap.xml list (Task 4) plus a
// guaranteed-missing URL to also scrutinize the not-found route's copy
// (same probe technique as crawl-links.mjs) — 24 routes total.
//
// Structural exemption (script-level only — see Design decision D6): a
// bare two-character "01".."09" is a mono-label section/pillar INDEX per
// tokens.md §2's own documented convention, never a business-metric
// claim, and far too repetitive (every section eyebrow, every Solution's
// 3 pillars) to ledger individually. Nothing else is exempted here —
// every other numeral must trace to the ledger. Design decision D5
// patches the 6 real, pre-existing ledger gaps this script surfaced
// (Task 5 Step 1) directly into design/copy.md, not into this script.
//
// Uses document.body.innerText, not textContent — textContent would walk
// into the Organization JSON-LD <script type="application/ld+json">
// (Task 4), a blob that is nothing but straight double-quotes. innerText
// approximates actually-rendered text (see Design decision D7).
//
// Run: npm run check-content  (drives its own build + `next start`, same
// self-contained pattern as scripts/crawl-links.mjs — no server needs to
// be pre-running).

import { chromium } from "playwright";
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const PORT = 4312;
const ORIGIN = `http://localhost:${PORT}`;

const NUMBER_RE = /\d[\d,]*(?:\.\d+)?/g;
const STRUCTURAL_INDEX_RE = /^0[1-9]$/;
const STRAIGHT_QUOTE_RE = /['"]/g;

function extractNumbers(text) {
  const matches = text.match(NUMBER_RE) ?? [];
  return matches
    .map((tok) => tok.replace(/^,+|,+$/g, ""))
    .filter((tok) => tok.length > 0 && !STRUCTURAL_INDEX_RE.test(tok));
}

// ---------------------------------------------------------------------------
// 1. Build the NUMBERS LEDGER whitelist from design/copy.md + the v1.2
//    addendum's LEDGER DELTA table.
// ---------------------------------------------------------------------------

function buildWhitelist() {
  const whitelist = new Set();

  const copyMd = readFileSync(resolve(ROOT, "design", "copy.md"), "utf8");
  const afterHeading = copyMd.split(/^## NUMBERS LEDGER.*/m)[1] ?? "";
  const ledgerBody = afterHeading.split(/^## /m)[0] ?? afterHeading;
  for (const n of extractNumbers(ledgerBody)) whitelist.add(n);

  const addendumPath = resolve(ROOT, "design", "copy-v1.2-addendum.md");
  let addendum = "";
  try {
    addendum = readFileSync(addendumPath, "utf8");
  } catch {
    console.warn(
      "check-content: design/copy-v1.2-addendum.md not found — skipping LEDGER DELTA (expected only if phase-00 Task 11 has not run yet).",
    );
  }
  if (addendum) {
    const afterDeltaHeading = addendum.split(
      /^## 3\. NUMBERS-LEDGER RECONCILIATION.*/m,
    )[1] ?? "";
    const deltaBody = afterDeltaHeading.split(/^## /m)[0] ?? afterDeltaHeading;
    const rows = deltaBody
      .split("\n")
      .filter((line) => line.trim().startsWith("|"))
      .map((line) =>
        line
          .split("|")
          .map((cell) => cell.trim())
          .filter((cell) => cell.length > 0),
      );
    // | Number | Where it appears | In copy.md ledger? | Action | — this
    // column order is fixed by phase-00 Task 11's own skeleton; if a
    // future edit reorders it, update the destructure below to match.
    for (const cells of rows) {
      if (cells.length < 2) continue;
      const [numberCell, , , actionCell = ""] = cells;
      if (/^-+$/.test(numberCell)) continue; // markdown separator row
      if (/^number$/i.test(numberCell)) continue; // header row
      if (!/^ADD/i.test(actionCell) && !/^KEEP/i.test(actionCell)) continue; // skip STRIP rows
      for (const n of extractNumbers(numberCell)) whitelist.add(n);
    }
  }

  return whitelist;
}

// ---------------------------------------------------------------------------
// 2. Crawl the running site, checking every route's rendered text.
// ---------------------------------------------------------------------------

async function waitForServer(maxAttempts = 60) {
  for (let i = 0; i < maxAttempts; i++) {
    try {
      const res = await fetch(ORIGIN + "/");
      if (res.ok) return true;
    } catch {
      /* not up yet */
    }
    await sleep(1000);
  }
  throw new Error(`Server did not become ready on ${ORIGIN}`);
}

async function getRoutesToCheck() {
  const xml = await (await fetch(ORIGIN + "/sitemap.xml")).text();
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
  const paths = locs.map((u) => {
    try {
      return new URL(u).pathname;
    } catch {
      return u;
    }
  });
  // The sitemap never lists not-found (correct — Task 4) but its copy is
  // real, shipped, user-facing text too; check it via a guaranteed-
  // unmatched URL, same probe technique crawl-links.mjs uses.
  return [...paths, "/this-route-does-not-exist-nx-content-probe"];
}

function run(cmd, args) {
  return new Promise((res, reject) => {
    const child = spawn(cmd, args, { stdio: "inherit", shell: true });
    child.on("exit", (code) =>
      code === 0 ? res() : reject(new Error(`${cmd} ${args.join(" ")} exited ${code}`)),
    );
  });
}

async function main() {
  const whitelist = buildWhitelist();
  console.log(`check-content: ${whitelist.size} whitelisted numeral(s) from the ledger.`);

  console.log("check-content: building...");
  await run("npm", ["run", "build"]);

  console.log("check-content: starting production server on", ORIGIN);
  const server = spawn("npx", ["next", "start", "-p", String(PORT)], {
    stdio: "inherit",
    shell: true,
  });

  const offenders = [];

  try {
    await waitForServer();
    const routes = await getRoutesToCheck();
    console.log(`check-content: checking ${routes.length} routes...`);

    const browser = await chromium.launch();
    const page = await browser.newPage();

    for (const path of routes) {
      await page.goto(ORIGIN + path, { waitUntil: "networkidle", timeout: 45000 });
      const text = await page.evaluate(() => document.body.innerText ?? "");

      const quoteRe = new RegExp(STRAIGHT_QUOTE_RE);
      let match;
      while ((match = quoteRe.exec(text)) !== null) {
        const start = Math.max(0, match.index - 30);
        const context = text.slice(start, match.index + 30).replace(/\s+/g, " ");
        offenders.push({
          route: path,
          kind: "straight-quote",
          detail: match[0],
          context: `…${context}…`,
        });
      }

      for (const n of extractNumbers(text)) {
        if (!whitelist.has(n)) {
          const idx = text.indexOf(n);
          const start = Math.max(0, idx - 30);
          const context = text.slice(start, idx + n.length + 30).replace(/\s+/g, " ");
          offenders.push({
            route: path,
            kind: "unledgered-number",
            detail: n,
            context: `…${context}…`,
          });
        }
      }
    }

    await browser.close();
  } finally {
    server.kill();
  }

  if (offenders.length > 0) {
    console.error(`\nFAIL — ${offenders.length} offender(s):\n`);
    for (const o of offenders) {
      console.error(`  [${o.kind}] ${o.route} :: "${o.detail}" — ${o.context}`);
    }
    console.error(
      "\nStraight quotes: replace with curly (’ ‘ “ ”) in the source copy file (data/*.ts / design/copy.md).",
    );
    console.error(
      "Unledgered numbers: either fix a typo/invented number in the source, or add a\n" +
        "single-meaning row to design/copy.md's NUMBERS LEDGER (or the v1.2 addendum's\n" +
        "LEDGER DELTA table for legal/blog-body numbers) and re-run.",
    );
    process.exitCode = 1;
  } else {
    console.log("\nPASS — zero straight quotes, zero unledgered numbers, across all routes.");
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
```

- [ ] **Step 3: Add the `check-content` script to `package.json`**

```json
    "check-content": "node scripts/check-content.mjs"
```

- [ ] **Step 4: Run the gate**

```powershell
npm run check-content
```

Expected: `PASS — zero straight quotes, zero unledgered numbers, across all routes.` If it instead reports offenders, triage by `kind`: `straight-quote` means a literal `'`/`"` slipped into a `data/*.ts` string (fix at the source file, not here) — `unledgered-number` means either a genuine typo/invented figure (fix the source) or a real number that's missing from the ledger (add a row to `design/copy.md`, same pattern as Step 1's 6-row patch, or to the addendum's LEDGER DELTA table if the number lives in an extracted legal/blog body). Re-run until clean.

---

### Task 6: Re-run `scripts/crawl-links.mjs` — zero dead links across the completed site

**Files:** none created — this re-runs the script phase-02 already authored, now that Tasks 1–5 have added new App Router files (`sitemap.ts`, `robots.ts`, `icon.tsx`, `apple-icon.tsx`, every `opengraph-image.tsx`).

- [ ] **Step 1: Run the existing gate**

```powershell
npm run crawl
```

- [ ] **Step 2: Confirm nothing regressed.** Expected output is unchanged from phase-02's original run:

```
23 crawled + 1 (404 probe) = 24 total

PASS — zero dead links, 24/24 routes verified.
```

Metadata-only files (`sitemap.ts` → `/sitemap.xml`, `robots.ts` → `/robots.txt`, `icon.tsx`/`apple-icon.tsx` → `/icon`/`/apple-icon`, every `opengraph-image.tsx` → `/**/opengraph-image`) are never linked via `<a href>` from any page, so `crawl-links.mjs`'s BFS never discovers or counts them — they cannot change this number. If the count or PASS status changed, the regression is in Task 1–5's page edits (a broken `<Link>`, a typo'd href), not in this script — bisect by re-checking each Task's Step "Verify" build output.

---

### Task 7: R2-6 gate — `scripts/sitemap-route-gate.mjs`

**Files:**
- Create: `scripts/sitemap-route-gate.mjs`
- Modify: `package.json` (add the `sitemap-gate` script)

Master plan **R2-6**: *"gate: sitemap URL count === live route count reported by crawl-links.mjs."* Per Design decision D2, "live route count" means the 23 real crawlable content routes (`crawl-links.mjs`'s raw 24 includes a synthetic 404 probe that is not a link and must never appear in a sitemap). This script is self-contained (build → its own `next start` → its own BFS crawl → fetch `/sitemap.xml` → teardown) rather than importing `crawl-links.mjs`, which has no exports and always kills its own server before returning — there is nothing left running to reuse a result from.

- [ ] **Step 1: Write `scripts/sitemap-route-gate.mjs`**

```js
// scripts/sitemap-route-gate.mjs
//
// R2-6: assert sitemap.ts's URL count equals the live route count. "Live
// route count" means the real crawlable content routes — crawl-links.mjs
// reports "23 crawled + 1 (404 probe) = 24 total", but the +1 is a
// synthetic check that an unknown URL 404s, not a link anyone can
// navigate to, and a sitemap must never list an error page (src/app/
// not-found.tsx already sets robots: {index:false, follow:false}, Task 1
// Step 15). So this gate compares: sitemap.xml <loc> count === the
// BFS-crawled real internal-link count (excludes the synthetic probe).
// See Design decision D2 for the full reasoning.
//
// Run: npm run sitemap-gate

import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const PORT = 4311;
const ORIGIN = `http://localhost:${PORT}`;
const HREF_RE = /<a\s+[^>]*?href="([^"]+)"/gi;

function isInternal(href) {
  if (!href) return false;
  if (href.startsWith("#")) return false;
  if (href.startsWith("mailto:") || href.startsWith("tel:")) return false;
  if (/^https?:\/\//i.test(href) && !href.startsWith(ORIGIN)) return false;
  return true;
}

function normalize(href) {
  const withoutOrigin = href.startsWith(ORIGIN) ? href.slice(ORIGIN.length) : href;
  const withoutHash = withoutOrigin.split("#")[0];
  const withoutQuery = withoutHash.split("?")[0];
  if (withoutQuery === "") return "/";
  return withoutQuery.length > 1 && withoutQuery.endsWith("/")
    ? withoutQuery.slice(0, -1)
    : withoutQuery;
}

async function waitForServer(maxAttempts = 60) {
  for (let i = 0; i < maxAttempts; i++) {
    try {
      const res = await fetch(ORIGIN + "/");
      if (res.ok) return true;
    } catch {
      /* not up yet */
    }
    await sleep(1000);
  }
  throw new Error(`Server did not become ready on ${ORIGIN}`);
}

async function crawlContentRoutes() {
  const visited = new Set();
  const queue = ["/"];
  while (queue.length > 0) {
    const path = queue.shift();
    if (visited.has(path)) continue;
    visited.add(path);
    let res;
    try {
      res = await fetch(ORIGIN + path);
    } catch {
      continue;
    }
    if (res.status !== 200) continue;
    const html = await res.text();
    let match;
    while ((match = HREF_RE.exec(html)) !== null) {
      const raw = match[1];
      if (!isInternal(raw)) continue;
      const asAbsolute = raw.startsWith("/") || raw.startsWith("http") ? raw : `/${raw}`;
      const next = normalize(asAbsolute);
      if (!visited.has(next) && !queue.includes(next)) queue.push(next);
    }
  }
  return visited;
}

function run(cmd, args) {
  return new Promise((res, reject) => {
    const child = spawn(cmd, args, { stdio: "inherit", shell: true });
    child.on("exit", (code) =>
      code === 0 ? res() : reject(new Error(`${cmd} ${args.join(" ")} exited ${code}`)),
    );
  });
}

async function main() {
  console.log("sitemap-gate: building...");
  await run("npm", ["run", "build"]);

  console.log("sitemap-gate: starting production server on", ORIGIN);
  const server = spawn("npx", ["next", "start", "-p", String(PORT)], {
    stdio: "inherit",
    shell: true,
  });

  try {
    await waitForServer();

    const crawled = await crawlContentRoutes();
    const crawledCount = crawled.size;

    const xml = await (await fetch(ORIGIN + "/sitemap.xml")).text();
    const sitemapPaths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => {
      try {
        return new URL(m[1].trim()).pathname.replace(/\/$/, "") || "/";
      } catch {
        return m[1].trim();
      }
    });
    const sitemapSet = new Set(sitemapPaths);
    const sitemapCount = sitemapSet.size;

    console.log(`\nCrawled content routes (${crawledCount}):`);
    for (const r of [...crawled].sort()) console.log("  " + r);
    console.log(`\nSitemap URLs (${sitemapCount}):`);
    for (const r of [...sitemapSet].sort()) console.log("  " + r);

    const missingInSitemap = [...crawled].filter((r) => !sitemapSet.has(r));
    const extraInSitemap = [...sitemapSet].filter((r) => !crawled.has(r));

    const linkmapPath = resolve(ROOT, "design", "linkmap.md");
    let linkmapPaths = [];
    try {
      const md = readFileSync(linkmapPath, "utf8");
      linkmapPaths = [
        ...new Set(
          [...md.matchAll(/`(\/[^`#]*)`/g)].map((m) => m[1].replace(/\/$/, "") || "/"),
        ),
      ].filter((p) => !p.includes(" "));
    } catch {
      console.warn("sitemap-gate: design/linkmap.md not found — skipping the bonus cross-check.");
    }
    const missingInLinkmap = linkmapPaths.filter((p) => !sitemapSet.has(p));
    const extraVsLinkmap = [...sitemapSet].filter((p) => !linkmapPaths.includes(p));

    const failures = [];
    if (sitemapCount !== crawledCount) {
      failures.push(
        `R2-6 GATE FAILED: sitemap has ${sitemapCount} URLs, crawl-links found ${crawledCount} live content routes.`,
      );
    }
    if (missingInSitemap.length) failures.push(`Crawled but NOT in sitemap: ${missingInSitemap.join(", ")}`);
    if (extraInSitemap.length) failures.push(`In sitemap but NOT crawled: ${extraInSitemap.join(", ")}`);
    if (linkmapPaths.length && missingInLinkmap.length) {
      failures.push(`In design/linkmap.md but NOT in sitemap: ${missingInLinkmap.join(", ")}`);
    }
    if (linkmapPaths.length && extraVsLinkmap.length) {
      failures.push(`In sitemap but NOT in design/linkmap.md: ${extraVsLinkmap.join(", ")}`);
    }

    if (failures.length > 0) {
      console.error("\nFAIL:");
      for (const f of failures) console.error("  - " + f);
      process.exitCode = 1;
    } else {
      console.log(
        `\nPASS (R2-6) — sitemap URL count (${sitemapCount}) === live route count (${crawledCount}), both match design/linkmap.md.`,
      );
    }
  } finally {
    server.kill();
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
```

- [ ] **Step 2: Add the `sitemap-gate` script to `package.json`**

```json
    "sitemap-gate": "node scripts/sitemap-route-gate.mjs"
```

- [ ] **Step 3: Run the gate**

```powershell
npm run sitemap-gate
```

Expected: `PASS (R2-6) — sitemap URL count (23) === live route count (23), both match design/linkmap.md.` If it fails on a count mismatch or a missing/extra route, the fix is almost always in `src/app/sitemap.ts` (Task 4 Step 1) — a solution/case-study/blog/legal entry that doesn't match what its own `page.tsx`'s `generateStaticParams` actually generates, or a stray `STATIC_ROUTES` entry that isn't a real page. Fix `sitemap.ts`, not this gate script.

---

### Task 8: Aurum-per-viewport manual sweep + screenshot-eyeball compare

**Files:**
- Create: `scripts/aurum-sweep-capture.mjs`, `design/reports/aurum-per-viewport-checklist.md`

Automated pixel-diffing is explicitly out of scope here — the master plan's own standing note is that the Next.js build **legitimately exceeds** the static export (premium hover systems, particle effects, WebGL hero, GSAP choreography), so a byte-for-byte or pixel-for-pixel comparison against `design/reference/`'s export baselines would fail by design on every upgraded page. This task captures screenshots of the live build and pairs them with a checklist a human eyeballs — phase-11 (not yet executed at this point) later adds its own fuller automated sweep (console-error assertions, reduced-motion variants) on top of this; Task 8 exists so phase-10 closes with real screenshots on disk and a completed manual pass, not a TODO.

- [ ] **Step 1: Write `scripts/aurum-sweep-capture.mjs`** — captures every live content route at 1440px and 375px into `design/reports/qa/aurum-sweep/`

```js
// scripts/aurum-sweep-capture.mjs
//
// Captures the LIVE built site (not the export/ baselines) at 1440x900
// and 375x812 for every content route, for the Task 8 manual
// aurum-per-viewport + screenshot-eyeball pass. Self-contained: build ->
// next start -> Playwright screenshots -> teardown, same pattern as
// scripts/check-content.mjs and scripts/sitemap-route-gate.mjs.
//
// Run: npm run aurum-sweep

import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import { mkdir } from "node:fs/promises";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const PORT = 4313;
const ORIGIN = `http://localhost:${PORT}`;
const OUT_DIR = resolve(ROOT, "design", "reports", "qa", "aurum-sweep");

const VIEWPORTS = [
  { name: "1440", width: 1440, height: 900 },
  { name: "375", width: 375, height: 812 },
];

function routeToSlug(path) {
  return path === "/" ? "home" : path.replace(/^\//, "").replace(/\//g, "-");
}

async function waitForServer(maxAttempts = 60) {
  for (let i = 0; i < maxAttempts; i++) {
    try {
      const res = await fetch(ORIGIN + "/");
      if (res.ok) return true;
    } catch {
      /* not up yet */
    }
    await sleep(1000);
  }
  throw new Error(`Server did not become ready on ${ORIGIN}`);
}

async function getRoutes() {
  const xml = await (await fetch(ORIGIN + "/sitemap.xml")).text();
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
  return locs.map((u) => {
    try {
      return new URL(u).pathname;
    } catch {
      return u;
    }
  });
}

function run(cmd, args) {
  return new Promise((res, reject) => {
    const child = spawn(cmd, args, { stdio: "inherit", shell: true });
    child.on("exit", (code) =>
      code === 0 ? res() : reject(new Error(`${cmd} ${args.join(" ")} exited ${code}`)),
    );
  });
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });

  console.log("aurum-sweep: building...");
  await run("npm", ["run", "build"]);

  console.log("aurum-sweep: starting production server on", ORIGIN);
  const server = spawn("npx", ["next", "start", "-p", String(PORT)], {
    stdio: "inherit",
    shell: true,
  });

  try {
    await waitForServer();
    const routes = await getRoutes();
    console.log(`aurum-sweep: capturing ${routes.length} routes x ${VIEWPORTS.length} viewports...`);

    const browser = await chromium.launch();

    for (const path of routes) {
      const slug = routeToSlug(path);
      for (const vp of VIEWPORTS) {
        const context = await browser.newContext({
          viewport: { width: vp.width, height: vp.height },
          deviceScaleFactor: 1,
        });
        const page = await context.newPage();
        await page.goto(ORIGIN + path, { waitUntil: "networkidle", timeout: 45000 });
        // scroll to trigger IntersectionObserver reveals before capture
        await page.evaluate(async () => {
          const sleepMs = (ms) => new Promise((r) => setTimeout(r, ms));
          const max = Math.max(document.body.scrollHeight, document.documentElement.scrollHeight);
          for (let y = 0; y < max; y += 800) {
            window.scrollTo(0, y);
            await sleepMs(100);
          }
          window.scrollTo(0, 0);
          await sleepMs(200);
        });
        const outFile = resolve(OUT_DIR, `${slug}-${vp.name}.png`);
        await page.screenshot({ path: outFile, fullPage: true });
        console.log(`  wrote ${outFile}`);
        await context.close();
      }
    }

    await browser.close();
  } finally {
    server.kill();
  }

  console.log(`\naurum-sweep: done. Screenshots in ${OUT_DIR}`);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
```

- [ ] **Step 2: Add the `aurum-sweep` script to `package.json`**

```json
    "aurum-sweep": "node scripts/aurum-sweep-capture.mjs"
```

- [ ] **Step 3: Run the capture**

```powershell
npm run aurum-sweep
```

Expected: `design/reports/qa/aurum-sweep/` populated with 46 PNGs (23 content routes × 2 viewports; e.g. `home-1440.png`, `home-375.png`, `solutions-finance-1440.png`, `blog-the-60-ceiling-375.png`, `legal-dpa-1440.png`).

- [ ] **Step 4: Write `design/reports/aurum-per-viewport-checklist.md`** — the boss (or a delegated reviewer) works through this against the captured screenshots

```markdown
# Aurum-per-viewport + screenshot-eyeball checklist (phase-10)

Compares `design/reports/qa/aurum-sweep/*.png` (the live Next.js build) against
`design/reference/<baseline>/*.png` (the locked export, phase-00) by eye — NOT
pixel-diff. The Next.js build legitimately exceeds the static export (hover
systems, particle fields, WebGL hero, GSAP scroll choreography per the master
plan's own mandate) — expect and accept differences in motion/depth/polish;
flag only differences in TYPE SCALE, RHYTHM, HAIRLINES, COPY, or ACCENT COUNT.

For each row: open both PNGs side by side at the stated viewport. Check the
box only if true; if false, write the defect inline and re-run
`npm run aurum-sweep` after the fix, do not check the box on a fix you haven't
re-verified.

## A. Aurum accent discipline (tokens.md §1: "max ONE appearance per viewport")

| Route | 1440px: exactly 1 aurum hit? | 375px: exactly 1 aurum hit? | Notes |
|---|---|---|---|
| `/` | [ ] | [ ] | |
| `/platform` | [ ] | [ ] | |
| `/solutions` | [ ] | [ ] | baseline-exempt (ADR-004) — boss judgment call, no export to diff |
| `/solutions/finance` | [ ] | [ ] | |
| `/solutions/healthcare` | [ ] | [ ] | |
| `/solutions/energy` | [ ] | [ ] | |
| `/solutions/logistics` | [ ] | [ ] | |
| `/solutions/insurance` | [ ] | [ ] | |
| `/customers` | [ ] | [ ] | |
| `/customers/castellan-energy` | [ ] | [ ] | |
| `/customers/marren-health` | [ ] | [ ] | |
| `/customers/arclight-logistics` | [ ] | [ ] | |
| `/pricing` | [ ] | [ ] | watch for the P0-1 aurum-bullet-dash regression |
| `/company` | [ ] | [ ] | |
| `/security` | [ ] | [ ] | |
| `/demo` | [ ] | [ ] | |
| `/blog` | [ ] | [ ] | |
| `/blog/the-audit-is-the-product` | [ ] | [ ] | |
| `/blog/why-we-bill-on-runs-not-seats` | [ ] | [ ] | |
| `/blog/the-60-ceiling` | [ ] | [ ] | |
| `/legal/privacy` | [ ] | [ ] | |
| `/legal/terms` | [ ] | [ ] | |
| `/legal/dpa` | [ ] | [ ] | |

## B. Signal-green discipline (tokens.md §1: signal color is "ONLY on genuinely live elements")

- [ ] `NavTicker`/`HeroTicker` dot is the only signal-green element on any page — no decorative reuse elsewhere.
- [ ] No page shows signal-green on a static/non-live element (a common regression when a component is copy-pasted).

## C. Interior calm vs Home intensity

- [ ] Every interior page (everything except `/`) reads visibly calmer than Home — fewer simultaneous moving elements, `AtmosphereGlow` only (no `ParticleField`/WebGL), per the master plan's "Living backgrounds" rule.

## D. Type scale, rhythm, hairlines, copy (vs `design/reference/` baselines, where one exists)

- [ ] Serif headline sizes match tokens.md §2's scale at both viewports (no ad hoc font-size).
- [ ] Section rhythm (140px desktop / 96px mobile) holds between major sections.
- [ ] All borders render at `hairline` (0.08 alpha) at rest, `hairline-strong` (0.14) only where specified (chrome, selected tab, hover) — never brighter.
- [ ] Copy is verbatim `design/copy.md` (or its v1.2 addendum) — no paraphrasing drift from the reference screenshots.
- [ ] All quotes/apostrophes render curly (’ “ ”) — cross-check against `check-content.mjs`'s Task 5 PASS result; this row is redundant with that gate, kept here as a final human eyeball.

## Sign-off

- [ ] All rows above checked (or defects logged + fixed + re-verified).
- [ ] Reviewer: ______________________  Date: ______________________
```

---

### Task 9: STOP — boss review + git commit

**Files:** none — review and commit only.

- [ ] **Step 1: Full verification pass, in order** (each must be clean before the next runs):

```powershell
Set-Location "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
npx tsc --noEmit
npm run build
npm run crawl
npm run check-content
npm run sitemap-gate
npm run aurum-sweep
```

- [ ] **Step 2: BOSS reviews:**
  - The full diff: `src/lib/seo.ts`, `src/lib/og/*`, every `opengraph-image.tsx`/`icon.tsx`/`apple-icon.tsx`, `src/app/sitemap.ts`, `src/app/robots.ts`, `src/app/layout.tsx` (both edits), all 14 retrofitted `metadata`/`generateMetadata` exports (Task 1), `design/copy.md`'s 6-row ledger patch (Task 5 Step 1), `scripts/check-content.mjs`, `scripts/sitemap-route-gate.mjs`, `scripts/aurum-sweep-capture.mjs`, `package.json`'s 3 new scripts.
  - Console output of all 5 gates above — every one must show a clean PASS (`npm run crawl`: 24/24; `npm run check-content`: zero offenders; `npm run sitemap-gate`: 23 === 23).
  - `design/reports/qa/aurum-sweep/*.png` (46 files) against `design/reports/aurum-per-viewport-checklist.md`, completed per Task 8 Step 4 — sign-off row checked.
  - Spot-check at least 3 OG images and both favicon sizes in a browser (already done in Task 2/3's own verify steps — confirm they're still correct after Tasks 4–8's changes, since nothing in those tasks should have touched `src/lib/og/*`).

- [ ] **Step 3: Commit** (only after every gate above is green and the boss has signed off):

```powershell
git add src/lib/seo.ts src/lib/og src/app/opengraph-image.tsx src/app/icon.tsx src/app/apple-icon.tsx src/app/sitemap.ts src/app/robots.ts src/app/layout.tsx src/app/platform/opengraph-image.tsx src/app/solutions src/app/customers src/app/pricing/page.tsx src/app/pricing/opengraph-image.tsx src/app/company src/app/security src/app/demo src/app/blog src/app/legal src/app/not-found.tsx design/copy.md design/reports/aurum-per-viewport-checklist.md scripts/check-content.mjs scripts/sitemap-route-gate.mjs scripts/aurum-sweep-capture.mjs package.json
git commit -m "phase-10: SEO metadata factory, per-route OG images, Nx-tile favicons, sitemap/robots/JSON-LD (R2-6), check-content + sitemap-route-gate believability gates"
```

  Do not `git add` `design/reports/qa/**` (binary screenshots — regenerable local QA artifacts, consistent with phase-11's own `.gitignore` convention for `design/reports/qa/*.png`; if `.gitignore` doesn't already exclude this path, append `design/reports/qa/*.png` to it before staging).

---

## Exit criteria (all must hold before phase-11 begins)

- OG images render correctly for all 23 content routes (verified in Task 2 Step 7 and re-spot-checked in Task 9).
- Favicon suite (`icon.tsx` 32×32, `apple-icon.tsx` 180×180) generated from the Nx tile, both rendering a crisp serif "Nx" with no tofu.
- `sitemap.ts` enumerates exactly 23 URLs, sourced from the same registries each dynamic route's `generateStaticParams` uses — cannot drift.
- `robots.ts` allows all, points at the sitemap, disallows `/styleguide`.
- Organization JSON-LD renders once in every page's `<body>` via the root layout.
- `check-content.mjs` passes: zero straight quotes, zero unledgered numbers, blog bodies included.
- `crawl-links.mjs` passes: 24/24 (23 content + 404 probe), zero dead links.
- `sitemap-route-gate.mjs` passes: sitemap count (23) === live route count (23) — **R2-6 closed**.
- `design/reports/aurum-per-viewport-checklist.md` fully checked off, screenshots on disk for phase-11 to build on.

