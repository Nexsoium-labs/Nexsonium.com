// src/components/sections/company/ManifestoHeader.tsx
//
// believability-audit-v2 already scores Company's accent discipline 9/10
// ("single eyebrow, clean") — this header changes nothing about that: one
// aurum index digit, nothing else gold on the page. Static cool glow (no
// `drift` prop — phase-09 plan D2), matching the calm mandate.

import { Reveal } from '@/components/motion/Reveal';
import { AtmosphereGlow } from '@/components/chrome/AtmosphereGlow';
import { MANIFESTO_EYEBROW, MANIFESTO_H1 } from '@/data/company';

export function ManifestoHeader() {
  return (
    <header
      data-screen-label="Company header"
      className="relative overflow-hidden border-b border-hairline px-8 pb-24 pt-[172px] max-md:pb-16"
    >
      <AtmosphereGlow
        variant="cool"
        className="pointer-events-none absolute inset-x-0 -top-[180px] mx-auto h-[560px] w-[1000px]"
      />
      <div className="relative mx-auto max-w-[1200px]">
        <Reveal>
          <p className="mono-label m-0 mb-6 text-paper-dim">
            <span className="text-aurum">Nx</span> — {MANIFESTO_EYEBROW}
          </p>
        </Reveal>
        <Reveal delay={0.07}>
          <h1 className="measure m-0 max-w-[780px] text-balance font-serif text-display-xl leading-[1.06] tracking-[-0.02em]">
            {MANIFESTO_H1}
          </h1>
        </Reveal>
      </div>
    </header>
  );
}
