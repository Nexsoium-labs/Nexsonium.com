// src/components/sections/platform/ArchitectureDiagram.tsx
"use client";
import { m } from "motion/react";
import { VERIFICATION } from "@/data/platform";

const EASE = [0.16, 1, 0.3, 1] as const;

export function ArchitectureDiagram() {
  const nodes = VERIFICATION.arch.nodes;
  const xs = [40, 150, 260, 370, 480];
  const y = 60;
  return (
    <div>
      <svg width="100%" viewBox="0 0 520 120" role="img" aria-label="Architecture: intake, plan, execute, gate, prove" style={{ maxWidth: 760 }}>
        {xs.slice(0, -1).map((x, i) => (
          <m.line
            key={i}
            x1={x + 34} y1={y} x2={xs[i + 1]! - 34} y2={y}
            stroke="var(--paper-dim)" strokeWidth="1.2"
            initial={{ pathLength: 0, opacity: 0 }} whileInView={{ pathLength: 1, opacity: 1 }} viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.7, ease: EASE, delay: i * 0.18 }}
          />
        ))}
        {nodes.map((n, i) => (
          <g key={n}>
            <m.rect
              x={xs[i]! - 34} y={y - 18} width="68" height="36" fill="none"
              stroke={n === "GATE" ? "var(--hairline-strong)" : "var(--hairline)"} strokeWidth="1"
              initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true, amount: 0.5 }}
              transition={{ duration: 0.6, ease: EASE, delay: i * 0.18 }}
              style={{ transformOrigin: `${xs[i]}px ${y}px` }}
            />
            <text x={xs[i]} y={y + 4} textAnchor="middle" fontFamily="var(--font-mono)" fontSize="9" letterSpacing="1.5" fill="var(--paper-dim)">{n}</text>
          </g>
        ))}
      </svg>
      <p style={{ margin: "20px 0 0", fontFamily: "var(--font-sans)", fontSize: 15, lineHeight: 1.6, color: "var(--paper-dim)", maxWidth: 560 }}>
        {VERIFICATION.arch.caption}
      </p>
    </div>
  );
}
