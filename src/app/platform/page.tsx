// src/app/platform/page.tsx
import type { Metadata } from "next";
import { PageStub } from "@/components/chrome/PageStub";

export const metadata: Metadata = {
  title: "Platform — Nexsonium",
};

export default function PlatformPage() {
  return (
    <PageStub
      index="Nx"
      eyebrow="THE PLATFORM"
      h1={
        <>
          One platform, from plan to <em className="italic">proof</em>.
        </>
      }
      sub="Nexsonium is a single control plane for autonomous operations — the same agents plan, reason, act, and produce audit-ready evidence across every system you run."
      phaseNote="Phase 06 builds the full Platform experience — anatomy strip, capabilities, ScenarioDemo, integrations grid, architecture schematic."
    />
  );
}
