// src/components/sections/solutions/SolutionsGrid.tsx
//
// "card/row per function linking to its slug, one metric each" (phase-08
// task brief item 1). Reuses each Solution's own `metric` field — no new
// numbers are introduced on the index; every figure here also appears,
// ledger-safe, on the corresponding /solutions/[slug] page.

import Link from 'next/link';
import { Reveal } from '@/components/motion/Reveal';
import { CountUp } from '@/components/motion/CountUp';
import { SOLUTIONS } from '@/data/solutions';

export function SolutionsGrid() {
  return (
    <section
      data-screen-label="Solutions index grid"
      className="border-b border-hairline px-8 py-30 max-md:py-16"
    >
      <div className="mx-auto max-w-[1200px]">
        <Reveal>
          <p className="mono-label m-0 mb-14 text-paper-dim">
            <span className="text-aurum">02</span> — WHERE NX RUNS
          </p>
        </Reveal>

        <div className="flex flex-col border-t border-hairline">
          {SOLUTIONS.map((solution, i) => (
            <Reveal key={solution.slug} delay={i * 0.05}>
              <Link
                href={`/solutions/${solution.slug}`}
                className="group flex flex-col gap-6 border-b border-hairline px-0 py-10 no-underline transition-colors duration-160 hover:bg-[rgba(233,228,216,0.03)] focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-2 sm:flex-row sm:items-center sm:justify-between sm:gap-10"
              >
                <div className="max-w-[560px]">
                  <p className="mono-label m-0 mb-3 text-paper-faint">
                    0{i + 1} — {solution.navLabel}
                  </p>
                  <h3 className="m-0 mb-2 font-serif text-h3 font-normal leading-snug text-paper transition-colors duration-160 group-hover:text-aurum">
                    {solution.h1}
                  </h3>
                  <p className="m-0 text-sm leading-normal text-paper-dim">
                    {solution.sub}
                  </p>
                </div>

                <div className="flex shrink-0 items-baseline gap-3 sm:flex-col sm:items-end sm:gap-1">
                  <p className="metric-gradient m-0 font-serif text-[clamp(28px,3vw,40px)] leading-none tracking-[-0.01em]">
                    <CountUp
                      value={solution.metric.value}
                      decimals={solution.metric.decimals}
                      prefix={solution.metric.prefix}
                      suffix={solution.metric.suffix}
                    />
                  </p>
                  <span className="mono-label whitespace-nowrap text-paper-faint">
                    ENTER →
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
