import { Reveal } from '@/components/motion/Reveal';
import type { PricingTier } from '@/data/pricing';
import './pricing-sweep.css';

interface PricingTierCardProps {
  tier: PricingTier;
  delay?: number;
}

/**
 * A single pricing tier card. P0-1 fix: every feature-list bullet dash is
 * `text-paper-faint-decorative` (#56544D, aria-hidden — tokens.md v1.2 /
 * ADR-007 a11y split), never aurum. Decision D4: the featured
 * (Compound) card keeps its existing aurum top border + "MOST COMMON"
 * label as ONE accent unit, plus the new platinum .pricing-featured-sweep
 * (scoped pricing-sweep.css, see file header) for motion without a second
 * gold accent.
 *
 * The featured card's top border color is set via inline style
 * (`borderTopColor: var(--color-aurum)`) rather than a `border-t-aurum`
 * Tailwind utility — Tailwind v4 directional border-color utilities for a
 * custom `@theme` color have no proven precedent elsewhere in this repo,
 * and this file can't run `next build` to confirm the class resolves, so
 * the CSS-variable fallback the plan itself sanctions is used directly.
 */
export function PricingTierCard({ tier, delay = 0 }: PricingTierCardProps) {
  const isFeatured = tier.featured;

  return (
    <Reveal delay={delay} className="relative flex h-full" as="div">
      <div
        role="listitem"
        className={`relative flex h-full flex-col gap-8 border p-10 max-md:p-8 ${
          isFeatured
            ? '-mt-px border-t-2 border-hairline bg-[rgba(233,228,216,0.02)]'
            : 'border-hairline'
        }`}
        style={isFeatured ? { borderTopColor: 'var(--color-aurum)' } : undefined}
      >
        {isFeatured && <span aria-hidden="true" className="pricing-featured-sweep" />}

        <div>
          <p className="m-0 mb-3 font-mono text-[11px] uppercase tracking-[0.2em] text-paper-faint">
            {tier.eyebrowIndex}
            {isFeatured && tier.badgeLabel && (
              <>
                {' '}
                <span className="text-aurum">{tier.badgeLabel}</span>
              </>
            )}
          </p>
          <h2 className="m-0 mb-3 font-serif text-[30px] font-normal tracking-[-0.01em] text-paper">
            {tier.name}
          </h2>
          <p className="m-0 text-sm leading-normal text-paper-dim">{tier.tagline}</p>
        </div>

        <p className="m-0 font-serif text-[40px] font-normal tracking-[-0.01em] text-paper">
          {tier.price}
          {tier.priceSuffix && <span className="text-base text-paper-faint">{tier.priceSuffix}</span>}
        </p>

        <ul className="m-0 flex flex-1 list-none flex-col gap-3 p-0">
          {tier.features.map((feature) => (
            <li key={feature} className="flex gap-2.5 text-[15px] leading-normal text-paper-dim">
              <span aria-hidden="true" className="shrink-0 text-paper-faint-decorative">
                —
              </span>
              {feature}
            </li>
          ))}
        </ul>

        <a
          href={tier.ctaHref}
          className="mt-auto inline-flex items-center justify-center whitespace-nowrap border border-hairline-strong px-8 py-4 font-mono text-[11px] uppercase tracking-[0.16em] text-paper transition-colors duration-150 hover:border-aurum hover:bg-aurum hover:text-ink-0 focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-2"
        >
          {tier.ctaLabel}
        </a>
      </div>
    </Reveal>
  );
}
