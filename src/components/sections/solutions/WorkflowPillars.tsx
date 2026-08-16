// src/components/sections/solutions/WorkflowPillars.tsx
//
// Collapsed-border grid (container border-top+border-left, each cell
// border-right+border-bottom) — matches the export's own technique exactly.
// Deliberately not `.hairline-card` here: that utility's own border
// shorthand would fight the shared-edge collapse this layout needs.

import { Reveal } from '@/components/motion/Reveal';
import type { Solution } from '@/data/solutions';

export function WorkflowPillars({ solution }: { solution: Solution }) {
  return (
    <section
      data-screen-label="Pillars"
      className="border-b border-hairline px-8 py-30 max-md:py-16"
    >
      <div className="mx-auto max-w-[1200px]">
        <Reveal>
          <p className="mono-label m-0 mb-14 text-paper-dim">
            <span className="text-aurum">02</span> — WHERE IT RUNS
          </p>
        </Reveal>

        <div className="grid grid-cols-1 border-l border-t border-hairline sm:grid-cols-3">
          {solution.pillars.map((pillar, i) => (
            <Reveal key={pillar.index} delay={i * 0.07}>
              <div className="h-full border-b border-r border-hairline bg-[rgba(233,228,216,0.02)] px-8 py-10 transition-colors duration-160 hover:border-hairline-elevated hover:bg-[rgba(233,228,216,0.045)]">
                <p className="mono-label m-0 mb-6 text-paper-faint">
                  {pillar.index}
                </p>
                {/* h2, not h3: the section's "02 — WHERE IT RUNS" eyebrow is a
                    styled label rather than a heading, so these card titles are
                    the first headings under the page h1 — an h3 here skipped a
                    level (axe heading-order). Visual size is carried by the
                    `text-h3` utility, so the tag change is purely semantic. */}
                <h2 className="m-0 mb-3.5 font-serif text-h3 font-normal leading-snug">
                  {pillar.title}
                </h2>
                <p className="m-0 text-sm leading-relaxed text-paper-dim">
                  {pillar.body}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
