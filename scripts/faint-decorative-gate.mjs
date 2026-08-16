// scripts/faint-decorative-gate.mjs
//
// Static source gate for the tokens.md v1.2 / ADR-007 a11y token split.
// --color-paper-faint-decorative (#56544d, 2.65:1 on ink — WCAG AA FAIL) may
// ONLY be applied to non-text decorative marks that are aria-hidden. This
// script greps every src/**/*.tsx component for a decorative-token
// application (the `paper-faint-decorative` class/var name, a bare
// `..._DECORATIVE` identifier reference, or a literal `#56544D` hex used as
// a color/fill/stroke value) and FAILS (exit 1) if that line's local
// neighborhood has no `aria-hidden` attribute.
//
// HEURISTIC, NOT AN AST PARSE — documented limits:
//   - "Applied" = the match line is not a `const X = "#56544d"` declaration
//     and not a comment (comments never render). Everything else is treated
//     as a real application site.
//   - "aria-hidden nearby" = present anywhere in a WINDOW lines-count window
//     centered on the match line. This covers same-line JSX attrs and JSX
//     opening tags that wrap across a few lines (this repo's actual patterns
//     all fit within 4 lines). It will NOT see aria-hidden set on a distant
//     ancestor element many lines away — a real gap, accepted because this is
//     a fast pre-commit tripwire, not a substitute for the runtime check.
//   - Scope is src/**/*.tsx only: aria-hidden is a JSX/DOM attribute, so
//     non-JSX .ts files can't legally carry the exemption anyway; globals.css
//     (token definitions) and design/*.md (ADR/token docs) are intentionally
//     excluded — defining or documenting a token is not "applying" it.
//
// axe-core (scripts/a11y-audit.mjs, boss-run) remains the AUTHORITATIVE
// runtime contrast gate. This script only catches an accidental regression
// matching the known decorative-token patterns before it reaches axe.
//
// Run: node scripts/faint-decorative-gate.mjs   (npm run qa:faint)

import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve, relative, dirname, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = join(ROOT, "src");
const WINDOW = 4; // lines before/after to search for aria-hidden

const DECLARATION_RE = /^\s*const\s+[A-Za-z0-9_]+\s*=\s*["'`]#56544[dD]["'`]/;
const COMMENT_RE = /^(\/\/|\/\*|\*|\{\/\*)/;
const DECORATIVE_TOKEN_RE = /paper-faint-decorative|[A-Za-z0-9]*_DECORATIVE\b|#56544[dD]\b/;
const ARIA_HIDDEN_RE = /aria-hidden/;

function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const s = statSync(p);
    if (s.isDirectory()) out.push(...walk(p));
    else if (name.endsWith(".tsx")) out.push(p);
  }
  return out;
}

function checkFile(absPath) {
  const rel = relative(ROOT, absPath).split(sep).join("/");
  const lines = readFileSync(absPath, "utf8").split("\n");
  const violations = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!DECORATIVE_TOKEN_RE.test(line)) continue;
    if (DECLARATION_RE.test(line)) continue; // `const X_DECORATIVE = "#56544d"` — definition, not a use
    if (COMMENT_RE.test(line.trim())) continue; // explanatory prose, never rendered

    const start = Math.max(0, i - WINDOW);
    const end = Math.min(lines.length, i + WINDOW + 1);
    const windowText = lines.slice(start, end).join("\n");
    if (!ARIA_HIDDEN_RE.test(windowText)) {
      violations.push({ line: i + 1, text: line.trim() });
    }
  }

  return { rel, violations };
}

function main() {
  const files = walk(SRC);
  const allViolations = [];

  for (const f of files) {
    const { rel, violations } = checkFile(f);
    for (const v of violations) allViolations.push({ file: rel, ...v });
  }

  if (allViolations.length > 0) {
    console.error(`\nFAIL — ${allViolations.length} decorative-token use(s) with no nearby aria-hidden:\n`);
    for (const v of allViolations) {
      console.error(`  ${v.file}:${v.line}  ${v.text}`);
    }
    console.error(
      "\nEvery --color-paper-faint-decorative / *_DECORATIVE / literal #56544D use must be a\n" +
        "non-text decorative mark carrying aria-hidden=\"true\" (or an aria-hidden ancestor within\n" +
        `${WINDOW} lines). If it's real informational text, use the compliant --faint-text /\n` +
        "text-paper-faint token instead (tokens.md v1.2, ADR-007).",
    );
    process.exitCode = 1;
    return;
  }

  console.log(`PASS — faint-decorative-gate: scanned ${files.length} .tsx files, 0 offenders.`);
}

main();
