// src/app/platform/page.tsx
import type { Metadata } from "next";
import { PlatformHeader } from "@/components/sections/platform/PlatformHeader";
import { PillarNav } from "@/components/sections/platform/PillarNav";
import { CapabilityCards } from "@/components/sections/platform/CapabilityCards";
import { AnatomyStrip } from "@/components/sections/platform/AnatomyStrip";
import { ArchitectureDiagram } from "@/components/sections/platform/ArchitectureDiagram";
import { IntegrationsGrid } from "@/components/sections/platform/IntegrationsGrid";
import { SecurityPillar } from "@/components/sections/platform/SecurityPillar";
import { DemoPanel } from "@/components/sections/platform/DemoPanel";
import { VERIFICATION } from "@/data/platform";
import ScenarioDemo from "@/components/systems/ScenarioDemo";

export const metadata: Metadata = {
  title: "Platform — Nexsonium",
  description: "One platform, from plan to proof. Agents plan, reason, act, and produce audit-ready evidence across every system you run.",
};

export default function PlatformPage() {
  return (
    <main>
      <PlatformHeader />
      <PillarNav />
      <CapabilityCards />
      <AnatomyStrip />

      {/* VERIFICATION pillar: architecture schematic + the live ScenarioDemo */}
      <section id="verification" style={{ padding: "120px 32px", borderBottom: "1px solid var(--hairline)" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <p style={{ margin: "0 0 40px", fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--paper-faint)" }}>
            <span style={{ color: "var(--aurum)" }}>{VERIFICATION.eyebrowIndex}</span> — {VERIFICATION.eyebrowLabel}
          </p>
          <div style={{ marginBottom: 72 }}>
            <ArchitectureDiagram />
          </div>
          <ScenarioDemo />
        </div>
      </section>

      <IntegrationsGrid />
      <SecurityPillar />
      <DemoPanel />
    </main>
  );
}
