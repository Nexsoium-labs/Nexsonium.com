// src/app/demo/page.tsx
import type { Metadata } from "next";
import { AtmosphereGlow } from "@/components/chrome/AtmosphereGlow";
import { DemoPitch } from "@/components/sections/demo/DemoPitch";
import { DemoForm } from "@/components/sections/demo/DemoForm";

export const metadata: Metadata = {
  title: "Request a demo — NEXSONIUM",
  description:
    "Thirty minutes, your systems, a real task. Watch Nx plan it, execute it, and hand you the evidence trail.",
};

export default function DemoPage() {
  return (
    // Plan's `calc(100vh - var(--nav-height,80px))` note: Nav.tsx (phase-02)
    // exposes neither a --nav-height CSS variable nor a documented fixed
    // height class for this purpose (it's a fixed-position `h-[68px]` bar
    // with no exported token) — per the plan's own contingency, this drops
    // the calc() and uses min-h-screen instead; an exact fold-to-fold
    // height isn't load-bearing since the split screen scrolls normally.
    <section
      data-screen-label="Demo"
      className="relative grid min-h-screen grid-cols-1 bg-ink-0 text-paper lg:grid-cols-2"
    >
      <AtmosphereGlow variant="cool" className="absolute inset-0 lg:hidden" />
      <div className="relative border-b border-hairline lg:border-b-0 lg:border-r">
        <AtmosphereGlow variant="cool" className="absolute inset-0 max-lg:hidden" />
        <div className="relative">
          <DemoPitch />
        </div>
      </div>
      <div className="relative bg-ink-1">
        <DemoForm />
      </div>
    </section>
  );
}
