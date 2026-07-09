// src/components/chrome/GrainOverlay.tsx
//
// tokens.md §5 — film grain: fixed full-viewport SVG feTurbulence
// (fractalNoise, baseFrequency 0.9, 2 octaves), opacity 0.03, over every
// section including paper. Rasterized ONCE as a background-image data URI
// tile — this is NOT a live SVG <filter> applied to real DOM content
// (which would recompute noise on every paint/repaint). The browser
// decodes the tiny embedded SVG into a bitmap once and repeats it.
// GRAIN_DATA_URI is computed at module load, not per-render.
// No hooks — stays a Server Component, ships zero client JS.

const GRAIN_TILE = `<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'>
  <filter id='n'>
    <feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch' />
  </filter>
  <rect width='100%' height='100%' filter='url(#n)' />
</svg>`;

const GRAIN_DATA_URI = `url("data:image/svg+xml,${encodeURIComponent(GRAIN_TILE)}")`;

// Default = the fixed full-viewport GLOBAL overlay (mounted once in layout.tsx,
// opacity 0.03). z-[70]: above all page content; floating chrome that must sit
// ABOVE the grain (modals, mobile nav drawer) uses z-[80]+.
// Per-section watermark use (e.g. the paper band's 0.035 grain, tokens.md §8.8):
//   <GrainOverlay opacity={0.035} className="pointer-events-none absolute inset-0" />
// — a LOCAL overlay, not the fixed global one. Both are the same Server Component.
export function GrainOverlay({
  opacity = 0.03,
  className = "pointer-events-none fixed inset-0 z-[70]",
}: {
  opacity?: number;
  className?: string;
} = {}) {
  return (
    <div
      aria-hidden="true"
      className={className}
      style={{
        backgroundImage: GRAIN_DATA_URI,
        backgroundRepeat: "repeat",
        backgroundSize: "220px 220px",
        opacity,
      }}
    />
  );
}
