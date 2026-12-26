#!/usr/bin/env node
/**
 * Reports self-mapped entries in src/i18n/zh-map.ts (`'X': 'X'`).
 *
 * Some English values are intentional (paths, OS names, product names,
 * permission scopes, sample values). Entries whose text looks like a sentence
 * or a toast message are flagged as suspicious: an exact self-mapped lookup
 * shadows `localizeByPattern()`, so the UI can stay English.
 *
 * Usage:
 *   node scripts/check-placeholders.cjs           # report only (exit 0)
 *   node scripts/check-placeholders.cjs --strict  # exit 1 on suspicious entries
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const MAP = path.join(ROOT, "src", "i18n", "zh-map.ts");
const strict = process.argv.includes("--strict");

const src = fs.readFileSync(MAP, "utf8");
const re = /'((?:[^'\\]|\\.)*)'\s*:\s*'((?:[^'\\]|\\.)*)'/g;
const ENTITY = /[A-Za-z]{3,}/;
const SENTENCE = /(successfully|failed|failure|error|was |were |has been|deleted|updated|saved|removed|enabled|disabled|created|synced|connected|disconnected|integration)/i;

const placeholders = [];
let m;
while ((m = re.exec(src))) {
  if (m[1] === m[2] && ENTITY.test(m[1])) placeholders.push(m[1]);
}

const suspicious = placeholders.filter((text) => SENTENCE.test(text));
const intentional = placeholders.filter((text) => !SENTENCE.test(text));

console.log(`self-mapped entries: ${placeholders.length}`);
console.log(`  likely intentional: ${intentional.length}`);
console.log(`  suspicious: ${suspicious.length}`);

if (suspicious.length) {
  console.log("\n--- SUSPICIOUS ---");
  for (const text of suspicious.sort((a, b) => a.localeCompare(b))) {
    console.log(JSON.stringify(text));
  }
}

if (strict && suspicious.length) process.exitCode = 1;
