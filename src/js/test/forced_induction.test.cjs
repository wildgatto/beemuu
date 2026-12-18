"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const fi = require("../forced_induction_ui.js");
const la = require("../log_analyzer.js");

test("computeInjectorScaling normalizes rail pressure, K_TI multiplier, and E85 headroom", () => {
  const gas = fi.computeInjectorScaling({
    cylinders: 6,
    stockFlowCc: 215,
    newFlowCc: 440,
    ratedPressureBar: 3.0,
    railPressureBar: 3.5,
    fuelType: "gas93",
    targetWhp: 265,
    drivetrainLossPct: 16,
  });
  // 440 * sqrt(3.5 / 3.0) ~= 475.25 cc/min
  assert.ok(gas.effectiveNewCc > 470 && gas.effectiveNewCc < 480);
  // 215 / 475.25 ~= 0.4524
  assert.ok(gas.ktiMultiplier > 0.44 && gas.ktiMultiplier < 0.46);
  assert.ok(gas.estDutyPct < 80, "440 cc @ 3.5 bar should easily support 265 WHP on 93 oct");

  const e85 = fi.computeInjectorScaling({
    cylinders: 6,
    stockFlowCc: 215,
    newFlowCc: 440,
    ratedPressureBar: 3.0,
    railPressureBar: 3.5,
    fuelType: "e85",
    targetWhp: 360,
    drivetrainLossPct: 16,
  });
  assert.ok(e85.ktiMultiplier > gas.ktiMultiplier * 1.25, "E85 needs ~1.32x higher K_TI pulse width");
  assert.ok(e85.estDutyPct > 85, "440 cc at 360 WHP on E85 should exceed safe 85% duty");
  assert.ok(e85.warnings.some((w) => w.includes("duty cycle")));
});

test("computeMafScaling computes housing area ratio and flags stock 250 g/s saturation", () => {
  const rescaled = fi.computeMafScaling({
    stockMafIdMm: 70,
    newMafIdMm: 89,
    targetWhp: 280,
    drivetrainLossPct: 16,
  });
  assert.ok(rescaled.areaRatio > 1.60 && rescaled.areaRatio < 1.63);
  assert.equal(rescaled.exceedsStockMaf, true);
  assert.ok(rescaled.warnings.some((w) => w.includes("Multiply the MAF transfer table")));

  const stockHousingHighHp = fi.computeMafScaling({
    stockMafIdMm: 70,
    newMafIdMm: 70,
    targetWhp: 300,
    drivetrainLossPct: 16,
  });
  assert.ok(stockHousingHighHp.warnings.some((w) => w.includes("saturation")));
});

test("computeBoostPlan flags MS45.0 narrowband O2 and ZF 5HP19 torque ceiling", () => {
  const z4Sc = fi.computeBoostPlan(fi.PRESETS.m54b25_sc_7psi);
  assert.ok(z4Sc.totalRetardDeg >= 8.0, "7 PSI on 10.5:1 CR 93 oct should pull >= 8 deg");
  assert.ok(z4Sc.targetLambda <= 0.80);
  assert.ok(z4Sc.warnings.some((w) => w.includes("MS45.0 Narrowband O2")));
  assert.ok(z4Sc.warnings.some((w) => w.includes("ZF 5HP19")));
});

test("log_analyzer analyzeForcedInductionSafety detects lean-under-boost, knock retard, and IAT heat soak", () => {
  const csv = la.buildDemoBoostedM54LogCsv();
  const parsed = la.parseLogCsv(csv);
  assert.ok(parsed.columns.boost);
  assert.ok(parsed.columns.afr);
  assert.ok(parsed.columns.knock);
  assert.ok(parsed.columns.iat);

  const scan = la.analyzeForcedInductionSafety(parsed);
  assert.equal(scan.hasFiChannels, true);
  assert.equal(scan.ok, false);
  assert.ok(scan.peakBoostPsi >= 6.5);
  assert.ok(scan.leanEvents >= 1, "Should flag lean samples > 12.2 AFR under boost");
  assert.ok(scan.knockEvents >= 1, "Should flag knock retard >= 3.0 deg");
  assert.ok(scan.iatEvents >= 1, "Should flag IAT >= 60 C");
});

test("index.html wires Forced Induction Toolkit and Log Analyzer Boosted SC Demo", () => {
  const html = fs.readFileSync(path.join(__dirname, "../../index.html"), "utf8");
  for (const id of [
    "fi-preset-select",
    "fi-setup",
    "fi-ecu",
    "fi-trans",
    "fi-fuel",
    "fi-boost-psi",
    "fi-calc-btn",
    "fi-details",
    "la-load-fi-demo",
    "la-fi-safety",
  ]) {
    assert.ok(html.includes(`id="${id}"`), `Missing #${id} in index.html`);
  }
  assert.ok(html.includes('src="js/forced_induction_ui.js"'));
});
