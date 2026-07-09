// src/components/systems/ScenarioDemo/DemoCursor.tsx
"use client";
import type { CursorPos } from "./machine";

export function DemoCursor({ cursor }: { cursor: CursorPos }) {
  return (
    <div
      aria-hidden
      style={{
        position: "absolute", left: `${cursor.x}%`, top: `${cursor.y}%`,
        transform: "translate(-2px,-2px)", pointerEvents: "none", zIndex: 5,
        opacity: cursor.visible ? 1 : 0,
        transition: "left 620ms cubic-bezier(0.16,1,0.3,1), top 620ms cubic-bezier(0.16,1,0.3,1), opacity 240ms ease",
      }}
    >
      <svg width="18" height="20" viewBox="0 0 18 20" fill="none">
        <path d="M1 1 L1 15 L5 11 L8 17 L10 16 L7 10 L13 10 Z" fill="var(--paper)" stroke="var(--ink-0)" strokeWidth="0.75" strokeLinejoin="round" />
      </svg>
    </div>
  );
}
