// src/app/solutions/[slug]/page.tsx
//
// `params` typed/awaited as a Promise per Next.js 15's generated route-type
// constraint (already correct in the phase-08 plan's own snippet — the
// phase-02 stub this file replaces documented the same requirement).
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SOLUTIONS, getSolution } from '@/data/solutions';
import { SolutionHeader } from '@/components/sections/solutions/SolutionHeader';
import { WorkflowPillars } from '@/components/sections/solutions/WorkflowPillars';
import { ProofBand } from '@/components/sections/solutions/ProofBand';
import { SolutionCTA } from '@/components/sections/solutions/SolutionCTA';
import { createMetadata } from '@/lib/seo';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return SOLUTIONS.map((solution) => ({ slug: solution.slug }));
}

// Any slug outside the 5 generated above 404s — no on-demand rendering
// for unknown industries.
export const dynamicParams = false;

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const solution = getSolution(slug);
  if (!solution) return {};
  return createMetadata(`/solutions/${slug}`, {
    title: `${solution.name} — Nexsonium`,
    description: solution.sub,
  });
}

export default async function SolutionPage({ params }: PageProps) {
  const { slug } = await params;
  const solution = getSolution(slug);
  if (!solution) notFound();

  return (
    <main>
      <SolutionHeader solution={solution} />
      <WorkflowPillars solution={solution} />
      <ProofBand solution={solution} />
      <SolutionCTA solution={solution} />
    </main>
  );
}
