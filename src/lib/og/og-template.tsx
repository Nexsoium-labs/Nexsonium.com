// src/lib/og/og-template.tsx
//
// Shared OG image layout. next/og's ImageResponse is rendered by Satori —
// a subset of CSS via inline styles, NOT Tailwind classes and NOT
// globals.css's CSS custom properties; every color below is a literal
// tokens.md §1 hex/rgba value, copied by hand. Brand recipe: ink-0
// background, a warm aurum radial glow (tokens.md §8.2 floor: never below
// 6% alpha — this uses 14%, matching the hero/CTA "warm glows 7-8%" rule
// scaled for a small-viewport share card) behind the Nx tile, a
// deterministic diagonal-stripe "grain hint" (Satori has no feTurbulence
// filter support, so this substitutes for GrainOverlay's real SVG
// filter, not a byte-identical port of it), the Nx tile (nav-style:
// border + glyph, tokens.md §7), a mono eyebrow in aurum — the card's ONE
// aurum accent, honoring tokens.md §1's "max one appearance per
// viewport" rule here too — and the route's title in Instrument Serif.

import type { ReactElement } from "react";

const COLOR = {
  ink0: "#070709",
  hairlineStrong: "rgba(232,226,214,0.14)",
  paper: "#E9E4D8",
  // tokens.md v1.2 / ADR-007 — compliant informational-text value (was
  // #56544D, 2.65:1). Not reachable by axe (rasterized OG image, not page
  // DOM) but migrated for consistency — this renders real text ("NEXSONIUM
  // · AUTONOMOUS OPERATIONS").
  paperFaint: "#88827A",
  aurum: "#C9A961",
  aurumGlow: "rgba(201,169,97,0.14)",
} as const;

export interface OgTemplateProps {
  eyebrow: string;
  title: string;
}

// Typed ReactElement (not the broader ReactNode) because next/og's
// ImageResponse constructor (render.ts) requires a concrete JSX element —
// this function always returns exactly one <div>, so ReactElement is the
// accurate type, not a widening.
export function ogTemplate({ eyebrow, title }: OgTemplateProps): ReactElement {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        width: "1200px",
        height: "630px",
        padding: "72px",
        backgroundColor: COLOR.ink0,
        backgroundImage: `radial-gradient(ellipse 900px 600px at 15% 10%, ${COLOR.aurumGlow}, transparent 60%)`,
        position: "relative",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "repeating-linear-gradient(45deg, rgba(232,226,214,0.025) 0px, rgba(232,226,214,0.025) 1px, transparent 1px, transparent 3px)",
        }}
      />

      <div
        style={{
          display: "flex",
          width: "64px",
          height: "64px",
          alignItems: "center",
          justifyContent: "center",
          border: `1px solid ${COLOR.hairlineStrong}`,
          fontFamily: "Instrument Serif",
          fontSize: "34px",
          color: COLOR.paper,
        }}
      >
        Nx
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        <div
          style={{
            display: "flex",
            fontFamily: "IBM Plex Mono",
            fontSize: "22px",
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            color: COLOR.aurum,
          }}
        >
          {eyebrow}
        </div>
        <div
          style={{
            display: "flex",
            fontFamily: "Instrument Serif",
            fontSize: "64px",
            lineHeight: 1.08,
            letterSpacing: "-0.02em",
            color: COLOR.paper,
            maxWidth: "980px",
          }}
        >
          {title}
        </div>
        <div
          style={{
            display: "flex",
            fontFamily: "IBM Plex Mono",
            fontSize: "18px",
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            color: COLOR.paperFaint,
          }}
        >
          NEXSONIUM · AUTONOMOUS OPERATIONS
        </div>
      </div>
    </div>
  );
}
