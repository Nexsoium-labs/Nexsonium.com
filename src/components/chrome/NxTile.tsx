// src/components/chrome/NxTile.tsx
//
// tokens.md §7 — the periodic-table Nx tile, and §8.1's binding rule: nav +
// footer tile border is ALWAYS hairline-strong, never aurum (aurum belongs
// to content — eyebrow indices, hero tile, focus rings — never to chrome).
//
// variant="full" -> the full periodic-table tile: outer hairline border +
//                    inner keyline (offset 6), atomic-number slot "2022"
//                    top-left, "Nx" optically centered (Instrument Serif),
//                    "NEXSONIUM" mono +0.3em beneath, "AUTONOMOUS
//                    OPERATIONS" in paper-faint beneath that, mass slot
//                    "284.07" top-right. Reserved for content placements
//                    (a future About/hero moment) — never nav/footer chrome.
// variant="nav"  -> border (hairline-strong) + "Nx" glyph only, per
//                    tokens.md §7's explicit "Nav variant: border + Nx
//                    only, 34px" rule. Used in Nav.tsx and Footer.tsx; the
//                    `size` prop lets Footer render it larger (56px) while
//                    keeping the same simplified nav-style markup, matching
//                    the locked export's footer mark.

interface NxTileProps {
  variant: "full" | "nav";
  size?: number;
  className?: string;
}

export function NxTile({ variant, size, className = "" }: NxTileProps) {
  if (variant === "nav") {
    const dimension = size ?? 34;
    return (
      <svg
        width={dimension}
        height={dimension}
        viewBox="0 0 40 40"
        aria-hidden="true"
        className={className}
      >
        <rect
          x="0.5"
          y="0.5"
          width="39"
          height="39"
          fill="none"
          stroke="var(--color-hairline-strong)"
        />
        <text
          x="20"
          y="27"
          textAnchor="middle"
          fontFamily="var(--font-serif)"
          fontSize="20"
          fill="var(--color-paper)"
        >
          Nx
        </text>
      </svg>
    );
  }

  const dimension = size ?? 160;
  return (
    <svg
      width={dimension}
      height={dimension}
      viewBox="0 0 160 160"
      role="img"
      aria-label="Nx — Nexsonium, the element of autonomous operations, founded 2022"
      className={className}
    >
      {/* outer hairline border */}
      <rect x="0.5" y="0.5" width="159" height="159" fill="none" stroke="var(--color-hairline-strong)" />
      {/* inner keyline, offset 6 */}
      <rect x="6.5" y="6.5" width="147" height="147" fill="none" stroke="var(--color-hairline)" />

      {/* atomic-number slot, top-left */}
      <text x="16" y="26" fontFamily="var(--font-mono)" fontSize="10" letterSpacing="0.05em" fill="var(--color-paper-faint)">
        2022
      </text>

      {/* mass slot, top-right */}
      <text x="144" y="26" textAnchor="end" fontFamily="var(--font-mono)" fontSize="10" letterSpacing="0.05em" fill="var(--color-paper-faint)">
        284.07
      </text>

      {/* symbol, optically centered */}
      <text x="80" y="90" textAnchor="middle" fontFamily="var(--font-serif)" fontSize="48" fontWeight="400" fill="var(--color-paper)">
        Nx
      </text>

      {/* NEXSONIUM, mono +0.3em */}
      <text x="80" y="122" textAnchor="middle" fontFamily="var(--font-mono)" fontSize="9" letterSpacing="0.3em" fill="var(--color-paper)">
        NEXSONIUM
      </text>

      {/* AUTONOMOUS OPERATIONS, paper-faint */}
      <text x="80" y="136" textAnchor="middle" fontFamily="var(--font-mono)" fontSize="7" letterSpacing="0.16em" fill="var(--color-paper-faint)">
        AUTONOMOUS OPERATIONS
      </text>
    </svg>
  );
}
