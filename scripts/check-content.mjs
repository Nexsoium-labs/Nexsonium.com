// scripts/check-content.mjs
//
// Believability gate — PROVENANCE-AWARE, three-register rewrite (supersedes the
// flat "every rendered number must be in one ledger" gate; see ADR-006).
//
// Every numeral rendered on the built, running production site is classified into
// exactly ONE register, and validated accordingly:
//
//   (a) CLAIMS      — business facts. Each appears with exactly ONE value and ONE
//                     meaning everywhere it renders. Outside a simulation subtree,
//                     every numeral MUST be a CLAIM (or an IDENTIFIER, or the
//                     structural 01–09 mono-index).
//   (b) SIMULATION  — decorative live-system flavour (LivingTicker, ScenarioDemo,
//                     DashboardInGlass, ScrollFilm). A simulation numeral may exist
//                     freely, but must NEVER collide with a PROTECTED claim value
//                     under a different meaning.
//   (c) IDENTIFIERS — structural tokens matched by a documented regex (agent ids,
//                     the CIN placeholder, HTTP 404, calendar years, per-run
//                     durations, digit-bearing brand names).
//
// LEDGER LAYOUT CONTRACT (design/copy.md → `## NUMBERS LEDGER`, parsed here):
//   ### REGISTER A — CLAIMS   prose; the gate extracts every numeral in this
//                             subsection (after stripping `§`/`#`/`v` cross-refs
//                             and calendar years) as a CLAIM value. Plus the
//                             design/copy-v1.2-addendum.md LEDGER DELTA (ADD/KEEP).
//   ### REGISTER B — SIMULATION   fenced ```sim-sources``` (files), ```sim-figures```
//                             (non-claim sim constants), ```protected-claims```
//                             and ```consistent-sim``` (claim values a simulation
//                             subtree may surface only with their true meaning).
//   ### REGISTER C — IDENTIFIERS   fenced ```identifiers```; one `scope | regex |
//                             justification` per line (scope ∈ {global, simulation}).
//
// HOW THE FIVE CHECKS MAP TO THE MODEL:
//   1. Animation-aware capture — every page is visited in a
//      newContext({ reducedMotion:"reduce" }) context, which (i) settles every
//      CountUp/MetricCell to its real value instantly and (ii) disables the WebGL
//      hero shader (InkFluidLayer.isCapable() → false), avoiding the headless peg.
//      Count-up subtrees ([data-count]) are stripped from the scanned text and each
//      target is asserted ∈ CLAIMS independently — so a captured 0.0/0.00 is
//      impossible by construction.
//   2. Region-aware numeral scan — text inside [data-simulation] subtrees is checked
//      ONLY for a protected-claim collision; text outside must be CLAIM / IDENTIFIER
//      / mono-index. document.body.innerText is used (not textContent — avoids the
//      JSON-LD <script>, per the original D7 rationale).
//   3. Simulation source validation — src/data/ticker-events.ts and
//      src/data/scenarios.ts are parsed directly; every numeral in a string literal
//      must resolve to a CLAIM, a sim-figure, or an IDENTIFIER (stray → fail).
//   4. Bidirectional — fail if a CLAIM renders NOWHERE on the site; and a simulation
//      numeral colliding with a PROTECTED claim value (different meaning) fails.
//   5. Straight quotes — retained unchanged (tokens.md §2 typographic hygiene).
//
// Run: npm run check-content  (drives its own build + `next start` on :4312).

import { chromium } from "playwright";
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const PORT = 4312;
const ORIGIN = `http://localhost:${PORT}`;

const NUMBER_RE = /\d[\d,]*(?:\.\d+)?/g;
const MONO_INDEX_RE = /^0[1-9]$/;
const STRAIGHT_QUOTE_RE = /['"]/g;
// A `§` reference or slash/comma list of them, e.g. "§3.4" or "§1.1/1.2/1.3" — these
// are documentation cross-refs in the ledger prose, never rendered claim values.
const SECTION_REF_RE = /§\s*\d+(?:\.\d+)*(?:\s*[/,]\s*\d+(?:\.\d+)*)*/g;

const norm = (t) => t.replace(/,/g, "");

function extractTokens(text) {
  const out = [];
  const re = new RegExp(NUMBER_RE.source, "g");
  let m;
  while ((m = re.exec(text)) !== null) {
    const raw = m[0].replace(/^,+|,+$/g, "");
    if (!raw) continue;
    out.push({ raw, norm: norm(raw), index: m.index });
  }
  return out;
}

function ctxAround(text, index, raw) {
  const start = Math.max(0, index - 30);
  const end = Math.min(text.length, index + raw.length + 30);
  return "…" + text.slice(start, end).replace(/\s+/g, " ").trim() + "…";
}

// ---------------------------------------------------------------------------
// 1. Parse the three registers from design/copy.md (+ v1.2 addendum delta).
// ---------------------------------------------------------------------------

function fencedLines(md, tag) {
  const re = new RegExp("```" + tag + "[^\\n]*\\n([\\s\\S]*?)```", "m");
  const m = md.match(re);
  if (!m) return [];
  return m[1]
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
}

const firstToken = (line) => line.split(/\s+/)[0] ?? "";

function parseRegisters() {
  const md = readFileSync(resolve(ROOT, "design", "copy.md"), "utf8");

  // --- REGISTER A — CLAIMS (prose) ---
  const ledgerIdx = md.search(/^## NUMBERS LEDGER/m);
  const ledgerBody = ledgerIdx >= 0 ? md.slice(ledgerIdx) : md;
  const aMatch = ledgerBody.match(/^### REGISTER A[^\n]*\n([\s\S]*?)^### REGISTER B/m);
  const aBody = aMatch ? aMatch[1] : "";
  const claims = new Set();
  const claimsClean = aBody
    .replace(SECTION_REF_RE, " ") // §3.4 / §1.1/1.2/1.3 section (list) refs
    .replace(/#\d+/g, " ") // blog #3 refs
    .replace(/\bv\d+(?:\.\d+)*/gi, " ") // v1.1 version refs
    .replace(/\b20(?:22|26)\b/g, " "); // calendar years live in IDENTIFIERS
  for (const { raw, norm: n } of extractTokens(claimsClean)) {
    if (MONO_INDEX_RE.test(raw)) continue;
    claims.add(n);
  }

  // --- v1.2 addendum LEDGER DELTA (ADD/KEEP rows: blog/legal body numbers) ---
  try {
    const add = readFileSync(resolve(ROOT, "design", "copy-v1.2-addendum.md"), "utf8");
    const afterDelta = add.split(/^## 3\. NUMBERS-LEDGER RECONCILIATION.*/m)[1] ?? "";
    const deltaBody = afterDelta.split(/^## /m)[0] ?? afterDelta;
    for (const line of deltaBody.split("\n")) {
      if (!line.trim().startsWith("|")) continue;
      const cells = line.split("|").map((c) => c.trim()).filter((c) => c.length > 0);
      if (cells.length < 2) continue;
      const numberCell = cells[0];
      const actionCell = cells[cells.length - 1] ?? "";
      if (/^-+$/.test(numberCell)) continue; // markdown separator
      if (/^number$/i.test(numberCell)) continue; // header row
      if (!/^ADD/i.test(actionCell) && !/^KEEP/i.test(actionCell)) continue; // skip N/A / STRIP
      const cleaned = numberCell
        .replace(/\bU\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}\b/g, " ") // CIN placeholder
        .replace(SECTION_REF_RE, " ") // §1.1/1.2/1.3 cross-refs embedded in the cell
        .replace(/#\d+/g, " ")
        .replace(/\b20(?:22|26)\b/g, " "); // years → IDENTIFIERS
      for (const { raw, norm: n } of extractTokens(cleaned)) {
        if (MONO_INDEX_RE.test(raw)) continue;
        claims.add(n);
      }
    }
  } catch {
    console.warn("check-content: design/copy-v1.2-addendum.md not found — skipping LEDGER DELTA.");
  }

  const simFigures = new Set(fencedLines(md, "sim-figures").map((l) => norm(firstToken(l))));
  const protectedClaims = new Set(fencedLines(md, "protected-claims").map((l) => norm(firstToken(l))));
  const consistentSim = new Set(fencedLines(md, "consistent-sim").map((l) => norm(firstToken(l))));
  const notSurfaced = new Set(fencedLines(md, "claims-not-surfaced").map((l) => norm(firstToken(l))));
  const simSources = fencedLines(md, "sim-sources");

  const identifiers = fencedLines(md, "identifiers")
    .map((line) => {
      const parts = line.split("::").map((s) => s.trim());
      return { scope: parts[0], source: parts[1] };
    })
    .filter((id) => id.scope && id.source);

  return { claims, simFigures, protectedClaims, consistentSim, notSurfaced, simSources, identifiers };
}

// ---------------------------------------------------------------------------
// 2. Classification.
// ---------------------------------------------------------------------------

function stripIdentifiers(text, includeSim, identifiers) {
  let cleaned = text;
  let count = 0;
  for (const id of identifiers) {
    if (id.scope !== "global" && !(includeSim && id.scope === "simulation")) continue;
    const matches = cleaned.match(new RegExp(id.source, "g"));
    if (matches) count += matches.length;
    // replace with equal-length blanks so surviving-token indices stay meaningful
    cleaned = cleaned.replace(new RegExp(id.source, "g"), (m) => " ".repeat(m.length));
  }
  return { cleaned, count };
}

// region: "claim" | "sim" | "source"
function classifyBlock(text, region, R) {
  const includeSim = region === "sim" || region === "source";
  const { cleaned, count: identifier } = stripIdentifiers(text, includeSim, R.identifiers);
  const res = { claim: 0, sim: 0, index: 0, identifier, seen: new Set(), offenders: [] };

  for (const tok of extractTokens(cleaned)) {
    if (MONO_INDEX_RE.test(tok.raw)) {
      res.index++;
      continue;
    }
    const n = tok.norm;

    if (region === "claim") {
      if (R.claims.has(n)) {
        res.claim++;
        res.seen.add(n);
      } else {
        res.offenders.push({
          kind: "unledgered-number",
          detail: tok.raw,
          ctx: ctxAround(cleaned, tok.index, tok.raw),
        });
      }
      continue;
    }

    // region === "sim" | "source"
    if (region === "sim" && R.protectedClaims.has(n) && !R.consistentSim.has(n)) {
      res.offenders.push({
        kind: "simulation-claim-collision",
        detail: tok.raw,
        ctx: ctxAround(cleaned, tok.index, tok.raw),
      });
      continue;
    }
    if (R.claims.has(n)) {
      res.claim++;
      res.seen.add(n);
      continue;
    }
    if (R.simFigures.has(n)) {
      res.sim++;
      res.seen.add(n);
      continue;
    }
    if (region === "source") {
      // Source files are static, enumerated content: an unknown number is a stray.
      res.offenders.push({
        kind: "sim-source-stray",
        detail: tok.raw,
        ctx: ctxAround(cleaned, tok.index, tok.raw),
      });
      continue;
    }
    // DOM simulation: an unknown non-claim number is a randomly-generated ticker
    // micro-value (guarded 37–3,899 count / per-run second) — accepted as simulation.
    res.sim++;
    res.seen.add(n);
  }
  return res;
}

// Rendered content from a .ts source file: strip comments first (their prose
// apostrophes and quoted examples are not runtime strings), then take only
// double-quoted string literals (ticker-events.ts / scenarios.ts quote every
// rendered value with "…"; backtick templates carry generator-internal numbers,
// single quotes appear only as contractions inside comments).
function sourceLiterals(src) {
  let s = src.replace(/\/\*[\s\S]*?\*\//g, " "); // block/JSDoc comments
  s = s
    .split("\n")
    .map((line) => {
      const i = line.indexOf("//"); // no rendered string in these files contains "//"
      return i >= 0 ? line.slice(0, i) : line;
    })
    .join("\n");
  const re = /"([^"\\]*(?:\\.[^"\\]*)*)"/g;
  const out = [];
  let m;
  while ((m = re.exec(s)) !== null) out.push(m[1]);
  return out.join("\n");
}

// ---------------------------------------------------------------------------
// 3. Crawl the running site.
// ---------------------------------------------------------------------------

async function waitForServer(maxAttempts = 60) {
  for (let i = 0; i < maxAttempts; i++) {
    try {
      const res = await fetch(ORIGIN + "/", { signal: AbortSignal.timeout(5000) });
      if (res.ok) return true;
    } catch {
      /* not up yet */
    }
    await sleep(1000);
  }
  throw new Error(`Server did not become ready on ${ORIGIN}`);
}

async function getRoutesToCheck() {
  const xml = await (await fetch(ORIGIN + "/sitemap.xml", { signal: AbortSignal.timeout(10000) })).text();
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
  const paths = locs.map((u) => {
    try {
      return new URL(u).pathname;
    } catch {
      return u;
    }
  });
  // not-found copy is real, shipped, user-facing text too — probe it.
  return [...paths, "/this-route-does-not-exist-nx-content-probe"];
}

async function autoScroll(page) {
  await page.evaluate(async () => {
    await new Promise((res) => {
      let total = 0;
      const timer = setInterval(() => {
        window.scrollBy(0, 700);
        total += 700;
        if (total >= document.body.scrollHeight || total > 40000) {
          clearInterval(timer);
          res(undefined);
        }
      }, 40);
    });
  });
  await page.evaluate(() => window.scrollTo(0, 0));
  await sleep(400);
}

function run(cmd, args) {
  return new Promise((res, reject) => {
    const child = spawn(cmd, args, { stdio: "inherit", shell: true });
    child.on("exit", (code) =>
      code === 0 ? res() : reject(new Error(`${cmd} ${args.join(" ")} exited ${code}`)),
    );
  });
}

function killTree(child) {
  if (!child || !child.pid) return;
  try {
    if (process.platform === "win32") {
      spawn("taskkill", ["/pid", String(child.pid), "/T", "/F"], { stdio: "ignore", shell: true });
    } else {
      child.kill("SIGTERM");
    }
  } catch {
    /* best effort */
  }
}

async function main() {
  const R = parseRegisters();
  console.log(
    `check-content: registers parsed — ${R.claims.size} claims · ${R.simFigures.size} sim-figures · ` +
      `${R.protectedClaims.size} protected · ${R.identifiers.length} identifier patterns.`,
  );
  if (R.claims.size === 0 || R.identifiers.length === 0) {
    throw new Error("check-content: register parse produced an empty CLAIMS/IDENTIFIERS set — ledger layout drift.");
  }

  console.log("check-content: building...");
  await run("npm", ["run", "build"]);

  console.log("check-content: starting production server on", ORIGIN);
  const server = spawn("npx", ["next", "start", "-p", String(PORT)], { stdio: "inherit", shell: true });

  const offenders = [];
  const totals = { claim: 0, sim: 0, index: 0, identifier: 0, dataCount: 0 };
  const renderedRaw = new Set(); // every numeral seen anywhere (coverage lookup)
  const claimsSeen = new Set();
  let routeCount = 0;

  try {
    await waitForServer();
    const routes = await getRoutesToCheck();
    console.log(`check-content: crawling ${routes.length} routes (reduced-motion capture)...`);

    const browser = await chromium.launch();
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();

    for (const path of routes) {
      routeCount++;
      let captured;
      try {
        await page.goto(ORIGIN + path, { waitUntil: "load", timeout: 30000 });
        // ssr:false demos (ScenarioDemo, ScrollFilm) mount + fetch their chunk just
        // after hydration; give them a bounded settle, then scroll to realise the rest.
        await sleep(700);
        await autoScroll(page);
        captured = await page.evaluate(() => {
          const dataCounts = Array.from(document.querySelectorAll("[data-count]")).map(
            (el) => el.getAttribute("data-count") || "",
          );
          const fullText = document.body.innerText || "";
          // Strip count-up subtrees: their animated/zero-state digits never get scanned.
          document.querySelectorAll("[data-count]").forEach((el) => el.remove());
          // Top-level [data-simulation] subtrees (skip nested to avoid double count).
          const isTopSim = (el) => {
            let p = el.parentElement;
            while (p) {
              if (p.hasAttribute && p.hasAttribute("data-simulation")) return false;
              p = p.parentElement;
            }
            return true;
          };
          const simText = Array.from(document.querySelectorAll("[data-simulation]"))
            .filter(isTopSim)
            .map((el) => el.innerText || "")
            .join("\n");
          document.querySelectorAll("[data-simulation]").forEach((el) => el.remove());
          const claimText = document.body.innerText || "";
          return { dataCounts, fullText, simText, claimText };
        });
      } catch (err) {
        offenders.push({
          route: path,
          kind: "route-load-error",
          detail: String(err && err.message ? err.message : err),
          ctx: "",
        });
        continue;
      }

      // Straight quotes (run on the full rendered text).
      const quoteRe = new RegExp(STRAIGHT_QUOTE_RE);
      let qm;
      while ((qm = quoteRe.exec(captured.fullText)) !== null) {
        offenders.push({
          route: path,
          kind: "straight-quote",
          detail: qm[0],
          ctx: ctxAround(captured.fullText, qm.index, qm[0]),
        });
      }

      // Coverage superset: every numeral in the full pre-mutation text + count targets.
      for (const t of extractTokens(captured.fullText)) renderedRaw.add(t.norm);
      for (const dc of captured.dataCounts) if (dc) renderedRaw.add(norm(dc));

      // data-count targets must each be a CLAIM (independent of rendered text).
      for (const dc of captured.dataCounts) {
        if (!dc) continue;
        totals.dataCount++;
        const n = norm(dc);
        if (R.claims.has(n)) {
          claimsSeen.add(n);
        } else {
          offenders.push({
            route: path,
            kind: "data-count-not-claim",
            detail: dc,
            ctx: "[data-count] target",
          });
        }
      }

      // Region-aware numeral scan.
      const claimRes = classifyBlock(captured.claimText, "claim", R);
      const simRes = classifyBlock(captured.simText, "sim", R);
      for (const res of [claimRes, simRes]) {
        totals.claim += res.claim;
        totals.sim += res.sim;
        totals.index += res.index;
        totals.identifier += res.identifier;
        for (const v of res.seen) claimsSeen.add(v); // res.seen only holds claim-valued hits
        for (const o of res.offenders) offenders.push({ route: path, ...o });
      }
    }

    await browser.close();
  } finally {
    killTree(server);
  }

  // -------------------------------------------------------------------------
  // 4. Simulation source validation (static enumerated files).
  // -------------------------------------------------------------------------
  for (const rel of ["src/data/ticker-events.ts", "src/data/scenarios.ts"]) {
    let src;
    try {
      src = readFileSync(resolve(ROOT, rel), "utf8");
    } catch {
      offenders.push({ route: rel, kind: "sim-source-missing", detail: rel, ctx: "" });
      continue;
    }
    const res = classifyBlock(sourceLiterals(src), "source", R);
    for (const o of res.offenders) offenders.push({ route: rel, ...o });
  }

  // -------------------------------------------------------------------------
  // 5. Bidirectional: every CLAIM must render somewhere on the site.
  // -------------------------------------------------------------------------
  const claimsNotRendered = [...R.claims].filter((c) => !renderedRaw.has(c) && !R.notSurfaced.has(c));
  for (const c of claimsNotRendered) {
    offenders.push({ route: "(site-wide)", kind: "claim-renders-nowhere", detail: c, ctx: "in CLAIMS ledger, rendered on no route" });
  }

  // -------------------------------------------------------------------------
  // Report.
  // -------------------------------------------------------------------------
  if (offenders.length > 0) {
    const byKind = new Map();
    for (const o of offenders) byKind.set(o.kind, (byKind.get(o.kind) ?? 0) + 1);
    console.error(`\nFAIL — ${offenders.length} offender(s):\n`);
    for (const o of offenders) {
      console.error(`  [${o.kind}] ${o.route} :: "${o.detail}" — ${o.ctx}`);
    }
    console.error("\nBy class:");
    for (const [k, n] of byKind) console.error(`  ${k}: ${n}`);
    console.error(
      "\nResolve by: reclassifying the numeral into the correct REGISTER in design/copy.md\n" +
        "(CLAIMS row · SIMULATION sim-figure/data-simulation marker · IDENTIFIERS regex), or\n" +
        "fixing a genuinely invented/contradictory number in the source. Never widen a register\n" +
        "just to pass — a simulation-claim-collision or a truly unledgered business number is a\n" +
        "real believability bug to escalate, not to silence.",
    );
    process.exitCode = 1;
    return;
  }

  const uniqueClaims = claimsSeen.size;
  console.log("\nPASS — provenance-aware believability gate clean.\n");
  console.log("Classified summary (drift monitor):");
  console.log(`  routes crawled ............ ${routeCount}`);
  console.log(`  CLAIM numerals seen ....... ${totals.claim} instances · ${uniqueClaims} unique values`);
  console.log(`  SIMULATION numerals seen .. ${totals.sim} instances`);
  console.log(`  IDENTIFIER tokens stripped  ${totals.identifier} instances`);
  console.log(`  mono-index (01–09) ........ ${totals.index} instances`);
  console.log(`  data-count targets ∈ CLAIMS ${totals.dataCount} asserted`);
  const coverageDenom = R.claims.size - R.notSurfaced.size;
  console.log(
    `  CLAIMS coverage ........... ${coverageDenom - claimsNotRendered.length}/${coverageDenom} render on-site` +
      ` (0 orphaned · ${R.notSurfaced.size} documented not-surfaced)`,
  );
  console.log(`  straight quotes ........... 0`);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
