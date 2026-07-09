// src/app/demo/page.tsx
import type { Metadata } from "next";
import { PageStub } from "@/components/chrome/PageStub";

export const metadata: Metadata = {
  title: "Request a Demo — Nexsonium",
};

export default function DemoPage() {
  return (
    <PageStub
      index="Nx"
      eyebrow="REQUEST A DEMO"
      h1="Bring one workflow. We’ll run it live."
      sub="Thirty minutes, your systems, a real task. You’ll watch Nx plan it, execute it, and hand you the evidence trail."
      phaseNote="Phase 07 builds the full 3-step animated Demo form, wired to a live Supabase insert."
    />
  );
}
