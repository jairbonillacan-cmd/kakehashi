import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const errors = [];

function fail(message) {
  errors.push(message);
}

function readText(relPath) {
  const full = path.join(ROOT, relPath);
  if (!fs.existsSync(full)) {
    fail(`Missing required file: ${relPath}`);
    return "";
  }
  return fs.readFileSync(full, "utf8");
}

function walkFiles(dirRel, extensions) {
  const start = path.join(ROOT, dirRel);
  if (!fs.existsSync(start)) return [];
  const results = [];
  for (const entry of fs.readdirSync(start, { withFileTypes: true })) {
    const rel = path.join(dirRel, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(rel, extensions));
    } else if (extensions.some((ext) => entry.name.endsWith(ext))) {
      results.push(rel);
    }
  }
  return results;
}

// 1. Emil Kowalski CSS Guardrails on app CSS
for (const cssFile of walkFiles("src/styles", [".css"])) {
  const content = readText(cssFile);
  if (/transition\s*:\s*all\b/i.test(content)) {
    fail(`${cssFile}: Forbidden 'transition: all' detected (ADR-0005).`);
  }
  if (/scale\(\s*0(?:\.0+)?\s*\)/.test(content)) {
    fail(`${cssFile}: Forbidden 'scale(0)' animation detected (ADR-0005).`);
  }
  if (/timing-function\s*:\s*ease-in\b|transition[^;]*\bease-in\b(?!-out)/.test(content)) {
    fail(`${cssFile}: Forbidden 'ease-in' UI easing detected; use ease-out (ADR-0005).`);
  }
  if (!/@layer\s+showcase\b/.test(content)) {
    fail(`${cssFile}: App styles must be wrapped in '@layer showcase' to compose with devand-ui (ADR-0002).`);
  }
}

// 2. Cloudflare Workers Guardrails
for (const workerFile of walkFiles("src/worker", [".ts"])) {
  const content = readText(workerFile);
  if (/\bMath\.random\s*\(/.test(content)) {
    fail(`${workerFile}: Forbidden Math.random() in Cloudflare Worker (ADR-0003).`);
  }
  if (/passThroughOnException/.test(content)) {
    fail(`${workerFile}: Forbidden passThroughOnException() in Worker (ADR-0003).`);
  }
  if (/\binterface\s+Env\b/.test(content)) {
    fail(`${workerFile}: Do not hand-write 'interface Env'; use wrangler types (ADR-0003).`);
  }
  if (/console\.log\(\s*["'`][^"'`]*["'`]\s*\+/.test(content)) {
    fail(`${workerFile}: Use structured JSON logging console.log(JSON.stringify(...)) (ADR-0003).`);
  }
}

// 3. Cloudflare Typed Config Guardrails (cloudflare.config.ts)
const cfConfigRaw = readText("cloudflare.config.ts");
if (cfConfigRaw) {
  if (!/compatibilityDate\s*:\s*"2026-/.test(cfConfigRaw)) {
    fail("cloudflare.config.ts: Missing current compatibilityDate.");
  }
  if (!/"nodejs_compat"/.test(cfConfigRaw)) {
    fail("cloudflare.config.ts: Missing compatibilityFlags 'nodejs_compat'.");
  }
  if (!/observability\s*:/.test(cfConfigRaw) || !/traces\s*:\s*\{[^}]*enabled\s*:\s*true/.test(cfConfigRaw)) {
    fail("cloudflare.config.ts: Both observability logs and traces must be enabled (ADR-0003).");
  }
  if (!/notFoundHandling\s*:\s*"single-page-application"/.test(cfConfigRaw)) {
    fail("cloudflare.config.ts: Workers Static Assets SPA fallback must be configured.");
  }
}

// 4. devand-ui SPA Cleanup Guardrail
const CLEANUP_INITS = [
  "wireAccessibleDialog",
  "initPrettyTabs",
  "initTiltCard",
  "initBottomSheet",
  "initTooltipsAndToggletips",
  "initDetailsNameFallback",
  "initFocusgroupMenuFallback",
  "installInvokerCommandsFallback",
  "installPointerRipple",
];

for (const tsxFile of walkFiles("src", [".tsx", ".ts"])) {
  const content = readText(tsxFile);
  if (/\binitTheme\s*\(/.test(content) && !/\.cleanup\s*\(/.test(content)) {
    fail(`${tsxFile}: initTheme() must call cleanup() on unmount (ADR-0002).`);
  }
  if (/\bcreateToastHost\s*\(/.test(content) && !/\.cleanup\s*\(/.test(content)) {
    fail(`${tsxFile}: createToastHost() must call cleanup() on unmount (ADR-0002).`);
  }
  for (const initName of CLEANUP_INITS) {
    const pattern = new RegExp(`\\b${initName}\\s*\\(`);
    if (pattern.test(content) && !/return\s*\(\)\s*=>/.test(content)) {
      fail(`${tsxFile}: ${initName}() must clean up on unmount (ADR-0002).`);
    }
  }
}

// 5. PRD & ADR Documentation Integrity
readText("docs/PRD.md");
readText("AGENTS.md");
const adrIndex = readText("docs/adr/README.md");
const adrFiles = walkFiles("docs/adr", [".md"]).filter((f) => !f.endsWith("README.md"));
if (adrFiles.length < 9) {
  fail(`docs/adr: Expected at least 9 ADR documents, found ${adrFiles.length}.`);
}
for (const adrFile of adrFiles) {
  const base = path.basename(adrFile);
  if (!adrIndex.includes(base)) {
    fail(`docs/adr/README.md: Missing index link for ${base}.`);
  }
}

if (errors.length > 0) {
  console.error("Guardrail verification failed:");
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log(
  `All Kakehashi guardrails passed (${adrFiles.length} ADRs indexed, CSS motion rules, Cloudflare Worker rules, and devand-ui cleanup verified).`
);
