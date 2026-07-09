// src/data/case-studies.ts
//
// Single source of truth for /customers (index) and /customers/[slug].
// All copy verbatim from copy.md §4.1-4.3. See phase-08 plan D10 for the
// count/text metric-cell split rationale.

export type CaseStudySlug =
  | 'castellan-energy'
  | 'marren-health'
  | 'arclight-logistics';

export type MetricCell =
  | {
      kind: 'count';
      value: number;
      decimals: number;
      prefix?: string;
      suffix?: string;
      label: string;
    }
  | {
      kind: 'text';
      value: string;
      label: string;
    };

export interface CaseStudyQuote {
  text: string;
  name: string;
  role: string;
}

export interface CaseStudy {
  slug: CaseStudySlug;
  industry: string;
  company: string;
  title: string;
  standfirst: string;
  situation: string;
  run: string;
  quote: CaseStudyQuote;
  /** 3 cells shown on the /customers index card. */
  cardMetrics: [MetricCell, MetricCell, MetricCell];
  /** 4 cells shown on the detail page's hero metrics strip. */
  heroMetrics: [MetricCell, MetricCell, MetricCell, MetricCell];
  /** "THE NUMBERS" full grid on the detail page — complementary to heroMetrics. */
  numbersGrid: MetricCell[];
}

export const CASE_STUDIES: CaseStudy[] = [
  {
    slug: 'castellan-energy',
    industry: 'FINANCE',
    company: 'CASTELLAN ENERGY',
    title: 'Eleven days to six hours.',
    standfirst:
      'How a $6B energy operator rebuilt invoice-to-pay around supervised agents — and recovered $14.2M in year one.',
    situation:
      'Castellan’s AP team processed 41,000 invoices a month across SAP and Coupa. Three-way matching was manual past the 60% straight-through ceiling; the close ran eleven days; auditors sampled 2% of transactions and still found exceptions every quarter.',
    run: 'Nx took invoice intake, matching, and exception assembly in week one — with every payment above $50K gated to a named approver. By month three, straight-through processing hit 99.7%. The evidence ledger replaced audit sampling: auditors now query 100% of transactions directly.',
    quote: {
      text: 'Invoice-to-pay went from eleven days to six hours. Our auditors signed off in week one.',
      name: 'Elena Voss',
      role: 'CFO',
    },
    cardMetrics: [
      { kind: 'text', value: '11d → 6h', label: 'Invoice-to-pay' },
      {
        kind: 'count',
        value: 14.2,
        decimals: 1,
        prefix: '$',
        suffix: 'M',
        label: 'Recovered',
      },
      { kind: 'count', value: 0, decimals: 0, label: 'Exceptions' },
    ],
    heroMetrics: [
      { kind: 'text', value: '11d → 6h', label: '/01 CYCLE TIME' },
      {
        kind: 'count',
        value: 14.2,
        decimals: 1,
        prefix: '$',
        suffix: 'M',
        label: '/02 RECOVERED',
      },
      { kind: 'count', value: 0, decimals: 0, label: '/03 EXCEPTIONS' },
      {
        kind: 'count',
        value: 99.7,
        decimals: 1,
        suffix: '%',
        label: '/04 STRAIGHT-THROUGH',
      },
    ],
    numbersGrid: [
      {
        kind: 'text',
        value: '41,000/mo',
        label: 'Invoices processed across SAP and Coupa',
      },
      {
        kind: 'count',
        value: 50,
        decimals: 0,
        prefix: '$',
        suffix: 'K',
        label: 'Approval-gate threshold per payment',
      },
      {
        kind: 'count',
        value: 100,
        decimals: 0,
        suffix: '%',
        label: 'Transactions queryable directly by auditors',
      },
    ],
  },
  {
    slug: 'marren-health',
    industry: 'HEALTHCARE',
    company: 'MARREN HEALTH',
    title: 'The backlog that vanished.',
    standfirst:
      'A 14-hospital system cleared a 9-week prior-authorization backlog in 11 days — with a clinician approving every clinical call.',
    situation:
      '6,800 prior-auth requests were waiting. Median turnaround was 3 days; denials ran 22%; patients rescheduled procedures while paperwork sat in queues.',
    run: 'Nx read each request against payer policy, assembled the clinical evidence from Epic, and drafted determinations — clinicians approved or overrode each one from a single queue. Denials dropped because submissions arrived complete: payer kickbacks fell 61%.',
    quote: {
      text: 'Our clinicians stopped being clerks. The queue is empty by 10am.',
      name: 'Dr. Amara Okafor',
      role: 'Chief Medical Information Officer, Marren Health',
    },
    cardMetrics: [
      { kind: 'text', value: '9wk → 11d', label: 'Backlog cleared' },
      { kind: 'count', value: 61, decimals: 0, suffix: '%', label: 'Fewer kickbacks' },
      { kind: 'text', value: '3d → 4h', label: 'Turnaround' },
    ],
    heroMetrics: [
      { kind: 'text', value: '9wk → 11d', label: '/01 BACKLOG CLEARED' },
      { kind: 'text', value: '3d → 4h', label: '/02 TURNAROUND' },
      {
        kind: 'count',
        value: 61,
        decimals: 0,
        suffix: '%',
        label: '/03 FEWER KICKBACKS',
      },
      {
        kind: 'count',
        value: 34,
        decimals: 0,
        suffix: '%',
        label: '/04 DENIALS REVERSED',
      },
    ],
    numbersGrid: [
      {
        kind: 'text',
        value: '6,800',
        label: 'Prior-authorization requests waiting when Nx went live',
      },
      {
        kind: 'count',
        value: 22,
        decimals: 0,
        suffix: '%',
        label: 'Denial rate before Nx — the situation baseline',
      },
      {
        kind: 'count',
        value: 14,
        decimals: 0,
        label: 'Hospitals in the system Nx now covers',
      },
    ],
  },
  {
    slug: 'arclight-logistics',
    industry: 'LOGISTICS',
    company: 'ARCLIGHT LOGISTICS',
    title: 'Exceptions in twenty-two minutes.',
    standfirst:
      'A global 3PL turned shipment exceptions from a night-shift war room into a supervised, self-resolving system.',
    situation:
      '2,100 exceptions a day across 31 countries. Average resolution: 6.5 hours, most of it spent gathering context — carrier status, contract terms, customer SLAs — before anyone could decide anything.',
    run: 'Nx watches every active shipment, detects exceptions, prices the recovery options against contracts and SLAs, and executes the rebooking — escalating only when cost or commitment thresholds are crossed. 81% of exceptions now resolve without a human touch.',
    quote: {
      text: 'The war room is gone. The system fixes the shipment before the customer notices.',
      name: 'Marcus Thorne',
      role: 'COO',
    },
    cardMetrics: [
      { kind: 'text', value: '6.5h → 22m', label: 'Resolution' },
      { kind: 'count', value: 81, decimals: 0, suffix: '%', label: 'Zero-touch' },
      {
        kind: 'count',
        value: 2.4,
        decimals: 1,
        suffix: '%',
        label: 'Freight recovered',
      },
    ],
    heroMetrics: [
      { kind: 'text', value: '6.5h → 22m', label: '/01 RESOLUTION' },
      {
        kind: 'count',
        value: 81,
        decimals: 0,
        suffix: '%',
        label: '/02 ZERO-TOUCH',
      },
      {
        kind: 'count',
        value: 2.4,
        decimals: 1,
        suffix: '%',
        label: '/03 FREIGHT RECOVERED',
      },
      { kind: 'count', value: 14, decimals: 0, label: '/04 ROLES REDEPLOYED' },
    ],
    numbersGrid: [
      {
        kind: 'text',
        value: '2,100/day',
        label: 'Shipment exceptions detected across 31 countries',
      },
      {
        kind: 'text',
        value: '6.5 hrs',
        label: 'Average resolution time before Nx — the situation baseline',
      },
    ],
  },
];

export function getCaseStudy(slug: string): CaseStudy | undefined {
  return CASE_STUDIES.find((c) => c.slug === slug);
}
