const test = require("node:test");
const assert = require("node:assert/strict");
const tools = require("../e85_workshop_tools.js");
const prg = require("../e85_prg_decoders.js");

test("19-module E85 PRG DTC dictionary includes lighting, airbag, chassis, and audio modules", () => {
  assert.ok(prg.E85_PRG_DTCS.length >= 1400, `expected >= 1400 DTCs, got ${prg.E85_PRG_DTCS.length}`);
  for (const mod of ["DME", "EGS", "DSC", "EPS", "SIM85", "SBSL85", "SBSR85", "LSZ", "LWS5", "RLS", "PDC", "RAD", "DSP", "DWA"]) {
    const hits = prg.searchE85Dtcs("", mod);
    assert.ok(hits.length > 0, `expected DTCs for module ${mod}`);
  }
  const simHits = prg.searchE85Dtcs("93A8", "SIM85");
  assert.equal(simHits.length, 1);
  assert.match(simHits[0].t, /Watchdog/i);
});

test("parseIfhTrace decodes KWP2000 + DS2 sample frames and flags unknown PIDs", () => {
  const res = tools.parseIfhTrace(tools.SAMPLE_IFH_TRACE);
  assert.equal(res.total, 12);
  assert.equal(res.kwpCount, 8);
  assert.equal(res.ds2Count, 4);
  assert.equal(res.badChecksumCount, 0);
  assert.ok(res.unknowns.some((u) => u.includes("KWP 21 99")), "expected unmapped KWP 21 99 flag");
  assert.equal(res.frames[0].module, "DME MS45.0");
  assert.equal(res.frames[8].module, "EGS 5HP19 (DS2)");
  assert.equal(res.frames[10].module, "LSZ Light Center");
});

test("parseIfhTrace detects bad checksums on KWP2000 and DS2 frames", () => {
  const bad = [
    "SEND: 82 12 F1 21 05 FF",
    "SEND: 32 05 04 00 99",
  ].join("\n");
  const res = tools.parseIfhTrace(bad);
  assert.equal(res.total, 2);
  assert.equal(res.badChecksumCount, 2);
});

test("all 8 E85 actuators carry PRG job references, wire hex, and safety notes", () => {
  assert.equal(tools.E85_ACTUATORS.length, 8);
  for (const a of tools.E85_ACTUATORS) {
    assert.ok(a.id && a.module && a.bus && a.prg && a.wire && a.safety);
  }
});
