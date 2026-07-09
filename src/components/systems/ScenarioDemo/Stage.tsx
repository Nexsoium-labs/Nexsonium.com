// src/components/systems/ScenarioDemo/Stage.tsx
"use client";
import type { Scenario, ScenarioId } from "./types";
import type { State } from "./machine";
import { ScenarioPicker } from "./ScenarioPicker";
import { ProgressRail } from "./ProgressRail";
import { StepGraph } from "./StepGraph";
import { StreamLog } from "./StreamLog";
import { GateCard } from "./GateCard";
import { ReportCard } from "./ReportCard";
import { DemoCursor } from "./DemoCursor";

export function Stage({
  eyebrow, scenarios, scenario, state, onSelect, onApprove, onReplay,
}: {
  eyebrow: string;
  scenarios: Scenario[];
  scenario: Scenario;
  state: State;
  onSelect: (id: ScenarioId) => void;
  onApprove: () => void;
  onReplay?: () => void;
}) {
  const gated = state.phase === "gated" && state.gate;
  const complete = state.phase === "complete" && state.report;

  return (
    <div
      style={{
        position: "relative", background: "var(--ink-1)", border: "1px solid var(--hairline)",
        padding: "28px clamp(20px, 3vw, 40px) 32px",
      }}
    >
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 16, marginBottom: 22 }}>
        <p style={{ margin: 0, fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.2em", color: "var(--paper-dim)" }}>
          {eyebrow}
        </p>
        <ScenarioPicker scenarios={scenarios} activeId={state.scenarioId} onSelect={onSelect} />
      </div>

      <ProgressRail phase={state.phase} />

      <div
        style={{
          display: "grid", gridTemplateColumns: "1fr", gap: "clamp(24px, 3vw, 40px)",
        }}
        className="nx-demo-cols"
      >
        {/* Left: step graph */}
        <div style={{ minHeight: 300 }}>
          <p style={{ margin: "0 0 18px", fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: "0.2em", color: "var(--paper-faint)" }}>
            {scenario.agent} · {scenario.system}
          </p>
          <StepGraph steps={state.steps} />
        </div>

        {/* Right: log / gate / report */}
        <div style={{ position: "relative", minHeight: 340, background: "var(--ink-2)", border: "1px solid var(--hairline)", padding: 20 }}>
          <StreamLog log={state.log} dimmed={Boolean(gated || complete)} />
          {gated && <GateCard gate={state.gate!} onApprove={onApprove} />}
          {complete && <ReportCard report={state.report!} onReplay={onReplay} />}
        </div>
      </div>

      <DemoCursor cursor={state.cursor} />

      <style>{`
        @keyframes nx-thread-draw { from { stroke-dashoffset: var(--len, 26); } to { stroke-dashoffset: 0; } }
        @keyframes nx-travel { from { offset-distance: 0%; } to { offset-distance: 100%; } }
        @keyframes nx-pulse { 0%,100% { transform: scale(1); opacity: .85 } 50% { transform: scale(1.4); opacity: .2 } }
        @keyframes nx-spin { to { transform: rotate(360deg); } }
        @keyframes nx-gatepulse { 0%,100% { box-shadow: 0 0 0 0 var(--aurum-glow); } 50% { box-shadow: 0 0 0 6px var(--aurum-glow); } }
        @keyframes nx-logfade { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
        .nx-logline { animation: nx-logfade 200ms cubic-bezier(0.16,1,0.3,1) both; }
        @media (min-width: 860px) { .nx-demo-cols { grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr); } }
        @media (prefers-reduced-motion: reduce) {
          .nx-logline, .nx-gatecard, .nx-reportcard { animation: none !important; }
          [style*="nx-pulse"], [style*="nx-travel"], [style*="nx-spin"], [style*="nx-gatepulse"] { animation: none !important; }
        }
      `}</style>
    </div>
  );
}
