// src/components/systems/ScenarioDemo/ProgressRail.tsx
"use client";
import type { Phase } from "./types";
import { PHASE_ORDER, PHASE_LABEL } from "./machine";

export function ProgressRail({ phase }: { phase: Phase }) {
  const active = Math.max(0, PHASE_ORDER.indexOf(phase));
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "6px 14px", marginBottom: 24 }}>
      {PHASE_ORDER.map((p, i) => {
        const state = i < active ? "past" : i === active ? "now" : "next";
        return (
          <span
            key={p}
            style={{
              fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: "0.18em",
              color: state === "now" ? "var(--paper)" : state === "past" ? "var(--paper-dim)" : "var(--paper-faint)",
              borderBottom: state === "now" ? "1px solid var(--hairline-strong)" : "1px solid transparent",
              paddingBottom: 3, transition: "color 420ms cubic-bezier(0.16,1,0.3,1)",
            }}
          >
            {PHASE_LABEL[p]}
          </span>
        );
      })}
    </div>
  );
}
