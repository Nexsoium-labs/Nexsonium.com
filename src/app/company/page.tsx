// src/app/company/page.tsx
import type { Metadata } from "next";
import { PageStub } from "@/components/chrome/PageStub";

export const metadata: Metadata = {
  title: "Company — Nexsonium",
};

export default function CompanyPage() {
  return (
    <PageStub
      index="Nx"
      eyebrow="COMPANY"
      h1="Operations is a solved problem. Almost."
      phaseNote="Phase 09 builds the full Company manifesto (copy.md §6 body, sign-off: NEXSONIUM PRIVATE LIMITED · EST. 2022)."
    />
  );
}
