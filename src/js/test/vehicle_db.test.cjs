"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { lookupVin } = require("../vehicle_db.js");
const db = {
  "WBA8E9": { options: ["M Sport", "N55"] },
  "WBA8E": { options: ["Generic F30"] },
};
test("longest prefix wins", ()=>{
  assert.deepEqual(lookupVin("WBA8E9G51GNU12345", db), ["M Sport","N55"]);
  assert.deepEqual(lookupVin("WBA8E3", db), ["Generic F30"]);
});
test("no match empty", ()=>{
  assert.deepEqual(lookupVin("XYZ123", db), []);
});
test("e90 and e70 prefixes", ()=>{
  const rich = {
    WBA3C1: { options: ["N52 3.0", "E90 328i"] },
    "5UXZV4": { options: ["N62 4.8", "E70 X5 4.8i"] },
  };
  assert.deepEqual(lookupVin("WBA3C11070A12345", rich), ["N52 3.0", "E90 328i"]);
  assert.deepEqual(lookupVin("5UXZV4C58J0L12345", rich), ["N62 4.8", "E70 X5 4.8i"]);
});
test("e85 z4 m54 prefixes", ()=>{
  const e85 = {
    "4USBT3": { options: ["M54 2.5", "E85 Z4 2.5i", "2003-2005"] },
    "4USBT5": { options: ["M54 3.0", "E85 Z4 3.0i", "2003-2005"] },
    "WBABT3": { options: ["M54 2.5", "E85 Z4 2.5i (EU)", "2003-2005"] },
    "WBABT5": { options: ["M54 3.0", "E85 Z4 3.0i (EU)", "2003-2005"] },
  };
  assert.deepEqual(lookupVin("4USBT33565LS56460", e85), ["M54 2.5", "E85 Z4 2.5i", "2003-2005"]);
  assert.deepEqual(lookupVin("4USBT53545LT12345", e85), ["M54 3.0", "E85 Z4 3.0i", "2003-2005"]);
  assert.deepEqual(lookupVin("WBABT31040LR12345", e85), ["M54 2.5", "E85 Z4 2.5i (EU)", "2003-2005"]);
  assert.deepEqual(lookupVin("WBABT51040LR12345", e85), ["M54 3.0", "E85 Z4 3.0i (EU)", "2003-2005"]);
});

test("classic/enthusiast BMW expansion pack VINs and profiles are present", () => {
  const fs = require("node:fs");
  const path = require("node:path");
  const root = path.resolve(__dirname, "../../..");
  const vdb = fs.readFileSync(path.join(root, "community/vehicle_db.toml"), "utf8");
  for (const prefix of ["WBAEV5", "WBSBL9", "4USBT9", "WBSBG9", "4USBU5", "WBADT6"]) {
    assert.ok(vdb.includes(`["${prefix}"]`), `Missing VIN prefix ${prefix}`);
  }
  for (const prof of [
    "m54_ms43.toml",
    "s54_mss54.toml",
    "m52_ms41.toml",
    "m52tu_ms42.toml",
    "zf_6hp19_egs.toml",
    "zf_8hp_egs.toml",
  ]) {
    assert.ok(fs.existsSync(path.join(root, "community/profiles", prof)), `Missing profile ${prof}`);
  }
  for (const dtc of ["zf_5hp19_egs.toml", "zf_6hp19_egs.toml", "zf_8hp_egs.toml"]) {
    assert.ok(fs.existsSync(path.join(root, "community/dtc", dtc)), `Missing DTC pack ${dtc}`);
  }
});
