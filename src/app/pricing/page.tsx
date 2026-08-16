// src/app/pricing/page.tsx
import type { Metadata } from "next";
import { PricingHero } from "@/components/sections/pricing/PricingHero";
import { PricingTiers } from "@/components/sections/pricing/PricingTiers";
import { ComparisonTable } from "@/components/sections/pricing/ComparisonTable";
import { FaqAccordion } from "@/components/sections/pricing/FaqAccordion";
import { createMetadata, ROUTE_SEO } from "@/lib/seo";

export const metadata: Metadata = createMetadata("/pricing", ROUTE_SEO["/pricing"]);

export default function PricingPage() {
  return (
    <main>
      <PricingHero />
      <PricingTiers />
      <ComparisonTable />
      <FaqAccordion />
    </main>
  );
}
