// src/components/sections/company/PrinciplesGrid.tsx
//
// Collapsed-border grid technique, same as phase-08's WorkflowPillars
// (container border-top+border-left, each cell border-right+border-bottom)
// — kept deliberately consistent site-wide rather than inventing a new
// grid pattern per page.

import { Reveal } from '@/components/motion/Reveal';
import { PRINCIPLES } from '@/data/company';

export function PrinciplesGrid() {
  return (
    <section
      data-screen-label="Principles"
      className="border-b border-hairline px-8 py-30 max-md:py-16"
    >
      <div className="mx-auto max-w-[1200px]">
        <Reveal>
          <p className="mono-label m-0 mb-14 text-paper-dim">
            <span className="text-aurum">02</span> — PRINCIPLES
          </p>
        </Reveal>
        <div className="grid grid-cols-1 border-l border-t border-hairline sm:grid-cols-2">
          {PRINCIPLES.map((principle, i) => (
            <Reveal key={principle.index} delay={i * 0.06}>
              <div className="h-full border-b border-r border-hairline bg-[rgba(233,228,216,0.02)] px-8 py-10 transition-colors duration-160 hover:border-hairline-elevated hover:bg-[rgba(233,228,216,0.045)]">
                <p className="mono-label m-0 mb-6 text-paper-faint">
                  {principle.index}
                </p>
                {/* h2, not h3 — see FounderSection: these are sibling sections
                    under the page h1, and `text-h3` carries the visual size. */}
                <h2 className="m-0 mb-3.5 font-serif text-h3 font-normal leading-snug">
                  {principle.title}
                </h2>
                <p className="m-0 text-sm leading-relaxed text-paper-dim">
                  {principle.body}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
