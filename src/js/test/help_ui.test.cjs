"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const helpUi = require("../help_ui.js");

test("HELP_TOPICS covers all major BeeEmUu workflows and searchHelpTopics filters accurately", () => {
  assert.ok(helpUi.HELP_TOPICS.length >= 9);
  const fiHits = helpUi.searchHelpTopics("wideband");
  assert.ok(fiHits.some((t) => t.id === "forced_induction"));
  const spHits = helpUi.searchHelpTopics("0PA");
  assert.ok(spHits.some((t) => t.id === "spdaten"));
  const allHits = helpUi.searchHelpTopics("");
  assert.equal(allHits.length, helpUi.HELP_TOPICS.length);
});

test("renderHelpTopicHtml renders structured sections and escapes HTML safely", () => {
  const html = helpUi.renderHelpTopicHtml({
    id: "xss",
    title: "Test <script>alert(1)</script>",
    summary: "Safe & sound",
    sections: [{ heading: "H1", bullets: ["Use <b>care</b>"] }],
  });
  assert.ok(!html.includes("<script>"));
  assert.ok(html.includes("&lt;script&gt;"));
  assert.ok(html.includes("Safe &amp; sound"));
});

test("every data-help-topic button in index.html maps to a valid HELP_TOPICS entry", () => {
  const html = fs.readFileSync(path.join(__dirname, "../../index.html"), "utf8");
  assert.ok(html.includes('id="btn-open-help"'), "Missing global ? Help button");
  assert.ok(html.includes('id="help-modal-overlay"'), "Missing help modal overlay");
  assert.ok(html.includes('src="js/help_ui.js"'), "Missing help_ui.js script tag");

  const validIds = new Set(helpUi.HELP_TOPICS.map((t) => t.id));
  const matches = [...html.matchAll(/data-help-topic="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(matches.length >= 8, `Expected at least 8 contextual help buttons, found ${matches.length}`);
  for (const id of matches) {
    assert.ok(validIds.has(id), `data-help-topic="${id}" has no matching HELP_TOPICS entry`);
  }
});
