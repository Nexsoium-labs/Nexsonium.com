// src/app/security/page.tsx
import type { Metadata } from "next";
import { PageStub } from "@/components/chrome/PageStub";

export const metadata: Metadata = {
  title: "Security — Nexsonium",
};

export default function SecurityPage() {
  return (
    <PageStub
      index="Nx"
      eyebrow="SECURITY"
      h1="Trust is an evidence problem."
      sub="We don’t ask you to trust agents. We give you the ledger that makes trust unnecessary."
      phaseNote="Phase 09 builds the full Security page (deployment, evidence ledger, access & approval, model isolation, certifications, disclosure)."
    />
  );
}
