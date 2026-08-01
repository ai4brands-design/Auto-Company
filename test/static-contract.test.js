"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const read = (name) => fs.readFileSync(path.join(root, name), "utf8");
const html = read("index.html");
const css = read("styles.css");
const js = read("intent.js");

test("ships only the six-file allowlist", () => {
  const files = fs.readdirSync(root, { recursive: true })
    .filter((entry) => fs.statSync(path.join(root, entry)).isFile())
    .map((entry) => entry.split(path.sep).join("/"))
    .sort();
  assert.deepEqual(files, [
    "README.md",
    "index.html",
    "intent.js",
    "styles.css",
    "test/intent-contract.test.js",
    "test/static-contract.test.js"
  ]);
});

test("has no remote resources, third-party runtime, tracking, or storage", () => {
  assert.doesNotMatch(html, /<(?:script|link|img|iframe)[^>]+(?:src|href)=["']https?:/i);
  assert.doesNotMatch(js, /\b(?:fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon|localStorage|sessionStorage|indexedDB|document\.cookie|serviceWorker)\b/);
  assert.doesNotMatch(`${html}\n${js}`, /fingerprint|tracking pixel|gtag|segment\.io|mixpanel|posthog|plausible\.io/i);
  assert.match(html, /src="\.\/intent\.js"/);
  assert.match(html, /href="\.\/styles\.css"/);
});

test("exposes only bounded select and acknowledgment inputs", () => {
  assert.equal((html.match(/<select\b/g) || []).length, 3);
  assert.equal((html.match(/type="checkbox"/g) || []).length, 2);
  assert.doesNotMatch(html, /<textarea\b|type=["'](?:file|email|text|number)["']/i);
  assert.doesNotMatch(html, /mailto:/i);
});

test("states the fixed offer, truthful status, and privacy boundary", () => {
  for (const required of ["ASIK-FOUNDING-01", "USD 49", "Public price experiment", "Revenue: USD 0", "No cookies", "NO SENSITIVE DATA"]) {
    assert.match(html, new RegExp(required, "i"));
  }
  assert.doesNotMatch(html, /verified by|provider-issued|audit-grade|production-ready|customer-proven|guarantees savings|guaranteed savings/i);
});

test("keeps the new runtime isolated from the frozen release path", () => {
  const all = `${html}\n${css}\n${js}\n${read("README.md")}`;
  assert.doesNotMatch(all, /margin-fence-provider-receipt|release\/v2|\.tar\b|package-record|RELEASE-MANIFEST|CONSUMER-HANDOFF/i);
});

test("implements responsive, focus, and reduced-motion safeguards", () => {
  assert.match(css, /:focus-visible/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(css, /@media\s*\(max-width:\s*48rem\)/);
  assert.doesNotMatch(css, /\b(?:Inter|Roboto|Arial|Space Grotesk)\b/);
  assert.doesNotMatch(css, /purple|violet/i);
});
