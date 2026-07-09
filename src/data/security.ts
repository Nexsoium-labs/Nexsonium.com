// src/data/security.ts
//
// Single source of truth for /security. Every string is copy.md §8
// verbatim. Certifications = copy.md's exact five (phase-09 plan D5) —
// identical list to @/data/site.ts's COMPLIANCE_BADGES, so the claim stays
// single-sourced between the footer and this page.

export const SECURITY_EYEBROW = 'SECURITY';
export const SECURITY_H1 = 'Trust is an evidence problem.';
export const SECURITY_SUB =
  'We don’t ask you to trust agents. We give you the ledger that makes trust unnecessary.';

export interface SecurityPillar {
  index: string;
  title: string;
  body: string;
}

/** copy.md §8 "Sections" — the FOUR PILLARS (matches the export's own section name). */
export const PILLARS: SecurityPillar[] = [
  {
    index: '01',
    title: 'Deployment',
    body: 'Single-tenant by default; on-prem available. Your region, your VPC, your keys (HSM-backed, customer-held on Reactor).',
  },
  {
    index: '02',
    title: 'The evidence ledger',
    body: 'Append-only, hash-chained record of every agent decision: inputs, policy citations, outputs, approvals. Replayable for 7 years. Auditor seats free and unlimited.',
  },
  {
    index: '03',
    title: 'Access & approval',
    body: 'Agents hold least-privilege, per-connector credentials that rotate every 24 hours. Approval gates are cryptographically enforced — a gated step cannot execute without its named approver’s signature. SSO/SCIM available on Compound and Reactor tiers.',
  },
  {
    index: '04',
    title: 'Model isolation',
    body: 'Your data trains nothing. Inference runs in your tenant; prompts and outputs never leave it. Verifiable in the ledger, warranted in the contract.',
  },
];

/** copy.md §8 "Certifications" — verbatim, five badges. D5: no sixth "SSO-SAML" badge invented — that's prose in PILLARS[2], not a certification. */
export const CERTIFICATIONS = [
  { label: 'SOC 2 Type II', note: 'Renewed 03/2026' },
  { label: 'ISO 27001', note: null },
  { label: 'HIPAA BAA', note: null },
  { label: 'GDPR', note: null },
  { label: 'FedRAMP Moderate', note: 'In process — target Q4 2026' },
] as const;

export const DISCLOSURE = {
  email: 'security@nexsonium.com',
  policy: '90-day coordinated disclosure · safe harbor for good-faith research.',
};

export const WHITEPAPER_CTA_LABEL = 'Read the full whitepaper (PDF, 24 pp.)';
// ADR-005: the whitepaper is a gated asset — the CTA now triggers a
// single-field email request form (src/components/sections/security/
// WhitepaperCTA.tsx) instead of downloading a (nonexistent) static PDF.
export const WHITEPAPER_CTA_BUTTON = 'REQUEST THE WHITEPAPER →';

/** Whitepaper request form microcopy — mirrors src/data/demo.ts's
 *  demoFormCopy pattern (label/placeholder/error/success strings, single
 *  source of truth for both the form component and its server action). */
export const WHITEPAPER_FORM_COPY = {
  emailLabel: 'Work email',
  emailPlaceholder: 'you@company.com',
  emailError: 'Enter a valid work email.',
  genericError: 'That didn’t go through. Nothing was lost — try once more.',
  success: 'Request received. The whitepaper arrives in your inbox within one business day.',
};
