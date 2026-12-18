/* Calibration Maps & Tune Diff UI (Milestone 5)
 * Interactive 2D heatmap table editor, pure-Canvas 3D isometric surface view,
 * scalar/flag editor, and live stock-vs-tuned diff powered by window.beeemuuXdf.
 * Zero external libraries; fully CSP-safe. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory(require("./xdf_parser.js"), require("./romraider_parser.js"));
  } else {
    const api = factory(root.beeemuuXdf, root.beeemuuRomRaider);
    root.beeemuuMapsUi = api;
    if (typeof document !== "undefined") {
      if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => api.initMapsUi());
      } else {
        api.initMapsUi();
      }
    }
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function (xdfLib, romraiderLib) {
  "use strict";

  const DEMO_MS45_XDF = `<XDFFORMAT version="1.60">
  <XDFHEADER>
    <deftitle>Demo Siemens MS45.0 (E85 Z4 M54 Sample)</deftitle>
    <description>Built-in synthetic MS45.0 calibration fixture for offline editor testing</description>
    <author>BeeEmUu</author>
    <BASEOFFSET offset="0" subtract="0" />
    <CATEGORY index="0x0" name="Limiters" />
    <CATEGORY index="0x1" name="Ignition" />
    <CATEGORY index="0x2" name="VANOS" />
    <CATEGORY index="0x3" name="Fuel" />
    <CATEGORY index="0x4" name="Flags" />
  </XDFHEADER>

  <XDFCONSTANT uniqueid="0x1001">
    <title>Rev Limiter (N_MAX)</title>
    <description>Engine RPM hard cut limiter</description>
    <CATEGORYMEM index="0" category="0" />
    <EMBEDDEDDATA mmedtypeflags="0x00" mmedaddress="0x10" mmedelementsizebits="16" />
    <units>RPM</units>
    <decimalpl>0</decimalpl>
    <MATH equation="X*0.25" />
  </XDFCONSTANT>

  <XDFCONSTANT uniqueid="0x1002">
    <title>Speed Limiter (V_MAX)</title>
    <description>Vehicle top speed limiter</description>
    <CATEGORYMEM index="0" category="0" />
    <EMBEDDEDDATA mmedtypeflags="0x00" mmedaddress="0x12" mmedelementsizebits="8" />
    <units>km/h</units>
    <decimalpl>0</decimalpl>
    <MATH equation="X*1" />
  </XDFCONSTANT>

  <XDFFLAG uniqueid="0x2001">
    <title>Secondary Air Pump (SAP) Diagnostics</title>
    <description>Enable/disable cold-start SAP readiness check</description>
    <CATEGORYMEM index="0" category="4" />
    <EMBEDDEDDATA mmedtypeflags="0x00" mmedaddress="0x14" mmedelementsizebits="8" />
    <mask>0x04</mask>
  </XDFFLAG>

  <XDFTABLE uniqueid="0x3001">
    <title>Base Ignition Timing (WOT)</title>
    <description>Ignition advance vs RPM and Engine Load</description>
    <CATEGORYMEM index="0" category="1" />
    <XDFAXIS id="x">
      <indexcount>5</indexcount>
      <units>Load %</units>
      <LABEL index="0" value="30" />
      <LABEL index="1" value="50" />
      <LABEL index="2" value="70" />
      <LABEL index="3" value="85" />
      <LABEL index="4" value="100" />
    </XDFAXIS>
    <XDFAXIS id="y">
      <indexcount>5</indexcount>
      <units>RPM</units>
      <LABEL index="0" value="1500" />
      <LABEL index="1" value="2500" />
      <LABEL index="2" value="4000" />
      <LABEL index="3" value="5500" />
      <LABEL index="4" value="6500" />
    </XDFAXIS>
    <XDFAXIS id="z">
      <EMBEDDEDDATA mmedtypeflags="0x01" mmedaddress="0x20" mmedelementsizebits="8" mmedrowcount="5" mmedcolcount="5" />
      <units>deg</units>
      <decimalpl>2</decimalpl>
      <MATH equation="X*0.75" />
    </XDFAXIS>
  </XDFTABLE>

  <XDFTABLE uniqueid="0x3002">
    <title>VANOS Intake Cam Target</title>
    <description>Target intake cam advance angle</description>
    <CATEGORYMEM index="0" category="2" />
    <XDFAXIS id="x">
      <indexcount>5</indexcount>
      <units>Load %</units>
      <LABEL index="0" value="30" />
      <LABEL index="1" value="50" />
      <LABEL index="2" value="70" />
      <LABEL index="3" value="85" />
      <LABEL index="4" value="100" />
    </XDFAXIS>
    <XDFAXIS id="y">
      <indexcount>5</indexcount>
      <units>RPM</units>
      <LABEL index="0" value="1500" />
      <LABEL index="1" value="2500" />
      <LABEL index="2" value="4000" />
      <LABEL index="3" value="5500" />
      <LABEL index="4" value="6500" />
    </XDFAXIS>
    <XDFAXIS id="z">
      <EMBEDDEDDATA mmedtypeflags="0x00" mmedaddress="0x40" mmedelementsizebits="8" mmedrowcount="5" mmedcolcount="5" />
      <units>deg CRK</units>
      <decimalpl>1</decimalpl>
      <MATH equation="X*0.5" />
    </XDFAXIS>
  </XDFTABLE>

  <XDFTABLE uniqueid="0x3003">
    <title>Target Lambda (WOT Enrichment)</title>
    <description>Commanded equivalence ratio at high load</description>
    <CATEGORYMEM index="0" category="3" />
    <XDFAXIS id="x">
      <indexcount>5</indexcount>
      <units>Load %</units>
      <LABEL index="0" value="30" />
      <LABEL index="1" value="50" />
      <LABEL index="2" value="70" />
      <LABEL index="3" value="85" />
      <LABEL index="4" value="100" />
    </XDFAXIS>
    <XDFAXIS id="y">
      <indexcount>5</indexcount>
      <units>RPM</units>
      <LABEL index="0" value="1500" />
      <LABEL index="1" value="2500" />
      <LABEL index="2" value="4000" />
      <LABEL index="3" value="5500" />
      <LABEL index="4" value="6500" />
    </XDFAXIS>
    <XDFAXIS id="z">
      <EMBEDDEDDATA mmedtypeflags="0x00" mmedaddress="0x60" mmedelementsizebits="8" mmedrowcount="5" mmedcolcount="5" />
      <units>lambda</units>
      <decimalpl>3</decimalpl>
      <MATH equation="X*0.0078125" />
    </XDFAXIS>
  </XDFTABLE>
</XDFFORMAT>`;

  function buildDemoMs45Fixture() {
    const parsed = xdfLib.parseXdf(DEMO_MS45_XDF);
    const bin = new Uint8Array(256);
    // Rev limiter 6500 RPM (6500 / 0.25 = 26000)
    xdfLib.writeConstant(bin, parsed.constants[0], 6500, parsed.header.baseOffset);
    // Speed limiter 250 km/h
    xdfLib.writeConstant(bin, parsed.constants[1], 250, parsed.header.baseOffset);
    // SAP enabled
    xdfLib.writeFlag(bin, parsed.flags[0], true, parsed.header.baseOffset);

    // Base Ignition Timing (deg)
    const ign = [
      [18.0, 15.0, 12.0, 9.75, 7.5],
      [24.0, 21.0, 17.25, 14.25, 12.0],
      [30.0, 27.0, 22.5, 19.5, 17.25],
      [33.0, 30.0, 26.25, 23.25, 21.0],
      [34.5, 31.5, 28.5, 25.5, 23.25],
    ];
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        xdfLib.writeTableCell(bin, parsed.tables[0], r, c, ign[r][c], parsed.header.baseOffset);
      }
    }

    // VANOS Intake Target (deg CRK)
    const vanos = [
      [12.0, 16.0, 22.0, 28.0, 30.0],
      [18.0, 24.0, 32.0, 36.0, 38.0],
      [20.0, 26.0, 34.0, 38.0, 36.0],
      [16.0, 22.0, 28.0, 30.0, 28.0],
      [12.0, 16.0, 20.0, 22.0, 20.0],
    ];
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        xdfLib.writeTableCell(bin, parsed.tables[1], r, c, vanos[r][c], parsed.header.baseOffset);
      }
    }

    // Target Lambda
    const lambda = [
      [1.0, 1.0, 0.98, 0.94, 0.90],
      [1.0, 1.0, 0.96, 0.91, 0.88],
      [1.0, 0.98, 0.94, 0.89, 0.86],
      [1.0, 0.97, 0.92, 0.88, 0.85],
      [1.0, 0.96, 0.91, 0.87, 0.84],
    ];
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        xdfLib.writeTableCell(bin, parsed.tables[2], r, c, lambda[r][c], parsed.header.baseOffset);
      }
    }

    return { xdf: parsed, xml: DEMO_MS45_XDF, stockBin: bin };
  }

  /**
   * Compute a readable heatmap cell background/foreground pair for a normalized
   * value t in [0, 1] (blue -> teal -> amber -> crimson).
   */
  function heatmapColors(value, min, max) {
    const span = max - min;
    const t = span > 1e-9 ? Math.max(0, Math.min(1, (value - min) / span)) : 0.5;
    // Hue sweeps from 215 (cool blue) down to 8 (warm red)
    const hue = Math.round(215 - t * 207);
    return {
      bg: `hsla(${hue}, 72%, 34%, 0.72)`,
      fg: "#ffffff",
      t,
    };
  }

  const DUMP_PRESETS = Object.freeze({
    ms45_partial_128k: { target: 0x12, startAddr: 0x080000, totalLen: 131072, chunkSize: 128, label: "ms45_partial_128k" },
    ms45_full_1m: { target: 0x12, startAddr: 0x000000, totalLen: 1048576, chunkSize: 128, label: "ms45_full_1m" },
    ms45_probe_256b: { target: 0x12, startAddr: 0x080000, totalLen: 256, chunkSize: 128, label: "ms45_probe_256b" },
  });

  function formatPreflightSummary(rep) {
    if (!rep) return { ok: false, text: "No preflight report returned." };
    if (rep.ok) {
      const lat = rep.latency_ms != null ? `${rep.latency_ms} ms` : "n/a";
      return { ok: true, text: `Ready — ${rep.port} (FTDI latency: ${lat})` };
    }
    const detail = (rep.warnings && rep.warnings.length) ? rep.warnings.join(" ") : "Preflight check failed.";
    return { ok: false, text: detail, fixCommand: rep.fix_command || null };
  }

  function formatDmeFingerprint(fp) {
    if (!fp) {
      return {
        ok: false,
        badge: "No DME fingerprint returned.",
        summaryLines: [],
        uifLines: [],
        warnings: [],
      };
    }
    const variant = fp.variant_label || fp.variant || "Unknown";
    const o2 = fp.o2_sensor_type ? ` — ${fp.o2_sensor_type}` : "";
    const conf = fp.confidence ? ` (${fp.confidence} confidence)` : "";
    const isMs450 = fp.variant === "ms450";
    const warnings = Array.isArray(fp.warnings) ? fp.warnings.slice() : [];
    const ok = isMs450 && warnings.length === 0;
    const summaryLines = [];
    if (fp.zb_number) summaryLines.push(`ZB: ${fp.zb_number}`);
    if (fp.hw_number) summaryLines.push(`HW: ${fp.hw_number}`);
    if (fp.sw_version) summaryLines.push(`SW: ${fp.sw_version}`);
    if (fp.siemens_id) summaryLines.push(`Siemens: ${fp.siemens_id}`);
    if (fp.vin) summaryLines.push(`VIN: ${fp.vin}`);
    if (fp.expected_full_size_bytes && fp.expected_cal_size_bytes) {
      summaryLines.push(
        `Layout: ${Math.round(fp.expected_full_size_bytes / 1024)} KB full / ${Math.round(fp.expected_cal_size_bytes / 1024)} KB cal`
      );
    }
    const uifLines = Array.isArray(fp.uif_history)
      ? fp.uif_history.map((u) => {
          const slotHex = typeof u.slot === "number" ? `0x${u.slot.toString(16).toUpperCase()}` : "UIF";
          const parts = [slotHex];
          if (u.zb_number) parts.push(`ZB ${u.zb_number}`);
          if (u.programming_date) parts.push(u.programming_date);
          if (u.vin) parts.push(`VIN ${u.vin}`);
          if (u.dealer_or_tester) parts.push(`Dealer ${u.dealer_or_tester}`);
          return parts.join(" · ");
        })
      : [];
    return {
      ok,
      badge: `${variant}${o2}${conf}`,
      summaryLines,
      uifLines,
      warnings,
    };
  }

  function formatChecksumReport(rep) {
    if (!rep) return { ok: false, badge: "No checksum report", lines: [], warnings: [] };
    const zones = Array.isArray(rep.zones) ? rep.zones : [];
    const passed = zones.filter((z) => z.valid).length;
    const total = zones.length;
    let badge;
    if (rep.flash_approved) {
      badge = `✓ Flash Approved (${passed}/${total} verified zones valid)`;
    } else if (rep.all_valid) {
      badge = `⚠ Valid (${passed}/${total}) — Not Flash-Approved (${rep.demo_only ? "demo layout" : "unverified zones"})`;
    } else {
      badge = `✗ Checksum Mismatch (${passed}/${total} valid)`;
    }
    const lines = zones.map((z) => {
      const mark = z.valid ? "✓" : "✗";
      const offsetHex = `0x${Number(z.store_offset || 0).toString(16).toUpperCase()}`;
      const verTag = z.verified ? "verified" : "unverified";
      return `${mark} ${z.label} @ ${offsetHex} (${verTag}): stored ${z.stored_hex} / expected ${z.expected_hex}`;
    });
    const sigs = Array.isArray(rep.signatures) ? rep.signatures : [];
    for (const s of sigs) {
      const state = s.all_erased_ff ? "all 0xFF (erased)" : (s.all_zero ? "all 0x00" : "populated");
      const sha = s.sha256 ? String(s.sha256).slice(0, 12) : "—";
      lines.push(`• Signature ${s.label} (${s.length} B): ${state}, SHA-256 ${sha}…`);
    }
    const warnings = Array.isArray(rep.warnings) ? rep.warnings.slice() : [];
    return { ok: Boolean(rep.flash_approved), allValid: Boolean(rep.all_valid), badge, lines, warnings };
  }

  function parseDefinitionXml(xmlText, binaryBytes) {
    if (romraiderLib && romraiderLib.isRomRaiderXml(xmlText)) {
      const definition = romraiderLib.parseRomRaiderXml(xmlText, { binaryBytes });
      const romTag = definition.romraiderMeta?.xmlid ? `RomRaider XML (${definition.romraiderMeta.xmlid})` : "RomRaider XML";
      return { definition, kindLabel: romTag, format: "romraider" };
    }
    return { definition: xdfLib.parseXdf(xmlText), kindLabel: "XDF", format: "xdf" };
  }

  function formatAuditLog(entries) {
    const list = Array.isArray(entries) ? entries : [];
    if (!list.length) {
      return { count: 0, badge: "0 audit entries recorded yet.", lines: [] };
    }
    const lines = list.slice(0, 10).map((e) => {
      const ts = e.timestamp_utc || "unknown-time";
      const op = e.operation || "flash";
      const outcome = e.outcome || "unknown";
      const zb = e.zb_number ? `ZB ${e.zb_number}` : "ZB —";
      const volts = (typeof e.battery_voltage_v === "number") ? `${e.battery_voltage_v.toFixed(2)} V` : "— V";
      const steps = Array.isArray(e.reset_steps) ? e.reset_steps.length : 0;
      return `[${ts}] ${op} (${outcome}) — ${zb} | ${volts} | ${steps} reset step(s)`;
    });
    return { count: list.length, badge: `${list.length} audit entry(s) in flash-audit.jsonl`, lines };
  }

  function formatSafetyReport(rep) {
    if (!rep) {
      return { ok: false, badge: "No safety report returned.", lines: [], blockers: [] };
    }
    const checks = Array.isArray(rep.checks) ? rep.checks : [];
    const passed = checks.filter((c) => c.passed).length;
    const ok = Boolean(rep.ready_to_flash);
    const badge = ok
      ? `Flash Interlocks Passed (${passed}/${checks.length})`
      : `Flash Blocked (${passed}/${checks.length} passed)`;
    const lines = checks.map((c) => `${c.passed ? "✓" : "✗"} ${c.label}: ${c.detail}`);
    const blockers = Array.isArray(rep.blockers) ? rep.blockers.slice() : [];
    return {
      ok,
      badge,
      lines,
      blockers,
      confirmationPhrase: rep.expected_confirmation_phrase || null,
    };
  }

  function formatNumber(val, decimals) {
    if (!Number.isFinite(val)) return String(val);
    const d = Math.max(0, Math.min(6, Number.isFinite(decimals) ? decimals : 2));
    return val.toFixed(d);
  }

  function renderSurface3DSvg(tableData, title, units, yawDeg = 0) {
    const w = 640;
    const h = 270;
    const rows = tableData.rows;
    const cols = tableData.cols;
    if (rows < 1 || cols < 1) return "";

    let min = Infinity;
    let max = -Infinity;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const v = tableData.values[r][c];
        if (v < min) min = v;
        if (v > max) max = v;
      }
    }
    const span = max - min > 1e-9 ? max - min : 1;

    const rad = ((Number(yawDeg) || 0) * Math.PI) / 180;
    const cosA = Math.cos(rad);
    const sinA = Math.sin(rad);
    const cx = w * 0.5;
    const cy = h * 0.72;
    const stepX = Math.min(38, (w * 0.36) / Math.max(1, cols - 1));
    const stepY = Math.min(32, (w * 0.32) / Math.max(1, rows - 1));
    const zScale = h * 0.44;

    function project(r, c, val) {
      const gx = c - (cols - 1) / 2;
      const gy = r - (rows - 1) / 2;
      const nx = gx * cosA - gy * sinA;
      const ny = gx * sinA + gy * cosA;
      const nz = (val - min) / span;
      const px = cx + (nx - ny) * stepX;
      const py = cy + (nx + ny) * (stepY * 0.48) - nz * zScale;
      return { x: Number(px.toFixed(1)), y: Number(py.toFixed(1)), nz };
    }

    const parts = [];
    // Subtle dark surface backdrop so SVG looks crisp in all 4 themes
    parts.push(`<rect x="0" y="0" width="${w}" height="${h}" rx="6" fill="#0d1117" />`);

    // Base reference grid
    for (let r = 0; r < rows; r++) {
      const pts = [];
      for (let c = 0; c < cols; c++) {
        const p = project(r, c, min);
        pts.push(`${p.x},${p.y}`);
      }
      parts.push(`<polyline points="${pts.join(" ")}" fill="none" stroke="rgba(160,185,210,0.22)" stroke-width="1" />`);
    }
    for (let c = 0; c < cols; c++) {
      const pts = [];
      for (let r = 0; r < rows; r++) {
        const p = project(r, c, min);
        pts.push(`${p.x},${p.y}`);
      }
      parts.push(`<polyline points="${pts.join(" ")}" fill="none" stroke="rgba(160,185,210,0.22)" stroke-width="1" />`);
    }

    // Painter's-algorithm sorted quads back-to-front by screen Y depth
    const quads = [];
    for (let r = 0; r < rows - 1; r++) {
      for (let c = 0; c < cols - 1; c++) {
        const v00 = tableData.values[r][c];
        const v01 = tableData.values[r][c + 1];
        const v11 = tableData.values[r + 1][c + 1];
        const v10 = tableData.values[r + 1][c];
        const p00 = project(r, c, v00);
        const p01 = project(r, c + 1, v01);
        const p11 = project(r + 1, c + 1, v11);
        const p10 = project(r + 1, c, v10);
        const avg = (v00 + v01 + v11 + v10) / 4;
        const t = (avg - min) / span;
        const hue = Math.round(215 - t * 207);
        const depth = (p00.y + p01.y + p11.y + p10.y) / 4;
        quads.push({
          depth,
          svg: `<polygon points="${p00.x},${p00.y} ${p01.x},${p01.y} ${p11.x},${p11.y} ${p10.x},${p10.y}" fill="hsla(${hue},78%,46%,0.88)" stroke="rgba(255,255,255,0.45)" stroke-width="1" />`,
        });
      }
    }
    quads.sort((a, b) => a.depth - b.depth);
    for (const q of quads) parts.push(q.svg);

    // 1D/2D fallback curve if rows === 1 or cols === 1
    if (rows === 1 || cols === 1) {
      const pts = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const p = project(r, c, tableData.values[r][c]);
          pts.push(`${p.x},${p.y}`);
        }
      }
      parts.push(`<polyline points="${pts.join(" ")}" fill="none" stroke="#ff9d2e" stroke-width="2.5" />`);
    }

    const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const label = `${esc(title || "3D Surface")} (${formatNumber(min, 2)} – ${formatNumber(max, 2)}${units ? " " + esc(units) : ""})`;
    parts.push(`<text x="14" y="22" fill="#e6edf3" font-size="12" font-family="monospace">${label}</text>`);
    return `<svg class="maps-surface-svg" viewBox="0 0 ${w} ${h}" width="100%" height="${h}" role="img" aria-label="${label}">${parts.join("")}</svg>`;
  }

  function renderSurface3D(canvas, tableData, title, units) {
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const rows = tableData.rows;
    const cols = tableData.cols;
    if (rows < 1 || cols < 1) return;

    let min = Infinity;
    let max = -Infinity;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const v = tableData.values[r][c];
        if (v < min) min = v;
        if (v > max) max = v;
      }
    }
    const span = max - min > 1e-9 ? max - min : 1;

    // Isometric projection parameters
    const cx = w * 0.5;
    const cy = h * 0.72;
    const stepX = Math.min(36, (w * 0.36) / Math.max(1, cols - 1));
    const stepY = Math.min(30, (w * 0.32) / Math.max(1, rows - 1));
    const zScale = h * 0.42;

    function project(r, c, val) {
      const nx = c - (cols - 1) / 2;
      const ny = r - (rows - 1) / 2;
      const nz = (val - min) / span;
      const px = cx + (nx - ny) * stepX;
      const py = cy + (nx + ny) * (stepY * 0.48) - nz * zScale;
      return { x: px, y: py, nz };
    }

    // Draw base reference grid
    ctx.strokeStyle = "rgba(160, 185, 210, 0.22)";
    ctx.lineWidth = 1;
    for (let r = 0; r < rows; r++) {
      ctx.beginPath();
      for (let c = 0; c < cols; c++) {
        const p = project(r, c, min);
        if (c === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
    }
    for (let c = 0; c < cols; c++) {
      ctx.beginPath();
      for (let r = 0; r < rows; r++) {
        const p = project(r, c, min);
        if (r === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
    }

    // Draw filled surface quads back-to-front
    for (let r = 0; r < rows - 1; r++) {
      for (let c = 0; c < cols - 1; c++) {
        const v00 = tableData.values[r][c];
        const v01 = tableData.values[r][c + 1];
        const v11 = tableData.values[r + 1][c + 1];
        const v10 = tableData.values[r + 1][c];
        const p00 = project(r, c, v00);
        const p01 = project(r, c + 1, v01);
        const p11 = project(r + 1, c + 1, v11);
        const p10 = project(r + 1, c, v10);
        const avg = (v00 + v01 + v11 + v10) / 4;
        const t = (avg - min) / span;
        const hue = Math.round(215 - t * 207);

        ctx.beginPath();
        ctx.moveTo(p00.x, p00.y);
        ctx.lineTo(p01.x, p01.y);
        ctx.lineTo(p11.x, p11.y);
        ctx.lineTo(p10.x, p10.y);
        ctx.closePath();
        ctx.fillStyle = `hsla(${hue}, 78%, 48%, 0.78)`;
        ctx.fill();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }

    // Draw corner label
    ctx.fillStyle = "#cfdbe8";
    ctx.font = "12px system-ui, sans-serif";
    ctx.fillText(`${title} (${formatNumber(min, 2)} .. ${formatNumber(max, 2)} ${units || ""})`, 12, 20);
  }

  function initMapsUi() {
    const view = document.getElementById("view-maps");
    if (!view || !xdfLib) return;

    const state = {
      xdf: null,
      stockBin: null,
      workBin: null,
      binName: "ms45_tune.bin",
      selectedKind: null, // "table" | "constant" | "flag"
      selectedIndex: -1,
      selectedCell: { r: 0, c: 0 },
      categoryFilter: "all",
      search: "",
    };

    const $id = (id) => document.getElementById(id);

    function setStatus(msg) {
      const el = $id("maps-status");
      if (el) el.textContent = msg;
    }

    function populateCategories() {
      const sel = $id("maps-category");
      if (!sel || !state.xdf) return;
      sel.innerHTML = '<option value="all">All categories</option>';
      for (const [idx, name] of Object.entries(state.xdf.categories)) {
        const opt = document.createElement("option");
        opt.value = String(idx);
        opt.textContent = name;
        sel.appendChild(opt);
      }
    }

    function computeDiffSafe() {
      if (!state.xdf || !state.stockBin || !state.workBin) return null;
      try {
        return xdfLib.diffBins(state.stockBin, state.workBin, state.xdf);
      } catch {
        return null;
      }
    }

    function renderItemList() {
      const list = $id("maps-item-list");
      if (!list) return;
      list.innerHTML = "";
      if (!state.xdf) {
        list.innerHTML = '<p class="muted">Load an .xdf + .bin file, or click "Load MS45 Demo".</p>';
        return;
      }

      const diff = computeDiffSafe();
      const changedTitles = new Set();
      if (diff) {
        diff.tables.forEach((t) => changedTitles.add(`table:${t.title}`));
        diff.constants.forEach((c) => changedTitles.add(`constant:${c.title}`));
        diff.flags.forEach((f) => changedTitles.add(`flag:${f.title}`));
      }

      const q = state.search.trim().toLowerCase();
      const cat = state.categoryFilter;

      function matches(item) {
        if (q && !item.title.toLowerCase().includes(q)) return false;
        if (cat !== "all") {
          const idNum = Number(cat);
          if (!item.categories || !item.categories.includes(idNum)) return false;
        }
        return true;
      }

      function addGroup(label, kind, items) {
        const filtered = items
          .map((item, idx) => ({ item, idx }))
          .filter(({ item }) => matches(item));
        if (!filtered.length) return;
        const hdr = document.createElement("div");
        hdr.className = "maps-group-hdr";
        hdr.textContent = `${label} (${filtered.length})`;
        list.appendChild(hdr);
        for (const { item, idx } of filtered) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "maps-item-btn";
          if (state.selectedKind === kind && state.selectedIndex === idx) {
            btn.classList.add("active");
          }
          const isDirty = changedTitles.has(`${kind}:${item.title}`);
          btn.textContent = isDirty ? `● ${item.title}` : item.title;
          if (isDirty) btn.classList.add("dirty");
          btn.addEventListener("click", () => {
            state.selectedKind = kind;
            state.selectedIndex = idx;
            state.selectedCell = { r: 0, c: 0 };
            renderAll();
          });
          list.appendChild(btn);
        }
      }

      addGroup("2D / 3D Tables", "table", state.xdf.tables);
      addGroup("Scalars", "constant", state.xdf.constants);
      addGroup("Flags", "flag", state.xdf.flags);
    }

    function renderDiffPanel() {
      const el = $id("maps-diff-body");
      if (!el) return;
      const diff = computeDiffSafe();
      if (!diff) {
        el.innerHTML = '<p class="muted">No binary loaded yet.</p>';
        return;
      }
      if (diff.rawChangedBytes === 0) {
        el.innerHTML = '<p class="muted">Working binary matches stock (0 bytes changed).</p>';
        return;
      }
      const lines = [`<p><strong>${diff.rawChangedBytes}</strong> raw byte(s) modified vs stock.</p>`];
      if (diff.constants.length) {
        lines.push("<ul>");
        for (const c of diff.constants) {
          const sign = c.delta >= 0 ? "+" : "";
          lines.push(
            `<li><strong>${c.title}:</strong> ${formatNumber(c.before, 2)} → ${formatNumber(c.after, 2)} ${c.units || ""} (${sign}${formatNumber(c.delta, 2)})</li>`
          );
        }
        lines.push("</ul>");
      }
      if (diff.flags.length) {
        lines.push("<ul>");
        for (const f of diff.flags) {
          lines.push(`<li><strong>${f.title}:</strong> ${f.before ? "ON" : "OFF"} → ${f.after ? "ON" : "OFF"}</li>`);
        }
        lines.push("</ul>");
      }
      if (diff.tables.length) {
        lines.push("<ul>");
        for (const t of diff.tables) {
          const signMin = t.minDelta >= 0 ? "+" : "";
          const signMax = t.maxDelta >= 0 ? "+" : "";
          lines.push(
            `<li><strong>${t.title}:</strong> ${t.changedCells}/${t.totalCells} cells (Δ ${signMin}${formatNumber(t.minDelta, 2)} .. ${signMax}${formatNumber(t.maxDelta, 2)} ${t.units || ""})</li>`
          );
        }
        lines.push("</ul>");
      }
      el.innerHTML = lines.join("");
    }

    function renderEditor() {
      const host = $id("maps-editor-body");
      if (!host) return;
      host.innerHTML = "";
      if (!state.xdf || !state.workBin || !state.selectedKind || state.selectedIndex < 0) {
        host.innerHTML = '<p class="muted">Select a table, scalar, or flag on the left to inspect or edit.</p>';
        return;
      }

      const baseOffset = state.xdf.header.baseOffset;

      if (state.selectedKind === "constant") {
        const item = state.xdf.constants[state.selectedIndex];
        const stockVal = xdfLib.readConstant(state.stockBin, item, baseOffset);
        const workVal = xdfLib.readConstant(state.workBin, item, baseOffset);
        const delta = workVal.value - stockVal.value;

        const card = document.createElement("div");
        card.className = "maps-scalar-card";
        card.innerHTML = `
          <h3>${item.title}</h3>
          <p class="muted">${item.description || ""} · Addr <code>0x${workVal.address.toString(16).toUpperCase()}</code> · ${item.embedded.elementSizeBits}-bit</p>
          <div class="maps-scalar-row">
            <label>Stock: <strong>${formatNumber(stockVal.value, item.decimalPlaces)} ${item.units || ""}</strong></label>
            <label>Working: <input id="maps-scalar-input" type="number" step="any" value="${formatNumber(workVal.value, item.decimalPlaces)}" /> ${item.units || ""}</label>
            <span class="muted">Δ ${delta >= 0 ? "+" : ""}${formatNumber(delta, item.decimalPlaces)}</span>
            <button id="maps-scalar-apply" class="btn btn-primary btn-small" type="button">Apply</button>
            <button id="maps-scalar-revert" class="btn btn-small" type="button">Revert</button>
          </div>
        `;
        host.appendChild(card);

        card.querySelector("#maps-scalar-apply").addEventListener("click", () => {
          const next = Number(card.querySelector("#maps-scalar-input").value);
          if (!Number.isFinite(next)) return;
          xdfLib.writeConstant(state.workBin, item, next, baseOffset);
          renderAll();
        });
        card.querySelector("#maps-scalar-revert").addEventListener("click", () => {
          xdfLib.writeConstant(state.workBin, item, stockVal.value, baseOffset);
          renderAll();
        });
        return;
      }

      if (state.selectedKind === "flag") {
        const flag = state.xdf.flags[state.selectedIndex];
        const stockVal = xdfLib.readFlag(state.stockBin, flag, baseOffset);
        const workVal = xdfLib.readFlag(state.workBin, flag, baseOffset);

        const card = document.createElement("div");
        card.className = "maps-scalar-card";
        card.innerHTML = `
          <h3>${flag.title}</h3>
          <p class="muted">${flag.description || ""} · Addr <code>0x${workVal.address.toString(16).toUpperCase()}</code> · Mask <code>0x${flag.mask.toString(16).toUpperCase()}</code></p>
          <div class="maps-scalar-row">
            <span>Stock: <strong>${stockVal.enabled ? "Enabled" : "Disabled"}</strong></span>
            <label class="chk"><input id="maps-flag-toggle" type="checkbox" ${workVal.enabled ? "checked" : ""} /> Working enabled</label>
            <button id="maps-flag-revert" class="btn btn-small" type="button">Revert</button>
          </div>
        `;
        host.appendChild(card);

        card.querySelector("#maps-flag-toggle").addEventListener("change", (e) => {
          xdfLib.writeFlag(state.workBin, flag, e.target.checked, baseOffset);
          renderAll();
        });
        card.querySelector("#maps-flag-revert").addEventListener("click", () => {
          xdfLib.writeFlag(state.workBin, flag, stockVal.enabled, baseOffset);
          renderAll();
        });
        return;
      }

      if (state.selectedKind === "table") {
        const tbl = state.xdf.tables[state.selectedIndex];
        const stockData = xdfLib.readTable(state.stockBin, tbl, baseOffset);
        const workData = xdfLib.readTable(state.workBin, tbl, baseOffset);
        const dec = tbl.zAxis ? tbl.zAxis.decimalPlaces : 2;
        const units = tbl.zAxis ? tbl.zAxis.units : "";

        let min = Infinity;
        let max = -Infinity;
        for (let r = 0; r < workData.rows; r++) {
          for (let c = 0; c < workData.cols; c++) {
            const v = workData.values[r][c];
            if (v < min) min = v;
            if (v > max) max = v;
          }
        }

        const hdr = document.createElement("div");
        hdr.className = "maps-table-head";
        hdr.innerHTML = `
          <div>
            <h3>${tbl.title}</h3>
            <p class="muted">${tbl.description || ""} · ${workData.rows}×${workData.cols} (${units || "raw"})</p>
          </div>
          <div class="maps-table-actions">
            <button id="maps-cell-minus" class="btn btn-small" type="button">-2%</button>
            <button id="maps-cell-plus" class="btn btn-small" type="button">+2%</button>
            <button id="maps-table-revert" class="btn btn-small" type="button">Revert Table</button>
          </div>
        `;
        host.appendChild(hdr);

        const wrap = document.createElement("div");
        wrap.className = "maps-grid-wrap";
        const tableEl = document.createElement("table");
        tableEl.className = "maps-grid";

        const thead = document.createElement("thead");
        const hr = document.createElement("tr");
        const corner = document.createElement("th");
        corner.textContent = `${tbl.yAxis?.units || "Y"} \\ ${tbl.xAxis?.units || "X"}`;
        hr.appendChild(corner);
        for (let c = 0; c < workData.cols; c++) {
          const th = document.createElement("th");
          th.textContent = String(workData.xValues[c] ?? c);
          hr.appendChild(th);
        }
        thead.appendChild(hr);
        tableEl.appendChild(thead);

        const tbody = document.createElement("tbody");
        for (let r = 0; r < workData.rows; r++) {
          const tr = document.createElement("tr");
          const th = document.createElement("th");
          th.textContent = String(workData.yValues[r] ?? r);
          tr.appendChild(th);
          for (let c = 0; c < workData.cols; c++) {
            const td = document.createElement("td");
            const val = workData.values[r][c];
            const stockVal = stockData.values[r][c];
            const colors = heatmapColors(val, min, max);
            td.style.background = colors.bg;
            td.style.color = colors.fg;
            if (Math.abs(val - stockVal) > 1e-9) td.classList.add("cell-dirty");
            if (state.selectedCell.r === r && state.selectedCell.c === c) td.classList.add("cell-selected");

            const inp = document.createElement("input");
            inp.type = "number";
            inp.step = "any";
            inp.className = "maps-cell-input";
            inp.value = formatNumber(val, dec);
            inp.title = `Stock: ${formatNumber(stockVal, dec)} ${units}`;
            inp.addEventListener("focus", () => {
              state.selectedCell = { r, c };
            });
            inp.addEventListener("change", () => {
              const next = Number(inp.value);
              if (!Number.isFinite(next)) return;
              xdfLib.writeTableCell(state.workBin, tbl, r, c, next, baseOffset);
              renderAll();
            });
            td.appendChild(inp);
            tr.appendChild(td);
          }
          tbody.appendChild(tr);
        }
        tableEl.appendChild(tbody);
        wrap.appendChild(tableEl);
        host.appendChild(wrap);

        // 3D Isometric Surface (Inline SVG — WebKitGTK/Wayland safe) + Rotation Slider
        const surfBox = document.createElement("div");
        surfBox.className = "maps-surface-box";
        const surfCtrl = document.createElement("div");
        surfCtrl.className = "maps-fingerprint-row";
        surfCtrl.style.margin = "10px 0 6px";
        const yawLabel = document.createElement("label");
        yawLabel.className = "muted";
        yawLabel.textContent = "3D Surface Angle:";
        const yawRange = document.createElement("input");
        yawRange.type = "range";
        yawRange.min = "-45";
        yawRange.max = "45";
        yawRange.value = String(state.surfaceYaw || 0);
        yawRange.setAttribute("aria-label", "3D surface rotation angle");
        const yawReadout = document.createElement("span");
        yawReadout.className = "muted";
        yawReadout.textContent = `${state.surfaceYaw || 0}°`;
        surfCtrl.append(yawLabel, yawRange, yawReadout);

        const svgHost = document.createElement("div");
        svgHost.innerHTML = renderSurface3DSvg(workData, tbl.title, units, state.surfaceYaw || 0);
        yawRange.addEventListener("input", () => {
          state.surfaceYaw = Number(yawRange.value);
          yawReadout.textContent = `${state.surfaceYaw}°`;
          svgHost.innerHTML = renderSurface3DSvg(workData, tbl.title, units, state.surfaceYaw);
        });
        surfBox.append(surfCtrl, svgHost);
        host.appendChild(surfBox);

        hdr.querySelector("#maps-cell-plus").addEventListener("click", () => {
          const { r, c } = state.selectedCell;
          const cur = workData.values[r]?.[c];
          if (cur === undefined) return;
          xdfLib.writeTableCell(state.workBin, tbl, r, c, cur * 1.02, baseOffset);
          renderAll();
        });
        hdr.querySelector("#maps-cell-minus").addEventListener("click", () => {
          const { r, c } = state.selectedCell;
          const cur = workData.values[r]?.[c];
          if (cur === undefined) return;
          xdfLib.writeTableCell(state.workBin, tbl, r, c, cur * 0.98, baseOffset);
          renderAll();
        });
        hdr.querySelector("#maps-table-revert").addEventListener("click", () => {
          for (let r = 0; r < stockData.rows; r++) {
            for (let c = 0; c < stockData.cols; c++) {
              xdfLib.writeTableCell(state.workBin, tbl, r, c, stockData.values[r][c], baseOffset);
            }
          }
          renderAll();
        });
      }
    }

    function renderAll() {
      renderItemList();
      renderEditor();
      renderDiffPanel();
      const autoWarnEl = $id("maps-auto-rev-warning");
      const e85Api = typeof window !== "undefined" ? window.beeemuuE85RamUi : null;
      if (autoWarnEl && e85Api && state.xdf && state.workBin) {
        const revCheck = e85Api.checkAutoRevLimitSafety(state.xdf, state.workBin, state.stockBin);
        if (!revCheck.ok) {
          autoWarnEl.hidden = false;
          autoWarnEl.textContent = revCheck.warnings.map((w) => w.message).join("\n");
        } else {
          autoWarnEl.hidden = true;
          autoWarnEl.textContent = "";
        }
      }
      const btnExport = $id("maps-export-bin");
      const btnRevert = $id("maps-revert-all");
      const hasBin = Boolean(state.workBin);
      if (btnExport) btnExport.disabled = !hasBin;
      if (btnRevert) btnRevert.disabled = !hasBin;
    }

    // Wire file inputs & buttons
    $id("maps-load-demo")?.addEventListener("click", () => {
      const demo = buildDemoMs45Fixture();
      state.xdf = demo.xdf;
      state.stockBin = demo.stockBin;
      state.workBin = new Uint8Array(demo.stockBin);
      state.binName = "ms45_demo_tuned.bin";
      state.selectedKind = "table";
      state.selectedIndex = 0;
      state.categoryFilter = "all";
      populateCategories();
      setStatus(`Loaded ${demo.xdf.header.title} (${demo.xdf.tables.length} tables, ${demo.xdf.constants.length} scalars, ${demo.xdf.flags.length} flags)`);
      renderAll();
    });

    $id("maps-xdf-file")?.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const xml = await file.text();
        const { definition, kindLabel } = parseDefinitionXml(xml, state.stockBin);
        state.xdf = definition;
        state.selectedKind = state.xdf.tables.length ? "table" : state.xdf.constants.length ? "constant" : null;
        state.selectedIndex = state.selectedKind ? 0 : -1;
        populateCategories();
        setStatus(`Loaded ${kindLabel}: ${state.xdf.header.title} (${state.xdf.tables.length} tables, ${state.xdf.constants.length} scalars, ${state.xdf.flags.length} flags)`);
        renderAll();
      } catch (err) {
        setStatus(`Definition parse error: ${err.message}`);
      }
    });

    $id("maps-bin-file")?.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const bytes = new Uint8Array(await file.arrayBuffer());
      state.stockBin = bytes;
      state.workBin = new Uint8Array(bytes);
      state.binName = file.name.replace(/\.bin$/i, "") + "_tuned.bin";
      setStatus(`Loaded stock binary: ${file.name} (${bytes.length.toLocaleString()} bytes)`);
      renderAll();
    });

    $id("maps-tuned-file")?.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const bytes = new Uint8Array(await file.arrayBuffer());
      if (!state.stockBin) state.stockBin = new Uint8Array(bytes);
      state.workBin = bytes;
      state.binName = file.name;
      setStatus(`Loaded working binary: ${file.name} (${bytes.length.toLocaleString()} bytes)`);
      renderAll();
    });

    $id("maps-category")?.addEventListener("change", (e) => {
      state.categoryFilter = e.target.value;
      renderItemList();
    });

    $id("maps-search")?.addEventListener("input", (e) => {
      state.search = e.target.value;
      renderItemList();
    });

    $id("maps-revert-all")?.addEventListener("click", () => {
      if (!state.stockBin) return;
      state.workBin = new Uint8Array(state.stockBin);
      setStatus("Reverted all edits back to stock binary.");
      renderAll();
    });

    $id("maps-export-bin")?.addEventListener("click", () => {
      if (!state.workBin) return;
      const blob = new Blob([state.workBin], { type: "application/octet-stream" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = state.binName || "ms45_tuned.bin";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setStatus(`Exported ${a.download} (note: recalculate MS45 checksums before flashing).`);
    });

    // --- K+DCAN Preflight & Immutable Stock Backup Vault (Milestone 3) ---
    const tauriInvoke = (typeof window !== "undefined" && window.__TAURI__ && window.__TAURI__.core)
      ? window.__TAURI__.core.invoke
      : null;

    function setVaultStatus(msg) {
      const el = $id("maps-vault-status");
      if (el) el.textContent = msg;
    }

    async function refreshVault() {
      const listEl = $id("maps-vault-list");
      if (!listEl) return;
      if (!tauriInvoke) {
        listEl.innerHTML = '<p class="muted">Backup vault requires the BeeEmUu desktop runtime.</p>';
        return;
      }
      try {
        const items = await tauriInvoke("list_flash_backups");
        if (!items || !items.length) {
          listEl.innerHTML = '<p class="muted">No backups in vault yet. Connect to the car and run a read-only dump to create your first stock backup.</p>';
          return;
        }
        const tbl = document.createElement("table");
        tbl.className = "maps-vault-table";
        tbl.innerHTML = "<thead><tr><th>Backup</th><th>VIN</th><th>Size</th><th>SHA-256</th><th>Integrity</th></tr></thead>";
        const tbody = document.createElement("tbody");
        for (const rec of items) {
          const tr = document.createElement("tr");
          const stockTag = rec.is_stock ? '<span class="maps-badge-ok">STOCK</span> ' : "";
          tr.innerHTML = `
            <td>${stockTag}<strong>${rec.label}</strong><br><span class="muted">${rec.bin_filename}</span></td>
            <td><code>${rec.vin || "—"}</code></td>
            <td>${Number(rec.size_bytes).toLocaleString()} B</td>
            <td><code title="${rec.sha256}">${String(rec.sha256).slice(0, 12)}…</code></td>
            <td><button class="btn btn-small maps-verify-btn" type="button">Verify SHA-256</button> <span class="maps-verify-out muted"></span></td>
          `;
          const btn = tr.querySelector(".maps-verify-btn");
          const out = tr.querySelector(".maps-verify-out");
          btn.addEventListener("click", async () => {
            btn.disabled = true;
            out.textContent = "Verifying…";
            try {
              const ver = await tauriInvoke("verify_flash_backup", { id: rec.id });
              if (ver.valid) {
                out.className = "maps-verify-out maps-badge-ok";
                out.textContent = ver.read_only ? "✓ Valid (read-only)" : "✓ Valid";
              } else {
                out.className = "maps-verify-out maps-badge-warn";
                out.textContent = "✗ Hash mismatch!";
              }
            } catch (err) {
              out.className = "maps-verify-out maps-badge-warn";
              out.textContent = String(err);
            } finally {
              btn.disabled = false;
            }
          });
          tbody.appendChild(tr);
        }
        tbl.appendChild(tbody);
        listEl.innerHTML = "";
        listEl.appendChild(tbl);
      } catch (err) {
        setVaultStatus(`Vault error: ${err}`);
      }
    }

    $id("maps-preflight-btn")?.addEventListener("click", async () => {
      const resEl = $id("maps-preflight-result");
      const portInput = $id("maps-preflight-port");
      const connPort = $id("conn-port");
      const port = (portInput?.value || connPort?.value || "/dev/ttyUSB0").trim();
      if (!tauriInvoke) {
        if (resEl) resEl.textContent = "Preflight requires the BeeEmUu desktop runtime.";
        return;
      }
      try {
        const rep = await tauriInvoke("kdcan_preflight", { port });
        const summary = formatPreflightSummary(rep);
        if (resEl) {
          resEl.className = summary.ok ? "maps-badge-ok" : "maps-badge-warn";
          resEl.textContent = summary.text;
        }
      } catch (err) {
        if (resEl) {
          resEl.className = "maps-badge-warn";
          resEl.textContent = `Preflight error: ${err}`;
        }
      }
    });

    $id("maps-fingerprint-btn")?.addEventListener("click", async () => {
      const badgeEl = $id("maps-fingerprint-badge");
      const detailsEl = $id("maps-fingerprint-details");
      const btn = $id("maps-fingerprint-btn");
      if (!tauriInvoke) {
        if (badgeEl) badgeEl.textContent = "DME fingerprinting requires the BeeEmUu desktop runtime.";
        return;
      }
      if (btn) btn.disabled = true;
      if (badgeEl) {
        badgeEl.className = "muted";
        badgeEl.textContent = "Reading DME identification (KWP 1A 80/86/87/90, read-only)…";
      }
      try {
        const fp = await tauriInvoke("read_dme_fingerprint", { target: 0x12 });
        const fmt = formatDmeFingerprint(fp);
        if (badgeEl) {
          badgeEl.className = fmt.ok ? "maps-badge-ok" : "maps-badge-warn";
          badgeEl.textContent = fmt.badge;
        }
        if (detailsEl) {
          detailsEl.innerHTML = "";
          if (fmt.summaryLines.length) {
            const p = document.createElement("p");
            p.className = "maps-fp-line";
            p.textContent = fmt.summaryLines.join(" | ");
            detailsEl.appendChild(p);
          }
          if (fmt.uifLines.length) {
            const p = document.createElement("p");
            p.className = "maps-fp-line muted";
            p.textContent = `UIF history (${fmt.uifLines.length}): ${fmt.uifLines.join(" ; ")}`;
            detailsEl.appendChild(p);
          }
          for (const w of fmt.warnings) {
            const p = document.createElement("p");
            p.className = "maps-badge-warn";
            p.textContent = `⚠ ${w}`;
            detailsEl.appendChild(p);
          }
          detailsEl.hidden = false;
        }
      } catch (err) {
        if (badgeEl) {
          badgeEl.className = "maps-badge-warn";
          badgeEl.textContent = `Fingerprint error: ${err}`;
        }
        if (detailsEl) detailsEl.hidden = true;
      } finally {
        if (btn) btn.disabled = false;
      }
    });

    $id("maps-dump-btn")?.addEventListener("click", async () => {
      if (!tauriInvoke) {
        setVaultStatus("ECU dump requires the BeeEmUu desktop runtime.");
        return;
      }
      const key = $id("maps-dump-preset")?.value || "ms45_partial_128k";
      const preset = DUMP_PRESETS[key] || DUMP_PRESETS.ms45_partial_128k;
      const btn = $id("maps-dump-btn");
      if (btn) btn.disabled = true;
      setVaultStatus(`Reading ${preset.totalLen.toLocaleString()} bytes from ECU 0x${preset.target.toString(16).toUpperCase()} @ 0x${preset.startAddr.toString(16).toUpperCase()} (read-only KWP 0x23)…`);
      try {
        const rec = await tauriInvoke("dump_ecu_memory", {
          target: preset.target,
          startAddr: preset.startAddr,
          totalLen: preset.totalLen,
          chunkSize: preset.chunkSize,
          label: preset.label,
          isStock: true,
        });
        setVaultStatus(`Saved immutable backup ${rec.bin_filename} (${rec.size_bytes.toLocaleString()} B, SHA-256 ${rec.sha256.slice(0, 12)}…).`);
        await refreshVault();
      } catch (err) {
        setVaultStatus(`Dump failed: ${err}`);
      } finally {
        if (btn) btn.disabled = false;
      }
    });

    $id("maps-safety-btn")?.addEventListener("click", async () => {
      const badgeEl = $id("maps-safety-badge");
      const detailsEl = $id("maps-safety-details");
      const btn = $id("maps-safety-btn");
      if (!tauriInvoke) {
        if (badgeEl) badgeEl.textContent = "Pre-flash safety check requires the BeeEmUu desktop runtime.";
        return;
      }
      if (btn) btn.disabled = true;
      if (badgeEl) {
        badgeEl.className = "muted";
        badgeEl.textContent = "Evaluating pre-flash interlocks (read-only)…";
      }
      try {
        const rep = await tauriInvoke("pre_flash_safety_check", {
          target: 0x12,
          expectedVariant: "ms450",
          confirmationPhrase: null,
        });
        const fmt = formatSafetyReport(rep);
        if (badgeEl) {
          badgeEl.className = fmt.ok ? "maps-badge-ok" : "maps-badge-warn";
          badgeEl.textContent = fmt.badge;
        }
        if (detailsEl) {
          detailsEl.innerHTML = "";
          for (const line of fmt.lines) {
            const p = document.createElement("p");
            p.className = line.startsWith("✓") ? "maps-fp-line maps-badge-ok" : "maps-fp-line maps-badge-warn";
            p.textContent = line;
            detailsEl.appendChild(p);
          }
          detailsEl.hidden = false;
        }
      } catch (err) {
        if (badgeEl) {
          badgeEl.className = "maps-badge-warn";
          badgeEl.textContent = `Safety check error: ${err}`;
        }
        if (detailsEl) detailsEl.hidden = true;
      } finally {
        if (btn) btn.disabled = false;
      }
    });

    $id("maps-checksum-btn")?.addEventListener("click", async () => {
      const pathInput = $id("maps-checksum-path");
      const badgeEl = $id("maps-checksum-badge");
      const detailsEl = $id("maps-checksum-details");
      const btn = $id("maps-checksum-btn");
      if (!tauriInvoke) {
        if (badgeEl) badgeEl.textContent = "Checksum verification requires the BeeEmUu desktop runtime.";
        return;
      }
      const binPath = (pathInput?.value || "").trim();
      if (!binPath) {
        if (badgeEl) {
          badgeEl.className = "maps-badge-warn";
          badgeEl.textContent = "Enter a .bin path to verify.";
        }
        return;
      }
      if (btn) btn.disabled = true;
      if (badgeEl) {
        badgeEl.className = "muted";
        badgeEl.textContent = "Verifying MS45 checksums (read-only)…";
      }
      try {
        const rep = await tauriInvoke("verify_bin_checksums", { binPath, layoutJson: null });
        const fmt = formatChecksumReport(rep);
        if (badgeEl) {
          badgeEl.className = fmt.ok ? "maps-badge-ok" : "maps-badge-warn";
          badgeEl.textContent = fmt.badge;
        }
        if (detailsEl) {
          detailsEl.innerHTML = "";
          for (const line of fmt.lines) {
            const p = document.createElement("p");
            p.className = line.startsWith("✓") ? "maps-fp-line maps-badge-ok" : (line.startsWith("✗") ? "maps-fp-line maps-badge-warn" : "maps-fp-line muted");
            p.textContent = line;
            detailsEl.appendChild(p);
          }
          for (const w of fmt.warnings) {
            const p = document.createElement("p");
            p.className = "maps-badge-warn";
            p.textContent = `⚠ ${w}`;
            detailsEl.appendChild(p);
          }
          detailsEl.hidden = false;
        }
      } catch (err) {
        if (badgeEl) {
          badgeEl.className = "maps-badge-warn";
          badgeEl.textContent = `Checksum error: ${err}`;
        }
        if (detailsEl) detailsEl.hidden = true;
      } finally {
        if (btn) btn.disabled = false;
      }
    });

    async function refreshAuditLog() {
      const badgeEl = $id("maps-audit-badge");
      const detailsEl = $id("maps-audit-details");
      if (!tauriInvoke) {
        if (badgeEl) badgeEl.textContent = "Flash audit log requires the BeeEmUu desktop runtime.";
        return;
      }
      try {
        const entries = await tauriInvoke("list_flash_audit_log");
        const fmt = formatAuditLog(entries);
        if (badgeEl) {
          badgeEl.className = fmt.count > 0 ? "maps-badge-ok" : "muted";
          badgeEl.textContent = fmt.badge;
        }
        if (detailsEl) {
          detailsEl.innerHTML = "";
          for (const line of fmt.lines) {
            const p = document.createElement("p");
            p.className = "maps-fp-line";
            p.textContent = line;
            detailsEl.appendChild(p);
          }
          detailsEl.hidden = fmt.lines.length === 0;
        }
      } catch (err) {
        if (badgeEl) {
          badgeEl.className = "maps-badge-warn";
          badgeEl.textContent = `Audit log error: ${err}`;
        }
      }
    }

    $id("maps-audit-refresh-btn")?.addEventListener("click", refreshAuditLog);
    $id("maps-audit-dryrun-btn")?.addEventListener("click", async () => {
      const badgeEl = $id("maps-audit-badge");
      const btn = $id("maps-audit-dryrun-btn");
      if (!tauriInvoke) {
        if (badgeEl) badgeEl.textContent = "Dry-run reset requires the BeeEmUu desktop runtime.";
        return;
      }
      if (btn) btn.disabled = true;
      try {
        await tauriInvoke("run_post_flash_reset", {
          target: 0x12,
          clearDtcs: true,
          routines: [],
          dryRun: true,
          stockBackupId: null,
          notes: "UI dry-run post-flash reset check",
        });
        await refreshAuditLog();
      } catch (err) {
        if (badgeEl) {
          badgeEl.className = "maps-badge-warn";
          badgeEl.textContent = `Dry-run error: ${err}`;
        }
      } finally {
        if (btn) btn.disabled = false;
      }
    });

    $id("maps-vault-refresh")?.addEventListener("click", refreshVault);
    refreshVault();

    renderAll();
  }

  return {
    DEMO_MS45_XDF,
    buildDemoMs45Fixture,
    heatmapColors,
    formatNumber,
    DUMP_PRESETS,
    formatPreflightSummary,
    formatDmeFingerprint,
    formatSafetyReport,
    formatChecksumReport,
    formatAuditLog,
    parseDefinitionXml,
    renderSurface3D,
    renderSurface3DSvg,
    initMapsUi,
  };
});
