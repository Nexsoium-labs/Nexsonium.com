// src/components/systems/ScenarioDemo/machine.ts
import type {
  Phase, LogLine, StepState, StepStatus, GateInfo, ReportCard, Scenario, ScriptEvent, ScenarioId,
} from "./types";

export interface CursorPos {
  x: number; // % of stage width
  y: number; // % of stage height
  visible: boolean;
  label?: string;
}

export interface State {
  phase: Phase;        // discriminant
  scenarioId: ScenarioId;
  log: LogLine[];
  steps: StepState[];
  activeStep: number;  // index of the running step, -1 when none
  retryUsed: boolean;
  cursor: CursorPos;
  gate: GateInfo | null;
  report: ReportCard | null;
  runId: number;       // 0 = not started; increments on START/REPLAY to (re)key the player
}

export type Action =
  | { type: "SELECT"; scenario: Scenario }
  | { type: "START" }
  | { type: "EVENT"; event: ScriptEvent }
  | { type: "APPROVE_GATE" }
  | { type: "REPLAY"; scenario: Scenario };

const MAX_LOG = 40;

export function idleState(scenario: Scenario): State {
  return {
    phase: "idle",
    scenarioId: scenario.id,
    log: [],
    steps: scenario.steps.map((s) => ({ label: s.label, detail: s.detail, status: "pending" as StepStatus })),
    activeStep: -1,
    retryUsed: false,
    cursor: { x: 50, y: 50, visible: false },
    gate: null,
    report: null,
    runId: 0,
  };
}

function freshRun(state: State): State {
  return {
    ...state,
    phase: "intake",
    log: [],
    steps: state.steps.map((s) => ({ ...s, status: "pending" as StepStatus })),
    activeStep: -1,
    retryUsed: false,
    cursor: { x: 50, y: 50, visible: false },
    gate: null,
    report: null,
    runId: state.runId + 1,
  };
}

function applyEvent(state: State, ev: ScriptEvent): State {
  switch (ev.kind) {
    case "phase":
      return { ...state, phase: ev.phase };
    case "log": {
      const nextId = (state.log[state.log.length - 1]?.id ?? 0) + 1;
      const log = [...state.log, { id: nextId, text: ev.line, tone: ev.tone }].slice(-MAX_LOG);
      return { ...state, log };
    }
    case "step": {
      const steps = state.steps.map((s, i) => (i === ev.index ? { ...s, status: ev.status } : s));
      let activeStep = state.activeStep;
      let retryUsed = state.retryUsed;
      if (ev.status === "running" || ev.status === "retry") activeStep = ev.index;
      if (ev.status === "retry") retryUsed = true;
      if (ev.status === "done" && state.activeStep === ev.index) activeStep = -1;
      return { ...state, steps, activeStep, retryUsed };
    }
    case "cursor":
      return { ...state, cursor: { x: ev.x, y: ev.y, visible: true, label: ev.label } };
    case "gate":
      return { ...state, phase: "gated", gate: ev.gate };
    case "approve":
      return state.phase === "gated"
        ? { ...state, phase: "proving", cursor: { ...state.cursor, visible: false } }
        : state;
    case "report":
      return { ...state, report: ev.report };
    default:
      return state;
  }
}

export function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "SELECT":
      return idleState(action.scenario);
    case "START":
      return freshRun(state);
    case "REPLAY":
      return freshRun(idleState(action.scenario));
    case "APPROVE_GATE":
      return state.phase === "gated"
        ? { ...state, phase: "proving", cursor: { ...state.cursor, visible: false } }
        : state;
    case "EVENT":
      return applyEvent(state, action.event);
    default:
      return state;
  }
}

// Fold the entire script to its terminal frame — used for the reduced-motion static state.
export function terminalState(scenario: Scenario): State {
  let s: State = freshRun(idleState(scenario));
  for (const ev of scenario.script) s = applyEvent(s, ev);
  if (s.phase === "gated") s = { ...s, phase: "complete" };
  return s;
}

export const PHASE_ORDER: Phase[] = ["intake", "planning", "executing", "gated", "proving", "complete"];
export const PHASE_LABEL: Record<Phase, string> = {
  idle: "IDLE",
  intake: "INTAKE",
  planning: "PLAN",
  executing: "EXECUTE",
  gated: "GATE",
  proving: "PROVE",
  complete: "DONE",
};
