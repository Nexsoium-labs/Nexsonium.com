// src/components/sections/case-study/MoreCases.tsx
//
// The export's "MORE CASE STUDIES" module lists all 3 (including itself,
// harmless in a client-side switcher). With real routes, linking a page to
// itself is a dead-end UX — this plan shows only the other 2.

import Link from 'next/link';
import { Reveal } from '@/components/motion/Reveal';
import { CASE_STUDIES, type CaseStudySlug } from '@/data/case-studies';

export function MoreCases({ current }: { current: CaseStudySlug }) {
  const others = CASE_STUDIES.filter((cs) => cs.slug !== current);

  return (
    <section
      data-screen-label="More cases"
      className="border-b border-hairline px-8 py-30 max-md:py-16"
    >
      <div className="mx-auto max-w-[1200px]">
        <Reveal>
          <p className="mono-label m-0 mb-14 text-paper-dim">
            <span className="text-aurum">04</span> — MORE CASE STUDIES
          </p>
        </Reveal>
        <div className="grid grid-cols-1 gap-px border border-hairline bg-hairline sm:grid-cols-2">
          {others.map((cs, i) => (
            <Reveal key={cs.slug} delay={i * 0.07}>
              <Link
                href={`/customers/${cs.slug}`}
                className="block bg-ink-0 px-7 py-8 no-underline transition-colors duration-160 hover:bg-[rgba(233,228,216,0.03)] focus-visible:outline focus-visible:outline-1 focus-visible:-outline-offset-2 focus-visible:outline-aurum"
              >
                <p className="mono-label m-0 mb-3 text-paper-faint">
                  {cs.industry} · {cs.company}
                </p>
                <p className="m-0 font-serif text-[21px] text-paper">
                  {cs.title}
                </p>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
