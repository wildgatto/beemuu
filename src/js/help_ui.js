/* In-App Contextual Help & Safety Manual
 * Provides global "? Help" modal, live topic search, and per-panel contextual
 * `[data-help-topic]` buttons across BeeEmUu. Zero external dependencies; CSP-safe. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    const api = factory();
    root.beeemuuHelpUi = api;
    if (typeof document !== "undefined") {
      if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => api.initHelpUi());
      } else {
        api.initHelpUi();
      }
    }
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const HELP_TOPICS = [
    {
      id: "connection",
      title: "Connection, K+DCAN & Simulators",
      tags: ["kdcan", "k-line", "enet", "simulator", "z4", "ftdi", "latency", "usb"],
      summary: "How to connect safely via K+DCAN, ENET, or the built-in 2005 Z4 MS45.0 simulator.",
      sections: [
        {
          heading: "Offline Simulators (No Car Required)",
          bullets: [
            "Choose 'Simulator (2005 Z4 E85 MS45.0)' in Connection to test E85 Z4 live data (all 17 M54 PIDs), DME fingerprinting, KWP 0x23 RAM polling, and Pre-Flash Safety checks with zero hardware.",
            "Choose 'Simulator (virtual E90)' for generic E90 / D-CAN UDS testing.",
          ],
        },
        {
          heading: "2003–2005 E85 Z4 / Classic K-Line Hardware",
          bullets: [
            "E85 Z4 (MS45.0), E46 (MS43/MSS54), and E39 use double K-Line (OBD pins 7 & 8 bridged at 10,400 baud), not D-CAN.",
            "On Linux, ensure your user is in the 'dialout' group and FTDI latency_timer is set to 1 ms (not the 16 ms default). Click 'Check Linux K+DCAN' in Calibration Maps for an instant check and exact fix command.",
            "Use a regulated 12 V battery maintainer (13.0–13.8 V) for any long memory dump.",
          ],
        },
      ],
    },
    {
      id: "live_data",
      title: "Live Data & Classic BMW Profiles",
      tags: ["live", "pids", "ms45", "ms43", "ms42", "ms41", "mss54", "5hp19", "6hp", "8hp"],
      summary: "Selecting the right engine or transmission profile across classic and modern BMWs.",
      sections: [
        {
          heading: "Included Engine & Transmission Profiles",
          bullets: [
            "Classic / Enthusiast I6: M54 MS45.0/MS45.1 (E85/E83/E46), M54 MS43 (E46/E39/E53), S54 MSS54/HP (E46 M3/Z4 M), M52 MS41 (E36/Z3), and M52TU MS42.",
            "Modern Turbo & NA: N20, N52, N54, N55, N57, N62, B48, B58, S55, S58.",
            "Automatic Transmissions (EGS 0x18): ZF 5HP19, ZF 6HP19/21, and ZF 8HP45/50/70 profiles + auto-loaded BMW transmission DTC descriptions.",
          ],
        },
        {
          heading: "Reading [unverified] Channels",
          bullets: [
            "OBD-II Mode 01 channels (RPM, MAF, Load, Coolant, Timing, STFT/LTFT) work immediately on any supported DME.",
            "Channels tagged [unverified] are OEM local-ID/DID scaffolding — confirm them on your specific module via Parameter Explorer before relying on them.",
          ],
        },
      ],
    },
    {
      id: "maps",
      title: "Calibration Maps, XDF / RomRaider XML & 3D View",
      tags: ["xdf", "romraider", "xml", "bin", "3d", "surface", "diff", "rev limit", "5hp19"],
      summary: "Editing 2D/3D tables, scalars, flags, and comparing tunes offline.",
      sections: [
        {
          heading: "Loading Definitions & Binaries",
          bullets: [
            "Click 'Load MS45 Demo' to explore a built-in MS45.0 ignition/VANOS/lambda calibration with zero files.",
            "Click 'Load .xdf / .xml' to open either TunerPro .xdf or RomRaider .xml definitions (including <rom base=\"...\"> inheritance and auto-OSID matching).",
            "Load Stock .bin first, then edit cells or load a Tuned .bin to inspect every byte difference in Tune Diff.",
          ],
        },
        {
          heading: "3D Surface & Automatic Transmission Safety",
          bullets: [
            "Use the 3D Surface Rotation slider (-45° to +45°) to inspect ignition and VANOS smoothness in crisp SVG.",
            "If you raise a rev-limiter scalar above 6,500 RPM, BeeEmUu displays a ZF 5HP19 Automatic Safety Warning reminding you to match EGS (0x18) shift points.",
          ],
        },
      ],
    },
    {
      id: "vault",
      title: "Backup Vault, DME Fingerprinting & Pre-Flash Safety",
      tags: ["vault", "sha256", "fingerprint", "ms45.0", "ms45.1", "checksum", "audit", "interlock"],
      summary: "Read-only stock backup, variant verification, checksums, and the 6-gate safety checklist.",
      sections: [
        {
          heading: "Read-Only Identification & Immutable Stock Vault",
          bullets: [
            "Click 'Identify DME (Read-Only)' to read ZB/HW/SW numbers, Siemens 5WK ID, VIN, and UIF history — and verify MS45.0 (narrowband) vs. MS45.1 (wideband).",
            "Memory dumps save to ~/beeemuu-exports/flash-vault as read-only .bin + .json files with SHA-256 verification so your stock backup cannot be accidentally overwritten.",
          ],
        },
        {
          heading: "Pre-Flash Safety Interlocks & Checksums",
          bullets: [
            "Pre-Flash Safety checks 6 gates: 3x K-Line link stability, battery >= 12.5 V, engine off (RPM == 0), DME variant match, verified stock backup on disk, and confirmation phrase.",
            "Verify .bin Checksums validates CRC-16/CRC-32 zones and reports whether a layout is flash-approved. Flash Audit Log records every dry-run/reset in append-only flash-audit.jsonl.",
          ],
        },
      ],
    },
    {
      id: "spdaten",
      title: "DME Binary Inspector & SP-Daten (.0PA / .0DA) Toolkit",
      tags: ["sp-daten", "0pa", "0da", "bin", "bdm", "swap", "ms43", "ms41", "ms42", "mss54", "msd80"],
      summary: "Auto-detecting classic BMW DME binaries and converting factory SP-Daten Intel-HEX files.",
      sections: [
        {
          heading: "Multi-DME Binary Inspector",
          bullets: [
            "Enter any .bin path and click 'Inspect MS45 .bin' to identify MS45.0/MS45.1 (1024 KB full, 128 KB or 116 KB MS4X partial), MS41, MS42, MS43, MSS54/HP, MSV70/80, or MSD80/81.",
            "Automatically detects OSID, Siemens 5WK ID, suggested XDF base offset, SHA-256, and 16-bit byte-swapped BDM reads.",
          ],
        },
        {
          heading: "BMW SP-Daten (.0PA / .0DA) Converter",
          bullets: [
            "Inspect or combine factory BMW .0PA (program) and .0DA (calibration) Intel-HEX files into 0xFF-padded flat stock reference .bin files.",
            "Use 'MS45 Full Flash (1024 KB)' for full MS45 reference builds, or 'Generic ECU Raw Span' for EGS or other BMW modules.",
          ],
        },
      ],
    },
    {
      id: "m54_health",
      title: "INPA-Style M54 Health & E85 RAM Logger",
      tags: ["inpa", "rough", "vanos", "disa", "thermostat", "ram", "0x23", "e85", "modules"],
      summary: "Monitoring M54 engine health, E85 K-Bus modules, and high-speed KWP 0x23 RAM logging.",
      sections: [
        {
          heading: "INPA-Style M54 Guided Health Diagnostics",
          bullets: [
            "Per-Cylinder Rough-Running Smoothness (Laufunruhe): Green (< ±1.2) is healthy; Amber (±1.2–2.5) warrants coil/plug/vacuum-leak inspection; Red (>= ±2.5) indicates active misfire or compression/injector fault.",
            "Double-VANOS: Compare intake/exhaust actual vs. target degrees; sluggish tracking points to worn VANOS piston seals or solenoids.",
            "DISA Flap & Thermostat: M54 DISA switches from long-runner (closed) to short-runner (open) around ~3,750 RPM; stock map-controlled thermostat targets ~96–102 °C at cruise.",
          ],
        },
        {
          heading: "E85 Modules & KWP 0x23 RAM Logger",
          bullets: [
            "'E85 Z4 Modules & Routines' lists all 13 K-Line/K-Bus modules and 8 [UNVERIFIED] service stubs (read-only).",
            "'Poll MS45 RAM Once' / 'Start RAM Log (5 Hz)' reads burst-coalesced KWP 0x23 RAM channels and exports Datazap-compatible CSV.",
          ],
        },
      ],
    },
    {
      id: "forced_induction",
      title: "Forced Induction (Supercharger / Turbo) Toolkit",
      tags: ["supercharger", "turbo", "boost", "injector", "kti", "maf", "e85", "afr", "wideband"],
      summary: "Planning injector scaling, MAF housing rescaling, timing retard, and hardware limits for boost.",
      sections: [
        {
          heading: "Baseline Calculators",
          bullets: [
            "Injector Scaling: Normalizes rated injector flow to actual rail pressure (3.5 bar on M54), computes the starting K_TI / ti_b multiplier, and checks 80% safe duty-cycle HP headroom (including E85's ~32% extra fuel demand).",
            "MAF Housing Rescaler: Computes the cross-sectional area multiplier (D_new / D_stock)^2 and warns when estimated peak airflow approaches the stock ~250 g/s (1,024 kg/h) MAF saturation limit.",
            "Boost Timing & Lambda: Estimates conservative starting ignition retard (°/PSI) and target WOT Lambda (~0.77–0.80 λ under boost).",
          ],
        },
        {
          heading: "Critical E85 Z4 Hardware Guardrails",
          bullets: [
            "MS45.0 Narrowband O2: Never tune boost WOT fueling with factory MS45.0 narrowband sensors — install an external wideband O2 or convert to MS45.1 wideband.",
            "ZF 5HP19 Automatic: Factory torque rating is ~300–325 Nm (~220–240 lb-ft); keep boost modest (~6–7 PSI) unless upgrading the transmission.",
          ],
        },
      ],
    },
    {
      id: "logging",
      title: "Log Analyzer, WOT Pull Tracker & Boost Safety Scan",
      tags: ["log", "csv", "datazap", "wot", "heatmap", "lean", "knock", "iat"],
      summary: "Analyzing CSV/Datazap logs, comparing WOT pulls, and catching lean or knock events.",
      sections: [
        {
          heading: "WOT Pulls & RPM × Load Heatmap",
          bullets: [
            "Import any Datazap or BeeEmUu CSV — or click 'Load Z4 WOT Demo' / 'Load Boosted SC Demo' to test offline.",
            "Automatically detects repeatable WOT pulls with interpolated 2,500 -> 6,000 RPM benchmark times and builds an RPM × Load heatmap for fuel trims or timing.",
          ],
        },
        {
          heading: "Forced-Induction Safety Scan",
          bullets: [
            "Automatically flags Lean Under Boost (Boost >= 2 PSI and AFR > 12.2 / λ > 0.83), Excessive Knock Retard (>= 3.0°), and IAT Heat Soak (>= 60 °C).",
          ],
        },
      ],
    },
    {
      id: "dme_clone",
      title: "DME Clone Vault, Bench Pinout & EWS3 Rolling-Code Sync",
      tags: ["clone", "dme", "ms45", "bdm", "mpc555", "eeprom", "ews", "ews3", "isn", "rolling", "sync", "bench", "pinout"],
      summary: "Safely clone your 2005 Z4 MS45.0 onto a spare donor DME (keeping EWS3 intact) and re-sync rolling codes when swapping DMEs.",
      sections: [
        {
          heading: "MS45.0 3-Chip BDM Clone Vault & Compatibility Gate",
          bullets: [
            "Source a matching Siemens MS45.0 (5WK930xx, E85 Z4 / E83 X3 M54) — never mix MS45.0 (narrowband) with MS45.1 (wideband).",
            "Physical 3-chip BDM read/write (448 KB MPC555 internal flash + 1 MB Am29BL802C external flash + 1 KB serial EEPROM) requires a BDM probe (KTAG/BDM100 + Siemens BDM141 adapter) or a one-time mail-in clone; standard OBD K+DCAN cables cannot read the internal MPC555 BDM port.",
            "Use Verify 3-Chip Clone Bundle and Compare OEM vs. Donor to verify SHA-256 hashes, OSID, byte-swap state, and hardware compatibility before writing.",
          ],
        },
        {
          heading: "Bench Pinout & EWS3 Rolling-Code Alignment",
          bullets: [
            "Bench smoke-test the cloned spare on connector X60001 (+12 V pins 1, 7, 8; GND pins 5, 6; K-Line pin 3) with Identify DME before installing in the car.",
            "When swapping between OEM STOCK and TEST CLONE DMEs after driving, run EWS3 Rolling-Code Sync (Key ON, 0 RPM, ≥ 12.0 V, confirmation phrase), turn key OFF for 10 seconds, then start.",
            "Run EWS3 Dry-Run Pre-Check first and verify the exact MS45.0 routine ID on your bench DME before live car execution.",
            "OSID-Verified Binary Patcher: load user-supplied JSON patch specs with expected_osid, original_hex, and patched_hex — BeeEmUu refuses to modify any file unless 100% of stock bytes match, auto-creates a verified .bak backup, and supports 1-click revert.",
          ],
        },
      ],
    },
    {
      id: "ista_workshop",
      title: "Workshop Suite (Topology, Offline Reference, Coding, PRG Decoders & KL30/KL15)",
      tags: ["ista", "topology", "tree", "torque", "fluid", "fuse", "pinout", "abl", "trc", "man", "ncs", "coding", "vo", "fa", "kl30", "kl15"],
      summary: "Dealer-style E85 Z4 bus topology tree, offline M54/5HP19 workshop specs, .TRC/.MAN coding studio, and persistent KL30/KL15 voltage bar.",
      sections: [
        {
          heading: "Top-Bar KL30 / KL15 Voltage Monitor",
          bullets: [
            "Always-visible battery voltage (KL30) and ignition (KL15) status pill in the command bar.",
            "Green (>= 12.5 V) = flash-safe; Amber (11.8–12.4 V) = read-only safe, connect charger before coding/flashing; Red (< 11.8 V) = writes blocked.",
          ],
        },
        {
          heading: "E85 Bus Topology Tree & Fault-Clear Diff",
          bullets: [
            "Displays all 13 E85 Z4 ECUs split by K-Line Powertrain (Pins 7/8) and K-Bus Body Gateway (KOMBI/GM5).",
            "Save a pre-clear snapshot before clearing DTCs to immediately see which intermittent faults cleared vs. which hard faults persisted.",
          ],
        },
        {
          heading: "Offline Workshop Reference & .TRC/.MAN Coding Studio",
          bullets: [
            "Searchable E85/M54/ZF 5HP19 torque specs (AZD), fluid capacities (SBT), fuses, connector pinouts (PIB), and ABL guided test plans.",
            "Load NCS Expert FSW_PSW.TRC files, toggle human-readable E85 options with live Stock diff, export FSW_PSW.MAN, and decode BMW VO/FA strings.",
          ],
        },
      ],
    },
    {
      id: "pro_tuning",
      title: "Pro Tuning Suite (Table Editor, Hit-Tracing, Gauges, Revisions, TCU & A2L)",
      tags: ["pro", "winols", "tunerpro", "mhd", "xhp", "interpolate", "smooth", "undo", "hit", "trace", "gauge", "a2l", "damos", "tcu", "shift", "revision"],
      summary: "All 6 Milestone 9 Pro-Tier offline tuning tools in one dedicated left-sidebar tab.",
      sections: [
        {
          heading: "Table Editing, Hit-Tracing & Revisions",
          bullets: [
            "Click a start cell and Shift-click an end cell to select a 2D range for 1D/2D interpolation, 3D smoothing, bulk math (+X, *X%, =X), 50-step Undo/Redo, and Excel TSV copy-paste.",
            "Trace Datazap/CSV logs directly onto the 2D table to highlight hit counts, knock retard (red >= 2.0 deg), and fuel trims (amber >= 8%).",
            "Save commented tune revisions and export reusable JSON delta scripts across matching OSIDs.",
          ],
        },
        {
          heading: "Live Gauges, ZF TCU Curves & ASAP2 .a2l",
          bullets: [
            "Switch between N/A Z4 M54+5HP19 and Boosted FI gauge dashboards with visual/audible threshold alerts.",
            "Visualize ZF 5HP19/6HP/8HP shift curves and per-gear torque limits with automatic 325 Nm 5HP19 guardrails.",
            "Parse standard ASAP2 .a2l / DAMOS CHARACTERISTIC, AXIS_PTS, and COMPU_METHOD blocks offline.",
          ],
        },
      ],
    },
    {
      id: "safety",
      title: "Write-Safety Rules & Bench DME Checklist",
      tags: ["safety", "write", "flash", "warning", "bench", "dme", "recovery", "brick"],
      summary: "Which controls send bus writes, how confirmations protect you, and bench-testing rules.",
      sections: [
        {
          heading: "Read-Only vs. Write-Capable Controls",
          bullets: [
            "All Z4 / MS45 features wired into Calibration Maps, Binary Inspector, SP-Daten Toolkit, M54 Health, and RAM Logger are strictly read-only — zero flash-erase or flash-write buttons are exposed yet.",
            "Upstream bus-modifying controls (Clear DTCs, Service Functions, Diagnostics Set Session 0x02/0x03, and Security Access 0x27) all prompt with explicit confirmation warnings before transmitting.",
          ],
        },
        {
          heading: "Before Any Future Live Flash",
          bullets: [
            "Always validate checksums, RSA handling, and flashing on a spare bench MS45.0 DME + 13.5 V regulated power supply first, leaving your car's original DME untouched.",
          ],
        },
      ],
    },
  ];

  function escapeHtml(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getHelpTopic(topicId) {
    return HELP_TOPICS.find((t) => t.id === topicId) || HELP_TOPICS[0];
  }

  function searchHelpTopics(query) {
    const q = String(query || "").trim().toLowerCase();
    if (!q) return HELP_TOPICS.slice();
    return HELP_TOPICS.filter((t) => {
      if (t.title.toLowerCase().includes(q) || t.summary.toLowerCase().includes(q)) return true;
      if (t.tags.some((tag) => tag.toLowerCase().includes(q))) return true;
      return t.sections.some(
        (sec) =>
          sec.heading.toLowerCase().includes(q) ||
          sec.bullets.some((b) => b.toLowerCase().includes(q))
      );
    });
  }

  function renderHelpTopicHtml(topic) {
    if (!topic) return '<p class="muted">No matching help topic found.</p>';
    const sectionsHtml = topic.sections
      .map(
        (sec) =>
          `<div style="margin-top:10px">` +
          `<strong>${escapeHtml(sec.heading)}</strong>` +
          `<ul style="margin:4px 0 0 18px;padding:0;line-height:1.5">` +
          sec.bullets.map((b) => `<li style="margin-bottom:4px">${escapeHtml(b)}</li>`).join("") +
          `</ul></div>`
      )
      .join("");

    return (
      `<div>` +
      `<h3 style="margin:0 0 4px 0">${escapeHtml(topic.title)}</h3>` +
      `<p class="muted" style="margin:0 0 8px 0">${escapeHtml(topic.summary)}</p>` +
      sectionsHtml +
      `</div>`
    );
  }

  function initHelpUi() {
    if (typeof document === "undefined") return;
    const overlay = document.getElementById("help-modal-overlay");
    if (!overlay) return;

    const navEl = document.getElementById("help-topic-list");
    const bodyEl = document.getElementById("help-topic-body");
    const searchEl = document.getElementById("help-search-input");
    const closeBtn = document.getElementById("help-modal-close");

    let activeId = HELP_TOPICS[0].id;

    function renderModal(filterText) {
      const matches = searchHelpTopics(filterText);
      if (navEl) {
        navEl.innerHTML = "";
        for (const t of matches) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = `btn btn-small${t.id === activeId ? " btn-primary" : ""}`;
          btn.style.textAlign = "left";
          btn.style.width = "100%";
          btn.textContent = t.title;
          btn.addEventListener("click", () => {
            activeId = t.id;
            renderModal(searchEl ? searchEl.value : "");
          });
          navEl.appendChild(btn);
        }
      }
      if (bodyEl) {
        const selected = matches.find((t) => t.id === activeId) || matches[0] || null;
        if (selected) activeId = selected.id;
        bodyEl.innerHTML = renderHelpTopicHtml(selected);
      }
    }

    function openHelpModal(topicId) {
      if (topicId) activeId = getHelpTopic(topicId).id;
      if (searchEl) searchEl.value = "";
      renderModal("");
      overlay.classList.remove("hidden");
    }

    function closeHelpModal() {
      overlay.classList.add("hidden");
    }

    // Event delegation for global "? Help" and all contextual `[data-help-topic]` buttons
    document.addEventListener("click", (e) => {
      const target = e.target && e.target.closest ? e.target.closest("[data-help-topic]") : null;
      if (!target) return;
      openHelpModal(target.getAttribute("data-help-topic"));
    });

    searchEl?.addEventListener("input", () => renderModal(searchEl.value));
    closeBtn?.addEventListener("click", closeHelpModal);
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) closeHelpModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !overlay.classList.contains("hidden")) {
        closeHelpModal();
      }
    });
  }

  return {
    HELP_TOPICS,
    getHelpTopic,
    searchHelpTopics,
    renderHelpTopicHtml,
    initHelpUi,
  };
});
