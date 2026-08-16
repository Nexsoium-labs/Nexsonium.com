// src/components/sections/customers/CaseStudyFilter.tsx
//
// 'use client': the industry filter is genuinely interactive (no URL state
// needed — this is a display filter over 3 already-static cards, unlike the
// Solutions/Case-Study switchers which ARE real routes per D1).
//
// P0-2 (believability-audit-v2.md): "READ THE CASE STUDY →" is ink-at-rest
// (text-paper) with a hairline-strong bottom border; aurum only on
// hover/focus (phase-08 plan D2).
// D3: filter-chip selected state uses the same hairline-strong + 0.04-bg
// recipe as P0-3 elsewhere, not aurum — extending that rule here even
// though the audit's literal P0-3 list didn't name this page.

'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Reveal } from '@/components/motion/Reveal';
import { CASE_STUDIES, type MetricCell } from '@/data/case-studies';

const FILTERS = [
  'ALL',
  'FINANCE',
  'HEALTHCARE',
  'ENERGY',
  'LOGISTICS',
  'INSURANCE',
] as const;
type Filter = (typeof FILTERS)[number];

function formatMetric(cell: MetricCell): string {
  if (cell.kind === 'text') return cell.value;
  return `${cell.prefix ?? ''}${cell.value.toFixed(cell.decimals)}${cell.suffix ?? ''}`;
}

export function CaseStudyFilter() {
  const [active, setActive] = useState<Filter>('ALL');
  const visible = CASE_STUDIES.filter(
    (c) => active === 'ALL' || c.industry === active
  );

  return (
    <section
      data-screen-label="Case studies"
      className="border-b border-hairline px-8 pb-30 pt-22 max-md:pb-16"
    >
      <div className="mx-auto max-w-[1200px]">
        <div
          role="tablist"
          aria-label="Filter by industry"
          className="mb-12 flex flex-wrap gap-2.5"
        >
          {FILTERS.map((filter) => {
            const selected = filter === active;
            return (
              <button
                key={filter}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActive(filter)}
                className={
                  selected
                    ? 'whitespace-nowrap rounded-sm border border-hairline-strong bg-[rgba(233,228,216,0.04)] px-5 py-[11px] font-mono text-[11px] tracking-[0.14em] text-paper transition-colors duration-160 focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-2'
                    : 'whitespace-nowrap rounded-sm border border-hairline bg-[rgba(233,228,216,0.02)] px-5 py-[11px] font-mono text-[11px] tracking-[0.14em] text-paper-dim transition-colors duration-160 hover:border-hairline-elevated hover:text-paper focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-2'
                }
              >
                {filter}
              </button>
            );
          })}
        </div>

        {visible.length > 0 ? (
          <div className="grid grid-cols-1 gap-px border border-hairline bg-hairline sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((cs, i) => (
              <Reveal key={cs.slug} delay={i * 0.05}>
                <Link
                  href={`/customers/${cs.slug}`}
                  className="group block h-full bg-ink-0 px-9 py-10 no-underline transition-colors duration-160 hover:bg-[rgba(233,228,216,0.03)] focus-visible:outline focus-visible:outline-1 focus-visible:-outline-offset-2 focus-visible:outline-aurum"
                >
                  <p className="mono-label m-0 mb-5 text-paper-faint">
                    {cs.industry} · {cs.company}
                  </p>
                  <h2 className="m-0 mb-3.5 font-serif text-h3 font-normal leading-snug">
                    {cs.title}
                  </h2>
                  <p className="m-0 mb-7 text-[15px] leading-relaxed text-paper-dim">
                    {cs.standfirst}
                  </p>
                  <div className="mb-6 flex flex-wrap gap-6 border-t border-hairline pt-5">
                    {cs.cardMetrics.map((metric) => (
                      <div key={metric.label}>
                        <p className="m-0 mb-1 font-serif text-[22px] tracking-[-0.01em] text-paper">
                          {formatMetric(metric)}
                        </p>
                        <p className="m-0 text-xs text-paper-faint">
                          {metric.label}
                        </p>
                      </div>
                    ))}
                  </div>
                  <span className="inline-block whitespace-nowrap border-b border-hairline-strong pb-0.5 font-mono text-[11px] tracking-[0.14em] text-paper transition-colors duration-160 group-hover:border-aurum group-hover:text-aurum group-focus-visible:border-aurum group-focus-visible:text-aurum">
                    READ THE CASE STUDY →
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="border border-hairline bg-[rgba(233,228,216,0.01)] px-8 py-18 text-center">
            <svg
              width="40"
              height="40"
              viewBox="0 0 40 40"
              fill="none"
              stroke="#56544D"
              strokeWidth="1.2"
              className="mx-auto mb-5"
              aria-hidden="true"
            >
              <circle cx="17" cy="17" r="11" />
              <path d="M25 25l9 9" />
            </svg>
            <p className="m-0 mb-2 font-serif text-2xl text-paper">
              Nothing here yet.
            </p>
            <p className="m-0 mb-6 text-[15px] text-paper-dim">
              This case study is still in production. Try a different
              industry — or ask us directly; odds are we&rsquo;ve run it.
            </p>
            <a
              href="#demo"
              className="whitespace-nowrap border-b border-[rgba(201,169,97,0.4)] pb-0.5 font-mono text-[11px] tracking-[0.16em] text-aurum focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-2"
            >
              TALK TO AN ENGINEER →
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
