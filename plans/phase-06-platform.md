# Phase 06 — Platform page + ScenarioDemo state machine

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:subagent-driven-development` or `superpowers:executing-plans`.

Labour: **Opus 4.8** for the ScenarioDemo system (Tasks 2–6); **Sonnet 5** for the port (Tasks 1, 7, 8). Boss reviews every diff and makes the commit (Task 10). Consult `ui-ux-pro-max` + `framer-motion` before any motion/visual task (Rule 1). Use `minimal-diff-editor` only for fix passes on already-built files.

---

## Goal

Port the locked `export/Nexsonium - Product.html` into a componentized, animated **`/platform`** route that **exceeds** the static export while staying **calmer than Home** (precision over spectacle), and build the phase's deal-closer: a self-contained, dynamically-imported **ScenarioDemo** state machine that plays a scripted-but-genuinely-live-feeling agent run end-to-end (intake → plan → execute → gate → prove → complete → replay), including a scripted RETRY beat and a single aurum gate-approval moment.

**Exit criteria:** `next build` green; `/platform` matches the export (type scale, rhythm, hairlines, aurum-once-per-viewport, copy verbatim) at 1440px and 375px; ScenarioDemo plays end-to-end including the retry beat and replay; signal-green appears ONLY on the running-row marker and aurum ONLY on the gate approval; reduced-motion renders the completed diagram statically with the full ledger visible.

### Design mandate — interior page is CALMER than Home (state this to every worker)

- **No** `ParticleField`, **no** WebGL `InkFluidLayer`. The only living background is a single cool `AtmosphereGlow` radial (per the master plan's "interior pages: AtmosphereGlow gradient drift only"). Warm/aurum glow is NOT used on this page except the `--aurum-glow` behind an eyebrow index if desired.
- Motion is restrained: scroll-reveals (opacity + 24px translateY, 800ms), line-draw schematics (FM `pathLength` on viewport-enter), gentle hover micro-interactions. No pinning, no parallax spectacle.
- **Aurum discipline:** at most one aurum element per viewport — the eyebrow index number (`01`, `02`, …) OR, inside the ScenarioDemo viewport, the gate approval. Never both in one viewport. Aurum is content, never chrome (the pillar sub-nav uses hairline, not aurum).
- **Signal green discipline:** signal (`#46C288`) appears ONLY on the ScenarioDemo running-row marker + its single active thread + traveling dot. Not on the architecture schematic, not on the report card, not on eyebrows.

---

## Architecture

Page is reorganized around **five pillars** (an intentional, stated enhancement over the export's looser section order; each pillar section carries copy **verbatim** from `design/copy.md`). Section order top→bottom, with the sticky pillar sub-nav mapping 1:1 to the five section ids:

| Order | Section | Pillar sub-nav label / id | Copy source | Eyebrow |
|---|---|---|---|---|
| 1 | `PlatformHeader` — "plan to *proof*" | (page top; not a sub-nav target) | copy §2 H1+sub | `01 — THE PLATFORM` |
| 2 | sticky `PillarNav` (scroll-spy) | AGENTS · ORCHESTRATION · VERIFICATION · INTEGRATIONS · SECURITY | — | — |
| 3 | `CapabilityCards` (4 cards + DrawSVG schematics) | AGENTS · `#agents` | copy §2 capabilities | `02 — CAPABILITIES` |
| 4 | `AnatomyStrip` (Intake/Plan/Execute/Prove) | ORCHESTRATION · `#orchestration` | copy §2 anatomy | `HOW A TASK RUNS · END TO END` (un-numbered mono) |
| 5 | `ArchitectureDiagram` + `ScenarioDemo` | VERIFICATION · `#verification` | schematic labels + scenarios data | `03 — VERIFICATION` |
| 6 | `IntegrationsGrid` (24 marks + search + empty state) | INTEGRATIONS · `#integrations` | copy §2 cap-4 + §10 empty state | `04 — INTEGRATIONS` |
| 7 | `SecurityPillar` (teaser → /security) | SECURITY · `#security` | copy §8 H1+sub | `05 — SECURITY` |
| 8 | `DemoPanel` (CTA → /demo) | (page bottom) | copy §2 demo panel + §7 | — |

**ScenarioDemo** is a `next/dynamic({ ssr: false })` client system mounted inside `#verification`. It is IO-gated (the rAF script player only runs while in view and the tab is focused). Reduced-motion short-circuits to a static terminal diagram.

**File tree added this phase** (all new; nothing outside these paths is touched):

```
src/
├─ app/platform/page.tsx                              # server component, assembles sections + dynamic ScenarioDemo
├─ data/
│  ├─ platform.ts                                     # pillars, anatomy, capabilities, integrations, security, demo copy (verbatim)
│  └─ scenarios.ts                                    # 3 scripted scenarios (ledger figures VERBATIM)
├─ lib/motion/use-script-player.ts                    # rAF clock over a typed timeline; pauses off-screen/blurred
├─ components/sections/platform/
│  ├─ PlatformHeader.tsx
│  ├─ PillarNav.tsx                                   # sticky scroll-spy sub-nav
│  ├─ CapabilityCards.tsx
│  ├─ CapabilitySchematic.tsx                         # 4 patent-drawing SVGs, line-draw on scroll
│  ├─ AnatomyStrip.tsx
│  ├─ ArchitectureDiagram.tsx                         # animated line-draw architecture SVG
│  ├─ IntegrationsGrid.tsx                            # client (search state)
│  ├─ SecurityPillar.tsx
│  └─ DemoPanel.tsx
└─ components/systems/ScenarioDemo/
   ├─ index.tsx                                       # 'use client' dynamic wrapper (ssr:false + skeleton)
   ├─ ScenarioDemo.tsx                                # main: reducer, IO, focus, reduced-motion branch
   ├─ Stage.tsx                                       # shared presentational layout (live + reduced)
   ├─ machine.ts                                      # reducer + idle/start/terminal state helpers
   ├─ types.ts                                        # State/Action/ScriptEvent/Scenario types
   ├─ ScenarioPicker.tsx
   ├─ ProgressRail.tsx
   ├─ StepGraph.tsx                                   # signal-green threads (dashoffset draw + offset-path dot)
   ├─ StreamLog.tsx
   ├─ GateCard.tsx                                    # the one aurum moment
   ├─ ReportCard.tsx
   └─ DemoCursor.tsx                                  # scripted fake cursor overlay
```

## Tech Stack

Next.js 15 App Router · TypeScript strict · Tailwind v4 · `motion` (Framer Motion v11+, import from `motion/react`). No new dependencies.

### Assumptions — the contract with phases 00–02 / 01 (verify these exist before starting; if a name differs, find/replace)

1. **Design tokens exposed as CSS custom properties on `:root`** with these exact names (phase-01 `@theme` + `:root` aliases). All phase-06 code references `var(--<token>)`:
   `--ink-0 #070709`, `--ink-1 #0C0C10`, `--ink-2 #131318`, `--hairline rgba(232,226,214,0.08)`, `--hairline-strong rgba(232,226,214,0.14)`, `--paper #E9E4D8`, `--paper-dim #8D8A80`, `--paper-faint #56544D`, `--ink-on-paper #0C0C10`, `--aurum #C9A961`, `--aurum-deep #9C7C3C`, `--aurum-glow rgba(201,169,97,0.10)`, `--signal #46C288`, `--font-serif`, `--font-sans`, `--font-mono`.
2. **`AtmosphereGlow`** component at `@/components/chrome/AtmosphereGlow` (phase-01 Task 14) accepting `{ variant?: 'cool' | 'warm'; drift?: boolean; className?: string }` — prop is `variant`, NOT `tone`; default variant is `warm`, so this page passes `variant="cool"`. Calm gradient-drift radial, static frame on reduced-motion.
3. **App layout** (`src/app/layout.tsx`) already wraps pages in Nav + Footer chrome and a root `<MotionConfig reducedMotion="user">` (phase-02). This page renders sections only.
4. `motion/react` exports `motion` and `useReducedMotion`. Package `motion` is installed (phase-01).
5. Every rendered number on this page comes from `design/copy.md` §NUMBERS LEDGER or the §1 ticker samples (canonical copy). See the ledger-reconciliation table in Task 9 — `check-content.mjs` (phase-10) must whitelist the scenario figures listed there.

> **Two export-only H2 strings** appear on the Product page but are NOT in `copy.md`: the Capabilities H2 "Built for the work that can’t go wrong." and the Integrations H2 "It already speaks to your stack." They are part of the locked export design, so they are rendered here verbatim and marked `// v1.2-addendum-pending` in `platform.ts`. **Open question for the boss:** register both strings in the `copy.md` v1.2 addendum (§2 Platform headings) so `check-content.mjs` passes at phase-10, OR omit them. Do not silently invent other copy.

---

## Task 1 — `src/data/platform.ts` (Sonnet)

All strings **verbatim** from `design/copy.md` (curly quotes, en/em dashes preserved). Connector metadata is placeholder integration data (no numbers) flagged for boss review.

- [ ] Create `src/data/platform.ts`:

```ts
// src/data/platform.ts
// Copy is verbatim from design/copy.md v1.1. Curly quotes/dashes are intentional — do not "fix".

export interface Pillar {
  id: "agents" | "orchestration" | "verification" | "integrations" | "security";
  label: string;
}

export const PILLARS: Pillar[] = [
  { id: "agents", label: "AGENTS" },
  { id: "orchestration", label: "ORCHESTRATION" },
  { id: "verification", label: "VERIFICATION" },
  { id: "integrations", label: "INTEGRATIONS" },
  { id: "security", label: "SECURITY" },
];

export const HEADER = {
  eyebrowIndex: "01",
  eyebrowLabel: "THE PLATFORM",
  // H1 renders "One platform, from plan to <em>proof</em>." — copy §2
  h1Lead: "One platform, from plan to ",
  h1Accent: "proof",
  h1Tail: ".",
  sub: "Nexsonium is a single control plane for autonomous operations — the same agents plan, reason, act, and produce audit-ready evidence across every system you run.",
} as const;

export interface AnatomyStep {
  n: string;
  title: string;
  body: string;
}

export const ANATOMY = {
  eyebrow: "HOW A TASK RUNS · END TO END",
  steps: [
    { n: "01", title: "Intake", body: "A request enters — from a queue, an API, or a person. Nx confirms scope and policy before touching anything." },
    { n: "02", title: "Plan", body: "The task decomposes into a readable, ordered plan — every step named, every dependency explicit." },
    { n: "03", title: "Execute", body: "Agents act across your systems, pausing at the approval gates you set. Nothing runs unseen." },
    { n: "04", title: "Prove", body: "Every action lands in a replayable ledger. Evidence exports for auditors in one click." },
  ] satisfies AnatomyStep[],
} as const;

export type SchematicKind = "reasoning" | "gates" | "ledger" | "connectors";

export interface Capability {
  index: string;
  title: string;
  body: string;
  meta: [string, string];
  schematic: SchematicKind;
}

export const CAPABILITIES = {
  eyebrowIndex: "02",
  eyebrowLabel: "CAPABILITIES",
  h2: "Built for the work that can’t go wrong.", // v1.2-addendum-pending (export-only, not in copy.md)
  cards: [
    {
      index: "01",
      title: "Grounded reasoning",
      body: "Every action is justified against your policies, data, and precedent before it runs. Nx never acts on a hunch — it acts on a citation you can open.",
      meta: ["CITATION PER STEP", "POLICY-BOUND"],
      schematic: "reasoning",
    },
    {
      index: "02",
      title: "Approval gates",
      body: "Set human checkpoints anywhere in a plan. High-stakes steps wait for a named approver; routine steps flow through. You decide where the line sits.",
      meta: ["ROLE-BASED", "PER-STEP RULES"],
      schematic: "gates",
    },
    {
      index: "03",
      title: "Replayable ledger",
      body: "Every decision, input, and output is recorded to the token. Replay any run months later and see exactly why each step happened.",
      meta: ["IMMUTABLE", "ONE-CLICK EXPORT"],
      schematic: "ledger",
    },
    {
      index: "04",
      title: "200+ connectors",
      body: "Native, maintained integrations across ERP, CRM, EHR, ITSM, and data platforms — no brittle scripts, no scraping. New connectors ship weekly.",
      meta: ["NATIVE APIS", "WEEKLY RELEASES"],
      schematic: "connectors",
    },
  ] satisfies Capability[],
} as const;

export const VERIFICATION = {
  eyebrowIndex: "03",
  eyebrowLabel: "VERIFICATION",
  // Architecture diagram node labels (schematic captions, not headline copy)
  arch: {
    nodes: ["INTAKE", "PLAN", "EXECUTE", "GATE", "PROVE"],
    caption: "One control plane. Every step named before it runs, gated where you demand it, recorded to the token after.",
  },
  demoEyebrow: "LIVE · WATCH NX RUN",
} as const;

export interface Connector {
  name: string;
  does: string; // "what agents do here" — hover line, number-free
}

// PLACEHOLDER connector metadata — boss to confirm names/lines. 24 marks, no numbers.
export const INTEGRATIONS = {
  eyebrowIndex: "04",
  eyebrowLabel: "INTEGRATIONS",
  h2: "It already speaks to your stack.", // v1.2-addendum-pending (export-only, not in copy.md)
  searchPlaceholder: "Search 200+ connectors…",
  count: "SHOWING 24 OF 214 CONNECTORS", // 24 + 214 both in NUMBERS LEDGER
  emptyTitle: "No connector by that name — yet.",
  emptyBody: "We ship new connectors weekly. Tell us what you run and we’ll prioritize it.",
  emptyCta: "REQUEST A CONNECTOR →",
  connectors: [
    { name: "SAP S/4HANA", does: "Reconcile invoices, post entries" },
    { name: "Oracle ERP", does: "Match POs to receipts" },
    { name: "Coupa", does: "Route approvals, capture spend" },
    { name: "NetSuite", does: "Close the books, tie out ledgers" },
    { name: "Workday", does: "Verify credentials, sync roles" },
    { name: "BlackLine", does: "Automate account reconciliation" },
    { name: "Salesforce", does: "Read accounts, log outcomes" },
    { name: "Microsoft Dynamics", does: "Sync records, trigger actions" },
    { name: "HubSpot", does: "Enrich contacts, route intake" },
    { name: "Epic", does: "Read charts, draft prior-auth" },
    { name: "Oracle Health", does: "Assemble clinical evidence" },
    { name: "Veradigm", does: "Check payer policy" },
    { name: "Oracle TMS", does: "Detect exceptions, rebook freight" },
    { name: "Blue Yonder", does: "Sequence shipments to SLA" },
    { name: "project44", does: "Track shipments in real time" },
    { name: "SAP TM", does: "Price recovery options" },
    { name: "Guidewire", does: "Triage claims, verify coverage" },
    { name: "Duck Creek", does: "Process endorsements, renewals" },
    { name: "IBM Maximo", does: "Plan maintenance, sequence work" },
    { name: "SAP PM", does: "Assemble field tickets" },
    { name: "ServiceNow", does: "Open, route, and close tickets" },
    { name: "Snowflake", does: "Query source data with lineage" },
    { name: "Databricks", does: "Ground reasoning on your data" },
    { name: "Jira", does: "File issues, update status" },
  ] satisfies Connector[],
} as const;

export const SECURITY_PILLAR = {
  eyebrowIndex: "05",
  eyebrowLabel: "SECURITY",
  h1: "Trust is an evidence problem.",
  sub: "We don’t ask you to trust agents. We give you the ledger that makes trust unnecessary.",
  link: "Read the security whitepaper →",
  href: "/security",
} as const;

export const DEMO_PANEL = {
  h2: "Bring one workflow. We’ll run it live.",
  body: "Thirty minutes, your systems, a real task. You’ll watch Nx plan it, execute it, and hand you the evidence trail.",
  cta: "REQUEST A DEMO",
  href: "/demo",
} as const;
```

- [ ] `npx tsc --noEmit` clean for this file.

---

## Task 2 — ScenarioDemo types + machine (Opus)

### `src/components/systems/ScenarioDemo/types.ts`

```ts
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
```

### `src/components/systems/ScenarioDemo/machine.ts`

A phase-tagged reducer. `Action` and `ScriptEvent` are discriminated unions; `state.phase` is the discriminant components switch on. Reducers return via spreads (no fresh literals) so no excess-property friction.

```ts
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
```

- [ ] `npx tsc --noEmit` clean.

---

## Task 3 — `src/lib/motion/use-script-player.ts` (Opus)

rAF clock over the typed timeline. Pauses when `active` goes false (off-screen or blurred) and resumes without skipping (accumulated pause offset). Restarts when `runId` changes.

```ts
// src/lib/motion/use-script-player.ts
"use client";
import { useEffect, useRef } from "react";

export interface UseScriptPlayerOptions<E extends { t: number }> {
  events: E[];          // ascending by t
  runId: number;        // 0 = not started; change to (re)start
  active: boolean;      // false pauses (off-screen / tab blurred / reduced-motion)
  onEvent: (event: E) => void;
  onDone?: () => void;
}

/** A single-timeline rAF scheduler. Fires each event once its `t` (ms from start) is reached. */
export function useScriptPlayer<E extends { t: number }>(opts: UseScriptPlayerOptions<E>): void {
  const { events, runId, active, onEvent, onDone } = opts;

  const idxRef = useRef(0);
  const startRef = useRef<number | null>(null);
  const pausedAtRef = useRef<number | null>(null);
  const pauseOffsetRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  const onEventRef = useRef(onEvent);
  const onDoneRef = useRef(onDone);
  onEventRef.current = onEvent;
  onDoneRef.current = onDone;

  // Reset the clock whenever the run (or the timeline) changes.
  useEffect(() => {
    idxRef.current = 0;
    startRef.current = null;
    pausedAtRef.current = null;
    pauseOffsetRef.current = 0;
  }, [runId, events]);

  useEffect(() => {
    if (runId === 0) return; // not started

    if (!active) {
      // Pausing: stamp the pause start and cancel the frame loop.
      if (startRef.current !== null && pausedAtRef.current === null) {
        pausedAtRef.current = performance.now();
      }
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      return;
    }

    // Starting or resuming.
    if (startRef.current === null) {
      startRef.current = performance.now();
    } else if (pausedAtRef.current !== null) {
      pauseOffsetRef.current += performance.now() - pausedAtRef.current;
      pausedAtRef.current = null;
    }

    const tick = () => {
      if (startRef.current === null) return;
      const elapsed = performance.now() - startRef.current - pauseOffsetRef.current;
      while (idxRef.current < events.length && events[idxRef.current].t <= elapsed) {
        onEventRef.current(events[idxRef.current]);
        idxRef.current += 1;
      }
      if (idxRef.current >= events.length) {
        rafRef.current = null;
        onDoneRef.current?.();
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    };
  }, [runId, active, events]);
}
```

- [ ] `npx tsc --noEmit` clean.

---

## Task 4 — `src/data/scenarios.ts` (Opus)

Three scenarios, each mapped to a case study so **every number is verbatim from the NUMBERS LEDGER / §1 ticker samples** (Task 9 reconciliation table). Scripts are engineered to feel live: variable inter-event gaps, a scripted RETRY on the match/price step, a cursor move to the gate, and a gate approval by a named approver.

> Scenario selection note: the contract offered "Invoice reconciliation / Customer onboarding / Incident triage — or exact copy.md names." Customer-onboarding and incident-triage have **no ledger figures**, and the standing rule is "Scenario numbers reuse case-study/ledger figures VERBATIM." So the three chosen scenarios are the three ledger-backed case studies — which also map 1:1 to the three §1 ticker sample events (NX-114 / NX-067 / NX-231). Flag in the summary.

```ts
// src/data/scenarios.ts
import type { Scenario, ScriptEvent } from "@/components/systems/ScenarioDemo/types";

// ---- Scenario 1 — Invoice reconciliation (Castellan Energy · Finance) ----
const invoiceScript: ScriptEvent[] = [
  { t: 0, kind: "phase", phase: "intake" },
  { t: 220, kind: "log", line: "INTAKE · Castellan Energy · invoice-to-pay", tone: "system" },
  { t: 1100, kind: "log", line: "scope confirmed · SAP S/4HANA · Coupa", tone: "system" },
  { t: 1850, kind: "phase", phase: "planning" },
  { t: 2050, kind: "log", line: "PLAN · decomposing task", tone: "system" },
  { t: 2650, kind: "log", line: "5 steps · 0 unresolved dependencies", tone: "agent" },
  { t: 3200, kind: "phase", phase: "executing" },
  { t: 3350, kind: "step", index: 0, status: "running" },
  { t: 3550, kind: "log", line: "NX-114 · pulling open invoices", tone: "agent" },
  { t: 4300, kind: "log", line: "2,341 records · SAP S/4HANA", tone: "agent" },
  { t: 4850, kind: "step", index: 0, status: "done" },
  { t: 4900, kind: "log", line: "pulled 2,341 invoices", tone: "proof" },
  { t: 5150, kind: "step", index: 1, status: "running" },
  { t: 5300, kind: "log", line: "NX-114 · matching PO ↔ receipt ↔ invoice", tone: "agent" },
  { t: 6450, kind: "step", index: 1, status: "retry" },
  { t: 6500, kind: "log", line: "connector timeout · SAP S/4HANA · retrying", tone: "warn" },
  { t: 7500, kind: "log", line: "reconnecting · attempt 2", tone: "warn" },
  { t: 8150, kind: "step", index: 1, status: "running" },
  { t: 8250, kind: "log", line: "reconnected · resuming match", tone: "agent" },
  { t: 9050, kind: "step", index: 1, status: "done" },
  { t: 9100, kind: "log", line: "matched · 99.7% straight-through", tone: "proof" },
  { t: 9350, kind: "step", index: 2, status: "running" },
  { t: 9500, kind: "log", line: "assembling exceptions above tolerance", tone: "agent" },
  { t: 10350, kind: "step", index: 2, status: "done" },
  { t: 10400, kind: "log", line: "exceptions assembled · full context attached", tone: "proof" },
  { t: 10650, kind: "step", index: 3, status: "running" },
  { t: 10800, kind: "log", line: "payment above $50K gate detected", tone: "agent" },
  { t: 11300, kind: "gate", gate: { label: "PAYMENT ABOVE THE $50K GATE", question: "Release to vendor?", approver: "E. VOSS · CFO" } },
  { t: 11500, kind: "cursor", x: 71, y: 58, label: "approve" },
  { t: 12700, kind: "approve" },
  { t: 12850, kind: "log", line: "GATE · approved · E. VOSS · CFO", tone: "gate" },
  { t: 13000, kind: "step", index: 3, status: "done" },
  { t: 13150, kind: "step", index: 4, status: "running" },
  { t: 13300, kind: "log", line: "posting to evidence ledger", tone: "agent" },
  { t: 14200, kind: "log", line: "2,341 entries · hash-chained", tone: "proof" },
  { t: 14700, kind: "step", index: 4, status: "done" },
  { t: 15000, kind: "report", report: {
      headline: "Ledger sealed.",
      metrics: [
        { value: "2,341", label: "INVOICES RECONCILED" },
        { value: "99.7%", label: "STRAIGHT-THROUGH" },
        { value: "0", label: "AUDIT EXCEPTIONS" },
        { value: "3.1s", label: "MEDIAN / INVOICE" },
      ],
      footnote: "HASH-CHAINED · ONE-CLICK EXPORT",
    } },
  { t: 15250, kind: "phase", phase: "complete" },
];

export const invoiceScenario: Scenario = {
  id: "invoice",
  name: "Invoice reconciliation",
  system: "SAP S/4HANA · Coupa",
  agent: "NX-114",
  blurb: "Three-way match, gate the exceptions, seal the ledger.",
  steps: [
    { label: "Pull open invoices", detail: "SAP S/4HANA · 2,341 records" },
    { label: "Three-way match", detail: "PO · receipt · invoice" },
    { label: "Assemble exceptions", detail: "variance > tolerance" },
    { label: "Route to approver", detail: "payment > $50K" },
    { label: "Post to ledger", detail: "hash-chained" },
  ],
  gate: { label: "PAYMENT ABOVE THE $50K GATE", question: "Release to vendor?", approver: "E. VOSS · CFO" },
  report: {
    headline: "Ledger sealed.",
    metrics: [
      { value: "2,341", label: "INVOICES RECONCILED" },
      { value: "99.7%", label: "STRAIGHT-THROUGH" },
      { value: "0", label: "AUDIT EXCEPTIONS" },
      { value: "3.1s", label: "MEDIAN / INVOICE" },
    ],
    footnote: "HASH-CHAINED · ONE-CLICK EXPORT",
  },
  script: invoiceScript,
  duration: 15250,
};

// ---- Scenario 2 — Prior-auth triage (Marren Health · Healthcare) ----
const priorauthScript: ScriptEvent[] = [
  { t: 0, kind: "phase", phase: "intake" },
  { t: 240, kind: "log", line: "INTAKE · Marren Health · prior authorization", tone: "system" },
  { t: 1150, kind: "log", line: "scope confirmed · Epic · payer portals", tone: "system" },
  { t: 1900, kind: "phase", phase: "planning" },
  { t: 2100, kind: "log", line: "PLAN · decomposing task", tone: "system" },
  { t: 2700, kind: "log", line: "5 steps · clinician gate required", tone: "agent" },
  { t: 3250, kind: "phase", phase: "executing" },
  { t: 3400, kind: "step", index: 0, status: "running" },
  { t: 3600, kind: "log", line: "NX-067 · reading request vs payer policy", tone: "agent" },
  { t: 4400, kind: "log", line: "6,800 in queue · Epic", tone: "agent" },
  { t: 4950, kind: "step", index: 0, status: "done" },
  { t: 5000, kind: "log", line: "policy matched · citation attached", tone: "proof" },
  { t: 5250, kind: "step", index: 1, status: "running" },
  { t: 5400, kind: "log", line: "NX-067 · assembling clinical evidence", tone: "agent" },
  { t: 6550, kind: "step", index: 1, status: "retry" },
  { t: 6600, kind: "log", line: "payer portal rate-limited · retrying", tone: "warn" },
  { t: 7650, kind: "log", line: "backing off · attempt 2", tone: "warn" },
  { t: 8300, kind: "step", index: 1, status: "running" },
  { t: 8400, kind: "log", line: "portal responsive · resuming pull", tone: "agent" },
  { t: 9150, kind: "step", index: 1, status: "done" },
  { t: 9200, kind: "log", line: "evidence packet complete", tone: "proof" },
  { t: 9450, kind: "step", index: 2, status: "running" },
  { t: 9600, kind: "log", line: "drafting determination", tone: "agent" },
  { t: 10450, kind: "step", index: 2, status: "done" },
  { t: 10500, kind: "log", line: "determination drafted · policy-cited", tone: "proof" },
  { t: 10750, kind: "step", index: 3, status: "running" },
  { t: 10900, kind: "log", line: "clinical judgment · gating to clinician", tone: "agent" },
  { t: 11400, kind: "gate", gate: { label: "CLINICAL DETERMINATION", question: "Approve determination?", approver: "DR. A. OKAFOR · CMIO" } },
  { t: 11600, kind: "cursor", x: 71, y: 58, label: "approve" },
  { t: 12800, kind: "approve" },
  { t: 12950, kind: "log", line: "GATE · approved · DR. A. OKAFOR · CMIO", tone: "gate" },
  { t: 13100, kind: "step", index: 3, status: "done" },
  { t: 13250, kind: "step", index: 4, status: "running" },
  { t: 13400, kind: "log", line: "submitting to payer · complete packet", tone: "agent" },
  { t: 14300, kind: "log", line: "submitted · 4.2s", tone: "proof" },
  { t: 14800, kind: "step", index: 4, status: "done" },
  { t: 15100, kind: "report", report: {
      headline: "Queue cleared.",
      metrics: [
        { value: "3 days → 4 hrs", label: "TURNAROUND" },
        { value: "34%", label: "PRIOR DENIALS REVERSED" },
        { value: "61%", label: "FEWER PAYER KICKBACKS" },
        { value: "4.2s", label: "MEDIAN / REQUEST" },
      ],
      footnote: "PAYER-POLICY CITATION · ONE-CLICK EXPORT",
    } },
  { t: 15350, kind: "phase", phase: "complete" },
];

export const priorauthScenario: Scenario = {
  id: "priorauth",
  name: "Prior-auth triage",
  system: "Epic · payer portals",
  agent: "NX-067",
  blurb: "Read the policy, assemble the evidence, gate the clinical call.",
  steps: [
    { label: "Read vs payer policy", detail: "Epic · 6,800 in queue" },
    { label: "Assemble clinical evidence", detail: "from Epic" },
    { label: "Draft determination", detail: "with policy citation" },
    { label: "Clinician gate", detail: "clinical judgment" },
    { label: "Submit to payer", detail: "complete packet" },
  ],
  gate: { label: "CLINICAL DETERMINATION", question: "Approve determination?", approver: "DR. A. OKAFOR · CMIO" },
  report: {
    headline: "Queue cleared.",
    metrics: [
      { value: "3 days → 4 hrs", label: "TURNAROUND" },
      { value: "34%", label: "PRIOR DENIALS REVERSED" },
      { value: "61%", label: "FEWER PAYER KICKBACKS" },
      { value: "4.2s", label: "MEDIAN / REQUEST" },
    ],
    footnote: "PAYER-POLICY CITATION · ONE-CLICK EXPORT",
  },
  script: priorauthScript,
  duration: 15350,
};

// ---- Scenario 3 — Shipment exception (Arclight Logistics · Supply chain) ----
const shipmentScript: ScriptEvent[] = [
  { t: 0, kind: "phase", phase: "intake" },
  { t: 210, kind: "log", line: "INTAKE · Arclight Logistics · exception", tone: "system" },
  { t: 1080, kind: "log", line: "scope confirmed · Oracle TMS · carriers", tone: "system" },
  { t: 1820, kind: "phase", phase: "planning" },
  { t: 2020, kind: "log", line: "PLAN · decomposing task", tone: "system" },
  { t: 2600, kind: "log", line: "5 steps · threshold gate armed", tone: "agent" },
  { t: 3150, kind: "phase", phase: "executing" },
  { t: 3300, kind: "step", index: 0, status: "running" },
  { t: 3500, kind: "log", line: "NX-231 · scanning active shipments", tone: "agent" },
  { t: 4250, kind: "log", line: "2,100/day · Oracle TMS", tone: "agent" },
  { t: 4800, kind: "step", index: 0, status: "done" },
  { t: 4850, kind: "log", line: "exception detected · customs hold", tone: "proof" },
  { t: 5100, kind: "step", index: 1, status: "running" },
  { t: 5250, kind: "log", line: "NX-231 · pricing recovery options", tone: "agent" },
  { t: 6400, kind: "step", index: 1, status: "retry" },
  { t: 6450, kind: "log", line: "carrier API timeout · retrying", tone: "warn" },
  { t: 7450, kind: "log", line: "re-requesting rates · attempt 2", tone: "warn" },
  { t: 8100, kind: "step", index: 1, status: "running" },
  { t: 8200, kind: "log", line: "rates returned · resuming", tone: "agent" },
  { t: 9000, kind: "step", index: 1, status: "done" },
  { t: 9050, kind: "log", line: "priced vs contract + SLA", tone: "proof" },
  { t: 9300, kind: "step", index: 2, status: "running" },
  { t: 9450, kind: "log", line: "selecting lowest-cost route within SLA", tone: "agent" },
  { t: 10300, kind: "step", index: 2, status: "done" },
  { t: 10350, kind: "log", line: "rebooking selected", tone: "proof" },
  { t: 10600, kind: "step", index: 3, status: "running" },
  { t: 10750, kind: "log", line: "cost above commitment threshold", tone: "agent" },
  { t: 11250, kind: "gate", gate: { label: "REBOOK ABOVE COMMITMENT THRESHOLD", question: "Approve rebooking?", approver: "M. THORNE · COO" } },
  { t: 11450, kind: "cursor", x: 71, y: 58, label: "approve" },
  { t: 12650, kind: "approve" },
  { t: 12800, kind: "log", line: "GATE · approved · M. THORNE · COO", tone: "gate" },
  { t: 12950, kind: "step", index: 3, status: "done" },
  { t: 13100, kind: "step", index: 4, status: "running" },
  { t: 13250, kind: "log", line: "executing rebooking · carrier confirm", tone: "agent" },
  { t: 14150, kind: "log", line: "confirmed · 22 min end to end", tone: "proof" },
  { t: 14650, kind: "step", index: 4, status: "done" },
  { t: 14950, kind: "report", report: {
      headline: "Shipment recovered.",
      metrics: [
        { value: "6.5 hrs → 22 min", label: "RESOLUTION" },
        { value: "81%", label: "ZERO-TOUCH RATE" },
        { value: "2.4%", label: "FREIGHT RECOVERED" },
        { value: "2,100", label: "SHIPMENTS / DAY" },
      ],
      footnote: "CONTRACT-CHECKED · ONE-CLICK EXPORT",
    } },
  { t: 15200, kind: "phase", phase: "complete" },
];

export const shipmentScenario: Scenario = {
  id: "shipment",
  name: "Shipment exception",
  system: "Oracle TMS · carriers",
  agent: "NX-231",
  blurb: "Detect, price, gate the cost, execute the rebooking.",
  steps: [
    { label: "Detect exception", detail: "Oracle TMS · 2,100/day" },
    { label: "Price recovery options", detail: "vs contract + SLA" },
    { label: "Select rebooking", detail: "lowest cost within SLA" },
    { label: "Cost-threshold gate", detail: "above commitment" },
    { label: "Execute rebooking", detail: "carrier confirmed" },
  ],
  gate: { label: "REBOOK ABOVE COMMITMENT THRESHOLD", question: "Approve rebooking?", approver: "M. THORNE · COO" },
  report: {
    headline: "Shipment recovered.",
    metrics: [
      { value: "6.5 hrs → 22 min", label: "RESOLUTION" },
      { value: "81%", label: "ZERO-TOUCH RATE" },
      { value: "2.4%", label: "FREIGHT RECOVERED" },
      { value: "2,100", label: "SHIPMENTS / DAY" },
    ],
    footnote: "CONTRACT-CHECKED · ONE-CLICK EXPORT",
  },
  script: shipmentScript,
  duration: 15200,
};

export const scenarios: Scenario[] = [invoiceScenario, priorauthScenario, shipmentScenario];

export function scenarioById(id: Scenario["id"]): Scenario {
  return scenarios.find((s) => s.id === id) ?? invoiceScenario;
}
```

- [ ] `npx tsc --noEmit` clean. Verify each script is strictly ascending by `t` (a quick eyeball; the player assumes it).

---

## Task 5 — ScenarioDemo visual sub-components (Opus)

### `src/components/systems/ScenarioDemo/StreamLog.tsx`

```tsx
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
```

### `src/components/systems/ScenarioDemo/StepGraph.tsx`

Signal-green appears ONLY here, on the single running-row marker + the one active thread (dashoffset draw + traveling dot via `offset-path`). Done rows are paper; pending rows hairline.

```tsx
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
```

### `src/components/systems/ScenarioDemo/GateCard.tsx`

The ONE aurum moment. Border and the Approve button use aurum; nothing else on the page in this viewport does.

```tsx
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
```

### `src/components/systems/ScenarioDemo/ReportCard.tsx`

Monochrome payoff (no signal, no aurum). Numbers rendered statically (all ledger-sourced).

```tsx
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
```

### `src/components/systems/ScenarioDemo/ProgressRail.tsx`

```tsx
// src/components/systems/ScenarioDemo/ProgressRail.tsx
"use client";
import type { Phase } from "./types";
import { PHASE_ORDER, PHASE_LABEL } from "./machine";

export function ProgressRail({ phase }: { phase: Phase }) {
  const active = Math.max(0, PHASE_ORDER.indexOf(phase));
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "6px 14px", marginBottom: 24 }}>
      {PHASE_ORDER.map((p, i) => {
        const state = i < active ? "past" : i === active ? "now" : "next";
        return (
          <span
            key={p}
            style={{
              fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: "0.18em",
              color: state === "now" ? "var(--paper)" : state === "past" ? "var(--paper-dim)" : "var(--paper-faint)",
              borderBottom: state === "now" ? "1px solid var(--hairline-strong)" : "1px solid transparent",
              paddingBottom: 3, transition: "color 420ms cubic-bezier(0.16,1,0.3,1)",
            }}
          >
            {PHASE_LABEL[p]}
          </span>
        );
      })}
    </div>
  );
}
```

### `src/components/systems/ScenarioDemo/ScenarioPicker.tsx`

```tsx
// src/components/systems/ScenarioDemo/ScenarioPicker.tsx
"use client";
import type { Scenario, ScenarioId } from "./types";

export function ScenarioPicker({
  scenarios, activeId, onSelect,
}: {
  scenarios: Scenario[];
  activeId: ScenarioId;
  onSelect: (id: ScenarioId) => void;
}) {
  return (
    <div role="tablist" aria-label="Choose a scenario" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
      {scenarios.map((s) => {
        const on = s.id === activeId;
        return (
          <button
            key={s.id}
            role="tab"
            aria-selected={on}
            type="button"
            onClick={() => onSelect(s.id)}
            style={{
              fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.12em",
              color: on ? "var(--paper)" : "var(--paper-dim)",
              background: on ? "var(--ink-2)" : "transparent",
              border: `1px solid ${on ? "var(--hairline-strong)" : "var(--hairline)"}`,
              borderRadius: 2, padding: "9px 14px", cursor: "pointer",
              transition: "color 160ms ease, border-color 160ms ease",
            }}
          >
            {s.name}
          </button>
        );
      })}
    </div>
  );
}
```

### `src/components/systems/ScenarioDemo/DemoCursor.tsx`

```tsx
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
```

- [ ] `npx tsc --noEmit` clean for all sub-components.

---

## Task 6 — ScenarioDemo main + Stage + dynamic wrapper (Opus)

### `src/components/systems/ScenarioDemo/Stage.tsx`

Shared presentational layout used by both the live and reduced-motion branches. Fixed min-heights prevent layout shift across phases.

```tsx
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
```

### `src/components/systems/ScenarioDemo/ScenarioDemo.tsx`

```tsx
// src/components/systems/ScenarioDemo/ScenarioDemo.tsx
"use client";
import { useEffect, useReducer, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { scenarios, scenarioById } from "@/data/scenarios";
import { useScriptPlayer } from "@/lib/motion/use-script-player";
import type { ScenarioId, ScriptEvent } from "./types";
import { reducer, idleState, terminalState } from "./machine";
import { Stage } from "./Stage";

const EYEBROW = "LIVE · WATCH NX RUN";

export default function ScenarioDemo() {
  const reduced = useReducedMotion();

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
      ([entry]) => setInView(entry.isIntersecting),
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
      <div ref={rootRef}>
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
    <div ref={rootRef}>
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
```

### `src/components/systems/ScenarioDemo/index.tsx`

```tsx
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
```

- [ ] `npx tsc --noEmit` clean.

---

## Task 7 — Platform section components (Sonnet)

Local `const EASE = [0.16, 1, 0.3, 1];` where motion is used (avoids depending on a constants export shape). Reveals: opacity 0→1 + translateY 24→0, 800ms, `whileInView`, `viewport={{ once: true, amount: 0.2 }}`.

### `src/components/sections/platform/PlatformHeader.tsx`

```tsx
// src/components/sections/platform/PlatformHeader.tsx
"use client";
import { motion } from "motion/react";
import { AtmosphereGlow } from "@/components/chrome/AtmosphereGlow";
import { HEADER } from "@/data/platform";

const EASE = [0.16, 1, 0.3, 1];

export function PlatformHeader() {
  return (
    <header style={{ position: "relative", overflow: "hidden", padding: "172px 32px 88px", borderBottom: "1px solid var(--hairline)" }}>
      <AtmosphereGlow variant="cool" />
      <div style={{ position: "relative", maxWidth: 1200, margin: "0 auto" }}>
        <motion.p
          initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          transition={{ duration: 0.8, ease: EASE }}
          style={{ margin: "0 0 24px", fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--paper-faint)" }}
        >
          <span style={{ color: "var(--aurum)" }}>{HEADER.eyebrowIndex}</span> — {HEADER.eyebrowLabel}
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          transition={{ duration: 0.8, ease: EASE, delay: 0.07 }}
          style={{ margin: "0 0 28px", fontFamily: "var(--font-serif)", fontWeight: 400, fontSize: "clamp(40px, 5vw, 64px)", lineHeight: 1.06, letterSpacing: "-0.015em", color: "var(--paper)", maxWidth: 900 }}
        >
          {HEADER.h1Lead}<em style={{ fontStyle: "italic" }}>{HEADER.h1Accent}</em>{HEADER.h1Tail}
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          transition={{ duration: 0.8, ease: EASE, delay: 0.14 }}
          style={{ margin: 0, maxWidth: 560, fontFamily: "var(--font-sans)", fontSize: 19, lineHeight: 1.6, color: "var(--paper-dim)" }}
        >
          {HEADER.sub}
        </motion.p>
      </div>
    </header>
  );
}
```

### `src/components/sections/platform/PillarNav.tsx`

Sticky scroll-spy sub-nav. Hairline underline for the active pillar (no aurum — chrome).

```tsx
// src/components/sections/platform/PillarNav.tsx
"use client";
import { useEffect, useState } from "react";
import { PILLARS } from "@/data/platform";

export function PillarNav() {
  const [activeId, setActiveId] = useState<string>(PILLARS[0].id);

  useEffect(() => {
    const targets = PILLARS.map((p) => document.getElementById(p.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) setActiveId(visible[0].target.id);
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: [0, 0.25, 0.5, 1] },
    );
    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, []);

  return (
    <nav
      aria-label="Platform pillars"
      style={{
        position: "sticky", top: 64, zIndex: 20, background: "color-mix(in oklab, var(--ink-0) 86%, transparent)",
        backdropFilter: "blur(8px)", borderBottom: "1px solid var(--hairline)",
      }}
    >
      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 32px", display: "flex", gap: "clamp(16px, 3vw, 40px)", overflowX: "auto" }}>
        {PILLARS.map((p) => {
          const on = p.id === activeId;
          return (
            <a
              key={p.id}
              href={`#${p.id}`}
              style={{
                fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.18em", whiteSpace: "nowrap",
                color: on ? "var(--paper)" : "var(--paper-faint)", textDecoration: "none",
                padding: "18px 0", borderBottom: `1px solid ${on ? "var(--hairline-strong)" : "transparent"}`,
                transition: "color 160ms ease, border-color 160ms ease",
              }}
            >
              {p.label}
            </a>
          );
        })}
      </div>
    </nav>
  );
}
```

### `src/components/sections/platform/CapabilitySchematic.tsx`

Four patent-drawing SVGs; line-draw on scroll via FM `pathLength`. Monochrome (hairline/paper), no fill, no aurum, no signal.

```tsx
// src/components/sections/platform/CapabilitySchematic.tsx
"use client";
import { motion } from "motion/react";
import type { SchematicKind } from "@/data/platform";

const EASE = [0.16, 1, 0.3, 1];
const stroke = "var(--paper-dim)";
const faint = "var(--hairline-strong)";

function P(props: React.ComponentProps<typeof motion.path>) {
  return (
    <motion.path
      fill="none"
      stroke={stroke}
      strokeWidth={1.25}
      strokeLinecap="round"
      strokeLinejoin="round"
      initial={{ pathLength: 0, opacity: 0 }}
      whileInView={{ pathLength: 1, opacity: 1 }}
      viewport={{ once: true, amount: 0.5 }}
      transition={{ duration: 1.1, ease: EASE }}
      {...props}
    />
  );
}

export function CapabilitySchematic({ kind }: { kind: SchematicKind }) {
  const common = { width: "100%", height: 132, viewBox: "0 0 220 132", role: "img" } as const;
  switch (kind) {
    case "reasoning":
      return (
        <svg {...common} aria-label="Grounded reasoning schematic">
          <rect x="94" y="54" width="32" height="24" fill="none" stroke={faint} strokeWidth="1" />
          <P d="M110 54 L110 22 M110 22 L70 22 M110 22 L150 22" />
          <P d="M94 66 L46 66 M126 66 L174 66" transition={{ duration: 1.1, ease: EASE, delay: 0.15 }} />
          <P d="M110 78 L110 108" transition={{ duration: 1.1, ease: EASE, delay: 0.3 }} />
          <circle cx="70" cy="22" r="3" fill={stroke} /><circle cx="150" cy="22" r="3" fill={stroke} />
          <circle cx="46" cy="66" r="3" fill={stroke} /><circle cx="174" cy="66" r="3" fill={stroke} />
          <circle cx="110" cy="108" r="3" fill={stroke} />
        </svg>
      );
    case "gates":
      return (
        <svg {...common} aria-label="Approval gates schematic">
          <P d="M20 66 L92 66" />
          <P d="M128 66 L200 66" transition={{ duration: 1.1, ease: EASE, delay: 0.2 }} />
          <rect x="96" y="40" width="28" height="52" fill="none" stroke={faint} strokeWidth="1" />
          <P d="M110 40 L110 92" transition={{ duration: 0.9, ease: EASE, delay: 0.4 }} />
          <circle cx="110" cy="66" r="5" fill="none" stroke={stroke} strokeWidth="1.25" />
          <circle cx="20" cy="66" r="3" fill={stroke} /><circle cx="200" cy="66" r="3" fill={stroke} />
        </svg>
      );
    case "ledger":
      return (
        <svg {...common} aria-label="Replayable ledger schematic">
          {[0, 1, 2].map((i) => (
            <P key={i} d={`M${40 + i * 50} 46 h34 v40 h-34 Z`} transition={{ duration: 0.9, ease: EASE, delay: i * 0.18 }} />
          ))}
          <P d="M74 66 L90 66 M124 66 L140 66" transition={{ duration: 0.8, ease: EASE, delay: 0.6 }} />
          <P d="M40 100 Q110 122 180 100" transition={{ duration: 1.1, ease: EASE, delay: 0.7 }} />
        </svg>
      );
    case "connectors":
    default:
      return (
        <svg {...common} aria-label="Connectors schematic">
          <circle cx="110" cy="66" r="14" fill="none" stroke={faint} strokeWidth="1" />
          {[0, 60, 120, 180, 240, 300].map((deg, i) => {
            const r = (deg * Math.PI) / 180;
            const x = 110 + Math.cos(r) * 74;
            const y = 66 + Math.sin(r) * 44;
            return (
              <g key={deg}>
                <P d={`M${110 + Math.cos(r) * 14} ${66 + Math.sin(r) * 14} L${x} ${y}`} transition={{ duration: 0.9, ease: EASE, delay: i * 0.1 }} />
                <rect x={x - 4} y={y - 4} width="8" height="8" fill="none" stroke={stroke} strokeWidth="1.1" />
              </g>
            );
          })}
        </svg>
      );
  }
}
```

### `src/components/sections/platform/CapabilityCards.tsx`

```tsx
// src/components/sections/platform/CapabilityCards.tsx
"use client";
import { motion } from "motion/react";
import { CAPABILITIES } from "@/data/platform";
import { CapabilitySchematic } from "./CapabilitySchematic";

const EASE = [0.16, 1, 0.3, 1];

export function CapabilityCards() {
  return (
    <section id="agents" style={{ padding: "120px 32px", borderBottom: "1px solid var(--hairline)" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <p style={{ margin: "0 0 24px", fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--paper-faint)" }}>
          <span style={{ color: "var(--aurum)" }}>{CAPABILITIES.eyebrowIndex}</span> — {CAPABILITIES.eyebrowLabel}
        </p>
        <h2 style={{ margin: "0 0 72px", fontFamily: "var(--font-serif)", fontWeight: 400, fontSize: "clamp(34px, 4vw, 52px)", lineHeight: 1.08, letterSpacing: "-0.015em", color: "var(--paper)", maxWidth: 620, textWrap: "balance" }}>
          {CAPABILITIES.h2}
        </h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))", gap: 1, background: "var(--hairline)", border: "1px solid var(--hairline)" }}>
          {CAPABILITIES.cards.map((c, i) => (
            <motion.article
              key={c.title}
              initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.8, ease: EASE, delay: (i % 2) * 0.07 }}
              style={{ background: "var(--ink-0)", padding: "40px 32px", display: "flex", flexDirection: "column", gap: 20 }}
            >
              <CapabilitySchematic kind={c.schematic} />
              <p style={{ margin: 0, fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: "0.2em", color: "var(--paper-faint)" }}>
                CAPABILITY {c.index}
              </p>
              <h3 style={{ margin: 0, fontFamily: "var(--font-serif)", fontWeight: 400, fontSize: 26, lineHeight: 1.15, color: "var(--paper)" }}>
                {c.title}
              </h3>
              <p style={{ margin: 0, fontFamily: "var(--font-sans)", fontSize: 15, lineHeight: 1.65, color: "var(--paper-dim)", maxWidth: 460 }}>
                {c.body}
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: "auto" }}>
                {c.meta.map((m) => (
                  <span key={m} style={{ fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.1em", color: "var(--paper-faint)", border: "1px solid var(--hairline)", padding: "4px 8px" }}>
                    {m}
                  </span>
                ))}
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
```

### `src/components/sections/platform/AnatomyStrip.tsx`

```tsx
// src/components/sections/platform/AnatomyStrip.tsx
"use client";
import { motion } from "motion/react";
import { ANATOMY } from "@/data/platform";

const EASE = [0.16, 1, 0.3, 1];

export function AnatomyStrip() {
  return (
    <section id="orchestration" style={{ padding: "96px 32px", borderBottom: "1px solid var(--hairline)" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <p style={{ margin: "0 0 56px", fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--paper-faint)" }}>
          {ANATOMY.eyebrow}
        </p>
        <div
          style={{
            display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 0,
            borderTop: "1px solid var(--hairline)", borderLeft: "1px solid var(--hairline)",
            background: "rgba(233,228,216,0.02)",
          }}
        >
          {ANATOMY.steps.map((s, i) => (
            <motion.div
              key={s.title}
              initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.8, ease: EASE, delay: i * 0.07 }}
              style={{ position: "relative", padding: "40px 28px", borderRight: "1px solid var(--hairline)", borderBottom: "1px solid var(--hairline)" }}
            >
              <p style={{ margin: "0 0 20px", fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.2em", color: "var(--paper-faint)" }}>{s.n}</p>
              <h3 style={{ margin: "0 0 12px", fontFamily: "var(--font-serif)", fontWeight: 400, fontSize: 24, color: "var(--paper)" }}>{s.title}</h3>
              <p style={{ margin: 0, fontFamily: "var(--font-sans)", fontSize: 14, lineHeight: 1.55, color: "var(--paper-dim)" }}>{s.body}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
```

### `src/components/sections/platform/ArchitectureDiagram.tsx`

Animated line-draw architecture SVG (INTAKE → PLAN → EXECUTE → GATE → PROVE). Monochrome; the GATE node is hairline-strong; no aurum/signal.

```tsx
// src/components/sections/platform/ArchitectureDiagram.tsx
"use client";
import { motion } from "motion/react";
import { VERIFICATION } from "@/data/platform";

const EASE = [0.16, 1, 0.3, 1];

export function ArchitectureDiagram() {
  const nodes = VERIFICATION.arch.nodes;
  const xs = [40, 150, 260, 370, 480];
  const y = 60;
  return (
    <div>
      <svg width="100%" viewBox="0 0 520 120" role="img" aria-label="Architecture: intake, plan, execute, gate, prove" style={{ maxWidth: 760 }}>
        {xs.slice(0, -1).map((x, i) => (
          <motion.line
            key={i}
            x1={x + 34} y1={y} x2={xs[i + 1] - 34} y2={y}
            stroke="var(--paper-dim)" strokeWidth="1.2"
            initial={{ pathLength: 0, opacity: 0 }} whileInView={{ pathLength: 1, opacity: 1 }} viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.7, ease: EASE, delay: i * 0.18 }}
          />
        ))}
        {nodes.map((n, i) => (
          <g key={n}>
            <motion.rect
              x={xs[i] - 34} y={y - 18} width="68" height="36" fill="none"
              stroke={n === "GATE" ? "var(--hairline-strong)" : "var(--hairline)"} strokeWidth="1"
              initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true, amount: 0.5 }}
              transition={{ duration: 0.6, ease: EASE, delay: i * 0.18 }}
              style={{ transformOrigin: `${xs[i]}px ${y}px` }}
            />
            <text x={xs[i]} y={y + 4} textAnchor="middle" fontFamily="var(--font-mono)" fontSize="9" letterSpacing="1.5" fill="var(--paper-dim)">{n}</text>
          </g>
        ))}
      </svg>
      <p style={{ margin: "20px 0 0", fontFamily: "var(--font-sans)", fontSize: 15, lineHeight: 1.6, color: "var(--paper-dim)", maxWidth: 560 }}>
        {VERIFICATION.arch.caption}
      </p>
    </div>
  );
}
```

### `src/components/sections/platform/IntegrationsGrid.tsx`

Client (search state). 24 hairline connector marks; hover reveals the "what agents do here" line. Search over the connector names; empty state (copy §10) when no match.

```tsx
// src/components/sections/platform/IntegrationsGrid.tsx
"use client";
import { useMemo, useState } from "react";
import { INTEGRATIONS } from "@/data/platform";

function Mark({ name }: { name: string }) {
  const initials = name.replace(/[^A-Za-z0-9 ]/g, "").split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  return (
    <span style={{ fontFamily: "var(--font-mono)", fontSize: 13, letterSpacing: "0.04em", color: "var(--paper)" }}>{initials}</span>
  );
}

export function IntegrationsGrid() {
  const [q, setQ] = useState("");
  const [focused, setFocused] = useState(false);
  const list = INTEGRATIONS.connectors;
  const filtered = useMemo(
    () => (q.trim() ? list.filter((c) => c.name.toLowerCase().includes(q.trim().toLowerCase())) : list),
    [q, list],
  );

  return (
    <section id="integrations" style={{ padding: "120px 32px", borderBottom: "1px solid var(--hairline)" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <p style={{ margin: "0 0 24px", fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--paper-faint)" }}>
          <span style={{ color: "var(--aurum)" }}>{INTEGRATIONS.eyebrowIndex}</span> — {INTEGRATIONS.eyebrowLabel}
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: 24, marginBottom: 48 }}>
          <h2 style={{ margin: 0, fontFamily: "var(--font-serif)", fontWeight: 400, fontSize: "clamp(34px, 4vw, 52px)", lineHeight: 1.08, letterSpacing: "-0.015em", color: "var(--paper)", maxWidth: 520, textWrap: "balance" }}>
            {INTEGRATIONS.h2}
          </h2>
          <div style={{ flex: "0 1 320px", width: "100%" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 18px", background: "var(--ink-2)", border: `1px solid ${focused ? "var(--hairline-strong)" : "var(--hairline)"}`, borderRadius: 2, transition: "border-color 160ms ease" }}>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden><circle cx="6" cy="6" r="4.5" stroke="var(--paper-faint)" strokeWidth="1.2" /><path d="M9.5 9.5 L13 13" stroke="var(--paper-faint)" strokeWidth="1.2" strokeLinecap="round" /></svg>
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                type="text"
                placeholder={INTEGRATIONS.searchPlaceholder}
                aria-label="Search connectors"
                style={{ flex: 1, minWidth: 0, background: "transparent", border: "none", outline: "none", color: "var(--paper)", fontFamily: "var(--font-mono)", fontSize: 13 }}
              />
            </div>
          </div>
        </div>

        {filtered.length > 0 ? (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 1, background: "var(--hairline)", border: "1px solid var(--hairline)" }}>
              {filtered.map((c) => (
                <div key={c.name} className="nx-conn" tabIndex={0} style={{ position: "relative", background: "var(--ink-0)", padding: "24px 20px", minHeight: 96, display: "flex", flexDirection: "column", justifyContent: "space-between", outline: "none" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ width: 30, height: 30, display: "inline-flex", alignItems: "center", justifyContent: "center", border: "1px solid var(--hairline-strong)" }}><Mark name={c.name} /></span>
                  </div>
                  <div>
                    <div style={{ fontFamily: "var(--font-sans)", fontSize: 14, color: "var(--paper)" }}>{c.name}</div>
                    <div className="nx-conn-does" style={{ fontFamily: "var(--font-mono)", fontSize: 10.5, letterSpacing: "0.04em", color: "var(--paper-faint)", marginTop: 4, opacity: 0, maxHeight: 0, transition: "opacity 200ms ease, max-height 200ms ease" }}>
                      {c.does}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <p style={{ margin: "28px 0 0", fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.16em", color: "var(--paper-faint)" }}>
              {q.trim() ? `SHOWING ${filtered.length} OF 214 CONNECTORS` : INTEGRATIONS.count}
            </p>
          </>
        ) : (
          <div style={{ border: "1px solid var(--hairline)", background: "var(--ink-1)", padding: "56px 40px", textAlign: "center" }}>
            <p style={{ margin: "0 0 12px", fontFamily: "var(--font-serif)", fontWeight: 400, fontSize: 24, color: "var(--paper)" }}>{INTEGRATIONS.emptyTitle}</p>
            <p style={{ margin: "0 0 24px", fontFamily: "var(--font-sans)", fontSize: 15, color: "var(--paper-dim)" }}>{INTEGRATIONS.emptyBody}</p>
            <a href="/demo" style={{ fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.16em", color: "var(--paper)", borderBottom: "1px solid var(--hairline-strong)", paddingBottom: 3, textDecoration: "none", whiteSpace: "nowrap" }}>
              {INTEGRATIONS.emptyCta}
            </a>
          </div>
        )}
      </div>
      <style>{`
        .nx-conn:hover .nx-conn-does, .nx-conn:focus-visible .nx-conn-does { opacity: 1; max-height: 40px; }
        .nx-conn:hover, .nx-conn:focus-visible { background: var(--ink-1) !important; }
      `}</style>
    </section>
  );
}
```

### `src/components/sections/platform/SecurityPillar.tsx`

```tsx
// src/components/sections/platform/SecurityPillar.tsx
"use client";
import { motion } from "motion/react";
import { SECURITY_PILLAR } from "@/data/platform";

const EASE = [0.16, 1, 0.3, 1];

export function SecurityPillar() {
  return (
    <section id="security" style={{ padding: "120px 32px", borderBottom: "1px solid var(--hairline)" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <motion.p
          initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, ease: EASE }}
          style={{ margin: "0 0 24px", fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--paper-faint)" }}
        >
          <span style={{ color: "var(--aurum)" }}>{SECURITY_PILLAR.eyebrowIndex}</span> — {SECURITY_PILLAR.eyebrowLabel}
        </motion.p>
        <motion.h2
          initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, ease: EASE, delay: 0.07 }}
          style={{ margin: "0 0 20px", fontFamily: "var(--font-serif)", fontWeight: 400, fontSize: "clamp(32px, 4vw, 46px)", lineHeight: 1.1, letterSpacing: "-0.01em", color: "var(--paper)", maxWidth: 620 }}
        >
          {SECURITY_PILLAR.h1}
        </motion.h2>
        <p style={{ margin: "0 0 28px", fontFamily: "var(--font-sans)", fontSize: 19, lineHeight: 1.6, color: "var(--paper-dim)", maxWidth: 560 }}>
          {SECURITY_PILLAR.sub}
        </p>
        <a href={SECURITY_PILLAR.href} style={{ fontFamily: "var(--font-mono)", fontSize: 12, letterSpacing: "0.14em", color: "var(--paper)", borderBottom: "1px solid var(--hairline-strong)", paddingBottom: 3, textDecoration: "none", whiteSpace: "nowrap" }}>
          {SECURITY_PILLAR.link}
        </a>
      </div>
    </section>
  );
}
```

### `src/components/sections/platform/DemoPanel.tsx`

```tsx
// src/components/sections/platform/DemoPanel.tsx
"use client";
import { AtmosphereGlow } from "@/components/chrome/AtmosphereGlow";
import { DEMO_PANEL } from "@/data/platform";

export function DemoPanel() {
  return (
    <section style={{ position: "relative", overflow: "hidden", padding: "140px 32px 160px" }}>
      <AtmosphereGlow variant="cool" />
      <div style={{ position: "relative", maxWidth: 1200, margin: "0 auto", display: "flex", flexWrap: "wrap", gap: 72, alignItems: "flex-start" }}>
        <div style={{ flex: "1 1 380px" }}>
          <h2 style={{ margin: "0 0 20px", fontFamily: "var(--font-serif)", fontWeight: 400, fontSize: "clamp(34px, 4vw, 52px)", lineHeight: 1.08, letterSpacing: "-0.015em", color: "var(--paper)", textWrap: "balance" }}>
            {DEMO_PANEL.h2}
          </h2>
          <p style={{ margin: 0, maxWidth: 400, fontFamily: "var(--font-sans)", fontSize: 16, lineHeight: 1.6, color: "var(--paper-dim)" }}>
            {DEMO_PANEL.body}
          </p>
        </div>
        <div style={{ flex: "0 0 auto" }}>
          <a
            href={DEMO_PANEL.href}
            style={{ display: "inline-block", fontFamily: "var(--font-mono)", fontSize: 12, letterSpacing: "0.16em", color: "var(--ink-0)", background: "var(--paper)", borderRadius: 2, padding: "16px 28px", textDecoration: "none" }}
          >
            {DEMO_PANEL.cta}
          </a>
        </div>
      </div>
    </section>
  );
}
```

- [ ] `npx tsc --noEmit` clean for all section components.

---

## Task 8 — Wire the page: `src/app/platform/page.tsx` (Sonnet)

Server component. Order matches the Architecture table. ScenarioDemo is imported through its `'use client'` dynamic wrapper (Task 6), so `ssr:false` is legal.

```tsx
// src/app/platform/page.tsx
import type { Metadata } from "next";
import { PlatformHeader } from "@/components/sections/platform/PlatformHeader";
import { PillarNav } from "@/components/sections/platform/PillarNav";
import { CapabilityCards } from "@/components/sections/platform/CapabilityCards";
import { AnatomyStrip } from "@/components/sections/platform/AnatomyStrip";
import { ArchitectureDiagram } from "@/components/sections/platform/ArchitectureDiagram";
import { IntegrationsGrid } from "@/components/sections/platform/IntegrationsGrid";
import { SecurityPillar } from "@/components/sections/platform/SecurityPillar";
import { DemoPanel } from "@/components/sections/platform/DemoPanel";
import { VERIFICATION } from "@/data/platform";
import ScenarioDemo from "@/components/systems/ScenarioDemo";

export const metadata: Metadata = {
  title: "Platform — Nexsonium",
  description: "One platform, from plan to proof. Agents plan, reason, act, and produce audit-ready evidence across every system you run.",
};

export default function PlatformPage() {
  return (
    <main>
      <PlatformHeader />
      <PillarNav />
      <CapabilityCards />
      <AnatomyStrip />

      {/* VERIFICATION pillar: architecture schematic + the live ScenarioDemo */}
      <section id="verification" style={{ padding: "120px 32px", borderBottom: "1px solid var(--hairline)" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <p style={{ margin: "0 0 40px", fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--paper-faint)" }}>
            <span style={{ color: "var(--aurum)" }}>{VERIFICATION.eyebrowIndex}</span> — {VERIFICATION.eyebrowLabel}
          </p>
          <div style={{ marginBottom: 72 }}>
            <ArchitectureDiagram />
          </div>
          <ScenarioDemo />
        </div>
      </section>

      <IntegrationsGrid />
      <SecurityPillar />
      <DemoPanel />
    </main>
  );
}
```

- [ ] Note the aurum count: the `#verification` section eyebrow uses aurum (`03`). The ScenarioDemo's gate is also aurum — but it appears far below the eyebrow (separate viewport), so at any scroll position only one aurum is visible. Confirm during the screenshot sweep (Task 9).

---

## Task 9 — Verification (Opus drives; Sonnet applies fixes)

Run from the repo root: `C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE` (double-quote the space-containing path in every command).

- [ ] **Build + types:**
  ```powershell
  cd "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
  npm run build
  npx tsc --noEmit
  ```
  Both green. Confirm ScenarioDemo lands in a **separate chunk** (dynamic `ssr:false`) — check `.next` build output; the `/platform` first-load JS should not include the scenarios script inline in the shared bundle.

- [ ] **Live playthrough (Playwright MCP), desktop 1440×900:**
  ```powershell
  npm run dev
  ```
  Navigate to `http://localhost:3000/platform`. Scroll to `#verification` and confirm the ScenarioDemo auto-starts on entering view. Watch a full run and assert every beat fires:
  1. Phases advance INTAKE → PLAN → EXECUTE → GATE → PROVE → DONE (ProgressRail highlight tracks).
  2. Streaming log lines append and auto-scroll.
  3. Step 2 (the match/price step) shows the **retry beat**: marker goes running → retry (spinning) → running → done, and the log shows the `RTY` timeout lines.
  4. Exactly one **signal-green** element at a time (running marker + its single active thread + traveling dot). Completed threads are hairline; nothing else is green.
  5. The **gate** appears; the fake cursor glides to the APPROVE button; the button is the **only aurum** element on screen; approval advances to PROVE.
  6. The **report card** renders with the four ledger metrics; **REPLAY** restarts the run cleanly (runId increments, steps reset).
  7. Switch scenarios via the picker mid-idle and mid-run — the machine resets and restarts for the new scenario.
  8. Blur the tab during a run; confirm the player pauses and resumes without skipping (no burst of events on refocus).

- [ ] **Reduced-motion:** emulate `prefers-reduced-motion: reduce` (Playwright `browser_emulate_media` / DevTools). Reload `/platform`. ScenarioDemo must render the **static terminal diagram**: all steps done, full log visible, report card shown, no cursor, no pulsing, no replay auto-loop. Switching scenarios still swaps the static diagram.

- [ ] **Screenshot-compare** vs the phase-00 baseline (product export) at both widths:
  ```powershell
  node scripts/screenshot-compare.mjs --route /platform --baseline design/reference/product --widths 1440,375
  ```
  Checklist (per master plan D5): type scale, section rhythm, hairline weights (never brighter than 0.14 at rest), **aurum ≤ 1 per viewport**, **signal green live-only**, interior **calmer than Home**, copy **verbatim**. Because `/platform` intentionally reorganizes around the five pillars, validate per-section fidelity (not global pixel-diff). Capture 1440px + 375px full-page PNGs to `design/reference/_review/platform/` for boss review.

- [ ] **Aurum-per-viewport sweep:** scroll `/platform` in ~600px steps at 1440px and 375px; at no scroll position is more than one aurum element visible. The gate (aurum) and any eyebrow index (aurum) never co-occur.

- [ ] **NUMBERS LEDGER reconciliation** — every number rendered by this phase, mapped to its `design/copy.md` source. `check-content.mjs` (phase-10) must treat these as whitelisted; if any is absent from the ledger registry, add it to the copy.md v1.2 addendum ledger before phase-10 (cross-phase dependency — flag to boss):

  | Number(s) | Where rendered | copy.md source |
  |---|---|---|
  | 200+, 214 | Integrations search/count (`SHOWING 24 OF 214`) | Ledger: "200+/214 — connectors" |
  | 24 | Integrations count | Ledger: 24 (24h / 24pp / 24/7 family) — different unit, low-risk |
  | 2,341 · NX-114 · 3.1s · SAP S/4HANA | Invoice scenario steps/log/report | §1 ticker: "AGENT NX-114 · RECONCILED 2,341 INVOICES · SAP S/4HANA · 3.1S" |
  | 99.7% · $50K · 0 exceptions · 11 days→6 hrs (implied) | Invoice steps/gate/report | Ledger (Castellan): 99.7%, $50K, 0 exceptions/4 qtrs |
  | NX-067 · EPIC · 4.2s | Prior-auth scenario | §1 ticker: "AGENT NX-067 · PRIOR-AUTH APPROVED · EPIC · 4.2S" |
  | 6,800 · 3 days→4 hrs · 34% · 61% | Prior-auth steps/report | Ledger (Marren): 6,800, 3d→4h, 34%, 61% |
  | NX-231 · ORACLE TMS · 2,100/day | Shipment scenario | §1 ticker: "AGENT NX-231 … ORACLE TMS"; Ledger (Arclight): 2,100/day |
  | 6.5 hrs→22 min · 81% · 2.4% | Shipment report | Ledger (Arclight): 6.5h→22min, 81%, 2.4% |

  No other numbers appear (report metrics are static; no invented amounts — the gate references only the $50K ledger threshold and named approvers Voss/Okafor/Thorne from copy §4).

- [ ] **Keyboard/ARIA:** picker tabs reachable and operable; APPROVE button focus-visible (aurum ring); search input labeled; connector cells focusable to reveal the "what agents do here" line without hover.

- [ ] Any failure → fix with `minimal-diff-editor`, re-run the failing check. Do not proceed to Task 10 until all boxes are green.

---

## Task 10 — STOP — boss review + git commit

- [ ] **STOP.** Present to the boss: the 1440px + 375px `/platform` screenshots (header, capability cards, anatomy, architecture+ScenarioDemo mid-run showing the gate, integrations, security, demo panel), a screen-capture of one full ScenarioDemo run (including the retry beat + gate + replay), and the reduced-motion static diagram. Surface the open questions:
  1. Register the two export-only H2 strings ("Built for the work that can’t go wrong." / "It already speaks to your stack.") in the copy.md v1.2 addendum, or omit them?
  2. Confirm the 24 placeholder connector names + "what agents do here" lines (or supply the real integration list).
  3. Confirm the three ledger-backed scenarios (Invoice / Prior-auth / Shipment) stand in for the contract's "Invoice reconciliation / Customer onboarding / Incident triage" (chosen because only case-study scenarios carry ledger numbers).
  4. Confirm the scenario figures are whitelisted for `check-content.mjs` at phase-10.
- [ ] After boss approval, boss makes the commit (workers never git):
  ```powershell
  cd "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
  git add src/app/platform src/components/sections/platform src/components/systems/ScenarioDemo src/lib/motion/use-script-player.ts src/data/platform.ts src/data/scenarios.ts
  git commit -m "phase-06: /platform port + ScenarioDemo live-demo state machine"
  ```
- [ ] Update the phase tracker: phase-06 complete; note the four open questions carried to phase-07/phase-10.
