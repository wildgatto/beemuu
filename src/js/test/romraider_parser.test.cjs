"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const rr = require("../romraider_parser.js");
const xdf = require("../xdf_parser.js");
const mapsUi = require("../maps_ui.js");

const SAMPLE_MS45_RR_XML = `<?xml version="1.0" encoding="UTF-8"?>
<!-- Synthetic Siemens MS45.0 RomRaider definition matching pazi88 hierarchy -->
<roms>
  <rom>
    <romid>
      <xmlid>MS45BASE</xmlid>
      <make>BMW</make>
      <model>E85 Z4 2.5i</model>
      <submodel>M54B25</submodel>
    </romid>
    <table type="3D" name="Ignition Timing - Base" category="Ignition" storagetype="uint8" endian="big" sizex="3" sizey="2">
      <scaling units="deg BTDC" expr="x*0.75-23.625" to_byte="(x+23.625)/0.75" format="0.00" />
      <table type="X Axis" name="Load" storagetype="uint16" endian="big" sizey="3">
        <scaling units="mg/stk" expr="x*0.021195" format="0.0" />
      </table>
      <table type="Y Axis" name="Engine Speed" storagetype="uint16" endian="big" sizey="2">
        <scaling units="RPM" expr="x" format="0" />
      </table>
      <description>Base spark advance map</description>
    </table>
    <table type="2D" name="Intake VANOS Target" category="VANOS" storagetype="uint8" endian="big" sizey="3">
      <scaling units="deg CA" expr="x*0.5" format="0.0" />
      <table type="Static Y Axis" name="RPM Breakpoints" sizey="3">
        <data>1500</data>
        <data>3500</data>
        <data>5500</data>
      </table>
    </table>
    <table type="1D" name="Rev Limiter" category="Limiters" storagetype="uint16" endian="big">
      <scaling units="RPM" expr="x" format="0" />
    </table>
    <table type="1D" name="Unmapped Base Only Table" category="Misc" storagetype="uint8" endian="big">
      <scaling units="raw" expr="x" format="0" />
    </table>
  </rom>

  <rom base="MS45BASE">
    <romid>
      <xmlid>4560BN00</xmlid>
      <internalidaddress>0x0020</internalidaddress>
      <internalidstring>4560BN00</internalidstring>
      <make>BMW</make>
      <model>E85 Z4 2.5i</model>
      <submodel>MS45.0</submodel>
      <filesize>116kb</filesize>
    </romid>
    <table name="Ignition Timing - Base" storageaddress="0x0100">
      <table type="X Axis" storageaddress="0x0080" />
      <table type="Y Axis" storageaddress="0x0090" />
    </table>
    <table name="Intake VANOS Target" storageaddress="0x0120" />
    <table name="Rev Limiter" storageaddress="0x0140" />
  </rom>

  <rom base="MS45BASE">
    <romid>
      <xmlid>4560BO00</xmlid>
      <internalidaddress>0x0020</internalidaddress>
      <internalidstring>4560BO00</internalidstring>
      <make>BMW</make>
      <model>E85 Z4 2.5i</model>
      <submodel>MS45.0</submodel>
    </romid>
    <table name="Rev Limiter" storageaddress="0x0240" />
  </rom>
</roms>`;

function writeAscii(buf, offset, str) {
  for (let i = 0; i < str.length; i++) {
    buf[offset + i] = str.charCodeAt(i);
  }
}

test("isRomRaiderXml distinguishes RomRaider XML from TunerPro XDF", () => {
  assert.equal(rr.isRomRaiderXml(SAMPLE_MS45_RR_XML), true);
  assert.equal(rr.isRomRaiderXml(mapsUi.DEMO_MS45_XDF), false);
  assert.equal(rr.isRomRaiderXml(""), false);
});

test("listRomIds identifies base ROM and concrete MS45 OSIDs", () => {
  const roms = rr.listRomIds(SAMPLE_MS45_RR_XML);
  assert.equal(roms.length, 3);
  assert.equal(roms[0].xmlid, "MS45BASE");
  assert.equal(roms[0].isBase, true);
  assert.equal(roms[1].xmlid, "4560BN00");
  assert.equal(roms[1].isBase, false);
  assert.equal(roms[1].base, "MS45BASE");
  assert.equal(roms[1].internalidaddress, 0x20);
  assert.equal(roms[2].xmlid, "4560BO00");
  assert.equal(roms[2].isBase, false);
});

test("parseRomRaiderXml resolves base inheritance and integrates end-to-end with beeemuuXdf", () => {
  const bin = new Uint8Array(0x400).fill(0xff);
  writeAscii(bin, 0x0020, "4560BN00");

  // X axis (3 x u16 BE at 0x0080)
  const dv = new DataView(bin.buffer);
  dv.setUint16(0x0080, 10000, false);
  dv.setUint16(0x0082, 20000, false);
  dv.setUint16(0x0084, 30000, false);
  // Y axis (2 x u16 BE at 0x0090)
  dv.setUint16(0x0090, 2000, false);
  dv.setUint16(0x0092, 4000, false);
  // 3D ignition table (2 rows x 3 cols = 6 bytes at 0x0100): raw 45 -> 45*0.75-23.625 = 10.125
  bin.set([45, 47, 49, 51, 53, 55], 0x0100);
  // 2D VANOS table (3 bytes at 0x0120): raw 20, 40, 60 -> 10.0, 20.0, 30.0
  bin.set([20, 40, 60], 0x0120);
  // 1D Rev Limiter (u16 BE at 0x0140): 6500 RPM
  dv.setUint16(0x0140, 6500, false);

  const def = rr.parseRomRaiderXml(SAMPLE_MS45_RR_XML, { binaryBytes: bin });
  assert.equal(def.romraiderMeta.xmlid, "4560BN00");
  assert.equal(def.romraiderMeta.matchedBy, "binary_address");
  assert.deepEqual(def.romraiderMeta.baseChain, ["MS45BASE", "4560BN00"]);
  assert.equal(def.romraiderMeta.skippedBaseOnlyTables, 1);

  assert.equal(def.tables.length, 2);
  assert.equal(def.constants.length, 1);

  // Verify 3D table read & edit round-trip through beeemuuXdf
  const ignTbl = def.tables.find((t) => t.title === "Ignition Timing - Base");
  assert.ok(ignTbl);
  const readIgn = xdf.readTable(bin, ignTbl, def.header.baseOffset);
  assert.equal(readIgn.rows, 2);
  assert.equal(readIgn.cols, 3);
  assert.equal(readIgn.yValues[0], 2000);
  assert.equal(readIgn.yValues[1], 4000);
  assert.ok(Math.abs(readIgn.values[0][0] - 10.125) < 1e-6);

  // Verify 2D static-axis table
  const vanosTbl = def.tables.find((t) => t.title === "Intake VANOS Target");
  const readVanos = xdf.readTable(bin, vanosTbl, def.header.baseOffset);
  assert.equal(readVanos.rows, 1);
  assert.equal(readVanos.cols, 3);
  assert.deepEqual(readVanos.xValues, [1500, 3500, 5500]);
  assert.deepEqual(readVanos.values[0], [10, 20, 30]);

  // Verify 1D scalar read/write round-trip
  const revConst = def.constants[0];
  assert.equal(revConst.title, "Rev Limiter");
  assert.equal(xdf.readConstant(bin, revConst, def.header.baseOffset).value, 6500);
  const tuned = new Uint8Array(bin);
  xdf.writeConstant(tuned, revConst, 6800, def.header.baseOffset);
  assert.equal(xdf.readConstant(tuned, revConst, def.header.baseOffset).value, 6800);
});

test("parseRomRaiderXml auto-matches alternate OSID from binary and supports explicit romId", () => {
  const binBo = new Uint8Array(0x400).fill(0xff);
  writeAscii(binBo, 0x0020, "4560BO00");
  new DataView(binBo.buffer).setUint16(0x0240, 6500, false);

  const def = rr.parseRomRaiderXml(SAMPLE_MS45_RR_XML, { binaryBytes: binBo });
  assert.equal(def.romraiderMeta.xmlid, "4560BO00");
  assert.equal(def.constants.length, 1);
  assert.equal(def.constants[0].embedded.address, 0x0240);

  const explicit = rr.parseRomRaiderXml(SAMPLE_MS45_RR_XML, { romId: "4560BN00" });
  assert.equal(explicit.romraiderMeta.xmlid, "4560BN00");
  assert.equal(explicit.romraiderMeta.matchedBy, "explicit");
});

test("maps_ui.parseDefinitionXml routes RomRaider XML and TunerPro XDF cleanly, and index.html loads parser", () => {
  const resRr = mapsUi.parseDefinitionXml(SAMPLE_MS45_RR_XML);
  assert.equal(resRr.format, "romraider");
  assert.ok(resRr.kindLabel.includes("4560BN00"));
  assert.equal(resRr.definition.tables.length, 2);

  const resXdf = mapsUi.parseDefinitionXml(mapsUi.DEMO_MS45_XDF);
  assert.equal(resXdf.format, "xdf");
  assert.ok(resXdf.definition.tables.length >= 1);

  const html = fs.readFileSync(path.join(__dirname, "../../index.html"), "utf8");
  assert.ok(html.includes('src="js/romraider_parser.js"'));
  assert.ok(html.includes("Load .xdf / .xml"));
});
