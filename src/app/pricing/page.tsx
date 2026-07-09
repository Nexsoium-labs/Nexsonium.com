// src/app/pricing/page.tsx
import type { Metadata } from "next";
import { PricingHero } from "@/components/sections/pricing/PricingHero";
import { PricingTiers } from "@/components/sections/pricing/PricingTiers";
import { ComparisonTable } from "@/components/sections/pricing/ComparisonTable";
import { FaqAccordion } from "@/components/sections/pricing/FaqAccordion";

export const metadata: Metadata = {
  title: "Pricing — NEXSONIUM",
  description:
    "You pay for completed workflow runs — verified, audited, and correct. Pilots start in 30 days.",
};

export default function PricingPage() {
  return (
    <>
      <PricingHero />
      <PricingTiers />
      <ComparisonTable />
      <FaqAccordion />
    </>
  );
}
