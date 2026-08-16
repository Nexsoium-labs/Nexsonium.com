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
  // The /solutions INDEX is a card grid with no switcher — the role=tab
  // industry switcher lives on the [slug] detail pages, so the tabs check
  // belongs there. Pointing it at the index produced a permanent false
  // "no role=tab elements found" warning AND left the switcher untested.
  { path: "/solutions", checks: ["focusring"] }, // index: card grid
  { path: "/solutions/finance", checks: ["focusring", "tabs"] }, // industry switcher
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
      // Scoped to <main>: a bare "[aria-expanded]" also matches the Nav's
      // mobile-menu trigger, which precedes page content in the DOM and is
      // display:none at desktop widths — so .first() grabbed a hidden button
      // and the check failed against an element that was never the FAQ.
      const trigger = page.locator("main [aria-expanded]").first();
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
