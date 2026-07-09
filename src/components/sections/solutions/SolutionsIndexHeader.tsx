// src/components/sections/solutions/SolutionsIndexHeader.tsx
//
// ADR-004: /solutions has no export baseline. Header pattern (radial cool
// glow, mono eyebrow + aurum index digit, serif H1, 620px-measure sub) is
// reused from the Solutions/Customers/Case Study template family. Copy is
// authored to voice (phase-08 plan D13) — flagged v1.2-addendum-pending.

import { Reveal } from '@/components/motion/Reveal';
import { AtmosphereGlow } from '@/components/chrome/AtmosphereGlow';

// Note: this header uses `Reveal` (block fade+rise), not the phase-01
// `RevealLines` primitive, for the H1. `RevealLines`' real contract takes a
// plain `text: string` (it splits on spaces internally) with no support for
// embedded JSX — it cannot render the inline italic `<em>functions</em>`.
// Same precedent as phase-03's Home hero H1, which special-cases its own
// reveal for the identical reason (one italic word inside the headline).

export function SolutionsIndexHeader() {
  return (
    <header
      data-screen-label="Solutions index header"
      className="relative overflow-hidden border-b border-hairline px-8 pb-24 pt-[172px] max-md:pb-16"
    >
      <AtmosphereGlow
        variant="cool"
        className="pointer-events-none absolute inset-x-0 -top-[180px] mx-auto h-[560px] w-[1000px]"
      />

      <div className="relative mx-auto max-w-[1200px]">
        <Reveal>
          <p className="mono-label m-0 mb-6 text-paper-dim">
            <span className="text-aurum">01</span> — SOLUTIONS
          </p>
        </Reveal>

        <Reveal delay={0.07}>
          <h1 className="m-0 mb-6 max-w-[780px] text-balance font-serif text-[clamp(44px,5.5vw,72px)] font-normal leading-[1.06] tracking-[-0.02em]">
            One element. Five <em className="italic">functions</em>.
          </h1>
        </Reveal>

        <Reveal delay={0.14}>
          <p className="measure m-0 text-body-lg leading-relaxed text-paper-dim">
            Nx runs the same autonomous core across five operating functions
            — reconciliation to claims triage, each with its own systems,
            approval gates, and evidence trail.
          </p>
        </Reveal>
      </div>
    </header>
  );
}
