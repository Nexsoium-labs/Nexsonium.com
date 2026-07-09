// src/components/motion/Heartbeat.tsx
//
// Maps 1:1 to the export's `data-heartbeat` attribute. Pure CSS (the
// motion-engine split: CSS owns infinite loops) — see .heartbeat-track /
// .heartbeat-dot / @keyframes heartbeat-cross in globals.css (Task 3), and
// its prefers-reduced-motion fallback there too. No client-side JS needed:
// this can render as a Server Component.

interface HeartbeatProps {
  className?: string;
}

export function Heartbeat({ className = "" }: HeartbeatProps) {
  return (
    <div
      className={`heartbeat-track ${className}`}
      role="img"
      aria-label="Live"
      data-heartbeat="true"
    >
      <span className="heartbeat-dot" />
    </div>
  );
}
