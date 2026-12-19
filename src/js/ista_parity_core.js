"use strict";

/*
 * ISTA+ Parity Core — pure, zero-DOM engines for:
 *   1. Persistent KL30 / KL15 terminal voltage & bus health classifier
 *   2. Interactive E85 Z4 13-ECU Bus Topology Tree + SVG renderer + Pre/Post DTC clear diff
 *   3. Offline E85 Z4 / M54B25 / ZF 5HP19 Workshop Reference (AZD torques, SBT fluids,
 *      fuses/relays, PIB pinouts, ABL guided test plans)
 *   4. E85 Body-Module Coding Studio (NCS Expert .TRC/.MAN parser, diff, serializer &
 *      BMW Vehicle Order VO/FA decoder)
 *
 * 100% CSP-safe: no eval, no new Function, no inline event handlers.
 */

(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.IstaParityCore = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // =========================================================================
  // 1. KL30 / KL15 Terminal Voltage & Bus Health Classifier
  // =========================================================================
  function evaluateTerminalStatus(kl30Volts, kl15On, busLabel) {
    const v = Number(kl30Volts);
    const hasVoltage = Number.isFinite(v) && v > 0;
    let severity = "unknown";
    let badgeText = "No Read";
    let advice = "Connect adapter or select a simulator voltage state.";
    let flashSafe = false;

    if (hasVoltage) {
      if (v >= 13.4 && v <= 14.8) {
        severity = "ok";
        badgeText = "Charging / PSU";
        advice = "Stable supply voltage — safe for diagnostics, coding, and flashing.";
        flashSafe = true;
      } else if (v >= 12.5 && v < 13.4) {
        severity = "ok";
        badgeText = "Flash-Safe";
        advice = "Meets 12.5 V pre-flash minimum; attach a regulated PSU for long writes.";
        flashSafe = true;
      } else if (v >= 11.8 && v < 12.5) {
        severity = "warn";
        badgeText = "Caution (<12.5V)";
        advice = "Safe for read-only scans; connect a battery maintainer before coding or flashing.";
        flashSafe = false;
      } else if (v > 14.8) {
        severity = "crit";
        badgeText = "Over-Voltage";
        advice = "Voltage exceeds 14.8 V — check alternator voltage regulator before connecting.";
        flashSafe = false;
      } else {
        severity = "crit";
        badgeText = "Low Battery";
        advice = "Below 11.8 V — writes blocked to prevent ECU corruption. Charge battery first.";
        flashSafe = false;
      }
    }

    return {
      kl30Volts: hasVoltage ? Number(v.toFixed(2)) : null,
      kl15On: Boolean(kl15On),
      busLabel: busLabel || "Offline / Sim",
      severity,
      badgeText,
      advice,
      flashSafe,
    };
  }

  // =========================================================================
  // 2. Interactive E85 Z4 Bus Topology Tree & Pre/Post Fault-Clear Diff
  // =========================================================================
  const E85_TOPOLOGY_NODES = Object.freeze([
    // K-Line Powertrain (OBD Pin 7/8 bridged)
    { id: "DME", addr: "0x12", bus: "K-Line Powertrain", name: "Siemens MS45.0", desc: "M54B25 Engine Control (DME)", col: 0, row: 0 },
    { id: "EGS", addr: "0x32", bus: "K-Line Powertrain", name: "ZF 5HP19 EGS", desc: "Automatic Transmission Control (GS8.60.4)", col: 1, row: 0 },
    { id: "DSC", addr: "0x29", bus: "K-Line Powertrain", name: "MK60 DSC / ABS", desc: "Dynamic Stability Control & SAS", col: 2, row: 0 },
    { id: "EPS", addr: "0x37", bus: "K-Line Powertrain", name: "Column EPS", desc: "Electric Power Steering", col: 3, row: 0 },
    { id: "EWS", addr: "0x44", bus: "K-Line Powertrain", name: "EWS3 Immobiliser", desc: "Drive-Away Protection & Rolling Code", col: 4, row: 0 },
    // K-Bus Body (Gateway via KOMBI / GM5)
    { id: "GM5", addr: "0x00", bus: "K-Bus Body", name: "GM5 / ZKE", desc: "General Module 5 (Locks, Windows, Wipers)", col: 0, row: 1 },
    { id: "KOMBI", addr: "0x80", bus: "K-Bus Body", name: "IKE / KOMBI", desc: "Instrument Cluster & K-Bus Gateway", col: 1, row: 1 },
    { id: "IHKA", addr: "0x5B", bus: "K-Bus Body", name: "IHKA Climate", desc: "Automatic A/C & Heater Flaps", col: 2, row: 1 },
    { id: "CVM", addr: "0x9C", bus: "K-Bus Body", name: "CVM IV Soft Top", desc: "Convertible Top Hydraulic Module", col: 3, row: 1 },
    { id: "MRS", addr: "0xA4", bus: "K-Bus Body", name: "SIM / MRS Airbag", desc: "Safety & Information / Airbag System", col: 4, row: 1 },
    { id: "CID", addr: "0x46", bus: "K-Bus Body", name: "CID Display", desc: "Folding Navigation Display (if fitted)", col: 0, row: 2 },
    { id: "PDC", addr: "0x60", bus: "K-Bus Body", name: "PDC Park", desc: "Rear Park Distance Control (if fitted)", col: 1, row: 2 },
    { id: "RAD", addr: "0x68", bus: "K-Bus Body", name: "RAD / DSP", desc: "Business CD / Carver HiFi DSP", col: 2, row: 2 },
  ]);

  function buildDemoE85TopologyState() {
    return {
      timestamp: new Date().toISOString(),
      vehicle: "2005 BMW Z4 2.5i Roadster (E85 M54B25 / MS45.0 / ZF 5HP19)",
      nodes: E85_TOPOLOGY_NODES.map(n => {
        if (n.id === "DME") {
          return Object.assign({}, n, {
            status: "fault",
            dtcs: [
              { code: "2882", severity: "active", text: "Fuel trim bank 1 permissible range exceeded (lean)", persistent: true },
              { code: "279C", severity: "intermittent", text: "Thermostat map cooling activation — open circuit", persistent: false },
            ],
          });
        }
        if (n.id === "EGS") {
          return Object.assign({}, n, {
            status: "warn",
            dtcs: [
              { code: "FC048", severity: "intermittent", text: "Torque converter clutch — excessive slip (stored)", persistent: false },
            ],
          });
        }
        if (n.id === "CVM") {
          return Object.assign({}, n, {
            status: "warn",
            dtcs: [
              { code: "A68E", severity: "intermittent", text: "Soft-top hydraulic pump thermal protection triggered", persistent: false },
            ],
          });
        }
        if (n.id === "CID") {
          return Object.assign({}, n, { status: "unresponsive", dtcs: [] });
        }
        return Object.assign({}, n, { status: "ok", dtcs: [] });
      }),
    };
  }

  const KLINE_ADDR_TO_NODE_ID = Object.freeze({
    0x12: "DME",
    0x18: "EGS",
    0x32: "EGS",
    0x29: "DSC",
    0x19: "DSC",
    0x37: "EPS",
    0x30: "EPS",
    0x44: "EWS",
    0x60: "KOMBI",
    0x78: "IHKA",
    0xA4: "MRS",
    0x01: "MRS",
    0x64: "PDC",
    0x70: "RAD",
  });

  const DS2_ADDR_TO_NODE_ID = Object.freeze({
    0x32: "EGS",
    0x44: "EWS",
    0x00: "GM5",
    0x80: "KOMBI",
    0x5B: "IHKA",
    0x9C: "CVM",
    0x46: "CID",
    0x60: "PDC",
    0x68: "RAD",
  });

  function buildEmptyLiveTopologyState() {
    return {
      timestamp: new Date().toISOString(),
      vehicle: "Live BMW E85 Z4 Session",
      isLive: true,
      liveSources: {
        klineScanned: false,
        klineResponding: 0,
        ds2Scanned: false,
        ds2Responding: 0,
        ds2Total: 0,
        ds2Faults: 0,
      },
      nodes: E85_TOPOLOGY_NODES.map(n => Object.assign({}, n, {
        status: "unresponsive",
        dtcs: [],
        ident: "",
      })),
    };
  }

  function normalizeLiveDtcs(rawDtcs, fallbackPrefix) {
    if (!Array.isArray(rawDtcs)) return [];
    return rawDtcs.map(d => {
      const code = d.module && d.code
        ? `${d.module}:${d.code}`
        : String(d.code || (fallbackPrefix ? `${fallbackPrefix}:??` : "??"));
      const text = String(d.description || d.text || "Stored fault");
      const statusByte = typeof d.status === "number" ? d.status : 0;
      const isActive = (statusByte & 0x41) !== 0 || /active|current/i.test(String(d.status || ""));
      return {
        code,
        severity: isActive ? "active" : "intermittent",
        text,
        persistent: isActive,
      };
    });
  }

  function mergeLiveScansIntoTopology(baseState, payload) {
    const src = (baseState && baseState.isLive)
      ? {
          timestamp: new Date().toISOString(),
          vehicle: baseState.vehicle || "Live BMW E85 Z4 Session",
          isLive: true,
          liveSources: Object.assign({
            klineScanned: false,
            klineResponding: 0,
            ds2Scanned: false,
            ds2Responding: 0,
            ds2Total: 0,
            ds2Faults: 0,
          }, baseState.liveSources || {}),
          nodes: (baseState.nodes || E85_TOPOLOGY_NODES).map(n => Object.assign({}, n, {
            dtcs: Array.isArray(n.dtcs) ? n.dtcs.map(d => Object.assign({}, d)) : [],
          })),
        }
      : buildEmptyLiveTopologyState();

    const byId = new Map(src.nodes.map(n => [n.id, n]));
    const p = payload || {};

    if (Array.isArray(p.vehicleModules)) {
      src.liveSources.klineScanned = true;
      src.liveSources.klineResponding = p.vehicleModules.filter(m => m && m.present).length;
      for (const m of p.vehicleModules) {
        if (!m || typeof m.address !== "number") continue;
        const nodeId = KLINE_ADDR_TO_NODE_ID[m.address];
        if (!nodeId) continue;
        const node = byId.get(nodeId);
        if (!node) continue;
        // Don't clobber an already-present module with an absent alternate address (e.g. 0x30 vs 0x37)
        if (!m.present && node.status !== "unresponsive") continue;
        if (!m.present) {
          node.status = "unresponsive";
          continue;
        }
        node.addr = `0x${m.address.toString(16).toUpperCase().padStart(2, "0")}`;
        if (m.ident) node.ident = String(m.ident);
        const fc = typeof m.fault_count === "number" ? m.fault_count : 0;
        if (fc === 0) {
          node.status = "ok";
          node.dtcs = [];
        } else {
          node.status = "fault";
          if (!node.dtcs || node.dtcs.length !== fc) {
            node.dtcs = Array.from({ length: fc }, (_, idx) => ({
              code: `${node.id}:#${idx + 1}`,
              severity: "active",
              text: "Fault present — open Diagnostics and read fault memory for full text",
              persistent: true,
            }));
          }
        }
      }
    }

    if (Array.isArray(p.ds2Entries)) {
      src.liveSources.ds2Scanned = true;
      src.liveSources.ds2Total = p.ds2Entries.length;
      src.liveSources.ds2Responding = p.ds2Entries.filter(e => e && e.responding).length;
      src.liveSources.ds2Faults = p.ds2Entries.reduce((acc, e) => acc + ((e && e.dtc_count) || 0), 0);
      for (const e of p.ds2Entries) {
        if (!e || typeof e.address !== "number") continue;
        const nodeId = DS2_ADDR_TO_NODE_ID[e.address];
        if (!nodeId) continue;
        const node = byId.get(nodeId);
        if (!node) continue;
        if (!e.responding) {
          node.status = "unresponsive";
          node.dtcs = [];
          continue;
        }
        node.addr = `0x${e.address.toString(16).toUpperCase().padStart(2, "0")}`;
        if (e.prg) node.ident = e.prg;
        const dtcs = normalizeLiveDtcs(e.dtcs, e.prefix || node.id);
        node.dtcs = dtcs;
        if (dtcs.length === 0) {
          node.status = "ok";
        } else {
          node.status = dtcs.some(d => d.severity === "active") ? "fault" : "warn";
        }
      }
    }

    if (p.faultRead && typeof p.faultRead.address === "number") {
      const addr = p.faultRead.address;
      const isDs2 = Boolean(p.faultRead.isDs2);
      const nodeId = isDs2
        ? DS2_ADDR_TO_NODE_ID[addr]
        : (KLINE_ADDR_TO_NODE_ID[addr] || DS2_ADDR_TO_NODE_ID[addr]);
      if (nodeId && byId.has(nodeId)) {
        const node = byId.get(nodeId);
        const dtcs = normalizeLiveDtcs(p.faultRead.dtcs, node.id);
        node.dtcs = dtcs;
        node.status = dtcs.length === 0
          ? "ok"
          : (dtcs.some(d => d.severity === "active") ? "fault" : "warn");
      }
    }

    return src;
  }

  function simulateClearAllDtcs(state) {
    const nextNodes = (state.nodes || []).map(n => {
      if (n.status === "unresponsive") {
        return Object.assign({}, n, { dtcs: [] });
      }
      const remaining = (n.dtcs || []).filter(d => d.persistent);
      const nextStatus = remaining.length === 0
        ? "ok"
        : (remaining.some(d => d.severity === "active") ? "fault" : "warn");
      return Object.assign({}, n, { status: nextStatus, dtcs: remaining });
    });
    return {
      timestamp: new Date().toISOString(),
      vehicle: state.vehicle,
      nodes: nextNodes,
    };
  }

  function diffTopologySnapshots(beforeState, afterState) {
    const beforeMap = new Map((beforeState.nodes || []).map(n => [n.id, n]));
    const rows = [];
    let clearedCount = 0;
    let remainingCount = 0;

    for (const afterNode of (afterState.nodes || [])) {
      const beforeNode = beforeMap.get(afterNode.id) || { dtcs: [], status: "unknown" };
      const beforeCodes = new Set((beforeNode.dtcs || []).map(d => d.code));
      const afterCodes = new Set((afterNode.dtcs || []).map(d => d.code));
      const cleared = (beforeNode.dtcs || []).filter(d => !afterCodes.has(d.code));
      const persisted = (afterNode.dtcs || []).filter(d => beforeCodes.has(d.code));
      const added = (afterNode.dtcs || []).filter(d => !beforeCodes.has(d.code));

      clearedCount += cleared.length;
      remainingCount += persisted.length + added.length;

      if (cleared.length || persisted.length || added.length || beforeNode.status !== afterNode.status) {
        rows.push({
          id: afterNode.id,
          addr: afterNode.addr,
          beforeStatus: beforeNode.status,
          afterStatus: afterNode.status,
          cleared,
          persisted,
          added,
        });
      }
    }
    return { clearedCount, remainingCount, rows };
  }

  function renderTopologyTreeSvg(state, selectedId) {
    const nodes = (state && state.nodes) || [];
    const width = 760;
    const height = 290;
    const boxW = 132;
    const boxH = 56;
    const padX = 18;
    const gapX = 16;
    const rowY = [34, 134, 212];

    const colors = {
      ok: { fill: "#14532d", stroke: "#22c55e", text: "#dcfce7", label: "OK" },
      warn: { fill: "#713f12", stroke: "#f59e0b", text: "#fef3c7", label: "STORED" },
      fault: { fill: "#7f1d1d", stroke: "#ef4444", text: "#fee2e2", label: "FAULT" },
      unresponsive: { fill: "#334155", stroke: "#94a3b8", text: "#cbd5e1", label: "N/A" },
    };

    const parts = [];
    parts.push(`<svg viewBox="0 0 ${width} ${height}" width="100%" height="290" role="img" aria-label="E85 Z4 ECU Bus Topology Tree" style="background:var(--bg-subtle,#0f172a);border-radius:8px;border:1px solid var(--border,#334155);">`);
    // Bus spine lines
    parts.push(`<text x="18" y="20" fill="#93c5fd" font-size="11" font-weight="700" font-family="monospace">K-LINE POWERTRAIN (OBD PINS 7/8)</text>`);
    parts.push(`<line x1="18" y1="62" x2="742" y2="62" stroke="#3b82f6" stroke-width="2" stroke-dasharray="4 3" opacity="0.6" />`);
    parts.push(`<text x="18" y="120" fill="#fcd34d" font-size="11" font-weight="700" font-family="monospace">K-BUS BODY GATEWAY (KOMBI 0x80 / GM5 0x00)</text>`);
    parts.push(`<line x1="18" y1="162" x2="742" y2="162" stroke="#f59e0b" stroke-width="2" stroke-dasharray="4 3" opacity="0.6" />`);
    parts.push(`<line x1="18" y1="240" x2="450" y2="240" stroke="#f59e0b" stroke-width="2" stroke-dasharray="4 3" opacity="0.45" />`);
    // Gateway vertical link between DME/KOMBI
    parts.push(`<line x1="232" y1="90" x2="232" y2="134" stroke="#a855f7" stroke-width="2.5" opacity="0.85" />`);

    for (const n of nodes) {
      const x = padX + n.col * (boxW + gapX);
      const y = rowY[n.row] || 34;
      const c = colors[n.status] || colors.unresponsive;
      const isSelected = selectedId === n.id;
      const strokeW = isSelected ? 3 : 1.5;
      const dtcCount = (n.dtcs || []).length;
      const badge = dtcCount > 0 ? `${dtcCount} DTC` : c.label;

      parts.push(`<g class="ista-topo-node" data-ecu-id="${escapeHtml(n.id)}" style="cursor:pointer;">`);
      parts.push(`<rect x="${x}" y="${y}" width="${boxW}" height="${boxH}" rx="6" fill="${c.fill}" stroke="${isSelected ? "#38bdf8" : c.stroke}" stroke-width="${strokeW}" />`);
      parts.push(`<text x="${x + 8}" y="${y + 18}" fill="${c.text}" font-size="12" font-weight="700" font-family="monospace">${escapeHtml(n.id)} (${escapeHtml(n.addr)})</text>`);
      parts.push(`<text x="${x + 8}" y="${y + 34}" fill="${c.text}" font-size="10" opacity="0.9">${escapeHtml(n.name.slice(0, 18))}</text>`);
      parts.push(`<text x="${x + 8}" y="${y + 49}" fill="${c.stroke}" font-size="10" font-weight="700" font-family="monospace">${escapeHtml(badge)}</text>`);
      parts.push(`</g>`);
    }

    parts.push(`</svg>`);
    return parts.join("");
  }

  // =========================================================================
  // 3. Offline E85 Z4 / M54B25 / ZF 5HP19 Workshop Reference (ISTA REP/AZD/SBT/PIB/ABL)
  // =========================================================================
  const E85_WORKSHOP_REFERENCE = Object.freeze({
    torques: [
      { component: "Wheel lug bolts (M12x1.5)", spec: "120 Nm (89 lb-ft)", system: "Chassis", note: "Clean threads, dry torque, star pattern" },
      { component: "Spark plugs (NGK BKR6EQUP)", spec: "25 Nm (18 lb-ft)", system: "M54 Engine", note: "Cold cylinder head; no anti-seize on plated threads" },
      { component: "Valve cover nuts (M6)", spec: "10 Nm (7.4 lb-ft)", system: "M54 Engine", note: "Center-out sequence; replace rubber grommets" },
      { component: "Engine oil drain plug (M12)", spec: "25 Nm (18 lb-ft)", system: "M54 Engine", note: "Always use new crush washer" },
      { component: "Oil filter housing cap", spec: "25 Nm (18 lb-ft)", system: "M54 Engine", note: "Lubricate new O-rings with fresh oil" },
      { component: "VANOS oil line banjo bolt", spec: "32 Nm (24 lb-ft)", system: "M54 Engine", note: "Use two new aluminum crush washers" },
      { component: "Thermostat housing bolts (M6)", spec: "10 Nm (7.4 lb-ft)", system: "Cooling", note: "Verify map-thermostat plug latches cleanly" },
      { component: "Water pump bolts / pulley (M6)", spec: "10 Nm (7.4 lb-ft)", system: "Cooling", note: "Loosen pulley bolts before removing belt" },
      { component: "Intake manifold nuts (M7)", spec: "15 Nm (11 lb-ft)", system: "M54 Engine", note: "Inspect CCV hoses and DISA O-ring while off" },
      { component: "Front brake caliper carrier (M12)", spec: "110 Nm (81 lb-ft)", system: "Brakes", note: "Clean bolts; inspect rotor runout" },
      { component: "Brake caliper guide pins (7 mm hex)", spec: "30 Nm (22 lb-ft)", system: "Brakes", note: "Do not grease rubber bushings with petroleum grease" },
      { component: "ZF 5HP19 oil pan bolts (T27)", spec: "10 Nm (7.4 lb-ft)", system: "ZF 5HP19", note: "Cross-pattern tightening; do not over-torque aluminum" },
      { component: "ZF 5HP19 drain / fill plug", spec: "35 Nm / 80 Nm", system: "ZF 5HP19", note: "Fill plug checked at 30–50 °C ATF, engine idling in P" },
      { component: "Rear differential drain / fill plug", spec: "60 Nm (44 lb-ft)", system: "Drivetrain", note: "Always crack fill plug loose BEFORE opening drain plug" },
    ],
    fluids: [
      { system: "Engine Oil (M54B25)", spec: "BMW LL-01 5W-30 or 5W-40 full synthetic", capacity: "6.5 L (6.9 qt)", note: "Check warm 5 min after shutdown on level ground" },
      { system: "Engine Coolant", spec: "BMW Blue (G48 / HT-12) 50/50 with distilled water", capacity: "8.4 L", note: "Bleed via expansion tank bleed screw with heater on max" },
      { system: "ZF 5HP19 Automatic Transmission", spec: "Esso / Mobil ATF LT 71141 (or ZF Lifeguard 5)", capacity: "4.0–5.0 L drain/fill (~9.0 L dry)", note: "CRITICAL: Final level set at 30–50 °C ATF with engine idling" },
      { system: "Rear Differential (Open)", spec: "75W-90 Synthetic GL-5 (Castrol SAF-XO)", capacity: "1.1 L", note: "Fill until steady trickle from upper fill hole" },
      { system: "Brake / Clutch Hydraulic", spec: "DOT 4 Low Viscosity (BMW DOT 4 LV)", capacity: "~1.0 L flush", note: "Bleed RR -> RL -> FR -> FL; use DSC bleed routine if air enters pump" },
      { system: "A/C Refrigerant (IHKA)", spec: "R134a + PAG oil", capacity: "740 g ± 10 g", note: "Verify under-hood sticker on core support" },
    ],
    fuses: [
      { location: "Glovebox F20", rating: "20 A", circuit: "Fuel Pump (EKP) & Relay", note: "Check here first on crank/no-start" },
      { location: "Glovebox F30", rating: "5 A", circuit: "OBD-II Diagnostic Socket (KL30)", note: "If K+DCAN cable LED stays dark, check F30" },
      { location: "Glovebox F37", rating: "30 A", circuit: "Electric Cooling Fan / Aux Fan", note: "Test PWM activation via Service Functions" },
      { location: "Glovebox F43", rating: "5 A / 10 A", circuit: "KOMBI / IKE & K-Bus Power", note: "Powers instrument cluster gateway" },
      { location: "Glovebox F49 / F52", rating: "30 A / 25 A", circuit: "GM5 Central Locking & Power Windows", note: "GM5 relay wear causes intermittent door locks" },
      { location: "Glovebox F15 / F28", rating: "30 A / 5 A", circuit: "CVM IV Convertible Soft Top Pump & Logic", note: "Check if top motor draws high current from water ingress" },
      { location: "E-Box (Engine Bay)", rating: "5× 20A–30A", circuit: "DME MS45.0 Main Relay, Coils, Injectors, O2 Heaters", note: "Water-tight black box on passenger firewall" },
    ],
    pinouts: [
      { connector: "OBD-II 16-Pin (Under Dash)", pins: "Pin 16 = +12V (KL30), Pins 4 & 5 = GND, Pin 7 = Powertrain K-Line (DME/EGS), Pin 8 = Body/Chassis K-Line (DSC/EPS/EWS/GM5)", note: "2005 E85 requires Pin 7+8 bridged on K+DCAN cable" },
      { connector: "MS45.0 X60001 (9-Pin Power/Comm)", pins: "Pins 1, 7, 8 = +12V (KL30/KL87/KL15), Pins 5, 6 = GND, Pin 3 = K-Line Diagnostic", note: "Bench power & read-only KWP 0x1A/0x23 pinout" },
      { connector: "MS45.0 X60002–X60005", pins: "X60002: Ignition coils/ground; X60003: Injectors/VANOS/DISA/sensors; X60004: Chassis/CAN/EWS/pedal; X60005: O2 sensors", note: "Verify MS45.0 (narrowband) vs MS45.1 (wideband) before swapping" },
      { connector: "ZF 5HP19 EGS (0x18)", pins: "CAN-H/L to DME & DSC, K-Line diagnostic to Pin 7, 7 solenoid outputs (EDS1–5, MV1–3), ATF NTC temp sensor", note: "Located inside engine-bay E-Box beside DME" },
      { connector: "CVM IV Soft Top Pump", pins: "2-pin heavy power motor (reversing polarity for open/close), Hall sensors on latch & rear shelf microswitch", note: "Pump sits in left rear fender well — keep drain plug clear!" },
    ],
    testplans: [
      {
        id: "abl_m54_lean",
        title: "ABL: M54B25 Lean Fuel Trims (2882 / 2883 / P0171 / P0174)",
        trigger: "LTFT > +8% on both banks at idle, dropping near 0% at 2,500 RPM",
        steps: [
          "1. Check STFT & LTFT Banks 1 & 2 at warm idle vs. 2,500 RPM steady cruise in Live Data.",
          "2. If trims drop toward 0% at higher RPM, suspect an unmetered vacuum leak (not fuel pressure).",
          "3. Inspect lower intake boot (F-connector tear), DISA O-ring, CCV hoses, and rear intake manifold rubber caps.",
          "4. Smoke-test intake tract at 1–2 PSI; repair leaks and run 'Reset All DME Adaptations' in Service Functions.",
        ],
      },
      {
        id: "abl_m54_vanos_disa",
        title: "ABL: Double-VANOS Sluggishness & DISA Flap Check",
        trigger: "Low-end torque loss, rough cold idle, or rattle near intake manifold",
        steps: [
          "1. Open M54 Guided Health Diagnostics and compare Intake/Exhaust VANOS Actual vs. Target across 1,500–4,000 RPM.",
          "2. Lag > 5° or oscillation indicates hardened Beisan-style Viton piston seals or sticking solenoid.",
          "3. Remove DISA valve (2× T40 Torx) and verify zero play in the flapper pin and intact vacuum diaphragm hold.",
          "4. After service, run VANOS adaptation reset and confirm smooth idle roughness across all 6 cylinders.",
        ],
      },
      {
        id: "abl_5hp19_tcc",
        title: "ABL: ZF 5HP19 Torque Converter Clutch Slip (FC048 / P0741)",
        trigger: "RPM flare at 50–65 mph light throttle or stored FC048 in EGS 0x18",
        steps: [
          "1. Log EGS ATF Temp, Turbine Speed, Engine RPM, and TCC Slip RPM during steady 55 mph cruise.",
          "2. Check ATF level at 30–50 °C (using BeeEmUu ATF Fill-Window helper) with engine idling in Park.",
          "3. Inspect fluid condition (burnt smell or metallic sheen) and verify EDS4 pressure regulator solenoid resistance.",
          "4. If fluid & level are good but slip exceeds 150 RPM under lockup command, suspect TCC seal wear.",
        ],
      },
      {
        id: "abl_cvm_top",
        title: "ABL: E85 Convertible Soft Top Inoperative (CVM IV 0x9C)",
        trigger: "Top unlatches at windshield but fails to fold, or motor silent",
        steps: [
          "1. Verify trunk cargo shelf is latched down (shelf microswitch blocks hydraulic pump if raised).",
          "2. Check glovebox fuses F15/F28 and scan CVM (0x9C) for hall-sensor or thermal-cutoff faults.",
          "3. Inspect left-rear fender drain under top motor housing — clogged drains submerge the hydraulic pump.",
          "4. Never force the top manually without pulling the red hydraulic bypass ring in the trunk first.",
        ],
      },
    ],
  });

  function searchWorkshopReference(category, query) {
    const q = String(query || "").trim().toLowerCase();
    const list = E85_WORKSHOP_REFERENCE[category] || [];
    if (!q) return list.slice();
    return list.filter(item => JSON.stringify(item).toLowerCase().includes(q));
  }

  // =========================================================================
  // 4. E85 Body-Module Coding Studio (.TRC / .MAN & BMW VO/FA Decoder)
  // =========================================================================
  const E85_CODING_PRESETS = Object.freeze([
    { module: "GM5", key: "KOMFORTOEFFNUNG_FB", label: "Remote Key Soft-Top / Window Open", values: ["aktiv", "nicht_aktiv"], desc: "Hold unlock on key fob to lower windows & soft top" },
    { module: "GM5", key: "KOMFORTSCHLIESSUNG_FB", label: "Remote Key Soft-Top / Window Close", values: ["aktiv", "nicht_aktiv"], desc: "Hold lock on key fob to close windows & soft top" },
    { module: "GM5", key: "VERRIEGELN_AUT_AB_X_KMH", label: "Auto-Lock Doors at Speed", values: ["aktiv", "nicht_aktiv"], desc: "Automatically locks doors once driving above ~16 km/h" },
    { module: "GM5", key: "FH_BEIFAHRERTUER_TIPP_ZU", label: "Passenger One-Touch Window Up", values: ["aktiv", "nicht_aktiv"], desc: "Enables one-touch auto-up on passenger window switch" },
    { module: "LSZ", key: "BLINKIMPULS_WARNBLK", label: "Euro Double-Impulse Hazard Flash", values: ["wert_02", "wert_01"], desc: "wert_02 = crisp Euro double-blink hazards" },
    { module: "LSZ", key: "TAGFAHRLICHT_ECE", label: "Daytime Running Lights (ECE)", values: ["aktiv", "nicht_aktiv"], desc: "Enable/disable daytime running lights" },
    { module: "LSZ", key: "HEIMLEUCHTEN", label: "Follow-Me-Home Headlights", values: ["wert_02", "wert_01"], desc: "Pull high-beam stalk with key off for pathway lighting" },
    { module: "KOMBI", key: "BC_DIGITAL_V", label: "Digital Speedometer in Cluster BC", values: ["aktiv", "nicht_aktiv"], desc: "Shows digital speed readout on OBC stalk cycle" },
    { module: "CVM", key: "GESCHWINDIGKEIT_VERDECK", label: "Soft-Top Speed Threshold", values: ["wert_01", "wert_02"], desc: "Factory roof operation speed gate (keep stationary for pump longevity)" },
  ]);

  const DEMO_E85_TRC = [
    "KOMFORTOEFFNUNG_FB",
    "\taktiv",
    "KOMFORTSCHLIESSUNG_FB",
    "\tnicht_aktiv",
    "VERRIEGELN_AUT_AB_X_KMH",
    "\tnicht_aktiv",
    "FH_BEIFAHRERTUER_TIPP_ZU",
    "\tnicht_aktiv",
    "BLINKIMPULS_WARNBLK",
    "\twert_01",
    "TAGFAHRLICHT_ECE",
    "\tnicht_aktiv",
    "HEIMLEUCHTEN",
    "\twert_02",
    "BC_DIGITAL_V",
    "\tnicht_aktiv",
    "GESCHWINDIGKEIT_VERDECK",
    "\twert_01",
  ].join("\n");

  function parseTrcText(text) {
    const entries = [];
    const lines = String(text || "").split(/\r?\n/);
    let currentKey = null;
    for (const rawLine of lines) {
      const line = rawLine.replace(/\/\/.*$/, "").trimEnd();
      if (!line.trim()) continue;
      if (!/^\s/.test(line)) {
        currentKey = line.trim();
      } else if (currentKey) {
        entries.push({ key: currentKey, value: line.trim() });
        currentKey = null;
      }
    }
    return entries;
  }

  function serializeTrcEntries(entries) {
    return (entries || []).map(e => `${e.key}\n\t${e.value}`).join("\n") + "\n";
  }

  function diffTrcEntries(stockEntries, editedEntries) {
    const stockMap = new Map((stockEntries || []).map(e => [e.key, e.value]));
    const changes = [];
    for (const e of (editedEntries || [])) {
      const oldVal = stockMap.has(e.key) ? stockMap.get(e.key) : "(new)";
      if (oldVal !== e.value) {
        changes.push({ key: e.key, before: oldVal, after: e.value });
      }
    }
    return changes;
  }

  const E85_VO_OPTIONS = Object.freeze({
    "$205": "Automatic Transmission (ZF 5HP19 Steptronic)",
    "$224": "Driving Dynamics Control (SPORT Button)",
    "$249": "Multifunction Steering Wheel",
    "$345": "Chrome Line Interior",
    "$380": "Hardtop Preparation",
    "$399": "Fully Automatic Soft Top (CVM IV)",
    "$459": "Power Seats with Driver Memory",
    "$494": "Heated Front Seats",
    "$521": "Rain Sensor & Auto Headlights",
    "$522": "Xenon Headlights",
    "$534": "Automatic Climate Control (IHKA)",
    "$677": "HiFi System Professional DSP (Carver)",
    "$704": "M Sport Suspension",
    "$845": "Acoustic Belt Warning",
    "-B080": "Battery 80 Ah Lead-Acid (E-Code)",
    "-B090": "Battery 90 Ah Lead-Acid (E-Code)",
  });

  const DEMO_E85_VO = "E85_#0305&LBSW%0475*BT33$205$224$249$380$399$459$494$521$522$534$677-B080";

  function decodeVehicleOrder(faString) {
    const raw = String(faString || "").trim();
    if (!raw) return { chassis: "", buildDate: "", upholstery: "", paint: "", typeCode: "", options: [] };
    const chassisMatch = raw.match(/^([A-Z]\d{2})_/);
    const buildMatch = raw.match(/#(\d{4})/);
    const uphMatch = raw.match(/&([A-Z0-9]{4})/);
    const paintMatch = raw.match(/%([A-Z0-9]{4})/);
    const typeMatch = raw.match(/\*([A-Z0-9]{4})/);
    const optionTokens = raw.match(/(?:\$[A-Z0-9]{3}|-[A-Z0-9]{4})/g) || [];

    const typeLabels = {
      BT33: "E85 Z4 2.5i Roadster (US, M54B25)",
      BT31: "E85 Z4 2.5i Roadster (EU, M54B25)",
      BT53: "E85 Z4 3.0i Roadster (US, M54B30)",
      BT51: "E85 Z4 3.0i Roadster (EU, M54B30)",
    };

    const typeCode = typeMatch ? typeMatch[1] : "";
    return {
      chassis: chassisMatch ? chassisMatch[1] : "Unknown",
      buildDate: buildMatch ? `${buildMatch[1].slice(0, 2)}/20${buildMatch[1].slice(2)}` : "",
      upholstery: uphMatch ? uphMatch[1] : "",
      paint: paintMatch ? paintMatch[1] : "",
      typeCode,
      typeDesc: typeLabels[typeCode] || (typeCode ? `Type ${typeCode}` : ""),
      options: optionTokens.map(code => ({
        code,
        desc: E85_VO_OPTIONS[code] || "Factory BMW Option / E-Word",
      })),
    };
  }

  return {
    escapeHtml,
    evaluateTerminalStatus,
    E85_TOPOLOGY_NODES,
    buildDemoE85TopologyState,
    mergeLiveScansIntoTopology,
    simulateClearAllDtcs,
    diffTopologySnapshots,
    renderTopologyTreeSvg,
    E85_WORKSHOP_REFERENCE,
    searchWorkshopReference,
    E85_CODING_PRESETS,
    DEMO_E85_TRC,
    parseTrcText,
    serializeTrcEntries,
    diffTrcEntries,
    DEMO_E85_VO,
    decodeVehicleOrder,
  };
});
