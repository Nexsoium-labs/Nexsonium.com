// scripts/sitemap-route-gate.mjs
//
// R2-6: assert sitemap.ts's URL count equals the live route count. "Live
// route count" means the real crawlable content routes — crawl-links.mjs
// reports "23 crawled + 1 (404 probe) = 24 total", but the +1 is a
// synthetic check that an unknown URL 404s, not a link anyone can
// navigate to, and a sitemap must never list an error page (src/app/
// not-found.tsx already sets robots: {index:false, follow:false}, Task 1
// Step 15). So this gate compares: sitemap.xml <loc> count === the
// BFS-crawled real internal-link count (excludes the synthetic probe).
// See Design decision D2 for the full reasoning.
//
// Run: npm run sitemap-gate

import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const PORT = 4311;
const ORIGIN = `http://localhost:${PORT}`;
const HREF_RE = /<a\s+[^>]*?href="([^"]+)"/gi;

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
      const res = await fetch(ORIGIN + "/");
      if (res.ok) return true;
    } catch {
      /* not up yet */
    }
    await sleep(1000);
  }
  throw new Error(`Server did not become ready on ${ORIGIN}`);
}

async function crawlContentRoutes() {
  const visited = new Set();
  const queue = ["/"];
  while (queue.length > 0) {
    const path = queue.shift();
    if (visited.has(path)) continue;
    visited.add(path);
    let res;
    try {
      res = await fetch(ORIGIN + path);
    } catch {
      continue;
    }
    if (res.status !== 200) continue;
    const html = await res.text();
    let match;
    while ((match = HREF_RE.exec(html)) !== null) {
      const raw = match[1];
      if (!isInternal(raw)) continue;
      const asAbsolute = raw.startsWith("/") || raw.startsWith("http") ? raw : `/${raw}`;
      const next = normalize(asAbsolute);
      if (!visited.has(next) && !queue.includes(next)) queue.push(next);
    }
  }
  return visited;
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
  console.log("sitemap-gate: building...");
  await run("npm", ["run", "build"]);

  console.log("sitemap-gate: starting production server on", ORIGIN);
  const server = spawn("npx", ["next", "start", "-p", String(PORT)], {
    stdio: "inherit",
    shell: true,
  });

  try {
    await waitForServer();

    const crawled = await crawlContentRoutes();
    const crawledCount = crawled.size;

    const xml = await (await fetch(ORIGIN + "/sitemap.xml")).text();
    const sitemapPaths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => {
      try {
        return new URL(m[1].trim()).pathname.replace(/\/$/, "") || "/";
      } catch {
        return m[1].trim();
      }
    });
    const sitemapSet = new Set(sitemapPaths);
    const sitemapCount = sitemapSet.size;

    console.log(`\nCrawled content routes (${crawledCount}):`);
    for (const r of [...crawled].sort()) console.log("  " + r);
    console.log(`\nSitemap URLs (${sitemapCount}):`);
    for (const r of [...sitemapSet].sort()) console.log("  " + r);

    const missingInSitemap = [...crawled].filter((r) => !sitemapSet.has(r));
    const extraInSitemap = [...sitemapSet].filter((r) => !crawled.has(r));

    const linkmapPath = resolve(ROOT, "design", "linkmap.md");
    let linkmapPaths = [];
    try {
      const md = readFileSync(linkmapPath, "utf8");
      linkmapPaths = [
        ...new Set(
          [...md.matchAll(/`(\/[^`#]*)`/g)].map((m) => m[1].replace(/\/$/, "") || "/"),
        ),
      ].filter((p) => !p.includes(" "));
    } catch {
      console.warn("sitemap-gate: design/linkmap.md not found — skipping the bonus cross-check.");
    }
    const missingInLinkmap = linkmapPaths.filter((p) => !sitemapSet.has(p));
    const extraVsLinkmap = [...sitemapSet].filter((p) => !linkmapPaths.includes(p));

    const failures = [];
    if (sitemapCount !== crawledCount) {
      failures.push(
        `R2-6 GATE FAILED: sitemap has ${sitemapCount} URLs, crawl-links found ${crawledCount} live content routes.`,
      );
    }
    if (missingInSitemap.length) failures.push(`Crawled but NOT in sitemap: ${missingInSitemap.join(", ")}`);
    if (extraInSitemap.length) failures.push(`In sitemap but NOT crawled: ${extraInSitemap.join(", ")}`);
    if (linkmapPaths.length && missingInLinkmap.length) {
      failures.push(`In design/linkmap.md but NOT in sitemap: ${missingInLinkmap.join(", ")}`);
    }
    if (linkmapPaths.length && extraVsLinkmap.length) {
      failures.push(`In sitemap but NOT in design/linkmap.md: ${extraVsLinkmap.join(", ")}`);
    }

    if (failures.length > 0) {
      console.error("\nFAIL:");
      for (const f of failures) console.error("  - " + f);
      process.exitCode = 1;
    } else {
      console.log(
        `\nPASS (R2-6) — sitemap URL count (${sitemapCount}) === live route count (${crawledCount}), both match design/linkmap.md.`,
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
