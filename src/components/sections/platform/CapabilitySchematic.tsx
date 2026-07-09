// src/components/sections/platform/CapabilitySchematic.tsx
"use client";
import { m } from "motion/react";
import type { ComponentProps } from "react";
import type { SchematicKind } from "@/data/platform";

const EASE = [0.16, 1, 0.3, 1] as const;
const stroke = "var(--paper-dim)";
const faint = "var(--hairline-strong)";

function P(props: ComponentProps<typeof m.path>) {
  return (
    <m.path
      fill="none"
      stroke={stroke}
      strokeWidth={1.25}
      strokeLinecap="round"
      strokeLinejoin="round"
      initial={{ pathLength: 0, opacity: 0 }}
      whileInView={{ pathLength: 1, opacity: 1 }}
      viewport={{ once: true, amount: 0.5 }}
      transition={{ duration: 1.1, ease: EASE }}
      {...props}
    />
  );
}

export function CapabilitySchematic({ kind }: { kind: SchematicKind }) {
  const common = { width: "100%", height: 132, viewBox: "0 0 220 132", role: "img" } as const;
  switch (kind) {
    case "reasoning":
      return (
        <svg {...common} aria-label="Grounded reasoning schematic">
          <rect x="94" y="54" width="32" height="24" fill="none" stroke={faint} strokeWidth="1" />
          <P d="M110 54 L110 22 M110 22 L70 22 M110 22 L150 22" />
          <P d="M94 66 L46 66 M126 66 L174 66" transition={{ duration: 1.1, ease: EASE, delay: 0.15 }} />
          <P d="M110 78 L110 108" transition={{ duration: 1.1, ease: EASE, delay: 0.3 }} />
          <circle cx="70" cy="22" r="3" fill={stroke} /><circle cx="150" cy="22" r="3" fill={stroke} />
          <circle cx="46" cy="66" r="3" fill={stroke} /><circle cx="174" cy="66" r="3" fill={stroke} />
          <circle cx="110" cy="108" r="3" fill={stroke} />
        </svg>
      );
    case "gates":
      return (
        <svg {...common} aria-label="Approval gates schematic">
          <P d="M20 66 L92 66" />
          <P d="M128 66 L200 66" transition={{ duration: 1.1, ease: EASE, delay: 0.2 }} />
          <rect x="96" y="40" width="28" height="52" fill="none" stroke={faint} strokeWidth="1" />
          <P d="M110 40 L110 92" transition={{ duration: 0.9, ease: EASE, delay: 0.4 }} />
          <circle cx="110" cy="66" r="5" fill="none" stroke={stroke} strokeWidth="1.25" />
          <circle cx="20" cy="66" r="3" fill={stroke} /><circle cx="200" cy="66" r="3" fill={stroke} />
        </svg>
      );
    case "ledger":
      return (
        <svg {...common} aria-label="Replayable ledger schematic">
          {[0, 1, 2].map((i) => (
            <P key={i} d={`M${40 + i * 50} 46 h34 v40 h-34 Z`} transition={{ duration: 0.9, ease: EASE, delay: i * 0.18 }} />
          ))}
          <P d="M74 66 L90 66 M124 66 L140 66" transition={{ duration: 0.8, ease: EASE, delay: 0.6 }} />
          <P d="M40 100 Q110 122 180 100" transition={{ duration: 1.1, ease: EASE, delay: 0.7 }} />
        </svg>
      );
    case "connectors":
    default:
      return (
        <svg {...common} aria-label="Connectors schematic">
          <circle cx="110" cy="66" r="14" fill="none" stroke={faint} strokeWidth="1" />
          {[0, 60, 120, 180, 240, 300].map((deg, i) => {
            const r = (deg * Math.PI) / 180;
            const x = 110 + Math.cos(r) * 74;
            const y = 66 + Math.sin(r) * 44;
            return (
              <g key={deg}>
                <P d={`M${110 + Math.cos(r) * 14} ${66 + Math.sin(r) * 14} L${x} ${y}`} transition={{ duration: 0.9, ease: EASE, delay: i * 0.1 }} />
                <rect x={x - 4} y={y - 4} width="8" height="8" fill="none" stroke={stroke} strokeWidth="1.1" />
              </g>
            );
          })}
        </svg>
      );
  }
}
