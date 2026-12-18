/* CSV / Datazap Log Analyzer, RPM x Load Heatmap & WOT Pull Tracker (Milestone 4)
 * Pure JS + 2D Canvas, zero external dependencies, 100% CSP-safe. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    const api = factory();
    root.beeemuuLogAnalyzer = api;
    if (typeof document !== "undefined") {
      if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => api.initLogAnalyzerUi());
      } else {
        api.initLogAnalyzerUi();
      }
    }
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const SERIES_COLORS = ["#4da3ff", "#ff9b3d", "#46d185", "#ff6b6b", "#c8b9ff"];

  function splitCsvLine(line) {
    const out = [];
    let cur = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === "," && !inQuotes) {
        out.push(cur.trim());
        cur = "";
      } else {
        cur += ch;
      }
    }
    out.push(cur.trim());
    return out;
  }

  function findColumn(headers, patterns) {
    for (const pat of patterns) {
      const idx = headers.findIndex((h) => pat.test(h.toLowerCase()));
      if (idx >= 0) return headers[idx];
    }
    return null;
  }

  /**
   * Parse a CSV / Datazap datalog string into headers, numeric rows, and
   * auto-detected canonical channel names.
   */
  function parseLogCsv(csvText) {
    if (typeof csvText !== "string" || !csvText.trim()) {
      throw new Error("CSV input must be non-empty");
    }
    const lines = csvText
      .replace(/\r\n/g, "\n")
      .split("\n")
      .map((l) => l.trim())
      .filter((l) => l.length > 0 && !l.startsWith("#"));
    if (lines.length < 2) {
      throw new Error("CSV needs a header row and at least one data row");
    }

    const headers = splitCsvLine(lines[0]);
    const rows = [];
    for (let i = 1; i < lines.length; i++) {
      const parts = splitCsvLine(lines[i]);
      if (parts.length < 2) continue;
      const row = {};
      for (let c = 0; c < headers.length; c++) {
        const raw = parts[c] ?? "";
        const num = Number(raw);
        row[headers[c]] = raw !== "" && Number.isFinite(num) ? num : raw;
      }
      rows.push(row);
    }

    const columns = {
      time: findColumn(headers, [/^time/, /elapsed/, /^t\b/]),
      rpm: findColumn(headers, [/\brpm\b/, /engine\s*speed/, /n_mot/]),
      throttle: findColumn(headers, [/throttle/, /\btps\b/, /pedal/, /accel/]),
      load: findColumn(headers, [/\bload\b/, /engine\s*load/, /calc.*load/]),
      timing: findColumn(headers, [/timing/, /ignition/, /\bign\b/, /spark/]),
      stft1: findColumn(headers, [/stft.*1/, /short.*trim.*1/, /\bstft\b/]),
      ltft1: findColumn(headers, [/ltft.*1/, /long.*trim.*1/, /\bltft\b/]),
      speed: findColumn(headers, [/speed/, /\bvss\b/, /km\/h/, /mph/]),
      boost: findColumn(headers, [/\bboost\b/, /boost.*psi/, /\bmap\b/]),
      afr: findColumn(headers, [/\bafr\b/, /wideband/, /wb_afr/]),
      lambda: findColumn(headers, [/\blambda\b/, /lam_act/]),
      knock: findColumn(headers, [/knock/, /\bkr\b/, /ign.*ret/, /timing.*corr/]),
      iat: findColumn(headers, [/\biat\b/, /intake.*air.*temp/]),
    };

    return { headers, rows, columns };
  }

  /**
   * Export a parsed log back into a clean Datazap-compatible CSV string.
   */
  function toDatazapCsv(parsed) {
    const lines = [parsed.headers.join(",")];
    for (const row of parsed.rows) {
      lines.push(
        parsed.headers
          .map((h) => {
            const v = row[h];
            if (v === undefined || v === null) return "";
            const s = String(v);
            return s.includes(",") ? `"${s.replace(/"/g, '""')}"` : s;
          })
          .join(",")
      );
    }
    return lines.join("\n") + "\n";
  }

  function interpolateTimeAtRpm(samples, timeCol, rpmCol, targetRpm) {
    for (let i = 1; i < samples.length; i++) {
      const r0 = Number(samples[i - 1][rpmCol]);
      const r1 = Number(samples[i][rpmCol]);
      if (r0 <= targetRpm && r1 >= targetRpm && r1 > r0) {
        const t0 = Number(samples[i - 1][timeCol]);
        const t1 = Number(samples[i][timeCol]);
        const frac = (targetRpm - r0) / (r1 - r0);
        return t0 + frac * (t1 - t0);
      }
    }
    return null;
  }

  /**
   * Detect contiguous WOT acceleration pulls in a parsed datalog.
   */
  function detectWotPulls(parsed, opts) {
    const cfg = Object.assign(
      { minThrottle: 80, minLoad: 75, minRpmSpan: 1500, minDurationSec: 1.5 },
      opts || {}
    );
    const { time: timeCol, rpm: rpmCol, throttle: thrCol, load: loadCol, timing: ignCol, stft1: stftCol } = parsed.columns;
    if (!timeCol || !rpmCol) return [];

    const pulls = [];
    let current = [];

    function flush() {
      if (current.length >= 4) {
        const startRpm = Number(current[0][rpmCol]);
        const peakRpm = Math.max(...current.map((r) => Number(r[rpmCol])));
        const startTime = Number(current[0][timeCol]);
        const endTime = Number(current[current.length - 1][timeCol]);
        const durationSec = endTime - startTime;
        if (peakRpm - startRpm >= cfg.minRpmSpan && durationSec >= cfg.minDurationSec) {
          const t2500 = interpolateTimeAtRpm(current, timeCol, rpmCol, 2500);
          const t6000 = interpolateTimeAtRpm(current, timeCol, rpmCol, 6000);
          const time2500to6000 = t2500 !== null && t6000 !== null && t6000 > t2500 ? t6000 - t2500 : null;

          const timings = ignCol ? current.map((r) => Number(r[ignCol])).filter(Number.isFinite) : [];
          const stfts = stftCol ? current.map((r) => Number(r[stftCol])).filter(Number.isFinite) : [];

          pulls.push({
            index: pulls.length + 1,
            startTime,
            endTime,
            durationSec,
            startRpm,
            peakRpm,
            time2500to6000,
            avgTimingDeg: timings.length ? timings.reduce((a, b) => a + b, 0) / timings.length : null,
            minTimingDeg: timings.length ? Math.min(...timings) : null,
            avgStft1: stfts.length ? stfts.reduce((a, b) => a + b, 0) / stfts.length : null,
            samples: current.slice(),
          });
        }
      }
      current = [];
    }

    for (const row of parsed.rows) {
      const rpm = Number(row[rpmCol]);
      const t = Number(row[timeCol]);
      if (!Number.isFinite(rpm) || !Number.isFinite(t)) {
        flush();
        continue;
      }
      const isWot = thrCol
        ? Number(row[thrCol]) >= cfg.minThrottle
        : loadCol
          ? Number(row[loadCol]) >= cfg.minLoad
          : false;

      if (!isWot) {
        flush();
        continue;
      }
      if (current.length > 0) {
        const prevRpm = Number(current[current.length - 1][rpmCol]);
        // Allow small 1-sample sensor jitter (-80 RPM), break on gear shift drop
        if (rpm < prevRpm - 150) {
          flush();
        }
      }
      current.push(row);
    }
    flush();
    return pulls;
  }

  /**
   * Bin a log channel into an RPM x Load heatmap matrix (mean + count per cell).
   */
  function buildRpmLoadHeatmap(parsed, valueCol, rpmBins, loadBins) {
    const rBins = rpmBins || [1500, 2500, 3500, 4500, 5500, 6500];
    const lBins = loadBins || [25, 45, 65, 85, 100];
    const rpmCol = parsed.columns.rpm;
    const loadCol = parsed.columns.load;

    const sums = Array.from({ length: rBins.length }, () => Array(lBins.length).fill(0));
    const counts = Array.from({ length: rBins.length }, () => Array(lBins.length).fill(0));

    function nearestIdx(bins, val) {
      let best = 0;
      let bestDist = Infinity;
      for (let i = 0; i < bins.length; i++) {
        const d = Math.abs(bins[i] - val);
        if (d < bestDist) {
          bestDist = d;
          best = i;
        }
      }
      return best;
    }

    if (rpmCol && loadCol && valueCol) {
      for (const row of parsed.rows) {
        const r = Number(row[rpmCol]);
        const l = Number(row[loadCol]);
        const v = Number(row[valueCol]);
        if (!Number.isFinite(r) || !Number.isFinite(l) || !Number.isFinite(v)) continue;
        const ri = nearestIdx(rBins, r);
        const li = nearestIdx(lBins, l);
        sums[ri][li] += v;
        counts[ri][li] += 1;
      }
    }

    const means = sums.map((row, ri) =>
      row.map((sum, li) => (counts[ri][li] > 0 ? sum / counts[ri][li] : null))
    );
    return { rpmBins: rBins, loadBins: lBins, means, counts, valueCol };
  }

  /**
   * Synthetic 2005 E85 Z4 3.0i (M54/MS45) datalog CSV with two 3rd-gear WOT pulls
   * (baseline pull + slightly stronger pull) for offline testing.
   */
  function buildDemoZ4LogCsv() {
    const rows = ["Time,RPM,Load,Throttle,Timing,STFT_B1,LTFT_B1,Speed"];
    let t = 0.0;
    const dt = 0.2;

    function push(rpm, load, thr, ign, stft, ltft, spd) {
      rows.push(
        `${t.toFixed(2)},${Math.round(rpm)},${load.toFixed(1)},${thr.toFixed(1)},${ign.toFixed(2)},${stft.toFixed(2)},${ltft.toFixed(2)},${spd.toFixed(1)}`
      );
      t += dt;
    }

    // Cruise before Pull 1
    for (let i = 0; i < 8; i++) push(2100 + i * 25, 34, 24, 29.0, -0.8, 1.5, 58 + i * 0.5);

    // Pull 1 (Baseline: 2200 -> 6450 RPM over 6.4s)
    for (let i = 0; i <= 32; i++) {
      const f = i / 32;
      const rpm = 2200 + f * 4250;
      const load = 86 + Math.sin(f * Math.PI) * 10;
      const ign = 14.5 + f * 12.5 - (f > 0.65 && f < 0.78 ? 1.5 : 0);
      const stft = -1.2 + f * 2.4;
      push(rpm, load, 99.5, ign, stft, 1.5, 62 + f * 88);
    }

    // Decel / cruise between pulls
    for (let i = 0; i < 10; i++) push(2400 - i * 20, 28, 15, 31.0, 0.4, 1.5, 70 - i * 1.2);

    // Pull 2 (Tuned: 2200 -> 6500 RPM over 5.8s — quicker 2500-6000)
    for (let i = 0; i <= 29; i++) {
      const f = i / 29;
      const rpm = 2200 + f * 4300;
      const load = 88 + Math.sin(f * Math.PI) * 10;
      const ign = 16.0 + f * 13.0;
      const stft = -0.4 + f * 0.9;
      push(rpm, load, 99.5, ign, stft, 1.2, 62 + f * 91);
    }

    // Cooldown cruise
    for (let i = 0; i < 6; i++) push(2300, 30, 18, 30.0, 0.2, 1.2, 66);
    return rows.join("\n") + "\n";
  }

  function renderLogChart(canvas, parsed, selectedCols, pulls) {
    if (!canvas || !canvas.getContext || !parsed || !parsed.rows.length) return;
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const pad = { l: 44, r: 16, t: 28, b: 26 };
    const pw = w - pad.l - pad.r;
    const ph = h - pad.t - pad.b;

    const timeCol = parsed.columns.time || parsed.headers[0];
    const times = parsed.rows.map((r, idx) => {
      const v = Number(r[timeCol]);
      return Number.isFinite(v) ? v : idx;
    });
    const tMin = Math.min(...times);
    const tMax = Math.max(...times);
    const tSpan = tMax - tMin > 1e-9 ? tMax - tMin : 1;

    // Shaded WOT pull bands
    for (const pull of pulls || []) {
      const x0 = pad.l + ((pull.startTime - tMin) / tSpan) * pw;
      const x1 = pad.l + ((pull.endTime - tMin) / tSpan) * pw;
      ctx.fillStyle = "rgba(255, 155, 61, 0.14)";
      ctx.fillRect(x0, pad.t, Math.max(2, x1 - x0), ph);
      ctx.fillStyle = "#ffb347";
      ctx.font = "11px system-ui, sans-serif";
      ctx.fillText(`Pull #${pull.index}`, x0 + 4, pad.t + 12);
    }

    // Horizontal grid lines
    ctx.strokeStyle = "rgba(160, 185, 210, 0.2)";
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = pad.t + (ph * i) / 4;
      ctx.beginPath();
      ctx.moveTo(pad.l, y);
      ctx.lineTo(w - pad.r, y);
      ctx.stroke();
    }

    // Plot each selected channel normalized to its own min/max
    selectedCols.forEach((col, sIdx) => {
      const vals = parsed.rows.map((r) => Number(r[col]));
      const finite = vals.filter(Number.isFinite);
      if (!finite.length) return;
      const vMin = Math.min(...finite);
      const vMax = Math.max(...finite);
      const vSpan = vMax - vMin > 1e-9 ? vMax - vMin : 1;
      const color = SERIES_COLORS[sIdx % SERIES_COLORS.length];

      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      let started = false;
      for (let i = 0; i < vals.length; i++) {
        if (!Number.isFinite(vals[i])) continue;
        const x = pad.l + ((times[i] - tMin) / tSpan) * pw;
        const y = pad.t + ph - ((vals[i] - vMin) / vSpan) * ph;
        if (!started) {
          ctx.moveTo(x, y);
          started = true;
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.stroke();

      // Legend chip
      ctx.fillStyle = color;
      ctx.font = "12px system-ui, sans-serif";
      ctx.fillText(`${col} (${vMin.toFixed(1)}..${vMax.toFixed(1)})`, pad.l + sIdx * 170, 16);
    });

    // X-axis time labels
    ctx.fillStyle = "#a6b7c9";
    ctx.font = "11px system-ui, sans-serif";
    ctx.fillText(`${tMin.toFixed(1)}s`, pad.l, h - 8);
    ctx.fillText(`${tMax.toFixed(1)}s`, w - pad.r - 36, h - 8);
  }

  function initLogAnalyzerUi() {
    const panel = document.getElementById("log-analyzer-panel");
    if (!panel) return;

    const $id = (id) => document.getElementById(id);
    const state = { parsed: null, pulls: [], heatCol: null };

    function setStatus(msg) {
      const el = $id("la-status");
      if (el) el.textContent = msg;
    }

    function renderHeatmap() {
      const host = $id("la-heatmap");
      if (!host || !state.parsed) return;
      const col = state.heatCol || state.parsed.columns.stft1 || state.parsed.columns.timing;
      if (!col) {
        host.innerHTML = '<p class="muted">No numeric channel available for RPM × Load heatmap.</p>';
        return;
      }
      const hm = buildRpmLoadHeatmap(state.parsed, col);
      const flat = hm.means.flat().filter((v) => v !== null);
      const min = flat.length ? Math.min(...flat) : 0;
      const max = flat.length ? Math.max(...flat) : 1;
      const span = max - min > 1e-9 ? max - min : 1;

      const tbl = document.createElement("table");
      tbl.className = "maps-grid";
      let html = `<thead><tr><th>RPM \\ Load% (${col})</th>${hm.loadBins.map((l) => `<th>${l}%</th>`).join("")}</tr></thead><tbody>`;
      hm.rpmBins.forEach((rpm, ri) => {
        html += `<tr><th>${rpm}</th>`;
        hm.loadBins.forEach((_, li) => {
          const val = hm.means[ri][li];
          const n = hm.counts[ri][li];
          if (val === null) {
            html += '<td class="muted">—</td>';
          } else {
            const t = (val - min) / span;
            const hue = Math.round(215 - t * 207);
            html += `<td style="background:hsla(${hue},70%,34%,0.7);color:#fff" title="${n} sample(s)">${val.toFixed(2)}</td>`;
          }
        });
        html += "</tr>";
      });
      html += "</tbody>";
      tbl.innerHTML = html;
      host.innerHTML = "";
      host.appendChild(tbl);
    }

    function renderPulls() {
      const host = $id("la-pulls");
      if (!host) return;
      if (!state.pulls.length) {
        host.innerHTML = '<p class="muted">No WOT pulls detected (requires ≥ 80% throttle and ≥ 1,500 RPM sweep).</p>';
        return;
      }
      const baseline = state.pulls[0].time2500to6000;
      const tbl = document.createElement("table");
      tbl.className = "maps-vault-table";
      let html =
        "<thead><tr><th>Pull</th><th>RPM Sweep</th><th>Duration</th><th>2500→6000 RPM</th><th>Avg / Min Timing</th><th>Avg STFT B1</th></tr></thead><tbody>";
      for (const p of state.pulls) {
        let tBench = "—";
        if (p.time2500to6000 !== null) {
          tBench = `${p.time2500to6000.toFixed(2)} s`;
          if (baseline !== null && p.index > 1) {
            const delta = p.time2500to6000 - baseline;
            tBench += ` (${delta >= 0 ? "+" : ""}${delta.toFixed(2)} s)`;
          }
        }
        const ignStr =
          p.avgTimingDeg !== null ? `${p.avgTimingDeg.toFixed(1)}° / ${p.minTimingDeg.toFixed(1)}°` : "—";
        const stftStr = p.avgStft1 !== null ? `${p.avgStft1.toFixed(2)}%` : "—";
        html += `<tr><td><strong>Pull #${p.index}</strong></td><td>${Math.round(p.startRpm)} → ${Math.round(p.peakRpm)}</td><td>${p.durationSec.toFixed(2)} s</td><td><strong>${tBench}</strong></td><td>${ignStr}</td><td>${stftStr}</td></tr>`;
      }
      html += "</tbody>";
      tbl.innerHTML = html;
      host.innerHTML = "";
      host.appendChild(tbl);
    }

    function renderAll() {
      const expBtn = $id("la-export-csv");
      if (expBtn) expBtn.disabled = !state.parsed;
      if (!state.parsed) return;

      const sel = $id("la-heat-channel");
      if (sel) {
        sel.innerHTML = "";
        for (const h of state.parsed.headers) {
          if (h === state.parsed.columns.time) continue;
          const opt = document.createElement("option");
          opt.value = h;
          opt.textContent = h;
          sel.appendChild(opt);
        }
        if (!state.heatCol || !state.parsed.headers.includes(state.heatCol)) {
          state.heatCol = state.parsed.columns.stft1 || state.parsed.columns.timing || state.parsed.headers[1];
        }
        sel.value = state.heatCol;
      }

      const defaultSeries = [
        state.parsed.columns.rpm,
        state.parsed.columns.timing,
        state.parsed.columns.load,
        state.parsed.columns.stft1,
      ].filter(Boolean);
      const canvas = $id("la-chart");
      renderLogChart(canvas, state.parsed, defaultSeries.length ? defaultSeries : state.parsed.headers.slice(1, 4), state.pulls);
      renderPulls();
      renderHeatmap();
      const fiEl = $id("la-fi-safety");
      if (fiEl && state.parsed) {
        const fi = analyzeForcedInductionSafety(state.parsed);
        if (!fi.hasFiChannels) {
          fiEl.innerHTML = '<p class="muted">No Boost / Wideband AFR / Knock channels in this CSV (NA log).</p>';
        } else {
          const summary = [
            fi.peakBoostPsi !== null ? `Peak Boost: ${fi.peakBoostPsi.toFixed(1)} PSI` : null,
            fi.peakBoostAfr !== null ? `Leanest Under Boost: ${fi.peakBoostAfr.toFixed(2)}:1 AFR` : null,
            fi.maxKnockRetardDeg !== null ? `Max Knock Retard: ${fi.maxKnockRetardDeg.toFixed(1)}°` : null,
            fi.peakIatC !== null ? `Peak IAT: ${fi.peakIatC.toFixed(1)} °C` : null,
          ].filter(Boolean).join(" · ");
          if (fi.ok) {
            fiEl.innerHTML = `<p class="maps-badge-ok">✓ Boost / AFR / Knock Safety OK — ${summary}</p>`;
          } else {
            fiEl.innerHTML =
              `<p class="maps-badge-warn">⚠ ${fi.alerts.length} Forced-Induction Alert(s) — ${summary}</p>` +
              `<ul>${fi.alerts.map((a) => `<li>${a}</li>`).join("")}</ul>`;
          }
        }
      }
    }

    function loadCsvText(text, label) {
      try {
        state.parsed = parseLogCsv(text);
        state.pulls = detectWotPulls(state.parsed);
        setStatus(
          `Loaded ${label}: ${state.parsed.rows.length} samples, ${state.parsed.headers.length} channels, ${state.pulls.length} WOT pull(s) detected.`
        );
        renderAll();
      } catch (err) {
        setStatus(`CSV parse error: ${err.message}`);
      }
    }

    $id("la-load-demo")?.addEventListener("click", () => {
      loadCsvText(buildDemoZ4LogCsv(), "Demo 2005 Z4 3.0i WOT Log");
    });

    $id("la-load-fi-demo")?.addEventListener("click", () => {
      loadCsvText(buildDemoBoostedM54LogCsv(), "Demo Supercharged M54 7 PSI WOT Log");
    });

    $id("la-csv-file")?.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      loadCsvText(await file.text(), file.name);
    });

    $id("la-heat-channel")?.addEventListener("change", (e) => {
      state.heatCol = e.target.value;
      renderHeatmap();
    });

    $id("la-export-csv")?.addEventListener("click", () => {
      if (!state.parsed) return;
      const csv = toDatazapCsv(state.parsed);
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "beemuu_datazap_log.csv";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setStatus("Exported Datazap-compatible CSV (beemuu_datazap_log.csv).");
    });
  }


  /**
   * Scan a parsed datalog for forced-induction safety anomalies:
   * lean-under-boost (Boost >= 2 PSI and AFR > 12.2 or Lambda > 0.83),
   * excessive knock retard (|KR| >= 3.0 deg), and IAT heat soak (>= 60 C).
   */
  function analyzeForcedInductionSafety(parsed) {
    const cols = (parsed && parsed.columns) || {};
    const rows = (parsed && parsed.rows) || [];
    const hasFiChannels = Boolean(cols.boost || cols.afr || cols.lambda || cols.knock);
    let peakBoostPsi = null;
    let peakBoostAfr = null;
    let maxKnockRetardDeg = null;
    let peakIatC = null;
    const alerts = [];
    let leanEvents = 0;
    let knockEvents = 0;
    let iatEvents = 0;

    for (const r of rows) {
      const boost = cols.boost ? Number(r[cols.boost]) : NaN;
      const afr = cols.afr ? Number(r[cols.afr]) : NaN;
      const lam = cols.lambda ? Number(r[cols.lambda]) : NaN;
      const kr = cols.knock ? Number(r[cols.knock]) : NaN;
      const iat = cols.iat ? Number(r[cols.iat]) : NaN;

      if (Number.isFinite(boost)) {
        if (peakBoostPsi === null || boost > peakBoostPsi) peakBoostPsi = boost;
      }
      if (Number.isFinite(iat)) {
        if (peakIatC === null || iat > peakIatC) peakIatC = iat;
        if (iat >= 60) iatEvents++;
      }
      if (Number.isFinite(kr)) {
        const absKr = Math.abs(kr);
        if (maxKnockRetardDeg === null || absKr > maxKnockRetardDeg) maxKnockRetardDeg = absKr;
        if (absKr >= 3.0) knockEvents++;
      }
      const inBoost = Number.isFinite(boost) && boost >= 2.0;
      if (inBoost) {
        const effAfr = Number.isFinite(afr) ? afr : Number.isFinite(lam) ? lam * 14.7 : NaN;
        if (Number.isFinite(effAfr)) {
          if (peakBoostAfr === null || effAfr > peakBoostAfr) peakBoostAfr = effAfr;
          if (effAfr > 12.2) leanEvents++;
        }
      }
    }

    if (leanEvents > 0) {
      alerts.push(
        `LEAN UNDER BOOST: ${leanEvents} sample(s) exceeded 12.2:1 AFR (0.83 λ) above 2 PSI (leanest under boost: ${peakBoostAfr.toFixed(2)}:1).`
      );
    }
    if (knockEvents > 0) {
      alerts.push(
        `KNOCK RETARD: ${knockEvents} sample(s) pulled >= 3.0° timing (peak retard: ${maxKnockRetardDeg.toFixed(1)}°).`
      );
    }
    if (iatEvents > 0) {
      alerts.push(
        `IAT HEAT SOAK: ${iatEvents} sample(s) reached >= 60 °C (peak IAT: ${peakIatC.toFixed(1)} °C).`
      );
    }

    return {
      hasFiChannels,
      ok: alerts.length === 0,
      peakBoostPsi,
      peakBoostAfr,
      maxKnockRetardDeg,
      peakIatC,
      leanEvents,
      knockEvents,
      iatEvents,
      alerts,
    };
  }

  /**
   * Synthetic 7 PSI supercharged M54B25 WOT datalog (with external wideband AFR,
   * boost PSI, knock retard, and IAT) for testing FI safety alerts offline.
   */
  function buildDemoBoostedM54LogCsv() {
    const lines = [
      "Time (s),RPM,Throttle (%),Load (%),Boost (PSI),Wideband AFR,Timing (deg),Knock Retard (deg),IAT (C),STFT B1 (%)",
    ];
    for (let i = 0; i < 45; i++) {
      const t = (i * 0.15).toFixed(2);
      const frac = Math.min(1, Math.max(0, (i - 5) / 30));
      const wot = i >= 5 && i <= 36;
      const rpm = wot ? Math.round(2200 + frac * 4300) : 2000;
      const thr = wot ? 99 : 14;
      const load = wot ? Math.round(92 + frac * 48) : 28;
      const boost = wot ? +(0.8 + frac * 6.4).toFixed(2) : -7.5;
      // Introduce a brief lean + knock event near 5,400-5,800 RPM so alerts visibly trigger
      const leanZone = i >= 27 && i <= 30;
      const afr = !wot ? 14.7 : leanZone ? 12.55 : +(11.9 - frac * 0.35).toFixed(2);
      const kr = leanZone ? -3.5 : 0.0;
      const timing = wot ? +(16.5 - frac * 4.5 + kr).toFixed(1) : 24.0;
      const iat = +(34 + frac * 28).toFixed(1);
      const stft = wot ? 0.0 : 0.8;
      lines.push(`${t},${rpm},${thr},${load},${boost},${afr},${timing},${kr},${iat},${stft}`);
    }
    return lines.join("\n") + "\n";
  }

  return {
    parseLogCsv,
    analyzeForcedInductionSafety,
    buildDemoBoostedM54LogCsv,
    toDatazapCsv,
    detectWotPulls,
    buildRpmLoadHeatmap,
    buildDemoZ4LogCsv,
    renderLogChart,
    initLogAnalyzerUi,
  };
});
