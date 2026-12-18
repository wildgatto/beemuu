const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const la = require("../log_analyzer.js");

const root = path.resolve(__dirname, "..", "..");

test("parseLogCsv and toDatazapCsv round-trip demo Z4 log with canonical columns", () => {
  const csv = la.buildDemoZ4LogCsv();
  const parsed = la.parseLogCsv(csv);
  assert.ok(parsed.rows.length > 70);
  assert.equal(parsed.columns.time, "Time");
  assert.equal(parsed.columns.rpm, "RPM");
  assert.equal(parsed.columns.throttle, "Throttle");
  assert.equal(parsed.columns.timing, "Timing");
  assert.equal(parsed.columns.stft1, "STFT_B1");

  const reExport = la.toDatazapCsv(parsed);
  const reparsed = la.parseLogCsv(reExport);
  assert.equal(reparsed.rows.length, parsed.rows.length);
});

test("detectWotPulls identifies both WOT pulls and computes 2500->6000 RPM times", () => {
  const parsed = la.parseLogCsv(la.buildDemoZ4LogCsv());
  const pulls = la.detectWotPulls(parsed);
  assert.equal(pulls.length, 2);
  assert.ok(pulls[0].peakRpm >= 6400);
  assert.ok(pulls[1].peakRpm >= 6400);
  assert.ok(pulls[0].time2500to6000 > 4.0);
  assert.ok(pulls[1].time2500to6000 < pulls[0].time2500to6000, "Pull 2 should be quicker than Pull 1");
});

test("buildRpmLoadHeatmap bins STFT and timing samples into RPM x Load cells", () => {
  const parsed = la.parseLogCsv(la.buildDemoZ4LogCsv());
  const hm = la.buildRpmLoadHeatmap(parsed, "Timing");
  const totalCount = hm.counts.flat().reduce((a, b) => a + b, 0);
  assert.equal(totalCount, parsed.rows.length);
  const nonEmptyCells = hm.means.flat().filter((v) => v !== null).length;
  assert.ok(nonEmptyCells >= 4);
});

test("index.html wires log-analyzer-panel and log_analyzer.js", () => {
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  assert.match(html, /id="log-analyzer-panel"/);
  assert.match(html, /id="la-load-demo"/);
  assert.match(html, /js\/log_analyzer\.js/);
});
