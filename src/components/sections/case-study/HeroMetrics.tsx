// src/components/sections/case-study/HeroMetrics.tsx
import { Reveal } from '@/components/motion/Reveal';
import { MetricCellView } from './MetricCellView';
import type { CaseStudy } from '@/data/case-studies';

export function HeroMetrics({ caseStudy }: { caseStudy: CaseStudy }) {
  return (
    <section
      data-screen-label="Hero metrics"
      className="relative overflow-hidden border-b border-hairline px-8"
    >
      <div className="relative mx-auto grid max-w-[880px] grid-cols-1 gap-10 py-16 sm:grid-cols-2 lg:grid-cols-4">
        {caseStudy.heroMetrics.map((metric, i) => (
          <Reveal key={metric.label} delay={i * 0.07}>
            <div>
              <p className="mono-label m-0 mb-2.5 text-paper-faint">
                {metric.label}
              </p>
              <MetricCellView
                cell={metric}
                className="metric-gradient block font-serif text-[clamp(32px,3.6vw,44px)] leading-none tracking-[-0.01em]"
              />
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
