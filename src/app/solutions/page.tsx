// src/app/solutions/page.tsx
//
// ADR-004 (design/decisions/ADR-004-solutions-index-baseline-exempt.md):
// this index has no export baseline — it did not exist as a standalone
// page in the locked export (only the per-function Solutions template
// did). Copy below is newly authored, minimal, and names only the five
// real function categories (no invented metrics) — flagged
// v1.2-addendum-pending until it is promoted into design/copy.md.
import type { Metadata } from "next";
import { PageStub } from "@/components/chrome/PageStub";

export const metadata: Metadata = {
  title: "Solutions — Nexsonium",
};

export default function SolutionsIndexPage() {
  return (
    <PageStub
      index="Nx"
      eyebrow="SOLUTIONS"
      h1="Five functions of the element."
      sub="Finance, healthcare, energy, logistics, insurance — the same element, industry by industry. (v1.2-addendum-pending — copy newly authored per ADR-004; no export baseline exists for this index.)"
      links={[
        { label: "Finance Operations", href: "/solutions/finance" },
        { label: "Healthcare Operations", href: "/solutions/healthcare" },
        { label: "Energy & Industrial", href: "/solutions/energy" },
        { label: "Logistics & Supply Chain", href: "/solutions/logistics" },
        { label: "Insurance", href: "/solutions/insurance" },
      ]}
      phaseNote="Phase 08 builds the full Solutions index (5-function overview linking to each slug, header pattern from the solutions template). Boss reviews its 1440px/375px screenshots directly, per ADR-004."
    />
  );
}
