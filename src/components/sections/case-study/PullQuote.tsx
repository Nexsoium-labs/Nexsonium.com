// src/components/sections/case-study/PullQuote.tsx
//
// DEVIATION FROM PLAN (forced, flagged to boss): same GrainOverlay
// import-path/className correction as ProofBand.tsx — see that file's
// header comment for the full rationale.

import { Reveal } from '@/components/motion/Reveal';
import { GrainOverlay } from '@/components/chrome/GrainOverlay';
import type { CaseStudy } from '@/data/case-studies';

export function PullQuote({ caseStudy }: { caseStudy: CaseStudy }) {
  return (
    <section
      data-screen-label="Quote"
      className="on-paper relative overflow-hidden bg-paper px-8 py-30 text-ink-on-paper max-md:py-16"
    >
      <GrainOverlay
        opacity={0.035}
        className="pointer-events-none absolute inset-0"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-15 top-1/2 -translate-y-1/2 select-none font-serif text-[320px] leading-none text-[rgba(12,12,16,0.035)]"
      >
        Nx
      </div>
      <div className="relative mx-auto max-w-[880px]">
        <Reveal>
          <blockquote className="m-0 mb-6 text-balance font-serif text-[clamp(30px,3.6vw,42px)] font-normal leading-[1.2] tracking-[-0.01em]">
            &ldquo;{caseStudy.quote.text}&rdquo;
          </blockquote>
        </Reveal>
        <Reveal delay={0.06}>
          <div className="mb-4 h-px w-11 bg-aurum-deep" aria-hidden="true" />
          <p className="mono-label m-0 text-paper-faint">
            {caseStudy.quote.name.toUpperCase()} ·{' '}
            {caseStudy.quote.role.toUpperCase()}
          </p>
        </Reveal>
      </div>
    </section>
  );
}
