// src/data/home.ts
//
// Home page copy — single source of truth, verbatim from design/copy.md §1
// (curly punctuation, ledger numbers exact). Hero.tsx and LogoWall.tsx consume
// these so the claim strings are authored once and stay ledger-consistent
// (check-content.mjs, phase-10, fails on any number outside the NUMBERS LEDGER).
//
// NOTE: the structured H1 (explicit 2-line split + italic <em>autonomous</em>)
// lives inline in Hero.tsx, not here, because its markup shape is load-bearing
// for the pure-CSS masked reveal (the LCP element). Everything else — plain
// strings — is centralised here.

export const HERO_COPY = {
  /** The one resting aurum accent in the hero (tokens.md §1). */
  eyebrowIndex: "Nx",
  eyebrowText: "ENTERPRISE AI AGENTS",
  subLine:
    "Nexsonium agents run enterprise workflows end-to-end — planned, executed, and audited across 200+ systems. In production at 47 of the world’s largest operators.",
  ctaPrimaryLabel: "REQUEST A DEMO",
  ctaGhostLabel: "PLATFORM BRIEF",
  trustLine: "SOC 2 TYPE II · ISO 27001 · 99.99% UPTIME",
} as const;

export const LOGO_WALL = {
  label: "RUNNING OPERATIONS AT",
  clients: [
    "Halvorsen & Co",
    "Castellan Energy",
    "Marren Health",
    "Sovereign Re",
    "Arclight Logistics",
    "Okabe Industrial",
    "Helvig Marine",
    "Tessera Bank",
  ],
  more: "+ 39 MORE IN PRODUCTION",
} as const;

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
  eyebrowIndex: "02",
  eyebrowLabel: "IN PRODUCTION",
  quote:
    "Invoice-to-pay went from eleven days to six hours. Our auditors signed off in week one.",
  attributionName: "ELENA VOSS",
  attributionRole: "CFO, CASTELLAN ENERGY",
  metrics: [
    { value: "11 days → 6 hrs", caption: "Invoice-to-pay cycle time" },
    { value: "$14.2M", caption: "Recovered in year one" },
    { value: "0", caption: "Audit exceptions across 4 quarters" },
  ],
  caseStudyHref: "/customers/castellan-energy",
  caseStudyLabel: "READ THE CASE STUDY →",
};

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
  eyebrowIndex: "03",
  eyebrowLabel: "AT SCALE",
  metrics: [
    { value: 4.1, suffix: "B", decimals: 1, caption: "Workflow steps executed" },
    { value: 99.99, suffix: "%", decimals: 2, caption: "Uptime, 12 consecutive quarters" },
    { value: 62, suffix: "%", decimals: 0, caption: "Average operating-cost reduction" },
    { value: 31, suffix: "", decimals: 0, caption: "Countries in production" },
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
  quote: "Our clinicians stopped being clerks. The queue is empty by 10am.",
  name: "Dr. Amara Okafor",
  role: "Chief Medical Information Officer",
  company: "Marren Health",
  initials: "AO",
};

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
  eyebrowIndex: "04",
  eyebrowLabel: "TRUST",
  heading: "Built for the strictest rooms.",
  body: "Single-tenant deployment, customer-held keys, and a full evidence trail for every agent action.",
  linkLabel: "Read the security whitepaper →",
  linkHref: "/security",
  badges: ["SOC 2 TYPE II", "ISO 27001", "HIPAA", "GDPR", "FEDRAMP (IN PROCESS)"],
};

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
  heading: { pre: "See Nx run ", italic: "your", post: " workflow." },
  buttonLabel: "REQUEST A DEMO",
  buttonHref: "/demo",
  caption: "30 MINUTES · YOUR SYSTEMS · LIVE",
};
