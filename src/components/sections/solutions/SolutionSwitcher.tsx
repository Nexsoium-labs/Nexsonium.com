// src/components/sections/solutions/SolutionSwitcher.tsx
//
// Ports the export's client-side `data-ind` button row to real routes.
// Selected state per believability-audit-v2.md P0-3: border-hairline-strong
// (rgba(232,226,214,0.14)) + rgba(233,228,216,0.04) background — NEVER
// aurum (phase-08 plan D1). Server component: the selected item is known
// from the `current` slug prop, no client JS needed for this state.

import Link from 'next/link';
import { SOLUTIONS, type SolutionSlug } from '@/data/solutions';

export function SolutionSwitcher({ current }: { current: SolutionSlug }) {
  return (
    <div
      role="tablist"
      aria-label="Industry"
      className="mb-12 flex flex-wrap gap-2.5"
    >
      {SOLUTIONS.map((solution) => {
        const selected = solution.slug === current;
        return (
          <Link
            key={solution.slug}
            href={`/solutions/${solution.slug}`}
            role="tab"
            aria-selected={selected}
            aria-current={selected ? 'page' : undefined}
            className={
              selected
                ? 'whitespace-nowrap rounded-sm border border-hairline-strong bg-[rgba(233,228,216,0.04)] px-5 py-[11px] font-mono text-[11px] tracking-[0.14em] text-paper no-underline transition-colors duration-160 focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-2'
                : 'whitespace-nowrap rounded-sm border border-hairline bg-[rgba(233,228,216,0.02)] px-5 py-[11px] font-mono text-[11px] tracking-[0.14em] text-paper-dim no-underline transition-colors duration-160 hover:border-hairline-elevated hover:text-paper focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-2'
            }
          >
            {solution.navLabel}
          </Link>
        );
      })}
    </div>
  );
}
