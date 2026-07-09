// src/app/security/page.tsx
import type { Metadata } from 'next';
import { SecurityHeader } from '@/components/sections/security/SecurityHeader';
import { FourPillars } from '@/components/sections/security/FourPillars';
import { Certifications } from '@/components/sections/security/Certifications';
import { Disclosure } from '@/components/sections/security/Disclosure';
import { WhitepaperCTA } from '@/components/sections/security/WhitepaperCTA';

export const metadata: Metadata = {
  title: 'Security — Nexsonium',
  description: 'We don’t ask you to trust agents. We give you the ledger that makes trust unnecessary.',
};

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
