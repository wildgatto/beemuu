const test = require("node:test");
const assert = require("node:assert/strict");
const xdf = require("../xdf_parser.js");

const SAMPLE_MS45_XDF = `
<XDFFORMAT version="1.60">
  <XDFHEADER>
    <deftitle>Siemens MS45.0 Sample</deftitle>
    <description>Synthetic MS45.0 test fixture</description>
    <author>BeeEmUu Test</author>
    <BASEOFFSET offset="0" subtract="0" />
    <CATEGORY index="0x0" name="Limiters" />
    <CATEGORY index="0x1" name="Ignition" />
    <CATEGORY index="0x2" name="Flags" />
  </XDFHEADER>

  <XDFCONSTANT uniqueid="0x1001">
    <title>Rev Limiter (N_MAX)</title>
    <description>Engine RPM hard cut</description>
    <CATEGORYMEM index="0" category="0" />
    <EMBEDDEDDATA mmedtypeflags="0x00" mmedaddress="0x10" mmedelementsizebits="16" />
    <units>RPM</units>
    <decimalpl>0</decimalpl>
    <MATH equation="X*0.25" />
  </XDFCONSTANT>

  <XDFFLAG uniqueid="0x2001">
    <title>Secondary Air Pump (SAP)</title>
    <CATEGORYMEM index="0" category="2" />
    <EMBEDDEDDATA mmedtypeflags="0x00" mmedaddress="0x14" mmedelementsizebits="8" />
    <mask>0x04</mask>
  </XDFFLAG>

  <XDFTABLE uniqueid="0x3001">
    <title>Base Ignition Timing</title>
    <CATEGORYMEM index="0" category="1" />
    <XDFAXIS id="x">
      <EMBEDDEDDATA mmedtypeflags="0x00" mmedaddress="0x20" mmedelementsizebits="8" />
      <indexcount>3</indexcount>
      <units>Load</units>
      <MATH equation="X*1" />
    </XDFAXIS>
    <XDFAXIS id="y">
      <indexcount>2</indexcount>
      <units>RPM</units>
      <LABEL index="0" value="2000" />
      <LABEL index="1" value="4000" />
    </XDFAXIS>
    <XDFAXIS id="z">
      <EMBEDDEDDATA mmedtypeflags="0x01" mmedaddress="0x30" mmedelementsizebits="8" mmedrowcount="2" mmedcolcount="3" />
      <units>deg</units>
      <decimalpl>2</decimalpl>
      <MATH equation="X*0.75" />
    </XDFAXIS>
  </XDFTABLE>
</XDFFORMAT>
`;

test("parseXdf extracts header, categories, constants, flags, and tables", () => {
  const parsed = xdf.parseXdf(SAMPLE_MS45_XDF);
  assert.equal(parsed.header.title, "Siemens MS45.0 Sample");
  assert.equal(parsed.categories[0], "Limiters");
  assert.equal(parsed.categories[1], "Ignition");
  assert.equal(parsed.constants.length, 1);
  assert.equal(parsed.flags.length, 1);
  assert.equal(parsed.tables.length, 1);
  assert.equal(parsed.constants[0].embedded.address, 0x10);
  assert.equal(parsed.tables[0].zAxis.embedded.signed, true);
});

test("evalMath and invertMath handle linear and parenthesized expressions without eval", () => {
  assert.equal(xdf.evalMath("X*0.75-48", 100), 27);
  assert.equal(xdf.evalMath("(X - 128) * 100 / 128", 128), 0);
  assert.equal(xdf.evalMath("-X + 10", 4), 6);
  assert.equal(xdf.invertMath("X*0.25", 6800, 0, 65535), 27200);
  assert.equal(xdf.invertMath("X*0.75", 15, -128, 127), 20);
  assert.throws(() => xdf.evalMath("process.exit(1)", 0), /Unsupported identifier/);
});

test("readConstant, writeConstant, readFlag, and writeFlag round-trip big-endian MS45 bytes", () => {
  const parsed = xdf.parseXdf(SAMPLE_MS45_XDF);
  const bin = new Uint8Array(64);
  // 6500 RPM / 0.25 = 26000 = 0x6590 (big-endian)
  bin[0x10] = 0x65;
  bin[0x11] = 0x90;
  bin[0x14] = 0x05; // bit 0x04 set

  const rev = xdf.readConstant(bin, parsed.constants[0], parsed.header.baseOffset);
  assert.equal(rev.value, 6500);

  xdf.writeConstant(bin, parsed.constants[0], 7000, parsed.header.baseOffset);
  assert.equal(xdf.readConstant(bin, parsed.constants[0], parsed.header.baseOffset).value, 7000);

  assert.equal(xdf.readFlag(bin, parsed.flags[0], parsed.header.baseOffset).enabled, true);
  xdf.writeFlag(bin, parsed.flags[0], false, parsed.header.baseOffset);
  assert.equal(bin[0x14], 0x01); // preserves unrelated bit 0x01
  assert.equal(xdf.readFlag(bin, parsed.flags[0], parsed.header.baseOffset).enabled, false);
});

test("readTable, writeTableCell, and diffBins report structured tune changes", () => {
  const parsed = xdf.parseXdf(SAMPLE_MS45_XDF);
  const stock = new Uint8Array(64);
  // Rev limiter 6500 RPM
  stock[0x10] = 0x65;
  stock[0x11] = 0x90;
  // SAP enabled
  stock[0x14] = 0x04;
  // X axis load values at 0x20: 20, 50, 80
  stock[0x20] = 20;
  stock[0x21] = 50;
  stock[0x22] = 80;
  // 2x3 signed ignition map at 0x30 (raw * 0.75 deg), including a negative value (-4 * 0.75 = -3.0)
  const rawCells = [12, 16, 20, 24, 28, 0xfc];
  rawCells.forEach((v, idx) => {
    stock[0x30 + idx] = v;
  });

  const tbl = xdf.readTable(stock, parsed.tables[0], parsed.header.baseOffset);
  assert.deepEqual(tbl.xValues, [20, 50, 80]);
  assert.deepEqual(tbl.yValues, [2000, 4000]);
  assert.deepEqual(tbl.values, [
    [9, 12, 15],
    [18, 21, -3],
  ]);

  const tuned = new Uint8Array(stock);
  xdf.writeConstant(tuned, parsed.constants[0], 6800, parsed.header.baseOffset);
  xdf.writeFlag(tuned, parsed.flags[0], false, parsed.header.baseOffset);
  xdf.writeTableCell(tuned, parsed.tables[0], 1, 1, 24, parsed.header.baseOffset); // 21 -> 24 (+3 deg)

  const diff = xdf.diffBins(stock, tuned, parsed);
  assert.equal(diff.constants.length, 1);
  assert.equal(diff.constants[0].before, 6500);
  assert.equal(diff.constants[0].after, 6800);
  assert.equal(diff.flags.length, 1);
  assert.equal(diff.flags[0].before, true);
  assert.equal(diff.flags[0].after, false);
  assert.equal(diff.tables.length, 1);
  assert.equal(diff.tables[0].changedCells, 1);
  assert.equal(diff.tables[0].maxDelta, 3);
});
