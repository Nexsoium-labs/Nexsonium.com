// src/app/solutions/page.tsx
//
// ADR-004: baseline-exempt (no export reference for this exact page).
// Boss reviews its 1440px/375px screenshots directly in Task 8 — there
// is no design/reference/solutions-index baseline to screenshot-compare.

import type { Metadata } from 'next';
import { SolutionsIndexHeader } from '@/components/sections/solutions/SolutionsIndexHeader';
import { SolutionsGrid } from '@/components/sections/solutions/SolutionsGrid';
import { SolutionsIndexCTA } from '@/components/sections/solutions/SolutionsIndexCTA';
import { createMetadata, ROUTE_SEO } from '@/lib/seo';

export const metadata: Metadata = createMetadata('/solutions', ROUTE_SEO['/solutions']);

export default function SolutionsIndexPage() {
  return (
    <main>
      <SolutionsIndexHeader />
      <SolutionsGrid />
      <SolutionsIndexCTA />
    </main>
  );
}
