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
