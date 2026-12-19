"use strict";

/*
 * ISTA+ Parity UI wiring (100% CSP-safe — zero eval, new Function, or inline handlers).
 * Connects IstaParityCore to:
 *   - Persistent top-bar KL30 / KL15 terminal voltage & bus health pill
 *   - #view-ista (ISTA+ Workshop sidebar tab):
 *       1. Interactive E85 Bus Topology Tree & Pre/Post Fault-Clear Diff
 *       2. Offline E85 Z4 / M54 / ZF 5HP19 Workshop Reference (AZD/SBT/Fuses/PIB/ABL)
 *       3. E85 Body-Module Coding Studio (.TRC/.MAN editor & BMW VO/FA decoder)
 */

(function () {
  function getCore() {
    return typeof window !== "undefined" ? window.IstaParityCore : null;
  }

  function $(id) {
    return document.getElementById(id);
  }

  function invokeTauri(cmd, args) {
    if (window.__TAURI__ && window.__TAURI__.core && typeof window.__TAURI__.core.invoke === "function") {
      return window.__TAURI__.core.invoke(cmd, args || {});
    }
    return Promise.reject(new Error("Tauri IPC unavailable in offline preview"));
  }

  function switchToView(viewName) {
    const btn = document.querySelector(`.tab[data-view="${viewName}"]`);
    if (btn) btn.click();
  }

  // =========================================================================
  // 1. Top-Bar KL30 / KL15 Voltage & Bus Health Pill
  // =========================================================================
  function initTerminalPill(core) {
    const pill = $("ista-kl-pill");
    const presetSel = $("ista-kl-preset");
    const refreshBtn = $("ista-kl-refresh");
    if (!pill) return;

    const presets = {
      sim_ign: { kl30: 12.6, kl15: true, bus: "Sim K-Line" },
      sim_run: { kl30: 14.1, kl15: true, bus: "Sim Running" },
      sim_warn: { kl30: 12.1, kl15: true, bus: "Sim Caution" },
      sim_low: { kl30: 11.4, kl15: true, bus: "Sim Low Batt" },
      sim_off: { kl30: 12.5, kl15: false, bus: "KL15 OFF" },
    };

    function renderPill(kl30, kl15, bus) {
      const st = core.evaluateTerminalStatus(kl30, kl15, bus);
      const bgMap = {
        ok: "#14532d",
        warn: "#713f12",
        crit: "#7f1d1d",
        unknown: "#334155",
      };
      const borderMap = {
        ok: "#22c55e",
        warn: "#f59e0b",
        crit: "#ef4444",
        unknown: "#94a3b8",
      };
      pill.style.background = bgMap[st.severity] || bgMap.unknown;
      pill.style.borderColor = borderMap[st.severity] || borderMap.unknown;
      pill.style.color = "#f8fafc";
      const vStr = st.kl30Volts != null ? `${st.kl30Volts.toFixed(1)}V` : "--.-V";
      const kl15Str = st.kl15On ? "KL15 ON" : "KL15 OFF";
      pill.textContent = `KL30 ${vStr} · ${kl15Str} · ${st.badgeText}`;
      pill.title = `${st.busLabel} — ${st.advice}`;
    }

    renderPill(12.6, true, "Sim K-Line");

    if (presetSel) {
      presetSel.addEventListener("change", () => {
        const p = presets[presetSel.value] || presets.sim_ign;
        renderPill(p.kl30, p.kl15, p.bus);
      });
    }

    if (refreshBtn) {
      refreshBtn.addEventListener("click", () => {
        invokeTauri("pre_flash_safety_check", { min_voltage: 12.5 })
          .then(res => {
            const v = res && typeof res.battery_voltage === "number" ? res.battery_voltage : 12.6;
            renderPill(v, true, "Live K+DCAN");
          })
          .catch(() => {
            const key = presetSel ? presetSel.value : "sim_ign";
            const p = presets[key] || presets.sim_ign;
            renderPill(p.kl30, p.kl15, p.bus);
          });
      });
    }
  }

  // =========================================================================
  // 2. Interactive E85 Bus Topology Tree & Fault-Clear Diff
  // =========================================================================
  function initTopologyPanel(core) {
    const svgHost = $("ista-topo-svg");
    const liveBar = $("ista-topo-live-bar");
    const inspector = $("ista-topo-inspector");
    const diffHost = $("ista-topo-diff");
    const btnLoad = $("ista-topo-load-demo");
    const btnSnap = $("ista-topo-save-pre");
    const btnClear = $("ista-topo-clear-sim");
    if (!svgHost || !inspector) return;

    let currentState = core.buildDemoE85TopologyState();
    let preClearSnapshot = null;
    let selectedId = "DME";

    function renderInspector() {
      const node = (currentState.nodes || []).find(n => n.id === selectedId);
      if (!node) {
        inspector.innerHTML = `<p class="muted">Click any ECU box in the topology tree to inspect faults and jump to actions.</p>`;
        return;
      }
      const dtcHtml = (node.dtcs && node.dtcs.length)
        ? `<ul style="margin:6px 0;padding-left:18px;">${node.dtcs.map(d =>
            `<li><code>${core.escapeHtml(d.code)}</code> [${core.escapeHtml(d.severity)}] — ${core.escapeHtml(d.text)}</li>`
          ).join("")}</ul>`
        : `<p class="muted" style="margin:6px 0;">No fault codes stored in ${core.escapeHtml(node.id)}.</p>`;

      inspector.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <div>
            <strong>${core.escapeHtml(node.id)} (${core.escapeHtml(node.addr)}) — ${core.escapeHtml(node.name)}</strong>
            <div class="muted">${core.escapeHtml(node.bus)} · ${core.escapeHtml(node.desc)}${node.ident ? ` · <code>${core.escapeHtml(node.ident)}</code>` : ""}</div>
          </div>
          <div style="display:flex;gap:6px;">
            <button type="button" class="btn btn-small" id="ista-jump-service">Open Service Functions</button>
            <button type="button" class="btn btn-small" id="ista-jump-diag">Open Diagnostics</button>
          </div>
        </div>
        ${dtcHtml}
      `;
      const svcBtn = $("ista-jump-service");
      const diagBtn = $("ista-jump-diag");
      if (svcBtn) svcBtn.addEventListener("click", () => switchToView("service"));
      if (diagBtn) diagBtn.addEventListener("click", () => switchToView("diagnostics"));
    }

    function renderLiveBar() {
      if (!liveBar) return;
      if (!currentState.isLive) {
        liveBar.innerHTML = `<span style="display:inline-block;padding:1px 6px;border-radius:4px;background:#334155;color:#e2e8f0;font-weight:600;margin-right:6px;">DEMO</span>Showing simulated 2005 Z4 state — run <strong>Vehicle Test</strong> or <strong>Card 5 DS2 Scan</strong> to populate live car data.`;
        return;
      }
      const ls = currentState.liveSources || {};
      const parts = [];
      if (ls.klineScanned) parts.push(`K-Line Vehicle Test: ${ls.klineResponding} responding`);
      if (ls.ds2Scanned) parts.push(`DS2 K-Bus: ${ls.ds2Responding}/${ls.ds2Total} responding (${ls.ds2Faults} fault${ls.ds2Faults === 1 ? "" : "s"})`);
      const summary = parts.length ? parts.join(" · ") : "Live ECU fault update received";
      liveBar.innerHTML = `<span style="display:inline-block;padding:1px 6px;border-radius:4px;background:#14532d;color:#dcfce7;border:1px solid #22c55e;font-weight:700;margin-right:6px;">LIVE CAR</span>${core.escapeHtml(summary)}`;
    }

    function renderDiffIfSnapshot() {
      if (!preClearSnapshot || !diffHost) return;
      const diff = core.diffTopologySnapshots(preClearSnapshot, currentState);
      const rowsHtml = diff.rows.map(r => `
        <tr>
          <td><code>${core.escapeHtml(r.id)} (${core.escapeHtml(r.addr)})</code></td>
          <td>${core.escapeHtml(r.beforeStatus)} &rarr; ${core.escapeHtml(r.afterStatus)}</td>
          <td>${r.cleared.map(d => `<code>${core.escapeHtml(d.code)}</code>`).join(", ") || "—"}</td>
          <td>${r.persisted.map(d => `<code>${core.escapeHtml(d.code)}</code>`).join(", ") || "None"}</td>
        </tr>
      `).join("");
      diffHost.innerHTML = `
        <div style="margin-top:8px;">
          <strong>Pre/Post Fault-Clear Diff:</strong> ${diff.clearedCount} fault(s) cleared, ${diff.remainingCount} fault(s) remaining.
          <table class="data-table" style="width:100%;margin-top:6px;border-collapse:collapse;">
            <thead><tr><th>ECU</th><th>Status Change</th><th>Cleared DTCs</th><th>Persistent DTCs</th></tr></thead>
            <tbody>${rowsHtml || '<tr><td colspan="4" class="muted">No status changes since snapshot.</td></tr>'}</tbody>
          </table>
        </div>
      `;
    }

    function renderTree() {
      renderLiveBar();
      svgHost.innerHTML = core.renderTopologyTreeSvg(currentState, selectedId);
      renderInspector();
    }

    svgHost.addEventListener("click", (ev) => {
      const g = ev.target && ev.target.closest ? ev.target.closest(".ista-topo-node") : null;
      if (!g) return;
      const ecuId = g.getAttribute("data-ecu-id");
      if (ecuId) {
        selectedId = ecuId;
        renderTree();
      }
    });

    if (btnLoad) {
      btnLoad.addEventListener("click", () => {
        currentState = core.buildDemoE85TopologyState();
        preClearSnapshot = null;
        selectedId = "DME";
        if (diffHost) diffHost.innerHTML = "";
        renderTree();
      });
    }

    if (btnSnap) {
      btnSnap.addEventListener("click", () => {
        preClearSnapshot = JSON.parse(JSON.stringify(currentState));
        if (diffHost) {
          diffHost.innerHTML = `<p class="muted">Pre-clear topology snapshot saved (${preClearSnapshot.nodes.length} ECUs). Now run Clear All DTCs to see the before/after diff.</p>`;
        }
      });
    }

    if (btnClear) {
      btnClear.addEventListener("click", () => {
        if (!preClearSnapshot) {
          preClearSnapshot = JSON.parse(JSON.stringify(currentState));
        }
        currentState = core.simulateClearAllDtcs(currentState);
        const diff = core.diffTopologySnapshots(preClearSnapshot, currentState);
        renderTree();
        if (diffHost) {
          const rowsHtml = diff.rows.map(r => `
            <tr>
              <td><code>${core.escapeHtml(r.id)} (${core.escapeHtml(r.addr)})</code></td>
              <td>${core.escapeHtml(r.beforeStatus)} &rarr; ${core.escapeHtml(r.afterStatus)}</td>
              <td>${r.cleared.map(d => `<code>${core.escapeHtml(d.code)}</code>`).join(", ") || "—"}</td>
              <td>${r.persisted.map(d => `<code>${core.escapeHtml(d.code)}</code>`).join(", ") || "None"}</td>
            </tr>
          `).join("");
          diffHost.innerHTML = `
            <div style="margin-top:8px;">
              <strong>Pre/Post Fault-Clear Diff:</strong> ${diff.clearedCount} intermittent fault(s) cleared, ${diff.remainingCount} hard/active fault(s) remained.
              <table class="data-table" style="width:100%;margin-top:6px;border-collapse:collapse;">
                <thead><tr><th>ECU</th><th>Status Change</th><th>Cleared DTCs</th><th>Persistent DTCs</th></tr></thead>
                <tbody>${rowsHtml || '<tr><td colspan="4" class="muted">No status changes.</td></tr>'}</tbody>
              </table>
            </div>
          `;
        }
      });
    }

    window.addEventListener("beemuu:vehicle-scan", (ev) => {
      const mods = ev && ev.detail && ev.detail.modules;
      if (!Array.isArray(mods)) return;
      currentState = core.mergeLiveScansIntoTopology(currentState, { vehicleModules: mods });
      renderTree();
      renderDiffIfSnapshot();
    });

    window.addEventListener("beemuu:ds2-scan", (ev) => {
      const entries = ev && ev.detail && ev.detail.entries;
      if (!Array.isArray(entries)) return;
      currentState = core.mergeLiveScansIntoTopology(currentState, { ds2Entries: entries });
      renderTree();
      renderDiffIfSnapshot();
    });

    window.addEventListener("beemuu:fault-read", (ev) => {
      const detail = ev && ev.detail;
      if (!detail || typeof detail.address !== "number") return;
      currentState = core.mergeLiveScansIntoTopology(currentState, {
        faultRead: { address: detail.address, dtcs: detail.dtcs || [], isDs2: false },
      });
      renderTree();
      renderDiffIfSnapshot();
    });

    window.addEventListener("beemuu:ds2-dtcs", (ev) => {
      const detail = ev && ev.detail;
      if (!detail || typeof detail.address !== "number") return;
      currentState = core.mergeLiveScansIntoTopology(currentState, {
        faultRead: { address: detail.address, dtcs: detail.dtcs || [], isDs2: true },
      });
      renderTree();
      renderDiffIfSnapshot();
    });

    renderTree();
  }

  // =========================================================================
  // 3. Offline E85 Z4 / M54 / ZF 5HP19 Workshop Reference
  // =========================================================================
  function initWorkshopRefPanel(core) {
    const catSel = $("ista-ref-cat");
    const searchInput = $("ista-ref-search");
    const out = $("ista-ref-out");
    if (!catSel || !out) return;

    function renderRef() {
      const cat = catSel.value || "torques";
      const q = searchInput ? searchInput.value : "";
      const items = core.searchWorkshopReference(cat, q);

      if (!items.length) {
        out.innerHTML = `<p class="muted">No matching workshop entries for "${core.escapeHtml(q)}".</p>`;
        return;
      }

      if (cat === "testplans") {
        out.innerHTML = items.map(tp => `
          <div style="padding:10px;border:1px solid var(--border,#334155);border-radius:6px;margin-bottom:8px;">
            <strong>${core.escapeHtml(tp.title)}</strong>
            <div class="muted" style="margin:2px 0 6px;">Trigger: ${core.escapeHtml(tp.trigger)}</div>
            <ol style="margin:0;padding-left:20px;">
              ${tp.steps.map(s => `<li style="margin-bottom:3px;">${core.escapeHtml(s.replace(/^\d+\.\s*/, ""))}</li>`).join("")}
            </ol>
          </div>
        `).join("");
        return;
      }

      let headers = [];
      let rowFn = () => "";
      if (cat === "torques") {
        headers = ["Component", "Torque Spec", "System", "Workshop Note"];
        rowFn = i => `<td>${core.escapeHtml(i.component)}</td><td><strong>${core.escapeHtml(i.spec)}</strong></td><td>${core.escapeHtml(i.system)}</td><td>${core.escapeHtml(i.note)}</td>`;
      } else if (cat === "fluids") {
        headers = ["System", "Approved Spec", "Capacity", "Service Note"];
        rowFn = i => `<td><strong>${core.escapeHtml(i.system)}</strong></td><td>${core.escapeHtml(i.spec)}</td><td>${core.escapeHtml(i.capacity)}</td><td>${core.escapeHtml(i.note)}</td>`;
      } else if (cat === "fuses") {
        headers = ["Location", "Rating", "Circuit", "Diagnostic Note"];
        rowFn = i => `<td><code>${core.escapeHtml(i.location)}</code></td><td><strong>${core.escapeHtml(i.rating)}</strong></td><td>${core.escapeHtml(i.circuit)}</td><td>${core.escapeHtml(i.note)}</td>`;
      } else if (cat === "pinouts") {
        headers = ["Connector", "Pin Assignments", "Notes"];
        rowFn = i => `<td><strong>${core.escapeHtml(i.connector)}</strong></td><td>${core.escapeHtml(i.pins)}</td><td>${core.escapeHtml(i.note)}</td>`;
      }

      out.innerHTML = `
        <table class="data-table" style="width:100%;border-collapse:collapse;">
          <thead><tr>${headers.map(h => `<th style="text-align:left;padding:6px;">${h}</th>`).join("")}</tr></thead>
          <tbody>${items.map(i => `<tr style="border-top:1px solid var(--border,#334155);">${rowFn(i)}</tr>`).join("")}</tbody>
        </table>
      `;
    }

    catSel.addEventListener("change", renderRef);
    if (searchInput) searchInput.addEventListener("input", renderRef);
    renderRef();
  }

  // =========================================================================
  // 4. E85 Body-Module Coding Studio (.TRC/.MAN & VO/FA Decoder)
  // =========================================================================
  function initCodingStudio(core) {
    const trcTable = $("ista-trc-table");
    const trcDiff = $("ista-trc-diff");
    const trcFile = $("ista-trc-file");
    const btnDemoTrc = $("ista-trc-demo");
    const btnExportMan = $("ista-trc-export");
    const voInput = $("ista-vo-input");
    const btnDecodeVo = $("ista-vo-decode");
    const voOut = $("ista-vo-out");
    if (!trcTable) return;

    let stockEntries = core.parseTrcText(core.DEMO_E85_TRC);
    let editedEntries = stockEntries.map(e => Object.assign({}, e));

    const presetByKey = new Map(core.E85_CODING_PRESETS.map(p => [p.key, p]));

    function renderCoding() {
      const rows = editedEntries.map((entry, idx) => {
        const preset = presetByKey.get(entry.key);
        const stockVal = (stockEntries.find(s => s.key === entry.key) || {}).value || "";
        const changed = stockVal !== entry.value;
        const options = preset ? Array.from(new Set(preset.values.concat([entry.value]))) : [entry.value, entry.value === "aktiv" ? "nicht_aktiv" : "aktiv"];
        return `
          <tr style="border-top:1px solid var(--border,#334155);${changed ? "background:rgba(56,189,248,0.12);" : ""}">
            <td><code>${core.escapeHtml(preset ? preset.module : "ECU")}</code></td>
            <td><strong>${core.escapeHtml(preset ? preset.label : entry.key)}</strong><div class="muted"><code>${core.escapeHtml(entry.key)}</code>${preset ? " — " + core.escapeHtml(preset.desc) : ""}</div></td>
            <td>
              <select class="ista-trc-select" data-entry-idx="${idx}">
                ${options.map(v => `<option value="${core.escapeHtml(v)}"${v === entry.value ? " selected" : ""}>${core.escapeHtml(v)}</option>`).join("")}
              </select>
            </td>
            <td>${changed ? `<code>${core.escapeHtml(stockVal)}</code> &rarr; <strong><code>${core.escapeHtml(entry.value)}</code></strong>` : `<span class="muted">Stock</span>`}</td>
          </tr>
        `;
      }).join("");

      trcTable.innerHTML = `
        <table class="data-table" style="width:100%;border-collapse:collapse;">
          <thead><tr><th>Module</th><th>Coding Parameter</th><th>Value</th><th>Diff vs Stock</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      `;

      const diffs = core.diffTrcEntries(stockEntries, editedEntries);
      if (trcDiff) {
        trcDiff.textContent = diffs.length
          ? `${diffs.length} parameter(s) modified — ready to export FSW_PSW.MAN (stock backup preserved).`
          : "No changes vs. loaded stock FSW_PSW.TRC.";
      }
    }

    trcTable.addEventListener("change", (ev) => {
      const sel = ev.target;
      if (!sel || !sel.classList || !sel.classList.contains("ista-trc-select")) return;
      const idx = Number(sel.getAttribute("data-entry-idx"));
      if (Number.isInteger(idx) && editedEntries[idx]) {
        editedEntries[idx].value = sel.value;
        renderCoding();
      }
    });

    if (btnDemoTrc) {
      btnDemoTrc.addEventListener("click", () => {
        stockEntries = core.parseTrcText(core.DEMO_E85_TRC);
        editedEntries = stockEntries.map(e => Object.assign({}, e));
        renderCoding();
      });
    }

    if (trcFile) {
      trcFile.addEventListener("change", () => {
        const f = trcFile.files && trcFile.files[0];
        if (!f) return;
        const reader = new FileReader();
        reader.onload = () => {
          const parsed = core.parseTrcText(String(reader.result || ""));
          if (parsed.length) {
            stockEntries = parsed;
            editedEntries = parsed.map(e => Object.assign({}, e));
            renderCoding();
          }
        };
        reader.readAsText(f);
      });
    }

    if (btnExportMan) {
      btnExportMan.addEventListener("click", () => {
        const text = core.serializeTrcEntries(editedEntries);
        const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "FSW_PSW.MAN";
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
      });
    }

    function renderVo() {
      if (!voInput || !voOut) return;
      const decoded = core.decodeVehicleOrder(voInput.value);
      voOut.innerHTML = `
        <div style="margin-top:8px;">
          <strong>${core.escapeHtml(decoded.chassis)}</strong> · ${core.escapeHtml(decoded.typeDesc || decoded.typeCode)}
          ${decoded.buildDate ? ` · Build: <code>${core.escapeHtml(decoded.buildDate)}</code>` : ""}
          ${decoded.paint ? ` · Paint: <code>${core.escapeHtml(decoded.paint)}</code>` : ""}
          ${decoded.upholstery ? ` · Trim: <code>${core.escapeHtml(decoded.upholstery)}</code>` : ""}
          <ul style="margin:6px 0;padding-left:18px;columns:2;">
            ${decoded.options.map(o => `<li><code>${core.escapeHtml(o.code)}</code> — ${core.escapeHtml(o.desc)}</li>`).join("")}
          </ul>
        </div>
      `;
    }

    if (voInput) {
      voInput.value = core.DEMO_E85_VO;
      renderVo();
    }
    if (btnDecodeVo) btnDecodeVo.addEventListener("click", renderVo);

    renderCoding();
  }

  // =========================================================================
  // 5. Card 4: E85 Factory .PRG Decoders (Readiness, Freeze-Frame, 9-Mod DTCs)
  // =========================================================================
  function initPrgDecodersPanel(core) {
    const prg = typeof window !== "undefined" ? window.E85PrgDecoders : null;
    if (!prg) return;

    const rdyInput = $("ista-rdy-hex");
    const rdyLiveBtn = $("ista-rdy-live");
    const rdyBtn = $("ista-rdy-decode");
    const rdyOut = $("ista-rdy-out");

    const ffDtcInput = $("ista-ff-dtc");
    const ffHexInput = $("ista-ff-hex");
    const ffLiveBtn = $("ista-ff-live");
    const ffBtn = $("ista-ff-decode");
    const ffOut = $("ista-ff-out");

    const dtcModSel = $("ista-dtc-mod");
    const dtcQueryInput = $("ista-dtc-q");
    const dtcOut = $("ista-dtc-out");

    function renderReadiness() {
      if (!rdyInput || !rdyOut) return;
      const res = prg.decodeReadinessBytes(rdyInput.value);
      if (!res.valid) {
        rdyOut.innerHTML = `<p class="muted">${core.escapeHtml(res.error)}</p>`;
        return;
      }
      const badgeColor = res.emissionsReady ? "#22c55e" : "#f59e0b";
      const badgeText = res.emissionsReady ? "EMISSIONS READY" : `${res.incompleteCount} INCOMPLETE`;
      const milPart = res.milOn == null ? "" : ` · MIL: <strong>${res.milOn ? "ON" : "OFF"}</strong> (DTCs: ${res.dtcCount})`;
      rdyOut.innerHTML = `
        <div style="margin-bottom:6px;font-size:12px;">
          <span style="display:inline-block;padding:2px 7px;border-radius:4px;background:${badgeColor};color:#0f172a;font-weight:700;">${core.escapeHtml(badgeText)}</span>
          <span class="muted"> ${res.readyCount}/${res.supportedCount} supported monitors ready${milPart}</span>
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:12px;">
          <thead><tr><th style="text-align:left;padding:3px;">Monitor</th><th style="text-align:left;padding:3px;">PRG Flag</th><th style="text-align:left;padding:3px;">Status</th></tr></thead>
          <tbody>
            ${res.monitors.map((m) => {
              const color = m.status === "READY" ? "#22c55e" : (m.status === "INCOMPLETE" ? "#f59e0b" : "#94a3b8");
              return `<tr style="border-top:1px solid var(--border,#334155);">
                <td style="padding:3px;">${core.escapeHtml(m.label)}</td>
                <td style="padding:3px;"><code>${core.escapeHtml(m.stat)}</code></td>
                <td style="padding:3px;color:${color};font-weight:600;">${core.escapeHtml(m.status)}</td>
              </tr>`;
            }).join("")}
          </tbody>
        </table>
      `;
    }

    function renderFreezeFrame() {
      if (!ffDtcInput || !ffHexInput || !ffOut) return;
      const rec = prg.decodeFreezeFrameRecord(ffDtcInput.value, ffHexInput.value);
      const dtcMatch = prg.searchE85Dtcs(rec.dtc, "DME").find((d) => d.c === rec.dtc);
      if (!rec.found) {
        ffOut.innerHTML = `<p class="muted">No MS45.0 FUMWELTMATRIX entry for DTC <code>${core.escapeHtml(rec.dtc)}</code>.</p>`;
        return;
      }
      ffOut.innerHTML = `
        <div style="font-size:12px;margin-bottom:6px;">
          <code>0x${core.escapeHtml(rec.dtc)}</code>${dtcMatch ? ` — ${core.escapeHtml(dtcMatch.t)}` : ""}
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:12px;">
          <thead><tr><th style="text-align:left;padding:3px;">UWNR</th><th style="text-align:left;padding:3px;">Environmental Condition</th><th style="text-align:left;padding:3px;">Raw</th><th style="text-align:left;padding:3px;">Scaled</th></tr></thead>
          <tbody>
            ${rec.values.map((v) => `<tr style="border-top:1px solid var(--border,#334155);">
              <td style="padding:3px;"><code>0x${core.escapeHtml(v.uwnr)}</code></td>
              <td style="padding:3px;">${core.escapeHtml(v.label)}</td>
              <td style="padding:3px;"><code>${core.escapeHtml(String(v.raw))}</code></td>
              <td style="padding:3px;"><strong>${core.escapeHtml(v.formatted || String(v.value))}</strong></td>
            </tr>`).join("")}
          </tbody>
        </table>
      `;
    }

    function renderDtcSearch() {
      if (!dtcOut) return;
      const mod = dtcModSel ? dtcModSel.value : "ALL";
      const q = dtcQueryInput ? dtcQueryInput.value : "";
      const hits = prg.searchE85Dtcs(q, mod);
      const shown = hits.slice(0, 60);
      if (shown.length === 0) {
        dtcOut.innerHTML = `<p class="muted">No matching factory .PRG fault codes.</p>`;
        return;
      }
      dtcOut.innerHTML = `
        <div class="muted" style="font-size:12px;margin-bottom:4px;">Showing ${shown.length} of ${hits.length} matching factory codes</div>
        <table style="width:100%;border-collapse:collapse;font-size:12px;">
          <thead><tr><th style="text-align:left;padding:3px;">Module</th><th style="text-align:left;padding:3px;">Hex</th><th style="text-align:left;padding:3px;">BMW Factory Description (.PRG)</th></tr></thead>
          <tbody>
            ${shown.map((d) => `<tr style="border-top:1px solid var(--border,#334155);">
              <td style="padding:3px;"><code>${core.escapeHtml(d.m)}</code></td>
              <td style="padding:3px;"><code>0x${core.escapeHtml(d.c)}</code></td>
              <td style="padding:3px;">${core.escapeHtml(d.t)}</td>
            </tr>`).join("")}
          </tbody>
        </table>
      `;
    }

    if (rdyLiveBtn) {
      rdyLiveBtn.addEventListener("click", () => {
        invokeTauri("read_ms45_readiness", {})
          .then((hex) => {
            if (rdyInput && hex) rdyInput.value = String(hex);
            renderReadiness();
          })
          .catch((err) => {
            if (rdyOut) {
              rdyOut.innerHTML = `<p class="muted">Live read unavailable (${core.escapeHtml(String(err && err.message ? err.message : err))}) — connect K+DCAN or Z4 Simulator, or paste hex bytes manually.</p>`;
            }
          });
      });
    }
    if (ffLiveBtn) {
      ffLiveBtn.addEventListener("click", () => {
        invokeTauri("read_ms45_freeze_frame", { index: 0 })
          .then((hex) => {
            if (ffHexInput && hex) ffHexInput.value = String(hex);
            renderFreezeFrame();
          })
          .catch((err) => {
            if (ffOut) {
              ffOut.innerHTML = `<p class="muted">Live read unavailable (${core.escapeHtml(String(err && err.message ? err.message : err))}) — connect K+DCAN or Z4 Simulator, or paste hex bytes manually.</p>`;
            }
          });
      });
    }
    if (rdyBtn) rdyBtn.addEventListener("click", renderReadiness);
    if (ffBtn) ffBtn.addEventListener("click", renderFreezeFrame);
    if (dtcModSel) dtcModSel.addEventListener("change", renderDtcSearch);
    if (dtcQueryInput) dtcQueryInput.addEventListener("input", renderDtcSearch);

    renderReadiness();
    renderFreezeFrame();
    renderDtcSearch();
  }

  function boot() {
    const core = getCore();
    if (!core) return;
    initTerminalPill(core);
    initTopologyPanel(core);
    initWorkshopRefPanel(core);
    initCodingStudio(core);
    initPrgDecodersPanel(core);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
