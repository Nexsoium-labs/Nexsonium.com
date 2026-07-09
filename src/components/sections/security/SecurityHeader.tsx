// src/components/sections/security/SecurityHeader.tsx
//
// believability-audit-v2 scores Security's accent discipline 9/10 ("clean,
// single eyebrow") — unchanged here. Static cool glow, no drift (D2).

import { Reveal } from '@/components/motion/Reveal';
import { AtmosphereGlow } from '@/components/chrome/AtmosphereGlow';
import { SECURITY_EYEBROW, SECURITY_H1, SECURITY_SUB } from '@/data/security';

export function SecurityHeader() {
  return (
    <header
      data-screen-label="Security header"
      className="relative overflow-hidden border-b border-hairline px-8 pb-24 pt-[172px] max-md:pb-16"
    >
      <AtmosphereGlow
        variant="cool"
        className="pointer-events-none absolute inset-x-0 -top-[180px] mx-auto h-[560px] w-[1000px]"
      />
      <div className="relative mx-auto max-w-[1200px]">
        <Reveal>
          <p className="mono-label m-0 mb-6 text-paper-dim">
            <span className="text-aurum">Nx</span> — {SECURITY_EYEBROW}
          </p>
        </Reveal>
        <Reveal delay={0.07}>
          <h1 className="m-0 mb-6 max-w-[780px] text-balance font-serif text-display-xl leading-[1.06] tracking-[-0.02em]">
            {SECURITY_H1}
          </h1>
        </Reveal>
        <Reveal delay={0.14}>
          <p className="measure m-0 text-body-lg leading-relaxed text-paper-dim">
            {SECURITY_SUB}
          </p>
        </Reveal>
      </div>
    </header>
  );
}
