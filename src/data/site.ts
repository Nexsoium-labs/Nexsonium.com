// src/data/site.ts
//
// Typed nav + footer registry for all 24 routes. Slugs are LOCKED by
// design/linkmap.md (phase-00) — do not rename without updating that file
// (and design/decisions/ADR-004 for the /solutions index) in lockstep.
// Sources: design/copy.md §10 (footer tagline/legal line, §1 Trust badges
// reused below), design/tokens.md §8.9 (responsive floors), the locked
// export's real nav/footer markup (export/Nexsonium - Home.html, grepped
// 2026-07-09), and design/copy-v1.2-addendum.md (entity block, phase-00
// Task 11 — registered office + CIN are placeholders pending legal).

export interface NavLink {
  label: string;
  href: string;
}

export interface FooterColumn {
  heading: string;
  links: NavLink[];
}

/**
 * Top nav, left-to-right. "Product" is the export's literal nav label for
 * the /platform route. Security is included per believability-audit-v2
 * P0-4 (nav parity — Security must appear in the primary nav on every
 * page, not just the footer).
 */
export const NAV_LINKS: NavLink[] = [
  { label: "Product", href: "/platform" },
  { label: "Solutions", href: "/solutions" },
  { label: "Customers", href: "/customers" },
  { label: "Security", href: "/security" },
  { label: "Pricing", href: "/pricing" },
];

/**
 * Aurum CTA, rendered separately from NAV_LINKS — it is a button, not a
 * text link, and it carries the nav's one permitted aurum accent
 * (tokens.md §1: "eyebrow index, an italic word, OR a focus ring" — the
 * CTA's aurum-tinted border/hover is the nav's designated use; it never
 * doubles as an aurum fill at rest, per the "never a button background at
 * rest" rule).
 */
export const NAV_CTA: NavLink = { label: "Book a demo", href: "/demo" };

// design/linkmap.md row 17 requires "Blog" to resolve as a Nav/Footer
// label; the raw export's footer predates the Blog route and has no such
// entry, so it is added here under COMPANY (Manifesto/Customers/Blog/
// Careers/Contact) — the only footer addition beyond the locked export.
export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    heading: "PRODUCT",
    links: [
      { label: "Platform", href: "/platform" },
      { label: "Integrations", href: "/platform#integrations" },
      { label: "Pricing", href: "/pricing" },
      { label: "Security", href: "/security" },
    ],
  },
  {
    heading: "SOLUTIONS",
    links: [
      { label: "Finance Operations", href: "/solutions/finance" },
      { label: "Healthcare Operations", href: "/solutions/healthcare" },
      { label: "Energy & Industrial", href: "/solutions/energy" },
      { label: "Logistics & Supply Chain", href: "/solutions/logistics" },
      { label: "Insurance", href: "/solutions/insurance" },
    ],
  },
  {
    heading: "COMPANY",
    links: [
      { label: "Manifesto", href: "/company" },
      { label: "Customers", href: "/customers" },
      { label: "Blog", href: "/blog" },
      { label: "Careers", href: "/company" },
      { label: "Contact", href: "/demo" },
    ],
  },
  {
    heading: "LEGAL",
    links: [
      { label: "Privacy", href: "/legal/privacy" },
      { label: "Terms", href: "/legal/terms" },
      { label: "DPA", href: "/legal/dpa" },
    ],
  },
];

/** copy.md §10 Footer. */
export const FOOTER_TAGLINE = "The element of autonomous operations.";
export const FOOTER_LEGAL_LINE =
  "© 2026 NEXSONIUM PRIVATE LIMITED · NX · EST. 2022 · 284.07";

/**
 * copy.md §1 Trust badges, reused verbatim in the footer as compliance
 * mono-text — same wording/order as the Home Trust section, so the
 * claim stays single-sourced rather than re-authored.
 */
export const COMPLIANCE_BADGES = [
  "SOC 2 TYPE II",
  "ISO 27001",
  "HIPAA",
  "GDPR",
  "FEDRAMP (IN PROCESS)",
] as const;

/**
 * design/copy-v1.2-addendum.md entity block (phase-00 Task 11). Registered
 * office and CIN are explicit, flagged placeholders pending legal — not
 * fabricated facts. Update both the moment phase-00's addendum is
 * finalized with real values.
 */
// ⚠️ PRE-LAUNCH BLOCKER — real values required from the user before go-live.
// These previously held the strings "Registered office address — pending legal…"
// and "CIN — pending legal (format …)", which rendered verbatim in the footer of
// EVERY page, on /company, and inside all three /legal documents — i.e. exactly
// where a diligence-minded buyer looks. Publishing an admission that the legal
// identity is unfinished is worse than publishing only the entity name, so these
// are now null and every consumer omits the line until real values land.
// Populate both, and the footer/company/legal blocks light up automatically.
// See design/reports/D5-final-audit.md finding F6.
export const ENTITY: {
  name: string;
  registeredOffice: string | null;
  cin: string | null;
} = {
  name: "Nexsonium Private Limited",
  registeredOffice: null,
  cin: null,
};

/**
 * Named route-path registry (phase-03). Added here — phase-02 only shipped
 * NAV_LINKS / NAV_CTA / FOOTER_COLUMNS — so hero (and later) components can
 * reference `routes.demo` / `routes.platform` by name instead of scattering
 * string literals. Slugs mirror the LOCKED linkmap.md set (same values as
 * NAV_CTA.href = "/demo" and NAV_LINKS "/platform").
 */
export const routes = {
  demo: "/demo",
  platform: "/platform",
  solutions: "/solutions",
  customers: "/customers",
  security: "/security",
  pricing: "/pricing",
  company: "/company",
  blog: "/blog",
} as const;
