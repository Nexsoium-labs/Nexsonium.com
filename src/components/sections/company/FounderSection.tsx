// src/components/sections/company/FounderSection.tsx
//
// v1.2-addendum-pending (phase-09 plan D3). A single restrained portrait
// tile (Nx-tile motif — bordered mono glyph, never a fake <img src>, same
// "no invented image paths" rule phase-08's D4 established for solutions)
// plus name/role/bio. No live element, matching the page's calm mandate.

import { Reveal } from '@/components/motion/Reveal';
import { FOUNDER } from '@/data/company';

export function FounderSection() {
  const initials = FOUNDER.name
    .split(' ')
    .map((part) => part[0])
    .join('');

  return (
    <section
      data-screen-label="Founder"
      className="border-b border-hairline px-8 py-30 max-md:py-16"
    >
      <div className="mx-auto flex max-w-[1200px] flex-col gap-10 sm:flex-row sm:items-start">
        <Reveal>
          <div
            aria-hidden="true"
            className="flex h-24 w-24 shrink-0 items-center justify-center border border-hairline-strong font-serif text-2xl font-normal text-paper"
          >
            {initials}
          </div>
        </Reveal>
        <Reveal delay={0.06}>
          <div className="max-w-[560px]">
            <p className="mono-label m-0 mb-3 text-paper-faint">
              {FOUNDER.role.toUpperCase()}
            </p>
            {/* h2, not h3 — section eyebrows are styled labels, not headings, so
                this sits directly under the page h1 (axe heading-order). Size is
                carried by `text-h3`, so the tag change is purely semantic. */}
            <h2 className="m-0 mb-3 font-serif text-h3 font-normal leading-snug">
              {FOUNDER.name}
            </h2>
            <p className="m-0 text-sm leading-relaxed text-paper-dim">
              {FOUNDER.bio}
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
