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
