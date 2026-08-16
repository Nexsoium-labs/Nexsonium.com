// src/components/sections/case-study/NumbersGrid.tsx
import { Reveal } from '@/components/motion/Reveal';
import { MetricCellView } from './MetricCellView';
import type { CaseStudy } from '@/data/case-studies';

export function NumbersGrid({ caseStudy }: { caseStudy: CaseStudy }) {
  return (
    <section
      data-screen-label="Numbers"
      className="border-b border-hairline px-8 py-30 max-md:py-16"
    >
      <div className="mx-auto max-w-[1200px]">
        <Reveal>
          <p className="mono-label m-0 mb-14 text-paper-dim">
            <span className="text-aurum">03</span> — THE NUMBERS
          </p>
        </Reveal>
        {/* D5 F5: `numbersGrid` is a plain array (unlike the fixed-length
            `cardMetrics`/`heroMetrics` tuples), so arclight-logistics shipping 2
            cells instead of 3 was invisible to typecheck and left a dead slot in
            a hard-coded 3-col grid. Track the count so a 2-cell page fills its
            row instead of showing an empty cell. */}
        <div
          className={`grid grid-cols-1 border-l border-t border-hairline sm:grid-cols-2 ${
            caseStudy.numbersGrid.length >= 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-2'
          }`}
        >
          {caseStudy.numbersGrid.map((cell, i) => (
            <Reveal key={cell.label} delay={i * 0.07}>
              <div className="h-full border-b border-r border-hairline bg-[rgba(233,228,216,0.02)] px-7 py-11">
                <MetricCellView
                  cell={cell}
                  className="m-0 mb-2.5 block font-serif text-[30px] tracking-[-0.01em]"
                />
                <p className="m-0 text-[13px] leading-relaxed text-paper-dim">
                  {cell.label}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
