// src/data/blog.ts
//
// Single source of truth for /blog and /blog/[slug]. Title/intro fields
// are copy.md §9 verbatim (already used by phase-02's PageStub). `body`
// fields are copied VERBATIM from design/copy-v1.2-addendum.md §2.1-2.3
// (phase-09 plan D4) — the addendum's captured text exactly, preserving
// its own paragraph breaks; nothing re-worded, nothing summarized.
//
// Copy-in note (deviation from the plan's literal skeleton, both bounded
// and documented per plan Task 5's own instruction: "do not duplicate the
// intro paragraph inside `body` if the addendum's captured text already
// starts with it; start `body` at the second paragraph"): each addendum
// essay opens with its own title line and a dek paragraph that duplicates
// (word-for-word, as a prefix) the `intro` field below — both are skipped
// here since `intro` already renders in EssayHeader and the title already
// renders as the H1. `body` therefore starts at the byline meta line
// (e.g. "MARCH 2026 · 6 MIN READ · NEXSONIUM TEAM") and runs through the
// closing "Nx / <quote>" pull-quote block — every remaining word of the
// addendum's captured text is preserved, verbatim, as its own paragraph
// entry split on the addendum's own blank lines.
//
// Every number inside a body must already appear in the addendum's §3
// LEDGER DELTA — if `check-content.mjs` (phase-10) later flags one that
// doesn't, the fix belongs in the addendum's ledger, not a silent edit
// here.

export type BlogSlug =
  | 'the-audit-is-the-product'
  | 'why-we-bill-on-runs-not-seats'
  | 'the-60-ceiling';

export interface BlogPost {
  slug: BlogSlug;
  title: string;
  intro: string;
  /** Verbatim from design/copy-v1.2-addendum.md — paragraphs split on blank lines. */
  body: string[];
}

export const JOURNAL_EYEBROW = 'JOURNAL';

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: 'the-audit-is-the-product',
    title: 'The audit is the product.',
    intro:
      'Everyone demos the agent doing the work. Nobody demos the agent explaining the work to a regulator, eleven months later, under oath. Here’s why we built the ledger before we built the agent — and why every autonomy vendor will eventually copy the order of operations.',
    // design/copy-v1.2-addendum.md §2.1, verbatim, starting after the
    // title/dek (both duplicated by title/intro above).
    body: [
      'MARCH 2026 · 6 MIN READ · NEXSONIUM TEAM',
      'Every autonomy demo follows the same script. An agent reads an inbox, drafts a response, files a form, closes a ticket. The room applauds the speed. Nobody in the room asks the only question that matters a year later: can you show me why it did that?',
      'We learned this the slow way, watching pilot after pilot stall at the same gate — not a technical one. A compliance one. The agent worked. Nobody could sign off on it, because “it worked” isn’t evidence. An auditor doesn’t accept a demo. An auditor accepts a record.',
      'So we built the record first. Every Nx action writes to an append-only ledger before it executes, not after: the policy it cited, the data it read, the approver who gated it, the output it produced. The agent is, in a real sense, a byproduct of the ledger — it exists to generate evidence, and the work is what falls out of doing that correctly.',
      'This ordering sounds backwards until you sit across from a Chief Audit Executive. Then it’s the only ordering that survives contact with the room. Castellan Energy’s auditors didn’t approve invoice automation because it was fast. They approved it because they could query 100% of transactions directly, any time, without asking anyone’s permission.',
      'Every autonomy vendor will converge on this eventually, because the alternative doesn’t scale past a pilot. You cannot audit a black box quarterly forever. At some point the box has to keep its own receipts. We just built the receipts before we built the box.',
      'Nx\n“The breakthrough isn’t the acting. It’s the accounting.”',
    ],
  },
  {
    slug: 'why-we-bill-on-runs-not-seats',
    title: 'Why we bill on runs, not seats.',
    intro:
      'Seat pricing made sense when software was a tool a person used. An agent isn’t a tool; it’s headcount that happens to be software. Billing it like Photoshop produces incentives everyone regrets. A short essay on pricing work.',
    // design/copy-v1.2-addendum.md §2.2, verbatim, starting after the
    // title/dek (both duplicated by title/intro above).
    body: [
      'APRIL 2026 · 4 MIN READ · NEXSONIUM TEAM',
      'Ask a SaaS vendor how many seats you need and you’ve already lost the thread. Seats measure how many humans are logged in, which was a fine proxy for value when software was a faster pen. It is not a proxy for anything when the software is doing the work a person used to do.',
      'We priced Nx on completed, verified workflow runs for a blunt reason: that’s the unit that maps to value delivered. A finance team running 50,000 invoice-matches a year is buying 50,000 outcomes, not 50,000 logins. Charging them per seat would mean charging them for the wrong thing — and worse, it would reward us for adding friction, not removing it.',
      'Run-based pricing also fixes an incentive problem seat pricing quietly creates. A vendor billing per seat wants more people logged in, not fewer errors. A vendor billing per run wants every run to complete cleanly the first time — which is also what the customer wants. We don’t charge for failed or human-reverted runs, on any tier, because billing a customer for our mistake is not a business model, it’s a tax.',
      'The number that surprised us: customers don’t ask for seat-based pricing back, even the ones who came from RPA tools billed that way. Once you’ve seen a bill that tracks outcomes instead of logins, the old model looks like what it always was — a proxy for a proxy.',
      'Nx\n“Bill the outcome, and the incentives sort themselves out.”',
    ],
  },
  {
    slug: 'the-60-ceiling',
    title: 'The 60% ceiling.',
    intro:
      'Every RPA program hits the same wall: the last 40% of cases carry judgment, and scripts don’t judge. Three case patterns from customers who broke the ceiling — and what “judgment with a gate” looks like in production numbers.',
    // design/copy-v1.2-addendum.md §2.3, verbatim, starting after the
    // title/dek (both duplicated by title/intro above).
    body: [
      'MAY 2026 · 7 MIN READ · NEXSONIUM TEAM',
      'Robotic process automation has a number it doesn’t advertise. Across the deployments we’ve studied, script-based automation plateaus around 60% straight-through processing — and stays there, project after project, industry after industry. The remaining 40% isn’t a backlog to burn down. It’s a different kind of problem.',
      'The easy 60% is easy because it’s deterministic: field matches field, threshold clears threshold, route A or route B. The hard 40% requires reading context a script can’t hold — a vendor’s payment terms changed mid-quarter, a claim looks like fraud but isn’t, a filing deadline moved because a regulator issued guidance last Tuesday. Scripts don’t judge. They branch.',
      'Castellan Energy sat at that ceiling for three years before Nx. Their team hadn’t failed to automate — they’d automated everything automatable, and then hired more people to handle exactly the cases that made the job worth having a human in it. The mistake was treating the remaining 40% as a smaller version of the first 60%, instead of a different kind of task entirely.',
      'Judgment with a gate is what closes that gap without pretending the judgment away. Nx agents reason over the ambiguous case the way a senior analyst would — citing policy, weighing precedent — and then stop at a gate a human set, for exactly the cases where a wrong call is expensive. Castellan’s straight-through rate is 99.7% now, not because the last 40% became deterministic, but because judgment became something software could do and still show its work.',
      'The ceiling was never a technology limit. It was a category error — asking scripts to do a job that required reasoning, then blaming the scripts when they couldn’t.',
      'Nx\n“Judgment with a gate is not a compromise. It’s the whole idea.”',
    ],
  },
];

export function getBlogPost(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((p) => p.slug === slug);
}

/** copy.md §10 Microcopy — Newsletter. */
export const NEWSLETTER = {
  eyebrow: 'NEWSLETTER',
  body: 'One essay a month. No product spam.',
  placeholder: 'you@company.com',
  buttonIdle: 'SUBSCRIBE',
  buttonDone: 'Subscribed.',
  confirmation: 'Subscribed. First essay arrives this month.',
  emailError: 'Enter a valid work email.',
};
