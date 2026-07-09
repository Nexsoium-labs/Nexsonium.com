// scripts/aurum-sweep-capture.mjs
//
// Captures the LIVE built site (not the export/ baselines) at 1440x900
// and 375x812 for every content route, for the Task 8 manual
// aurum-per-viewport + screenshot-eyeball pass. Self-contained: build ->
// next start -> Playwright screenshots -> teardown, same pattern as
// scripts/check-content.mjs and scripts/sitemap-route-gate.mjs.
//
// Run: npm run aurum-sweep

import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import { mkdir } from "node:fs/promises";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const PORT = 4313;
const ORIGIN = `http://localhost:${PORT}`;
const OUT_DIR = resolve(ROOT, "design", "reports", "qa", "aurum-sweep");

const VIEWPORTS = [
  { name: "1440", width: 1440, height: 900 },
  { name: "375", width: 375, height: 812 },
];

function routeToSlug(path) {
  return path === "/" ? "home" : path.replace(/^\//, "").replace(/\//g, "-");
}

async function waitForServer(maxAttempts = 60) {
  for (let i = 0; i < maxAttempts; i++) {
    try {
      const res = await fetch(ORIGIN + "/");
      if (res.ok) return true;
    } catch {
      /* not up yet */
    }
    await sleep(1000);
  }
  throw new Error(`Server did not become ready on ${ORIGIN}`);
}

async function getRoutes() {
  const xml = await (await fetch(ORIGIN + "/sitemap.xml")).text();
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
  return locs.map((u) => {
    try {
      return new URL(u).pathname;
    } catch {
      return u;
    }
  });
}

function run(cmd, args) {
  return new Promise((res, reject) => {
    const child = spawn(cmd, args, { stdio: "inherit", shell: true });
    child.on("exit", (code) =>
      code === 0 ? res() : reject(new Error(`${cmd} ${args.join(" ")} exited ${code}`)),
    );
  });
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });

  console.log("aurum-sweep: building...");
  await run("npm", ["run", "build"]);

  console.log("aurum-sweep: starting production server on", ORIGIN);
  const server = spawn("npx", ["next", "start", "-p", String(PORT)], {
    stdio: "inherit",
    shell: true,
  });

  try {
    await waitForServer();
    const routes = await getRoutes();
    console.log(`aurum-sweep: capturing ${routes.length} routes x ${VIEWPORTS.length} viewports...`);

    const browser = await chromium.launch();

    for (const path of routes) {
      const slug = routeToSlug(path);
      for (const vp of VIEWPORTS) {
        const context = await browser.newContext({
          viewport: { width: vp.width, height: vp.height },
          deviceScaleFactor: 1,
        });
        const page = await context.newPage();
        await page.goto(ORIGIN + path, { waitUntil: "networkidle", timeout: 45000 });
        // scroll to trigger IntersectionObserver reveals before capture
        await page.evaluate(async () => {
          const sleepMs = (ms) => new Promise((r) => setTimeout(r, ms));
          const max = Math.max(document.body.scrollHeight, document.documentElement.scrollHeight);
          for (let y = 0; y < max; y += 800) {
            window.scrollTo(0, y);
            await sleepMs(100);
          }
          window.scrollTo(0, 0);
          await sleepMs(200);
        });
        const outFile = resolve(OUT_DIR, `${slug}-${vp.name}.png`);
        await page.screenshot({ path: outFile, fullPage: true });
        console.log(`  wrote ${outFile}`);
        await context.close();
      }
    }

    await browser.close();
  } finally {
    server.kill();
  }

  console.log(`\naurum-sweep: done. Screenshots in ${OUT_DIR}`);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
