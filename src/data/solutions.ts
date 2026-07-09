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
