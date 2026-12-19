"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const cloneUi = require("../dme_clone_ui.js");

test("MS45_BENCH_PINOUT documents X60001 power, ground, K-Line and BDM141 boundary", () => {
  assert.ok(Array.isArray(cloneUi.MS45_BENCH_PINOUT));
  assert.equal(cloneUi.MS45_BENCH_PINOUT.length, 4);
  const joined = cloneUi.MS45_BENCH_PINOUT.map((p) => `${p.pins} ${p.role} ${p.notes}`).join(" ");
  assert.match(joined, /1, 7, 8/);
  assert.match(joined, /5, 6/);
  assert.match(joined, /K-Line/);
  assert.match(joined, /BDM141/);
});

test("parseRoutineIdHex accepts 0x0300, bare hex, empty default, and rejects invalid input", () => {
  assert.equal(cloneUi.parseRoutineIdHex("0x0300"), 0x0300);
  assert.equal(cloneUi.parseRoutineIdHex("0301"), 0x0301);
  assert.equal(cloneUi.parseRoutineIdHex(""), 0x0300);
  assert.throws(() => cloneUi.parseRoutineIdHex("0xZZZZ"), /Invalid hex routine ID/);
  assert.throws(() => cloneUi.parseRoutineIdHex("12345"), /Invalid hex routine ID/);
});

test("renderCloneBundleHtml formats complete 3-chip MS45.0 demo manifest cleanly", () => {
  const demo = cloneUi.buildDemoCloneBundleManifest();
  const html = cloneUi.renderCloneBundleHtml(demo);
  assert.match(html, /COMPLETE 3-CHIP BDM VAULT/);
  assert.match(html, /4560BN00/);
  assert.match(html, /MPC555 Internal Flash/);
  assert.match(html, /Am29BL802C External Flash/);
  assert.match(html, /Serial EEPROM/);
});

test("renderCompatibilityReportHtml renders compatible MS45.0 pair and blocks MS45.0 vs MS45.1", () => {
  const okHtml = cloneUi.renderCompatibilityReportHtml(cloneUi.buildDemoCompatibilityReport(false));
  assert.match(okHtml, /COMPATIBLE — SAFE TO CLONE/);
  assert.match(okHtml, /4560BN00/);
  assert.match(okHtml, /4560BO00/);

  const blockedHtml = cloneUi.renderCompatibilityReportHtml(cloneUi.buildDemoCompatibilityReport(true));
  assert.match(blockedHtml, /BLOCKED — INCOMPATIBLE DME HARDWARE/);
  assert.match(blockedHtml, /MS45\.1/);
});

test("renderEwsSyncReportHtml shows post-sync 10-second key-off instructions only on live success", () => {
  const dryHtml = cloneUi.renderEwsSyncReportHtml({
    dry_run: true,
    succeeded: true,
    target_addr: 0x12,
    routine_hex: "0x0300",
    planned_frames: ["10 86", "31 01 03 00"],
    steps: [{ name: "Battery Voltage Gate", ok: true, detail: "12.80 V" }],
    post_sync_instructions: ["Turn ignition OFF for 10 seconds"],
    error: null,
  });
  assert.match(dryHtml, /DRY-RUN PRE-CHECK: PASSED/);
  assert.doesNotMatch(dryHtml, /Turn ignition OFF for 10 seconds/);

  const liveHtml = cloneUi.renderEwsSyncReportHtml({
    dry_run: false,
    succeeded: true,
    target_addr: 0x12,
    routine_hex: "0x0300",
    planned_frames: ["10 86", "31 01 03 00"],
    steps: [{ name: "EWS3 Rolling-Code Sync Routine", ok: true, detail: "71 01 03 00" }],
    post_sync_instructions: ["Turn ignition OFF for 10 seconds"],
    error: null,
  });
  assert.match(liveHtml, /LIVE \/ SIMULATOR EXECUTION: PASSED/);
  assert.match(liveHtml, /Turn ignition OFF for 10 seconds/);
});

test("renderBenchPinoutAndChecklistHtml escapes cleanly and includes swap checklist", () => {
  const html = cloneUi.renderBenchPinoutAndChecklistHtml();
  assert.match(html, /X60001/);
  assert.match(html, /OEM STOCK/);
  assert.match(html, /TEST CLONE/);
  assert.doesNotMatch(html, /onclick=/i);
});

test("dme_clone_ui.js is CSP-safe (no eval, new Function, or inline event handlers)", () => {
  const src = fs.readFileSync(path.join(__dirname, "..", "dme_clone_ui.js"), "utf8");
  assert.doesNotMatch(src, /\beval\s*\(/);
  assert.doesNotMatch(src, /new\s+Function\s*\(/);
  assert.doesNotMatch(src, /onclick\s*=/i);
});

test("buildSamplePatchSpecJson produces valid JSON schema with expected_osid and hunks", () => {
  const parsed = JSON.parse(cloneUi.buildSamplePatchSpecJson());
  assert.equal(parsed.schema_version, 1);
  assert.equal(parsed.expected_osid, "4560BN00");
  assert.equal(parsed.expected_bin_size, 1048576);
  assert.ok(Array.isArray(parsed.hunks) && parsed.hunks.length === 1);
});

test("renderPatchReportHtml renders ready, applied, and blocked states cleanly", () => {
  const readyHtml = cloneUi.renderPatchReportHtml(cloneUi.buildDemoPatchReport());
  assert.match(readyHtml, /READY TO APPLY/);
  assert.match(readyHtml, /0x040100/);
  assert.match(readyHtml, /4560BN00/);

  const blockedHtml = cloneUi.renderPatchReportHtml({
    action: "apply",
    succeeded: false,
    state: "blocked",
    patch_name: "Bad OSID Patch",
    detected_variant: "MS45.0",
    detected_osid: "4560BO00",
    input_sha256: "abcdef0123456789",
    hunks: [],
    blockers: ["OSID mismatch: binary is '4560BO00', patch requires '4560BN00'."],
    warnings: [],
  });
  assert.match(blockedHtml, /BLOCKED — REFUSED TO MODIFY BINARY/);
  assert.match(blockedHtml, /OSID mismatch/);
});
