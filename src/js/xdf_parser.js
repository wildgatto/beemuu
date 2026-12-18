/* TunerPro .xdf parser, CSP-safe math evaluator, binary map reader/writer,
 * and calibration diff engine for Siemens MS45.0 / MS45.1 (and generic BMW)
 * calibration binaries. Zero external dependencies; works in both Node.js
 * tests and Tauri WebView under strict CSP (no eval / new Function). */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.beeemuuXdf = factory();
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

  function parseIntAuto(val, fallback = 0) {
    if (val === undefined || val === null || val === "") return fallback;
    const s = String(val).trim();
    const n = /^0x/i.test(s) ? parseInt(s, 16) : parseInt(s, 10);
    return Number.isFinite(n) ? n : fallback;
  }

  function extractTagText(block, tagName) {
    const re = new RegExp(`<${tagName}\\b[^>]*>([\\s\\S]*?)<\\/${tagName}>`, "i");
    const m = re.exec(block);
    return m ? decodeXmlEntities(m[1]).trim() : "";
  }

  function extractAllBlocks(xml, tagName) {
    const re = new RegExp(`<${tagName}\\b([^>]*)>([\\s\\S]*?)<\\/${tagName}>`, "gi");
    const out = [];
    let m;
    while ((m = re.exec(xml)) !== null) {
      out.push({ attrs: parseAttrs(m[1]), body: m[2] });
    }
    return out;
  }

  function extractSelfOrOpenTagAttrs(block, tagName) {
    const re = new RegExp(`<${tagName}\\b([^>]*?)\\/?>`, "i");
    const m = re.exec(block);
    return m ? parseAttrs(m[1]) : null;
  }

  function parseEmbeddedData(block) {
    const attrs = extractSelfOrOpenTagAttrs(block, "EMBEDDEDDATA");
    if (!attrs) return null;
    const flags = parseIntAuto(attrs.mmedtypeflags, 0);
    return {
      address: parseIntAuto(attrs.mmedaddress, 0),
      elementSizeBits: parseIntAuto(attrs.mmedelementsizebits, 8),
      rowCount: parseIntAuto(attrs.mmedrowcount, 1),
      colCount: parseIntAuto(attrs.mmedcolcount, 1),
      majorStrideBits: parseIntAuto(attrs.mmedmajorstridebits, 0),
      minorStrideBits: parseIntAuto(attrs.mmedminorstridebits, 0),
      typeFlags: flags,
      signed: (flags & TYPE_SIGNED) !== 0,
      littleEndian: (flags & TYPE_LSB_FIRST) !== 0,
      colMajor: (flags & TYPE_COL_MAJOR) !== 0,
    };
  }

  function parseCategoriesOfItem(block) {
    const re = /<CATEGORYMEM\b([^>]*?)\/?>/gi;
    const ids = [];
    let m;
    while ((m = re.exec(block)) !== null) {
      const attrs = parseAttrs(m[1]);
      if (attrs.category !== undefined) {
        ids.push(parseIntAuto(attrs.category, -1));
      }
    }
    return ids.filter((id) => id >= 0);
  }

  function parseMathEquation(block) {
    const attrs = extractSelfOrOpenTagAttrs(block, "MATH");
    if (!attrs || !attrs.equation) return "X";
    return attrs.equation.trim();
  }

  function parseAxisLabels(block) {
    const re = /<LABEL\b([^>]*?)\/?>/gi;
    const labels = [];
    let m;
    while ((m = re.exec(block)) !== null) {
      const attrs = parseAttrs(m[1]);
      const idx = parseIntAuto(attrs.index, labels.length);
      labels[idx] = attrs.value !== undefined ? attrs.value : "";
    }
    return labels;
  }

  /**
   * Parse a TunerPro .xdf XML string into structured header, categories,
   * constants (scalars), flags (bitmasks), and tables (2D/3D maps).
   */
  function parseXdf(xmlText) {
    if (typeof xmlText !== "string" || !xmlText.trim()) {
      throw new Error("XDF input must be a non-empty XML string");
    }
    const cleanXml = xmlText.replace(/<!--[\s\S]*?-->/g, "");

    const headerBlocks = extractAllBlocks(cleanXml, "XDFHEADER");
    const headerBody = headerBlocks.length ? headerBlocks[0].body : "";
    const baseOffsetAttrs = extractSelfOrOpenTagAttrs(headerBody, "BASEOFFSET") || {};
    const baseOffset = {
      offset: parseIntAuto(baseOffsetAttrs.offset, 0),
      subtract: parseIntAuto(baseOffsetAttrs.subtract, 0) !== 0,
    };

    const categories = {};
    const catRe = /<CATEGORY\b([^>]*?)\/?>/gi;
    let cm;
    while ((cm = catRe.exec(headerBody)) !== null) {
      const attrs = parseAttrs(cm[1]);
      const idx = parseIntAuto(attrs.index, -1);
      if (idx >= 0) categories[idx] = attrs.name || `Category ${idx}`;
    }

    const header = {
      title: extractTagText(headerBody, "deftitle") || "Untitled XDF",
      description: extractTagText(headerBody, "description"),
      author: extractTagText(headerBody, "author"),
      baseOffset,
    };

    const constants = extractAllBlocks(cleanXml, "XDFCONSTANT").map((blk) => {
      const embedded = parseEmbeddedData(blk.body);
      return {
        uniqueId: blk.attrs.uniqueid || "",
        title: extractTagText(blk.body, "title") || "Untitled Scalar",
        description: extractTagText(blk.body, "description"),
        units: extractTagText(blk.body, "units"),
        decimalPlaces: parseIntAuto(extractTagText(blk.body, "decimalpl"), 2),
        categories: parseCategoriesOfItem(blk.body),
        embedded,
        equation: parseMathEquation(blk.body),
      };
    });

    const flags = extractAllBlocks(cleanXml, "XDFFLAG").map((blk) => {
      const embedded = parseEmbeddedData(blk.body);
      return {
        uniqueId: blk.attrs.uniqueid || "",
        title: extractTagText(blk.body, "title") || "Untitled Flag",
        description: extractTagText(blk.body, "description"),
        categories: parseCategoriesOfItem(blk.body),
        embedded,
        mask: parseIntAuto(extractTagText(blk.body, "mask"), 0x01),
      };
    });

    const tables = extractAllBlocks(cleanXml, "XDFTABLE").map((blk) => {
      const axes = {};
      for (const ax of extractAllBlocks(blk.body, "XDFAXIS")) {
        const id = (ax.attrs.id || "").toLowerCase();
        if (!id) continue;
        axes[id] = {
          id,
          indexCount: parseIntAuto(extractTagText(ax.body, "indexcount"), 1),
          units: extractTagText(ax.body, "units"),
          decimalPlaces: parseIntAuto(extractTagText(ax.body, "decimalpl"), 2),
          embedded: parseEmbeddedData(ax.body),
          equation: parseMathEquation(ax.body),
          labels: parseAxisLabels(ax.body),
        };
      }
      return {
        uniqueId: blk.attrs.uniqueid || "",
        title: extractTagText(blk.body, "title") || "Untitled Table",
        description: extractTagText(blk.body, "description"),
        categories: parseCategoriesOfItem(blk.body),
        xAxis: axes.x || null,
        yAxis: axes.y || null,
        zAxis: axes.z || null,
      };
    });

    return { header, categories, constants, flags, tables };
  }

  /**
   * CSP-safe recursive-descent evaluator for TunerPro MATH equations.
   * Supports +, -, *, /, unary -, parentheses, floats, and variable X.
   */
  function evalMath(equation, xValue) {
    const expr = (equation || "X").trim();
    const tokens = [];
    let i = 0;
    while (i < expr.length) {
      const ch = expr[i];
      if (/\s/.test(ch)) {
        i++;
        continue;
      }
      if ("+-*/()".includes(ch)) {
        tokens.push({ type: ch });
        i++;
        continue;
      }
      if (/[0-9.]/.test(ch)) {
        let j = i;
        while (j < expr.length && /[0-9.eE]/.test(expr[j])) {
          if ((expr[j] === "e" || expr[j] === "E") && (expr[j + 1] === "+" || expr[j + 1] === "-")) {
            j += 2;
          } else {
            j++;
          }
        }
        const num = Number(expr.slice(i, j));
        if (!Number.isFinite(num)) throw new Error(`Invalid number in equation: ${expr}`);
        tokens.push({ type: "num", value: num });
        i = j;
        continue;
      }
      if (/[A-Za-z_]/.test(ch)) {
        let j = i;
        while (j < expr.length && /[A-Za-z0-9_]/.test(expr[j])) j++;
        const ident = expr.slice(i, j).toUpperCase();
        if (ident !== "X") throw new Error(`Unsupported identifier "${ident}" in equation: ${expr}`);
        tokens.push({ type: "var" });
        i = j;
        continue;
      }
      throw new Error(`Unexpected character "${ch}" in equation: ${expr}`);
    }

    let pos = 0;
    function peek() {
      return tokens[pos];
    }
    function parseAddSub() {
      let left = parseMulDiv();
      while (peek() && (peek().type === "+" || peek().type === "-")) {
        const op = tokens[pos++].type;
        const right = parseMulDiv();
        left = op === "+" ? left + right : left - right;
      }
      return left;
    }
    function parseMulDiv() {
      let left = parseUnary();
      while (peek() && (peek().type === "*" || peek().type === "/")) {
        const op = tokens[pos++].type;
        const right = parseUnary();
        left = op === "*" ? left * right : left / right;
      }
      return left;
    }
    function parseUnary() {
      if (peek() && peek().type === "+") {
        pos++;
        return parseUnary();
      }
      if (peek() && peek().type === "-") {
        pos++;
        return -parseUnary();
      }
      return parsePrimary();
    }
    function parsePrimary() {
      const tok = peek();
      if (!tok) throw new Error(`Unexpected end of equation: ${expr}`);
      if (tok.type === "num") {
        pos++;
        return tok.value;
      }
      if (tok.type === "var") {
        pos++;
        return xValue;
      }
      if (tok.type === "(") {
        pos++;
        const val = parseAddSub();
        if (!peek() || peek().type !== ")") throw new Error(`Unclosed parenthesis in equation: ${expr}`);
        pos++;
        return val;
      }
      throw new Error(`Unexpected token "${tok.type}" in equation: ${expr}`);
    }

    const result = parseAddSub();
    if (pos !== tokens.length) throw new Error(`Trailing tokens in equation: ${expr}`);
    return result;
  }

  function rawRangeForBits(bits, signed) {
    if (bits === 8) return signed ? [-128, 127] : [0, 255];
    if (bits === 16) return signed ? [-32768, 32767] : [0, 65535];
    if (bits === 32) return signed ? [-2147483648, 2147483647] : [0, 4294967295];
    throw new Error(`Unsupported element size: ${bits} bits`);
  }

  /**
   * Solve a monotonic TunerPro equation for the closest integer raw value
   * within [minRaw, maxRaw].
   */
  function invertMath(equation, targetDisplay, minRaw, maxRaw) {
    const fMin = evalMath(equation, minRaw);
    const fMax = evalMath(equation, maxRaw);
    const increasing = fMax >= fMin;
    let lo = minRaw;
    let hi = maxRaw;
    while (hi - lo > 1) {
      const mid = Math.floor((lo + hi) / 2);
      const val = evalMath(equation, mid);
      if ((increasing && val < targetDisplay) || (!increasing && val > targetDisplay)) {
        lo = mid;
      } else {
        hi = mid;
      }
    }
    const errLo = Math.abs(evalMath(equation, lo) - targetDisplay);
    const errHi = Math.abs(evalMath(equation, hi) - targetDisplay);
    return errLo <= errHi ? lo : hi;
  }

  function resolveAddress(address, baseOffset) {
    if (!baseOffset || !baseOffset.offset) return address;
    return baseOffset.subtract ? address - baseOffset.offset : address + baseOffset.offset;
  }

  function toUint8Array(buf) {
    if (buf instanceof Uint8Array) return buf;
    if (ArrayBuffer.isView(buf)) return new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength);
    if (buf instanceof ArrayBuffer) return new Uint8Array(buf);
    throw new Error("Expected Uint8Array, Buffer, or ArrayBuffer");
  }

  function readRawScalar(buf, byteOffset, bits, signed, littleEndian) {
    const bytes = toUint8Array(buf);
    const byteLen = bits / 8;
    if (byteOffset < 0 || byteOffset + byteLen > bytes.length) {
      throw new Error(`Read out of bounds at 0x${byteOffset.toString(16)} (${byteLen}B, buf=${bytes.length}B)`);
    }
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    if (bits === 8) return signed ? view.getInt8(byteOffset) : view.getUint8(byteOffset);
    if (bits === 16) return signed ? view.getInt16(byteOffset, littleEndian) : view.getUint16(byteOffset, littleEndian);
    if (bits === 32) return signed ? view.getInt32(byteOffset, littleEndian) : view.getUint32(byteOffset, littleEndian);
    throw new Error(`Unsupported element size: ${bits} bits`);
  }

  function writeRawScalar(buf, byteOffset, bits, signed, littleEndian, rawValue) {
    const bytes = toUint8Array(buf);
    const byteLen = bits / 8;
    if (byteOffset < 0 || byteOffset + byteLen > bytes.length) {
      throw new Error(`Write out of bounds at 0x${byteOffset.toString(16)} (${byteLen}B, buf=${bytes.length}B)`);
    }
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    if (bits === 8) {
      if (signed) view.setInt8(byteOffset, rawValue);
      else view.setUint8(byteOffset, rawValue);
    } else if (bits === 16) {
      if (signed) view.setInt16(byteOffset, rawValue, littleEndian);
      else view.setUint16(byteOffset, rawValue, littleEndian);
    } else if (bits === 32) {
      if (signed) view.setInt32(byteOffset, rawValue, littleEndian);
      else view.setUint32(byteOffset, rawValue, littleEndian);
    } else {
      throw new Error(`Unsupported element size: ${bits} bits`);
    }
  }

  function readConstant(buf, item, baseOffset) {
    const emb = item.embedded;
    if (!emb) throw new Error(`Constant "${item.title}" has no EMBEDDEDDATA`);
    const addr = resolveAddress(emb.address, baseOffset);
    const raw = readRawScalar(buf, addr, emb.elementSizeBits, emb.signed, emb.littleEndian);
    return { raw, value: evalMath(item.equation, raw), address: addr };
  }

  function writeConstant(buf, item, displayValue, baseOffset) {
    const emb = item.embedded;
    if (!emb) throw new Error(`Constant "${item.title}" has no EMBEDDEDDATA`);
    const addr = resolveAddress(emb.address, baseOffset);
    const [minRaw, maxRaw] = rawRangeForBits(emb.elementSizeBits, emb.signed);
    const raw = invertMath(item.equation, displayValue, minRaw, maxRaw);
    writeRawScalar(buf, addr, emb.elementSizeBits, emb.signed, emb.littleEndian, raw);
    return { raw, value: evalMath(item.equation, raw), address: addr };
  }

  function readFlag(buf, flag, baseOffset) {
    const emb = flag.embedded;
    if (!emb) throw new Error(`Flag "${flag.title}" has no EMBEDDEDDATA`);
    const addr = resolveAddress(emb.address, baseOffset);
    const raw = readRawScalar(buf, addr, emb.elementSizeBits, false, emb.littleEndian);
    return { raw, enabled: (raw & flag.mask) === flag.mask, address: addr };
  }

  function writeFlag(buf, flag, enabled, baseOffset) {
    const emb = flag.embedded;
    if (!emb) throw new Error(`Flag "${flag.title}" has no EMBEDDEDDATA`);
    const addr = resolveAddress(emb.address, baseOffset);
    const cur = readRawScalar(buf, addr, emb.elementSizeBits, false, emb.littleEndian);
    const next = enabled ? (cur | flag.mask) : (cur & ~flag.mask);
    writeRawScalar(buf, addr, emb.elementSizeBits, false, emb.littleEndian, next);
    return { raw: next, enabled: (next & flag.mask) === flag.mask, address: addr };
  }

  function readAxisValues(buf, axis, baseOffset) {
    if (!axis) return [];
    const count = axis.indexCount || 1;
    if (axis.embedded && axis.embedded.address !== 0) {
      const emb = axis.embedded;
      const base = resolveAddress(emb.address, baseOffset);
      const strideBytes = emb.majorStrideBits > 0 ? emb.majorStrideBits / 8 : emb.elementSizeBits / 8;
      const out = [];
      for (let i = 0; i < count; i++) {
        const raw = readRawScalar(buf, base + i * strideBytes, emb.elementSizeBits, emb.signed, emb.littleEndian);
        out.push(evalMath(axis.equation, raw));
      }
      return out;
    }
    if (axis.labels && axis.labels.length) {
      return axis.labels.slice(0, count).map((lbl) => {
        const n = Number(lbl);
        return Number.isFinite(n) ? n : lbl;
      });
    }
    return Array.from({ length: count }, (_, idx) => idx);
  }

  function tableCellOffset(table, row, col, baseOffset) {
    const z = table.zAxis;
    if (!z || !z.embedded) throw new Error(`Table "${table.title}" has no Z-axis EMBEDDEDDATA`);
    const emb = z.embedded;
    const cols = table.xAxis ? table.xAxis.indexCount : emb.colCount || 1;
    const rows = table.yAxis ? table.yAxis.indexCount : emb.rowCount || 1;
    if (row < 0 || row >= rows || col < 0 || col >= cols) {
      throw new Error(`Cell (${row}, ${col}) out of bounds for ${rows}x${cols} table "${table.title}"`);
    }
    const base = resolveAddress(emb.address, baseOffset);
    const elemBytes = emb.elementSizeBits / 8;
    const index = emb.colMajor ? col * rows + row : row * cols + col;
    return base + index * elemBytes;
  }

  function readTable(buf, table, baseOffset) {
    const z = table.zAxis;
    if (!z || !z.embedded) throw new Error(`Table "${table.title}" has no Z-axis EMBEDDEDDATA`);
    const emb = z.embedded;
    const cols = table.xAxis ? table.xAxis.indexCount : emb.colCount || 1;
    const rows = table.yAxis ? table.yAxis.indexCount : emb.rowCount || 1;
    const xValues = readAxisValues(buf, table.xAxis, baseOffset);
    const yValues = readAxisValues(buf, table.yAxis, baseOffset);
    const values = [];
    for (let r = 0; r < rows; r++) {
      const rowArr = [];
      for (let c = 0; c < cols; c++) {
        const off = tableCellOffset(table, r, c, baseOffset);
        const raw = readRawScalar(buf, off, emb.elementSizeBits, emb.signed, emb.littleEndian);
        rowArr.push(evalMath(z.equation, raw));
      }
      values.push(rowArr);
    }
    return { rows, cols, xValues, yValues, values };
  }

  function writeTableCell(buf, table, row, col, displayValue, baseOffset) {
    const z = table.zAxis;
    if (!z || !z.embedded) throw new Error(`Table "${table.title}" has no Z-axis EMBEDDEDDATA`);
    const emb = z.embedded;
    const off = tableCellOffset(table, row, col, baseOffset);
    const [minRaw, maxRaw] = rawRangeForBits(emb.elementSizeBits, emb.signed);
    const raw = invertMath(z.equation, displayValue, minRaw, maxRaw);
    writeRawScalar(buf, off, emb.elementSizeBits, emb.signed, emb.littleEndian, raw);
    return { raw, value: evalMath(z.equation, raw), address: off };
  }

  /**
   * Compare two calibration binaries against a parsed XDF and return
   * human-readable diffs for every changed constant, flag, and table.
   */
  function diffBins(stockBuf, tunedBuf, xdf) {
    const a = toUint8Array(stockBuf);
    const b = toUint8Array(tunedBuf);
    if (a.length !== b.length) {
      throw new Error(`Binary size mismatch: stock=${a.length}B vs tuned=${b.length}B`);
    }
    let rawChangedBytes = 0;
    for (let i = 0; i < a.length; i++) {
      if (a[i] !== b[i]) rawChangedBytes++;
    }

    const baseOffset = xdf.header.baseOffset;
    const constants = [];
    for (const item of xdf.constants) {
      if (!item.embedded) continue;
      const before = readConstant(a, item, baseOffset);
      const after = readConstant(b, item, baseOffset);
      if (before.raw !== after.raw) {
        constants.push({
          title: item.title,
          units: item.units,
          before: before.value,
          after: after.value,
          delta: after.value - before.value,
        });
      }
    }

    const flags = [];
    for (const flag of xdf.flags) {
      if (!flag.embedded) continue;
      const before = readFlag(a, flag, baseOffset);
      const after = readFlag(b, flag, baseOffset);
      if (before.enabled !== after.enabled) {
        flags.push({ title: flag.title, before: before.enabled, after: after.enabled });
      }
    }

    const tables = [];
    for (const tbl of xdf.tables) {
      if (!tbl.zAxis || !tbl.zAxis.embedded) continue;
      const before = readTable(a, tbl, baseOffset);
      const after = readTable(b, tbl, baseOffset);
      let changedCells = 0;
      let minDelta = Infinity;
      let maxDelta = -Infinity;
      for (let r = 0; r < before.rows; r++) {
        for (let c = 0; c < before.cols; c++) {
          const d = after.values[r][c] - before.values[r][c];
          if (Math.abs(d) > 1e-9) {
            changedCells++;
            if (d < minDelta) minDelta = d;
            if (d > maxDelta) maxDelta = d;
          }
        }
      }
      if (changedCells > 0) {
        tables.push({
          title: tbl.title,
          units: tbl.zAxis.units,
          changedCells,
          totalCells: before.rows * before.cols,
          minDelta,
          maxDelta,
        });
      }
    }

    return { rawChangedBytes, constants, flags, tables };
  }

  return {
    parseXdf,
    evalMath,
    invertMath,
    readConstant,
    writeConstant,
    readFlag,
    writeFlag,
    readTable,
    writeTableCell,
    diffBins,
  };
});
