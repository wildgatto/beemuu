/* RomRaider ECU Definition XML importer for Siemens MS45.0 / MS45.1
 * (e.g. pazi88/Siemens_ms45_RR-definitions) and generic RomRaider <roms> XMLs.
 *
 * Parses nested <rom> / <romid> / <table> / <scaling> trees with full
 * <rom base="..."> inheritance resolution and normalizes them into the exact
 * BeeEmUu XDF object schema consumed by beeemuuXdf & maps_ui.js.
 * Zero external dependencies; 100% CSP-safe (no eval / new Function). */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.beeemuuRomRaider = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const TYPE_SIGNED = 0x01;
  const TYPE_LSB_FIRST = 0x02;
  const TYPE_COL_MAJOR = 0x04;

  function decodeXmlEntities(str) {
    if (!str) return "";
    return str
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&apos;/g, "'")
      .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
      .replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(parseInt(dec, 10)))
      .replace(/&amp;/g, "&");
  }

  function parseAttrs(attrText) {
    const attrs = {};
    const re = /([A-Za-z_][\w:-]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
    let m;
    while ((m = re.exec(attrText)) !== null) {
      attrs[m[1].toLowerCase()] = decodeXmlEntities(m[2] !== undefined ? m[2] : m[3]);
    }
    return attrs;
  }

  function parseIntAuto(val, fallback = null) {
    if (val === undefined || val === null || val === "") return fallback;
    const s = String(val).trim();
    if (!s) return fallback;
    const n = /^0x/i.test(s) ? parseInt(s, 16) : parseInt(s, 10);
    return Number.isFinite(n) ? n : fallback;
  }

  /**
   * Minimal stack-based XML parser supporting nested identically-named tags
   * (critical for RomRaider's nested <table> inside <table> axes).
   */
  function parseXmlTree(xmlText) {
    const cleaned = xmlText
      .replace(/<\?[\s\S]*?\?>/g, "")
      .replace(/<!DOCTYPE[\s\S]*?>/gi, "")
      .replace(/<!--[\s\S]*?-->/g, "");

    const rootNode = { tag: "#root", attrs: {}, children: [], text: "" };
    const stack = [rootNode];
    const tokenRe = /<(\/)?([A-Za-z_][\w:-]*)((?:\s+[^>"']*(?:"[^"]*"|'[^']*'))*)\s*(\/)?>|([^<]+)/g;
    let m;
    while ((m = tokenRe.exec(cleaned)) !== null) {
      const parent = stack[stack.length - 1];
      if (m[5] !== undefined) {
        const chunk = decodeXmlEntities(m[5]);
        if (chunk.trim()) {
          parent.text = parent.text ? `${parent.text} ${chunk.trim()}` : chunk.trim();
        }
        continue;
      }
      const isClose = Boolean(m[1]);
      const tag = m[2].toLowerCase();
      const rawAttrs = m[3] || "";
      const isSelfClose = Boolean(m[4]);

      if (isClose) {
        for (let i = stack.length - 1; i >= 1; i--) {
          if (stack[i].tag === tag) {
            stack.length = i;
            break;
          }
        }
      } else {
        const node = {
          tag,
          attrs: parseAttrs(rawAttrs),
          children: [],
          text: "",
        };
        parent.children.push(node);
        if (!isSelfClose) {
          stack.push(node);
        }
      }
    }
    return rootNode;
  }

  function findChild(node, tag) {
    return node.children.find((c) => c.tag === tag) || null;
  }

  function findChildren(node, tag) {
    return node.children.filter((c) => c.tag === tag);
  }

  function childText(node, tag) {
    const c = findChild(node, tag);
    return c ? c.text.trim() : "";
  }

  function findAllByTag(node, tag, out = []) {
    for (const c of node.children) {
      if (c.tag === tag) out.push(c);
      findAllByTag(c, tag, out);
    }
    return out;
  }

  /**
   * Detect whether an XML string is a RomRaider ECU definition (<roms>/<rom>)
   * rather than a TunerPro .xdf (<XDFFORMAT>).
   */
  function isRomRaiderXml(xmlText) {
    if (typeof xmlText !== "string") return false;
    const stripped = xmlText.replace(/<!--[\s\S]*?-->/g, "");
    if (/<XDFFORMAT\b/i.test(stripped)) return false;
    return /<roms\b/i.test(stripped) || (/<rom\b/i.test(stripped) && /<romid\b/i.test(stripped));
  }

  function parseStorageSpec(storageTypeRaw, endianRaw, swapXy) {
    const st = (storageTypeRaw || "uint8").trim().toLowerCase();
    let bits = 8;
    let signed = false;
    if (st === "uint8" || st === "ubyte" || st === "byte") {
      bits = 8;
      signed = false;
    } else if (st === "int8" || st === "sbyte") {
      bits = 8;
      signed = true;
    } else if (st === "uint16" || st === "ushort") {
      bits = 16;
      signed = false;
    } else if (st === "int16" || st === "short") {
      bits = 16;
      signed = true;
    } else if (st === "uint32" || st === "ulong") {
      bits = 32;
      signed = false;
    } else if (st === "int32" || st === "long") {
      bits = 32;
      signed = true;
    }
    const littleEndian = (endianRaw || "big").trim().toLowerCase() === "little";
    const colMajor = Boolean(swapXy);
    let typeFlags = 0;
    if (signed) typeFlags |= TYPE_SIGNED;
    if (littleEndian) typeFlags |= TYPE_LSB_FIRST;
    if (colMajor) typeFlags |= TYPE_COL_MAJOR;
    return { elementSizeBits: bits, signed, littleEndian, colMajor, typeFlags };
  }

  function inferDecimalPlaces(formatStr) {
    if (!formatStr) return 2;
    const dot = String(formatStr).indexOf(".");
    if (dot < 0) return 0;
    const frac = String(formatStr).slice(dot + 1).replace(/[^0#]/g, "");
    return Math.min(6, frac.length);
  }

  function extractScaling(tableNode) {
    const sc = findChild(tableNode, "scaling");
    if (!sc) return null;
    return {
      units: sc.attrs.units || "",
      expr: (sc.attrs.expr || sc.attrs.toexpr || "x").trim(),
      toByte: (sc.attrs.to_byte || sc.attrs.frexpr || "").trim(),
      format: sc.attrs.format || "",
    };
  }

  function extractRawTable(tableNode) {
    const type = (tableNode.attrs.type || "").trim();
    const childTables = findChildren(tableNode, "table");
    let xAxis = null;
    let yAxis = null;
    for (const ct of childTables) {
      const cType = (ct.attrs.type || "").trim().toLowerCase();
      const axisObj = {
        name: ct.attrs.name || "",
        type: ct.attrs.type || "",
        storageaddress: ct.attrs.storageaddress || "",
        storagetype: ct.attrs.storagetype || "",
        endian: ct.attrs.endian || "",
        sizey: ct.attrs.sizey || ct.attrs.sizex || ct.attrs.elements || "",
        scaling: extractScaling(ct),
        staticData: findChildren(ct, "data").map((d) => d.text.trim()),
      };
      if (cType.includes("x axis")) {
        xAxis = axisObj;
      } else if (cType.includes("y axis")) {
        yAxis = axisObj;
      }
    }
    return {
      name: (tableNode.attrs.name || "").trim(),
      category: (tableNode.attrs.category || "Uncategorized").trim(),
      type,
      storageaddress: tableNode.attrs.storageaddress || "",
      storagetype: tableNode.attrs.storagetype || "",
      endian: tableNode.attrs.endian || "",
      sizex: tableNode.attrs.sizex || "",
      sizey: tableNode.attrs.sizey || "",
      swapxy: (tableNode.attrs.swapxy || "").toLowerCase() === "true",
      userlevel: tableNode.attrs.userlevel || "",
      description: childText(tableNode, "description"),
      scaling: extractScaling(tableNode),
      xAxis,
      yAxis,
    };
  }

  function mergeAxis(baseAxis, childAxis) {
    if (!baseAxis) return childAxis ? { ...childAxis } : null;
    if (!childAxis) return { ...baseAxis };
    return {
      name: childAxis.name || baseAxis.name,
      type: childAxis.type || baseAxis.type,
      storageaddress: childAxis.storageaddress || baseAxis.storageaddress,
      storagetype: childAxis.storagetype || baseAxis.storagetype,
      endian: childAxis.endian || baseAxis.endian,
      sizey: childAxis.sizey || baseAxis.sizey,
      scaling: childAxis.scaling || baseAxis.scaling,
      staticData: childAxis.staticData.length ? childAxis.staticData : baseAxis.staticData,
    };
  }

  function mergeTable(baseTbl, childTbl) {
    if (!baseTbl) return { ...childTbl };
    return {
      name: childTbl.name || baseTbl.name,
      category:
        childTbl.category && childTbl.category !== "Uncategorized"
          ? childTbl.category
          : baseTbl.category,
      type: childTbl.type || baseTbl.type,
      storageaddress: childTbl.storageaddress || baseTbl.storageaddress,
      storagetype: childTbl.storagetype || baseTbl.storagetype,
      endian: childTbl.endian || baseTbl.endian,
      sizex: childTbl.sizex || baseTbl.sizex,
      sizey: childTbl.sizey || baseTbl.sizey,
      swapxy: childTbl.swapxy || baseTbl.swapxy,
      userlevel: childTbl.userlevel || baseTbl.userlevel,
      description: childTbl.description || baseTbl.description,
      scaling: childTbl.scaling || baseTbl.scaling,
      xAxis: mergeAxis(baseTbl.xAxis, childTbl.xAxis),
      yAxis: mergeAxis(baseTbl.yAxis, childTbl.yAxis),
    };
  }

  function parseRomEntry(romNode) {
    const romidNode = findChild(romNode, "romid");
    const xmlid = romidNode ? childText(romidNode, "xmlid") : romNode.attrs.name || "";
    const internalidstring = romidNode ? childText(romidNode, "internalidstring") : "";
    const internalidaddress = romidNode
      ? parseIntAuto(childText(romidNode, "internalidaddress"), null)
      : null;
    const tables = findChildren(romNode, "table").map(extractRawTable);
    return {
      base: (romNode.attrs.base || "").trim(),
      xmlid: xmlid || "UNNAMED_ROM",
      internalidstring,
      internalidaddress,
      ecuid: romidNode ? childText(romidNode, "ecuid") : "",
      make: romidNode ? childText(romidNode, "make") : "",
      model: romidNode ? childText(romidNode, "model") : "",
      submodel: romidNode ? childText(romidNode, "submodel") : "",
      year: romidNode ? childText(romidNode, "year") : "",
      flashmethod: romidNode ? childText(romidNode, "flashmethod") : "",
      filesize: romidNode ? childText(romidNode, "filesize") : "",
      tables,
    };
  }

  function extractRoms(xmlText) {
    if (typeof xmlText !== "string" || !xmlText.trim()) {
      throw new Error("RomRaider XML input must be a non-empty string");
    }
    const tree = parseXmlTree(xmlText);
    const romNodes = findAllByTag(tree, "rom");
    if (!romNodes.length) {
      throw new Error("No <rom> definitions found in RomRaider XML");
    }
    const roms = romNodes.map(parseRomEntry);
    const referencedBases = new Set(roms.map((r) => r.base.toLowerCase()).filter(Boolean));
    for (const r of roms) {
      r.isBase =
        referencedBases.has(r.xmlid.toLowerCase()) ||
        (!r.internalidstring && r.tables.every((t) => !t.storageaddress));
    }
    return roms;
  }

  /**
   * List all <rom> entries defined inside a RomRaider XML file.
   */
  function listRomIds(xmlText) {
    return extractRoms(xmlText).map((r) => ({
      xmlid: r.xmlid,
      internalidstring: r.internalidstring,
      internalidaddress: r.internalidaddress,
      base: r.base,
      make: r.make,
      model: r.model,
      submodel: r.submodel,
      year: r.year,
      flashmethod: r.flashmethod,
      filesize: r.filesize,
      isBase: r.isBase,
      tableCount: r.tables.length,
    }));
  }

  function binaryContainsAsciiAt(bytes, offset, needle) {
    if (!bytes || offset === null || offset < 0 || !needle) return false;
    if (offset + needle.length > bytes.length) return false;
    for (let i = 0; i < needle.length; i++) {
      if (bytes[offset + i] !== needle.charCodeAt(i)) return false;
    }
    return true;
  }

  function binaryContainsAsciiAnywhere(bytes, needle) {
    if (!bytes || !needle || needle.length > bytes.length) return false;
    const first = needle.charCodeAt(0);
    for (let i = 0; i <= bytes.length - needle.length; i++) {
      if (bytes[i] !== first) continue;
      let ok = true;
      for (let j = 1; j < needle.length; j++) {
        if (bytes[i + j] !== needle.charCodeAt(j)) {
          ok = false;
          break;
        }
      }
      if (ok) return true;
    }
    return false;
  }

  function selectTargetRom(roms, options) {
    const opts = options || {};
    if (opts.romId) {
      const wanted = opts.romId.trim().toLowerCase();
      const found = roms.find(
        (r) =>
          r.xmlid.toLowerCase() === wanted ||
          (r.internalidstring && r.internalidstring.toLowerCase() === wanted)
      );
      if (!found) {
        throw new Error(
          `RomRaider ROM '${opts.romId}' not found (available: ${roms.map((r) => r.xmlid).join(", ")})`
        );
      }
      return { rom: found, matchedBy: "explicit" };
    }

    if (opts.binaryBytes && opts.binaryBytes.length) {
      for (const r of roms) {
        if (
          r.internalidstring &&
          r.internalidaddress !== null &&
          binaryContainsAsciiAt(opts.binaryBytes, r.internalidaddress, r.internalidstring)
        ) {
          return { rom: r, matchedBy: "binary_address" };
        }
      }
      for (const r of roms) {
        if (
          r.internalidstring &&
          binaryContainsAsciiAnywhere(opts.binaryBytes, r.internalidstring)
        ) {
          return { rom: r, matchedBy: "binary_scan" };
        }
      }
    }

    const firstConcrete = roms.find((r) => !r.isBase) || roms[0];
    return { rom: firstConcrete, matchedBy: "default" };
  }

  function resolveInheritanceChain(targetRom, allRoms) {
    const byId = new Map();
    for (const r of allRoms) {
      byId.set(r.xmlid.toLowerCase(), r);
    }
    const chain = [];
    const visited = new Set();
    let cur = targetRom;
    while (cur && !visited.has(cur.xmlid.toLowerCase())) {
      visited.add(cur.xmlid.toLowerCase());
      chain.unshift(cur);
      cur = cur.base ? byId.get(cur.base.toLowerCase()) || null : null;
    }
    return chain;
  }

  function buildAxisObject(id, axisDef, fallbackCount, defaultEndian) {
    if (!axisDef) {
      return {
        id,
        indexCount: fallbackCount,
        units: "",
        decimalPlaces: 2,
        embedded: null,
        equation: "X",
        labels: [],
      };
    }
    const count =
      parseIntAuto(axisDef.sizey, null) ||
      (axisDef.staticData.length ? axisDef.staticData.length : fallbackCount);
    const addr = parseIntAuto(axisDef.storageaddress, null);
    const spec = parseStorageSpec(axisDef.storagetype || "uint16", axisDef.endian || defaultEndian, false);
    const embedded =
      addr !== null
        ? {
            address: addr,
            elementSizeBits: spec.elementSizeBits,
            rowCount: 1,
            colCount: count,
            majorStrideBits: 0,
            minorStrideBits: 0,
            typeFlags: spec.typeFlags,
            signed: spec.signed,
            littleEndian: spec.littleEndian,
            colMajor: false,
          }
        : null;
    return {
      id,
      indexCount: count,
      units: axisDef.scaling ? axisDef.scaling.units : "",
      decimalPlaces: axisDef.scaling ? inferDecimalPlaces(axisDef.scaling.format) : 2,
      embedded,
      equation: axisDef.scaling ? axisDef.scaling.expr : "X",
      labels: axisDef.staticData.slice(),
    };
  }

  /**
   * Parse a RomRaider XML definition file and convert the selected (or
   * auto-matched) ROM into the canonical BeeEmUu XDF object format.
   */
  function parseRomRaiderXml(xmlText, options) {
    const roms = extractRoms(xmlText);
    const { rom, matchedBy } = selectTargetRom(roms, options);
    const chain = resolveInheritanceChain(rom, roms);

    // Merge tables from base -> child in order.
    const mergedByName = new Map();
    for (const layer of chain) {
      for (const t of layer.tables) {
        const key = t.name.toLowerCase();
        mergedByName.set(key, mergeTable(mergedByName.get(key), t));
      }
    }

    const categories = {};
    const categoryIndexByName = new Map();
    function getCategoryIndex(catName) {
      const name = catName || "Uncategorized";
      if (categoryIndexByName.has(name)) return categoryIndexByName.get(name);
      const idx = categoryIndexByName.size;
      categoryIndexByName.set(name, idx);
      categories[idx] = name;
      return idx;
    }

    const constants = [];
    const flags = [];
    const tables = [];
    let skippedBaseOnlyTables = 0;

    let uidCounter = 1;
    for (const t of mergedByName.values()) {
      const addr = parseIntAuto(t.storageaddress, null);
      if (addr === null) {
        skippedBaseOnlyTables++;
        continue;
      }
      const uniqueId = `rr_${uidCounter++}`;
      const catIdx = getCategoryIndex(t.category);
      const typeLower = (t.type || "").toLowerCase();
      const endian = t.endian || "big";
      const spec = parseStorageSpec(t.storagetype || "uint8", endian, t.swapxy);
      const scaling = t.scaling || { units: "", expr: "X", format: "" };
      const decimalPlaces = inferDecimalPlaces(scaling.format);

      const isScalar =
        typeLower === "1d" ||
        typeLower === "switch" ||
        (!t.xAxis && !t.yAxis && !parseIntAuto(t.sizex, null) && !parseIntAuto(t.sizey, null));

      if (isScalar) {
        constants.push({
          uniqueId,
          title: t.name || "Untitled Scalar",
          description: t.description,
          units: scaling.units,
          decimalPlaces,
          categories: [catIdx],
          embedded: {
            address: addr,
            elementSizeBits: spec.elementSizeBits,
            rowCount: 1,
            colCount: 1,
            majorStrideBits: 0,
            minorStrideBits: 0,
            typeFlags: spec.typeFlags,
            signed: spec.signed,
            littleEndian: spec.littleEndian,
            colMajor: false,
          },
          equation: scaling.expr || "X",
        });
        continue;
      }

      if (typeLower === "2d") {
        const primaryAxis = t.xAxis || t.yAxis;
        const count =
          parseIntAuto(t.sizey, null) ||
          parseIntAuto(t.sizex, null) ||
          (primaryAxis ? parseIntAuto(primaryAxis.sizey, null) : null) ||
          (primaryAxis && primaryAxis.staticData.length ? primaryAxis.staticData.length : 1);
        const xAxis = buildAxisObject("x", primaryAxis, count, endian);
        const zAxis = {
          id: "z",
          indexCount: count,
          units: scaling.units,
          decimalPlaces,
          embedded: {
            address: addr,
            elementSizeBits: spec.elementSizeBits,
            rowCount: 1,
            colCount: count,
            majorStrideBits: 0,
            minorStrideBits: 0,
            typeFlags: spec.typeFlags,
            signed: spec.signed,
            littleEndian: spec.littleEndian,
            colMajor: false,
          },
          equation: scaling.expr || "X",
          labels: [],
        };
        tables.push({
          uniqueId,
          title: t.name || "Untitled 2D Table",
          description: t.description,
          categories: [catIdx],
          xAxis,
          yAxis: null,
          zAxis,
        });
        continue;
      }

      // 3D Table
      const colCount =
        parseIntAuto(t.sizex, null) ||
        (t.xAxis ? parseIntAuto(t.xAxis.sizey, null) : null) ||
        (t.xAxis && t.xAxis.staticData.length ? t.xAxis.staticData.length : 1);
      const rowCount =
        parseIntAuto(t.sizey, null) ||
        (t.yAxis ? parseIntAuto(t.yAxis.sizey, null) : null) ||
        (t.yAxis && t.yAxis.staticData.length ? t.yAxis.staticData.length : 1);

      const xAxis = buildAxisObject("x", t.xAxis, colCount, endian);
      const yAxis = buildAxisObject("y", t.yAxis, rowCount, endian);
      const zAxis = {
        id: "z",
        indexCount: rowCount * colCount,
        units: scaling.units,
        decimalPlaces,
        embedded: {
          address: addr,
          elementSizeBits: spec.elementSizeBits,
          rowCount,
          colCount,
          majorStrideBits: 0,
          minorStrideBits: 0,
          typeFlags: spec.typeFlags,
          signed: spec.signed,
          littleEndian: spec.littleEndian,
          colMajor: spec.colMajor,
        },
        equation: scaling.expr || "X",
        labels: [],
      };
      tables.push({
        uniqueId,
        title: t.name || "Untitled 3D Table",
        description: t.description,
        categories: [catIdx],
        xAxis,
        yAxis,
        zAxis,
      });
    }

    const titleParts = [rom.make, rom.model, rom.submodel, rom.xmlid].filter(Boolean);
    const header = {
      title: titleParts.length ? titleParts.join(" ") : rom.xmlid,
      description: `RomRaider XML definition (ROM ${rom.xmlid}${rom.base ? `, base ${rom.base}` : ""})`,
      author: "RomRaider XML",
      baseOffset: { offset: 0, subtract: false },
    };

    return {
      header,
      categories,
      constants,
      flags,
      tables,
      romraiderMeta: {
        xmlid: rom.xmlid,
        internalidstring: rom.internalidstring,
        internalidaddress: rom.internalidaddress,
        baseChain: chain.map((c) => c.xmlid),
        matchedBy,
        availableRoms: roms.filter((r) => !r.isBase).map((r) => r.xmlid),
        skippedBaseOnlyTables,
      },
    };
  }

  return {
    isRomRaiderXml,
    listRomIds,
    parseRomRaiderXml,
  };
});
