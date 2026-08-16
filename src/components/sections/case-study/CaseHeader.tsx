// src/components/sections/case-study/CaseHeader.tsx
//
// D11: the breadcrumb's industry segment is this page's single aurum
// moment (believability-audit-v2.md P0-3's own "leave the eyebrow-index
// aurum untouched" instruction, applied to this page's equivalent element).

import Link from 'next/link';
import { Reveal } from '@/components/motion/Reveal';
import { AtmosphereGlow } from '@/components/chrome/AtmosphereGlow';
import { CaseSwitcher } from './CaseSwitcher';
import type { CaseStudy } from '@/data/case-studies';

export function CaseHeader({ caseStudy }: { caseStudy: CaseStudy }) {
  return (
    <header
      data-screen-label="Case header"
      className="relative overflow-hidden border-b border-hairline px-8 pb-20 pt-[172px]"
    >
      <AtmosphereGlow
        variant="cool"
        className="pointer-events-none absolute inset-x-0 -top-[180px] mx-auto h-[540px] w-[1000px]"
      />
      <div className="relative mx-auto max-w-[880px]">
        <Reveal>
          <p className="mono-label m-0 mb-7 flex flex-wrap items-center gap-2.5 whitespace-nowrap">
            <Link
              href="/customers"
              className="text-paper-faint no-underline focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-2"
            >
              CUSTOMERS
            </Link>
            <span className="text-paper-faint">/</span>
            <span className="text-aurum">{caseStudy.industry}</span>
            <span className="text-paper-faint">/</span>
            <span className="text-paper-dim">{caseStudy.company}</span>
          </p>
        </Reveal>

        <Reveal delay={0.03}>
          <CaseSwitcher current={caseStudy.slug} />
        </Reveal>

        <Reveal delay={0.08}>
          <h1 className="m-0 mb-6 text-balance font-serif text-[clamp(44px,5.5vw,72px)] font-normal leading-[1.05] tracking-[-0.02em]">
            {caseStudy.title}
          </h1>
        </Reveal>

        {/* Above-the-fold LCP element — immediate (CSS-first-paint) reveal so it
            paints at FCP, not after hydration (phase-11 Task 9 mobile-LCP fix). */}
        <Reveal immediate>
          <p className="m-0 text-body-lg leading-relaxed text-paper-dim">
            {caseStudy.standfirst}
          </p>
        </Reveal>
      </div>
    </header>
  );
}
