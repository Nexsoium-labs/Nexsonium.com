import { Reveal } from "@/components/motion/Reveal";
import ParticleField from "@/components/systems/ParticleField";
import { closingCta } from "@/data/home";

/**
 * The CTA section. This is the SECOND and LAST ParticleField canvas
 * instance on the Home route (the first is the hero's) — the master
 * plan's living-backgrounds rule caps Home at exactly two canvases.
 * Do not add a third anywhere else on this page.
 *
 * ParticleField's phase-01 contract is a default export with only
 * `{ className?, density? }` — there is no `tone` prop (the ember
 * palette is always the warm aurum rgba(201,169,97,...) already, so no
 * override is needed here) and the component's own <canvas> already
 * carries `aria-hidden` internally, so it isn't passed as a prop.
 * ClosingCTA stays a Server Component: ParticleField is a "use client"
 * leaf, and Server Components may render Client Component children
 * directly — no dynamic()/ssr:false wrapper is required this far
 * below the fold (that pattern in Hero.tsx exists only to protect LCP).
 */
export function ClosingCTA() {
  return (
    <section
      id="demo"
      data-screen-label="CTA"
      className="relative overflow-hidden border-t border-hairline bg-ink-0 px-8 py-40 text-center text-paper max-md:py-24"
    >
      <ParticleField className="absolute inset-0" />

      <div className="relative mx-auto flex max-w-[800px] flex-col items-center gap-10">
        <Reveal>
          <h2 className="m-0 text-balance font-serif text-[clamp(40px,5vw,64px)] font-normal leading-[1.06] tracking-[-0.015em]">
            {closingCta.heading.pre}
            <em className="italic">{closingCta.heading.italic}</em>
            {closingCta.heading.post}
          </h2>
        </Reveal>

        <Reveal delay={0.07}>
          <a
            href={closingCta.buttonHref}
            className="inline-block whitespace-nowrap rounded-sm bg-paper px-10 py-[18px] font-mono text-[11px] uppercase tracking-[0.16em] text-ink-on-paper transition-colors duration-150 hover:bg-aurum hover:text-ink-0 focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-2"
          >
            {closingCta.buttonLabel}
          </a>
        </Reveal>

        <Reveal delay={0.14}>
          <p className="m-0 whitespace-nowrap font-mono text-[11px] uppercase tracking-[0.2em] text-paper-faint">
            {closingCta.caption}
          </p>
        </Reveal>
      </div>
    </section>
  );
}
