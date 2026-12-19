"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const core = require("../ista_parity_core.js");
const shellNav = require("../shell_nav.js");

test("1. KL30/KL15 terminal classifier distinguishes charging, flash-safe, caution, low-battery & over-voltage", () => {
  const run = core.evaluateTerminalStatus(14.1, true, "Sim Running");
  assert.equal(run.severity, "ok");
  assert.equal(run.flashSafe, true);

  const ign = core.evaluateTerminalStatus(12.6, true, "Sim K-Line");
  assert.equal(ign.severity, "ok");
  assert.equal(ign.flashSafe, true);

  const warn = core.evaluateTerminalStatus(12.1, true, "Sim Caution");
  assert.equal(warn.severity, "warn");
  assert.equal(warn.flashSafe, false);

  const low = core.evaluateTerminalStatus(11.4, true, "Sim Low Batt");
  assert.equal(low.severity, "crit");
  assert.equal(low.flashSafe, false);

  const over = core.evaluateTerminalStatus(15.3, true, "Over");
  assert.equal(over.severity, "crit");
  assert.equal(over.flashSafe, false);
});

test("2. E85 Bus Topology Tree renders all 13 ECUs and computes pre/post DTC-clear diff accurately", () => {
  const before = core.buildDemoE85TopologyState();
  assert.equal(before.nodes.length, 13);

  const svg = core.renderTopologyTreeSvg(before, "DME");
  assert.match(svg, /<svg /);
  assert.match(svg, /DME \(0x12\)/);
  assert.match(svg, /EGS \(0x32\)/);
  assert.match(svg, /CVM \(0x9C\)/);

  const after = core.simulateClearAllDtcs(before);
  const diff = core.diffTopologySnapshots(before, after);
  assert.equal(diff.clearedCount, 3);
  assert.equal(diff.remainingCount, 1);
  assert.ok(diff.rows.some(r => r.id === "DME" && r.persisted.some(d => d.code === "2882")));
  assert.ok(diff.rows.some(r => r.id === "EGS" && r.afterStatus === "ok"));
});

test("3. Offline E85 Z4 / M54 / ZF 5HP19 Workshop Reference searches torques, fluids, fuses, pinouts & ABL testplans", () => {
  const vanosTorque = core.searchWorkshopReference("torques", "VANOS");
  assert.equal(vanosTorque.length, 1);
  assert.match(vanosTorque[0].spec, /32 Nm/);

  const atf = core.searchWorkshopReference("fluids", "5HP19");
  assert.equal(atf.length, 1);
  assert.match(atf[0].spec, /LT 71141/);

  const obdFuse = core.searchWorkshopReference("fuses", "F30");
  assert.equal(obdFuse.length, 1);

  const ms45Pinout = core.searchWorkshopReference("pinouts", "X60001");
  assert.equal(ms45Pinout.length, 1);

  const tccPlan = core.searchWorkshopReference("testplans", "FC048");
  assert.equal(tccPlan.length, 1);
  assert.ok(tccPlan[0].steps.length >= 4);
});

test("4. E85 Coding Studio parses/serializes .TRC/.MAN, computes diffs, and decodes BMW VO/FA strings", () => {
  const stock = core.parseTrcText(core.DEMO_E85_TRC);
  assert.ok(stock.length >= 9);

  const edited = stock.map(e => Object.assign({}, e));
  const target = edited.find(e => e.key === "BC_DIGITAL_V");
  assert.ok(target);
  target.value = "aktiv";

  const diff = core.diffTrcEntries(stock, edited);
  assert.equal(diff.length, 1);
  assert.equal(diff[0].key, "BC_DIGITAL_V");
  assert.equal(diff[0].before, "nicht_aktiv");
  assert.equal(diff[0].after, "aktiv");

  const roundTrip = core.parseTrcText(core.serializeTrcEntries(edited));
  assert.deepEqual(roundTrip, edited);

  const vo = core.decodeVehicleOrder(core.DEMO_E85_VO);
  assert.equal(vo.chassis, "E85");
  assert.equal(vo.buildDate, "03/2005");
  assert.equal(vo.typeCode, "BT33");
  assert.match(vo.typeDesc, /Z4 2\.5i/);
  assert.ok(vo.options.some(o => o.code === "$205" && /5HP19/.test(o.desc)));
  assert.ok(vo.options.some(o => o.code === "$224" && /SPORT/.test(o.desc)));
});

test("5. ISTA+ Workshop tab, top-bar KL30/KL15 pill, shell_nav entry, and CSP safety are wired cleanly", () => {
  const info = shellNav.viewInfo("ista");
  assert.ok(info);
  assert.equal(info.group, "diagnose");
  assert.equal(info.label, "Workshop");

  const html = fs.readFileSync(path.join(__dirname, "../../index.html"), "utf8");
  assert.match(html, /id="ista-kl-pill"/);
  assert.match(html, /data-view="ista"/);
  assert.match(html, /id="view-ista"/);
  assert.match(html, /js\/ista_parity_core\.js/);
  assert.match(html, /js\/ista_parity_ui\.js/);

  for (const rel of ["../ista_parity_core.js", "../ista_parity_ui.js"]) {
    const src = fs.readFileSync(path.join(__dirname, rel), "utf8");
    assert.doesNotMatch(src, /\beval\s*\(/);
    assert.doesNotMatch(src, /\bnew\s+Function\s*\(/);
    assert.doesNotMatch(src, /\bonclick\s*=/i);
  }
});

test("6. mergeLiveScansIntoTopology merges live Vehicle Test + Card 5 DS2 scans and clears demo faults", () => {
  const demo = core.buildDemoE85TopologyState();
  // Step 1: K-Line Vehicle Test returns DME (0x12, 0 faults) and EPS (0x37, 0 faults)
  const afterKline = core.mergeLiveScansIntoTopology(demo, {
    vehicleModules: [
      { address: 0x12, name: "DME", present: true, fault_count: 0, ident: "7561380" },
      { address: 0x37, name: "EPS", present: true, fault_count: 0, ident: "6777246" },
      { address: 0x29, name: "DSC", present: false, fault_count: null },
    ],
  });
  assert.equal(afterKline.isLive, true);
  assert.equal(afterKline.liveSources.klineResponding, 2);
  const dme = afterKline.nodes.find(n => n.id === "DME");
  assert.equal(dme.status, "ok");
  assert.equal(dme.dtcs.length, 0);
  assert.equal(dme.ident, "7561380");

  // Step 2: Card 5 DS2 scan returns EGS (0x32, 0 faults) and GM5 (0x00, 1 fault GM5:0D)
  const afterBoth = core.mergeLiveScansIntoTopology(afterKline, {
    ds2Entries: [
      { address: 0x32, prefix: "EGS", prg: "gs8604.prg", responding: true, dtc_count: 0, dtcs: [] },
      { address: 0x00, prefix: "GM5", prg: "zke3_gm5.prg", responding: true, dtc_count: 1, dtcs: [
        { module: "GM5", code: "0D", status: 0x21, text: "ZKE5 GM5: Window anti-trap strip interruption" },
      ] },
    ],
  });
  // DME stays OK from K-Line scan while GM5 updates to warn with GM5:0D
  assert.equal(afterBoth.nodes.find(n => n.id === "DME").status, "ok");
  assert.equal(afterBoth.nodes.find(n => n.id === "EGS").status, "ok");
  const gm5 = afterBoth.nodes.find(n => n.id === "GM5");
  assert.equal(gm5.status, "fault");
  assert.equal(gm5.dtcs.length, 1);
  assert.equal(gm5.dtcs[0].code, "GM5:0D");
});
