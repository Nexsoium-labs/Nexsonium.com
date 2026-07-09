// src/components/sections/customers/CustomersHeader.tsx
//
// D12: this exact H1/sub/eyebrow isn't in copy.md (no "Customers index"
// section exists there) — used verbatim from the export, confirmed
// arithmetically sound by believability-audit-v2.md §B. v1.2-addendum-pending.

import { Reveal } from '@/components/motion/Reveal';
import { AtmosphereGlow } from '@/components/chrome/AtmosphereGlow';

export function CustomersHeader() {
  return (
    <header
      data-screen-label="Customers header"
      className="relative overflow-hidden border-b border-hairline px-8 pb-16 pt-[172px]"
    >
      <AtmosphereGlow
        variant="cool"
        className="pointer-events-none absolute inset-x-0 -top-[180px] mx-auto h-[520px] w-[1000px]"
      />
      <div className="relative mx-auto max-w-[1200px]">
        <Reveal>
          <p className="mono-label m-0 mb-6 text-paper-dim">
            <span className="text-aurum">01</span> — CUSTOMERS
          </p>
        </Reveal>
        <Reveal delay={0.07}>
          <h1 className="m-0 mb-6 max-w-[780px] text-balance font-serif text-[clamp(44px,5.5vw,76px)] font-normal leading-[1.04] tracking-[-0.02em]">
            In production, not in <em className="italic">pilot</em>.
          </h1>
        </Reveal>
        <Reveal delay={0.14}>
          <p className="measure m-0 text-body-lg leading-relaxed text-paper-dim">
            47 of the world&rsquo;s largest operators run Nexsonium agents
            against real workflows, real systems, real audits — 31
            countries, zero sandboxes.
          </p>
        </Reveal>
      </div>
    </header>
  );
}
