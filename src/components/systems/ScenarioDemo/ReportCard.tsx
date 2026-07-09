// src/components/systems/ScenarioDemo/ReportCard.tsx
"use client";
import type { ReportCard as Report } from "./types";

export function ReportCard({ report, onReplay }: { report: Report; onReplay?: () => void }) {
  return (
    <div
      className="nx-reportcard"
      style={{
        position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "center",
        gap: 20, padding: 28, background: "var(--ink-1)", border: "1px solid var(--hairline-strong)",
      }}
    >
      <p style={{ margin: 0, fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.2em", color: "var(--paper-faint)" }}>
        VERIFIED · EVIDENCE LEDGER
      </p>
      <p style={{ margin: 0, fontFamily: "var(--font-serif)", fontSize: 30, lineHeight: 1.15, color: "var(--paper)" }}>
        {report.headline}
      </p>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "18px 24px" }}>
        {report.metrics.map((m) => (
          <div key={m.label}>
            <div style={{ fontFamily: "var(--font-serif)", fontSize: 26, color: "var(--paper)", fontVariantNumeric: "tabular-nums" }}>
              {m.value}
            </div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: "0.16em", color: "var(--paper-faint)", marginTop: 4 }}>
              {m.label}
            </div>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, marginTop: 4 }}>
        <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: "0.16em", color: "var(--paper-faint)" }}>
          {report.footnote}
        </span>
        {onReplay && (
          <button
            type="button"
            onClick={onReplay}
            style={{
              fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.16em",
              color: "var(--paper)", background: "transparent", border: "1px solid var(--hairline-strong)",
              borderRadius: 2, padding: "9px 16px", cursor: "pointer",
            }}
          >
            ↺ REPLAY
          </button>
        )}
      </div>
    </div>
  );
}
