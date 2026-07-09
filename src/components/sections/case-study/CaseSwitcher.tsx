// src/components/sections/case-study/CaseSwitcher.tsx
//
// Same P0-3 recipe as SolutionSwitcher (phase-08 plan D1): selected =
// border-hairline-strong + rgba(233,228,216,0.04) bg, never aurum.

import Link from 'next/link';
import { CASE_STUDIES, type CaseStudySlug } from '@/data/case-studies';

export function CaseSwitcher({ current }: { current: CaseStudySlug }) {
  return (
    <div
      role="tablist"
      aria-label="Case study"
      className="mb-10 flex flex-wrap gap-2.5"
    >
      {CASE_STUDIES.map((cs) => {
        const selected = cs.slug === current;
        return (
          <Link
            key={cs.slug}
            href={`/customers/${cs.slug}`}
            role="tab"
            aria-selected={selected}
            aria-current={selected ? 'page' : undefined}
            className={
              selected
                ? 'whitespace-nowrap rounded-sm border border-hairline-strong bg-[rgba(233,228,216,0.04)] px-[18px] py-[10px] font-mono text-[11px] tracking-[0.14em] text-paper no-underline transition-colors duration-160 focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-2'
                : 'whitespace-nowrap rounded-sm border border-hairline bg-[rgba(233,228,216,0.02)] px-[18px] py-[10px] font-mono text-[11px] tracking-[0.14em] text-paper-dim no-underline transition-colors duration-160 hover:border-hairline-elevated hover:text-paper focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-2'
            }
          >
            {cs.company}
          </Link>
        );
      })}
    </div>
  );
}
