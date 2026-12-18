const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const xdf = require("../xdf_parser.js");
const mapsUi = require("../maps_ui.js");

const root = path.resolve(__dirname, "..", "..");

test("buildDemoMs45Fixture creates a valid MS45 XDF and binary with editable maps", () => {
  const { xdf: parsed, stockBin } = mapsUi.buildDemoMs45Fixture();
  assert.equal(parsed.tables.length, 3);
  assert.equal(parsed.constants.length, 2);
  assert.equal(parsed.flags.length, 1);
  assert.equal(stockBin.length, 256);

  const rev = xdf.readConstant(stockBin, parsed.constants[0], parsed.header.baseOffset);
  assert.equal(rev.value, 6500);

  const ign = xdf.readTable(stockBin, parsed.tables[0], parsed.header.baseOffset);
  assert.equal(ign.rows, 5);
  assert.equal(ign.cols, 5);
  assert.equal(ign.values[0][0], 18);

  const tuned = new Uint8Array(stockBin);
  xdf.writeTableCell(tuned, parsed.tables[0], 4, 4, 25.5, parsed.header.baseOffset);
  const diff = xdf.diffBins(stockBin, tuned, parsed);
  assert.equal(diff.tables.length, 1);
  assert.equal(diff.tables[0].changedCells, 1);
});

test("heatmapColors normalizes across range with high-contrast white text", () => {
  const lo = mapsUi.heatmapColors(10, 10, 30);
  const hi = mapsUi.heatmapColors(30, 10, 30);
  const flat = mapsUi.heatmapColors(15, 15, 15);
  assert.equal(lo.t, 0);
  assert.equal(hi.t, 1);
  assert.equal(flat.t, 0.5);
  assert.equal(lo.fg, "#ffffff");
  assert.notEqual(lo.bg, hi.bg);
});

test("index.html and shell_nav.js wire Calibration Maps view", () => {
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  const nav = fs.readFileSync(path.join(root, "js", "shell_nav.js"), "utf8");
  assert.match(html, /data-view="maps"/);
  assert.match(html, /id="view-maps"/);
  assert.match(html, /js\/maps_ui\.js/);
  assert.match(nav, /view:\s*"maps"/);
});

test("DUMP_PRESETS and formatPreflightSummary cover MS45 dump sizes and latency warnings", () => {
  assert.equal(mapsUi.DUMP_PRESETS.ms45_partial_128k.totalLen, 131072);
  assert.equal(mapsUi.DUMP_PRESETS.ms45_full_1m.totalLen, 1048576);

  const ok = mapsUi.formatPreflightSummary({ ok: true, port: "/dev/ttyUSB0", latency_ms: 1, warnings: [] });
  assert.equal(ok.ok, true);
  assert.match(ok.text, /1 ms/);

  const bad = mapsUi.formatPreflightSummary({
    ok: false,
    port: "/dev/ttyUSB0",
    latency_ms: 16,
    warnings: ["FTDI latency_timer is 16 ms"],
    fix_command: "echo 1 | sudo tee /sys/bus/usb-serial/devices/ttyUSB0/latency_timer",
  });
  assert.equal(bad.ok, false);
  assert.match(bad.fixCommand, /echo 1 \| sudo tee/);
});

test("index.html wires preflight and backup vault controls inside view-maps", () => {
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  assert.match(html, /id="maps-preflight-btn"/);
  assert.match(html, /id="maps-dump-btn"/);
  assert.match(html, /id="maps-vault-list"/);
});
