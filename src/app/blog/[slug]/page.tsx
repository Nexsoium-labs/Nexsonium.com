// src/app/blog/[slug]/page.tsx
//
// DEVIATION FROM PLAN (forced, flagged to boss): `params` typed/awaited as
// a Promise per Next.js 15's generated route-type constraint — see
// solutions/[slug]/page.tsx's header comment for the full rationale.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageStub } from "@/components/chrome/PageStub";

// Locked slugs — design/linkmap.md rows 18–20. Kebab-cased from copy.md §9
// titles per the linkmap's slug-derivation note.
const POSTS = {
  "the-audit-is-the-product": {
    h1: "The audit is the product.",
    sub: "Everyone demos the agent doing the work. Nobody demos the agent explaining the work to a regulator, eleven months later, under oath. Here’s why we built the ledger before we built the agent — and why every autonomy vendor will eventually copy the order of operations.",
  },
  "why-we-bill-on-runs-not-seats": {
    h1: "Why we bill on runs, not seats.",
    sub: "Seat pricing made sense when software was a tool a person used. An agent isn’t a tool; it’s headcount that happens to be software. Billing it like Photoshop produces incentives everyone regrets. A short essay on pricing work.",
  },
  "the-60-ceiling": {
    h1: "The 60% ceiling.",
    sub: "Every RPA program hits the same wall: the last 40% of cases carry judgment, and scripts don’t judge. Three case patterns from customers who broke the ceiling — and what “judgment with a gate” looks like in production numbers.",
  },
} as const satisfies Record<string, { h1: string; sub: string }>;

type PostSlug = keyof typeof POSTS;

export const dynamicParams = false;

export function generateStaticParams() {
  return (Object.keys(POSTS) as PostSlug[]).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const entry = POSTS[slug as PostSlug];
  return { title: entry ? `${entry.h1} — Nexsonium Journal` : "Nexsonium" };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const entry = POSTS[slug as PostSlug];
  if (!entry) notFound();

  return (
    <PageStub
      index="Nx"
      eyebrow="JOURNAL"
      h1={entry.h1}
      sub={entry.sub}
      phaseNote="Phase 09 renders the full essay body from design/copy-v1.2-addendum.md §2 (extracted verbatim from export/Nexsonium - Blog Post.html)."
    />
  );
}
