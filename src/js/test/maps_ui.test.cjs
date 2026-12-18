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

test("formatDmeFingerprint summarizes MS45.0 vs MS45.1, UIF history, and warnings", () => {
  const ms450 = mapsUi.formatDmeFingerprint({
    variant: "ms450",
    variant_label: "MS45.0",
    o2_sensor_type: "Narrowband (MS45.0)",
    confidence: "high",
    zb_number: "7561504",
    hw_number: "7548769",
    sw_version: "4560",
    siemens_id: "5WK93022",
    vin: "4USBT33525L000001",
    expected_full_size_bytes: 1048576,
    expected_cal_size_bytes: 131072,
    uif_history: [
      { slot: 0x87, zb_number: "7561504", programming_date: "2005-03-14", vin: "L000001", dealer_or_tester: "012345" },
    ],
    warnings: [],
  });
  assert.equal(ms450.ok, true);
  assert.match(ms450.badge, /MS45\.0/);
  assert.match(ms450.summaryLines.join(" "), /ZB: 7561504/);
  assert.match(ms450.summaryLines.join(" "), /1024 KB full \/ 128 KB cal/);
  assert.equal(ms450.uifLines.length, 1);
  assert.match(ms450.uifLines[0], /0x87/);

  const ms451 = mapsUi.formatDmeFingerprint({
    variant: "ms451",
    variant_label: "MS45.1",
    o2_sensor_type: "Wideband (MS45.1)",
    confidence: "high",
    warnings: ["MS45.1 (wideband O2) detected"],
  });
  assert.equal(ms451.ok, false);
  assert.equal(ms451.warnings.length, 1);
});

test("index.html wires DME fingerprinting controls inside view-maps", () => {
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  assert.match(html, /id="maps-fingerprint-btn"/);
  assert.match(html, /id="maps-fingerprint-badge"/);
  assert.match(html, /id="maps-fingerprint-details"/);
});

test("formatSafetyReport renders pass/fail interlock checklist and blockers", () => {
  const blocked = mapsUi.formatSafetyReport({
    ready_to_flash: false,
    expected_confirmation_phrase: "FLASH-0X12-STOCK_Z4_001",
    checks: [
      { id: "link_stability", label: "Stable K-Line link", passed: true, detail: "3/3 probes ok" },
      { id: "battery_voltage", label: "Battery voltage >= 12.5 V", passed: false, detail: "11.90 V too low" },
    ],
    blockers: ["Battery voltage >= 12.5 V: 11.90 V too low"],
  });
  assert.equal(blocked.ok, false);
  assert.match(blocked.badge, /Flash Blocked \(1\/2 passed\)/);
  assert.equal(blocked.lines.length, 2);
  assert.match(blocked.lines[0], /^✓/);
  assert.match(blocked.lines[1], /^✗/);
  assert.equal(blocked.confirmationPhrase, "FLASH-0X12-STOCK_Z4_001");
});

test("index.html wires pre-flash safety check controls inside view-maps", () => {
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  assert.match(html, /id="maps-safety-btn"/);
  assert.match(html, /id="maps-safety-badge"/);
  assert.match(html, /id="maps-safety-details"/);
});
