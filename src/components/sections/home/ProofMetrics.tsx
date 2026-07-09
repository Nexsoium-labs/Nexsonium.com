import { Reveal } from "@/components/motion/Reveal";
import { CountUp } from "@/components/motion/CountUp";
import { Heartbeat } from "@/components/motion/Heartbeat";
import { atScale, editorialQuote } from "@/data/home";

/**
 * Section 03 — AT SCALE. Ink background. Four metric-gradient count-ups
 * (tokens.md §8.4 — platinum gradient text, stops end at 65% alpha, never
 * lower) + the signal-green Heartbeat baseline, plus a full-width editorial
 * customer quote as an upgrade-layer addition (see Decision D2).
 *
 * CountUp's phase-01 contract has no `durationMs` prop — the 1400ms/
 * quartic-out timing (tokens.md §6) is already baked in as COUNT_MS in
 * src/lib/motion/constants.ts, so this call site doesn't need to pass one.
 * The gradient text uses the existing `.metric-gradient` utility
 * (globals.css) rather than re-declaring the same stops inline.
 */
export function ProofMetrics() {
  return (
    <section
      data-screen-label="Metrics"
      className="relative overflow-hidden bg-ink-0 px-8 py-35 text-paper max-md:py-24"
    >
      <div className="relative mx-auto max-w-[1200px]">
        <Reveal>
          <p className="m-0 mb-10 font-mono text-[11px] uppercase tracking-[0.2em] text-paper-faint">
            {atScale.eyebrowIndex} — {atScale.eyebrowLabel}
          </p>
        </Reveal>

        <div className="grid grid-cols-2 gap-x-8 gap-y-12 lg:grid-cols-4">
          {atScale.metrics.map((metric, i) => (
            <Reveal key={metric.caption} delay={i * 0.07}>
              <div>
                <p className="m-0 mb-2 font-serif text-[clamp(48px,5vw,68px)] leading-none tracking-[-0.02em] tabular-nums">
                  <CountUp
                    value={metric.value}
                    suffix={metric.suffix}
                    decimals={metric.decimals}
                    className="metric-gradient"
                  />
                </p>
                <p className="m-0 max-w-[620px] text-sm leading-normal text-paper-dim">
                  {metric.caption}
                </p>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.3}>
          <Heartbeat className="mt-16" />
        </Reveal>

        <Reveal delay={0.36}>
          <figure className="mt-28 flex max-w-[820px] flex-col gap-6 border-t border-hairline pt-12 sm:flex-row sm:items-center">
            <div
              role="img"
              aria-label={editorialQuote.name}
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-hairline-strong bg-ink-1 font-mono text-xs tracking-[0.1em] text-paper-dim"
            >
              {editorialQuote.initials}
            </div>
            <div>
              <blockquote className="m-0 mb-3 max-w-[620px] font-serif text-[22px] leading-[1.4] tracking-[-0.01em] text-paper">
                &ldquo;{editorialQuote.quote}&rdquo;
              </blockquote>
              <figcaption className="font-mono text-[11px] uppercase tracking-[0.2em] text-paper-faint">
                {editorialQuote.name} · {editorialQuote.role}, {editorialQuote.company}
              </figcaption>
            </div>
          </figure>
        </Reveal>
      </div>
    </section>
  );
}
