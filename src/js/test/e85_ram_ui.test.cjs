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
