// src/components/systems/ScenarioDemo/GateCard.tsx
"use client";
import type { GateInfo } from "./types";

export function GateCard({ gate, onApprove }: { gate: GateInfo; onApprove: () => void }) {
  return (
    <div
      role="group"
      className="nx-gatecard"
      style={{
        position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "center",
        gap: 18, padding: 28, background: "var(--ink-1)",
        border: "1px solid var(--aurum)",
      }}
    >
      <p style={{ margin: 0, fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.2em", color: "var(--aurum)" }}>
        APPROVAL GATE
      </p>
      <p style={{ margin: 0, fontFamily: "var(--font-mono)", fontSize: 13, color: "var(--paper)" }}>{gate.label}</p>
      <p style={{ margin: 0, fontFamily: "var(--font-serif)", fontSize: 26, lineHeight: 1.2, color: "var(--paper)" }}>
        {gate.question}
      </p>
      <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 4 }}>
        <button
          data-approve
          type="button"
          onClick={onApprove}
          style={{
            fontFamily: "var(--font-mono)", fontSize: 12, letterSpacing: "0.16em",
            color: "var(--ink-0)", background: "var(--aurum)", border: "none",
            borderRadius: 2, padding: "12px 22px", cursor: "pointer",
            boxShadow: "0 0 0 0 var(--aurum-glow)", animation: "nx-gatepulse 1.8s ease-in-out infinite",
          }}
        >
          APPROVE
        </button>
        <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.14em", color: "var(--paper-dim)" }}>
          {gate.approver}
        </span>
      </div>
    </div>
  );
}
