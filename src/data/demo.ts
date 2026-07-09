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
