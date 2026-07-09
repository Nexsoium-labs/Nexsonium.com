// src/app/solutions/[slug]/page.tsx
//
// DEVIATION FROM PLAN (forced, flagged to boss): the plan's generateMetadata
// / page component destructure `params` as a plain synchronous object.
// Next.js 15's generated route types require Server Component page props'
// `params` to be a Promise (`Promise<{ slug: string }>`), awaited before
// use — the plan's original code fails `next build`'s
// ".next/types/app/.../page.ts" constraint check. Fixed here (and in the
// other 3 dynamic-segment routes: customers/[slug], blog/[slug],
// legal/[doc]) by typing params as a Promise and awaiting it; behavior is
// otherwise identical to the plan.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageStub } from "@/components/chrome/PageStub";

// Locked slugs — design/linkmap.md rows 4–8.
const SOLUTIONS = {
  finance: {
    eyebrow: "FINANCE OPERATIONS",
    h1: "Close the books while you sleep.",
    sub: "Nx runs reconciliation, three-way matching, and close orchestration across your ERP stack — 4.2 days cut from the average close.",
  },
  healthcare: {
    eyebrow: "HEALTHCARE OPERATIONS",
    h1: "Paperwork ends. Care continues.",
    sub: "Prior authorization, claims triage, and revenue-cycle work — executed inside Epic and your payer portals, with a clinician gate on every clinical judgment.",
  },
  energy: {
    eyebrow: "ENERGY & INDUSTRIAL",
    h1: "Heavy industry, light paperwork.",
    sub: "Field-ticket validation, regulatory filings, and maintenance scheduling across SAP, Maximo, and 40+ regulatory portals.",
  },
  logistics: {
    eyebrow: "LOGISTICS & SUPPLY CHAIN",
    h1: "Every shipment answers for itself.",
    sub: "Exception management, rebooking, and freight audit across your TMS, carriers, and customs brokers — 24/7, in 31 countries.",
  },
  insurance: {
    eyebrow: "INSURANCE",
    h1: "Underwrite the risk, not the routing.",
    sub: "Claims triage, policy servicing, and reinsurance reporting inside Guidewire and your broker channels — with an adjuster gate on every payout.",
  },
} as const satisfies Record<
  string,
  { eyebrow: string; h1: string; sub: string }
>;

type SolutionSlug = keyof typeof SOLUTIONS;

// No other slug is ever valid — a request for an unknown slug 404s.
export const dynamicParams = false;

export function generateStaticParams() {
  return (Object.keys(SOLUTIONS) as SolutionSlug[]).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const entry = SOLUTIONS[slug as SolutionSlug];
  return { title: entry ? `${entry.h1} — Nexsonium` : "Nexsonium" };
}

export default async function SolutionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const entry = SOLUTIONS[slug as SolutionSlug];
  if (!entry) notFound();

  return (
    <PageStub
      eyebrow={entry.eyebrow}
      h1={entry.h1}
      sub={entry.sub}
      phaseNote="Phase 08 builds the full Solution detail page (pillars, proof metric, CTA — switcher-as-links per believability-audit-v2 P0-3)."
    />
  );
}
