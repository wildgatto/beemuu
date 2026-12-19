"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const core = require("../pro_tuning_core.js");
const ui = require("../pro_tuning_ui.js");
const shell = require("../shell_nav.js");

test("1. Pro Table Editor: 2D bilinear interpolation, 3D smoothing, bulk math, 50-step undo/redo & TSV clipboard", () => {
  const base = [
    [10, 0, 20],
    [0, 0, 0],
    [30, 0, 40],
  ];
  const interp = core.interpolateSelection(base, 0, 0, 2, 2, 1);
  assert.equal(interp[0][1], 15);
  assert.equal(interp[1][0], 20);
  assert.equal(interp[1][1], 25);
  assert.equal(interp[2][1], 35);

  const smoothed = core.smoothSelection(interp, 1, 1, 1, 1, 0.5, 1);
  assert.equal(smoothed[1][1], 25);

  const added = core.applyBulkMath(interp, 0, 0, 0, 2, "add", 2.5, 1);
  assert.deepEqual(added[0], [12.5, 17.5, 22.5]);

  const stack = core.createUndoStack(base, 50);
  stack.push(interp);
  stack.push(added);
  assert.equal(stack.depth, 2);
  assert.deepEqual(stack.undo()[0], [10, 15, 20]);
  assert.deepEqual(stack.redo()[0], [12.5, 17.5, 22.5]);

  const tsv = core.gridToTsv(added, 0, 0, 1, 1);
  assert.equal(tsv, "12.5\t17.5\n20\t25");
  const pasted = core.pasteTsvIntoGrid(base, 0, 0, tsv, 1);
  assert.equal(pasted.updated, 4);
  assert.equal(pasted.grid[0][0], 12.5);
});

test("2. Log-to-Map Hit Tracing: maps demo CSV samples onto RPM x Load cells and flags knock & trim", () => {
  const tbl = core.buildDemoMs45IgnitionTable();
  const rows = core.parseCsvRows(core.buildDemoHitTraceCsv());
  assert.ok(rows.length >= 10);
  const trace = core.traceLogOntoMap(rows, tbl.rpmAxis, tbl.loadAxis);
  assert.equal(trace.totalHits, rows.length);
  assert.ok(trace.suggestions.some((s) => /Pull ~.*timing/.test(s)));
  assert.ok(trace.suggestions.some((s) => /Adjust fuel/.test(s)));
});

test("3. Configurable Live Gauge Dashboard: evaluates warn/critical alerts and renders SVG dial", () => {
  const gauges = core.buildDefaultGaugeConfigs("z4_na");
  gauges[0].value = 6600; // over crit 6500 RPM
  gauges[1].value = 107; // over warn 105 C
  const res = core.evaluateGaugeAlerts(gauges);
  assert.equal(res.hasCritical, true);
  assert.equal(res.alerts.length, 2);
  const svg = ui.renderGaugeDialSvg(res.statuses[0]);
  assert.match(svg, /<svg /);
  assert.match(svg, /6600/);
});

test("4. Versioned Tune Projects: commits revisions, diffs stock vs latest, exports & applies delta script", () => {
  const tbl = core.buildDemoMs45IgnitionTable();
  const proj = core.createTuneProject("Z4 Test", tbl.osid, tbl.name, tbl.grid);
  const mod = core.applyBulkMath(tbl.grid, 3, 4, 4, 6, "add", 1.5, 1);
  core.commitRevision(proj, "v1 — Midrange +1.5", "93 oct test", mod);
  const script = core.exportDeltaScript(proj, "rev_0", "rev_1");
  assert.equal(script.changed_cells, 6);
  const applied = core.applyDeltaScriptToGrid(tbl.grid, script, 1);
  assert.equal(applied.applied, 6);
  assert.deepEqual(applied.grid, mod);
});

test("5. ZF TCU Visualizer: enforces 5HP19 325 Nm torque & 6500 RPM warnings and renders SVG curves", () => {
  const safePlan = core.evaluateTcuPlan("zf_5hp19", 0, 0);
  assert.equal(safePlan.warnings.length, 0);

  const riskyPlan = core.evaluateTcuPlan("zf_5hp19", 300, 15);
  assert.ok(riskyPlan.warnings.some((w) => /325 Nm/.test(w)));
  assert.ok(riskyPlan.warnings.some((w) => /6500 RPM/.test(w)));

  const svg = ui.renderTcuShiftCurvesSvg(safePlan);
  assert.match(svg, /<svg /);
  assert.match(svg, /Safe Max 6500 RPM/);
});

test("6. ASAP2 (.a2l) / DAMOS Parser: extracts CHARACTERISTIC, AXIS_PTS, and COMPU_METHOD blocks", () => {
  const parsed = core.parseA2lText(core.buildDemoMs45A2lText());
  assert.equal(parsed.characteristics.length, 3);
  assert.equal(parsed.axisPts.length, 1);
  assert.equal(parsed.compuMethods.length, 2);
  assert.equal(parsed.characteristics[0].name, "ip_igab_pl");
  assert.equal(parsed.characteristics[0].address, "0x042800");
});

test("Left sidebar Pro Tuning view is registered in shell_nav, index.html, and CSP-safe", () => {
  const info = shell.viewInfo("pro");
  assert.ok(info);
  assert.equal(info.label, "Pro Tuning");
  assert.equal(shell.groupForView("pro").id, "data");

  const html = fs.readFileSync(path.join(__dirname, "..", "..", "index.html"), "utf8");
  assert.match(html, /data-view="pro"/);
  assert.match(html, /id="view-pro"/);

  for (const file of ["pro_tuning_core.js", "pro_tuning_ui.js"]) {
    const src = fs.readFileSync(path.join(__dirname, "..", file), "utf8");
    assert.doesNotMatch(src, /\beval\s*\(/);
    assert.doesNotMatch(src, /new\s+Function\s*\(/);
    assert.doesNotMatch(src, /onclick\s*=/i);
  }
});
