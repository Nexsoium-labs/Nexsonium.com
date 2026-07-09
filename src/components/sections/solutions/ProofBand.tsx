// src/components/sections/solutions/ProofBand.tsx
//
// Paper band (the one palette inversion on this page, per tokens.md §8.1
// aurum-deep-on-paper rule). Quote present (Finance/Healthcare/Logistics) or
// D5's honest empty state (Energy/Insurance) — export-verbatim, flagged
// v1.2-addendum-pending since it isn't in copy.md.
//
// DEVIATION FROM PLAN (forced, flagged to boss): plan's snippet imports
// GrainOverlay from '@/components/systems/GrainOverlay' and calls it with
// no className. The actual component lives at
// '@/components/chrome/GrainOverlay' (phase-02) and its default className
// is the GLOBAL fixed-viewport overlay ("pointer-events-none fixed inset-0
// z-[70]") — already mounted once in layout.tsx. Calling it bare here would
// stack a second full-viewport fixed grain layer on every page that renders
// this section. Fixed to the correct import path and the component's own
// documented local-usage className ("pointer-events-none absolute inset-0").

import { Reveal } from '@/components/motion/Reveal';
import { CountUp } from '@/components/motion/CountUp';
import { GrainOverlay } from '@/components/chrome/GrainOverlay';
import type { Solution } from '@/data/solutions';

export function ProofBand({ solution }: { solution: Solution }) {
  return (
    <section
      data-screen-label="Proof"
      className="on-paper relative overflow-hidden bg-paper px-8 py-30 text-ink-on-paper max-md:py-16"
    >
      <GrainOverlay
        opacity={0.035}
        className="pointer-events-none absolute inset-0"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-15 top-1/2 -translate-y-1/2 select-none font-serif text-[340px] leading-none text-[rgba(12,12,16,0.035)]"
      >
        Nx
      </div>

      <div className="relative mx-auto max-w-[1200px]">
        <Reveal>
          <p className="mono-label m-0 mb-12 text-paper-faint">
            <span className="text-aurum-deep">03</span> — IN PRODUCTION
          </p>
        </Reveal>

        {solution.quote ? (
          <Reveal delay={0.05}>
            <blockquote className="m-0 mb-8 max-w-[860px] text-balance font-serif text-[clamp(28px,3.4vw,40px)] font-normal leading-[1.2] tracking-[-0.01em]">
              &ldquo;{solution.quote.text}&rdquo;
            </blockquote>
          </Reveal>
        ) : (
          <Reveal delay={0.05}>
            {/* D5: honest empty proof-state — export-verbatim, v1.2-addendum-pending */}
            <p className="mono-label m-0 mb-8 text-paper-faint">
              CASE STUDY IN PROGRESS — METRICS BELOW ARE LIVE
            </p>
          </Reveal>
        )}

        {solution.quote && (
          <Reveal delay={0.1}>
            <div className="mb-9">
              <div className="mb-3.5 h-px w-10 bg-aurum-deep" aria-hidden="true" />
              <p className="mono-label m-0 text-paper-faint">
                {solution.quote.name} · {solution.quote.role}
              </p>
            </div>
          </Reveal>
        )}

        <Reveal delay={0.16}>
          <div className="grid grid-cols-1 gap-8 border-t border-[rgba(12,12,16,0.14)] pt-9 sm:grid-cols-[auto_1fr] sm:items-end sm:gap-12">
            {/* On the paper band, the metric renders as solid ink-on-paper
                text, not the `.metric-gradient` platinum gradient — that
                utility's stops (tokens.md §8.4) assume an ink background;
                on paper it would be nearly invisible. */}
            <p className="m-0 font-serif text-[clamp(40px,4vw,56px)] leading-none tracking-[-0.02em] text-ink-on-paper">
              <CountUp
                value={solution.metric.value}
                decimals={solution.metric.decimals}
                prefix={solution.metric.prefix}
                suffix={solution.metric.suffix}
              />
            </p>
            <p className="measure m-0 text-sm leading-normal text-paper-faint">
              {solution.metric.label}
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
