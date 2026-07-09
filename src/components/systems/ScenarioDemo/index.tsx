// src/components/systems/ScenarioDemo/index.tsx
"use client";
import dynamic from "next/dynamic";

function Skeleton() {
  return (
    <div
      aria-hidden
      style={{
        minHeight: 460, background: "var(--ink-1)", border: "1px solid var(--hairline)",
        display: "flex", alignItems: "center", justifyContent: "center",
        fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.2em", color: "var(--paper-faint)",
      }}
    >
      LOADING LIVE DEMO…
    </div>
  );
}

const ScenarioDemo = dynamic(() => import("./ScenarioDemo"), { ssr: false, loading: () => <Skeleton /> });

export default ScenarioDemo;
