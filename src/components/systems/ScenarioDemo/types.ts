// src/components/systems/ScenarioDemo/types.ts
export type ScenarioId = "invoice" | "priorauth" | "shipment";

export type Phase =
  | "idle" | "intake" | "planning" | "executing" | "gated" | "proving" | "complete";

export type LogTone = "system" | "agent" | "warn" | "gate" | "proof";

export interface LogLine {
  id: number;
  text: string;
  tone: LogTone;
}

export type StepStatus = "pending" | "running" | "retry" | "done";

export interface StepState {
  label: string;
  detail: string; // mono sub-label, e.g. "SAP S/4HANA · 2,341 records"
  status: StepStatus;
}

export interface GateInfo {
  label: string;     // e.g. "PAYMENT ABOVE THE $50K GATE"
  question: string;  // e.g. "Release to vendor?"
  approver: string;  // e.g. "E. VOSS · CFO"
}

export interface ReportMetric {
  value: string; // display string; every number here must be in the NUMBERS LEDGER
  label: string;
}

export interface ReportCard {
  headline: string;
  metrics: ReportMetric[];
  footnote: string; // mono
}

// The timeline. Log events carry {t, line, tone}; control events carry {t, kind, ...}.
// `t` is milliseconds from run start; the array MUST be ascending by t.
export type ScriptEvent =
  | { t: number; kind: "phase"; phase: Phase }
  | { t: number; kind: "log"; line: string; tone: LogTone }
  | { t: number; kind: "step"; index: number; status: StepStatus }
  | { t: number; kind: "cursor"; x: number; y: number; label?: string } // x/y = % of stage
  | { t: number; kind: "gate"; gate: GateInfo }
  | { t: number; kind: "approve" }
  | { t: number; kind: "report"; report: ReportCard };

export interface Scenario {
  id: ScenarioId;
  name: string;   // "Invoice reconciliation"
  system: string; // "SAP S/4HANA · Coupa"
  agent: string;  // "NX-114"
  blurb: string;
  steps: Array<{ label: string; detail: string }>;
  gate: GateInfo;
  report: ReportCard;
  script: ScriptEvent[];
  duration: number; // total ms (t of last event)
}
