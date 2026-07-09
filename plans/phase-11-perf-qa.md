# Phase 11 — Performance + Full-Site QA & Believability (the final gate before deploy)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Prove the completed NEXSONIUM site (all 24 routes from phases 00–10) meets its shipping bar — Lighthouse mobile ≥90, a lean gsap-free first-load bundle (ADR-002), CLS <0.1, a clean keyboard/ARIA surface, zero console errors across every route in both viewports and reduced-motion, and a passing D5 believability audit — then apply minimal-diff fixes until every gate is green.

**Architecture:** Phase-11 writes NO product UI. It adds a `scripts/` QA harness (six Node/Playwright gate scripts + one shared helper) that runs against a **production build** (`next build && next start`, never the dev server), writes machine + human artifacts under `design/reports/`, and fails CI (exit 1) on any breach. Route enumeration for the site-wide sweep reads the **same registry the sitemap uses** (the live `/sitemap.xml` from phase-10) and cross-checks it against `design/linkmap.md` so the audit can never silently drift from the real route list. The D5 believability pass and Safari/iOS walkthrough are structured manual checklists run over the harness's screenshots. A fix loop closes any gate with `minimal-diff-editor` edits and re-runs only the affected gate.

**Tech Stack:** Node ≥20 (ESM `.mjs`) · Playwright 1.53 (Chromium, installed in phase-00) · Lighthouse 12 (driven through Playwright's bundled Chromium via `CHROME_PATH`) · `@axe-core/playwright` + `axe-core` · `@next/bundle-analyzer` · Node `zlib` gzip sizing · the phase-00 `design/reference/` baselines + `design/linkmap.md` registry.

**Labour:** Opus 4.8 (heavy) authors the bundle / Lighthouse / CLS gates and owns the performance remediation reasoning (Task 9 perf branch). Sonnet 5 authors the sweep + D5 template, runs the sweeps, and applies minimal-diff fixes. Boss (Fable) reviews every diff and runs **all** git commands. Workers NEVER run git.

**Preconditions (all must hold before starting):**
- Phases 00–10 complete: all 24 routes render; `next build` is green; `crawl-links.mjs` (phase-02+) and `check-content.mjs` (phase-10) pass; per-route OG + sitemap/robots/JSON-LD exist (phase-10).
- Chromium is installed for Playwright (`npx playwright install chromium`, done in phase-00). If missing, run it again.

**Working directory (every PowerShell command runs here):**
```powershell
Set-Location "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
```

**Global conventions for this plan**
- Every PowerShell command double-quotes any path containing `COMPANY WEBSITE`.
- All runtime QA (Lighthouse, CLS, a11y, sweep) targets the **production** server, not `next dev`. Start it in a **separate terminal** and leave it running; each script polls the URL and waits for readiness before proceeding.
- `export/` is immutable. New QA artifacts land under `design/reports/`; new scripts under `scripts/`.
- Fixes obey `minimal-diff-editor` — smallest change that clears the gate, no drive-by refactors.

**The 7 gates this phase must turn green (exit criteria):**
1. Lighthouse mobile: performance ≥90 AND accessibility ≥90 on `/`, `/platform`, `/pricing`, `/customers/castellan-energy`.
2. Bundle: Home first-load ≤170 KB gz · **zero gsap in any shared/first-load chunk (ADR-002)** · R3F/three shader chunk async-only, excluded from every mobile-served first-load (ADR-001).
3. CLS <0.1 on Home + /platform (desktop + mobile).
4. Keyboard + ARIA: axe clean (no serious/critical), aurum `:focus-visible` ring present, correct `aria-expanded`/tab roles, no keyboard traps.
5. Site-wide sweep: 24 routes × {1440, 375} × {normal, reduced-motion} screenshotted, **zero console errors**, no route drift vs linkmap.
6. D5 believability audit written (`design/reports/D5-final-audit.md`) with fixes applied or ranked.
7. Safari/iOS walkthrough checklist completed (`design/reports/safari-ios-checklist.md`).

---

## Task 1 — QA tooling, npm scripts & shared helper

**Files:**
- Modify: `package.json` (devDependencies + scripts)
- Create: `scripts/_qa-helpers.mjs`

- [ ] **Step 1: Install the QA dev dependencies**

```powershell
Set-Location "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
npm install -D "@axe-core/playwright@4.10.1" "axe-core@4.10.2" "@next/bundle-analyzer@15.3.5" "lighthouse@12.6.0"
```
Expected: `added N packages`, no `ERESOLVE`. (Playwright + Chromium already present from phase-00.)

- [ ] **Step 2: Add the QA scripts to `package.json`**

Merge these into the existing `"scripts"` block (keep phase-00's `dev`/`build`/`start`/`typecheck`/`lint`/`extract`/`extract:bodies`):
```json
    "qa:lighthouse": "node scripts/lighthouse-mobile.mjs",
    "qa:lh-gate": "node scripts/lh-gate.mjs",
    "qa:bundle": "node scripts/bundle-gate.mjs",
    "qa:cls": "node scripts/cls-trace.mjs",
    "qa:a11y": "node scripts/a11y-audit.mjs",
    "qa:sweep": "node scripts/qa-sweep.mjs"
```

- [ ] **Step 3: Author the shared helper `scripts/_qa-helpers.mjs`** (imported by every gate; no side effects on import)

```js
// scripts/_qa-helpers.mjs
// Shared helpers for the phase-11 QA harness. Pure module — importing it does
// nothing until a function is called. BASE_URL points at the running PRODUCTION
// server (npm run build && npm run start) — never the dev server.

import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

export const BASE_URL = process.env.BASE_URL || "http://localhost:3000";
export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

// Poll the server root until it answers; throw a clear message if it never does.
export async function waitForServer(base = BASE_URL, tries = 60) {
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(base + "/", { redirect: "manual" });
      if (res.status > 0) return true;
    } catch {
      /* not up yet */
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error(
    `Server not reachable at ${base} after ${tries}s. In a separate terminal run: npm run build && npm run start`,
  );
}

// "/" -> "home"; "/customers/castellan-energy" -> "customers-castellan-energy"
export function routeToSlug(pathname) {
  if (pathname === "/" || pathname === "") return "home";
  return pathname.replace(/^\//, "").replace(/\/$/, "").replace(/\//g, "-");
}

// Scroll top -> bottom -> top so IntersectionObserver reveals, count-ups, and
// pinned ScrollFilm chapters all render before a screenshot / measurement.
export async function autoScroll(page, step = 800, pause = 120) {
  await page.evaluate(
    async ({ step, pause }) => {
      const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
      const max = () =>
        Math.max(document.body.scrollHeight, document.documentElement.scrollHeight);
      for (let y = 0; y < max(); y += step) {
        window.scrollTo(0, y);
        await sleep(pause);
      }
      window.scrollTo(0, max());
      await sleep(pause);
      window.scrollTo(0, 0);
      await sleep(pause);
    },
    { step, pause },
  );
}

// Enumerate routes from the SAME registry the sitemap uses (no drift, R2-6).
// Content routes come from the live /sitemap.xml (phase-10). The not-found route
// is appended (a sitemap never lists it). The result is cross-checked against
// design/linkmap.md; any mismatch sets drift=true so the sweep fails loudly.
export async function enumerateRoutes(base = BASE_URL) {
  const xml = await (await fetch(base + "/sitemap.xml")).text();
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
  const contentPaths = [
    ...new Set(
      locs.map((u) => {
        try {
          return new URL(u).pathname.replace(/\/$/, "") || "/";
        } catch {
          return u;
        }
      }),
    ),
  ].sort();

  // linkmap.md cross-check: every backtick-wrapped path starting with "/".
  let linkmapPaths = [];
  try {
    const md = readFileSync(resolve(ROOT, "design", "linkmap.md"), "utf8");
    linkmapPaths = [
      ...new Set(
        [...md.matchAll(/`(\/[^`#]*)`/g)].map((m) => m[1].replace(/\/$/, "") || "/"),
      ),
    ]
      .filter((p) => !p.includes(" "))
      .sort();
  } catch {
    /* linkmap optional at runtime; drift check just skipped if absent */
  }

  const sitemapSet = new Set(contentPaths.map((p) => p || "/"));
  const linkmapSet = new Set(linkmapPaths);
  const missingInSitemap = [...linkmapSet].filter(
    (p) => p !== "/" && !sitemapSet.has(p),
  );
  const extraInSitemap = [...sitemapSet].filter(
    (p) => p !== "/" && !linkmapSet.has(p),
  );
  const drift =
    linkmapPaths.length > 0 &&
    (missingInSitemap.length > 0 || extraInSitemap.length > 0);

  const routes = contentPaths.map((p) => ({
    pathname: p || "/",
    slug: routeToSlug(p || "/"),
    url: base + (p === "/" ? "/" : p),
  }));
  // The one route no sitemap contains — visited via a guaranteed-missing URL.
  routes.push({
    pathname: "__not_found__",
    slug: "404",
    url: base + "/__nx_missing_route__",
    notFound: true,
  });

  return {
    routes,
    drift,
    missingInSitemap,
    extraInSitemap,
    contentCount: contentPaths.length,
  };
}
```

- [ ] **Step 4: Create the reports directory tree**

```powershell
New-Item -ItemType Directory -Force "design\reports\lighthouse" | Out-Null
New-Item -ItemType Directory -Force "design\reports\qa"         | Out-Null
New-Item -ItemType Directory -Force "design\reports\a11y"       | Out-Null
"design\reports created" 
```

- [ ] **Step 5: Keep heavy binary QA artifacts out of git (append to `.gitignore`)**

Append this block to `.gitignore` (the markdown reports + scripts stay committed; the ~96 sweep PNGs, Lighthouse JSON, and axe JSON are regenerable local artifacts):
```gitignore

# phase-11 QA artifacts — regenerable; the .md reports below ARE committed
/design/reports/qa/*.png
/design/reports/lighthouse/*.json
/design/reports/a11y/*.json
/design/reports/cls.json
# committed on purpose: design/reports/D5-final-audit.md, design/reports/safari-ios-checklist.md
```

- [ ] **Step 6: Start the production server (separate terminal, leave running for Tasks 2–6)**

Terminal A (leave it running the whole phase):
```powershell
Set-Location "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
npm run build
npm run start
```
Expected: `✓ Compiled successfully`, all 24 routes listed as static/prerendered, then `▲ Next.js … - Local: http://localhost:3000`. Every following gate runs in Terminal B and waits for this server automatically.

---

## Task 2 — Lighthouse mobile gate (4 routes)

**Files:**
- Create: `scripts/lighthouse-mobile.mjs` (runner)
- Create: `scripts/lh-gate.mjs` (parser — prints pass/fail per route, exits non-zero on any <90)

Gate: performance ≥90 **AND** accessibility ≥90 on `/`, `/platform`, `/pricing`, `/customers/castellan-energy`. JSON reports → `design/reports/lighthouse/`.

- [ ] **Step 1: Author `scripts/lighthouse-mobile.mjs`**

```js
// scripts/lighthouse-mobile.mjs
// Runs Lighthouse (mobile preset) against the running production server for the
// 4 gated routes and writes one JSON report per route. Lighthouse is driven
// through Playwright's bundled Chromium (CHROME_PATH) so it needs no separately
// installed Chrome. It does NOT gate — run `node scripts/lh-gate.mjs` after.

import { execSync } from "node:child_process";
import { mkdirSync } from "node:fs";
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
    execSync(cmd, { env, stdio: "inherit", cwd: ROOT });
  }
  console.log(`\nReports written to ${OUT}. Now run: node scripts/lh-gate.mjs`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
```

- [ ] **Step 2: Author `scripts/lh-gate.mjs`** (the parser)

```js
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
```

- [ ] **Step 3: Run the audit + gate (Terminal B, server up from Task 1 Step 6)**

```powershell
Set-Location "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
npm run qa:lighthouse
npm run qa:lh-gate
```
Expected: four JSON reports in `design/reports/lighthouse/`, then a 4-row table all `PASS` and `LIGHTHOUSE GATE PASSED`. Any `FAIL <90` → note the route + failing category, go to Task 9 (perf branch), fix, re-run these two commands.

---

## Task 3 — Bundle analysis gate (size + ADR-002 gsap + ADR-001 shader)

**Files:**
- Modify: `next.config.ts` (wrap with `@next/bundle-analyzer`, gated behind `ANALYZE`)
- Create: `scripts/bundle-gate.mjs` (the deterministic assertion — this is what fails CI)

Asserts: (a) Home first-load JS ≤170 KB gz; (b) **zero gsap in any shared/first-load chunk** (ADR-002 — gsap may appear only in the async ScrollFilm chunk); (c) R3F/three shader chunk is async-only, in **no** mobile-served first-load (ADR-001).

- [ ] **Step 1: Wrap `next.config.ts` with the analyzer (optional human treemap)**

Add the import at the top and wrap the export (minimal diff — do not touch the existing `nextConfig` object):
```ts
import bundleAnalyzer from "@next/bundle-analyzer";

const withAnalyzer = bundleAnalyzer({ enabled: process.env.ANALYZE === "true" });

// replace the existing `export default nextConfig;` with:
export default withAnalyzer(nextConfig);
```
Note: if TS complains that `@next/bundle-analyzer` has no types, add `// @ts-expect-error - no bundled types` directly above the import. The analyzer only activates when `ANALYZE=true`; the normal build is unaffected.

- [ ] **Step 2: Author `scripts/bundle-gate.mjs`**

```js
// scripts/bundle-gate.mjs
// Parses the App Router build output and asserts the phase-11 bundle gates.
// Run AFTER `next build` (reads .next/app-build-manifest.json + .next/static/chunks).

import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, sep, resolve, dirname } from "node:path";
import { gzipSync } from "node:zlib";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const NEXT = join(ROOT, ".next");
const HOME_LIMIT = 170 * 1024; // 170 KB gz Home first-load
const CHUNK_WARN = 30 * 1024; // async chunks >30 KB gz = code-split candidates

const GSAP_RE = /\bgsap\b|ScrollTrigger|gsScope|_gsap\b/;
const THREE_RE = /react-three-fiber|@react-three|three\.module|three\/build|\bTHREE\b/;

function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else if (name.endsWith(".js")) out.push(p);
  }
  return out;
}
const toKey = (abs) => relative(NEXT, abs).split(sep).join("/"); // static/chunks/….js
const gz = (abs) => gzipSync(readFileSync(abs)).length;

const manifest = JSON.parse(
  readFileSync(join(NEXT, "app-build-manifest.json"), "utf8"),
);
const pages = manifest.pages || {};
if (!pages["/page"]) {
  console.error("bundle-gate: /page missing from app-build-manifest.json — run `next build` first.");
  process.exit(1);
}

// First-load JS union across ALL routes (every route is mobile-served).
const firstLoadUnion = new Set();
const perRoute = [];
for (const [key, files] of Object.entries(pages)) {
  const js = files.filter((f) => f.endsWith(".js"));
  js.forEach((f) => firstLoadUnion.add(f));
  perRoute.push({ key, size: js.reduce((s, f) => s + gz(join(NEXT, f)), 0) });
}
perRoute.sort((a, b) => b.size - a.size);

const homeJs = pages["/page"].filter((f) => f.endsWith(".js"));
const homeSize = homeJs.reduce((s, f) => s + gz(join(NEXT, f)), 0);

// Scan every emitted chunk for gsap / three.
const chunks = walk(join(NEXT, "static", "chunks"));
const gsapFiles = [];
const threeFiles = [];
const big = [];
for (const abs of chunks) {
  const src = readFileSync(abs, "utf8");
  const key = toKey(abs);
  if (GSAP_RE.test(src)) gsapFiles.push(key);
  if (THREE_RE.test(src)) threeFiles.push(key);
  const g = gz(abs);
  if (g > CHUNK_WARN && !firstLoadUnion.has(key))
    big.push({ key, kb: g / 1024 });
}

const gsapInFirstLoad = gsapFiles.filter((f) => firstLoadUnion.has(f));
const threeInFirstLoad = threeFiles.filter((f) => firstLoadUnion.has(f));

console.log("--- First-load JS (gz) per route ---");
for (const r of perRoute)
  console.log(`  ${(r.size / 1024).toFixed(1).padStart(7)} KB  ${r.key}`);
console.log(
  `\nHome first-load: ${(homeSize / 1024).toFixed(1)} KB gz (limit ${HOME_LIMIT / 1024} KB)`,
);
console.log(
  `gsap present in ${gsapFiles.length} chunk(s); in first-load: ${gsapInFirstLoad.length}`,
);
console.log(
  `three/R3F present in ${threeFiles.length} chunk(s); in first-load: ${threeInFirstLoad.length}`,
);
if (big.length) {
  console.log("\nAsync chunks >30 KB gz (code-split candidates):");
  big.sort((a, b) => b.kb - a.kb).forEach((b) => console.log(`  ${b.kb.toFixed(1)} KB  ${b.key}`));
}
if (gsapFiles.length === 0)
  console.warn("\nNOTE: gsap not found in any chunk — confirm ScrollFilm actually imports it (else the film is inert).");

const problems = [];
if (homeSize > HOME_LIMIT) {
  const offenders = homeJs
    .map((f) => `${(gz(join(NEXT, f)) / 1024).toFixed(1)} KB  ${f}`)
    .sort()
    .reverse()
    .slice(0, 6)
    .join("\n      ");
  problems.push(
    `Home first-load ${(homeSize / 1024).toFixed(1)} KB > ${HOME_LIMIT / 1024} KB. Largest Home chunks:\n      ${offenders}\n   Fix: dynamic-import the heaviest offender, or code-split any >30 KB chunk.`,
  );
}
if (gsapInFirstLoad.length)
  problems.push(
    `ADR-002 VIOLATION — gsap in shared/first-load:\n      ${gsapInFirstLoad.join("\n      ")}\n   Fix: ALL gsap imports must live inside the ScrollFilm dynamic chunk (next/dynamic), never a shared/static import.`,
  );
if (threeInFirstLoad.length)
  problems.push(
    `ADR-001 VIOLATION — R3F/three in a mobile-served first-load:\n      ${threeInFirstLoad.join("\n      ")}\n   Fix: the shader must be next/dynamic({ ssr:false }) + capability-gated so its chunk is async-only.`,
  );

if (problems.length) {
  console.error("\nBUNDLE GATE FAILED:\n - " + problems.join("\n - "));
  process.exit(1);
}
console.log(
  "\nBUNDLE GATE PASSED: Home ≤170 KB gz · zero gsap in shared/first-load (ADR-002) · shader chunk excluded from every mobile first-load (ADR-001).",
);
```

- [ ] **Step 2: Build then run the gate**

```powershell
Set-Location "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
npm run build
npm run qa:bundle
```
Expected: the per-route first-load table, `Home first-load: <n> KB gz`, `gsap … in first-load: 0`, `three/R3F … in first-load: 0`, then `BUNDLE GATE PASSED`. Any failure prints the exact offending chunk(s) + remediation → Task 9, then re-`build` and re-run `qa:bundle`.

- [ ] **Step 3 (optional, on failure only): human treemap**

```powershell
$env:ANALYZE = "true"; npm run build; Remove-Item Env:\ANALYZE
```
Expected: `@next/bundle-analyzer` opens `client.html`/`nodejs.html` treemaps in the browser — use them to see which module dragged gsap/three/a large lib into first-load, then dynamic-import it.

---

## Task 4 — CLS traces (Home + /platform)

**Files:**
- Create: `scripts/cls-trace.mjs`

Measures Cumulative Layout Shift (session-window algorithm, matching Lighthouse) while scrolling the full page, on Home + /platform at both 1440 and 375. Gate: CLS <0.1 on every measurement. The known risks: the pinned ScrollFilm wrapper and the metric count-ups.

- [ ] **Step 1: Author `scripts/cls-trace.mjs`**

```js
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
```

- [ ] **Step 2: Run it**

```powershell
Set-Location "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
npm run qa:cls
```
Expected: 4 rows (`/` + `/platform`, desktop + mobile) all `PASS`, then `CLS GATE PASSED`. Any `FAIL ≥0.1` → apply the remediation in the failure message (Task 9), re-run.

---

## Task 5 — Keyboard + ARIA pass (axe-core over the interactive surfaces)

**Files:**
- Create: `scripts/a11y-audit.mjs`

Runs axe-core on every interactive surface and asserts: no serious/critical violations; a visible aurum `:focus-visible` ring appears on keyboard focus; the FAQ accordion toggles `aria-expanded`; tab components expose `role="tab"` + an `aria-selected` tab; the multi-step demo form has no keyboard trap. Surfaces: Nav (`/`), FAQ accordion + pricing table (`/pricing`), demo multi-step form (`/demo`), ScenarioDemo tabs (`/platform`), switcher tabs (`/solutions`), Customers card links (`/customers`).

- [ ] **Step 1: Author `scripts/a11y-audit.mjs`**

```js
// scripts/a11y-audit.mjs
// axe-core + keyboard/ARIA checks over the interactive surfaces (production
// server, 1440px). serious/critical axe violations and structural failures are
// hard fails; "not found" checks are warnings for boss follow-up.

import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { BASE_URL, ROOT, waitForServer, routeToSlug } from "./_qa-helpers.mjs";

const OUT = join(ROOT, "design", "reports", "a11y");
// aurum (#C9A961) / aurum-deep (#9C7C3C) — the only allowed focus-ring colors.
const AURUM = new Set(["rgb(201, 169, 97)", "rgb(156, 124, 60)"]);

const SURFACES = [
  { path: "/", checks: ["focusring"] }, // Nav
  { path: "/pricing", checks: ["focusring", "faq"] }, // FAQ accordion + table
  { path: "/demo", checks: ["focusring", "form"] }, // multi-step form
  { path: "/platform", checks: ["focusring", "tabs"] }, // ScenarioDemo tabs
  { path: "/solutions", checks: ["focusring", "tabs"] }, // switcher tabs
  { path: "/customers", checks: ["focusring"] }, // card links
];

async function firstFocusRing(page) {
  for (let i = 0; i < 8; i++) {
    await page.keyboard.press("Tab");
    const info = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return null;
      const s = getComputedStyle(el);
      return { style: s.outlineStyle, color: s.outlineColor };
    });
    if (info && info.style !== "none" && AURUM.has(info.color)) return true;
  }
  return false;
}

async function main() {
  await waitForServer();
  mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const failures = [];
  const warnings = [];

  for (const s of SURFACES) {
    const page = await context.newPage();
    await page.goto(BASE_URL + s.path, { waitUntil: "networkidle", timeout: 45000 });
    await page.evaluate(() => document.fonts && document.fonts.ready).catch(() => {});

    // 1. axe-core
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "best-practice"])
      .analyze();
    writeFileSync(
      join(OUT, routeToSlug(s.path) + ".json"),
      JSON.stringify(results.violations, null, 2),
      "utf8",
    );
    const blocking = results.violations.filter(
      (v) => v.impact === "serious" || v.impact === "critical",
    );
    if (blocking.length)
      failures.push(`${s.path}: axe ${blocking.length} serious/critical — ${blocking.map((v) => v.id).join(", ")}`);
    const minor = results.violations.filter(
      (v) => v.impact === "moderate" || v.impact === "minor",
    );
    if (minor.length)
      warnings.push(`${s.path}: axe ${minor.length} moderate/minor — ${minor.map((v) => v.id).join(", ")}`);

    // 2. aurum focus-visible ring
    if (s.checks.includes("focusring")) {
      if (!(await firstFocusRing(page)))
        failures.push(`${s.path}: no aurum :focus-visible ring found in first 8 tab stops`);
    }

    // 3. FAQ accordion aria-expanded toggles on Enter
    if (s.checks.includes("faq")) {
      const trigger = page.locator("[aria-expanded]").first();
      if (await trigger.count()) {
        const before = await trigger.getAttribute("aria-expanded");
        await trigger.focus();
        await page.keyboard.press("Enter");
        await page.waitForTimeout(300);
        const after = await trigger.getAttribute("aria-expanded");
        if (before === after)
          failures.push(`${s.path}: FAQ aria-expanded did not toggle on Enter (${before} -> ${after})`);
      } else {
        warnings.push(`${s.path}: no [aria-expanded] accordion trigger found`);
      }
    }

    // 4. tablist has role=tab + an aria-selected tab
    if (s.checks.includes("tabs")) {
      const n = await page.getByRole("tab").count();
      if (n === 0) {
        warnings.push(`${s.path}: no role=tab elements found`);
      } else if ((await page.getByRole("tab", { selected: true }).count()) === 0) {
        failures.push(`${s.path}: tablist has no aria-selected tab`);
      }
    }

    // 5. multi-step form: no keyboard trap (20 tabs must reach ≥3 distinct stops)
    if (s.checks.includes("form")) {
      if ((await page.locator("input, textarea, select, button").count()) === 0)
        warnings.push(`${s.path}: no form controls found`);
      const seen = new Set();
      for (let i = 0; i < 20; i++) {
        await page.keyboard.press("Tab");
        const id = await page.evaluate(() => {
          const e = document.activeElement;
          return e
            ? e.tagName + ":" + (e.getAttribute("name") || e.textContent || "").slice(0, 20)
            : "";
        });
        seen.add(id);
      }
      if (seen.size < 3)
        failures.push(`${s.path}: possible keyboard trap (only ${seen.size} distinct focus stops in 20 tabs)`);
    }

    await page.close();
  }

  await browser.close();
  if (warnings.length) {
    console.warn("WARNINGS (boss follow-up — a surface control was not found where expected):");
    warnings.forEach((w) => console.warn("  - " + w));
  }
  if (failures.length) {
    console.error("\nA11Y/KEYBOARD GATE FAILED:");
    failures.forEach((f) => console.error("  - " + f));
    process.exit(1);
  }
  console.log(
    "\nA11Y/KEYBOARD GATE PASSED: axe clean (no serious/critical), aurum focus rings present, aria roles correct, no keyboard traps.",
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
```

- [ ] **Step 2: Run it**

```powershell
Set-Location "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
npm run qa:a11y
```
Expected: `A11Y/KEYBOARD GATE PASSED`. Per-surface axe violations are written to `design/reports/a11y/<slug>.json`. Any hard failure → Task 9 (a11y branch: add labels/roles, fix contrast, ensure the global `:focus-visible` aurum outline applies to the failing element), re-run. Investigate every WARNING with the boss — a "not found" control may be a real ARIA gap, not a script miss.

---

## Task 6 — R2-1 full-site sweep (24 routes × 2 widths × normal + reduced-motion)

**Files:**
- Create: `scripts/qa-sweep.mjs`

For **all 24 routes** (enumerated from the live sitemap + the not-found route, cross-checked against `design/linkmap.md`), at 1440px and 375px: (a) normal full-page screenshot, (b) reduced-motion full-page screenshot, (c) assert **zero console errors** per route. Fails on any console error or route drift.

- [ ] **Step 1: Author `scripts/qa-sweep.mjs`**

```js
// scripts/qa-sweep.mjs
// R2-1 site-wide sweep. Enumerates every route from the SAME registry the
// sitemap uses (live /sitemap.xml) + the not-found route, cross-checked against
// design/linkmap.md (no drift). For each route × {1440,375} × {normal,reduce}:
// scroll the full page, screenshot it, and record console errors. Fails on any
// console error or route drift.

import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { ROOT, waitForServer, autoScroll, enumerateRoutes } from "./_qa-helpers.mjs";

const OUT = join(ROOT, "design", "reports", "qa");
// Justified, documented console-noise exceptions ONLY. Keep empty unless a
// benign message is explained here. Real errors must never be whitelisted.
const IGNORE = [/* e.g. /Download the React DevTools/ */];

const WIDTHS = [
  { tag: "desktop", width: 1440, height: 900 },
  { tag: "mobile", width: 375, height: 812 },
];
const MODES = [
  { rm: false, suffix: "" },
  { rm: true, suffix: "-rm" },
];

async function main() {
  await waitForServer();
  mkdirSync(OUT, { recursive: true });
  const { routes, drift, missingInSitemap, extraInSitemap, contentCount } =
    await enumerateRoutes();

  console.log(`Enumerated ${routes.length} routes (${contentCount} from sitemap + 1 not-found).`);
  if (drift) {
    console.error("ROUTE DRIFT vs design/linkmap.md (R2-6):");
    if (missingInSitemap.length) console.error("  in linkmap, NOT in sitemap:", missingInSitemap.join(", "));
    if (extraInSitemap.length) console.error("  in sitemap, NOT in linkmap:", extraInSitemap.join(", "));
  }
  if (routes.length !== 24) console.error(`WARNING: expected 24 routes, got ${routes.length}.`);

  const browser = await chromium.launch();
  const errorsByRoute = {};
  let shots = 0;

  for (const mode of MODES) {
    const context = await browser.newContext({
      reducedMotion: mode.rm ? "reduce" : "no-preference",
    });
    for (const w of WIDTHS) {
      for (const route of routes) {
        const page = await context.newPage();
        await page.setViewportSize({ width: w.width, height: w.height });
        const errs = [];
        page.on("console", (m) => {
          if (m.type() === "error" && !IGNORE.some((re) => re.test(m.text())))
            errs.push(m.text());
        });
        page.on("pageerror", (e) => errs.push("pageerror: " + e.message));
        try {
          await page.goto(route.url, { waitUntil: "networkidle", timeout: 45000 });
        } catch (e) {
          errs.push("nav: " + String(e));
        }
        await page.evaluate(() => document.fonts && document.fonts.ready).catch(() => {});
        await autoScroll(page);
        await page.waitForTimeout(400);
        await page
          .screenshot({
            path: join(OUT, `${route.slug}-${w.tag}${mode.suffix}.png`),
            fullPage: true,
          })
          .catch(() => {});
        shots++;
        errorsByRoute[route.slug] = [
          ...new Set([...(errorsByRoute[route.slug] || []), ...errs]),
        ];
        await page.close();
      }
    }
    await context.close();
  }
  await browser.close();

  const withErrors = Object.entries(errorsByRoute).filter(([, e]) => e.length);
  console.log(`\nCaptured ${shots} screenshots -> ${OUT}`);
  console.log(`Console-clean routes: ${routes.length - withErrors.length}/${routes.length}`);

  if (drift) {
    console.error("\nSWEEP FAILED: route drift (see above) — reconcile sitemap.ts with design/linkmap.md.");
    process.exit(1);
  }
  if (withErrors.length) {
    console.error("\nSWEEP FAILED: console errors detected:");
    for (const [slug, e] of withErrors) {
      console.error(`  ${slug}:`);
      e.forEach((x) => console.error("    - " + x));
    }
    process.exit(1);
  }
  console.log(
    "\nSWEEP PASSED: 24 routes × 2 widths × 2 motion modes, zero console errors, no drift.",
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
```

- [ ] **Step 2: Run it**

```powershell
Set-Location "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
npm run qa:sweep
```
Expected: `Enumerated 24 routes …`, `Captured 96 screenshots`, `Console-clean routes: 24/24`, `SWEEP PASSED`. The 96 PNGs (`design/reports/qa/<slug>-{desktop,mobile}{,-rm}.png`) feed the Task 7 D5 audit. Any console error / drift → fix (Task 9), re-run.

- [ ] **Step 3: Confirm the on-disk screenshot count**

```powershell
$pngs = (Get-ChildItem "design\reports\qa" -Filter "*.png").Count
"sweep PNGs: $pngs (expect 96 = 24 routes x 2 widths x 2 modes)"
```
Expected: `96`. A short count means a route failed to render — investigate before the D5 pass (a partial screenshot set invalidates the audit).

---

## Task 7 — D5 believability audit (manual, over the sweep screenshots)

**Files:**
- Create: `design/reports/D5-final-audit.md`

Re-run the `believability-audit-v2.md` method as skeptical CTO × Awwwards judge across **all 24 routes** using the Task 6 screenshots. Score each route on the eight audit-v2 dimensions plus the phase-11 cross-cutting checks, and produce a ranked fix list. `/solutions` is included explicitly (ADR-004: no export baseline — judged on the tokens + solutions-template header pattern, boss-reviewed).

- [ ] **Step 1: Author the audit template `design/reports/D5-final-audit.md`**

```markdown
# D5 FINAL — Believability Audit (all 24 rendered routes, phase-11)
Reviewers: skeptical enterprise CTO × Awwwards judge × brand editor. Bar: Linear/Stripe craft, $1B claim.
Method: score each route 1–10 per dimension from design/reports/qa/<slug>-{desktop,mobile}{,-rm}.png
(the phase-11 sweep). This re-runs design/believability-audit-v2.md across EVERY route (templated
pages are where drift hides), at 1440px AND 375px, in normal + reduced-motion.

## Cross-cutting rules being judged (the phase-11 bar)
- ACCENT DISCIPLINE: aurum appears at most ONCE per viewport (tokens.md §1). Count gold hits in the
  first fold of both desktop and mobile shots. >1 = a P0 accent finding.
- SIGNAL GREEN is live-only: #46C288 appears only on genuinely live elements (ticker dot, schematic
  nodes, heartbeat baseline). Any decorative green = finding.
- INTERIOR CALMER THAN HOME: interior pages carry less motion/atmosphere than Home (calmer mandate).
- 375 == 1440: the mobile shot must read as the same quality tier as desktop, not a degraded reflow.
- REDUCED-MOTION PARITY: the -rm shots must be complete, legible, and on-brand (no content stuck at
  opacity 0, no collapsed layout) — a static state is a designed state, not an accident.

## Scorecard (1–10 per dimension; note the viewport if a score differs 1440 vs 375)

| # | Route | Light/Depth | Typography | Accent discipline | Density | Matter | Copy fit | Believability | Mobile | Notes |
|---|-------|-------------|------------|-------------------|---------|--------|----------|---------------|--------|-------|
| 1  | `/`                              |  |  |  |  |  |  |  |  |  |
| 2  | `/platform`                      |  |  |  |  |  |  |  |  |  |
| 3  | `/solutions` (ADR-004, no baseline — boss-reviewed) |  |  |  |  |  |  |  |  |  |
| 4  | `/solutions/finance`             |  |  |  |  |  |  |  |  |  |
| 5  | `/solutions/healthcare`          |  |  |  |  |  |  |  |  |  |
| 6  | `/solutions/energy`              |  |  |  |  |  |  |  |  |  |
| 7  | `/solutions/logistics`           |  |  |  |  |  |  |  |  |  |
| 8  | `/solutions/insurance`           |  |  |  |  |  |  |  |  |  |
| 9  | `/customers`                     |  |  |  |  |  |  |  |  |  |
| 10 | `/customers/castellan-energy`    |  |  |  |  |  |  |  |  |  |
| 11 | `/customers/marren-health`       |  |  |  |  |  |  |  |  |  |
| 12 | `/customers/arclight-logistics`  |  |  |  |  |  |  |  |  |  |
| 13 | `/pricing`                       |  |  |  |  |  |  |  |  |  |
| 14 | `/company`                       |  |  |  |  |  |  |  |  |  |
| 15 | `/security`                      |  |  |  |  |  |  |  |  |  |
| 16 | `/demo`                          |  |  |  |  |  |  |  |  |  |
| 17 | `/blog`                          |  |  |  |  |  |  |  |  |  |
| 18 | `/blog/the-audit-is-the-product` |  |  |  |  |  |  |  |  |  |
| 19 | `/blog/why-we-bill-on-runs-not-seats` |  |  |  |  |  |  |  |  |  |
| 20 | `/blog/the-60-ceiling`           |  |  |  |  |  |  |  |  |  |
| 21 | `/legal/privacy`                 |  |  |  |  |  |  |  |  |  |
| 22 | `/legal/terms`                   |  |  |  |  |  |  |  |  |  |
| 23 | `/legal/dpa`                     |  |  |  |  |  |  |  |  |  |
| 24 | `not-found` (404)                |  |  |  |  |  |  |  |  |  |

## Confirm the four audit-v2 P0 fixes held in the built site
- [ ] P0-1 Pricing: feature-list bullet dashes are paper-faint (#56544D), NOT aurum; aurum only on the
      Compound tier "MOST COMMON" label + top-edge rule.
- [ ] P0-2 Customers: "READ THE CASE STUDY →" is ink at rest (#E9E4D8) + hairline underline; aurum on hover only.
- [ ] P0-3 Switcher tabs (solutions/customers-case-study/blog-post/legal): selected tab = hairline-strong
      border + graphite fill, NO aurum. Each page keeps exactly ONE eyebrow-index aurum moment.
- [ ] P0-4 Nav parity: Security link present on /demo; 404 carries the full nav.

## Ranked fix list (output of the pass)
Rank each finding P0 (breaks the billion-dollar restraint) → P1 (craft gap) → P2 (polish), with the
route, viewport, the exact token/element, and the minimal fix. Each becomes a Task 9 fix-loop item.

| Rank | Route / viewport | Finding | Minimal fix | Status (fixed / deferred) |
|------|------------------|---------|-------------|---------------------------|
|      |                  |         |             |                           |

## Verdict
- [ ] Every route ≥7 believability, ≥8 copy fit, accent discipline ≥8 (≤1 aurum/viewport everywhere).
- [ ] Interior pages read calmer than Home; signal-green live-only; 375 matches 1440 quality; -rm shots clean.
- [ ] All P0 findings fixed (or explicitly deferred with boss sign-off). P1/P2 ranked for follow-up.
```

- [ ] **Step 2: Run the audit** — open each route's four sweep PNGs (`-desktop`, `-mobile`, `-desktop-rm`, `-mobile-rm`) and fill every cell. For `/solutions`, the boss reviews its 1440px + 375px shots directly (ADR-004 — no automated baseline compare). Count aurum hits in the first fold of each viewport; log every >1 as a P0 accent finding.

- [ ] **Step 3: Populate the ranked fix list** and route each P0 into the Task 9 fix loop. Leave P1/P2 items ranked with a status of `deferred` unless trivially fixable.

---

## Task 8 — Safari / iOS walkthrough checklist

**Files:**
- Create: `design/reports/safari-ios-checklist.md`

A manual walkthrough of the behaviors that only Safari/iOS surfaces — WebKit autoplay policy, backdrop-blur perf, and the ScrollFilm pin (first tested in phase-04). No automation; this is a real-device / Safari-desktop pass.

- [ ] **Step 1: Author `design/reports/safari-ios-checklist.md`**

```markdown
# Safari / iOS Manual Walkthrough — phase-11
Run in Safari (macOS) AND on a real iPhone (or iOS Simulator) against the production server /
preview. The desktop-only WebGL shader (ADR-001) is NOT served to iOS — iOS must fall back to the
canvas ParticleField, so the checks below focus on that fallback + WebKit-specific behavior.

## Autoplay & media policy (WebKit is strict)
- [ ] Any `<video>` (hero/dashboard loops) is `muted` + `playsinline` + `autoPlay` and actually plays
      on iOS Safari (WebKit blocks non-muted / non-inline autoplay). If it does not play, it must show
      a clean poster frame, not a black box or a play-button chrome.
- [ ] Canvas ParticleField animates on iOS (it is the shader fallback there) and does NOT pin the CPU
      / spin the fans — DPR capped at 1.5, IntersectionObserver + visibility pause working.
- [ ] `prefers-reduced-motion` (iOS Settings → Accessibility → Motion → Reduce Motion) freezes canvas +
      Framer loops to their defined static state; the page stays complete and legible.

## Rendering / performance (WebKit)
- [ ] backdrop-blur surfaces (DashboardInGlass glass, condensed nav) render crisp with no visible
      banding or repaint jank while scrolling on iOS. If they stutter, reduce blur radius or swap to a
      pre-blurred layer on iOS only.
- [ ] The film grain SVG (feTurbulence, opacity 0.03) renders without a gray wash or a moiré on Retina.
- [ ] Metric platinum gradient (65% floor) shows no banding on the P3 iPhone display.

## ScrollFilm pin (cross-ref phase-04 — iOS pin was FIRST tested there)
- [ ] Home + /platform pinned ScrollFilm sections pin/unpin smoothly on iOS Safari with no rubber-band
      overscroll fighting the pin, no jump when the URL bar shows/hides, and no `100vh` gap (use the
      phase-04 iOS handling — dvh/pre-sized wrapper). Re-confirm the phase-04 fix still holds in the
      built site; if it regressed, that is a phase-04 defect surfaced here.
- [ ] Mobile Safari uses the NO-PIN stacked-reveal fallback (ADR-002) — confirm the film degrades to
      stacked chapters on the phone, not a broken pin.
- [ ] Lenis smooth-scroll feels right on iOS (no double-scroll / momentum fight); native momentum on
      overflow regions still works.

## Wayfinding / chrome
- [ ] Nav condense, the demo CTA, and the ticker behave at iPhone widths; responsive floors from
      tokens.md §8.9 (nav text links hidden <720px, ticker rate counter hidden <640px) trigger correctly.

## Verdict
- [ ] No iOS-only breakage. Any finding logged into the Task 9 fix loop (or, if it is a pin regression,
      back to the phase-04 owner). The site degrades gracefully on weak Wi-Fi (shader off, particles
      static) and stays fully functional.
```

- [ ] **Step 2: Walk it** on Safari + a real iOS device (or Simulator) and tick every box. Log findings into the Task 9 fix loop.

---

## Task 9 — Fix loop (minimal-diff; re-run only the failed gate)

**Files:** varies per finding (product code under `src/`, `next.config.ts`, or `src/data/*`). Every edit obeys `minimal-diff-editor` — smallest change that clears the gate.

The phase does not exit until every gate is green. For each failure, apply the matching remediation, then re-run **only that gate's command** (a full re-sweep is unnecessary unless the fix touched shared chrome).

- [ ] **Lighthouse perf <90** → check the report's opportunities: use `next/image` with explicit `sizes` + `priority` only on the LCP image; ensure `next/font` `display: swap` (no FOIT); defer/dynamic-import anything non-critical; confirm the shader/particles are NOT running on the mobile audit (ADR-001 gate). Re-run: `npm run qa:lighthouse; npm run qa:lh-gate`.
- [ ] **Lighthouse a11y <90** → fix from the report: color-contrast (paper-dim/paper-faint on ink must clear 4.5:1 for body text), missing form labels / `aria-label`, image `alt`, heading order, link names. Re-run the two Lighthouse commands.
- [ ] **Bundle Home >170 KB** → dynamic-import the largest Home first-load offender the gate printed; code-split any >30 KB async chunk. Re-run: `npm run build; npm run qa:bundle`.
- [ ] **Bundle gsap in shared/first-load (ADR-002)** → find the static `import ... from "gsap"` that leaked into a shared module and move ALL gsap usage inside the `ScrollFilm` `next/dynamic` chunk. Re-`build` + `qa:bundle`.
- [ ] **Bundle three/R3F in a first-load (ADR-001)** → ensure `InkFluidLayer` is `next/dynamic({ ssr:false })` and only referenced behind the capability gate, never statically imported by a page/layout. Re-`build` + `qa:bundle`.
- [ ] **CLS ≥0.1** → pre-size the offender: ScrollFilm pin wrapper `min-height:400vh`; count-ups `tabular-nums` + a reserved min-width; explicit width/height on any late media. Re-run: `npm run qa:cls`.
- [ ] **A11y/keyboard fail** → add the missing role/label; ensure the global `:focus-visible` aurum outline (tokens.md §8.3) applies to the failing control; fix `aria-expanded`/`aria-selected` wiring; break any keyboard trap. Re-run: `npm run qa:a11y`.
- [ ] **Sweep console error** → open the offending route, reproduce, fix the root cause (hydration mismatch, undefined data access, missing key). Never whitelist a real error in `IGNORE`. Re-run: `npm run qa:sweep`.
- [ ] **Sweep route drift** → reconcile phase-10's `sitemap.ts` with `design/linkmap.md` so both list the identical route set (R2-6). Re-run: `npm run qa:sweep`.
- [ ] **D5 P0 finding** → apply the minimal token/element fix from the ranked list (usually an accent-discipline swap: aurum → paper-faint / hairline-strong per the audit-v2 P0 pattern). Re-screenshot the affected route (`npm run qa:sweep`) and re-score that row.
- [ ] **Safari/iOS finding** → apply the WebKit-specific fix (muted+playsinline, reduced blur, dvh pin sizing); if it is a ScrollFilm pin regression, hand back to the phase-04 owner. Re-walk that section.
- [ ] **Loop until clean:** re-run every gate once more end-to-end after the last fix, confirming all seven are green simultaneously (a fix for one gate must not regress another).

---

## Task 10 — STOP — boss review + git commit

**Files:** none — this is the boss gate. Workers NEVER run git.

- [ ] **Worker STOPs** and reports to the boss: the Lighthouse table (4× PASS), the bundle gate output (Home KB, gsap/three in first-load = 0), the CLS rows (all <0.1), the a11y result + any warnings, the sweep result (96 PNGs, 24/24 console-clean, no drift), the D5 ranked fix list (P0s fixed), and the Safari/iOS checklist verdict.

- [ ] **BOSS re-verifies every gate end-to-end** (Terminal A running `npm run build && npm run start`, Terminal B):
```powershell
Set-Location "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
npm run build
npm run qa:bundle
npm run qa:lighthouse; npm run qa:lh-gate
npm run qa:cls
npm run qa:a11y
npm run qa:sweep
"sweep PNGs: $((Get-ChildItem "design\reports\qa" -Filter "*.png").Count) (expect 96)"
Test-Path "design\reports\D5-final-audit.md","design\reports\safari-ios-checklist.md"
```
Expected: `BUNDLE GATE PASSED` · `LIGHTHOUSE GATE PASSED` · `CLS GATE PASSED` · `A11Y/KEYBOARD GATE PASSED` · `SWEEP PASSED` · `96` · two `True`.

- [ ] **BOSS reviews the diffs**: the six QA scripts + helper, the `next.config.ts` analyzer wrap, the `package.json` additions, the `.gitignore` block, and every minimal-diff product fix from Task 9. Confirm no fix regressed another gate and no `IGNORE` entry hides a real error.

- [ ] **BOSS commits** (the only git commit in this phase):
```powershell
git add -A
git status   # sanity: QA scripts + the two .md reports staged; design/reports/qa/*.png + *.json NOT staged
git commit -m "$(@'
Phase-11: performance + full-site QA & believability (final pre-deploy gate)

- scripts/_qa-helpers.mjs + six gate scripts (lighthouse-mobile, lh-gate,
  bundle-gate, cls-trace, a11y-audit, qa-sweep)
- Lighthouse mobile >=90 perf AND a11y on /, /platform, /pricing, /customers/castellan-energy
- bundle gate: Home <=170KB gz; zero gsap in shared/first-load (ADR-002);
  R3F/three shader chunk async-only, excluded from mobile first-load (ADR-001)
- CLS <0.1 on Home + /platform (desktop + mobile)
- axe-core + keyboard/ARIA clean over Nav/FAQ/demo-form/ScenarioDemo/switcher/pricing
- R2-1 sweep: 24 routes x {1440,375} x {normal,reduced-motion}, zero console errors, no drift
- design/reports/D5-final-audit.md (24-route believability, P0 fixes verified) + safari-ios-checklist.md
- fixes applied via minimal-diff; all seven gates green

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>
'@)"
```

**Exit criteria (all must hold before phase-12 deploy):**
- Lighthouse mobile ≥90 performance AND ≥90 accessibility on the 4 gated routes.
- Bundle gates pass: Home first-load ≤170 KB gz; zero gsap in any shared/first-load chunk; shader chunk excluded from every mobile-served first-load.
- CLS <0.1 on Home + /platform (both viewports).
- axe-core clean (no serious/critical) with aurum focus rings, correct ARIA roles, no keyboard traps.
- All 24 routes screenshotted at 1440px + 375px in normal + reduced-motion (96 PNGs) with zero console errors and no route drift.
- `design/reports/D5-final-audit.md` written; every P0 finding fixed (or deferred with boss sign-off); P1/P2 ranked.
- `design/reports/safari-ios-checklist.md` walked; no iOS-only breakage.
- Phase committed by the boss. Next: phase-12 (deploy) — runs only on the user's go.
```