/* eslint-env browser */
/**
 * DME Clone Vault, Pre-Clone Compatibility Gate, EWS3–DME Rolling-Code Sync,
 * and X60001 Bench Harness Pinout UI (Siemens MS45.0).
 *
 * 100% CSP-safe (no inline handlers, no eval/new Function). Works both inside
 * Tauri (invoking Rust `verify_ms45_clone_bundle`, `compare_ms45_clone_pair`,
 * `run_ews3_rolling_code_sync`) and offline in demo/Node test mode.
 */
(function (root, factory) {
  if (typeof module !== "undefined" && module.exports) {
    module.exports = factory();
  } else {
    root.BeeEmUuDmeCloneUi = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const EWS3_CONFIRMATION_PHRASE = "SYNC EWS3 ROLLING CODE";
  const EWS3_DEFAULT_ROUTINE_HEX = "0x0300";

  const MS45_BENCH_PINOUT = Object.freeze([
    { connector: "X60001 (9-pin power)", pins: "1, 7, 8", role: "+12 V (Battery + KL15 Ignition)", notes: "Use regulated 12.5–13.5 V bench PSU (≥ 3 A); tie to OBD pin 16." },
    { connector: "X60001 (9-pin power)", pins: "5, 6", role: "Ground (KL31)", notes: "Common ground with K+DCAN cable OBD pins 4 & 5." },
    { connector: "X60001 (9-pin power)", pins: "3", role: "K-Line Diagnostic Bus", notes: "Connect to K+DCAN cable OBD pin 7 (pins 7 & 8 bridged for E85)." },
    { connector: "Internal PCB BDM Port", pins: "Siemens BDM141", role: "MPC555 JTAG / BDM (448 KB + 1 MB + 1 KB)", notes: "Requires physical BDM probe (KTAG/BDM100 + BDM141 adapter) — OBD K-Line cannot read MPC555 internal flash." },
  ]);

  const DME_SWAP_CHECKLIST = Object.freeze([
    "Confirm donor DME is Siemens MS45.0 (5WK930xx, E85 Z4 / E83 X3 M54) — NOT MS45.1 wideband.",
    "Dump all 3 chips from OEM STOCK DME via BDM (448 KB MPC555 + 1 MB Am29BL802C + 1 KB EEPROM) and verify SHA-256 hashes below.",
    "Run OEM vs. Donor Compatibility Gate before writing; label housings clearly ('OEM STOCK' vs. 'TEST CLONE').",
    "Bench smoke-test the cloned spare on X60001 (+12 V / GND / K-Line) with Identify DME before installing in the Z4.",
    "When swapping back and forth between OEM STOCK and TEST CLONE after driving, run EWS3 Rolling-Code Sync below, turn key OFF 10 s, then start.",
  ]);

  function invokeTauri(cmd, args) {
    const tauri = typeof window !== "undefined" ? window.__TAURI__ : null;
    const inv =
      (tauri && tauri.core && tauri.core.invoke) ||
      (tauri && tauri.tauri && tauri.tauri.invoke) ||
      (typeof window !== "undefined" && typeof window.__TAURI_INVOKE__ === "function"
        ? window.__TAURI_INVOKE__
        : null);
    if (!inv) {
      return Promise.reject(new Error("Tauri backend unavailable in browser-only preview."));
    }
    return inv(cmd, args);
  }

  function escapeHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function parseRoutineIdHex(raw) {
    const trimmed = String(raw == null ? "" : raw).trim();
    if (!trimmed) return 0x0300;
    const cleaned = trimmed.replace(/^0x/i, "");
    if (!/^[0-9a-fA-F]{1,4}$/.test(cleaned)) {
      throw new Error(`Invalid hex routine ID '${trimmed}' (expected 1–4 hex digits, e.g. 0x0300).`);
    }
    return parseInt(cleaned, 16);
  }

  function buildDemoCloneBundleManifest() {
    return {
      schema_version: 1,
      label: "OEM STOCK (Demo 2005 Z4 2.5i)",
      vin_hint: "4USBT33525LU00001",
      variant: "Siemens MS45.0 (E85/E83 M54 Narrowband)",
      osid: "4560BN00",
      siemens_id: "5WK93022",
      mpc_micro: {
        role: "MPC555 Internal Flash",
        path: "~/beeemuu-exports/clone-vault/oem_mpc555_448k.bin",
        size_bytes: 458752,
        expected_bytes: 458752,
        size_ok: true,
        sha256: "a1b2c3d4e5f60718293a4b5c6d7e8f90123456789abcdef0123456789abcdef0",
        warnings: [],
      },
      ext_flash: {
        role: "Am29BL802C External Flash",
        path: "~/beeemuu-exports/clone-vault/oem_am29bl802c_1024k.bin",
        size_bytes: 1048576,
        expected_bytes: 1048576,
        size_ok: true,
        sha256: "11223344556677889900aabbccddeeff11223344556677889900aabbccddeeff",
        warnings: [],
      },
      eeprom: {
        role: "Serial EEPROM",
        path: "~/beeemuu-exports/clone-vault/oem_eeprom_1k.bin",
        size_bytes: 1024,
        expected_bytes: 1024,
        size_ok: true,
        sha256: "deadbeefcafebabe00112233445566778899aabbccddeeff0011223344556677",
        warnings: [],
      },
      complete_3_chip: true,
      ready_for_vault: true,
      blockers: [],
      warnings: [],
      saved_manifest_path: null,
    };
  }

  function buildDemoCompatibilityReport(mismatch) {
    if (mismatch) {
      return {
        compatible: false,
        already_identical: false,
        oem_ext_flash: {
          role: "OEM External Flash",
          size_bytes: 1048576,
          sha256: "11223344556677889900aabbccddeeff11223344556677889900aabbccddeeff",
          bin_info: { variant: "Siemens MS45.0", osid: "4560BN00", was_byte_swapped: false },
        },
        donor_ext_flash: {
          role: "Donor External Flash",
          size_bytes: 1048576,
          sha256: "99887766554433221100ffeeddccbbaa99887766554433221100ffeeddccbbaa",
          bin_info: { variant: "Siemens MS45.1", osid: "4570BN00", was_byte_swapped: false },
        },
        ext_flash_diff_bytes: 284120,
        differing_64k_blocks: ["0x000000..0x010000 (18420 B)", "0x040000..0x050000 (42100 B)"],
        blockers: [
          "Hardware mismatch: OEM is 'Siemens MS45.0' but Donor is 'Siemens MS45.1'. MS45.0 (narrowband + Z4 SPORT circuit) and MS45.1 (wideband) are NOT drop-in interchangeable.",
        ],
        warnings: [],
      };
    }
    return {
      compatible: true,
      already_identical: false,
      oem_ext_flash: {
        role: "OEM External Flash",
        size_bytes: 1048576,
        sha256: "11223344556677889900aabbccddeeff11223344556677889900aabbccddeeff",
        bin_info: { variant: "Siemens MS45.0", osid: "4560BN00", was_byte_swapped: false },
      },
      donor_ext_flash: {
        role: "Donor External Flash",
        size_bytes: 1048576,
        sha256: "abcdef0123456789abcdef0123456789abcdef0123456789abcdef0123456789",
        bin_info: { variant: "Siemens MS45.0", osid: "4560BO00", was_byte_swapped: false },
      },
      ext_flash_diff_bytes: 14328,
      differing_64k_blocks: ["0x000000..0x010000 (128 B)", "0x040000..0x050000 (14200 B)"],
      blockers: [],
      warnings: [
        "Different factory OSIDs (OEM Some(\"4560BN00\") vs Donor Some(\"4560BO00\")) — normal for a donor from another year/chassis; full 3-chip BDM write will align them.",
      ],
    };
  }

  function renderCloneBundleHtml(manifest) {
    if (!manifest) return "";
    const statusLabel = manifest.ready_for_vault
      ? manifest.complete_3_chip
        ? "READY — COMPLETE 3-CHIP BDM VAULT"
        : "READY — PARTIAL (EXT FLASH ONLY)"
      : "BLOCKED — FIX ISSUES BEFORE CLONING";
    const chips = [manifest.mpc_micro, manifest.ext_flash, manifest.eeprom].filter(Boolean);
    const chipRows = chips
      .map(
        (c) =>
          `<tr><td>${escapeHtml(c.role)}</td><td>${c.size_bytes.toLocaleString()} / ${c.expected_bytes.toLocaleString()} B</td><td>${c.size_ok ? "OK" : "MISMATCH"}</td><td><code>${escapeHtml(String(c.sha256 || "").slice(0, 16))}…</code></td></tr>`
      )
      .join("");
    const blockersHtml = (manifest.blockers || []).length
      ? `<ul>${manifest.blockers.map((b) => `<li><strong>BLOCKER:</strong> ${escapeHtml(b)}</li>`).join("")}</ul>`
      : "";
    const warningsHtml = (manifest.warnings || []).length
      ? `<ul>${manifest.warnings.map((w) => `<li><strong>Warning:</strong> ${escapeHtml(w)}</li>`).join("")}</ul>`
      : "";
    const savedHtml = manifest.saved_manifest_path
      ? `<p class="muted">Saved manifest: <code>${escapeHtml(manifest.saved_manifest_path)}</code></p>`
      : "";
    return (
      `<p><strong>${escapeHtml(statusLabel)}</strong> — ${escapeHtml(manifest.label)} | Variant: <strong>${escapeHtml(manifest.variant)}</strong> | OSID: <code>${escapeHtml(manifest.osid || "unknown")}</code></p>` +
      `<table class="data-table"><thead><tr><th>Chip</th><th>Size</th><th>Status</th><th>SHA-256</th></tr></thead><tbody>${chipRows}</tbody></table>` +
      blockersHtml +
      warningsHtml +
      savedHtml
    );
  }

  function renderCompatibilityReportHtml(rep) {
    if (!rep) return "";
    const verdict = !rep.compatible
      ? "BLOCKED — INCOMPATIBLE DME HARDWARE/FORMAT"
      : rep.already_identical
        ? "IDENTICAL — DONOR IS ALREADY A 1:1 CLONE OF OEM"
        : "COMPATIBLE — SAFE TO CLONE (3-CHIP BDM WRITE)";
    const oemInfo = (rep.oem_ext_flash && rep.oem_ext_flash.bin_info) || {};
    const donorInfo = (rep.donor_ext_flash && rep.donor_ext_flash.bin_info) || {};
    const blocks = (rep.differing_64k_blocks || []).slice(0, 8);
    const blocksHtml = blocks.length
      ? `<p><strong>Differing 64 KB blocks (${rep.ext_flash_diff_bytes.toLocaleString()} B total):</strong> ${blocks.map((b) => `<code>${escapeHtml(b)}</code>`).join(", ")}</p>`
      : `<p><strong>External Flash Diff:</strong> 0 bytes differing.</p>`;
    const blockersHtml = (rep.blockers || []).length
      ? `<ul>${rep.blockers.map((b) => `<li><strong>BLOCKER:</strong> ${escapeHtml(b)}</li>`).join("")}</ul>`
      : "";
    const warningsHtml = (rep.warnings || []).length
      ? `<ul>${rep.warnings.map((w) => `<li><strong>Note:</strong> ${escapeHtml(w)}</li>`).join("")}</ul>`
      : "";
    return (
      `<p><strong>${escapeHtml(verdict)}</strong></p>` +
      `<p>OEM: <strong>${escapeHtml(oemInfo.variant || "Unknown")}</strong> (OSID <code>${escapeHtml(oemInfo.osid || "?")}</code>) vs. Donor: <strong>${escapeHtml(donorInfo.variant || "Unknown")}</strong> (OSID <code>${escapeHtml(donorInfo.osid || "?")}</code>)</p>` +
      blocksHtml +
      blockersHtml +
      warningsHtml
    );
  }

  function renderEwsSyncReportHtml(rep) {
    if (!rep) return "";
    const mode = rep.dry_run ? "DRY-RUN PRE-CHECK" : "LIVE / SIMULATOR EXECUTION";
    const status = rep.succeeded ? "PASSED" : "BLOCKED / FAILED";
    const stepsRows = (rep.steps || [])
      .map(
        (s) =>
          `<tr><td>${escapeHtml(s.name)}</td><td>${s.ok ? "PASS" : "FAIL"}</td><td>${escapeHtml(s.detail)}</td></tr>`
      )
      .join("");
    const framesHtml = (rep.planned_frames || []).length
      ? `<p><strong>KWP2000 Sequence:</strong> ${(rep.planned_frames || []).map((f) => `<code>${escapeHtml(f)}</code>`).join(" → ")}</p>`
      : "";
    const postHtml = rep.succeeded && !rep.dry_run && (rep.post_sync_instructions || []).length
      ? `<ol>${rep.post_sync_instructions.map((i) => `<li>${escapeHtml(i)}</li>`).join("")}</ol>`
      : "";
    const errHtml = rep.error ? `<p><strong>Reason:</strong> ${escapeHtml(rep.error)}</p>` : "";
    return (
      `<p><strong>${escapeHtml(mode)}: ${escapeHtml(status)}</strong> (Target <code>0x${Number(rep.target_addr || 0x12).toString(16).toUpperCase().padStart(2, "0")}</code>, Routine <code>${escapeHtml(rep.routine_hex || EWS3_DEFAULT_ROUTINE_HEX)}</code>)</p>` +
      `<table class="data-table"><thead><tr><th>Gate / Step</th><th>Result</th><th>Detail</th></tr></thead><tbody>${stepsRows}</tbody></table>` +
      framesHtml +
      errHtml +
      postHtml
    );
  }

  function buildSamplePatchSpecJson() {
    return JSON.stringify(
      {
        schema_version: 1,
        name: "Custom MS45.0 OSID-Verified Patch (Template)",
        description: "Replace offset/bytes with your verified OSID patch definition. BeeEmUu refuses to apply unless every original_hex byte matches 100%.",
        target_variant: "MS45.0",
        expected_osid: "4560BN00",
        expected_bin_size: 1048576,
        hunks: [
          {
            label: "Example Switch / Table Entry",
            offset: "0x040100",
            original_hex: "11 22 33 44",
            patched_hex: "AA BB CC DD",
          },
        ],
      },
      null,
      2
    );
  }

  function buildDemoPatchReport() {
    return {
      action: "verify",
      succeeded: true,
      state: "ready_to_apply",
      patch_name: "Demo MS45.0 Calibration Switch Patch",
      detected_variant: "Siemens MS45.0 (E85/E83 M54 Narrowband)",
      detected_osid: "4560BN00",
      bin_size_bytes: 1048576,
      input_sha256: "11223344556677889900aabbccddeeff11223344556677889900aabbccddeeff",
      output_sha256: null,
      backup_path: null,
      output_path: null,
      hunks: [
        {
          label: "Example Switch / Table Entry",
          offset: 0x040100,
          offset_hex: "0x040100",
          length: 4,
          status: "matches_original",
          expected_original_hex: "11 22 33 44",
          expected_patched_hex: "AA BB CC DD",
          actual_hex: "11 22 33 44",
        },
      ],
      blockers: [],
      warnings: [],
    };
  }

  function renderPatchReportHtml(rep) {
    if (!rep) return "";
    const stateLabel =
      rep.state === "ready_to_apply"
        ? "READY TO APPLY (100% STOCK BYTE MATCH)"
        : rep.state === "already_applied"
          ? "APPLIED (100% PATCHED BYTE MATCH — REVERTABLE)"
          : "BLOCKED — REFUSED TO MODIFY BINARY";
    const rows = (rep.hunks || [])
      .map(
        (h) =>
          `<tr><td>${escapeHtml(h.label)}</td><td><code>${escapeHtml(h.offset_hex)}</code> (${h.length} B)</td><td><strong>${escapeHtml(String(h.status || "").toUpperCase())}</strong></td><td><code>${escapeHtml(h.expected_original_hex)}</code></td><td><code>${escapeHtml(h.actual_hex)}</code></td></tr>`
      )
      .join("");
    const blockersHtml = (rep.blockers || []).length
      ? `<ul>${rep.blockers.map((b) => `<li><strong>BLOCKER:</strong> ${escapeHtml(b)}</li>`).join("")}</ul>`
      : "";
    const warningsHtml = (rep.warnings || []).length
      ? `<ul>${rep.warnings.map((w) => `<li><strong>Note:</strong> ${escapeHtml(w)}</li>`).join("")}</ul>`
      : "";
    const filesHtml = [
      rep.backup_path ? `<p class="muted">Auto-Backup (.bak): <code>${escapeHtml(rep.backup_path)}</code></p>` : "",
      rep.output_path ? `<p class="muted">Output File: <code>${escapeHtml(rep.output_path)}</code> (SHA-256 <code>${escapeHtml(String(rep.output_sha256 || "").slice(0, 16))}…</code>)</p>` : "",
    ].join("");
    return (
      `<p><strong>${escapeHtml(String(rep.action || "verify").toUpperCase())}: ${escapeHtml(stateLabel)}</strong> — ${escapeHtml(rep.patch_name)}</p>` +
      `<p>Variant: <strong>${escapeHtml(rep.detected_variant)}</strong> | OSID: <code>${escapeHtml(rep.detected_osid || "unknown")}</code> | Input SHA-256: <code>${escapeHtml(String(rep.input_sha256 || "").slice(0, 16))}…</code></p>` +
      `<table class="data-table"><thead><tr><th>Hunk</th><th>Offset</th><th>Status</th><th>Expected Stock</th><th>Actual Bytes</th></tr></thead><tbody>${rows}</tbody></table>` +
      blockersHtml +
      warningsHtml +
      filesHtml
    );
  }

  function renderBenchPinoutAndChecklistHtml() {
    const rows = MS45_BENCH_PINOUT.map(
      (p) =>
        `<tr><td>${escapeHtml(p.connector)}</td><td><code>${escapeHtml(p.pins)}</code></td><td><strong>${escapeHtml(p.role)}</strong></td><td>${escapeHtml(p.notes)}</td></tr>`
    ).join("");
    const steps = DME_SWAP_CHECKLIST.map((s) => `<li>${escapeHtml(s)}</li>`).join("");
    return (
      `<table class="data-table"><thead><tr><th>Connector</th><th>Pins</th><th>Function</th><th>Bench Notes</th></tr></thead><tbody>${rows}</tbody></table>` +
      `<ol>${steps}</ol>`
    );
  }

  function initDmeCloneUi() {
    if (typeof document === "undefined") return;
    const pinoutBox = document.getElementById("dme-clone-pinout-details");
    if (pinoutBox && !pinoutBox.dataset.rendered) {
      pinoutBox.innerHTML = renderBenchPinoutAndChecklistHtml();
      pinoutBox.dataset.rendered = "1";
    }

    const badge = document.getElementById("dme-clone-badge");
    const details = document.getElementById("dme-clone-details");
    const ewsBadge = document.getElementById("ews3-sync-badge");
    const ewsDetails = document.getElementById("ews3-sync-details");

    function showResult(targetBadge, targetDetails, text, html) {
      if (targetBadge) targetBadge.textContent = text;
      if (targetDetails) {
        targetDetails.innerHTML = html;
        targetDetails.hidden = false;
      }
    }

    const verifyBtn = document.getElementById("dme-clone-verify-btn");
    if (verifyBtn) {
      verifyBtn.addEventListener("click", async function () {
        const extPath = (document.getElementById("dme-clone-oem-ext") || {}).value || "";
        const mpcPath = (document.getElementById("dme-clone-oem-mpc") || {}).value || "";
        const eepPath = (document.getElementById("dme-clone-oem-eep") || {}).value || "";
        const label = (document.getElementById("dme-clone-label") || {}).value || "OEM STOCK";
        const vin = (document.getElementById("dme-clone-vin") || {}).value || "";
        if (!extPath.trim()) {
          showResult(badge, details, "Enter OEM 1 MB External Flash path first (or click Demo).", "");
          if (details) details.hidden = true;
          return;
        }
        try {
          const res = await invokeTauri("verify_ms45_clone_bundle", {
            label: label.trim(),
            vinHint: vin.trim() || null,
            extFlashPath: extPath.trim(),
            mpcPath: mpcPath.trim() || null,
            eepromPath: eepPath.trim() || null,
            saveManifestPath: null,
          });
          showResult(
            badge,
            details,
            res.ready_for_vault ? "3-Chip Clone Bundle verified." : "Clone Bundle blocked — review issues.",
            renderCloneBundleHtml(res)
          );
        } catch (err) {
          showResult(badge, details, `Error: ${err.message || err}`, `<p>${escapeHtml(err.message || err)}</p>`);
        }
      });
    }

    const compareBtn = document.getElementById("dme-clone-compare-btn");
    if (compareBtn) {
      compareBtn.addEventListener("click", async function () {
        const oemExt = (document.getElementById("dme-clone-oem-ext") || {}).value || "";
        const donorExt = (document.getElementById("dme-clone-donor-ext") || {}).value || "";
        const oemMpc = (document.getElementById("dme-clone-oem-mpc") || {}).value || "";
        const oemEep = (document.getElementById("dme-clone-oem-eep") || {}).value || "";
        if (!oemExt.trim() || !donorExt.trim()) {
          showResult(badge, details, "Enter both OEM 1 MB and Donor 1 MB External Flash paths to compare.", "");
          if (details) details.hidden = true;
          return;
        }
        try {
          const res = await invokeTauri("compare_ms45_clone_pair", {
            oemExtFlashPath: oemExt.trim(),
            donorExtFlashPath: donorExt.trim(),
            oemMpcPath: oemMpc.trim() || null,
            donorMpcPath: null,
            oemEepromPath: oemEep.trim() || null,
            donorEepromPath: null,
          });
          showResult(
            badge,
            details,
            res.compatible ? "Compatibility Gate PASSED." : "Compatibility Gate BLOCKED.",
            renderCompatibilityReportHtml(res)
          );
        } catch (err) {
          showResult(badge, details, `Error: ${err.message || err}`, `<p>${escapeHtml(err.message || err)}</p>`);
        }
      });
    }

    const demoBtn = document.getElementById("dme-clone-demo-btn");
    if (demoBtn) {
      demoBtn.addEventListener("click", function () {
        const bundleHtml = renderCloneBundleHtml(buildDemoCloneBundleManifest());
        const okHtml = renderCompatibilityReportHtml(buildDemoCompatibilityReport(false));
        showResult(
          badge,
          details,
          "Loaded offline 2005 Z4 MS45.0 Clone Vault & Compatibility Demo.",
          bundleHtml + okHtml
        );
      });
    }

    async function triggerEwsSync(dryRun) {
      const routineRaw = (document.getElementById("ews3-routine-id") || {}).value || EWS3_DEFAULT_ROUTINE_HEX;
      const phrase = (document.getElementById("ews3-confirm-phrase") || {}).value || "";
      let routineId;
      try {
        routineId = parseRoutineIdHex(routineRaw);
      } catch (err) {
        showResult(ewsBadge, ewsDetails, err.message, `<p>${escapeHtml(err.message)}</p>`);
        return;
      }
      try {
        const res = await invokeTauri("run_ews3_rolling_code_sync", {
          targetAddr: 0x12,
          routineId,
          confirmationPhrase: phrase,
          dryRun,
        });
        showResult(
          ewsBadge,
          ewsDetails,
          res.succeeded
            ? dryRun
              ? "EWS3 Dry-Run Pre-Check PASSED."
              : "EWS3 Rolling-Code Sync SUCCEEDED — turn key OFF for 10 seconds."
            : "EWS3 Sync BLOCKED — see gate details.",
          renderEwsSyncReportHtml(res)
        );
      } catch (err) {
        showResult(
          ewsBadge,
          ewsDetails,
          `Connection/Backend Error: ${err.message || err}`,
          `<p>${escapeHtml(err.message || err)} (Connect to Z4 MS45 Simulator or K+DCAN first.)</p>`
        );
      }
    }

    const ewsDryBtn = document.getElementById("ews3-sync-dry-btn");
    if (ewsDryBtn) {
      ewsDryBtn.addEventListener("click", function () {
        triggerEwsSync(true);
      });
    }
    const patchBadge = document.getElementById("bin-patch-badge");
    const patchDetails = document.getElementById("bin-patch-details");
    const patchJsonEl = document.getElementById("bin-patch-json");

    const patchTplBtn = document.getElementById("bin-patch-template-btn");
    if (patchTplBtn && patchJsonEl) {
      patchTplBtn.addEventListener("click", function () {
        patchJsonEl.value = buildSamplePatchSpecJson();
        showResult(patchBadge, patchDetails, "Loaded OSID-verified patch JSON template.", "");
        if (patchDetails) patchDetails.hidden = true;
      });
    }

    const patchDemoBtn = document.getElementById("bin-patch-demo-btn");
    if (patchDemoBtn) {
      patchDemoBtn.addEventListener("click", function () {
        if (patchJsonEl && !patchJsonEl.value.trim()) {
          patchJsonEl.value = buildSamplePatchSpecJson();
        }
        showResult(
          patchBadge,
          patchDetails,
          "Loaded offline OSID-Verified Binary Patcher demo.",
          renderPatchReportHtml(buildDemoPatchReport())
        );
      });
    }

    async function runBinaryPatchAction(mode) {
      const binPath = ((document.getElementById("bin-patch-in-path") || {}).value || "").trim();
      const outPath = ((document.getElementById("bin-patch-out-path") || {}).value || "").trim();
      const bakPath = ((document.getElementById("bin-patch-bak-path") || {}).value || "").trim();
      const patchJson = (patchJsonEl ? patchJsonEl.value : "").trim();
      if (!binPath || !patchJson) {
        showResult(patchBadge, patchDetails, "Provide both target .bin path and patch spec JSON.", "");
        if (patchDetails) patchDetails.hidden = true;
        return;
      }
      if ((mode === "apply" || mode === "revert") && !outPath) {
        showResult(patchBadge, patchDetails, "Provide an Output .bin path before applying or reverting.", "");
        if (patchDetails) patchDetails.hidden = true;
        return;
      }
      try {
        let res;
        if (mode === "verify") {
          res = await invokeTauri("verify_binary_patch", { binPath, patchJson });
        } else if (mode === "apply") {
          res = await invokeTauri("apply_binary_patch", {
            binPath,
            outputPath: outPath,
            backupPath: bakPath || null,
            patchJson,
          });
        } else {
          res = await invokeTauri("revert_binary_patch", {
            binPath,
            outputPath: outPath,
            patchJson,
          });
        }
        showResult(
          patchBadge,
          patchDetails,
          res.succeeded ? `Binary patch ${mode} succeeded (${res.state}).` : `Binary patch ${mode} BLOCKED — zero bytes written.`,
          renderPatchReportHtml(res)
        );
      } catch (err) {
        showResult(patchBadge, patchDetails, `Error: ${err.message || err}`, `<p>${escapeHtml(err.message || err)}</p>`);
      }
    }

    const patchVerifyBtn = document.getElementById("bin-patch-verify-btn");
    if (patchVerifyBtn) patchVerifyBtn.addEventListener("click", () => runBinaryPatchAction("verify"));
    const patchApplyBtn = document.getElementById("bin-patch-apply-btn");
    if (patchApplyBtn) patchApplyBtn.addEventListener("click", () => runBinaryPatchAction("apply"));
    const patchRevertBtn = document.getElementById("bin-patch-revert-btn");
    if (patchRevertBtn) patchRevertBtn.addEventListener("click", () => runBinaryPatchAction("revert"));

    const ewsRunBtn = document.getElementById("ews3-sync-run-btn");
    if (ewsRunBtn) {
      ewsRunBtn.addEventListener("click", function () {
        triggerEwsSync(false);
      });
    }
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", initDmeCloneUi);
    } else {
      initDmeCloneUi();
    }
  }

  return {
    EWS3_CONFIRMATION_PHRASE,
    EWS3_DEFAULT_ROUTINE_HEX,
    MS45_BENCH_PINOUT,
    DME_SWAP_CHECKLIST,
    parseRoutineIdHex,
    buildDemoCloneBundleManifest,
    buildDemoCompatibilityReport,
    renderCloneBundleHtml,
    renderCompatibilityReportHtml,
    renderEwsSyncReportHtml,
    renderBenchPinoutAndChecklistHtml,
    buildSamplePatchSpecJson,
    buildDemoPatchReport,
    renderPatchReportHtml,
    initDmeCloneUi,
  };
});
