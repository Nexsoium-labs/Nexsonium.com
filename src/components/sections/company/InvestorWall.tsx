// src/components/sections/company/InvestorWall.tsx
//
// v1.2-addendum-pending (phase-09 plan D3). Mono-tile treatment, same DOM-
// only, no-fake-image discipline as every other logo row on the site
// (LogoWall, phase-03). Deliberately understated: paper-faint text, no
// borders competing with the page's single aurum eyebrow.

import { Stagger } from '@/components/motion/Stagger';
import { BACKED_BY_LABEL, INVESTORS } from '@/data/company';

export function InvestorWall() {
  return (
    <section
      data-screen-label="Backed by"
      className="border-b border-hairline px-8 py-16"
    >
      <div className="mx-auto max-w-[1200px]">
        <p className="mono-label m-0 mb-8 text-paper-faint">{BACKED_BY_LABEL}</p>
        <Stagger className="flex flex-wrap items-center gap-x-12 gap-y-4">
          {INVESTORS.map((investor) => (
            <span
              key={investor.name}
              className="font-mono text-sm tracking-[0.04em] text-paper-faint"
            >
              {investor.name}
            </span>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
