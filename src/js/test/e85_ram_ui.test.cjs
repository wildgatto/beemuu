"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const e85Ui = require("../e85_ram_ui.js");
const xdf = require("../xdf_parser.js");
const mapsUi = require("../maps_ui.js");

test("formatE85Directory groups K-Line Powertrain and K-Bus Body modules and tags unverified stubs", () => {
  const mods = [
    { address: 0x12, name: "DME", description: "Siemens MS45.0", bus: "k_line_powertrain", notes: "" },
    { address: 0x18, name: "EGS", description: "ZF 5HP19 Auto", bus: "k_line_powertrain", notes: "" },
    { address: 0x9c, name: "CVM", description: "Convertible Top IV", bus: "k_bus_body", notes: "" },
  ];
  const svcs = [
    { id: "e85_lws_cal", module: "DSC", name: "Steering Angle Sensor Calibration", verified: false },
    { id: "e85_egs_adapt", module: "EGS", name: "Reset 5HP19 Shift Adaptations", verified: false },
  ];

  const out = e85Ui.formatE85Directory(mods, svcs);
  assert.ok(out.includes("[K-Line Powertrain]"));
  assert.ok(out.includes("0x12 DME"));
  assert.ok(out.includes("0x18 EGS"));
  assert.ok(out.includes("[K-Bus Body]"));
  assert.ok(out.includes("0x9C CVM"));
  assert.ok(out.includes("[UNVERIFIED] DSC: Steering Angle Sensor Calibration"));
  assert.ok(out.includes("[UNVERIFIED] EGS: Reset 5HP19 Shift Adaptations"));
});

test("formatRamSnapshot and ramFramesToDatazapCsv render bursts, warnings, and relative-time CSV", () => {
  const frames = [
    {
      timestamp_ms: 1000,
      profile_id: "ms45_demo_10ch",
      bursts_executed: 2,
      channels: [
        { id: "rpm", label: "Engine Speed", unit: "RPM", address: 0x004000, raw: 2500, value: 2500, verified: false },
        { id: "ign", label: "Ignition Timing", unit: "deg", address: 0x004002, raw: 45, value: 10.125, verified: false },
      ],
    },
    {
      timestamp_ms: 1200,
      profile_id: "ms45_demo_10ch",
      bursts_executed: 2,
      channels: [
        { id: "rpm", label: "Engine Speed", unit: "RPM", address: 0x004000, raw: 3100, value: 3100, verified: false },
        { id: "ign", label: "Ignition Timing", unit: "deg", address: 0x004002, raw: 48, value: 12.375, verified: false },
      ],
    },
  ];

  const snap = e85Ui.formatRamSnapshot(frames[0]);
  assert.ok(snap.includes("Profile: ms45_demo_10ch"));
  assert.ok(snap.includes("Bursts: 2"));
  assert.ok(snap.includes("2/2 channel(s) use placeholder/unverified RAM addresses"));
  assert.ok(snap.includes("Engine Speed: 2500.00 RPM (0x004000) [unverified]"));

  const csv = e85Ui.ramFramesToDatazapCsv(frames);
  const lines = csv.trim().split("\n");
  assert.equal(lines.length, 3);
  assert.equal(lines[0], "Time (s),Engine Speed (RPM),Ignition Timing (deg)");
  assert.equal(lines[1], "0.000,2500.000,10.125");
  assert.equal(lines[2], "0.200,3100.000,12.375");
});

test("checkAutoRevLimitSafety allows 6500 RPM and warns on raised rev limit for ZF 5HP19 automatic", () => {
  const demo = mapsUi.buildDemoMs45Fixture();
  const revConst = demo.xdf.constants.find((c) => /rev/i.test(c.title));
  assert.ok(revConst, "Demo MS45 fixture should include a rev limiter scalar");

  const stock = new Uint8Array(demo.stockBin);
  xdf.writeConstant(stock, revConst, 6500, demo.xdf.header.baseOffset);
  const okRes = e85Ui.checkAutoRevLimitSafety(demo.xdf, stock, stock);
  assert.equal(okRes.ok, true);
  assert.equal(okRes.warnings.length, 0);

  const tuned = new Uint8Array(stock);
  xdf.writeConstant(tuned, revConst, 6900, demo.xdf.header.baseOffset);
  const warnRes = e85Ui.checkAutoRevLimitSafety(demo.xdf, tuned, stock);
  assert.equal(warnRes.ok, false);
  assert.equal(warnRes.warnings.length, 1);
  assert.ok(warnRes.warnings[0].message.includes("ZF 5HP19"));
  assert.ok(warnRes.warnings[0].message.includes("6900 RPM"));
  assert.ok(warnRes.warnings[0].message.includes("EGS (0x18)"));
});

test("index.html wires E85 directory, RAM logger, Datazap CSV, and 5HP19 warning controls", () => {
  const html = fs.readFileSync(path.join(__dirname, "../../index.html"), "utf8");
  for (const id of [
    "maps-auto-rev-warning",
    "e85-dir-btn",
    "e85-dir-details",
    "e85-ram-poll-btn",
    "e85-ram-stream-btn",
    "e85-ram-csv-btn",
    "e85-ram-clear-btn",
    "e85-ram-details",
  ]) {
    assert.ok(html.includes(`id="${id}"`), `Missing #${id} in index.html`);
  }
  assert.ok(html.includes('src="js/e85_ram_ui.js"'));
});

test("formatMs45BinInfo, formatSpDatenSummary, and formatSpDatenConvertReport format toolkit outputs", () => {
  const binFmt = e85Ui.formatMs45BinInfo({
    size_bytes: 1048576,
    format: "full_1024k",
    format_label: "MS45 Full Flash (1024 KB)",
    was_byte_swapped: false,
    variant: "MS45.0",
    osid: "4560BN00",
    siemens_id: "5WK93022",
    cal_base_offset: 0x080000,
    sha256: "deadbeef",
    warnings: [],
  });
  assert.equal(binFmt.ok, true);
  assert.ok(binFmt.badge.includes("MS45.0"));
  assert.ok(binFmt.text.includes("4560BN00"));
  assert.ok(binFmt.text.includes("0x080000"));

  const spSum = e85Ui.formatSpDatenSummary({
    source_name: "A7548769.0DA",
    file_kind: "calibration_0da",
    metadata: { reference: "7548769", cvn: "ABCD1234", has_signature: true },
    segments: [{ start_address: 0x080000, end_address_exclusive: 0x09d000, length_bytes: 118784 }],
    total_data_bytes: 118784,
    min_address: 0x080000,
    max_address_exclusive: 0x09d000,
    record_count: 3712,
    eof_seen: true,
    custom_record_types: [0x10],
    warnings: [],
  });
  assert.equal(spSum.ok, true);
  assert.ok(spSum.text.includes("$REFERENZ=7548769"));
  assert.ok(spSum.text.includes("BMW RSA signature block present"));

  const conv = e85Ui.formatSpDatenConvertReport({
    layout: "ms45_full_1024k",
    base_address: 0x000000,
    output_size_bytes: 1048576,
    written_bytes: 118784,
    unwritten_ff_bytes: 929792,
    dropped_out_of_range_bytes: 0,
    sha256: "cafebabe",
    ms45_info: null,
    source_summaries: [],
    warnings: [],
  });
  assert.equal(conv.ok, true);
  assert.ok(conv.badge.includes("1048576 B"));
});

test("buildDemoM54HealthSnapshot and renderM54HealthHtml render 6-cylinder SVG chart and VANOS/DISA/thermostat", () => {
  const snap = e85Ui.buildDemoM54HealthSnapshot();
  assert.equal(snap.cylinders.length, 6);
  const html = e85Ui.renderM54HealthHtml(snap);
  assert.ok(html.includes("<svg"));
  for (let i = 1; i <= 6; i++) {
    assert.ok(html.includes(`Cyl ${i}`), `Missing Cyl ${i}`);
  }
  assert.ok(html.includes("Double-VANOS Position"));
  assert.ok(html.includes("DISA Intake Flap"));
  assert.ok(html.includes("Map-Controlled Thermostat"));
});

test("index.html wires Z4 simulator option, MS45 binary/SP-Daten toolkit, and M54 health panel", () => {
  const html = fs.readFileSync(path.join(__dirname, "../../index.html"), "utf8");
  assert.ok(html.includes('value="sim_z4_ms45"'), "Missing sim_z4_ms45 option in index.html");
  for (const id of [
    "ms45-bin-inspect-path",
    "ms45-bin-inspect-btn",
    "spdaten-in-paths",
    "spdaten-out-path",
    "spdaten-layout",
    "spdaten-inspect-btn",
    "spdaten-convert-btn",
    "m54-health-demo-btn",
    "m54-health-live-btn",
    "m54-health-body",
  ]) {
    assert.ok(html.includes(`id="${id}"`), `Missing #${id} in index.html`);
  }
  const mainJs = fs.readFileSync(path.join(__dirname, "../main.js"), "utf8");
  assert.ok(mainJs.includes('kind === "sim_z4_ms45"'), "Missing sim_z4_ms45 branch in main.js");
});

test("evaluateZf5hp19AtfFillWindow classifies cold, 30-50C fill window, and hot accurately", () => {
  const cold = e85Ui.evaluateZf5hp19AtfFillWindow(24);
  assert.equal(cold.status, "too_cold");
  assert.equal(cold.ok, false);

  const ok = e85Ui.evaluateZf5hp19AtfFillWindow(38.5);
  assert.equal(ok.status, "in_window");
  assert.equal(ok.ok, true);
  assert.match(ok.message, /30–50 °C/);

  const hot = e85Ui.evaluateZf5hp19AtfFillWindow(58);
  assert.equal(hot.status, "too_hot");
  assert.equal(hot.ok, false);
});

test("classifyE85ServiceGroup separates M54 Engine, ZF 5HP19, and Chassis functions", () => {
  assert.match(e85Ui.classifyE85ServiceGroup({ id: "e85_dme_disa_test" }), /M54 Engine/);
  assert.match(e85Ui.classifyE85ServiceGroup({ id: "e85_egs_atf_fill_mode" }), /ZF 5HP19/);
  assert.match(e85Ui.classifyE85ServiceGroup({ id: "e85_kombi_sia_reset" }), /Chassis/);
});

test("renderE85DirectoryHtml renders structured module and service tables with readable labels", () => {
  const html = e85Ui.renderE85DirectoryHtml(
    [{ address: 0x12, name: "DME", bus: "k_line_powertrain", description: "Siemens MS45.0" }],
    [{ id: "e85_dme_disa_test", label: "E85 DME (M54): DISA Valve Actuator Test", description: "Cycles DISA flap", verified: false, routines: [{ target: 0x12, moduleLabel: "DME" }] }]
  );
  assert.match(html, /<table class="data-table">/);
  assert.match(html, /DISA Valve Actuator Test/);
  assert.match(html, /Service Functions/);
  assert.match(html, /0x12/);
});
