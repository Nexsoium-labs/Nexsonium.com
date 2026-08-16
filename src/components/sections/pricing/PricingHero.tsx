import { Reveal } from '@/components/motion/Reveal';
import { RevealLines } from '@/components/motion/RevealLines';
import { AtmosphereGlow } from '@/components/chrome/AtmosphereGlow';
import { pricingHero } from '@/data/pricing';

/**
 * Pricing's top section. Interior page per the master plan's
 * living-backgrounds rule: AtmosphereGlow (cool) only, no ParticleField
 * canvas. This eyebrow index ("01 — PRICING") is the page's aurum-index
 * moment; the FAQ section's own "02 — QUESTIONS" eyebrow is a separate
 * viewport further down the page, so the two never co-occur on screen.
 */
export function PricingHero() {
  return (
    <section
      data-screen-label="Pricing hero"
      className="relative overflow-hidden bg-ink-0 px-8 pb-16 pt-40 text-paper max-md:pt-28"
    >
      <AtmosphereGlow variant="cool" className="absolute inset-0" />

      <div className="relative mx-auto max-w-[800px] text-center">
        <Reveal>
          <p className="m-0 mb-6 font-mono text-[11px] uppercase tracking-[0.2em] text-paper-faint">
            <span className="text-aurum">{pricingHero.eyebrowIndex}</span> — {pricingHero.eyebrowLabel}
          </p>
        </Reveal>

        <RevealLines
          as="h1"
          text={pricingHero.h1}
          className="m-0 mb-6 text-balance font-serif text-[clamp(40px,5vw,64px)] font-normal leading-[1.06] tracking-[-0.015em]"
        />

        {/* Above-the-fold LCP element — immediate (CSS-first-paint) reveal so it
            paints at FCP, not after hydration (phase-11 Task 9 mobile-LCP margin). */}
        <Reveal immediate>
          <p className="mx-auto m-0 max-w-[520px] text-[19px] leading-[1.6] text-paper-dim">
            {pricingHero.sub}
          </p>
        </Reveal>
      </div>
    </section>
  );
}
