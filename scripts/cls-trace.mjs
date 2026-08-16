// scripts/cls-trace.mjs
// Traces CLS on Home + /platform (desktop + mobile) against the production
// server, scrolling the full page so the pinned ScrollFilm + count-ups run.
// Uses the standard session-window CLS (5s max window, 1s max gap). Gate: <0.1.

import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { BASE_URL, ROOT, waitForServer, autoScroll } from "./_qa-helpers.mjs";

const OUT = join(ROOT, "design", "reports");
const THRESHOLD = 0.1;
const TARGETS = [
  { path: "/", name: "home" },
  { path: "/platform", name: "platform" },
];
const VIEWPORTS = [
  { tag: "desktop", width: 1440, height: 900 },
  { tag: "mobile", width: 375, height: 812 },
];

async function main() {
  await waitForServer();
  mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const rows = [];
  let fail = false;

  for (const vp of VIEWPORTS) {
    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
    });
    for (const t of TARGETS) {
      const page = await context.newPage();
      // Install the observer BEFORE navigation.
      await page.addInitScript(() => {
        window.__cls = [];
        try {
          new PerformanceObserver((list) => {
            for (const e of list.getEntries())
              if (!e.hadRecentInput)
                window.__cls.push({ value: e.value, ts: e.startTime });
          }).observe({ type: "layout-shift", buffered: true });
        } catch {
          /* layout-shift unsupported — leaves __cls empty */
        }
      });
      await page.goto(BASE_URL + t.path, {
        waitUntil: "networkidle",
        timeout: 45000,
      });
      await page.evaluate(() => document.fonts && document.fonts.ready).catch(() => {});
      await autoScroll(page);
      await page.waitForTimeout(800);

      const cls = await page.evaluate(() => {
        let cur = 0,
          max = 0,
          first = 0,
          prev = 0;
        for (const { value, ts } of window.__cls || []) {
          if (cur && (ts - first > 5000 || ts - prev > 1000)) cur = 0;
          if (!cur) first = ts;
          prev = ts;
          cur += value;
          if (cur > max) max = cur;
        }
        return max;
      });

      const pass = cls < THRESHOLD;
      if (!pass) fail = true;
      rows.push({ route: t.path, viewport: vp.tag, cls: Number(cls.toFixed(4)), pass });
      console.log(
        `${t.path.padEnd(12)} ${vp.tag.padEnd(8)} CLS=${cls.toFixed(4)} ${pass ? "PASS" : "FAIL ≥0.1"}`,
      );
      await page.close();
    }
    await context.close();
  }
  await browser.close();
  writeFileSync(join(OUT, "cls.json"), JSON.stringify(rows, null, 2), "utf8");

  if (fail) {
    console.error(
      "\nCLS GATE FAILED (≥0.1). Pre-size the offender: ScrollFilm pin wrapper min-height:400vh; count-ups tabular-nums + reserved width; any late-loading media needs explicit width/height.",
    );
    process.exit(1);
  }
  console.log("\nCLS GATE PASSED: all targets <0.1.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
