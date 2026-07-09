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
