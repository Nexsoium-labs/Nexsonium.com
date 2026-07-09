// src/components/systems/ScenarioDemo/ScenarioPicker.tsx
"use client";
import type { Scenario, ScenarioId } from "./types";

export function ScenarioPicker({
  scenarios, activeId, onSelect,
}: {
  scenarios: Scenario[];
  activeId: ScenarioId;
  onSelect: (id: ScenarioId) => void;
}) {
  return (
    <div role="tablist" aria-label="Choose a scenario" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
      {scenarios.map((s) => {
        const on = s.id === activeId;
        return (
          <button
            key={s.id}
            role="tab"
            aria-selected={on}
            type="button"
            onClick={() => onSelect(s.id)}
            style={{
              fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.12em",
              color: on ? "var(--paper)" : "var(--paper-dim)",
              background: on ? "var(--ink-2)" : "transparent",
              border: `1px solid ${on ? "var(--hairline-strong)" : "var(--hairline)"}`,
              borderRadius: 2, padding: "9px 14px", cursor: "pointer",
              transition: "color 160ms ease, border-color 160ms ease",
            }}
          >
            {s.name}
          </button>
        );
      })}
    </div>
  );
}
