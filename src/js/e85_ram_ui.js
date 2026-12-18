/* E85 Z4 Chassis Directory, Native MS45 KWP 0x23 RAM Logger (with Datazap CSV
 * export), and ZF 5HP19 Automatic Rev-Limit Safety Guard (Milestone 8 #4).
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
          details.textContent = formatE85Directory(mods, svcs);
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

    updateCsvButton();
  }

  return {
    AUTO_5HP19_SAFE_RPM_CEILING,
    formatE85Directory,
    formatRamSnapshot,
    ramFramesToDatazapCsv,
    checkAutoRevLimitSafety,
    initE85RamUi,
  };
});
