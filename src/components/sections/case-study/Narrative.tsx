// src/components/sections/case-study/Narrative.tsx
import { Reveal } from '@/components/motion/Reveal';
import type { CaseStudy } from '@/data/case-studies';

export function Narrative({ caseStudy }: { caseStudy: CaseStudy }) {
  return (
    <section
      data-screen-label="Narrative"
      className="px-8 py-30 max-md:py-16"
    >
      <div className="mx-auto max-w-[780px]">
        <div className="mb-20">
          <Reveal>
            <p className="mono-label m-0 mb-5 text-paper-dim">
              <span className="text-aurum">01</span> — THE SITUATION
            </p>
          </Reveal>
          <Reveal delay={0.05}>
            <p className="m-0 text-body-lg leading-[1.65] text-paper">
              {caseStudy.situation}
            </p>
          </Reveal>
        </div>
        <div>
          <Reveal>
            <p className="mono-label m-0 mb-5 text-paper-dim">
              <span className="text-aurum">02</span> — THE RUN
            </p>
          </Reveal>
          <Reveal delay={0.05}>
            <p className="m-0 text-body-lg leading-[1.65] text-paper">
              {caseStudy.run}
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
