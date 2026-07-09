// src/components/sections/blog/BlogIndexHeader.tsx
import { Reveal } from '@/components/motion/Reveal';
import { AtmosphereGlow } from '@/components/chrome/AtmosphereGlow';
import { JOURNAL_EYEBROW } from '@/data/blog';

export function BlogIndexHeader() {
  return (
    <header
      data-screen-label="Blog index header"
      className="relative overflow-hidden border-b border-hairline px-8 pb-24 pt-[172px] max-md:pb-16"
    >
      <AtmosphereGlow
        variant="cool"
        className="pointer-events-none absolute inset-x-0 -top-[180px] mx-auto h-[560px] w-[1000px]"
      />
      <div className="relative mx-auto max-w-[1200px]">
        <Reveal>
          <p className="mono-label m-0 mb-6 text-paper-dim">
            <span className="text-aurum">Nx</span> — {JOURNAL_EYEBROW}
          </p>
        </Reveal>
        <Reveal delay={0.07}>
          <h1 className="m-0 mb-6 max-w-[780px] text-balance font-serif text-display-xl leading-[1.06] tracking-[-0.02em]">
            Notes on autonomous operations.
          </h1>
        </Reveal>
        <Reveal delay={0.14}>
          <p className="measure m-0 text-body-lg leading-relaxed text-paper-dim">
            One essay a month. No product spam — the thinking behind how we build.
          </p>
        </Reveal>
      </div>
    </header>
  );
}
