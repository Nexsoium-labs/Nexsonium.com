// src/data/ticker-events.ts
//
// Starter ticker event set — copy.md §1's four literal sample events plus
// the live rate line. These are the ONLY events wired in phase-02; the
// full no-repeat shuffle engine (many more events, weighted rotation, no
// immediate repeats) is phase-03's HeroTicker/dock-into-nav work. Every
// number below is copy.md law, verbatim — do not add new events with new
// numbers here without first adding them to design/copy-v1.2-addendum.md's
// NUMBERS-LEDGER reconciliation (check-content.mjs, phase-10, will fail on
// any rendered number outside the ledger).

export interface TickerEvent {
  id: string;
  agent: string;
  action: string;
  system: string;
  metric: string;
}

export const TICKER_RATE_LABEL = "LIVE · SYSTEM ACTIVITY — 418,000 EVENTS/HR";

export const TICKER_EVENTS: TickerEvent[] = [
  {
    id: "nx-114",
    agent: "AGENT NX-114",
    action: "RECONCILED 2,341 INVOICES",
    system: "SAP S/4HANA",
    metric: "3.1S",
  },
  {
    id: "nx-067",
    agent: "AGENT NX-067",
    action: "PRIOR-AUTH APPROVED",
    system: "EPIC",
    metric: "4.2S",
  },
  {
    id: "nx-231",
    agent: "AGENT NX-231",
    action: "REBOOKED 14 SHIPMENTS",
    system: "ORACLE TMS",
    metric: "2.4S",
  },
  {
    id: "nx-019",
    agent: "AGENT NX-019",
    action: "EVIDENCE EXPORTED",
    system: "Q2 AUDIT",
    metric: "0 EXCEPTIONS",
  },
];

export function formatTickerEvent(event: TickerEvent): string {
  return `${event.agent} · ${event.action} · ${event.system} · ${event.metric}`;
}
