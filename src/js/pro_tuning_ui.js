/* eslint-env browser */
/**
 * BeeEmUu Pro Tuning Tab UI (`#view-pro`) — Milestone 9 Pro-Tier Suite.
 *
 * 100% CSP-safe (no inline handlers, no eval/new Function).
 * Wires all 6 Pro-Tier tools under the left-sidebar "Pro Tuning" view:
 *   1. Pro 2D/3D Table Editor (multi-cell select, 1D/2D interpolate, 3D smooth, bulk math, 50-step undo/redo, Excel TSV)
 *   2. Log-to-Map Hit Tracing & Trim/Knock Overlay
 *   3. Configurable Live Gauge Dashboard & Visual/Audible Alerts
 *   4. Versioned Tune Projects, Revision Diffs & Reusable Delta Scripts
 *   5. ZF 5HP19 / 6HP / 8HP TCU Shift-Map & Torque-Limit Visualizer
 *   6. ASAP2 (.a2l) / DAMOS Map-Pack Importer
 */
(function (root, factory) {
  if (typeof module !== "undefined" && module.exports) {
    module.exports = factory(require("./pro_tuning_core.js"));
  } else {
    root.BeeEmUuProTuningUi = factory(root.BeeEmUuProTuningCore);
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function (core) {
  "use strict";

  function escapeHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function renderGaugeDialSvg(g) {
    const min = Number(g.min);
    const max = Number(g.max);
    const pct = Math.max(0, Math.min(1, (Number(g.value) - min) / (max - min || 1)));
    const angle = -135 + pct * 270;
    const rad = ((angle - 90) * Math.PI) / 180;
    const x2 = 50 + 34 * Math.cos(rad);
    const y2 = 54 + 34 * Math.sin(rad);
    const stroke =
      g.level === "critical" ? "#ef4444" : g.level === "warn" ? "#f59e0b" : "#38bdf8";
    return (
      `<svg viewBox="0 0 100 84" width="128" height="106" role="img" aria-label="${escapeHtml(g.label)}">` +
      `<path d="M 18 72 A 38 38 0 1 1 82 72" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="7" stroke-linecap="round"/>` +
      `<line x1="50" y1="54" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${stroke}" stroke-width="3" stroke-linecap="round"/>` +
      `<circle cx="50" cy="54" r="4" fill="${stroke}"/>` +
      `<text x="50" y="72" text-anchor="middle" fill="currentColor" font-size="13" font-weight="700">${escapeHtml(g.value)}</text>` +
      `<text x="50" y="82" text-anchor="middle" fill="currentColor" opacity="0.7" font-size="8">${escapeHtml(g.unit)}</text>` +
      `</svg>`
    );
  }

  function renderTcuShiftCurvesSvg(plan) {
    const W = 540;
    const H = 220;
    const padL = 52;
    const padR = 16;
    const padT = 16;
    const padB = 34;
    const maxRpm = Math.max(7000, plan.preset.safeMaxRpm + 500);
    const colors = ["#38bdf8", "#34d399", "#fbbf24", "#f472b6"];
    const xFor = (tps) => padL + (tps / 100) * (W - padL - padR);
    const yFor = (rpm) => H - padB - (Math.min(maxRpm, rpm) / maxRpm) * (H - padT - padB);

    const ceilY = yFor(plan.preset.safeMaxRpm).toFixed(1);
    const polylines = plan.curves
      .map((c, idx) => {
        const pts = c.rpm
          .map((r, i) => `${xFor(plan.preset.throttleAxis[i]).toFixed(1)},${yFor(r).toFixed(1)}`)
          .join(" ");
        const col = colors[idx % colors.length];
        const lastX = xFor(100).toFixed(1);
        const lastY = yFor(c.rpm[c.rpm.length - 1]).toFixed(1);
        return (
          `<polyline fill="none" stroke="${col}" stroke-width="2.5" points="${pts}"/>` +
          `<text x="${Number(lastX) - 34}" y="${Number(lastY) - 5}" fill="${col}" font-size="10" font-weight="600">${escapeHtml(c.gear)}</text>`
        );
      })
      .join("");

    return (
      `<svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:560px;height:auto;background:rgba(0,0,0,0.2);border-radius:6px">` +
      `<line x1="${padL}" y1="${ceilY}" x2="${W - padR}" y2="${ceilY}" stroke="#ef4444" stroke-dasharray="4 3" stroke-width="1.2"/>` +
      `<text x="${padL + 6}" y="${Number(ceilY) - 4}" fill="#ef4444" font-size="10">Safe Max ${plan.preset.safeMaxRpm} RPM</text>` +
      `<line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="rgba(255,255,255,0.35)"/>` +
      `<line x1="${padL}" y1="${padT}" x2="${padL}" y2="${H - padB}" stroke="rgba(255,255,255,0.35)"/>` +
      polylines +
      `<text x="${W / 2}" y="${H - 8}" text-anchor="middle" fill="currentColor" font-size="11">Throttle Position (%)</text>` +
      `<text x="14" y="${H / 2}" text-anchor="middle" fill="currentColor" font-size="11" transform="rotate(-90 14 ${H / 2})">Shift RPM</text>` +
      `</svg>`
    );
  }

  function playAlertBeep() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = 880;
      gain.gain.value = 0.08;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.14);
    } catch (_e) {
      // Audio blocked or unsupported
    }
  }

  function initProTuningUi() {
    if (typeof document === "undefined" || !core) return;
    const rootEl = document.getElementById("view-pro");
    if (!rootEl) return;

    // --- State ---
    let table = core.buildDemoMs45IgnitionTable();
    let undoStack = core.createUndoStack(table.grid, 50);
    let sel = { r0: 2, c0: 3, r1: 4, c1: 6 };
    let hitTrace = null;
    let project = core.createTuneProject("2005 Z4 2.5i MS45.0 Project", table.osid, table.name, table.grid);
    let gauges = core.buildDefaultGaugeConfigs("z4_na");
    let simTimer = null;

    // --- 1. PRO 2D/3D TABLE EDITOR ---
    const gridHost = document.getElementById("pro-table-grid-host");
    const tableStatus = document.getElementById("pro-table-status");

    function renderTable() {
      if (!gridHost) return;
      const grid = undoStack.current;
      const rMin = Math.min(sel.r0, sel.r1);
      const rMax = Math.max(sel.r0, sel.r1);
      const cMin = Math.min(sel.c0, sel.c1);
      const cMax = Math.max(sel.c0, sel.c1);

      let html = `<table class="maps-grid"><thead><tr><th>Load \\ RPM</th>`;
      for (const rpm of table.rpmAxis) html += `<th>${escapeHtml(rpm)}</th>`;
      html += `</tr></thead><tbody>`;

      for (let r = 0; r < grid.length; r++) {
        html += `<tr><th>${escapeHtml(table.loadAxis[r])}</th>`;
        for (let c = 0; c < grid[r].length; c++) {
          const isSel = r >= rMin && r <= rMax && c >= cMin && c <= cMax;
          const traceCell = hitTrace && hitTrace.cells[r] && hitTrace.cells[r][c];
          let bg = "";
          let extra = "";
          if (traceCell && traceCell.hits > 0) {
            if (traceCell.maxKnock >= 2.0) bg = "background:rgba(239,68,68,0.35);";
            else if (Math.abs(traceCell.avgTrim || 0) >= 8.0) bg = "background:rgba(245,158,11,0.32);";
            else bg = "background:rgba(56,189,248,0.22);";
            extra = `<div style="font-size:10px;opacity:0.85">×${traceCell.hits}${traceCell.maxKnock >= 1 ? ` KR:${traceCell.maxKnock}°` : ""}</div>`;
          }
          html += `<td data-r="${r}" data-c="${c}" class="${isSel ? "cell-selected" : ""}" style="cursor:pointer;text-align:center;${bg}"><strong>${escapeHtml(grid[r][c])}</strong>${extra}</td>`;
        }
        html += `</tr>`;
      }
      html += `</tbody></table>`;
      gridHost.innerHTML = html;

      gridHost.querySelectorAll("td[data-r]").forEach((td) => {
        td.addEventListener("click", (ev) => {
          const r = Number(td.dataset.r);
          const c = Number(td.dataset.c);
          if (ev.shiftKey) {
            sel = { r0: sel.r0, c0: sel.c0, r1: r, c1: c };
          } else {
            sel = { r0: r, c0: c, r1: r, c1: c };
          }
          renderTable();
        });
      });

      if (tableStatus) {
        tableStatus.textContent =
          `${table.name} | Selected: R${rMin}..R${rMax}, C${cMin}..C${cMax} | Undo depth: ${undoStack.depth}/50` +
          (hitTrace ? ` | Hit-Trace Overlay Active (${hitTrace.totalHits} samples)` : "");
      }
      const undoBtn = document.getElementById("pro-undo-btn");
      const redoBtn = document.getElementById("pro-redo-btn");
      if (undoBtn) undoBtn.disabled = !undoStack.canUndo;
      if (redoBtn) redoBtn.disabled = !undoStack.canRedo;
    }

    document.getElementById("pro-interp-btn")?.addEventListener("click", () => {
      undoStack.push(core.interpolateSelection(undoStack.current, sel.r0, sel.c0, sel.r1, sel.c1, 1));
      renderTable();
    });
    document.getElementById("pro-smooth-btn")?.addEventListener("click", () => {
      undoStack.push(core.smoothSelection(undoStack.current, sel.r0, sel.c0, sel.r1, sel.c1, 0.5, 1));
      renderTable();
    });
    document.getElementById("pro-math-apply-btn")?.addEventListener("click", () => {
      const op = (document.getElementById("pro-math-op") || {}).value || "add";
      const val = Number((document.getElementById("pro-math-val") || {}).value);
      undoStack.push(core.applyBulkMath(undoStack.current, sel.r0, sel.c0, sel.r1, sel.c1, op, val, 1));
      renderTable();
    });
    document.getElementById("pro-undo-btn")?.addEventListener("click", () => {
      undoStack.undo();
      renderTable();
    });
    document.getElementById("pro-redo-btn")?.addEventListener("click", () => {
      undoStack.redo();
      renderTable();
    });
    document.getElementById("pro-copy-tsv-btn")?.addEventListener("click", () => {
      const tsv = core.gridToTsv(undoStack.current, sel.r0, sel.c0, sel.r1, sel.c1);
      const box = document.getElementById("pro-tsv-box");
      if (box) box.value = tsv;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(tsv).catch(() => {});
      }
    });
    document.getElementById("pro-paste-tsv-btn")?.addEventListener("click", () => {
      const box = document.getElementById("pro-tsv-box");
      const res = core.pasteTsvIntoGrid(
        undoStack.current,
        Math.min(sel.r0, sel.r1),
        Math.min(sel.c0, sel.c1),
        box ? box.value : "",
        1
      );
      if (res.updated > 0) {
        undoStack.push(res.grid);
        renderTable();
      }
    });

    // --- 2. LOG-TO-MAP HIT TRACING ---
    const traceCsvEl = document.getElementById("pro-trace-csv");
    const traceSummaryEl = document.getElementById("pro-trace-summary");
    document.getElementById("pro-trace-demo-btn")?.addEventListener("click", () => {
      if (traceCsvEl) traceCsvEl.value = core.buildDemoHitTraceCsv();
      const rows = core.parseCsvRows(traceCsvEl ? traceCsvEl.value : "");
      hitTrace = core.traceLogOntoMap(rows, table.rpmAxis, table.loadAxis);
      renderTable();
      if (traceSummaryEl) {
        traceSummaryEl.hidden = false;
        traceSummaryEl.innerHTML =
          `<p><strong>Traced ${hitTrace.totalHits} samples onto 2D Map above.</strong> Red = knock ≥ 2.0°, Amber = |trim| ≥ 8%, Blue = clean hits.</p>` +
          (hitTrace.suggestions.length
            ? `<ul>${hitTrace.suggestions.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}</ul>`
            : `<p class="muted">No trim/knock warnings flagged.</p>`);
      }
    });
    document.getElementById("pro-trace-run-btn")?.addEventListener("click", () => {
      const rows = core.parseCsvRows(traceCsvEl ? traceCsvEl.value : "");
      hitTrace = core.traceLogOntoMap(rows, table.rpmAxis, table.loadAxis);
      renderTable();
      if (traceSummaryEl) {
        traceSummaryEl.hidden = false;
        traceSummaryEl.innerHTML =
          `<p><strong>Traced ${hitTrace.totalHits} samples onto 2D Map above.</strong></p>` +
          (hitTrace.suggestions.length
            ? `<ul>${hitTrace.suggestions.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}</ul>`
            : `<p class="muted">No trim/knock warnings flagged.</p>`);
      }
    });
    document.getElementById("pro-trace-clear-btn")?.addEventListener("click", () => {
      hitTrace = null;
      renderTable();
      if (traceSummaryEl) traceSummaryEl.hidden = true;
    });

    // --- 3. CONFIGURABLE LIVE GAUGE DASHBOARD & ALERTS ---
    const gaugeGridEl = document.getElementById("pro-gauge-grid");
    const gaugeAlertEl = document.getElementById("pro-gauge-alerts");
    function renderGauges() {
      const evalRes = core.evaluateGaugeAlerts(gauges);
      if (gaugeGridEl) {
        gaugeGridEl.innerHTML = evalRes.statuses
          .map(
            (g) =>
              `<div style="padding:8px;border:1px solid ${g.level === "critical" ? "#ef4444" : g.level === "warn" ? "#f59e0b" : "rgba(255,255,255,0.14)"};border-radius:8px;text-align:center">` +
              `<div style="font-weight:600;font-size:12px">${escapeHtml(g.label)}</div>` +
              renderGaugeDialSvg(g) +
              `<div class="muted" style="font-size:11px">Warn ≥ ${g.warn} | Crit ≥ ${g.crit}</div>` +
              `</div>`
          )
          .join("");
      }
      if (gaugeAlertEl) {
        if (evalRes.alerts.length) {
          gaugeAlertEl.hidden = false;
          gaugeAlertEl.innerHTML = evalRes.alerts
            .map((a) => `<div><strong>${escapeHtml(a.message)}</strong></div>`)
            .join("");
          const soundOn = document.getElementById("pro-gauge-sound")?.checked;
          if (soundOn && evalRes.hasCritical) playAlertBeep();
        } else {
          gaugeAlertEl.hidden = true;
        }
      }
    }

    document.getElementById("pro-gauge-preset")?.addEventListener("change", (ev) => {
      gauges = core.buildDefaultGaugeConfigs(ev.target.value);
      renderGauges();
    });
    document.getElementById("pro-gauge-sim-btn")?.addEventListener("click", (ev) => {
      if (simTimer) {
        clearInterval(simTimer);
        simTimer = null;
        ev.target.textContent = "Simulate Live Pull";
        return;
      }
      ev.target.textContent = "Stop Simulation";
      let step = 0;
      simTimer = setInterval(() => {
        step = (step + 1) % 24;
        const loadFactor = Math.sin((step / 23) * Math.PI);
        gauges = gauges.map((g) => {
          const span = g.max - g.min;
          const next = Math.round((g.min + span * (0.25 + 0.68 * loadFactor)) * 10) / 10;
          return { ...g, value: next };
        });
        renderGauges();
      }, 350);
    });

    // --- 4. VERSIONED TUNE PROJECTS & DELTA SCRIPTS ---
    const revListEl = document.getElementById("pro-rev-list");
    const revOutEl = document.getElementById("pro-rev-output");
    function renderRevisions() {
      if (!revListEl) return;
      revListEl.innerHTML = project.revisions
        .map(
          (r) =>
            `<tr><td><code>${escapeHtml(r.id)}</code></td><td><strong>${escapeHtml(r.label)}</strong></td><td>${escapeHtml(r.comment)}</td><td>${escapeHtml(r.timestamp.slice(0, 19).replace("T", " "))}</td></tr>`
        )
        .join("");
    }
    document.getElementById("pro-rev-commit-btn")?.addEventListener("click", () => {
      const lbl = (document.getElementById("pro-rev-label") || {}).value || `v${project.revisions.length}`;
      const cmt = (document.getElementById("pro-rev-comment") || {}).value || "Table adjustment";
      core.commitRevision(project, lbl, cmt, undoStack.current);
      renderRevisions();
    });
    document.getElementById("pro-rev-diff-btn")?.addEventListener("click", () => {
      const fromRev = project.revisions[0];
      const toRev = project.revisions[project.revisions.length - 1];
      const script = core.exportDeltaScript(project, fromRev.id, toRev.id);
      if (revOutEl) {
        revOutEl.hidden = false;
        revOutEl.innerHTML =
          `<p><strong>Diff (${escapeHtml(fromRev.label)} → ${escapeHtml(toRev.label)}):</strong> ${script.changed_cells} cells changed.</p>` +
          `<pre style="max-height:160px;overflow:auto;font-size:11px">${escapeHtml(JSON.stringify(script, null, 2))}</pre>`;
      }
    });

    // --- 5. ZF TCU SHIFT-MAP & TORQUE-LIMIT VISUALIZER ---
    const tcuHost = document.getElementById("pro-tcu-details");
    function renderTcu() {
      const presetId = (document.getElementById("pro-tcu-preset") || {}).value || "zf_5hp19";
      const bump = Number((document.getElementById("pro-tcu-bump") || {}).value || 0);
      const tqPct = Number((document.getElementById("pro-tcu-tq-pct") || {}).value || 0);
      const plan = core.evaluateTcuPlan(presetId, bump, tqPct);
      if (!tcuHost) return;
      const tqRows = plan.torqueRows
        .map(
          (r) =>
            `<tr><td>${escapeHtml(r.gear)}</td><td>${r.stockNm} Nm</td><td><strong>${r.targetNm} Nm</strong></td><td>${r.overLimit ? "OVER LIMIT" : "OK"}</td></tr>`
        )
        .join("");
      const warnHtml = plan.warnings.length
        ? `<ul>${plan.warnings.map((w) => `<li><strong>Warning:</strong> ${escapeHtml(w)}</li>`).join("")}</ul>`
        : `<p class="muted">All shift RPMs and per-gear torque limits within ${escapeHtml(plan.preset.label)} mechanical ratings.</p>`;
      tcuHost.innerHTML =
        renderTcuShiftCurvesSvg(plan) +
        `<table class="data-table" style="margin-top:8px"><thead><tr><th>Gear</th><th>Stock Limit</th><th>Target Limit</th><th>Status</th></tr></thead><tbody>${tqRows}</tbody></table>` +
        warnHtml;
    }
    document.getElementById("pro-tcu-preset")?.addEventListener("change", renderTcu);
    document.getElementById("pro-tcu-bump")?.addEventListener("input", renderTcu);
    document.getElementById("pro-tcu-tq-pct")?.addEventListener("input", renderTcu);

    // --- 6. ASAP2 (.a2l) / DAMOS MAP-PACK IMPORTER ---
    const a2lTextEl = document.getElementById("pro-a2l-text");
    const a2lOutEl = document.getElementById("pro-a2l-output");
    function parseAndRenderA2l() {
      const parsed = core.parseA2lText(a2lTextEl ? a2lTextEl.value : "");
      if (!a2lOutEl) return;
      a2lOutEl.hidden = false;
      const rows = parsed.characteristics
        .map(
          (c) =>
            `<tr><td><code>${escapeHtml(c.name)}</code></td><td>${escapeHtml(c.type)}</td><td><code>${escapeHtml(c.address)}</code></td><td>${escapeHtml(c.description)}</td><td><code>${escapeHtml(c.compuMethod)}</code></td></tr>`
        )
        .join("");
      a2lOutEl.innerHTML =
        `<p><strong>Parsed ${parsed.characteristics.length} Characteristics, ${parsed.axisPts.length} Axes, ${parsed.compuMethods.length} Compu Methods.</strong></p>` +
        `<table class="data-table"><thead><tr><th>Name</th><th>Type</th><th>Address</th><th>Description</th><th>Conversion</th></tr></thead><tbody>${rows}</tbody></table>`;
    }
    document.getElementById("pro-a2l-demo-btn")?.addEventListener("click", () => {
      if (a2lTextEl) a2lTextEl.value = core.buildDemoMs45A2lText();
      parseAndRenderA2l();
    });
    document.getElementById("pro-a2l-parse-btn")?.addEventListener("click", parseAndRenderA2l);

    // Initial render
    renderTable();
    renderGauges();
    renderRevisions();
    renderTcu();
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", initProTuningUi);
    } else {
      initProTuningUi();
    }
  }

  return {
    renderGaugeDialSvg,
    renderTcuShiftCurvesSvg,
    initProTuningUi,
  };
});
