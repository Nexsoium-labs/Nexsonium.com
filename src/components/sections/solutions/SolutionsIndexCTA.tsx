// src/components/sections/solutions/SolutionsIndexCTA.tsx
import { Reveal } from '@/components/motion/Reveal';
import { AtmosphereGlow } from '@/components/chrome/AtmosphereGlow';

export function SolutionsIndexCTA() {
  return (
    <section
      id="demo"
      data-screen-label="Solutions index CTA"
      className="relative overflow-hidden px-8 pb-40 pt-35 text-center max-md:pb-24 max-md:pt-24"
    >
      <AtmosphereGlow
        variant="warm"
        className="pointer-events-none absolute inset-x-0 -top-30 mx-auto h-[700px] w-[900px]"
      />
      <div className="relative mx-auto flex max-w-[760px] flex-col items-center gap-9">
        <Reveal>
          <h2 className="m-0 text-balance font-serif text-[clamp(40px,5vw,64px)] font-normal leading-[1.08] tracking-[-0.015em]">
            Bring one workflow. We&rsquo;ll run it live.
          </h2>
        </Reveal>
        <Reveal delay={0.07}>
          <a
            href="/demo"
            className="inline-block whitespace-nowrap rounded-sm bg-paper px-10 py-[18px] font-mono text-[11px] uppercase tracking-[0.16em] text-ink-on-paper transition-colors duration-160 hover:bg-aurum focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-2"
          >
            REQUEST A DEMO
          </a>
        </Reveal>
        <Reveal delay={0.14}>
          <p className="mono-label m-0 whitespace-nowrap text-paper-faint">
            30 MINUTES · YOUR SYSTEMS · LIVE
          </p>
        </Reveal>
      </div>
    </section>
  );
}
