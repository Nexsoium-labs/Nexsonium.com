// src/app/security/page.tsx
import type { Metadata } from 'next';
import { SecurityHeader } from '@/components/sections/security/SecurityHeader';
import { FourPillars } from '@/components/sections/security/FourPillars';
import { Certifications } from '@/components/sections/security/Certifications';
import { Disclosure } from '@/components/sections/security/Disclosure';
import { WhitepaperCTA } from '@/components/sections/security/WhitepaperCTA';
import { createMetadata, ROUTE_SEO } from '@/lib/seo';

export const metadata: Metadata = createMetadata('/security', ROUTE_SEO['/security']);

export default function SecurityPage() {
  return (
    <main>
      <SecurityHeader />
      <FourPillars />
      <Certifications />
      <Disclosure />
      <WhitepaperCTA />
    </main>
  );
}
