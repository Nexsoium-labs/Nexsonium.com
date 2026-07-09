import { Reveal } from '@/components/motion/Reveal';
import { PricingTierCard } from './PricingTierCard';
import { allTiersNote, pricingTiers } from '@/data/pricing';

/**
 * The three-tier grid. `auto-fit, minmax()` per tokens.md §8.9 (never a
 * fixed repeat(3, 1fr)) so the grid degrades gracefully at intermediate
 * widths, not just the 375px breakpoint.
 */
export function PricingTiers() {
  return (
    <section
      data-screen-label="Tiers"
      className="relative overflow-hidden border-t border-hairline bg-ink-0 px-8 py-24 text-paper"
    >
      <div className="relative mx-auto max-w-[1200px]">
        <div
          role="list"
          className="grid gap-6"
          style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))' }}
        >
          {pricingTiers.map((tier, i) => (
            <PricingTierCard key={tier.id} tier={tier} delay={i * 0.07} />
          ))}
        </div>

        <Reveal delay={0.28}>
          <p className="m-0 mt-10 text-center font-mono text-[11px] uppercase tracking-[0.16em] text-paper-faint">
            {allTiersNote}
          </p>
        </Reveal>
      </div>
    </section>
  );
}
