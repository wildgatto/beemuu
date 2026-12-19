// E85 Workshop Tools — Live 15-Module DS2 Bus Scanner, .PRG Actuator Test Bench,
// and Offline EDIABAS 7.3.0 IFH.TRC Trace Analyzer.
// 100% CSP-safe (no inline handlers), dual browser + Node CommonJS export.
(function (root) {
  "use strict";

  const E85_MODULE_NAMES = {
    0x00: "GM5 / ZKE5",
    0x12: "DME MS45.0",
    0x18: "EGS (CAN/KWP)",
    0x29: "DSC MK60",
    0x32: "EGS 5HP19 (DS2)",
    0x37: "EPS Steering (EPS_85_2)",
    0x44: "EWS3",
    0x46: "CID Display",
    0x50: "MFL2 Steering Wheel",
    0x57: "LWS5 Steering Angle",
    0x5B: "IHKA85 Climate",
    0x60: "PDC Park Control",
    0x68: "RAD Radio",
    0x6A: "DSP Amplifier",
    0x72: "SM46 Seat Memory",
    0x80: "KOMBI85 Cluster",
    0x9C: "CVM IV Soft Top",
    0xA1: "SBSL85 Satellite L",
    0xA2: "SBSR85 Satellite R",
    0xA4: "SIM85 Airbag",
    0xAD: "STVL85 Door Sat L",
    0xAE: "STVR85 Door Sat R",
    0xC8: "TELIBUS2 Telephone",
    0xD0: "LSZ Light Center",
    0xE8: "RLS Rain/Light",
    0xF5: "SZM46 Switch Center",
  };

  const E85_ACTUATORS = [
    {
      id: "dme_fan_pwm",
      module: "DME MS45.0 (0x12)",
      bus: "KWP2000",
      name: "Cooling Fan PWM Duty Test",
      prg: "ms450ds0.prg: STEUERN_E_LUEFTER",
      wire: "30 C1 07 FF 00 0A",
      safety: "Ignition ON, engine OFF. Keep hands & tools clear of radiator fan blades.",
    },
    {
      id: "dme_disa_click",
      module: "DME MS45.0 (0x12)",
      bus: "KWP2000",
      name: "DISA Intake Flap Click Test",
      prg: "ms450ds0.prg: STEUERN_VIMDISA",
      wire: "30 E6 07 FF 00 0A",
      safety: "Ignition ON, engine OFF. Listen for a crisp click at the intake manifold.",
    },
    {
      id: "dme_icv_sweep",
      module: "DME MS45.0 (0x12)",
      bus: "KWP2000",
      name: "Idle Control Valve (ICV) Sweep",
      prg: "ms450ds0.prg: STEUERN_LL_STELLER",
      wire: "30 DD 07 FF 00 0A",
      safety: "Ignition ON, engine OFF. Cycles M54 rotary idle actuator.",
    },
    {
      id: "dme_tstat_heater",
      module: "DME MS45.0 (0x12)",
      bus: "KWP2000",
      name: "Map Thermostat Heater Pulse",
      prg: "ms450ds0.prg: STEUERN_KFK",
      wire: "30 C3 07 FF 00 0A",
      safety: "Ignition ON, engine OFF. Brief electrical pulse to map-controlled thermostat.",
    },
    {
      id: "kombi_gauge_sweep",
      module: "KOMBI85 (0x80)",
      bus: "DS2 (9600 8E1)",
      name: "Instrument Cluster Gauge & LED Sweep",
      prg: "kombi85.prg: STEUERN_SELBSTTEST",
      wire: "80 04 30 B4",
      safety: "Ignition ON, vehicle parked. Sweeps speedometer, tach, temp, fuel & warning LEDs.",
    },
    {
      id: "gm5_lock_pulse",
      module: "GM5 / ZKE3 (0x00)",
      bus: "DS2 (9600 8E1)",
      name: "Central Locking / Window Relay Pulse",
      prg: "zke3_gm5.prg: STEUERN_DIGITAL_GM3",
      wire: "00 06 0C 00 01 0B",
      safety: "Ignition ON, doors closed or clear of pinch zones.",
    },
    {
      id: "lsz_lamp_check",
      module: "LSZ / ALSZ (0xD0)",
      bus: "DS2 (9600 8E1)",
      name: "Exterior Lamp & Bulb Check Test",
      prg: "lsz_2.prg: STEUERN_IO",
      wire: "D0 06 0C 00 01 DB",
      safety: "Ignition ON, parked safely. Cycles LSZ exterior lamp output check.",
    },
    {
      id: "ihka_flap_sweep",
      module: "IHKA85 (0x5B)",
      bus: "DS2 (9600 8E1)",
      name: "Climate Vent Flap Sweep",
      prg: "ihka85.prg: STEUERN_KLAPPEN",
      wire: "5B 06 0C 11 01 41",
      safety: "Ignition ON, engine OFF. Cycles defroster, face, and footwell stepper flaps.",
    },
  ];

  const KWP_SERVICES = {
    0x10: "StartDiagnosticSession",
    0x11: "ECUReset",
    0x14: "ClearDiagnosticInformation",
    0x18: "ReadDTCByStatus",
    0x1A: "ReadEcuIdentification",
    0x21: "ReadDataByLocalIdentifier",
    0x22: "ReadDataByCommonIdentifier",
    0x23: "ReadMemoryByAddress",
    0x27: "SecurityAccess",
    0x30: "InputOutputControlByLocalId",
    0x31: "StartRoutineByLocalId",
    0x34: "RequestDownload",
    0x36: "TransferData",
    0x37: "RequestTransferExit",
    0x3E: "TesterPresent",
    0x7F: "NegativeResponse",
  };

  const KWP_NRC = {
    0x10: "generalReject",
    0x11: "serviceNotSupported",
    0x12: "subFunctionNotSupported",
    0x21: "busyRepeatRequest",
    0x22: "conditionsNotCorrect",
    0x31: "requestOutOfRange",
    0x33: "securityAccessDenied",
    0x35: "invalidKey",
    0x78: "responsePending",
  };

  const KNOWN_MS45_LOCAL_IDS = new Set([
    0x05, 0x06, 0x0A, 0x20, 0x41, 0x42, 0x43, 0x44, 0x49, 0x4C, 0x54, 0x55,
    0xA3, 0xDA, 0xDF, 0x02, 0x04, 0x07,
  ]);
  const KNOWN_MS45_DIDS = new Set([0x4003, 0x4006, 0x400A, 0x01F5, 0x0316, 0x043F]);
  const KNOWN_KWP_IO = new Set([0xC1, 0xC3, 0xC6, 0xCB, 0xCC, 0xCD, 0xCE, 0xCF, 0xD1, 0xDD, 0xE6]);
  const KNOWN_KWP_ROUTINES = new Set([0x20, 0x21, 0x25, 0x30, 0x83]);
  const KNOWN_DS2_CMDS = new Set([0x00, 0x04, 0x05, 0x0B, 0x0C, 0x12, 0x30, 0x43, 0xA0, 0xA2]);

  const SAMPLE_IFH_TRACE = [
    "; Sample EDIABAS IFH.TRC — 2005 BMW Z4 E85 (MS45.0 KWP2000 + EGS/LSZ DS2)",
    "12:04:11.012 SEND: 82 12 F1 21 05 AB",
    "12:04:11.045 RECV: 86 F1 12 61 05 00 07 6D 00 63",
    "12:04:11.210 SEND: 83 12 F1 22 40 03 EB",
    "12:04:11.255 RECV: 8F F1 12 62 40 03 00 05 FF FC 00 02 00 08 FF F9 00 03 3C",
    "12:04:12.010 SEND: 86 12 F1 30 E6 07 FF 00 0A AF",
    "12:04:12.044 RECV: 83 F1 12 70 E6 07 E3",
    "12:04:12.500 SEND: 82 12 F1 21 99 3F",
    "12:04:12.531 RECV: 83 F1 12 7F 21 31 57",
    "12:04:13.100 SEND: 32 05 04 00 33",
    "12:04:13.158 RECV: 32 07 A0 01 01 20 B5",
    "12:04:13.410 SEND: D0 06 0C 00 01 DB",
    "12:04:13.465 RECV: D0 05 A0 00 75",
  ].join("\n");

  function escHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function hexByte(n) {
    return (n & 0xFF).toString(16).toUpperCase().padStart(2, "0");
  }

  function extractHexBytesFromLine(line) {
    // Strip leading timestamp (e.g. 12:04:11.012) and direction labels
    let body = line.replace(/^\s*[\d:.+-]+\s+/, "");
    const dirMatch = body.match(/\b(SEND|TX|REQ|RECV|RX|RESP|>>|<<)\s*:?\s*(.*)$/i);
    let direction = "FRAME";
    if (dirMatch) {
      const tag = dirMatch[1].toUpperCase();
      direction = (tag === "SEND" || tag === "TX" || tag === "REQ" || tag === ">>") ? "TX" : "RX";
      body = dirMatch[2];
    }
    // Extract contiguous 2-hex-digit tokens (ignore ASCII preview columns after 2+ spaces or '|')
    const beforeAscii = body.split(/\s{2,}|\|/)[0];
    const tokens = beforeAscii.match(/\b[0-9A-Fa-f]{2}\b/g);
    if (!tokens || tokens.length < 4) return null;
    return {
      direction,
      bytes: tokens.map((t) => parseInt(t, 16)),
    };
  }

  function decodeKwpFrame(bytes, allowOmittedChecksum) {
    if (bytes.length < 4) return null;
    const fmt = bytes[0];
    const target = bytes[1];
    const source = bytes[2];
    // Disambiguate KWP2000 (tester=0xF1 in target or source) from KOMBI DS2 (addr=0x80)
    if (target !== 0xF1 && source !== 0xF1) return null;

    if (fmt === 0x80 || fmt === 0xB8) {
      if (bytes.length < 5) return null;
      const plen = bytes[3];
      if (plen === 0) return null;
      if (bytes.length >= 4 + plen + 1) {
        const payload = bytes.slice(4, 4 + plen);
        const expectedCs = bytes[4 + plen];
        // BMW-Fast (0xB8) uses 8-bit XOR checksum; ISO 14230 (0x80) uses 8-bit SUM.
        const calc = fmt === 0xB8
          ? bytes.slice(0, 4 + plen).reduce((a, b) => a ^ b, 0)
          : bytes.slice(0, 4 + plen).reduce((a, b) => (a + b) & 0xFF, 0);
        return { protocol: "KWP2000", target, source, payload, checksumOk: calc === expectedCs };
      }
      if (allowOmittedChecksum && bytes.length === 4 + plen) {
        return { protocol: "KWP2000", target, source, payload: bytes.slice(4, 4 + plen), checksumOk: true };
      }
      return null;
    }
    if ((fmt & 0xC0) === 0x80 && (fmt & 0x3F) > 0) {
      const plen = fmt & 0x3F;
      if (bytes.length >= 3 + plen + 1) {
        const payload = bytes.slice(3, 3 + plen);
        const expectedCs = bytes[3 + plen];
        const calc = bytes.slice(0, 3 + plen).reduce((a, b) => (a + b) & 0xFF, 0);
        return { protocol: "KWP2000", target, source, payload, checksumOk: calc === expectedCs };
      }
      if (allowOmittedChecksum && bytes.length === 3 + plen) {
        return { protocol: "KWP2000", target, source, payload: bytes.slice(3, 3 + plen), checksumOk: true };
      }
      return null;
    }
    return null;
  }

  function decodeDs2Frame(bytes, allowOmittedChecksum) {
    if (bytes.length < 3) return null;
    const addr = bytes[0];
    const totalLen = bytes[1];
    if (totalLen < 4) return null;
    if (bytes.length >= totalLen) {
      const frame = bytes.slice(0, totalLen);
      const calc = frame.slice(0, totalLen - 1).reduce((a, b) => a ^ b, 0);
      return {
        protocol: "DS2",
        target: addr,
        source: 0xF1,
        payload: frame.slice(2, totalLen - 1),
        checksumOk: calc === frame[totalLen - 1],
      };
    }
    if (allowOmittedChecksum && bytes.length === totalLen - 1) {
      return {
        protocol: "DS2",
        target: addr,
        source: 0xF1,
        payload: bytes.slice(2, totalLen - 1),
        checksumOk: true,
      };
    }
    return null;
  }

  function describeKwpPayload(payload) {
    if (!payload.length) return { summary: "Empty payload", unknown: false };
    const sid = payload[0];
    if (sid === 0x7F && payload.length >= 3) {
      const reqSid = payload[1];
      const nrc = payload[2];
      return {
        summary: `NRC 0x${hexByte(nrc)} (${KWP_NRC[nrc] || "unknown"}) for SID 0x${hexByte(reqSid)}`,
        unknown: false,
      };
    }
    const isPos = sid >= 0x40 && sid <= 0x7E && KWP_SERVICES[sid - 0x40];
    const baseSid = isPos ? sid - 0x40 : sid;
    const svcName = KWP_SERVICES[baseSid] || `SID_0x${hexByte(sid)}`;
    const prefix = isPos ? `Positive ${svcName}` : svcName;

    if (baseSid === 0x21 && payload.length >= 2) {
      const lid = payload[1];
      const known = KNOWN_MS45_LOCAL_IDS.has(lid);
      return {
        summary: `${prefix} local=0x${hexByte(lid)}`,
        unknown: !known,
        unknownTag: known ? null : `KWP 21 ${hexByte(lid)}`,
      };
    }
    if (baseSid === 0x22 && payload.length >= 3) {
      const did = (payload[1] << 8) | payload[2];
      const known = KNOWN_MS45_DIDS.has(did);
      return {
        summary: `${prefix} DID=0x${did.toString(16).toUpperCase().padStart(4, "0")}`,
        unknown: !known,
        unknownTag: known ? null : `KWP 22 ${hexByte(payload[1])}${hexByte(payload[2])}`,
      };
    }
    if (baseSid === 0x30 && payload.length >= 2) {
      const io = payload[1];
      const known = KNOWN_KWP_IO.has(io);
      return {
        summary: `${prefix} IO=0x${hexByte(io)}`,
        unknown: !known,
        unknownTag: known ? null : `KWP 30 ${hexByte(io)}`,
      };
    }
    if (baseSid === 0x31 && payload.length >= 2) {
      const rt = payload[1];
      const known = KNOWN_KWP_ROUTINES.has(rt);
      return {
        summary: `${prefix} routine=0x${hexByte(rt)}`,
        unknown: !known,
        unknownTag: known ? null : `KWP 31 ${hexByte(rt)}`,
      };
    }
    return {
      summary: `${prefix} [${payload.slice(1).map(hexByte).join(" ")}]`.trim(),
      unknown: !KWP_SERVICES[baseSid],
      unknownTag: KWP_SERVICES[baseSid] ? null : `KWP SID ${hexByte(sid)}`,
    };
  }

  function describeDs2Payload(payload) {
    if (!payload.length) return { summary: "Empty DS2 payload", unknown: false };
    const cmd = payload[0];
    const map = {
      0x00: "ReadIdent",
      0x04: "ReadDTCs",
      0x05: "ClearDTCs",
      0x0B: "ReadStatus",
      0x0C: "ActuatorControl",
      0x12: "ModuleReset",
      0x30: "ClusterSelfTest",
      0x43: "ResetAdaptations",
      0xA0: "ACK (OK)",
      0xA2: "InvalidCommand",
    };
    const known = KNOWN_DS2_CMDS.has(cmd);
    const label = map[cmd] || `DS2_CMD_0x${hexByte(cmd)}`;
    return {
      summary: `${label} [${payload.slice(1).map(hexByte).join(" ")}]`.trim(),
      unknown: !known,
      unknownTag: known ? null : `DS2 ${hexByte(cmd)}`,
    };
  }

  /**
   * Extract TX/RX telegrams from native EDIABAS 7.3.0 `_STD [ ts] SENDECUTEL`
   * trace blocks (joining multi-line hex continuations under INPUT:/OUTPUT:).
   */
  function extractEdiabasStdTelegrams(lines) {
    const out = [];
    let inSendEcuTel = false;
    let activeField = null; // "TX" | "RX" | null
    let activeLine = 0;
    let activeTokens = [];

    function flush() {
      if (activeField && activeTokens.length >= 3) {
        out.push({
          line: activeLine,
          direction: activeField,
          bytes: activeTokens.map((t) => parseInt(t, 16)),
          allowOmittedChecksum: activeField === "TX",
        });
      }
      activeField = null;
      activeTokens = [];
    }

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (!line.startsWith("_STD")) continue;

      const cmdMatch = line.match(
        /^_STD\s+\[\s*\d+\]\s+(OPEN|CLOSE|SETECUCOMM|SENDECUTEL|SETTELPARAMETER|STOPECUTELFREQUENT|GETBATTERY|GETIGNITION)\b/
      );
      if (cmdMatch) {
        flush();
        inSendEcuTel = cmdMatch[1] === "SENDECUTEL";
        continue;
      }
      if (!inSendEcuTel) continue;

      const fldMatch = line.match(/^_STD\s+\[\s*\d+\]\s+(INPUT|OUTPUT|ERROR):\s*(.*)$/);
      if (fldMatch) {
        flush();
        const kind = fldMatch[1];
        const rest = fldMatch[2].trim();
        if ((kind === "INPUT" || kind === "OUTPUT") && rest && rest !== "--") {
          activeField = kind === "INPUT" ? "TX" : "RX";
          activeLine = i + 1;
          const toks = rest.match(/\b[0-9A-Fa-f]{2}\b/g);
          if (toks) activeTokens.push(...toks);
        }
        continue;
      }
      if (/^_STD\s+\[\s*\d+\]\s+(?:I -> D|D -> I):/.test(line)) {
        flush();
        continue;
      }
      if (activeField) {
        const contMatch = line.match(/^_STD\s+([0-9A-Fa-f]{2}(?:\s+[0-9A-Fa-f]{2})*)\s*$/);
        if (contMatch) {
          activeTokens.push(...contMatch[1].trim().split(/\s+/));
        }
      }
    }
    flush();
    return out;
  }

  /**
   * Parse an EDIABAS IFH.TRC (native 7.3.0 `_STD SENDECUTEL` or line-oriented
   * `SEND:`/`RECV:` K-Line / DS2 hex log) into decoded frames and unknown-ID flags.
   */
  function parseIfhTrace(text) {
    const lines = String(text || "").split(/\r?\n/);
    const frames = [];
    const unknownSet = new Set();
    let kwpCount = 0;
    let ds2Count = 0;
    let badChecksumCount = 0;

    function recordFrame(lineNum, direction, bytes, allowOmittedChecksum) {
      const kwp = decodeKwpFrame(bytes, allowOmittedChecksum);
      const ds2 = !kwp ? decodeDs2Frame(bytes, allowOmittedChecksum) : null;
      const frame = kwp || ds2;
      if (!frame) return;

      if (frame.protocol === "KWP2000") kwpCount++;
      else ds2Count++;
      if (!frame.checksumOk) badChecksumCount++;

      const ecuAddr = frame.target === 0xF1 ? frame.source : frame.target;
      const moduleName = E85_MODULE_NAMES[ecuAddr] || `ECU 0x${hexByte(ecuAddr)}`;
      const desc = frame.protocol === "KWP2000"
        ? describeKwpPayload(frame.payload)
        : describeDs2Payload(frame.payload);

      if (desc.unknown && desc.unknownTag) {
        unknownSet.add(`${moduleName}: ${desc.unknownTag}`);
      }

      frames.push({
        line: lineNum,
        direction,
        protocol: frame.protocol,
        ecuAddress: `0x${hexByte(ecuAddr)}`,
        module: moduleName,
        rawHex: bytes.map(hexByte).join(" "),
        payloadHex: frame.payload.map(hexByte).join(" "),
        checksumOk: frame.checksumOk,
        summary: desc.summary,
        unknown: !!desc.unknown,
        unknownTag: desc.unknownTag || null,
      });
    }

    const isEdiabasStd = lines.some((l) => /^_STD\s+\[\s*\d+\]\s+SENDECUTEL\b/.test(l));
    if (isEdiabasStd) {
      const telegrams = extractEdiabasStdTelegrams(lines);
      for (const t of telegrams) {
        recordFrame(t.line, t.direction, t.bytes, t.allowOmittedChecksum);
      }
    } else {
      for (let i = 0; i < lines.length; i++) {
        const raw = lines[i].trim();
        if (!raw || raw.startsWith(";") || raw.startsWith("#") || raw.startsWith("//")) continue;
        const parsed = extractHexBytesFromLine(raw);
        if (!parsed) continue;
        recordFrame(i + 1, parsed.direction, parsed.bytes, false);
      }
    }

    return {
      frames,
      total: frames.length,
      kwpCount,
      ds2Count,
      badChecksumCount,
      unknowns: Array.from(unknownSet),
    };
  }

  function invokeTauri(cmd, args) {
    const t = root.__TAURI__;
    if (t && t.core && typeof t.core.invoke === "function") {
      return t.core.invoke(cmd, args || {});
    }
    return Promise.reject(new Error("Tauri IPC unavailable (running outside desktop shell)"));
  }

  function initWorkshopTools() {
    if (typeof document === "undefined") return;

    // --- 1. Live E85 DS2 Bus Scanner ---
    const ds2ScanBtn = document.getElementById("ista-ds2-scan");
    const ds2PortsBtn = document.getElementById("ista-ds2-refresh-ports");
    const ds2PortSel = document.getElementById("ista-ds2-port");
    const ds2Status = document.getElementById("ista-ds2-status");
    const ds2Out = document.getElementById("ista-ds2-out");

    async function refreshPorts() {
      if (!ds2PortSel) return;
      try {
        const ports = await invokeTauri("list_ports");
        const current = ds2PortSel.value;
        ds2PortSel.innerHTML = '<option value="">E85 DS2 Simulator (Offline / Safe)</option>';
        (ports || []).forEach((p) => {
          const opt = document.createElement("option");
          opt.value = p;
          opt.textContent = `${p} (Live 9600 8E1)`;
          ds2PortSel.appendChild(opt);
        });
        if (current) ds2PortSel.value = current;
      } catch (_e) {
        // Keep simulator option when outside Tauri
      }
    }

    function renderDs2ScanTable(entries) {
      if (!ds2Out) return;
      if (!entries || !entries.length) {
        ds2Out.innerHTML = '<p class="muted">No DS2 modules returned.</p>';
        return;
      }
      const responding = entries.filter((e) => e.responding).length;
      const totalFaults = entries.reduce((acc, e) => acc + (e.dtc_count || 0), 0);
      if (ds2Status) {
        ds2Status.textContent = `Scanned ${entries.length} E85 DS2 modules: ${responding} responding, ${totalFaults} stored fault(s).`;
      }
      let html = '<table class="data-table"><thead><tr><th>Addr</th><th>Module</th><th>PRG</th><th>Status</th><th>Faults</th><th>Actions</th></tr></thead><tbody>';
      entries.forEach((m) => {
        const addrHex = `0x${hexByte(m.address)}`;
        const statusTxt = m.responding ? "OK" : `No reply (${escHtml(m.error || "timeout")})`;
        const faultTxt = m.dtcs && m.dtcs.length
          ? m.dtcs.map((d) => `<code>${escHtml(d.module)}:${escHtml(d.code)}</code> ${escHtml(d.text)}`).join("<br>")
          : '<span class="muted">0 faults</span>';
        html += `<tr>
          <td><code>${addrHex}</code></td>
          <td><strong>${escHtml(m.prefix)}</strong> — ${escHtml(m.name)}</td>
          <td><code>${escHtml(m.prg)}</code></td>
          <td>${statusTxt}</td>
          <td>${faultTxt}</td>
          <td>
            <button type="button" class="btn btn-small" data-ds2-act="read" data-ds2-addr="${m.address}">Read</button>
            <button type="button" class="btn btn-small" data-ds2-act="clear" data-ds2-addr="${m.address}">Clear</button>
          </td>
        </tr>`;
      });
      html += "</tbody></table>";
      ds2Out.innerHTML = html;
      window.dispatchEvent(new CustomEvent("beemuu:ds2-scan", { detail: { entries } }));
    }

    async function runDs2Scan() {
      const port = ds2PortSel ? ds2PortSel.value : "";
      if (ds2Status) {
        ds2Status.textContent = port ? `Scanning 15 E85 DS2 modules on ${port} (9600 8E1)...` : "Scanning 15 E85 DS2 modules (Simulator)...";
      }
      try {
        const entries = await invokeTauri("ds2_scan_e85", { port: port || null });
        renderDs2ScanTable(entries);
      } catch (err) {
        if (ds2Status) ds2Status.textContent = `DS2 scan error: ${err}`;
      }
    }

    if (ds2ScanBtn) ds2ScanBtn.addEventListener("click", runDs2Scan);
    if (ds2PortsBtn) ds2PortsBtn.addEventListener("click", refreshPorts);
    if (ds2Out) {
      ds2Out.addEventListener("click", async (ev) => {
        const btn = ev.target.closest("button[data-ds2-act]");
        if (!btn) return;
        const act = btn.getAttribute("data-ds2-act");
        const addr = parseInt(btn.getAttribute("data-ds2-addr"), 10);
        const port = ds2PortSel ? ds2PortSel.value : "";
        try {
          if (act === "clear") {
            await invokeTauri("ds2_clear_dtcs", { address: addr, port: port || null });
            if (ds2Status) ds2Status.textContent = `Cleared DS2 fault memory on 0x${hexByte(addr)}. Re-scanning...`;
            await runDs2Scan();
          } else if (act === "read") {
            const dtcs = await invokeTauri("ds2_read_dtcs", { address: addr, port: port || null });
            if (ds2Status) {
              ds2Status.textContent = `0x${hexByte(addr)}: ${dtcs.length} fault(s)` +
                (dtcs.length ? ` — ${dtcs.map((d) => `${d.module}:${d.code}`).join(", ")}` : " (clean)");
            }
            window.dispatchEvent(new CustomEvent("beemuu:ds2-dtcs", { detail: { address: addr, dtcs } }));
          }
        } catch (err) {
          if (ds2Status) ds2Status.textContent = `DS2 ${act} error on 0x${hexByte(addr)}: ${err}`;
        }
      });
    }

    // --- 2. Interactive .PRG Actuator / I/O Test Bench ---
    const actBody = document.getElementById("ista-act-list");
    const actConfirm = document.getElementById("ista-act-confirm");
    const actLog = document.getElementById("ista-act-log");

    if (actBody) {
      let html = '<table class="data-table"><thead><tr><th>Module / Bus</th><th>Actuator Test</th><th>.PRG Job &amp; Wire Bytes</th><th>Safety Note</th><th>Run</th></tr></thead><tbody>';
      E85_ACTUATORS.forEach((a) => {
        html += `<tr>
          <td><strong>${escHtml(a.module)}</strong><br><span class="muted">${escHtml(a.bus)}</span></td>
          <td>${escHtml(a.name)}</td>
          <td><code>${escHtml(a.prg)}</code><br><code class="muted">${escHtml(a.wire)}</code></td>
          <td>${escHtml(a.safety)}</td>
          <td><button type="button" class="btn btn-small" data-act-id="${escHtml(a.id)}">Trigger</button></td>
        </tr>`;
      });
      html += "</tbody></table>";
      actBody.innerHTML = html;

      actBody.addEventListener("click", async (ev) => {
        const btn = ev.target.closest("button[data-act-id]");
        if (!btn) return;
        if (actConfirm && !actConfirm.checked) {
          if (actLog) {
            actLog.textContent = "Safety gate: check the Ignition ON / Engine OFF confirmation box before triggering any actuator.";
          }
          return;
        }
        const id = btn.getAttribute("data-act-id");
        const port = ds2PortSel ? ds2PortSel.value : "";
        if (actLog) actLog.textContent = `Running ${id}...`;
        try {
          const res = await invokeTauri("run_e85_actuator_test", {
            actuatorId: id,
            port: port || null,
          });
          if (actLog) {
            const modeTag = res.simulated ? "[SIM]" : "[LIVE]";
            actLog.textContent = `${modeTag} ${res.module} (${res.bus}) — ${res.status} | TX: ${res.command_hex} -> RX: ${res.response_hex}`;
          }
        } catch (err) {
          if (actLog) actLog.textContent = `Actuator test failed (${id}): ${err}`;
        }
      });
    }

    // --- 3. Offline IFH.TRC / EDIABAS Trace Analyzer ---
    const trcInput = document.getElementById("ista-ifh-text");
    const trcFile = document.getElementById("ista-ifh-file");
    const trcSampleBtn = document.getElementById("ista-ifh-sample");
    const trcParseBtn = document.getElementById("ista-ifh-parse");
    const trcSummary = document.getElementById("ista-ifh-summary");
    const trcOut = document.getElementById("ista-ifh-out");

    function renderTraceResult(res) {
      if (trcSummary) {
        trcSummary.textContent =
          `Decoded ${res.total} frame(s): ${res.kwpCount} KWP2000, ${res.ds2Count} DS2, ` +
          `${res.badChecksumCount} checksum error(s), ${res.unknowns.length} unknown PID/routine flag(s)` +
          (res.unknowns.length ? ` [${res.unknowns.join("; ")}]` : ".");
      }
      if (!trcOut) return;
      if (!res.frames.length) {
        trcOut.innerHTML = '<p class="muted">No KWP2000 or DS2 frames detected. Paste hex lines with SEND:/RECV: or click "Load Sample E85 IFH.TRC".</p>';
        return;
      }
      let html = '<table class="data-table"><thead><tr><th>Line</th><th>Dir</th><th>Bus</th><th>Module</th><th>Decoded Service / Status</th><th>CS</th><th>Raw Hex</th></tr></thead><tbody>';
      res.frames.forEach((f) => {
        const flag = f.unknown ? ' <strong>[UNMAPPED]</strong>' : "";
        const cs = f.checksumOk ? "OK" : "BAD";
        html += `<tr>
          <td>${f.line}</td>
          <td><code>${escHtml(f.direction)}</code></td>
          <td>${escHtml(f.protocol)}</td>
          <td><strong>${escHtml(f.module)}</strong> (<code>${escHtml(f.ecuAddress)}</code>)</td>
          <td>${escHtml(f.summary)}${flag}</td>
          <td>${cs}</td>
          <td><code>${escHtml(f.rawHex)}</code></td>
        </tr>`;
      });
      html += "</tbody></table>";
      trcOut.innerHTML = html;
    }

    if (trcSampleBtn && trcInput) {
      trcSampleBtn.addEventListener("click", () => {
        trcInput.value = SAMPLE_IFH_TRACE;
        renderTraceResult(parseIfhTrace(trcInput.value));
      });
    }
    if (trcParseBtn && trcInput) {
      trcParseBtn.addEventListener("click", () => {
        renderTraceResult(parseIfhTrace(trcInput.value));
      });
    }
    if (trcFile && trcInput) {
      trcFile.addEventListener("change", () => {
        const file = trcFile.files && trcFile.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          trcInput.value = String(reader.result || "");
          renderTraceResult(parseIfhTrace(trcInput.value));
        };
        reader.readAsText(file);
      });
    }

    refreshPorts();
  }

  const api = {
    E85_MODULE_NAMES,
    E85_ACTUATORS,
    SAMPLE_IFH_TRACE,
    parseIfhTrace,
    initWorkshopTools,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    root.E85WorkshopTools = api;
    if (typeof document !== "undefined") {
      if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initWorkshopTools);
      } else {
        initWorkshopTools();
      }
    }
  }
})(typeof window !== "undefined" ? window : globalThis);
