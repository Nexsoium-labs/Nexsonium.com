// scripts/lh-gate.mjs
// Reads the 4 Lighthouse JSON reports, prints perf/a11y per route, and exits
// non-zero if ANY route scores below 90 on either category.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT } from "./_qa-helpers.mjs";

const DIR = join(ROOT, "design", "reports", "lighthouse");
const ROUTES = [
  ["home", "/"],
  ["platform", "/platform"],
  ["pricing", "/pricing"],
  ["customers-castellan-energy", "/customers/castellan-energy"],
];

let fail = false;
console.log("route                            perf   a11y   verdict");
console.log("-------------------------------------------------------");
for (const [slug, path] of ROUTES) {
  const r = JSON.parse(readFileSync(join(DIR, `${slug}.json`), "utf8"));
  const perf = Math.round(r.categories.performance.score * 100);
  const a11y = Math.round(r.categories.accessibility.score * 100);
  const pass = perf >= 90 && a11y >= 90;
  if (!pass) fail = true;
  console.log(
    `${path.padEnd(32)}${String(perf).padStart(4)}   ${String(a11y).padStart(4)}   ${pass ? "PASS" : "FAIL <90"}`,
  );
}

if (fail) {
  console.error(
    "\nLIGHTHOUSE GATE FAILED: a route scored <90. Open the JSON's audits, fix (Task 9 perf branch), re-run this route, then re-gate.",
  );
  process.exit(1);
}
console.log("\nLIGHTHOUSE GATE PASSED: all 4 routes ≥90 performance AND ≥90 accessibility.");
