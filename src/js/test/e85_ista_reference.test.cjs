"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const ref = require("../e85_ista_reference.js");

test("e85_ista_reference exports full factory ISTA+ counts", () => {
  const stats = ref.getStats();
  assert.equal(stats.locations, 285);
  assert.equal(stats.docs, 112);
  assert.ok(stats.m54Locations >= 250, "expected >= 250 M54-compatible locations");
  assert.ok(stats.m54Docs >= 60, "expected >= 60 M54-compatible docs");
  assert.ok(stats.repairs >= 6, "expected >= 6 M54 repair procedures");
});

test("searchLocations locates MS45 DME A6000 and E-box fuses A8680", () => {
  const dme = ref.searchLocations("A6000", { m54Only: true });
  assert.ok(dme.length >= 1);
  assert.ok(dme.some((x) => x.graphicId === "GR_EO_E85_12_0020" && x.components.includes("X60001")));

  const fuses = ref.searchLocations("A8680", { m54Only: true });
  assert.ok(fuses.some((x) => x.graphicId === "GR_EO_E85_12_0025"));

  // N52-only engine harness locations are filtered when m54Only=true
  const n52Filtered = ref.searchLocations("GR_EO_E85_12N52", { m54Only: true });
  assert.equal(n52Filtered.length, 0);
  const n52All = ref.searchLocations("GR_EO_E85_12N52", { m54Only: false });
  assert.ok(n52All.length > 0);
});

test("searchDocs finds 5HP19 ATF spec, pre-2006 E85 bus overview, and pinouts", () => {
  const atf = ref.searchDocs("LT 71 141", { m54Only: true });
  assert.ok(atf.length >= 1);
  assert.ok(atf[0].text.includes("83 22 9 407 807"));

  const bus = ref.searchDocs("until 01/2006", { m54Only: true });
  assert.ok(bus.some((d) => d.title.includes("Overview of bus structures: E85 until 01/2006")));

  const pinout = ref.searchDocs("X610", { m54Only: true });
  assert.ok(pinout.some((d) => d.title.includes("A11a Heating/air conditioning")));

  // N52 engine docs excluded in M54-only focus mode
  const n52Focus = ref.searchDocs("Electric coolant pump, engine N52", { m54Only: true });
  assert.equal(n52Focus.length, 0);
  const n52All = ref.searchDocs("Electric coolant pump, engine N52", { m54Only: false });
  assert.equal(n52All.length, 1);
});

test("index.html wires Card 7 and e85_ista_reference.js", () => {
  const html = fs.readFileSync(path.resolve(__dirname, "../../index.html"), "utf8");
  assert.ok(html.includes('id="ista-ref-search"'));
  assert.ok(html.includes('id="ista-ref-tab-loc"'));
  assert.ok(html.includes('id="ista-ref-tab-doc"'));
  assert.ok(html.includes('id="ista-ref-svg-file"'));
  assert.ok(html.includes('<script src="js/e85_ista_reference.js"></script>'));
});
