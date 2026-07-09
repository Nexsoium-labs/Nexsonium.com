// src/app/customers/[slug]/page.tsx
//
// `params` typed/awaited as a Promise per Next.js 15's generated route-type
// constraint (already correct in the phase-08 plan's own snippet — the
// phase-02 stub this file replaces documented the same requirement).
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CASE_STUDIES, getCaseStudy } from '@/data/case-studies';
import { CaseHeader } from '@/components/sections/case-study/CaseHeader';
import { HeroMetrics } from '@/components/sections/case-study/HeroMetrics';
import { Narrative } from '@/components/sections/case-study/Narrative';
import { PullQuote } from '@/components/sections/case-study/PullQuote';
import { NumbersGrid } from '@/components/sections/case-study/NumbersGrid';
import { MoreCases } from '@/components/sections/case-study/MoreCases';
import { CaseCTA } from '@/components/sections/case-study/CaseCTA';
import { createMetadata } from '@/lib/seo';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return CASE_STUDIES.map((cs) => ({ slug: cs.slug }));
}

// /customers/castellan-energy is in the phase-11 Lighthouse gate — any
// slug outside these 3 404s, no on-demand rendering.
export const dynamicParams = false;

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const caseStudy = getCaseStudy(slug);
  if (!caseStudy) return {};
  return createMetadata(`/customers/${slug}`, {
    title: `${caseStudy.title} — Nexsonium`,
    description: caseStudy.standfirst,
  });
}

export default async function CaseStudyPage({ params }: PageProps) {
  const { slug } = await params;
  const caseStudy = getCaseStudy(slug);
  if (!caseStudy) notFound();

  return (
    <main>
      <CaseHeader caseStudy={caseStudy} />
      <HeroMetrics caseStudy={caseStudy} />
      <Narrative caseStudy={caseStudy} />
      <PullQuote caseStudy={caseStudy} />
      <NumbersGrid caseStudy={caseStudy} />
      <MoreCases current={caseStudy.slug} />
      <CaseCTA />
    </main>
  );
}
