const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..", "..");

test("index.html exposes theme-select with all 4 color themes", () => {
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  assert.match(html, /id="theme-select"/);
  for (const val of ["light", "dark", "high-contrast", "bmw-amber"]) {
    assert.match(html, new RegExp(`value="${val}"`));
  }
});

test("app.css clears native select appearance for WebKitGTK and defines dark palettes", () => {
  const css = fs.readFileSync(path.join(root, "css", "app.css"), "utf8");
  assert.match(css, /select\s*\{[^}]*appearance:\s*none/s);
  assert.match(css, /select\s*\{[^}]*-webkit-appearance:\s*none/s);
  assert.match(css, /body\[data-theme="dark"\]\[data-palette="high-contrast"\]/);
  assert.match(css, /body\[data-theme="dark"\]\[data-palette="bmw-amber"\]/);
  assert.match(css, /color-scheme:\s*dark/);
});

test("main.js normalizes and persists multi-theme palettes", () => {
  const js = fs.readFileSync(path.join(root, "js", "main.js"), "utf8");
  assert.match(js, /VALID_THEMES\s*=\s*\["light",\s*"dark",\s*"high-contrast",\s*"bmw-amber"\]/);
  assert.match(js, /document\.body\.dataset\.palette\s*=\s*palette/);
  assert.match(js, /\$\("theme-select"\)/);
});
