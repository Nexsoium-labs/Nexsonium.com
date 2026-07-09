// src/components/sections/solutions/SolutionHeader.tsx
//
// D4: the "cinematic still" is a bordered mono glyph tile (Nx-tile motif,
// tokens.md §7) — never an <img src> pointing at a file that doesn't exist.

import { Reveal } from '@/components/motion/Reveal';
import { AtmosphereGlow } from '@/components/chrome/AtmosphereGlow';
import { SolutionSwitcher } from './SolutionSwitcher';
import type { Solution } from '@/data/solutions';

export function SolutionHeader({ solution }: { solution: Solution }) {
  return (
    <header
      data-screen-label="Solutions header"
      className="relative overflow-hidden border-b border-hairline px-8 pb-24 pt-[172px] max-md:pb-16"
    >
      <AtmosphereGlow
        variant="cool"
        className="pointer-events-none absolute inset-x-0 -top-[180px] mx-auto h-[560px] w-[1000px]"
      />

      <div className="relative mx-auto flex max-w-[1200px] flex-col gap-12 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-[780px]">
          <Reveal>
            <p className="mono-label m-0 mb-6 text-paper-dim">
              <span className="text-aurum">01</span> — SOLUTIONS
            </p>
          </Reveal>

          <Reveal delay={0.05}>
            <SolutionSwitcher current={solution.slug} />
          </Reveal>

          <Reveal delay={0.1}>
            <h1 className="m-0 mb-6 text-balance font-serif text-[clamp(44px,5.5vw,72px)] font-normal leading-[1.06] tracking-[-0.02em]">
              {solution.h1}
            </h1>
          </Reveal>

          <Reveal delay={0.16}>
            <p className="measure m-0 text-body-lg leading-relaxed text-paper-dim">
              {solution.sub}
            </p>
          </Reveal>
        </div>

        <Reveal delay={0.2}>
          <div
            aria-hidden="true"
            className="flex shrink-0 flex-col items-center gap-3 self-center lg:self-start"
          >
            <div className="flex h-24 w-24 items-center justify-center border border-hairline-strong font-serif text-3xl font-normal text-paper">
              {solution.glyph}
            </div>
            <p className="mono-label m-0 whitespace-nowrap text-paper-faint">
              {solution.navLabel}
            </p>
          </div>
        </Reveal>
      </div>
    </header>
  );
}
