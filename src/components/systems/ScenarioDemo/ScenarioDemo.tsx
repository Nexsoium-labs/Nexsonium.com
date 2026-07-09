// src/components/systems/ScenarioDemo/ScenarioDemo.tsx
"use client";
import { useEffect, useReducer, useRef, useState } from "react";
import { usePrefersReducedMotion } from "@/lib/motion/reduced-motion";
import { scenarios, scenarioById } from "@/data/scenarios";
import { useScriptPlayer } from "@/lib/motion/use-script-player";
import type { ScenarioId, ScriptEvent } from "./types";
import { reducer, idleState, terminalState } from "./machine";
import { Stage } from "./Stage";

const EYEBROW = "LIVE · WATCH NX RUN";

export default function ScenarioDemo() {
  const reduced = usePrefersReducedMotion();

  const [scenarioId, setScenarioId] = useState<ScenarioId>("invoice");
  const scenario = scenarioById(scenarioId);

  const [state, dispatch] = useReducer(reducer, scenario, idleState);

  const rootRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [focused, setFocused] = useState(true);

  // In-view gate.
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry!.isIntersecting),
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Tab-focus gate.
  useEffect(() => {
    const onVis = () => setFocused(!document.hidden);
    const onBlur = () => setFocused(false);
    const onFocus = () => setFocused(true);
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("blur", onBlur);
    window.addEventListener("focus", onFocus);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("focus", onFocus);
    };
  }, []);

  // Auto-start on first view (live only). Also re-arms after SELECT (runId → 0).
  useEffect(() => {
    if (!reduced && inView && state.runId === 0) dispatch({ type: "START" });
  }, [reduced, inView, state.runId]);

  const active = inView && focused && state.phase !== "complete" && state.runId > 0;

  useScriptPlayer<ScriptEvent>({
    events: scenario.script,
    runId: state.runId,
    active: Boolean(active),
    onEvent: (event) => dispatch({ type: "EVENT", event }),
  });

  function onSelect(id: ScenarioId) {
    setScenarioId(id);
    dispatch({ type: "SELECT", scenario: scenarioById(id) }); // resets to idle; the effect re-starts it when in view
  }

  // Reduced motion: static terminal diagram with the full ledger visible; no player.
  if (reduced) {
    return (
      <div ref={rootRef} data-simulation="true">
        <Stage
          eyebrow={EYEBROW}
          scenarios={scenarios}
          scenario={scenario}
          state={terminalState(scenario)}
          onSelect={(id) => setScenarioId(id)}
          onApprove={() => {}}
        />
      </div>
    );
  }

  return (
    <div ref={rootRef} data-simulation="true">
      <Stage
        eyebrow={EYEBROW}
        scenarios={scenarios}
        scenario={scenario}
        state={state}
        onSelect={onSelect}
        onApprove={() => dispatch({ type: "APPROVE_GATE" })}
        onReplay={() => dispatch({ type: "REPLAY", scenario })}
      />
    </div>
  );
}
