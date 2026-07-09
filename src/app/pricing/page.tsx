// src/app/pricing/page.tsx
import type { Metadata } from "next";
import { PageStub } from "@/components/chrome/PageStub";

export const metadata: Metadata = {
  title: "Pricing — Nexsonium",
};

export default function PricingPage() {
  return (
    <PageStub
      index="Nx"
      eyebrow="PRICING"
      h1="Priced on work, not seats."
      sub="You pay for completed workflow runs — verified, audited, and correct. Pilots start in 30 days."
      phaseNote="Phase 07 builds the full Pricing page (Element/Compound/Reactor tier cards, believability-audit-v2 P0-1 fix, spring FAQ accordion)."
    />
  );
}
