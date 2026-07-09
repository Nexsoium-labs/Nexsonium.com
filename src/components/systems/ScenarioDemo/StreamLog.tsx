// src/components/systems/ScenarioDemo/StreamLog.tsx
"use client";
import { useEffect, useRef } from "react";
import type { LogLine, LogTone } from "./types";

const TAG: Record<LogTone, string> = { system: "SYS", agent: "RUN", warn: "RTY", gate: "GATE", proof: "OK" };
const COLOR: Record<LogTone, string> = {
  system: "var(--paper-dim)",
  agent: "var(--paper)",
  warn: "var(--paper-faint)",
  gate: "var(--paper)",
  proof: "var(--paper-dim)",
};

export function StreamLog({ log, dimmed }: { log: LogLine[]; dimmed: boolean }) {
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [log.length]);

  return (
    <div
      aria-live="polite"
      style={{
        height: "100%",
        overflow: "hidden",
        opacity: dimmed ? 0.28 : 1,
        transition: "opacity 420ms cubic-bezier(0.16,1,0.3,1)",
        fontFamily: "var(--font-mono)",
        fontSize: 12.5,
        lineHeight: 1.7,
      }}
    >
      {log.map((l) => (
        <div key={l.id} className="nx-logline" style={{ display: "flex", gap: 10, whiteSpace: "nowrap" }}>
          <span style={{ color: "var(--paper-faint)", width: 34, flex: "0 0 auto" }}>{TAG[l.tone]}</span>
          <span style={{ color: COLOR[l.tone], overflow: "hidden", textOverflow: "ellipsis" }}>{l.text}</span>
        </div>
      ))}
      <div ref={endRef} />
    </div>
  );
}
