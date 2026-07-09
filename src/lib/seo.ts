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

// Finite literal-key union (not a generic index signature) so that
// ROUTE_SEO[path] with a literal StaticRoutePath key type-checks as
// `RouteSeo`, never `RouteSeo | undefined`, under this project's
// noUncheckedIndexedAccess — the plan's original `Record<string, RouteSeo>`
// widens the key to `string`, which noUncheckedIndexedAccess correctly
// flags as a possibly-missing index lookup at every call site.
export const STATIC_ROUTE_PATHS = [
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
export type StaticRoutePath = (typeof STATIC_ROUTE_PATHS)[number];

export const ROUTE_SEO: Record<StaticRoutePath, RouteSeo> = {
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

// ---------------------------------------------------------------------------
// Organization JSON-LD (Task 4). Rendered once in the root layout.
// registeredOffice/cin are explicit, flagged placeholders (see
// data/site.ts's ENTITY, phase-00 Task 11) — schema.org has no dedicated
// CIN property, so it is omitted here rather than mis-typed into a
// generic field; the footer/legal pages carry it as visible text
// instead. sameAs is intentionally empty, not filled with fabricated
// profile URLs — uncomment each line only once a real profile exists.
// ---------------------------------------------------------------------------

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
