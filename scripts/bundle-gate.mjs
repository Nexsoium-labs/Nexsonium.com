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
