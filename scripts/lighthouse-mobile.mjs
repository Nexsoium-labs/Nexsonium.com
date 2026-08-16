// scripts/lighthouse-mobile.mjs
// Runs Lighthouse (mobile preset) against the running production server for the
// 4 gated routes and writes one JSON report per route. Lighthouse is driven
// through Playwright's bundled Chromium (CHROME_PATH) so it needs no separately
// installed Chrome. It does NOT gate — run `node scripts/lh-gate.mjs` after.

import { execSync } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import { chromium } from "playwright";
import { BASE_URL, ROOT, waitForServer } from "./_qa-helpers.mjs";
import { join } from "node:path";

const OUT = join(ROOT, "design", "reports", "lighthouse");

// slug (report filename) -> route path. These 4 are the fixed Lighthouse gate.
const ROUTES = [
  ["home", "/"],
  ["platform", "/platform"],
  ["pricing", "/pricing"],
  ["customers-castellan-energy", "/customers/castellan-energy"],
];

async function main() {
  await waitForServer();
  mkdirSync(OUT, { recursive: true });

  const env = { ...process.env, CHROME_PATH: chromium.executablePath() };

  for (const [slug, path] of ROUTES) {
    const url = `${BASE_URL}${path}`;
    const outFile = join(OUT, `${slug}.json`);
    const cmd =
      `npx lighthouse "${url}" ` +
      `--only-categories=performance,accessibility ` +
      `--form-factor=mobile --throttling-method=simulate ` +
      `--output=json --output-path="${outFile}" ` +
      `--chrome-flags="--headless=new --no-sandbox --disable-gpu" --quiet`;
    console.log(`\n[lighthouse] ${path}`);
    try {
      execSync(cmd, { env, stdio: "inherit", cwd: ROOT });
    } catch (err) {
      // chrome-launcher (Windows) known bug: after the audit finishes and the
      // report is written, it fails to rmSync Chrome's temp profile dir (EPERM —
      // Chrome's file handles aren't released yet) and exits non-zero. The JSON
      // report is written BEFORE that cleanup, so tolerate the crash iff the
      // output file parses with a performance category; otherwise re-throw.
      let ok = false;
      try {
        const r = JSON.parse(readFileSync(outFile, "utf8"));
        ok = Boolean(r?.categories?.performance);
      } catch {
        ok = false;
      }
      if (!ok) throw err;
      console.warn(`[lighthouse] ${path}: report written; ignoring benign chrome-launcher cleanup crash.`);
    }
  }
  console.log(`\nReports written to ${OUT}. Now run: node scripts/lh-gate.mjs`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
