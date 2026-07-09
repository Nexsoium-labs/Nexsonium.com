// src/app/customers/page.tsx
//
// D14: the "Reach" strip reuses phase-03's LogoWall verbatim (same
// "RUNNING OPERATIONS AT" label, same 8 names, same "+ 39 MORE IN
// PRODUCTION") instead of porting the export's distinct 5-name/"+ 42 MORE"
// variant — "42" is not in the NUMBERS LEDGER. Zero new ledger risk.
import type { Metadata } from 'next';
import { CustomersHeader } from '@/components/sections/customers/CustomersHeader';
import { CaseStudyFilter } from '@/components/sections/customers/CaseStudyFilter';
import LogoWall from '@/components/sections/home/LogoWall';
import { CustomersCTA } from '@/components/sections/customers/CustomersCTA';

export const metadata: Metadata = {
  title: 'Customers — Nexsonium',
  description:
    'Forty-seven of the world’s largest operators run Nexsonium agents against real workflows, real systems, real audits — 31 countries, zero sandboxes.',
};

export default function CustomersPage() {
  return (
    <main>
      <CustomersHeader />
      <CaseStudyFilter />
      <LogoWall />
      <CustomersCTA />
    </main>
  );
}
