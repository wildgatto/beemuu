/* E85 Z4 Chassis Directory, Native MS45 KWP 0x23 RAM Logger (with Datazap CSV
 * export), ZF 5HP19 Automatic Rev-Limit Safety Guard, MS45 Binary / BMW
 * SP-Daten (.0PA/.0DA) Toolkit UI, and INPA-Style M54 Guided Health Diagnostics.
 * Strictly read-only — zero bus writes. Zero external dependencies; CSP-safe. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory(require("./xdf_parser.js"));
  } else {
    const api = factory(root.beeemuuXdf);
    root.beeemuuE85RamUi = api;
    if (typeof document !== "undefined") {
      if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => api.initE85RamUi());
      } else {
        api.initE85RamUi();
      }
    }
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function (xdfLib) {
  "use strict";

  const AUTO_5HP19_SAFE_RPM_CEILING = 6500;
  const REV_LIMIT_TITLE_RE = /\b(rev\s*limit|rpm\s*limit|max\s*rpm|n_?max|engine\s*speed\s*limit)\b/i;

  function invokeTauri(cmd, args) {
    const fn =
      (typeof window !== "undefined" &&
        window.__TAURI__ &&
        window.__TAURI__.core &&
        window.__TAURI__.core.invoke) ||
      null;
    if (!fn) {
      return Promise.reject(new Error("Tauri backend unavailable (offline browser preview)"));
    }
    return fn(cmd, args || {});
  }

  function hexByte(n) {
    return `0x${Number(n || 0).toString(16).toUpperCase().padStart(2, "0")}`;
  }

  function hexAddr(n) {
    return `0x${Number(n || 0).toString(16).toUpperCase().padStart(6, "0")}`;
  }

  function escapeHtml(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatBusLabel(bus) {
    if (!bus) return "Other";
    const s = String(bus).toLowerCase();
    if (s.includes("powertrain") || s === "k_line_powertrain") return "K-Line Powertrain";
    if (s.includes("body") || s === "k_bus_body") return "K-Bus Body";
    return String(bus);
  }

  /**
   * Format the E85 module directory and unverified service-function stubs into
   * a compact plain-text summary for the UI panel.
   */
  /**
   * Evaluate ZF 5HP19 automatic transmission ATF fill-level check window (30–50 °C).
   * Fill level must be checked with engine idling in Park inside this window.
   */
  function evaluateZf5hp19AtfFillWindow(tempC) {
    const t = Number(tempC);
    if (!Number.isFinite(t)) {
      return { status: "unknown", ok: false, tempC: null, message: "Enter a valid ATF temperature in °C." };
    }
    const tempF = Math.round((t * 9 / 5 + 32) * 10) / 10;
    if (t < 30) {
      return {
        status: "too_cold",
        ok: false,
        tempC: t,
        tempF,
        message: `${t.toFixed(1)} °C (${tempF} °F) — TOO COLD: idle engine in Park and shift through P-R-N-D until ATF reaches 30 °C.`,
      };
    }
    if (t <= 50) {
      return {
        status: "in_window",
        ok: true,
        tempC: t,
        tempF,
        message: `${t.toFixed(1)} °C (${tempF} °F) — IN ZF 5HP19 FILL WINDOW (30–50 °C): safe to check/top off fill plug with engine idling in Park.`,
      };
    }
    return {
      status: "too_hot",
      ok: false,
      tempC: t,
      tempF,
      message: `${t.toFixed(1)} °C (${tempF} °F) — TOO HOT (> 50 °C): let transmission cool below 50 °C before opening fill plug (thermal expansion causes underfill).`,
    };
  }

  function classifyE85ServiceGroup(sf) {
    const id = String((sf && sf.id) || "");
    if (id.startsWith("e85_dme_") || id.startsWith("e85_ews_")) return "M54 Engine / DME & EWS3";
    if (id.startsWith("e85_egs_")) return "ZF 5HP19 Automatic (EGS)";
    return "E85 Z4 Chassis & Body";
  }

  function formatE85Directory(modules, serviceFunctions) {
    const mods = Array.isArray(modules) ? modules : [];
    const svcs = Array.isArray(serviceFunctions) ? serviceFunctions : [];
    const lines = [];

    const powertrain = mods.filter((m) => formatBusLabel(m.bus) === "K-Line Powertrain");
    const body = mods.filter((m) => formatBusLabel(m.bus) !== "K-Line Powertrain");

    lines.push(`E85 Z4 Modules (${mods.length} total):`);
    if (powertrain.length) {
      lines.push("  [K-Line Powertrain]");
      for (const m of powertrain) {
        lines.push(`    ${hexByte(m.address)} ${m.name} — ${m.description}`);
      }
    }
    if (body.length) {
      lines.push("  [K-Bus Body]");
      for (const m of body) {
        lines.push(`    ${hexByte(m.address)} ${m.name} — ${m.description}`);
      }
    }

    lines.push("");
    lines.push(`E85 Service-Function Scaffolding (${svcs.length} stubs — all unverified until bench/live validation):`);
    for (const s of svcs) {
      const tag = s.verified ? "[VERIFIED]" : "[UNVERIFIED]";
      const target = s.module || s.ecu || "E85";
      const name = s.name || s.title || s.id || "Unnamed Routine";
      lines.push(`  ${tag} ${target}: ${name}`);
    }
    return lines.join("\n");
  }

  /**
   * Format one RamSampleFrame from `poll_ms45_ram_once` for live inspection.
   */
  function renderE85DirectoryHtml(modules, serviceFunctions) {
    const mods = Array.isArray(modules) ? modules : [];
    const svcs = Array.isArray(serviceFunctions) ? serviceFunctions : [];
    const modRows = mods
      .map(
        (m) =>
          `<tr><td><code>${escapeHtml(hexByte(m.address))}</code></td><td><strong>${escapeHtml(m.name)}</strong></td><td>${escapeHtml(formatBusLabel(m.bus))}</td><td>${escapeHtml(m.description)}</td></tr>`
      )
      .join("");
    const svcRows = svcs
      .map((sf) => {
        const targets = (sf.routines || [])
          .map((r) => `${r.moduleLabel || r.module_label || "ECU"} (${hexByte(r.target)})`)
          .join(", ");
        const group = classifyE85ServiceGroup(sf);
        const status = sf.verified ? "VERIFIED" : "UNVERIFIED";
        return `<tr><td>${escapeHtml(group)}</td><td><strong>${escapeHtml(sf.label || sf.name || sf.id)}</strong><br><span class="muted">${escapeHtml(sf.description || "")}</span></td><td><code>${escapeHtml(targets)}</code></td><td>${escapeHtml(status)}</td></tr>`;
      })
      .join("");
    return (
      `<p class="muted">Tip: To run any of these ${svcs.length} E85/M54/5HP19 service functions (with confirmation gates or on the Z4 Simulator), open the <strong>Service Functions</strong> tab in the left sidebar.</p>` +
      `<h4 style="margin:8px 0 4px">E85 Z4 Modules (${mods.length})</h4>` +
      `<table class="data-table"><thead><tr><th>Addr</th><th>Module</th><th>Bus</th><th>Description</th></tr></thead><tbody>${modRows}</tbody></table>` +
      `<h4 style="margin:12px 0 4px">E85 Z4 / M54 / ZF 5HP19 Service Functions (${svcs.length})</h4>` +
      `<table class="data-table"><thead><tr><th>Group</th><th>Function</th><th>Target</th><th>Status</th></tr></thead><tbody>${svcRows}</tbody></table>`
    );
  }

  function formatRamSnapshot(frame) {
    if (!frame || !Array.isArray(frame.channels)) {
      return "No RAM sample captured yet.";
    }
    const unverifiedCount = frame.channels.filter((c) => !c.verified).length;
    const lines = [
      `Profile: ${frame.profile_id || "unknown"} | Bursts: ${frame.bursts_executed ?? 0} | Timestamp: ${frame.timestamp_ms ?? 0} ms`,
    ];
    if (unverifiedCount > 0) {
      lines.push(
        `Note: ${unverifiedCount}/${frame.channels.length} channel(s) use placeholder/unverified RAM addresses until live Z4 OSID calibration.`
      );
    }
    for (const ch of frame.channels) {
      const valStr = Number.isFinite(ch.value) ? Number(ch.value).toFixed(2) : String(ch.value);
      const unitStr = ch.unit ? ` ${ch.unit}` : "";
      const vTag = ch.verified ? "" : " [unverified]";
      lines.push(`  ${ch.label}: ${valStr}${unitStr} (${hexAddr(ch.address)})${vTag}`);
    }
    return lines.join("\n");
  }

  function csvEscape(val) {
    const s = String(val ?? "");
    if (/[",\n\r]/.test(s)) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  }

  /**
   * Convert an array of RamSampleFrame snapshots into a Datazap-compatible CSV
   * (`Time (s)` in column 0, followed by each channel's `<Label> (<Unit>)`).
   */
  function ramFramesToDatazapCsv(frames) {
    if (!Array.isArray(frames) || frames.length === 0) {
      return "";
    }
    const first = frames[0];
    const channels = Array.isArray(first.channels) ? first.channels : [];
    const headers = ["Time (s)"].concat(
      channels.map((ch) => (ch.unit ? `${ch.label} (${ch.unit})` : ch.label))
    );
    const t0 = Number(first.timestamp_ms || 0);
    const rows = [headers.map(csvEscape).join(",")];

    for (const frame of frames) {
      const elapsedSec = ((Number(frame.timestamp_ms || t0) - t0) / 1000).toFixed(3);
      const byId = new Map();
      for (const ch of frame.channels || []) {
        byId.set(ch.id, ch.value);
      }
      const cols = [elapsedSec].concat(
        channels.map((ch) => {
          const v = byId.has(ch.id) ? byId.get(ch.id) : "";
          return Number.isFinite(v) ? Number(v).toFixed(3) : "";
        })
      );
      rows.push(cols.map(csvEscape).join(","));
    }
    return rows.join("\n") + "\n";
  }

  /**
   * Check loaded calibration scalars for rev-limiter values that exceed the
   * ZF 5HP19 automatic transmission's safe shift/oil-pump RPM ceiling.
   */
  function checkAutoRevLimitSafety(xdfDef, workBin, stockBin, ceilingRpm = AUTO_5HP19_SAFE_RPM_CEILING) {
    const warnings = [];
    if (!xdfDef || !Array.isArray(xdfDef.constants) || !workBin || !xdfLib) {
      return { ok: true, ceilingRpm, warnings };
    }
    const baseOffset = xdfDef.header ? xdfDef.header.baseOffset : { offset: 0, subtract: false };

    for (const c of xdfDef.constants) {
      if (!REV_LIMIT_TITLE_RE.test(c.title || "")) continue;
      if (!c.embedded) continue;
      let tunedVal;
      try {
        tunedVal = xdfLib.readConstant(workBin, c, baseOffset).value;
      } catch (_err) {
        continue;
      }
      let stockVal = null;
      if (stockBin) {
        try {
          stockVal = xdfLib.readConstant(stockBin, c, baseOffset).value;
        } catch (_err) {
          stockVal = null;
        }
      }
      if (Number.isFinite(tunedVal) && tunedVal > ceilingRpm) {
        const deltaNote =
          stockVal !== null && Number.isFinite(stockVal)
            ? ` (stock: ${Math.round(stockVal)} RPM)`
            : "";
        warnings.push({
          title: c.title,
          tunedRpm: Math.round(tunedVal),
          stockRpm: stockVal !== null ? Math.round(stockVal) : null,
          ceilingRpm,
          message:
            `ZF 5HP19 Automatic Safety Warning: "${c.title}" is set to ${Math.round(tunedVal)} RPM${deltaNote}, ` +
            `above the ${ceilingRpm} RPM automatic ceiling. Raising the MS45 rev limit without matching EGS (0x18) ` +
            `shift-point calibration can prevent WOT upshifts or over-speed the torque converter / oil pump.`,
        });
      }
    }

    return {
      ok: warnings.length === 0,
      ceilingRpm,
      warnings,
    };
  }

  /**
   * Format an `Ms45BinInfo` result from `inspect_ms45_bin_file`.
   */
  function formatMs45BinInfo(info) {
    if (!info) {
      return { ok: false, badge: "No binary info returned.", text: "" };
    }
    const sizeKb = (Number(info.size_bytes || 0) / 1024).toFixed(1);
    const warnings = Array.isArray(info.warnings) ? info.warnings : [];
    const lines = [
      `Format: ${info.format_label || info.format || "Unknown"} (${info.size_bytes ?? 0} bytes / ${sizeKb} KB)`,
      `Variant: ${info.variant || "Unknown"} | OSID: ${info.osid || "not detected"} | Siemens ID: ${info.siemens_id || "not detected"}`,
      `16-bit BDM Byte-Swapped: ${info.was_byte_swapped ? "YES (word-swapped BDM read)" : "No (normal byte order)"}`,
    ];
    if (info.cal_base_offset !== null && info.cal_base_offset !== undefined) {
      lines.push(`Calibration Base Offset: ${hexAddr(info.cal_base_offset)}`);
    }
    if (info.sha256) {
      lines.push(`SHA-256: ${info.sha256}`);
    }
    for (const w of warnings) {
      lines.push(`Warning: ${w}`);
    }
    const ok = warnings.length === 0 && !info.was_byte_swapped;
    const badge = `${info.format_label || "MS45 .bin"} · ${info.variant || "Unknown"}${info.osid ? ` · OSID ${info.osid}` : ""}`;
    return { ok, badge, text: lines.join("\n") };
  }

  /**
   * Format a `SpDatenSummary` result from `inspect_spdaten_file`.
   */
  function formatSpDatenSummary(sum) {
    if (!sum) {
      return { ok: false, badge: "No SP-Daten summary returned.", text: "" };
    }
    const meta = sum.metadata || {};
    const segs = Array.isArray(sum.segments) ? sum.segments : [];
    const warnings = Array.isArray(sum.warnings) ? sum.warnings : [];
    const lines = [
      `File: ${sum.source_name || "(unnamed)"} | Kind: ${sum.file_kind || "unknown"}`,
      `Payload: ${sum.total_data_bytes ?? 0} bytes across ${segs.length} segment(s) (${sum.record_count ?? 0} Intel-HEX records, EOF=${sum.eof_seen ? "yes" : "no"})`,
    ];
    if (sum.min_address !== null && sum.min_address !== undefined && sum.max_address_exclusive !== null && sum.max_address_exclusive !== undefined) {
      lines.push(`Address Span: ${hexAddr(sum.min_address)} .. ${hexAddr(sum.max_address_exclusive)}`);
    }
    const metaBits = [];
    if (meta.reference) metaBits.push(`$REFERENZ=${meta.reference}`);
    if (meta.cvn) metaBits.push(`$CVN=${meta.cvn}`);
    if (meta.checksum) metaBits.push(`$CHECKSUMME=${meta.checksum}`);
    if (meta.date) metaBits.push(`Date=${meta.date}`);
    if (meta.has_signature) metaBits.push("BMW RSA signature block present");
    if (metaBits.length) {
      lines.push(`Metadata: ${metaBits.join(" | ")}`);
    }
    for (const seg of segs.slice(0, 8)) {
      lines.push(`  Segment: ${hexAddr(seg.start_address)} .. ${hexAddr(seg.end_address_exclusive)} (${seg.length_bytes} B)`);
    }
    if (segs.length > 8) {
      lines.push(`  ... +${segs.length - 8} more segment(s)`);
    }
    for (const w of warnings) {
      lines.push(`Warning: ${w}`);
    }
    const badge = `${sum.file_kind || "SP-Daten"} · ${sum.total_data_bytes ?? 0} B · ${segs.length} segment(s)`;
    return { ok: warnings.length === 0, badge, text: lines.join("\n") };
  }

  /**
   * Format a `SpDatenConvertReport` result from `convert_spdaten_to_bin`.
   */
  function formatSpDatenConvertReport(rep) {
    if (!rep) {
      return { ok: false, badge: "No conversion report returned.", text: "" };
    }
    const warnings = Array.isArray(rep.warnings) ? rep.warnings : [];
    const lines = [
      `Converted Layout: ${rep.layout} (base ${hexAddr(rep.base_address)})`,
      `Output Size: ${rep.output_size_bytes} bytes (${rep.written_bytes} written, ${rep.unwritten_ff_bytes} 0xFF-padded, ${rep.dropped_out_of_range_bytes} out-of-range dropped)`,
      `Output SHA-256: ${rep.sha256 || "n/a"}`,
    ];
    if (rep.ms45_info) {
      const binFmt = formatMs45BinInfo(rep.ms45_info);
      lines.push("--- Detected MS45 Binary Metadata ---");
      lines.push(binFmt.text);
    }
    for (const w of warnings) {
      lines.push(`Warning: ${w}`);
    }
    const ok = warnings.length === 0 && (rep.dropped_out_of_range_bytes || 0) === 0;
    const badge = `Wrote ${rep.output_size_bytes} B (${rep.written_bytes} B populated, ${rep.layout})`;
    return { ok, badge, text: lines.join("\n") };
  }

  /**
   * Build a realistic warm-idle 2005 Z4 2.5i M54B25 INPA-style health snapshot
   * for offline inspection and bench comparison.
   */
  function buildDemoM54HealthSnapshot() {
    return {
      source: "Demo (2005 Z4 E85 2.5i M54B25 Warm Idle)",
      verified: false,
      rpm: 750,
      coolantC: 94.0,
      coolantTargetC: 96.0,
      thermostatDutyPct: 18,
      batteryV: 13.8,
      cylinders: [
        { cyl: 1, value: 0.12, note: "OK" },
        { cyl: 2, value: -0.08, note: "OK" },
        { cyl: 3, value: 0.24, note: "OK" },
        { cyl: 4, value: -0.15, note: "OK" },
        { cyl: 5, value: 0.41, note: "OK" },
        { cyl: 6, value: -0.22, note: "OK" },
      ],
      vanos: {
        intakeTargetDeg: 118.0,
        intakeActualDeg: 118.4,
        exhaustTargetDeg: -105.0,
        exhaustActualDeg: -104.6,
      },
      disa: {
        state: "Closed (Long Runner — Low-End Torque)",
        switchRpm: 3750,
        healthy: true,
      },
    };
  }

  /**
   * Derive an M54 health snapshot from a live `poll_ms45_ram_once` frame.
   */
  function buildLiveM54HealthSnapshot(frame) {
    const byId = new Map();
    for (const ch of (frame && frame.channels) || []) {
      byId.set(ch.id, ch);
    }
    const rpm = byId.has("rpm") ? Number(byId.get("rpm").value) : 0;
    const coolantC = byId.has("ect") ? Number(byId.get("ect").value) : null;
    const intakeActual = byId.has("vanos_in") ? Number(byId.get("vanos_in").value) : null;
    const exhaustActual = byId.has("vanos_ex") ? Number(byId.get("vanos_ex").value) : null;
    const allVerified = Boolean(frame && Array.isArray(frame.channels) && frame.channels.length > 0 && frame.channels.every((c) => c.verified));

    return {
      source: `Live MS45 KWP 0x23 RAM (${frame && frame.profile_id ? frame.profile_id : "default"})`,
      verified: allVerified,
      rpm,
      coolantC,
      coolantTargetC: 96.0,
      thermostatDutyPct: null,
      batteryV: null,
      cylinders: [1, 2, 3, 4, 5, 6].map((cyl) => {
        const key = `rough_cyl${cyl}`;
        const ch = byId.get(key);
        return {
          cyl,
          value: ch && Number.isFinite(ch.value) ? Number(ch.value) : null,
          note: ch ? (ch.verified ? "Live" : "Unverified addr") : "Awaiting OSID addr",
        };
      }),
      vanos: {
        intakeTargetDeg: null,
        intakeActualDeg: intakeActual,
        exhaustTargetDeg: null,
        exhaustActualDeg: exhaustActual,
      },
      disa: {
        state: rpm >= 3750 ? "Open (Short Runner — High RPM)" : "Closed (Long Runner — Low-End Torque)",
        switchRpm: 3750,
        healthy: true,
      },
    };
  }

  /**
   * Render an INPA-style M54 health diagnostics view (6-cylinder rough-running
   * SVG bar chart + VANOS, DISA, and map-controlled thermostat cards).
   */
  function renderM54HealthHtml(snap) {
    if (!snap) return "<p class=\"muted\">No health snapshot available.</p>";
    const cyls = Array.isArray(snap.cylinders) ? snap.cylinders : [];
    const limitAbs = 3.0; // INPA typical warn threshold +/- 3.0
    const svgW = 540;
    const svgH = 155;
    const midY = 78;
    const barW = 46;
    const gap = 32;
    const startX = 48;

    const bars = cyls
      .map((c, idx) => {
        const x = startX + idx * (barW + gap);
        const hasVal = Number.isFinite(c.value);
        const val = hasVal ? c.value : 0;
        const clamped = Math.max(-limitAbs, Math.min(limitAbs, val));
        const h = Math.round((Math.abs(clamped) / limitAbs) * 52);
        const y = clamped >= 0 ? midY - h : midY;
        const absVal = Math.abs(val);
        const fill = !hasVal ? "#6b7280" : absVal >= 2.5 ? "#ef4444" : absVal >= 1.2 ? "#f59e0b" : "#22c55e";
        const valText = hasVal ? `${val >= 0 ? "+" : ""}${val.toFixed(2)}` : "n/a";
        return (
          `<rect x="${x}" y="${y}" width="${barW}" height="${Math.max(h, 3)}" rx="3" fill="${fill}" opacity="0.9" />` +
          `<text x="${x + barW / 2}" y="${midY + 66}" text-anchor="middle" fill="#cbd5e1" font-size="11" font-family="monospace">Cyl ${c.cyl}</text>` +
          `<text x="${x + barW / 2}" y="${clamped >= 0 ? y - 5 : y + h + 12}" text-anchor="middle" fill="#f8fafc" font-size="10" font-family="monospace">${escapeHtml(valText)}</text>`
        );
      })
      .join("");

    const svg =
      `<svg viewBox="0 0 ${svgW} ${svgH}" width="100%" style="max-width:${svgW}px;height:auto;background:#111318;border:1px solid #2b2f3a;border-radius:6px;display:block;margin:6px 0;" role="img" aria-label="M54 6-cylinder rough running smoothness chart">` +
      `<line x1="32" y1="${midY}" x2="${svgW - 16}" y2="${midY}" stroke="#475569" stroke-width="1" />` +
      `<line x1="32" y1="${midY - 52}" x2="${svgW - 16}" y2="${midY - 52}" stroke="#7f1d1d" stroke-dasharray="4 3" stroke-width="1" />` +
      `<line x1="32" y1="${midY + 52}" x2="${svgW - 16}" y2="${midY + 52}" stroke="#7f1d1d" stroke-dasharray="4 3" stroke-width="1" />` +
      `<text x="6" y="${midY - 48}" fill="#94a3b8" font-size="9" font-family="monospace">+3.0</text>` +
      `<text x="12" y="${midY + 3}" fill="#94a3b8" font-size="9" font-family="monospace">0.0</text>` +
      `<text x="6" y="${midY + 55}" fill="#94a3b8" font-size="9" font-family="monospace">-3.0</text>` +
      bars +
      `</svg>`;

    const vanos = snap.vanos || {};
    const fmtDeg = (v) => (Number.isFinite(v) ? `${v.toFixed(1)}°` : "n/a");
    const inErr =
      Number.isFinite(vanos.intakeTargetDeg) && Number.isFinite(vanos.intakeActualDeg)
        ? `${(vanos.intakeActualDeg - vanos.intakeTargetDeg).toFixed(1)}°`
        : "n/a";
    const exErr =
      Number.isFinite(vanos.exhaustTargetDeg) && Number.isFinite(vanos.exhaustActualDeg)
        ? `${(vanos.exhaustActualDeg - vanos.exhaustTargetDeg).toFixed(1)}°`
        : "n/a";

    const coolantStr = Number.isFinite(snap.coolantC) ? `${snap.coolantC.toFixed(1)} °C` : "n/a";
    const targetStr = Number.isFinite(snap.coolantTargetC) ? `${snap.coolantTargetC.toFixed(1)} °C` : "n/a";
    const dutyStr = Number.isFinite(snap.thermostatDutyPct) ? `${snap.thermostatDutyPct}%` : "n/a";
    const badgeTag = snap.verified ? "[LIVE VERIFIED]" : "[DEMO / UNVERIFIED RAM ADDRS]";

    return (
      `<div class="m54-health-wrap">` +
      `<div style="margin-bottom:6px"><strong>${escapeHtml(snap.source)}</strong> <span class="muted">${badgeTag} · Firing order 1-5-3-6-2-4 · ${Math.round(snap.rpm || 0)} RPM</span></div>` +
      `<div><strong>Per-Cylinder Rough-Running Smoothness (INPA Laufunruhe, ±3.0 warn):</strong></div>` +
      svg +
      `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:8px;margin-top:8px;">` +
      `<div style="padding:8px;border:1px solid var(--border);border-radius:6px;">` +
      `<strong>Double-VANOS Position</strong><br/>` +
      `Intake: Actual ${fmtDeg(vanos.intakeActualDeg)} / Target ${fmtDeg(vanos.intakeTargetDeg)} (Δ ${inErr})<br/>` +
      `Exhaust: Actual ${fmtDeg(vanos.exhaustActualDeg)} / Target ${fmtDeg(vanos.exhaustTargetDeg)} (Δ ${exErr})` +
      `</div>` +
      `<div style="padding:8px;border:1px solid var(--border);border-radius:6px;">` +
      `<strong>DISA Intake Flap</strong><br/>` +
      `State: ${escapeHtml((snap.disa && snap.disa.state) || "Unknown")}<br/>` +
      `<span class="muted">Switchover threshold: ${(snap.disa && snap.disa.switchRpm) || 3750} RPM</span>` +
      `</div>` +
      `<div style="padding:8px;border:1px solid var(--border);border-radius:6px;">` +
      `<strong>Map-Controlled Thermostat</strong><br/>` +
      `Coolant: ${coolantStr} (Target ${targetStr})<br/>` +
      `<span class="muted">Heater PWM Duty: ${dutyStr}</span>` +
      `</div>` +
      `</div>` +
      `</div>`
    );
  }

  function initE85RamUi() {
    if (typeof document === "undefined") return;
    const $id = (id) => document.getElementById(id);

    const state = {
      frames: [],
      streaming: false,
      timerId: null,
    };

    function setBadge(el, text, ok) {
      if (!el) return;
      el.className = ok === true ? "maps-badge-ok" : ok === false ? "maps-badge-warn" : "muted";
      el.textContent = text;
    }

    function updateCsvButton() {
      const btn = $id("e85-ram-csv-btn");
      if (btn) btn.disabled = state.frames.length === 0;
    }

    $id("e85-dir-btn")?.addEventListener("click", async () => {
      const badge = $id("e85-dir-badge");
      const details = $id("e85-dir-details");
      try {
        const [mods, svcs] = await Promise.all([
          invokeTauri("list_e85_modules"),
          invokeTauri("list_e85_service_functions"),
        ]);
        setBadge(
          badge,
          `Loaded ${mods.length} E85 modules & ${svcs.length} unverified service stubs.`,
          true
        );
        if (details) {
          details.hidden = false;
          details.innerHTML = renderE85DirectoryHtml(mods, svcs);
        }
      } catch (err) {
        setBadge(badge, `E85 directory error: ${err.message || err}`, false);
      }
    });

    async function pollOnce() {
      const badge = $id("e85-ram-badge");
      const details = $id("e85-ram-details");
      try {
        const frame = await invokeTauri("poll_ms45_ram_once", { profileJson: null });
        state.frames.push(frame);
        updateCsvButton();
        setBadge(
          badge,
          `Captured ${state.frames.length} frame(s) — ${frame.channels.length} ch in ${frame.bursts_executed} KWP 0x23 burst(s).`,
          true
        );
        if (details) {
          details.hidden = false;
          details.textContent = formatRamSnapshot(frame);
        }
      } catch (err) {
        stopStreaming();
        setBadge(badge, `RAM poll error: ${err.message || err}`, false);
      }
    }

    function stopStreaming() {
      state.streaming = false;
      if (state.timerId !== null) {
        clearTimeout(state.timerId);
        state.timerId = null;
      }
      const btn = $id("e85-ram-stream-btn");
      if (btn) btn.textContent = "Start RAM Log (5 Hz)";
    }

    async function streamLoop() {
      if (!state.streaming) return;
      await pollOnce();
      if (state.streaming) {
        state.timerId = setTimeout(streamLoop, 200);
      }
    }

    $id("e85-ram-poll-btn")?.addEventListener("click", pollOnce);

    $id("e85-ram-stream-btn")?.addEventListener("click", () => {
      const btn = $id("e85-ram-stream-btn");
      if (state.streaming) {
        stopStreaming();
      } else {
        state.streaming = true;
        if (btn) btn.textContent = "Stop RAM Log";
        streamLoop();
      }
    });

    $id("e85-ram-csv-btn")?.addEventListener("click", () => {
      if (!state.frames.length) return;
      const csv = ramFramesToDatazapCsv(state.frames);
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const stamp = new Date().toISOString().replace(/[:.]/g, "-");
      a.href = url;
      a.download = `ms45_ram_log_${stamp}.csv`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });

    $id("e85-ram-clear-btn")?.addEventListener("click", () => {
      stopStreaming();
      state.frames = [];
      updateCsvButton();
      setBadge($id("e85-ram-badge"), "Cleared RAM log buffer (read-only KWP 0x23).", null);
      const details = $id("e85-ram-details");
      if (details) {
        details.hidden = true;
        details.textContent = "";
      }
    });

    // MS45 Binary Inspector
    $id("ms45-bin-inspect-btn")?.addEventListener("click", async () => {
      const pathInput = $id("ms45-bin-inspect-path");
      const badge = $id("ms45-bin-inspect-badge");
      const details = $id("ms45-bin-inspect-details");
      const binPath = (pathInput && pathInput.value ? pathInput.value : "").trim();
      if (!binPath) {
        setBadge(badge, "Enter a path to an MS45 .bin file first.", false);
        return;
      }
      try {
        const info = await invokeTauri("inspect_ms45_bin_file", { binPath });
        const fmt = formatMs45BinInfo(info);
        setBadge(badge, fmt.badge, fmt.ok);
        if (details) {
          details.hidden = false;
          details.textContent = fmt.text;
        }
      } catch (err) {
        setBadge(badge, `Binary inspect error: ${err.message || err}`, false);
      }
    });

    // BMW SP-Daten (.0PA / .0DA) Inspector
    $id("spdaten-inspect-btn")?.addEventListener("click", async () => {
      const inEl = $id("spdaten-in-paths");
      const badge = $id("spdaten-badge");
      const details = $id("spdaten-details");
      const paths = (inEl && inEl.value ? inEl.value : "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      if (!paths.length) {
        setBadge(badge, "Enter at least one .0PA or .0DA file path.", false);
        return;
      }
      try {
        const reports = [];
        for (const p of paths) {
          const sum = await invokeTauri("inspect_spdaten_file", { path: p });
          reports.push(formatSpDatenSummary(sum));
        }
        const allOk = reports.every((r) => r.ok);
        setBadge(
          badge,
          reports.length === 1 ? reports[0].badge : `Inspected ${reports.length} SP-Daten files.`,
          allOk
        );
        if (details) {
          details.hidden = false;
          details.textContent = reports.map((r) => r.text).join("\n\n");
        }
      } catch (err) {
        setBadge(badge, `SP-Daten inspect error: ${err.message || err}`, false);
      }
    });

    // BMW SP-Daten -> Flat .bin Converter
    $id("spdaten-convert-btn")?.addEventListener("click", async () => {
      const inEl = $id("spdaten-in-paths");
      const outEl = $id("spdaten-out-path");
      const layoutEl = $id("spdaten-layout");
      const badge = $id("spdaten-badge");
      const details = $id("spdaten-details");
      const inputPaths = (inEl && inEl.value ? inEl.value : "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const outputPath = (outEl && outEl.value ? outEl.value : "").trim();
      const layout = (layoutEl && layoutEl.value) || "ms45_full_1024k";
      if (!inputPaths.length || !outputPath) {
        setBadge(badge, "Enter both input .0PA/.0DA path(s) and an output .bin path.", false);
        return;
      }
      try {
        const rep = await invokeTauri("convert_spdaten_to_bin", {
          inputPaths,
          outputPath,
          layout,
          baseAddress: null,
        });
        const fmt = formatSpDatenConvertReport(rep);
        setBadge(badge, fmt.badge, fmt.ok);
        if (details) {
          details.hidden = false;
          details.textContent = fmt.text;
        }
      } catch (err) {
        setBadge(badge, `SP-Daten convert error: ${err.message || err}`, false);
      }
    });

    // INPA-Style M54 Guided Health Diagnostics (Demo + Live RAM)
    $id("m54-health-demo-btn")?.addEventListener("click", () => {
      const snap = buildDemoM54HealthSnapshot();
      setBadge($id("m54-health-badge"), "Loaded 2005 Z4 E85 M54B25 warm-idle health demo (offline).", true);
      const body = $id("m54-health-body");
      if (body) {
        body.hidden = false;
        body.innerHTML = renderM54HealthHtml(snap);
      }
    });

    $id("m54-health-live-btn")?.addEventListener("click", async () => {
      const badge = $id("m54-health-badge");
      const body = $id("m54-health-body");
      try {
        const frame = await invokeTauri("poll_ms45_ram_once", { profileJson: null });
        const snap = buildLiveM54HealthSnapshot(frame);
        setBadge(
          badge,
          `Refreshed M54 health from live KWP 0x23 RAM (${frame.channels.length} ch).`,
          snap.verified
        );
        if (body) {
          body.hidden = false;
          body.innerHTML = renderM54HealthHtml(snap);
        }
      } catch (err) {
        setBadge(badge, `Live health poll error: ${err.message || err}`, false);
      }
    });

    updateCsvButton();
    const atfCheckBtn = document.getElementById("zf5hp19-atf-check-btn");
    if (atfCheckBtn) {
      atfCheckBtn.addEventListener("click", function () {
        const inp = document.getElementById("zf5hp19-atf-temp-c");
        const out = document.getElementById("zf5hp19-atf-badge");
        const res = evaluateZf5hp19AtfFillWindow(inp ? inp.value : NaN);
        if (out) {
          out.textContent = res.message;
          out.style.color = res.ok ? "var(--ok, #4caf50)" : "var(--warn, #f59e0b)";
        }
      });
    }
  }

  return {
    AUTO_5HP19_SAFE_RPM_CEILING,
    formatE85Directory,
    renderE85DirectoryHtml,
    formatRamSnapshot,
    ramFramesToDatazapCsv,
    checkAutoRevLimitSafety,
    formatMs45BinInfo,
    formatSpDatenSummary,
    formatSpDatenConvertReport,
    buildDemoM54HealthSnapshot,
    buildLiveM54HealthSnapshot,
    renderM54HealthHtml,
    evaluateZf5hp19AtfFillWindow,
    classifyE85ServiceGroup,
    initE85RamUi,
  };
});
