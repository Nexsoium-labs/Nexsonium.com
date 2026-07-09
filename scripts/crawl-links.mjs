// scripts/crawl-links.mjs
// Phase-02 gate (and re-run at phase-10 covering the completed site):
// `next build` -> `next start` -> BFS-crawl every internal <a href> from
// `/`, assert every response is 200, separately probe an unknown route for
// a real 404, print the full route list, and FAIL (exit 1) if any link is
// dead or the total route count != 24 (design/linkmap.md).
//
// Run:  npm run crawl

import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";

const PORT = 4310;
const ORIGIN = `http://localhost:${PORT}`;
const EXPECTED_ROUTE_COUNT = 24; // 23 content routes + 404, design/linkmap.md
const HREF_RE = /<a\s+[^>]*?href="([^"]+)"/gi;
const FETCH_TIMEOUT_MS = 15000; // fail fast — a hung route must error, never block the BFS forever

// fetch with a hard timeout so one non-responding route can't wedge the whole crawl.
function fetchT(url) {
  return fetch(url, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
}

function isInternal(href) {
  if (!href) return false;
  if (href.startsWith("#")) return false;
  if (href.startsWith("mailto:") || href.startsWith("tel:")) return false;
  if (/^https?:\/\//i.test(href) && !href.startsWith(ORIGIN)) return false;
  return true;
}

function normalize(href) {
  const withoutOrigin = href.startsWith(ORIGIN) ? href.slice(ORIGIN.length) : href;
  const withoutHash = withoutOrigin.split("#")[0];
  const withoutQuery = withoutHash.split("?")[0];
  if (withoutQuery === "") return "/";
  return withoutQuery.length > 1 && withoutQuery.endsWith("/")
    ? withoutQuery.slice(0, -1)
    : withoutQuery;
}

async function waitForServer(maxAttempts = 60) {
  for (let i = 0; i < maxAttempts; i++) {
    try {
      const res = await fetchT(ORIGIN + "/");
      if (res.ok || res.status === 404) return true;
    } catch {
      // server not up yet — keep polling
    }
    await sleep(1000);
  }
  throw new Error(`Server did not become ready on ${ORIGIN} within ${maxAttempts}s`);
}

async function crawlSite() {
  const visited = new Set();
  const queue = ["/"];
  const failures = [];

  while (queue.length > 0) {
    const path = queue.shift();
    if (visited.has(path)) continue;
    visited.add(path);

    let res;
    try {
      res = await fetchT(ORIGIN + path);
    } catch (err) {
      failures.push(`${path} :: fetch threw ${err}`);
      continue;
    }

    if (res.status !== 200) {
      failures.push(`${path} :: HTTP ${res.status}`);
      continue;
    }

    const html = await res.text();
    let match;
    while ((match = HREF_RE.exec(html)) !== null) {
      const raw = match[1];
      if (!isInternal(raw)) continue;
      const asAbsolute = raw.startsWith("/") || raw.startsWith("http") ? raw : `/${raw}`;
      const next = normalize(asAbsolute);
      if (!visited.has(next) && !queue.includes(next)) {
        queue.push(next);
      }
    }
  }

  return { visited, failures };
}

async function check404() {
  const res = await fetchT(ORIGIN + "/this-route-does-not-exist-nx-404-probe");
  return res.status === 404;
}

function run(cmd, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { stdio: "inherit", shell: true });
    child.on("exit", (code) =>
      code === 0 ? resolve() : reject(new Error(`${cmd} ${args.join(" ")} exited ${code}`)),
    );
  });
}

async function main() {
  console.log("crawl-links: building...");
  await run("npm", ["run", "build"]);

  console.log("crawl-links: starting production server on", ORIGIN);
  const server = spawn("npx", ["next", "start", "-p", String(PORT)], {
    stdio: "inherit",
    shell: true,
  });

  try {
    await waitForServer();

    const { visited, failures } = await crawlSite();
    const has404 = await check404();

    const sortedRoutes = [...visited].sort();
    console.log("\nCrawled routes:");
    for (const route of sortedRoutes) console.log("  " + route);

    const totalRoutes = sortedRoutes.length + (has404 ? 1 : 0);
    console.log(
      `\n${sortedRoutes.length} crawled + ${has404 ? 1 : 0} (404 probe) = ${totalRoutes} total`,
    );

    if (failures.length > 0) {
      console.error("\nDEAD LINKS FOUND:");
      for (const f of failures) console.error("  - " + f);
    }

    if (!has404) {
      failures.push("404 probe :: unknown route did not return HTTP 404");
    }

    if (totalRoutes !== EXPECTED_ROUTE_COUNT) {
      failures.push(
        `route count mismatch :: got ${totalRoutes}, expected ${EXPECTED_ROUTE_COUNT}`,
      );
    }

    if (failures.length > 0) {
      console.error(`\nFAIL — ${failures.length} issue(s). See above.`);
      process.exitCode = 1;
    } else {
      console.log(
        `\nPASS — zero dead links, ${totalRoutes}/${EXPECTED_ROUTE_COUNT} routes verified.`,
      );
    }
  } finally {
    server.kill();
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
