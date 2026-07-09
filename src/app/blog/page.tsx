// src/app/blog/page.tsx
//
// Copy sourced verbatim from the locked export's real Blog index
// (export/Nexsonium - Blog.html, grepped 2026-07-09) — flagged
// v1.2-addendum-pending per standing policy. Its sub line already matches
// copy.md §10 Microcopy's newsletter line almost exactly ("One essay a
// month. No product spam"), so no new claim is introduced.
import type { Metadata } from "next";
import { PageStub } from "@/components/chrome/PageStub";

export const metadata: Metadata = {
  title: "Blog — Nexsonium",
};

export default function BlogIndexPage() {
  return (
    <PageStub
      index="Nx"
      eyebrow="JOURNAL"
      h1="Notes on autonomous operations."
      sub="One essay a month. No product spam — the thinking behind how we build. (v1.2-addendum-pending — sourced from export/Nexsonium - Blog.html.)"
      links={[
        { label: "The audit is the product.", href: "/blog/the-audit-is-the-product" },
        { label: "Why we bill on runs, not seats.", href: "/blog/why-we-bill-on-runs-not-seats" },
        { label: "The 60% ceiling.", href: "/blog/the-60-ceiling" },
      ]}
      phaseNote="Phase 09 builds the full Blog index (post list)."
    />
  );
}
