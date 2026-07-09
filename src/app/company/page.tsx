// src/app/company/page.tsx
import type { Metadata } from 'next';
import { ManifestoHeader } from '@/components/sections/company/ManifestoHeader';
import { ManifestoBody } from '@/components/sections/company/ManifestoBody';
import { FounderSection } from '@/components/sections/company/FounderSection';
import { InvestorWall } from '@/components/sections/company/InvestorWall';
import { PrinciplesGrid } from '@/components/sections/company/PrinciplesGrid';
import { EntityStrip } from '@/components/sections/company/EntityStrip';
import { CompanyCTA } from '@/components/sections/company/CompanyCTA';

export const metadata: Metadata = {
  title: 'Company — Nexsonium',
  description: 'Operations is a solved problem. Almost. The manifesto behind Nexsonium.',
};

export default function CompanyPage() {
  return (
    <main>
      <ManifestoHeader />
      <ManifestoBody />
      <FounderSection />
      <InvestorWall />
      <PrinciplesGrid />
      <EntityStrip />
      <CompanyCTA />
    </main>
  );
}
