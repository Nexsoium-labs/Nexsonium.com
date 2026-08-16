import { Reveal } from '@/components/motion/Reveal';
import { comparisonRows, pricingTiers } from '@/data/pricing';

/**
 * Hairline comparison table. Every "not stated for this tier" cell and
 * every row divider uses paper-faint/hairline — zero aurum anywhere in
 * this component (P0-1's discipline extended past the tier cards, since
 * the rule is site-wide, not card-specific).
 */
export function ComparisonTable() {
  return (
    <section
      data-screen-label="Comparison"
      className="relative border-t border-hairline bg-ink-0 px-8 py-24 text-paper"
    >
      <div className="mx-auto max-w-[1200px]">
        <Reveal>
          <h2 className="m-0 mb-10 font-serif text-[clamp(26px,3vw,32px)] font-normal tracking-[-0.01em]">
            Compare tiers.
          </h2>
        </Reveal>

        <Reveal delay={0.06}>
          <div className="overflow-x-auto border border-hairline">
            <table className="w-full min-w-[640px] border-collapse text-left">
              <thead>
                <tr className="border-b border-hairline">
                  <th
                    scope="col"
                    className="p-5 font-mono text-[11px] font-normal uppercase tracking-[0.16em] text-paper-faint"
                  >
                    Feature
                  </th>
                  {pricingTiers.map((tier) => (
                    <th
                      key={tier.id}
                      scope="col"
                      className="p-5 font-mono text-[11px] font-normal uppercase tracking-[0.16em] text-paper"
                    >
                      {tier.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {comparisonRows.map((row) => (
                  <tr key={row.label} className="border-b border-hairline last:border-b-0">
                    <th
                      scope="row"
                      className="p-5 text-left font-sans text-sm font-normal text-paper-dim"
                    >
                      {row.label}
                    </th>
                    <td className="p-5 text-sm leading-normal text-paper-dim">
                      <ComparisonCell value={row.element} />
                    </td>
                    <td className="p-5 text-sm leading-normal text-paper-dim">
                      <ComparisonCell value={row.compound} />
                    </td>
                    <td className="p-5 text-sm leading-normal text-paper-dim">
                      <ComparisonCell value={row.reactor} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function ComparisonCell({ value }: { value: string }) {
  if (value === '—') {
    return (
      <>
        <span aria-hidden="true" className="text-paper-faint">
          —
        </span>
        <span className="sr-only">Not included</span>
      </>
    );
  }
  return <span>{value}</span>;
}
