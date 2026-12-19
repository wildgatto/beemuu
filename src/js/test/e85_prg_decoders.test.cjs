"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const prg = require("../e85_prg_decoders.js");
const REPO_ROOT = path.resolve(__dirname, "../../..");

test("E85_PRG_DTCS covers all 19 E85 modules with 1470 factory fault codes", () => {
  assert.equal(prg.E85_MODULES.length, 9);
  assert.equal(prg.E85_PRG_DTCS.length, 1470);

  const byMod = {};
  for (const d of prg.E85_PRG_DTCS) {
    byMod[d.m] = (byMod[d.m] || 0) + 1;
  }
  for (const m of ["DME", "EGS", "DSC", "EPS", "EWS", "GM5", "KOMBI", "CVM", "IHKA"]) {
    assert.ok(byMod[m] >= 20, `Expected >=20 DTCs for ${m}, got ${byMod[m]}`);
  }
});

test("searchE85Dtcs finds 16-bit KWP and 8-bit DS2 factory codes accurately", () => {
  const crank = prg.searchE85Dtcs("2718", "DME");
  assert.ok(crank.some((d) => d.c === "2718" && /Kurbelwellengeber/i.test(d.t)));

  const dsc = prg.searchE85Dtcs("5D8C", "DSC");
  assert.ok(dsc.some((d) => d.c === "5D8C" && /Sensor-Cluster/i.test(d.t)));

  const eps = prg.searchE85Dtcs("610C", "EPS");
  assert.ok(eps.some((d) => d.c === "610C"));

  const egs = prg.searchE85Dtcs("01", "EGS");
  assert.ok(egs.some((d) => d.c === "01" && /EDS 1/i.test(d.t)));

  const gm5 = prg.searchE85Dtcs("B4", "GM5");
  assert.ok(gm5.some((d) => d.c === "B4" && /Energiesparmode/i.test(d.t)));

  const cvm = prg.searchE85Dtcs("01", "CVM");
  assert.ok(cvm.some((d) => d.c === "01" && /Codier/i.test(d.t)));
});

test("MS45 FUMWELTTEXTE scaling matches factory formulas", () => {
  assert.equal(Object.keys(prg.MS45_FUMWELTTEXTE).length, 248);

  // 0x4105 Coolant temp: raw - 40 °C -> 130 - 40 = 90 °C
  const ect = prg.decodeEnvironmentalValue("4105", 130);
  assert.equal(ect.known, true);
  assert.equal(ect.value, 90);

  // 0x410C Engine speed: raw * 64 rpm -> 12 * 64 = 768 rpm
  const rpm = prg.decodeEnvironmentalValue("0x410C", 12);
  assert.equal(rpm.value, 768);

  // 0x410E Ignition timing: raw * 0.5 - 64 -> 148 * 0.5 - 64 = +10 °KW
  const ign = prg.decodeEnvironmentalValue("410E", 148);
  assert.equal(ign.value, 10);

  // 0x4106 Lambda integrator: raw * 0.78125 - 100 -> 128 -> 0%
  const lam = prg.decodeEnvironmentalValue("4106", 128);
  assert.equal(lam.value, 0);

  // 0x4116 Signed char Lambda regelfaktor: 0xF6 (-10) * 0.3906 = -3.906%
  const signedLam = prg.decodeEnvironmentalValue("4116", 0xf6);
  assert.equal(signedLam.raw, -10);
  assert.equal(signedLam.value, -3.906);

  // Unknown UWNR returns known: false
  const unk = prg.decodeEnvironmentalValue("9999", 42);
  assert.equal(unk.known, false);
});

test("MS45 FUMWELTMATRIX maps DTCs to exact 4 environmental freeze-frame conditions", () => {
  assert.equal(Object.keys(prg.MS45_FUMWELTMATRIX).length, 328);

  const spec = prg.getDtcFreezeFrameSpec("2718");
  assert.equal(spec.found, true);
  assert.deepEqual(
    spec.conditions.map((c) => c.uwnr),
    ["4111", "4136", "417C", "413C"]
  );

  const rec = prg.decodeFreezeFrameRecord("2718", "19 82 55 7A");
  assert.equal(rec.found, true);
  assert.equal(rec.values.length, 4);
  // First condition 0x4111 Motordrehzahl: 0x19 (25) * 32 = 800 rpm
  assert.equal(rec.values[0].uwnr, "4111");
  assert.equal(rec.values[0].value, 800);
});

test("MS45 STATUS_READINESS (21 05) decodes 8 OBD-II monitors and MIL state", () => {
  // 61 05 [MIL=0, DTCs=0] [B=07] [C=6D supported: Cat, EVAP, SecAir, O2, O2Heat] [D=00 all ready]
  const ready = prg.decodeReadinessBytes("61 05 00 07 6D 00");
  assert.equal(ready.valid, true);
  assert.equal(ready.milOn, false);
  assert.equal(ready.dtcCount, 0);
  assert.equal(ready.supportedCount, 5);
  assert.equal(ready.readyCount, 5);
  assert.equal(ready.incompleteCount, 0);
  assert.equal(ready.emissionsReady, true);

  // MIL ON (0x82 -> MIL on, 2 DTCs) and EVAP (0x04) + SecAir (0x08) incomplete (0x0C)
  const notReady = prg.decodeReadinessBytes("61 05 82 07 6D 0C");
  assert.equal(notReady.valid, true);
  assert.equal(notReady.milOn, true);
  assert.equal(notReady.dtcCount, 2);
  assert.equal(notReady.incompleteCount, 2);
  assert.equal(notReady.emissionsReady, false);

  const evap = notReady.monitors.find((m) => m.obd === "OBD_EVAPORATE");
  assert.equal(evap.status, "INCOMPLETE");

  // 2-byte shorthand [supported, incomplete]
  const twoByte = prg.decodeReadinessBytes("6D 00");
  assert.equal(twoByte.valid, true);
  assert.equal(twoByte.emissionsReady, true);
});

test("MS45 enum status tables decode EWS, fault symptom, and engine states", () => {
  assert.match(prg.decodeMs45Enum("EWSEMPFANGSSTATUS", 0x00), /akzeptiert/i);
  assert.match(prg.decodeMs45Enum("FARTTEXTE", 0x01), /oberhalb/i);
  assert.match(prg.decodeMs45Enum("STATE_ENG", 0x02), /Leerlauf/i);
  assert.match(prg.decodeMs45Enum("DIAGNOSE_STATUS", 0x03), /beendet/i);
});

test("Community TOML packs, simulator freeze file, and index.html wiring are intact and pure LF", () => {
  const files = [
    "community/dtc/e85_kwp_prg_dtcs.toml",
    "community/dtc/e85_ds2_prg_dtcs.toml",
    "community/profiles/e85_prg_live.toml",
    "src/js/e85_prg_decoders.js",
    "src/js/ista_parity_ui.js",
    "src/index.html",
  ];
  for (const rel of files) {
    const text = fs.readFileSync(path.join(REPO_ROOT, rel), "utf8");
    assert.ok(!text.includes("\r\n"), `${rel} must use pure LF line endings`);
  }

  // Ensure simulator freeze schema community/freeze/12.toml was not modified/broken
  const freeze12 = fs.readFileSync(path.join(REPO_ROOT, "community/freeze/12.toml"), "utf8");
  assert.ok(freeze12.includes("[[field]]"));

  // Ensure index.html wires e85_prg_decoders.js and Card 4 controls
  const html = fs.readFileSync(path.join(REPO_ROOT, "src/index.html"), "utf8");
  assert.ok(html.includes('src="js/e85_prg_decoders.js"'));
  assert.ok(html.includes('id="ista-rdy-hex"'));
  assert.ok(html.includes('id="ista-ff-dtc"'));
  assert.ok(html.includes('id="ista-dtc-mod"'));
  assert.ok(html.includes('id="ista-rdy-live"'));
  assert.ok(html.includes('id="ista-ff-live"'));
  assert.ok(html.includes('>Workshop</button>'));
});
