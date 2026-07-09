import { Reveal } from "@/components/motion/Reveal";
import { trust } from "@/data/home";

/**
 * Section 04 — TRUST. Ink background, mono-heavy, deliberately calm — no
 * canvas, no gradient text, no hover flourishes beyond a hairline brighten
 * on the badge chips (resting hairline 0.08 → hover hairline-strong 0.14,
 * tokens.md §4 elevation tiers).
 */
export function SecurityStrip() {
  return (
    <section
      id="trust"
      data-screen-label="Security"
      className="relative overflow-hidden border-t border-hairline bg-ink-0 px-8 py-24 text-paper"
    >
      <div className="relative mx-auto flex max-w-[1200px] flex-col gap-10 md:flex-row md:items-start">
        <div className="md:flex-[0_1_420px]">
          <Reveal>
            <p className="m-0 mb-4 font-mono text-[11px] uppercase tracking-[0.2em] text-paper-faint">
              <span className="text-aurum">{trust.eyebrowIndex}</span> — {trust.eyebrowLabel}
            </p>
          </Reveal>
          <Reveal delay={0.05}>
            <h3 className="m-0 font-serif text-[clamp(28px,3vw,38px)] font-normal leading-[1.15] tracking-[-0.01em]">
              {trust.heading}
            </h3>
          </Reveal>
        </div>

        <div className="md:flex-[1_1_480px]">
          <Reveal delay={0.08}>
            <div className="mb-7 flex flex-wrap gap-3">
              {trust.badges.map((badge) => (
                <span
                  key={badge}
                  className="whitespace-nowrap rounded-sm border border-hairline bg-[rgba(233,228,216,0.02)] px-4 py-2.5 font-mono text-[11px] tracking-[0.16em] text-paper-dim transition-colors duration-150 hover:border-hairline-strong"
                >
                  {badge}
                </span>
              ))}
            </div>
          </Reveal>
          <Reveal delay={0.14}>
            <p className="m-0 max-w-[620px] text-base leading-[1.6] text-paper-dim">
              {trust.body}{" "}
              <a
                href={trust.linkHref}
                className="whitespace-nowrap border-b border-paper/20 pb-0.5 text-paper transition-colors duration-150 hover:border-aurum focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-2"
              >
                {trust.linkLabel}
              </a>
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
