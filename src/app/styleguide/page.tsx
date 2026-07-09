// src/app/styleguide/page.tsx
//
// Dev-only canary: renders every color token, every type-scale step, and
// every motion primitive live, so Task 18's verification has a single page
// to screenshot and eyeball against design/reference/home/desktop.png.
// - noindex/nofollow via metadata.robots.
// - 404s in production (NODE_ENV === "production") — this route ships in
//   the dev build only.
// - PHASE-10 TODO: sitemap.ts must NOT enumerate this route (R2-6 gate:
//   sitemap URL count === crawl-links.mjs live route count).

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AtmosphereGlow } from "@/components/chrome/AtmosphereGlow";
import { GrainOverlay } from "@/components/chrome/GrainOverlay";
import { CountUp } from "@/components/motion/CountUp";
import { DrawGroup, DrawSVG } from "@/components/motion/DrawSVG";
import { Heartbeat } from "@/components/motion/Heartbeat";
import { Reveal } from "@/components/motion/Reveal";
import { RevealLines } from "@/components/motion/RevealLines";
import { Stagger } from "@/components/motion/Stagger";

export const metadata: Metadata = {
  title: "Styleguide — internal",
  robots: { index: false, follow: false },
};

const COLOR_TOKENS = [
  { name: "ink-0", className: "bg-ink-0" },
  { name: "ink-1", className: "bg-ink-1" },
  { name: "ink-2", className: "bg-ink-2" },
  { name: "hairline", className: "bg-hairline" },
  { name: "hairline-strong", className: "bg-hairline-strong" },
  { name: "paper", className: "bg-paper" },
  { name: "paper-dim", className: "bg-paper-dim" },
  { name: "paper-faint", className: "bg-paper-faint" },
  { name: "aurum", className: "bg-aurum" },
  { name: "aurum-deep", className: "bg-aurum-deep" },
  { name: "signal", className: "bg-signal" },
] as const;

const TYPE_SPECIMENS = [
  { name: "display-xl", tag: "h1" as const, className: "font-serif text-display-xl" },
  { name: "display", tag: "h1" as const, className: "font-serif text-display" },
  { name: "h2", tag: "h2" as const, className: "font-serif text-h2" },
  { name: "h3", tag: "h3" as const, className: "font-serif text-h3" },
  { name: "body-lg", tag: "p" as const, className: "font-sans text-body-lg" },
  { name: "body", tag: "p" as const, className: "font-sans text-body" },
  { name: "small", tag: "p" as const, className: "font-sans text-small" },
  { name: "mono-label", tag: "p" as const, className: "mono-label" },
  { name: "mono-data", tag: "p" as const, className: "font-mono text-mono-data" },
  { name: "metric", tag: "p" as const, className: "font-serif text-metric metric-gradient" },
];

export default function StyleguidePage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  return (
    <main className="relative min-h-screen bg-ink-0 px-8 py-24 text-paper">
      <GrainOverlay />
      <AtmosphereGlow variant="warm" drift className="pointer-events-none absolute inset-x-0 top-0 h-[600px]" />

      <section className="relative mb-24">
        <h1 className="mono-label mb-8 text-aurum">01 — COLOR</h1>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(160px,1fr))] gap-4">
          {COLOR_TOKENS.map((token) => (
            <div key={token.name} className="hairline-card p-4">
              <div className={`mb-3 h-16 w-full rounded-none ${token.className}`} />
              <p className="mono-label">{token.name}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="relative mb-24">
        <h2 className="mono-label mb-8 text-aurum">02 — TYPE</h2>
        <div className="flex flex-col gap-8">
          {TYPE_SPECIMENS.map((specimen) => {
            const Tag = specimen.tag;
            return (
              <div key={specimen.name} className="border-b border-hairline pb-8">
                <p className="mono-label mb-2 text-paper-faint">{specimen.name}</p>
                <Tag className={specimen.className}>NEXSONIUM Autonomous Operations</Tag>
              </div>
            );
          })}
        </div>
      </section>

      <section className="relative mb-24">
        <h2 className="mono-label mb-8 text-aurum">03 — MOTION PRIMITIVES</h2>

        <div className="mb-12">
          <p className="mono-label mb-4 text-paper-faint">Reveal</p>
          <Reveal>
            <div className="hairline-card p-6">Reveal — opacity + 24px rise, 800ms</div>
          </Reveal>
        </div>

        <div className="mb-12">
          <p className="mono-label mb-4 text-paper-faint">RevealLines</p>
          <RevealLines
            as="h2"
            text="Autonomous operations, engineered like software."
            className="font-serif text-h2"
          />
        </div>

        <div className="mb-12">
          <p className="mono-label mb-4 text-paper-faint">Stagger</p>
          <Stagger className="flex flex-wrap gap-4">
            {["Discover", "Scope", "Deploy", "Verify", "Scale", "Extend"].map((label) => (
              <div key={label} className="hairline-card px-4 py-3">
                {label}
              </div>
            ))}
          </Stagger>
        </div>

        <div className="mb-12">
          <p className="mono-label mb-4 text-paper-faint">CountUp</p>
          <p className="font-serif text-metric metric-gradient">
            <CountUp value={284.07} decimals={2} suffix="%" />
          </p>
        </div>

        <div className="mb-12">
          <p className="mono-label mb-4 text-paper-faint">DrawSVG (DrawGroup, replay on hover)</p>
          <DrawGroup className="flex gap-8">
            <DrawSVG d="M2 30 L30 2 L58 30" viewBox="0 0 60 32" width={60} height={32} className="text-aurum" />
            <DrawSVG
              d="M2 2 L58 2 L58 30 L2 30 Z"
              viewBox="0 0 60 32"
              width={60}
              height={32}
              className="text-aurum"
            />
            <DrawSVG d="M2 16 L58 16 M30 2 L30 30" viewBox="0 0 60 32" width={60} height={32} className="text-aurum" />
          </DrawGroup>
        </div>

        <div className="mb-12">
          <p className="mono-label mb-4 text-paper-faint">Heartbeat</p>
          <Heartbeat className="max-w-[320px]" />
        </div>
      </section>

      <section className="relative mb-24">
        <h2 className="mono-label mb-8 text-aurum">04 — LAYOUT UTILITIES</h2>

        <div className="mb-12">
          <p className="mono-label mb-4 text-paper-faint">measure (max-width: 620px)</p>
          <p className="measure font-sans text-body text-paper-dim">
            This paragraph is constrained by the <code className="font-mono text-small text-paper">.measure</code>{" "}
            utility (tokens.md §8.5) so body copy never exceeds 620px — the trust rule for full-width sections. Resize
            the viewport wider than 620px and this line still wraps at the same width.
          </p>
        </div>

        <div className="mb-12">
          <p className="mono-label mb-4 text-paper-faint">section-y (140px desktop / 96px mobile)</p>
          <div className="section-y hairline-card px-4">
            <p className="font-sans text-small text-paper-dim">
              This box uses the <code className="font-mono text-small text-paper">.section-y</code> utility — resize
              below 768px and the vertical padding drops from 140px to 96px.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
