/* eslint-env browser */
/**
 * BeeEmUu Pro Tuning Core — Pure, zero-DOM engines for Milestone 9 Pro-Tier Parity:
 * 1. Pro 2D/3D Table Editor (interpolation, 3D smoothing, bulk math, 50-step undo/redo, CSV/TSV clipboard)
 * 2. Log-to-Map Hit Tracing & Trim/Knock Overlay
 * 3. Configurable Live Gauge Dashboard & Warning/Critical Alert Engine
 * 4. Versioned Tune Projects, Revision Diffs & Reusable Delta Scripts
 * 5. ZF 5HP19 / 6HP / 8HP TCU Shift-Map & Torque-Limit Visualizer
 * 6. ASAP2 (.a2l) / DAMOS Map-Pack Parser
 *
 * 100% CSP-safe (no eval / new Function).
 */
(function (root, factory) {
  if (typeof module !== "undefined" && module.exports) {
    module.exports = factory();
  } else {
    root.BeeEmUuProTuningCore = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  // =========================================================================
  // 1. PRO 2D/3D TABLE EDITOR (WinOLS / TunerPro RT)
  // =========================================================================

  function cloneGrid(grid) {
    return grid.map((row) => row.slice());
  }

  function normalizeSelection(grid, r0, c0, r1, c1) {
    const rows = grid.length;
    const cols = rows ? grid[0].length : 0;
    const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    return {
      rMin: clamp(Math.min(r0, r1), 0, Math.max(0, rows - 1)),
      rMax: clamp(Math.max(r0, r1), 0, Math.max(0, rows - 1)),
      cMin: clamp(Math.min(c0, c1), 0, Math.max(0, cols - 1)),
      cMax: clamp(Math.max(c0, c1), 0, Math.max(0, cols - 1)),
    };
  }

  function roundVal(v, decimals) {
    const f = Math.pow(10, decimals == null ? 2 : decimals);
    return Math.round(v * f) / f;
  }

  /**
   * 1D (single row/col) or 2D bilinear interpolation across selected rectangle
   * using the 4 corner cell values as anchors.
   */
  function interpolateSelection(grid, r0, c0, r1, c1, decimals) {
    const out = cloneGrid(grid);
    const { rMin, rMax, cMin, cMax } = normalizeSelection(out, r0, c0, r1, c1);
    const dr = rMax - rMin;
    const dc = cMax - cMin;
    if (dr === 0 && dc === 0) return out;

    const v00 = Number(out[rMin][cMin]);
    const v01 = Number(out[rMin][cMax]);
    const v10 = Number(out[rMax][cMin]);
    const v11 = Number(out[rMax][cMax]);

    for (let r = rMin; r <= rMax; r++) {
      const tr = dr === 0 ? 0 : (r - rMin) / dr;
      for (let c = cMin; c <= cMax; c++) {
        const tc = dc === 0 ? 0 : (c - cMin) / dc;
        const top = v00 + (v01 - v00) * tc;
        const bot = v10 + (v11 - v10) * tc;
        out[r][c] = roundVal(top + (bot - top) * tr, decimals);
      }
    }
    return out;
  }

  /**
   * 3D surface smoothing (3x3 neighbor average blended by `strength` in 0..1).
   */
  function smoothSelection(grid, r0, c0, r1, c1, strength, decimals) {
    const src = cloneGrid(grid);
    const out = cloneGrid(grid);
    const { rMin, rMax, cMin, cMax } = normalizeSelection(src, r0, c0, r1, c1);
    const alpha = Math.max(0, Math.min(1, strength == null ? 0.5 : Number(strength)));
    const rows = src.length;
    const cols = rows ? src[0].length : 0;

    for (let r = rMin; r <= rMax; r++) {
      for (let c = cMin; c <= cMax; c++) {
        let sum = 0;
        let count = 0;
        for (let nr = Math.max(0, r - 1); nr <= Math.min(rows - 1, r + 1); nr++) {
          for (let nc = Math.max(0, c - 1); nc <= Math.min(cols - 1, c + 1); nc++) {
            sum += Number(src[nr][nc]);
            count++;
          }
        }
        const avg = count ? sum / count : Number(src[r][c]);
        out[r][c] = roundVal(Number(src[r][c]) * (1 - alpha) + avg * alpha, decimals);
      }
    }
    return out;
  }

  /**
   * Bulk math on selected cells: op in ("add", "mul_pct", "set").
   */
  function applyBulkMath(grid, r0, c0, r1, c1, op, value, decimals) {
    const out = cloneGrid(grid);
    const val = Number(value);
    if (!Number.isFinite(val)) return out;
    const { rMin, rMax, cMin, cMax } = normalizeSelection(out, r0, c0, r1, c1);
    for (let r = rMin; r <= rMax; r++) {
      for (let c = cMin; c <= cMax; c++) {
        const cur = Number(out[r][c]);
        let next = cur;
        if (op === "add") next = cur + val;
        else if (op === "mul_pct") next = cur * (1 + val / 100);
        else if (op === "set") next = val;
        out[r][c] = roundVal(next, decimals);
      }
    }
    return out;
  }

  /**
   * 50-step Undo/Redo stack for table grids.
   */
  function createUndoStack(initialGrid, maxDepth) {
    const limit = maxDepth || 50;
    const past = [];
    let present = cloneGrid(initialGrid);
    let future = [];

    return {
      get current() {
        return cloneGrid(present);
      },
      get canUndo() {
        return past.length > 0;
      },
      get canRedo() {
        return future.length > 0;
      },
      get depth() {
        return past.length;
      },
      push(nextGrid) {
        past.push(cloneGrid(present));
        if (past.length > limit) past.shift();
        present = cloneGrid(nextGrid);
        future = [];
        return cloneGrid(present);
      },
      undo() {
        if (!past.length) return cloneGrid(present);
        future.push(cloneGrid(present));
        present = past.pop();
        return cloneGrid(present);
      },
      redo() {
        if (!future.length) return cloneGrid(present);
        past.push(cloneGrid(present));
        present = future.pop();
        return cloneGrid(present);
      },
    };
  }

  function gridToTsv(grid, r0, c0, r1, c1) {
    const { rMin, rMax, cMin, cMax } = normalizeSelection(grid, r0, c0, r1, c1);
    const lines = [];
    for (let r = rMin; r <= rMax; r++) {
      lines.push(grid[r].slice(cMin, cMax + 1).join("\t"));
    }
    return lines.join("\n");
  }

  function pasteTsvIntoGrid(grid, startR, startC, text, decimals) {
    const out = cloneGrid(grid);
    const rows = out.length;
    const cols = rows ? out[0].length : 0;
    const lines = String(text || "")
      .trim()
      .split(/\r?\n/)
      .filter((l) => l.trim().length > 0);
    let updated = 0;
    for (let i = 0; i < lines.length; i++) {
      const r = startR + i;
      if (r < 0 || r >= rows) continue;
      const cells = lines[i].split(/[\t,;]+/).map((s) => s.trim());
      for (let j = 0; j < cells.length; j++) {
        const c = startC + j;
        if (c < 0 || c >= cols) continue;
        const num = Number(cells[j]);
        if (Number.isFinite(num)) {
          out[r][c] = roundVal(num, decimals);
          updated++;
        }
      }
    }
    return { grid: out, updated };
  }

  function buildDemoMs45IgnitionTable() {
    return {
      name: "MS45.0 Part-Load / WOT Ignition Advance (° BTDC)",
      osid: "4560BN00",
      units: "° BTDC",
      rpmAxis: [1000, 1500, 2000, 2500, 3000, 4000, 5000, 6000, 6500],
      loadAxis: [150, 250, 350, 450, 550, 650], // mg/stroke
      grid: [
        [14.0, 18.0, 22.0, 26.0, 29.0, 32.0, 34.0, 35.0, 35.5],
        [12.5, 16.5, 20.5, 24.5, 27.5, 30.5, 32.5, 33.5, 34.0],
        [10.5, 14.5, 18.5, 22.0, 25.0, 28.0, 30.0, 31.0, 31.5],
        [8.5, 12.0, 15.5, 19.0, 22.0, 25.0, 27.0, 28.0, 28.5],
        [6.5, 9.5, 13.0, 16.0, 19.0, 22.0, 24.0, 25.0, 25.5],
        [5.0, 7.5, 10.5, 13.5, 16.5, 19.5, 21.5, 22.5, 23.0],
      ],
    };
  }

  // =========================================================================
  // 2. LOG-TO-MAP HIT TRACING & TRIM/KNOCK OVERLAY (TunerPro RT / WinOLS)
  // =========================================================================

  function nearestIndex(axis, value) {
    let best = 0;
    let bestDist = Infinity;
    for (let i = 0; i < axis.length; i++) {
      const d = Math.abs(axis[i] - value);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    }
    return best;
  }

  function parseCsvRows(csvText) {
    const lines = String(csvText || "")
      .trim()
      .split(/\r?\n/)
      .filter((l) => l.trim().length > 0);
    if (lines.length < 2) return [];
    const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());
    const findCol = (patterns) =>
      headers.findIndex((h) => patterns.some((p) => h.includes(p)));
    const iRpm = findCol(["rpm", "engine speed"]);
    const iLoad = findCol(["load", "mg/str", "maf"]);
    const iTrim = findCol(["stft", "trim", "lambda_err", "afr_err"]);
    const iKnock = findCol(["knock", "kr", "retard"]);

    const rows = [];
    for (let i = 1; i < lines.length; i++) {
      const parts = lines[i].split(",");
      const rpm = iRpm >= 0 ? Number(parts[iRpm]) : NaN;
      const load = iLoad >= 0 ? Number(parts[iLoad]) : NaN;
      if (!Number.isFinite(rpm) || !Number.isFinite(load)) continue;
      rows.push({
        rpm,
        load,
        trimPct: iTrim >= 0 && Number.isFinite(Number(parts[iTrim])) ? Number(parts[iTrim]) : 0,
        knockDeg: iKnock >= 0 && Number.isFinite(Number(parts[iKnock])) ? Math.abs(Number(parts[iKnock])) : 0,
      });
    }
    return rows;
  }

  /**
   * Trace log rows onto a 2D map's RPM x Load axes, returning per-cell hit count,
   * average fuel trim %, max knock retard, and flagged tuning suggestions.
   */
  function traceLogOntoMap(rows, rpmAxis, loadAxis) {
    const cells = loadAxis.map(() =>
      rpmAxis.map(() => ({ hits: 0, trimSum: 0, maxKnock: 0 }))
    );
    let totalHits = 0;
    for (const row of rows || []) {
      const c = nearestIndex(rpmAxis, row.rpm);
      const r = nearestIndex(loadAxis, row.load);
      const cell = cells[r][c];
      cell.hits += 1;
      cell.trimSum += Number(row.trimPct || 0);
      cell.maxKnock = Math.max(cell.maxKnock, Math.abs(Number(row.knockDeg || 0)));
      totalHits++;
    }

    const suggestions = [];
    const summary = cells.map((row, r) =>
      row.map((cell, c) => {
        const avgTrim = cell.hits ? roundVal(cell.trimSum / cell.hits, 1) : null;
        const maxKnock = cell.hits ? roundVal(cell.maxKnock, 1) : null;
        if (cell.hits >= 2 && maxKnock >= 2.0) {
          suggestions.push(
            `Pull ~${roundVal(maxKnock * 0.75, 1)}° timing at ${rpmAxis[c]} RPM / ${loadAxis[r]} load (max knock ${maxKnock}°, ${cell.hits} hits).`
          );
        }
        if (cell.hits >= 2 && Math.abs(avgTrim) >= 8.0) {
          suggestions.push(
            `Adjust fuel ${avgTrim > 0 ? "+" : ""}${avgTrim}% at ${rpmAxis[c]} RPM / ${loadAxis[r]} load (avg trim ${avgTrim}%, ${cell.hits} hits).`
          );
        }
        return { hits: cell.hits, avgTrim, maxKnock };
      })
    );

    return { totalHits, cells: summary, suggestions };
  }

  function buildDemoHitTraceCsv() {
    return [
      "Time,RPM,Load_mg_str,STFT_Pct,Knock_Retard_Deg",
      "0.0,1500,240,1.2,0.0",
      "0.2,2000,340,2.5,0.0",
      "0.4,2500,460,4.1,0.0",
      "0.6,3000,560,8.8,0.5",
      "0.8,3100,555,9.4,0.8",
      "1.0,4000,640,9.1,2.4",
      "1.2,4050,645,8.6,3.1",
      "1.4,5000,650,3.2,2.8",
      "1.6,5050,648,2.8,2.2",
      "1.8,6000,640,1.5,0.5",
      "2.0,6450,635,1.0,0.0",
    ].join("\n");
  }

  // =========================================================================
  // 3. CONFIGURABLE LIVE GAUGE DASHBOARD & ALERT ENGINE (MHD / bootmod3)
  // =========================================================================

  function buildDefaultGaugeConfigs(preset) {
    if (preset === "boosted_fi") {
      return [
        { id: "boost_psi", label: "Boost", unit: "PSI", min: -10, max: 20, warn: 10, crit: 14, value: 6.8, mode: "high" },
        { id: "afr", label: "Wideband AFR", unit: "AFR", min: 10, max: 16, warn: 12.2, crit: 12.8, value: 11.7, mode: "high" },
        { id: "knock", label: "Knock Retard", unit: "°", min: 0, max: 8, warn: 2.0, crit: 3.5, value: 0.5, mode: "high" },
        { id: "iat", label: "Intake Temp", unit: "°C", min: 0, max: 90, warn: 55, crit: 65, value: 42, mode: "high" },
        { id: "coolant", label: "Coolant Temp", unit: "°C", min: 40, max: 125, warn: 105, crit: 112, value: 94, mode: "high" },
        { id: "atf", label: "ZF 5HP19 ATF", unit: "°C", min: 20, max: 130, warn: 105, crit: 115, value: 78, mode: "high" },
      ];
    }
    return [
      { id: "rpm", label: "Engine RPM", unit: "RPM", min: 0, max: 7000, warn: 6200, crit: 6500, value: 2850, mode: "high" },
      { id: "coolant", label: "Coolant Temp", unit: "°C", min: 40, max: 125, warn: 105, crit: 112, value: 93, mode: "high" },
      { id: "oil", label: "Oil Temp", unit: "°C", min: 40, max: 140, warn: 115, crit: 125, value: 98, mode: "high" },
      { id: "atf", label: "ZF 5HP19 ATF", unit: "°C", min: 20, max: 130, warn: 105, crit: 115, value: 44, mode: "high" },
      { id: "knock", label: "Knock Retard", unit: "°", min: 0, max: 8, warn: 2.0, crit: 3.5, value: 0.0, mode: "high" },
      { id: "trim", label: "Fuel Trim (Abs)", unit: "%", min: 0, max: 20, warn: 8.0, crit: 12.0, value: 2.4, mode: "high" },
    ];
  }

  function evaluateGaugeAlerts(gauges) {
    const alerts = [];
    const statuses = (gauges || []).map((g) => {
      const v = Number(g.value);
      let level = "ok";
      if (g.mode === "low") {
        if (v <= g.crit) level = "critical";
        else if (v <= g.warn) level = "warn";
      } else {
        if (v >= g.crit) level = "critical";
        else if (v >= g.warn) level = "warn";
      }
      if (level !== "ok") {
        alerts.push({
          id: g.id,
          label: g.label,
          level,
          message: `${g.label} ${level.toUpperCase()}: ${v} ${g.unit} (limit ${level === "critical" ? g.crit : g.warn} ${g.unit})`,
        });
      }
      return { ...g, level };
    });
    return { statuses, alerts, hasCritical: alerts.some((a) => a.level === "critical") };
  }

  // =========================================================================
  // 4. VERSIONED TUNE PROJECTS, REVISION DIFFS & DELTA SCRIPTS (WinOLS)
  // =========================================================================

  function createTuneProject(name, osid, tableName, stockGrid) {
    return {
      schema_version: 1,
      name: name || "2005 Z4 2.5i MS45.0 Tune Project",
      osid: osid || "4560BN00",
      tableName: tableName || "Ignition Advance",
      revisions: [
        {
          id: "rev_0",
          label: "v0 — Stock Baseline",
          comment: "Untouched stock calibration reference",
          timestamp: new Date().toISOString(),
          grid: cloneGrid(stockGrid),
        },
      ],
    };
  }

  function commitRevision(project, label, comment, grid) {
    const idx = project.revisions.length;
    const rev = {
      id: `rev_${idx}`,
      label: (label || `v${idx}`).trim(),
      comment: (comment || "").trim(),
      timestamp: new Date().toISOString(),
      grid: cloneGrid(grid),
    };
    project.revisions.push(rev);
    return rev;
  }

  function diffRevisions(revA, revB) {
    const deltas = [];
    const gA = revA.grid || [];
    const gB = revB.grid || [];
    const rows = Math.min(gA.length, gB.length);
    for (let r = 0; r < rows; r++) {
      const cols = Math.min(gA[r].length, gB[r].length);
      for (let c = 0; c < cols; c++) {
        const d = roundVal(Number(gB[r][c]) - Number(gA[r][c]), 3);
        if (Math.abs(d) > 1e-6) {
          deltas.push({ r, c, from: gA[r][c], to: gB[r][c], delta: d });
        }
      }
    }
    return deltas;
  }

  function exportDeltaScript(project, fromRevId, toRevId) {
    const revA = project.revisions.find((r) => r.id === fromRevId) || project.revisions[0];
    const revB =
      project.revisions.find((r) => r.id === toRevId) ||
      project.revisions[project.revisions.length - 1];
    const deltas = diffRevisions(revA, revB);
    return {
      schema_version: 1,
      type: "beemuu_delta_script",
      project: project.name,
      osid: project.osid,
      table: project.tableName,
      from_revision: revA.label,
      to_revision: revB.label,
      changed_cells: deltas.length,
      cell_deltas: deltas.map(({ r, c, delta }) => ({ r, c, delta })),
    };
  }

  function applyDeltaScriptToGrid(grid, script, decimals) {
    const out = cloneGrid(grid);
    let applied = 0;
    for (const d of (script && script.cell_deltas) || []) {
      if (out[d.r] && out[d.r][d.c] !== undefined) {
        out[d.r][d.c] = roundVal(Number(out[d.r][d.c]) + Number(d.delta), decimals);
        applied++;
      }
    }
    return { grid: out, applied };
  }

  // =========================================================================
  // 5. ZF 5HP19 / 6HP / 8HP TCU SHIFT-MAP & TORQUE-LIMIT VISUALIZER (xHP)
  // =========================================================================

  const TCU_PRESETS = Object.freeze({
    zf_5hp19: {
      id: "zf_5hp19",
      label: "ZF 5HP19 (2005 Z4 E85 2.5i — EGS 0x18)",
      maxSafeTorqueNm: 325,
      safeMaxRpm: 6500,
      throttleAxis: [10, 25, 50, 75, 100],
      upshiftCurves: [
        { gear: "1 → 2", rpm: [2100, 2700, 3800, 5100, 6200] },
        { gear: "2 → 3", rpm: [2000, 2600, 3700, 5000, 6300] },
        { gear: "3 → 4", rpm: [1950, 2500, 3600, 4900, 6350] },
        { gear: "4 → 5", rpm: [1900, 2400, 3500, 4800, 6400] },
      ],
      gearTorqueLimitsNm: [
        { gear: "1st", stockNm: 300, editedNm: 310 },
        { gear: "2nd", stockNm: 310, editedNm: 320 },
        { gear: "3rd", stockNm: 325, editedNm: 325 },
        { gear: "4th", stockNm: 325, editedNm: 325 },
        { gear: "5th", stockNm: 310, editedNm: 315 },
      ],
    },
    zf_6hp19: {
      id: "zf_6hp19",
      label: "ZF 6HP19 / 6HP21 (E90/E60 N52/N54)",
      maxSafeTorqueNm: 450,
      safeMaxRpm: 7000,
      throttleAxis: [10, 25, 50, 75, 100],
      upshiftCurves: [
        { gear: "1 → 2", rpm: [2000, 2600, 3900, 5300, 6500] },
        { gear: "2 → 3", rpm: [1950, 2550, 3800, 5200, 6600] },
        { gear: "3 → 4", rpm: [1900, 2500, 3700, 5100, 6700] },
        { gear: "4 → 5", rpm: [1850, 2450, 3600, 5000, 6750] },
      ],
      gearTorqueLimitsNm: [
        { gear: "1st", stockNm: 380, editedNm: 420 },
        { gear: "2nd", stockNm: 400, editedNm: 440 },
        { gear: "3rd", stockNm: 420, editedNm: 450 },
        { gear: "4th", stockNm: 420, editedNm: 450 },
        { gear: "5th", stockNm: 400, editedNm: 440 },
        { gear: "6th", stockNm: 380, editedNm: 420 },
      ],
    },
    zf_8hp: {
      id: "zf_8hp",
      label: "ZF 8HP45 / 8HP50 / 8HP70 (F/G-Series)",
      maxSafeTorqueNm: 650,
      safeMaxRpm: 7200,
      throttleAxis: [10, 25, 50, 75, 100],
      upshiftCurves: [
        { gear: "1 → 2", rpm: [1800, 2500, 3800, 5400, 6800] },
        { gear: "2 → 3", rpm: [1800, 2450, 3750, 5350, 6900] },
        { gear: "3 → 4", rpm: [1750, 2400, 3700, 5300, 7000] },
        { gear: "4 → 5", rpm: [1750, 2350, 3650, 5250, 7000] },
      ],
      gearTorqueLimitsNm: [
        { gear: "1st", stockNm: 450, editedNm: 550 },
        { gear: "2nd", stockNm: 500, editedNm: 600 },
        { gear: "3rd", stockNm: 550, editedNm: 650 },
        { gear: "4th", stockNm: 550, editedNm: 650 },
        { gear: "5th", stockNm: 550, editedNm: 640 },
        { gear: "6th", stockNm: 520, editedNm: 620 },
      ],
    },
  });

  function evaluateTcuPlan(presetId, shiftBumpRpm, torqueScalePct) {
    const preset = TCU_PRESETS[presetId] || TCU_PRESETS.zf_5hp19;
    const bump = Number(shiftBumpRpm) || 0;
    const scale = 1 + (Number(torqueScalePct) || 0) / 100;
    const warnings = [];

    const curves = preset.upshiftCurves.map((c) => ({
      gear: c.gear,
      rpm: c.rpm.map((r) => {
        const next = Math.round(r + bump);
        if (next > preset.safeMaxRpm) {
          warnings.push(`${c.gear} upshift (${next} RPM) exceeds ${preset.id.toUpperCase()} safe ceiling (${preset.safeMaxRpm} RPM).`);
        }
        return next;
      }),
    }));

    const torqueRows = preset.gearTorqueLimitsNm.map((row) => {
      const scaledNm = Math.round(row.editedNm * scale);
      const overLimit = scaledNm > preset.maxSafeTorqueNm;
      if (overLimit) {
        warnings.push(`${row.gear} torque limit (${scaledNm} Nm) exceeds ${preset.id.toUpperCase()} mechanical rating (${preset.maxSafeTorqueNm} Nm).`);
      }
      return { gear: row.gear, stockNm: row.stockNm, targetNm: scaledNm, overLimit };
    });

    return {
      preset,
      curves,
      torqueRows,
      warnings: Array.from(new Set(warnings)),
    };
  }

  // =========================================================================
  // 6. ASAP2 (.a2l) / DAMOS MAP-PACK PARSER (WinOLS)
  // =========================================================================

  function parseA2lText(text) {
    const src = String(text || "");
    const characteristics = [];
    const axisPts = [];
    const compuMethods = [];

    const extractBlocks = (tag) => {
      const re = new RegExp(`/begin\\s+${tag}\\b([\\s\\S]*?)/end\\s+${tag}\\b`, "gi");
      const out = [];
      let m;
      while ((m = re.exec(src)) !== null) out.push(m[1]);
      return out;
    };

    for (const body of extractBlocks("COMPU_METHOD")) {
      const nameM = body.match(/^\s*([A-Za-z0-9_.-]+)\s+"([^"]*)"\s+(\S+)\s+"([^"]*)"\s+"([^"]*)"/);
      if (nameM) {
        compuMethods.push({
          name: nameM[1],
          description: nameM[2],
          conversionType: nameM[3],
          format: nameM[4],
          units: nameM[5],
        });
      }
    }

    for (const body of extractBlocks("AXIS_PTS")) {
      const m = body.match(/^\s*([A-Za-z0-9_.-]+)\s+"([^"]*)"\s+(0x[0-9a-fA-F]+|\d+)/);
      if (m) {
        const maxAxisM = body.match(/\b(\d+)\s+[-0-9.eE+]+\s+[-0-9.eE+]+\s*$/m);
        axisPts.push({
          name: m[1],
          description: m[2],
          address: m[3],
          points: maxAxisM ? Number(maxAxisM[1]) : null,
        });
      }
    }

    for (const body of extractBlocks("CHARACTERISTIC")) {
      const m = body.match(
        /^\s*([A-Za-z0-9_.-]+)\s+"([^"]*)"\s+(VALUE|CURVE|MAP|CUBOID|VAL_BLK|ASCII)\s+(0x[0-9a-fA-F]+|\d+)\s+(\S+)\s+([-0-9.eE+]+)\s+(\S+)/
      );
      if (m) {
        characteristics.push({
          name: m[1],
          description: m[2],
          type: m[3],
          address: m[4],
          deposit: m[5],
          compuMethod: m[7],
        });
      }
    }

    return {
      characteristics,
      axisPts,
      compuMethods,
      totalEntries: characteristics.length + axisPts.length + compuMethods.length,
    };
  }

  function buildDemoMs45A2lText() {
    return [
      '/begin MODULE MS45_0_4560BN00 "Siemens MS45.0 2005 E85 Z4 2.5i Demo A2L"',
      '  /begin COMPU_METHOD CM_IGN_DEG "Ignition angle deg BTDC" RAT_FUNC "%4.2" "deg"',
      '    COEFFS 0 1 0 0 0 1',
      '  /end COMPU_METHOD',
      '  /begin COMPU_METHOD CM_RPM "Engine speed RPM" RAT_FUNC "%5.0" "RPM"',
      '  /end COMPU_METHOD',
      '  /begin AXIS_PTS AX_RPM_12 "RPM Axis 12-pt" 0x041200 NO_INPUT_QUANTITY RL_U16 0 CM_RPM 12 0 7000',
      '  /end AXIS_PTS',
      '  /begin CHARACTERISTIC ip_igab_pl "Part-Load Base Ignition Map" MAP 0x042800 RL_MAP_S8 0 CM_IGN_DEG -10 50',
      '  /end CHARACTERISTIC',
      '  /begin CHARACTERISTIC ip_igab_fl "Full-Load WOT Ignition Map" MAP 0x042A40 RL_MAP_S8 0 CM_IGN_DEG -10 45',
      '  /end CHARACTERISTIC',
      '  /begin CHARACTERISTIC c_n_max_auto "Rev Limiter (Automatic 5HP19)" VALUE 0x040A12 RL_U16 0 CM_RPM 0 7500',
      '  /end CHARACTERISTIC',
      '/end MODULE',
    ].join("\n");
  }

  return {
    cloneGrid,
    interpolateSelection,
    smoothSelection,
    applyBulkMath,
    createUndoStack,
    gridToTsv,
    pasteTsvIntoGrid,
    buildDemoMs45IgnitionTable,
    parseCsvRows,
    traceLogOntoMap,
    buildDemoHitTraceCsv,
    buildDefaultGaugeConfigs,
    evaluateGaugeAlerts,
    createTuneProject,
    commitRevision,
    diffRevisions,
    exportDeltaScript,
    applyDeltaScriptToGrid,
    TCU_PRESETS,
    evaluateTcuPlan,
    parseA2lText,
    buildDemoMs45A2lText,
  };
});
