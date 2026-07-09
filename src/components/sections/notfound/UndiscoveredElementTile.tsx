// src/components/sections/notfound/UndiscoveredElementTile.tsx
//
// Mirrors NxTile's "full" periodic-table structure (tokens.md §7) but
// stands for the page itself, not the brand: "?" where "Nx" would sit,
// "UNDISCOVERED" where "NEXSONIUM" would sit, "ERROR 404" where
// "AUTONOMOUS OPERATIONS" would sit, atomic-number/mass slots replaced
// with "??" — the periodic-table metaphor made literal for the one page
// on the site that IS an undiscovered element. The pulsing "?" is the
// page's one aurum moment (believability-audit-v2 P2 #10) — `animate-
// pulse` is Tailwind's built-in opacity loop; `motion-reduce:animate-none`
// kills it under reduced motion (same pattern NavTicker's ping already
// uses), so no bespoke JS/CSS keyframe is needed here.

export function UndiscoveredElementTile() {
  return (
    <div
      role="img"
      aria-label="Undiscovered element — page not found"
      className="flex h-40 w-40 flex-col items-center justify-between border border-hairline-strong px-4 py-4"
    >
      <div className="flex w-full items-start justify-between font-mono text-[10px] tracking-[0.05em] text-paper-faint">
        <span>??</span>
        <span>??</span>
      </div>
      <span
        className="animate-pulse font-serif text-4xl font-normal text-aurum motion-reduce:animate-none"
        aria-hidden="true"
      >
        ?
      </span>
      <div className="flex w-full flex-col items-center gap-1 text-center">
        <span className="font-mono text-[9px] tracking-[0.3em] text-paper">
          UNDISCOVERED
        </span>
        <span className="font-mono text-[7px] tracking-[0.16em] text-paper-faint">
          ERROR 404
        </span>
      </div>
    </div>
  );
}
