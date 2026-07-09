// src/app/solutions/page.tsx
//
// ADR-004: baseline-exempt (no export reference for this exact page).
// Boss reviews its 1440px/375px screenshots directly in Task 8 — there
// is no design/reference/solutions-index baseline to screenshot-compare.

import type { Metadata } from 'next';
import { SolutionsIndexHeader } from '@/components/sections/solutions/SolutionsIndexHeader';
import { SolutionsGrid } from '@/components/sections/solutions/SolutionsGrid';
import { SolutionsIndexCTA } from '@/components/sections/solutions/SolutionsIndexCTA';

export const metadata: Metadata = {
  title: 'Solutions — Nexsonium',
  description:
    'Nx runs the same autonomous core across five operating functions — reconciliation to claims triage, each with its own systems, approval gates, and evidence trail.',
};

export default function SolutionsIndexPage() {
  return (
    <main>
      <SolutionsIndexHeader />
      <SolutionsGrid />
      <SolutionsIndexCTA />
    </main>
  );
}
