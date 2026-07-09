// src/components/systems/ScenarioDemo/StepGraph.tsx
"use client";
import type { StepState, StepStatus } from "./types";

type ConnState = "pending" | "active" | "done";

function connectorState(steps: StepState[], i: number): ConnState {
  const cur = steps[i]?.status;
  const nxt = steps[i + 1]?.status;
  if (cur === "running" || cur === "retry") return "active";
  if (cur === "done" && (nxt === "running" || nxt === "retry")) return "active";
  if (cur === "done") return "done";
  return "pending";
}

function Marker({ status }: { status: StepStatus }) {
  const live = status === "running" || status === "retry";
  return (
    <span style={{ position: "relative", display: "inline-flex", width: 16, height: 16, flex: "0 0 auto" }}>
      {live && (
        <span
          style={{
            position: "absolute", inset: -3, borderRadius: "50%",
            border: "1px solid var(--signal)", animation: "nx-pulse 1.4s ease-in-out infinite",
          }}
        />
      )}
      <span
        style={{
          width: 16, height: 16, borderRadius: "50%", display: "inline-flex",
          alignItems: "center", justifyContent: "center",
          border: live ? "none" : "1px solid var(--hairline-strong)",
          background:
            status === "done" ? "var(--paper)" : live ? "var(--signal)" : "transparent",
        }}
      >
        {status === "retry" && (
          <span style={{ width: 8, height: 8, borderTop: "1.5px solid var(--ink-0)", borderRadius: "50%", animation: "nx-spin 0.9s linear infinite" }} />
        )}
        {status === "done" && (
          <svg width="9" height="9" viewBox="0 0 9 9" aria-hidden><path d="M1 4.6 L3.4 7 L8 1.5" fill="none" stroke="var(--ink-0)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
        )}
      </span>
    </span>
  );
}

function Connector({ state }: { state: ConnState }) {
  const H = 26;
  const color = state === "done" ? "var(--hairline-strong)" : state === "active" ? "var(--signal)" : "var(--hairline)";
  return (
    <span style={{ position: "relative", display: "block", width: 16, height: H }}>
      <svg width="16" height={H} viewBox={`0 0 16 ${H}`} style={{ position: "absolute", left: 0, top: 0 }} aria-hidden>
        <line
          x1="8" y1="0" x2="8" y2={H}
          stroke={color} strokeWidth="1.4"
          strokeDasharray={state === "active" ? H : undefined}
          style={state === "active" ? { animation: "nx-thread-draw 1.1s cubic-bezier(0.16,1,0.3,1) forwards" } : undefined}
        />
      </svg>
      {state === "active" && (
        <span
          aria-hidden
          style={{
            position: "absolute", left: 6, top: 0, width: 4, height: 4, borderRadius: "50%",
            background: "var(--signal)", boxShadow: "0 0 6px var(--signal)",
            offsetPath: `path('M 0 0 V ${H}')`,
            animation: "nx-travel 1.1s linear infinite",
          }}
        />
      )}
    </span>
  );
}

export function StepGraph({ steps }: { steps: StepState[] }) {
  return (
    <ol style={{ listStyle: "none", margin: 0, padding: 0 }}>
      {steps.map((s, i) => (
        <li key={s.label} style={{ display: "grid", gridTemplateColumns: "16px 1fr", columnGap: 16 }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <Marker status={s.status} />
            {i < steps.length - 1 && <Connector state={connectorState(steps, i)} />}
          </div>
          <div style={{ paddingBottom: i < steps.length - 1 ? 0 : 4, marginTop: -1 }}>
            <div style={{
              fontFamily: "var(--font-sans)", fontSize: 15,
              color: s.status === "pending" ? "var(--paper-faint)" : "var(--paper)",
              transition: "color 420ms cubic-bezier(0.16,1,0.3,1)",
            }}>{s.label}</div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.06em", color: "var(--paper-faint)", marginTop: 2 }}>
              {s.detail}
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}
