// src/app/customers/[slug]/page.tsx
//
// DEVIATION FROM PLAN (forced, flagged to boss): `params` typed/awaited as
// a Promise per Next.js 15's generated route-type constraint — see
// solutions/[slug]/page.tsx's header comment for the full rationale.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageStub } from "@/components/chrome/PageStub";

// Locked slugs — design/linkmap.md rows 10–12.
const CASE_STUDIES = {
  "castellan-energy": {
    eyebrow: "CASTELLAN ENERGY · FINANCE",
    h1: "Eleven days to six hours.",
    sub: "How a $6B energy operator rebuilt invoice-to-pay around supervised agents — and recovered $14.2M in year one.",
  },
  "marren-health": {
    eyebrow: "MARREN HEALTH · HEALTHCARE",
    h1: "The backlog that vanished.",
    sub: "A 14-hospital system cleared a 9-week prior-authorization backlog in 11 days — with a clinician approving every clinical call.",
  },
  "arclight-logistics": {
    eyebrow: "ARCLIGHT LOGISTICS · SUPPLY CHAIN",
    h1: "Exceptions in twenty-two minutes.",
    sub: "A global 3PL turned shipment exceptions from a night-shift war room into a supervised, self-resolving system.",
  },
} as const satisfies Record<
  string,
  { eyebrow: string; h1: string; sub: string }
>;

type CaseStudySlug = keyof typeof CASE_STUDIES;

export const dynamicParams = false;

export function generateStaticParams() {
  return (Object.keys(CASE_STUDIES) as CaseStudySlug[]).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const entry = CASE_STUDIES[slug as CaseStudySlug];
  return { title: entry ? `${entry.h1} — Nexsonium` : "Nexsonium" };
}

export default async function CaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const entry = CASE_STUDIES[slug as CaseStudySlug];
  if (!entry) notFound();

  return (
    <PageStub
      eyebrow={entry.eyebrow}
      h1={entry.h1}
      sub={entry.sub}
      phaseNote="Phase 08 builds the full case-study page (magazine layout, count-up metrics, quote, situation/run/numbers sections)."
    />
  );
}
