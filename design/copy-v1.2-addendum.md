# NEXSONIUM — Copy v1.2 Addendum
Appended to design/copy.md (v1.1). copy.md remains the single source of truth; this
addendum adds the long-form bodies that exist only in the locked export (legal docs +
blog essays) plus the legal entity block. Every rendered number here is reconciled to
copy.md's NUMBERS LEDGER (see LEDGER DELTA below).

## CHANGELOG — v1.1 → v1.2
- Added Privacy / Terms / DPA full bodies, extracted VERBATIM from
  export/Nexsonium - Legal.html (via scripts/extract-tab-bodies.mjs → design/reference/legal/*.txt).
- Added three blog essay bodies, extracted VERBATIM from export/Nexsonium - Blog Post.html
  (→ design/reference/blog-post/*.txt). All three captured in full; none required authoring.
- Added a legal ENTITY BLOCK (registered-office + CIN placeholders) — NOT present in the
  export bodies; required for legal go-live.
- LEDGER DELTA records every number in these bodies not already in copy.md's ledger.
- DECISION LOG records the R2-2 / R2-3 body-count verification.

## EXTRACTION PROVENANCE (how these bodies were obtained — reproducible)
- Source files: export/Nexsonium - Legal.html, export/Nexsonium - Blog Post.html (immutable).
- Procedure: `npm run extract:bodies` drives each tab by its POSITION (Nth `<button>` in
  the `role="tablist"`, in linkmap order) and writes design/reference/{legal,blog-post}/<slug>.txt
  (clean innerText, curly quotes intact).
- Verbatim rule: paste the `.txt` content unchanged except trimming the tab-strip label
  line and any trailing "More essays"/"More docs" footer module. Do not alter wording,
  numbers, or punctuation.
- Tab-click method: scripts/extract-tab-bodies.mjs clicks each switcher tab by POSITION
  (Nth `<button>` in the `role="tablist"`), not by label — see DL-00-02 for why this
  matters and what it fixed.

## 1. LEGAL BODIES (verbatim)

### Entity block (prepended to each legal doc + the footer entity line)
> Nexsonium Private Limited
> Registered office: «REGISTERED OFFICE ADDRESS — placeholder, supply before legal go-live»
> CIN: «U74999KA2022PTC000000 — placeholder format, supply actual CIN»

### 1.1 Privacy Policy — /legal/privacy

Privacy Policy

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

Reach the team directly at legal@nexsonium.com.

### 1.2 Terms of Service — /legal/terms

Terms of Service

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

Reach the team directly at legal@nexsonium.com.

### 1.3 Data Processing Agreement (DPA) — /legal/dpa

Data Processing Addendum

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

Reach the team directly at legal@nexsonium.com.

## 2. BLOG BODIES (verbatim)

### 2.1 The audit is the product. — /blog/the-audit-is-the-product

The audit is the product.

Everyone demos the agent doing the work. Nobody demos the agent explaining the work to a regulator, eleven months later, under oath.

MARCH 2026 · 6 MIN READ · NEXSONIUM TEAM

Every autonomy demo follows the same script. An agent reads an inbox, drafts a response, files a form, closes a ticket. The room applauds the speed. Nobody in the room asks the only question that matters a year later: can you show me why it did that?

We learned this the slow way, watching pilot after pilot stall at the same gate — not a technical one. A compliance one. The agent worked. Nobody could sign off on it, because “it worked” isn’t evidence. An auditor doesn’t accept a demo. An auditor accepts a record.

So we built the record first. Every Nx action writes to an append-only ledger before it executes, not after: the policy it cited, the data it read, the approver who gated it, the output it produced. The agent is, in a real sense, a byproduct of the ledger — it exists to generate evidence, and the work is what falls out of doing that correctly.

This ordering sounds backwards until you sit across from a Chief Audit Executive. Then it’s the only ordering that survives contact with the room. Castellan Energy’s auditors didn’t approve invoice automation because it was fast. They approved it because they could query 100% of transactions directly, any time, without asking anyone’s permission.

Every autonomy vendor will converge on this eventually, because the alternative doesn’t scale past a pilot. You cannot audit a black box quarterly forever. At some point the box has to keep its own receipts. We just built the receipts before we built the box.

Nx
“The breakthrough isn’t the acting. It’s the accounting.”

### 2.2 Why we bill on runs, not seats. — /blog/why-we-bill-on-runs-not-seats

Why we bill on runs, not seats.

Seat pricing made sense when software was a tool a person used. An agent isn’t a tool; it’s headcount that happens to be software.

APRIL 2026 · 4 MIN READ · NEXSONIUM TEAM

Ask a SaaS vendor how many seats you need and you’ve already lost the thread. Seats measure how many humans are logged in, which was a fine proxy for value when software was a faster pen. It is not a proxy for anything when the software is doing the work a person used to do.

We priced Nx on completed, verified workflow runs for a blunt reason: that’s the unit that maps to value delivered. A finance team running 50,000 invoice-matches a year is buying 50,000 outcomes, not 50,000 logins. Charging them per seat would mean charging them for the wrong thing — and worse, it would reward us for adding friction, not removing it.

Run-based pricing also fixes an incentive problem seat pricing quietly creates. A vendor billing per seat wants more people logged in, not fewer errors. A vendor billing per run wants every run to complete cleanly the first time — which is also what the customer wants. We don’t charge for failed or human-reverted runs, on any tier, because billing a customer for our mistake is not a business model, it’s a tax.

The number that surprised us: customers don’t ask for seat-based pricing back, even the ones who came from RPA tools billed that way. Once you’ve seen a bill that tracks outcomes instead of logins, the old model looks like what it always was — a proxy for a proxy.

Nx
“Bill the outcome, and the incentives sort themselves out.”

### 2.3 The 60% ceiling. — /blog/the-60-ceiling

The 60% ceiling.

Every RPA program hits the same wall: the last 40% of cases carry judgment, and scripts don’t judge.

MAY 2026 · 7 MIN READ · NEXSONIUM TEAM

Robotic process automation has a number it doesn’t advertise. Across the deployments we’ve studied, script-based automation plateaus around 60% straight-through processing — and stays there, project after project, industry after industry. The remaining 40% isn’t a backlog to burn down. It’s a different kind of problem.

The easy 60% is easy because it’s deterministic: field matches field, threshold clears threshold, route A or route B. The hard 40% requires reading context a script can’t hold — a vendor’s payment terms changed mid-quarter, a claim looks like fraud but isn’t, a filing deadline moved because a regulator issued guidance last Tuesday. Scripts don’t judge. They branch.

Castellan Energy sat at that ceiling for three years before Nx. Their team hadn’t failed to automate — they’d automated everything automatable, and then hired more people to handle exactly the cases that made the job worth having a human in it. The mistake was treating the remaining 40% as a smaller version of the first 60%, instead of a different kind of task entirely.

Judgment with a gate is what closes that gap without pretending the judgment away. Nx agents reason over the ambiguous case the way a senior analyst would — citing policy, weighing precedent — and then stop at a gate a human set, for exactly the cases where a wrong call is expensive. Castellan’s straight-through rate is 99.7% now, not because the last 40% became deterministic, but because judgment became something software could do and still show its work.

The ceiling was never a technology limit. It was a category error — asking scripts to do a job that required reasoning, then blaming the scripts when they couldn’t.

Nx
“Judgment with a gate is not a compromise. It’s the whole idea.”

## 3. NUMBERS-LEDGER RECONCILIATION (LEDGER DELTA)
Every number appearing in §1 and §2 is traced below to copy.md's `## NUMBERS LEDGER`.
Bodies are verbatim and are never edited to fix a ledger gap — any number not already
ledgered is ADD-to-ledger, never STRIP. The five items marked "deferred → phase-10" are
KNOWN gaps already scheduled to be patched into copy.md at that phase (per boss brief);
they are listed here for completeness even where they render only via the entity/footer
block rather than inside §1/§2's trimmed prose.

| Number | Where it appears | In copy.md ledger? | Action |
|---|---|---|---|
| 2026 (all date forms: `EFFECTIVE 01 JAN 2026` / `LAST REVIEWED 03 2026` in §1.1/1.2/1.3; `MARCH 2026` / `APRIL 2026` / `MAY 2026` blog meta lines in §2.1/2.2/2.3) | §1.1, §1.2, §1.3, §2.1, §2.2, §2.3 | No explicit ledger entry (copy.md itself uses © 2026, "renewed 03/2026", "target Q4 2026" without a ledger row) | ADD-to-ledger (deferred → phase-10) — KNOWN GAP |
| 6 MIN READ | §2.1 meta line | No | ADD-to-ledger |
| 4 MIN READ | §2.2 meta line | No | ADD-to-ledger |
| 7 MIN READ | §2.3 meta line | No | ADD-to-ledger |
| 100% ("query 100% of transactions directly") | §2.1 body | No (ledger has no "100%" row; Castellan's "0 audit exceptions"/"99.7%" are adjacent but distinct claims) | ADD-to-ledger |
| 50,000 ("50,000 invoice-matches / outcomes / logins", ×3 same paragraph) | §2.2 body | No exact match — adjacent to existing "50K runs" (Element tier annual cap); same order of magnitude, no contradiction | ADD-to-ledger |
| 40% ("the last 40% of cases", dek + body) | §2.3 dek + body | No (ledger only carries "60% ceiling", not its complement) | ADD-to-ledger |
| 60% ("60% straight-through processing... ceiling") | §2.3 body | Yes — ledger: "60% ceiling (also blog #3, same meaning ✓)" | KEEP |
| 99.7% ("straight-through rate is 99.7% now") | §2.3 body | Yes — ledger: Castellan "99.7%" | KEEP |
| 90 days (account-data retention, §1.1 §04; evidence-ledger export availability, §1.2 §07) | §1.1, §1.2 | No (ledger's only "90"-adjacent entries are unrelated) | ADD-to-ledger (one entry, two consistent occurrences — "90-day grace/retention window") |
| 7 years ("evidence-ledger records... retained for 7 years") | §1.1 body | Yes — ledger: "7 yrs retention" (Security section) | KEEP |
| 30 days (GDPR/CCPA rights response §1.1 §06; termination notice §1.2 §07; subprocessor-change notice §1.3 §03) | §1.1, §1.2, §1.3 | Partial — ledger's existing "30 days" = deployment timeline (Demo/ops), a different meaning. copy.md's own residual flags already accept "30" as low-risk multi-meaning | ADD-to-ledger (third meaning — notice/response period) |
| 24 hours ("24-hour credential rotation") | §1.1 §07, §1.3 §04 | Yes — ledger: "24h rotation" | KEEP |
| 72 hours ("within 72 hours of confirmation", breach notification) | §1.3 §07 | No | ADD-to-ledger |
| SOC 2 Type II | §1.1 §07, §1.3 §06 | No | ADD-to-ledger (deferred → phase-10) — KNOWN GAP |
| ISO 27001 | §1.1 §07, §1.3 §06 | No | ADD-to-ledger (deferred → phase-10) — KNOWN GAP |
| 01–08 (ON THIS PAGE TOC ordinals + in-body section numbers, all 3 legal docs) | §1.1, §1.2, §1.3 | N/A — structural navigation/section numbers, not a factual claim | KEEP (exempt from ledger reconciliation) |
| 2022 ("EST. 2022", entity/footer sign-off) | Not rendered inside the trimmed §1/§2 bodies (page-chrome footer is trimmed per the uniform trim rule) — listed per boss known-gap brief since it co-renders sitewide with these legal pages via copy.md §6/§10 | No | ADD-to-ledger (deferred → phase-10) — KNOWN GAP |
| 284.07 (footer figure) | Not rendered inside the trimmed §1/§2 bodies (page-chrome footer is trimmed) — listed per boss known-gap brief, co-renders sitewide via copy.md §10 | No | ADD-to-ledger (deferred → phase-10) — KNOWN GAP |
| U74999KA2022PTC000000 (CIN placeholder format) | Entity block (§1, prepended — not part of any verbatim body) | N/A — intentional unfilled placeholder, not a rendered claim | N/A (placeholder, excluded from ledger until go-live) |

**Tally:** 5 KEEP · 9 ADD-to-ledger (new) · 5 ADD-to-ledger (deferred → phase-10, known gaps) · 1 N/A (placeholder). 0 STRIP — no verbatim wording was altered.

## 4. DECISION LOG

### DL-00-01 — R2-2 blog body count
- Question: Does export/Nexsonium - Blog Post.html contain all 3 full article bodies, or only 1 template article?
- Evidence: 3 distinct `.txt` captures, char counts (innerText incl. page chrome, pre-trim) — `the-audit-is-the-product.txt`: 2182 chars · `why-we-bill-on-runs-not-seats.txt`: 2018 chars · `the-60-ceiling.txt`: 2377 chars. All three exceed the 800-char pass threshold (copy.md §9 intros run ~300 chars). Opening fingerprints are distinct and each begins with its own essay's prose: "JOURNAL / 01" → "The audit is the product." · "JOURNAL / 02" → "Why we bill on runs, not seats." · "JOURNAL / 03" → "The 60% ceiling." No cross-contamination between tabs.
- Finding: 3/3 full bodies present, extracted verbatim, distinct.
- Decision: EXTRACT VERBATIM (no authoring needed).
- By/date: Sonnet 5 (labour) / 2026-07-09.

### DL-00-02 — R2-3 legal body count
- Question: Does export/Nexsonium - Legal.html contain all 3 complete legal-doc bodies (Privacy, Terms, DPA), or did the tab-switcher fail to isolate one of them?
- Evidence: 3 distinct `.txt` captures, char counts (pre-trim) — `privacy.txt`: 2754 chars · `terms.txt`: 2514 chars · `dpa.txt`: 2327 chars. All three exceed the 1500-char pass threshold, all distinct. `dpa.txt` confirmed to carry both a `03 Subprocessors` section and a `06 Audit rights` section, plus the `72 hours` breach-notification line in `07 Breach notification`.
- Finding: 3/3 complete bodies present, extracted verbatim.
- Decision: EXTRACT VERBATIM (no authoring needed).
- Extraction-method note: `scripts/extract-tab-bodies.mjs` clicks each switcher tab by POSITION (Nth `<button>` in the `role="tablist"`), not by label. An earlier label-based attempt missed the `DPA` tab — its button text is literally `DPA`, not "Data Processing" — which caused that attempt to re-capture the Terms body under the DPA slug instead. Switching to an index-based click fixed it; the char-count/fingerprint check above confirms all three legal `.txt` files are now distinct and correctly attributed.
- By/date: Sonnet 5 (labour) / 2026-07-09.
