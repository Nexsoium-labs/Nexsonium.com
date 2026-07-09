// src/app/customers/page.tsx
//
// Copy sourced verbatim from the locked export's real Customers index
// (export/Nexsonium - Customers.html, grepped 2026-07-09) — this page DOES
// have an export baseline (unlike /solutions), it just hasn't been
// promoted into design/copy.md yet. Numbers 47 and 31 are both already in
// the NUMBERS LEDGER (hero-only "47", "31" countries) — no new numbers
// introduced. Flagged v1.2-addendum-pending per standing policy.
import type { Metadata } from "next";
import { PageStub } from "@/components/chrome/PageStub";

export const metadata: Metadata = {
  title: "Customers — Nexsonium",
};

export default function CustomersIndexPage() {
  return (
    <PageStub
      index="01"
      eyebrow="CUSTOMERS"
      h1={
        <>
          In production, not in <em className="italic">pilot</em>.
        </>
      }
      sub="47 of the world’s largest operators run Nexsonium agents against real workflows, real systems, real audits — 31 countries, zero sandboxes. (v1.2-addendum-pending — sourced from export/Nexsonium - Customers.html.)"
      links={[
        { label: "Castellan Energy", href: "/customers/castellan-energy" },
        { label: "Marren Health", href: "/customers/marren-health" },
        { label: "Arclight Logistics", href: "/customers/arclight-logistics" },
      ]}
      phaseNote="Phase 08 builds the full Customers index (filterable case-study grid, believability-audit-v2 P0-2 fix applied)."
    />
  );
}
