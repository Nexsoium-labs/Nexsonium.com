// src/components/sections/security/WhitepaperCTA.tsx
import { Reveal } from '@/components/motion/Reveal';
import { AtmosphereGlow } from '@/components/chrome/AtmosphereGlow';
import { WHITEPAPER_CTA_BUTTON, WHITEPAPER_CTA_LABEL } from '@/data/security';

export function WhitepaperCTA() {
  return (
    <section
      data-screen-label="Whitepaper CTA"
      className="relative overflow-hidden px-8 pb-40 pt-35 text-center max-md:pb-24 max-md:pt-24"
    >
      <AtmosphereGlow
        variant="warm"
        className="pointer-events-none absolute inset-x-0 -top-30 mx-auto h-[700px] w-[900px]"
      />
      <div className="relative mx-auto flex max-w-[640px] flex-col items-center gap-9">
        <Reveal>
          <h2 className="m-0 text-balance font-serif text-[clamp(32px,4vw,44px)] font-normal leading-[1.1] tracking-[-0.01em]">
            {WHITEPAPER_CTA_LABEL}
          </h2>
        </Reveal>
        <Reveal delay={0.07}>
          {/* No PDF asset exists yet — the button is a real, focusable
              element wired to the eventual asset path so it is not a dead
              <a href="#">; the actual file drop is out of this phase's
              scope (no design/reference PDF exists to link). */}
          <a
            href="/whitepaper.pdf"
            className="inline-block whitespace-nowrap rounded-sm bg-paper px-10 py-[18px] font-mono text-[11px] uppercase tracking-[0.16em] text-ink-on-paper transition-colors duration-160 hover:bg-aurum focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-2"
          >
            {WHITEPAPER_CTA_BUTTON}
          </a>
        </Reveal>
      </div>
    </section>
  );
}
