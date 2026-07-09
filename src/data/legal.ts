// src/data/legal.ts
//
// Single source of truth for /legal/[doc]. `rawBody` fields are copied
// VERBATIM from design/copy-v1.2-addendum.md §1.1-1.3 (phase-09 plan D4) —
// the addendum's captured text exactly, preserving its own line breaks
// (including its numbered headings). The entity block reuses
// @/data/site.ts's ENTITY (phase-02) — not re-typed here; there is exactly
// one place those registered-office/CIN placeholders update when legal
// supplies real values.
//
// PARSER DEVIATION (documented, bounded — phase-09 plan D7's own escape
// hatch): D7's HEADING_RE (`/^\d{1,2}\.\s+.{3,80}$/`) assumed a
// single-line "1. Information We Collect" heading convention. The
// addendum's ACTUAL captured text (verified against
// design/copy-v1.2-addendum.md §1.1-1.3, read in full before writing this
// file) uses a two-line convention instead — a bare section number
// ("01") on its own line, immediately followed by the heading text
// ("Overview") on the next line, with NO blank line between them — plus
// a leading "ON THIS PAGE" table-of-contents block (single-line "01 —
// Overview" entries) that must NOT be mistaken for a real section. D7
// explicitly licenses this: "derives jump-nav sections from the verbatim
// body's own numbered headings ... rather than a hand-built sections
// array" and "never throws, never drops content" if the exact heading
// style differs from the plan's assumption — which is exactly what
// happened here. `parseLegalSections` below is rewritten to match the
// addendum's REAL structure (verified, not guessed): it splits on blank
// lines into blocks, recognizes a section start as a block whose first
// line is a bare 1-2 digit number followed by its heading on the next
// line, skips the leading title/effective-date/ON-THIS-PAGE/TOC front
// matter (surfacing the effective-date line as the first section's lead
// paragraph rather than discarding it), and folds the closing "QUESTIONS"
// block into a final "Questions" section — so every word of the verbatim
// rawBody still renders somewhere on the page. Falls back to one
// "Overview" section holding the full text if no section-head blocks are
// found at all (unchanged from the plan's own fallback contract).

export type LegalSlug = 'privacy' | 'terms' | 'dpa';

export interface LegalDoc {
  slug: LegalSlug;
  title: string;
  /** Verbatim from design/copy-v1.2-addendum.md §1.1/1.2/1.3, ONE raw string
   * preserving the addendum's own line breaks (including numbered headings). */
  rawBody: string;
}

export const LEGAL_DOCS: LegalDoc[] = [
  {
    slug: 'privacy',
    title: 'Privacy Policy',
    // design/copy-v1.2-addendum.md §1.1, verbatim.
    rawBody: `Privacy Policy

EFFECTIVE 01 JAN 2026 · LAST REVIEWED 03 2026 · NEXSONIUM PRIVATE LIMITED

ON THIS PAGE

01 — Overview
02 — What we collect
03 — How we use it
04 — Retention & the evidence ledger
05 — Subprocessors
06 — Your rights
07 — Security
08 — Changes

01
Overview

This policy explains what Nexsonium Private Limited (“Nexsonium,” “we”) collects when you use nexsonium.com or the Nx platform, and why. It covers our marketing site and our product; where the two differ, the product is governed additionally by your Master Services Agreement and Data Processing Addendum.

02
What we collect

Account and contact data you provide (name, work email, company); usage data from the platform (logins, configuration, support requests); and, where you are a design partner on our marketing site, the workflow details you submit through the demo request form. We do not collect data from your production systems except as configured under a signed DPA.

03
How we use it

To operate and secure the platform, respond to support and demo requests, and meet contractual and legal obligations. We do not sell personal data, and we do not use customer workflow data to train models — this is warranted in every Master Services Agreement, not just stated here.

04
Retention & the evidence ledger

Account data is retained for the life of your subscription plus 90 days. Evidence-ledger records — the audit trail your agents generate — are retained for 7 years by default, or per your contracted retention schedule, because that trail is often the artifact regulators ask for.

05
Subprocessors

We use a limited set of infrastructure subprocessors (cloud hosting, email delivery, error monitoring) under signed data processing terms. A current subprocessor list is available on request to legal@nexsonium.com.

06
Your rights

Depending on your jurisdiction (including GDPR and CCPA), you may have rights to access, correct, export, or delete personal data we hold about you. Submit requests to privacy@nexsonium.com; we respond within 30 days.

07
Security

Personal data is encrypted in transit and at rest. See our Security page for the full posture — SOC 2 Type II, ISO 27001, customer-held keys on Reactor deployments, and 24-hour credential rotation.

08
Changes

We’ll post material changes here with an updated effective date, and notify enterprise customers directly per their agreement.

QUESTIONS

Reach the team directly at legal@nexsonium.com.`,
  },
  {
    slug: 'terms',
    title: 'Terms of Service',
    // design/copy-v1.2-addendum.md §1.2, verbatim.
    rawBody: `Terms of Service

EFFECTIVE 01 JAN 2026 · LAST REVIEWED 03 2026 · NEXSONIUM PRIVATE LIMITED

ON THIS PAGE

01 — Agreement
02 — The service
03 — Approval gates are your responsibility
04 — Fees & runs
05 — Data & IP
06 — Warranties & liability
07 — Termination
08 — Governing law

01
Agreement

These Terms govern access to nexsonium.com and, alongside your Master Services Agreement (“MSA”), the Nx platform. If your organization has a signed MSA, that agreement controls in the event of conflict.

02
The service

Nx provides autonomous agents that plan, execute, and record enterprise workflow steps across your connected systems. We are a processor of your operational data and a controller only of the account data described in our Privacy Policy.

03
Approval gates are your responsibility

Nx enforces the approval gates you configure; it does not decide where gates belong. You are responsible for setting gates appropriate to your risk tolerance and regulatory obligations. Nexsonium is not liable for actions correctly executed within customer-configured authority.

04
Fees & runs

Fees are billed on completed workflow runs per your order form, in the tier and volume purchased (Element, Compound, or Reactor). Failed or human-reverted runs are never billed. Overage beyond contracted run volume is billed per the rate card in your order form.

05
Data & IP

You retain all rights to your data. We retain all rights to the Nx platform, models, and evidence-ledger technology. Nothing here grants either party rights beyond what is needed to provide or use the service.

06
Warranties & liability

The service is provided under the warranties set out in your MSA. Except as your MSA provides, the service is provided “as is”; aggregate liability is capped as stated in your order form.

07
Termination

Either party may terminate for uncured material breach with 30 days’ written notice. On termination, we make your evidence-ledger export available for 90 days.

08
Governing law

These Terms are governed by the laws of the Republic of India. Disputes are subject to arbitration seated in Bengaluru, Karnataka, unless your MSA specifies otherwise.

QUESTIONS

Reach the team directly at legal@nexsonium.com.`,
  },
  {
    slug: 'dpa',
    title: 'Data Processing Agreement',
    // design/copy-v1.2-addendum.md §1.3, verbatim (the addendum's own
    // captured body title line reads "Data Processing Addendum" — kept
    // exactly as captured; `title` above stays "Data Processing
    // Agreement" per the phase-02 stub / linkmap-locked route title).
    rawBody: `Data Processing Addendum

EFFECTIVE 01 JAN 2026 · LAST REVIEWED 03 2026 · NEXSONIUM PRIVATE LIMITED

ON THIS PAGE

01 — Roles
02 — Scope of processing
03 — Subprocessors
04 — Security measures
05 — International transfers
06 — Audit rights
07 — Breach notification
08 — Term

01
Roles

For personal data processed through the Nx platform on your behalf, you are the Controller and Nexsonium Private Limited is the Processor, as those terms are defined under GDPR and equivalent regional law.

02
Scope of processing

Processing is limited to what is necessary to plan, execute, and record the workflows you configure, for the duration of your subscription and any contracted retention period thereafter.

03
Subprocessors

We maintain a current list of infrastructure subprocessors and will notify you of any change with 30 days’ notice, during which you may object on reasonable data-protection grounds.

04
Security measures

Least-privilege, per-connector credentials rotating every 24 hours; encryption in transit and at rest; single-tenant deployment by default; customer-held keys available on Reactor. Full detail in our Security whitepaper.

05
International transfers

Where personal data crosses borders, we rely on Standard Contractual Clauses or an equivalent adequacy mechanism recognized in your jurisdiction.

06
Audit rights

You may audit our compliance with this DPA annually, or promptly following a security incident, on reasonable notice. Our SOC 2 Type II and ISO 27001 reports are available under NDA to satisfy most audit requirements without an on-site visit.

07
Breach notification

We notify you of a confirmed personal-data breach without undue delay, and in any case within 72 hours of confirmation, with what we know at the time and how we’re responding.

08
Term

This DPA remains in effect for as long as we process personal data on your behalf under the MSA, and survives termination to the extent processing continues (e.g., ledger retention).

QUESTIONS

Reach the team directly at legal@nexsonium.com.`,
  },
];

export function getLegalDoc(slug: string): LegalDoc | undefined {
  return LEGAL_DOCS.find((d) => d.slug === slug);
}

export interface LegalSection {
  id: string;
  heading: string;
  paragraphs: string[];
}

/** Block whose ENTIRE text is a bare section start: "01\nOverview" (number, then heading, no blank line between). */
const SECTION_HEAD_RE = /^(\d{1,2})\n(.+)$/;

function toId(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

/**
 * D7: derives jump-nav sections from the verbatim body's own numbered
 * headings rather than a hand-built sections array that could silently
 * drift from "verbatim." See the file-header note above for why this
 * parser's shape departs from the plan's literal HEADING_RE — same intent
 * (structural, programmatic, never hand-transcribed), adapted to the
 * addendum's real two-line heading convention. Never throws: a body with
 * no matching section-head blocks falls back to one "Overview" section
 * holding the full text.
 */
export function parseLegalSections(rawBody: string): LegalSection[] {
  const blocks = rawBody
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter((b) => b.length > 0);

  const sections: LegalSection[] = [];
  let effectiveLine = '';
  let i = 0;

  // Front matter: title line, "EFFECTIVE ..." line, "ON THIS PAGE" label,
  // and its TOC list block — skipped as sections (duplicated elsewhere:
  // H1 = doc.title; JumpNav = the parsed section list itself), except the
  // effective-date line, captured here and prepended onto the first real
  // section below so it still renders, verbatim, somewhere on the page.
  while (i < blocks.length && !SECTION_HEAD_RE.test(blocks[i]!)) {
    if (/^EFFECTIVE\b/i.test(blocks[i]!)) effectiveLine = blocks[i]!;
    i++;
  }

  while (i < blocks.length) {
    const block = blocks[i]!;
    const headMatch = SECTION_HEAD_RE.exec(block);

    if (headMatch) {
      const heading = headMatch[2]!.trim();
      const paragraphs: string[] = [];
      if (sections.length === 0 && effectiveLine) paragraphs.push(effectiveLine);
      let j = i + 1;
      while (j < blocks.length && !SECTION_HEAD_RE.test(blocks[j]!) && blocks[j] !== 'QUESTIONS') {
        paragraphs.push(blocks[j]!);
        j++;
      }
      sections.push({ id: toId(heading), heading, paragraphs });
      i = j;
      continue;
    }

    if (block === 'QUESTIONS') {
      const paragraphs = blocks.slice(i + 1);
      sections.push({ id: 'questions', heading: 'Questions', paragraphs });
      break;
    }

    // Defensive fallback (never throws, never drops content): an
    // unrecognized block between sections is folded into the most recent
    // section rather than discarded.
    const last = sections[sections.length - 1];
    if (last) last.paragraphs.push(block);
    i++;
  }

  if (sections.length === 0) {
    return [{ id: 'overview', heading: 'Overview', paragraphs: [rawBody.trim()] }];
  }
  return sections;
}
