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
